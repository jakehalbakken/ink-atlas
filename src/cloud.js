// Accounts and cloud saves (Supabase). Everything that talks to the server lives here;
// src/account.js is the screens and the syncing on top of it.
//
// Config comes from the build: VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY, set from the
// repository's GitHub Actions secrets when the site is deployed. Without them the app runs
// exactly as before, on this device only, and the account button stays hidden.
//
// Server side (supabase/setup.sql): table `projects` (one row per project, owner only),
// table `shares` (frozen copies opened by link through get_share()), bucket `artwork`
// (<user id>/<image key>, private) and bucket `shared-artwork` (<user id>/<share id>/<key>).
// Artwork keys never change their picture, so a file that is already up is never sent again.
// A project someone else has joined keeps its artwork in artwork/p/<project id>/ instead,
// which everyone on the project can read and add to; invites, members and accept_invite()
// are the rest of working on a project together.
import { cutText } from './text-fit.js';

import { dayKey, backupName, parseBackupName, toPrune, listBackups, backupBody, readBackupBody } from './backups.js';

// The paid plan's switch (vite.config.js). While it is off, nothing about it is in the built app.
const PLAN = __PAYWALL__;

const URL_ = (import.meta.env.VITE_SUPABASE_URL || '').trim().replace(/\/+$/, '');
const KEY = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();
// Emailed codes need the project's own email sender (Supabase's built-in one only reaches the
// project team's addresses), so they are offered only when VITE_SUPABASE_EMAIL_CODES is 1.
export const emailCodes = import.meta.env.VITE_SUPABASE_EMAIL_CODES === '1';
export const cloudConfigured = /^https?:\/\/[^\s/]+/.test(URL_) && KEY.length > 20;

// A storage path for an artwork key. Plain keys are used as they are; anything else is
// written as hex so the path is always valid and always the same for the same key.
export function pathKey(k) {
  if (/^[A-Za-z0-9._-]{1,120}$/.test(k)) return k;
  return 'x' + Array.from(new TextEncoder().encode(k), (b) => b.toString(16).padStart(2, '0')).join('').slice(0, 240);
}
const dataToBlob = async (u) => (await fetch(u)).blob();
const blobToData = (b) => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => rej(r.error || new Error('Could not read artwork')); r.readAsDataURL(b); });
// A short, unguessable id for a shared link (128 bits, base64url).
export function linkId() { const b = new Uint8Array(16); crypto.getRandomValues(b); return btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
const plain = (e) => {
  const m = String((e && (e.message || e.error_description || e.error)) || e || 'Something went wrong');
  if (/invalid login credentials/i.test(m)) return 'That email and password do not match an account.';
  if (/already registered|already exists/i.test(m)) return 'There is already an account with that email. Sign in instead.';
  if (/email not confirmed/i.test(m)) return 'Confirm your email first: open the link in the email we sent, then sign in.';
  if (/password should be|at least 6/i.test(m)) return 'Use a password of at least 6 characters.';
  if (/rate limit|too many|security purposes/i.test(m)) return 'Too many tries for now. Wait a minute and try again.';
  if (/token has expired|otp.*(expired|invalid)|invalid.*token/i.test(m)) return 'That code did not work or has expired. Ask for a new one.';
  if (/error sending|smtp|sending.*email/i.test(m)) return 'The email could not be sent. Use a password instead.';
  // Offline mode: with no internet every account step says so plainly instead of a vague failure
  if (typeof navigator !== 'undefined' && navigator.onLine === false && /did not answer|failed to fetch|network|load failed|fetch|connection|offline/i.test(m)) return "You're offline. Your work is still saved on this device. Try this again once you're back online.";
  if (/did not answer in time/i.test(m)) return 'Your account took too long to answer. Your work is still saved on this device.';
  if (/failed to fetch|network|load failed/i.test(m)) return 'No connection to your account right now. Your work is still saved on this device.';
  if (/unable to validate email|invalid email/i.test(m)) return 'That email address does not look right.';
  if (/signups not allowed for otp|user not found/i.test(m)) return 'There is no account with that email yet. Make one with New here.';
  if (/invite no longer works/i.test(m)) return 'That invite no longer works. Ask for a new one.';
  if (PLAN && /PLAN_NEEDED projects/.test(m)) return 'The free plan keeps one project in your account. This one is saved on this device.';
  if (PLAN && /PLAN_NEEDED/.test(m)) return 'Making new links and invites is part of the paid plan. Ones you already sent keep working.';
  if (/only the owner can do that/i.test(m)) return 'Only the person who owns this project can do that.';
  if (/not change the tattoos/i.test(m)) return 'You can comment and answer on this project, but not change the tattoos.';
  if (/column .*(role|summary)|summary.*(does not exist|not find)|could not find.*(role|summary)/i.test(m)) return 'This needs the latest account setup. Ask the owner of this Ink It Through to run the setup step again.';
  return m;
};
export const plainError = plain;
const check = ({ data, error }) => { if (error) throw new Error(plain(error)); return data; };
// A failed step of a send, in plain words: step says which (a picture, the project), net whether the
// line dropped or the account was slow, as against the account refusing it.
// Someone stopped it: nothing went wrong and nothing is said
export const stopped = () => Object.assign(new Error('Stopped.'), { stopped: true });
const NO_LINE = /No connection to your account|took too long to answer/;
export function stepError(e, step) { const m = plain(e), err = new Error(m); err.step = step; err.net = NO_LINE.test(m); if (PLAN) err.plan = /PLAN_NEEDED/.test(String((e && e.message) || e)); return err; }
export const sizeText = (n) => (n >= 1e6 ? (n / 1e6).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1e3)) + ' KB');
const stepCheck = (res, step) => { if (res.error) throw stepError(res.error, step); return res.data; };

// A request to the account that hangs (a slow or unreachable server) gives up after a while, so
// signing in and the account panel say so instead of waiting for ever. The answer itself is read here
// too: one that starts and then stops part way (a line that drops without saying so, which held the
// account panel for good on 2026-12-24) is given up on once nothing has come for a while. A picture
// on a slow line can take as long as it likes, as long as some of it keeps coming.
export const ACCOUNT_WAIT_MS = 15000;
export const PICTURE_WAIT_MS = 20000;
const SLOW = 'Load failed: the account did not answer in time';
const NO_BODY = [101, 204, 205, 304];
async function timedFetch(input, init = {}) {
  if (typeof AbortController === 'undefined') return fetch(input, init);
  const url = typeof input === 'string' ? input : (input && input.url) || '', method = String(init.method || 'GET').toUpperCase();
  const stored = /\/storage\/v1\/object\/(?!list\/|sign\/)/.test(url), body = init.body;
  const size = typeof body === 'string' ? body.length : (body && (body.byteLength || body.size)) || 0;
  // the payment service talks to Stripe a few times before it answers
  const slowPlan = PLAN && /\/functions\/v1\//.test(url) ? 30000 : 0;
  // a big project goes up as one request: it gets a second more for every 100 KB it carries. A picture
  // going up gets a minute, and a second more for every 15 KB.
  const first = stored && method === 'GET' ? PICTURE_WAIT_MS : stored && size ? 60000 + Math.round(size / 15) : ACCOUNT_WAIT_MS + slowPlan + Math.min(120000, Math.round(size / 100));
  const quiet = stored ? PICTURE_WAIT_MS : ACCOUNT_WAIT_MS + slowPlan;
  const c = new AbortController(), outer = init.signal, stop = () => c.abort(); let slow = false, t = 0;
  const wait = (ms) => { clearTimeout(t); t = setTimeout(() => { slow = true; c.abort(); }, ms); };
  if (outer) { if (outer.aborted) c.abort(); else outer.addEventListener('abort', stop, { once: true }); }
  try {
    wait(first);
    const r = await fetch(input, { ...init, signal: c.signal });
    if (method === 'HEAD' || NO_BODY.includes(r.status) || !r.body || !r.body.getReader) return r;
    wait(quiet);
    const rd = r.body.getReader(), parts = [];
    for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); wait(quiet); }
    const type = r.headers.get('content-type') || '';
    return new Response(new Blob(parts, { type }), { status: r.status, statusText: r.statusText, headers: r.headers });
  } catch (e) { throw slow ? new TypeError(SLOW) : e; } finally { clearTimeout(t); if (outer) outer.removeEventListener('abort', stop); }
}
// Gives up on a promise after ms, with the plain no-connection message.
export function inTime(promise, ms = ACCOUNT_WAIT_MS) {
  let t; return Promise.race([promise, new Promise((_, rej) => { t = setTimeout(() => rej(new Error(SLOW)), ms); })]).finally(() => clearTimeout(t));
}
let clientPromise = null;
function client() {
  if (!cloudConfigured) return Promise.reject(new Error('Accounts are not switched on for this copy of Ink It Through.'));
  if (!clientPromise) clientPromise = import('@supabase/supabase-js').then(({ createClient }) => createClient(URL_, KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storageKey: 'ia-auth' }, global: { fetch: timedFetch } }));
  return clientPromise;
}
const homeUrl = () => location.origin + location.pathname;

// where someone's camera is: [turn, tilt, roll, distance, aim x, y, z], or null
export function cleanView(v) {
  if (!Array.isArray(v) || v.length !== 7 || !v.every((x) => typeof x === 'number' && Number.isFinite(x) && Math.abs(x) < 100)) return null;
  return v.map((x) => Math.round(x * 1000) / 1000);
}
// a spot someone is pointing at: [body triangle, three weights, a count that goes up each time], or null
export function cleanPoint(v) {
  if (!Array.isArray(v) || v.length !== 5 || !Number.isInteger(v[0]) || v[0] < 0 || v[0] > 1e6 || !Number.isInteger(v[4]) || v[4] < 0) return null;
  const w = v.slice(1, 4);
  if (!w.every((x) => typeof x === 'number' && Number.isFinite(x) && x > -0.01 && x < 1.01)) return null;
  return [v[0], ...w.map((x) => Math.round(x * 10000) / 10000), v[4]];
}
async function sha256Hex(text) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 40);
}

export async function openCloud() {
  const sb = await client();
  // signing in again on this device refreshes its session with the server; a hang there must not
  // leave the Sign in button waiting for ever
  let user = (await inTime(sb.auth.getSession(), 10000)).data.session?.user || null;
  const listeners = new Set();
  sb.auth.onAuthStateChange((event, session) => {
    const next = session?.user || null;
    if ((next && next.id) === (user && user.id) && event !== 'USER_UPDATED') { user = next; return; }
    user = next; for (const fn of listeners) fn(user, event);
  });
  const uid = () => { if (!user) throw new Error('Sign in first.'); return user.id; };

  // What is in a folder already, by file name, so pictures that are up are not sent again (a big
  // project after a lost save would otherwise send every picture each time). On no answer it gives
  // back what it has and the pictures go up as before.
  async function namesIn(bucket, folder) {
    const names = new Set();
    try {
      for (let off = 0; off < 50000; off += 1000) {
        const { data, error } = await inTime(sb.storage.from(bucket).list(folder, { limit: 1000, offset: off, sortBy: { column: 'name', order: 'asc' } }), 15000);
        if (error || !Array.isArray(data)) break;
        for (const f of data) if (f && typeof f.name === 'string') names.add(f.name);
        if (data.length < 1000) break;
      }
    } catch (e) { /* send them all, as before */ }
    return names;
  }
  // Empties a folder of this person's own files. Unlike namesIn it never guesses: no answer is an error,
  // and what the server would not remove is counted.
  async function emptyFolder(bucket, folder) {
    let left = 0;
    for (let turn = 0; turn < 500; turn++) {
      const names = (check(await inTime(sb.storage.from(bucket).list(folder, { limit: 100, offset: left, sortBy: { column: 'name', order: 'asc' } }), 20000)) || []).filter((f) => f && f.id && f.name).map((f) => folder + '/' + f.name);
      if (!names.length) break;
      const gone = check(await inTime(sb.storage.from(bucket).remove(names), 30000)) || [];
      left += names.length - gone.length;
    }
    return left;
  }
  // progress(sent, total) after each picture. A picture whose line drops is tried three times; a
  // picture that still does not go stops the send with a stepError naming it.
  async function uploadArtwork(bucket, folder, images, keys, done, progress) {
    let todo = keys.filter((k) => typeof images[k] === 'string' && !(done && done.has(k)));
    if (!todo.length) return;
    const there = await namesIn(bucket, folder);
    for (const k of todo) if (there.has(pathKey(k)) && done) done.add(k);
    todo = todo.filter((k) => !there.has(pathKey(k)));
    let i = 0, sent = 0; const total = todo.length;
    if (total && progress) progress(0, total);
    const worker = async () => {
      while (i < todo.length) {
        const n = i, k = todo[i++];
        const blob = await dataToBlob(images[k]), bytes = await blob.arrayBuffer();
        for (let attempt = 0; ; attempt++) {
          let error = null;
          // sent as raw bytes with its type (a Blob would go as a form upload)
          try { ({ error } = await sb.storage.from(bucket).upload(folder + '/' + pathKey(k), bytes, { contentType: blob.type || 'image/png', upsert: false, cacheControl: '31536000' })); } catch (e) { error = e; }
          // the same key always holds the same picture, so "already there" means done
          if (!error || /exists|duplicate|409/i.test(String(error.message || '') + (error.statusCode || ''))) break;
          const err = stepError(error, `sending picture ${n + 1} of ${total} (${sizeText(bytes.byteLength)})`);
          if (!err.net || attempt >= 2) throw err;
          await new Promise((r) => setTimeout(r, attempt ? 4000 : 1500));
        }
        if (done) done.add(k);
        sent++; if (progress) progress(sent, total);
      }
    };
    await Promise.all(Array.from({ length: Math.min(3, todo.length) }, worker));
  }
  // from(path, signal) gives one picture. failed: keys that could not be asked about (no answer,
  // refused), as against simply not there. opts: signal to stop, progress(come, total) after each one,
  // got: pictures an earlier try already brought, kept up to date as more come, so trying again carries
  // on from there; must: a picture that will not come after three tries stops the rest with a stepError.
  async function downloadArtwork(from, keys, { signal, progress, got, must } = {}) {
    const images = {}, missing = [], failed = [], todo = []; let i = 0, come = 0, dead = null;
    for (const k of keys) { if (got && typeof got[k] === 'string') { images[k] = got[k]; come++; } else todo.push(k); }
    const total = keys.length;
    if (total && progress) progress(come, total);
    const worker = async () => {
      while (i < todo.length && !dead) {
        const k = todo[i++];
        for (let attempt = 0; ; attempt++) {
          if (signal && signal.aborted) throw stopped();
          if (dead) return;
          try {
            const u = await blobToData(await from(pathKey(k), signal));
            if (typeof u === 'string' && u.startsWith('data:image/')) { images[k] = u; if (got) got[k] = u; } else missing.push(k);
            break;
          } catch (e) {
            if (signal && signal.aborted) throw stopped();
            if (/not.?found|404|400|does not exist/i.test(String((e && e.message) || e) + ' ' + ((e && (e.statusCode || e.status)) || ''))) { missing.push(k); break; }
            if (attempt < 2) { await new Promise((r) => setTimeout(r, attempt ? 3000 : 800)); continue; }
            missing.push(k); failed.push(k);
            if (must) { dead = stepError(e, 'bringing your pictures'); throw dead; }
            break;
          }
        }
        come++; if (progress) progress(come, total);
      }
    };
    await Promise.all(Array.from({ length: Math.min(6, todo.length) }, worker));
    return { images, missing, failed };
  }
  const row = (state, images, name) => {
    const keys = Object.keys(images).filter((k) => typeof images[k] === 'string');
    return { name: cutText(String(name || 'My tattoos').trim(), 80) || 'My tattoos', state, image_keys: keys, tattoos: Array.isArray(state.tattoos) ? state.tattoos.length : 0 };
  };

  return {
    get user() { return user; },
    onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    displayName(u = user) { return (u && (u.user_metadata?.name || '').trim()) || (u && u.email ? u.email.split('@')[0] : ''); },

    async signUp(email, password, name) {
      const d = check(await sb.auth.signUp({ email, password, options: { data: name ? { name: cutText(String(name), 60) } : {}, emailRedirectTo: homeUrl() } }));
      return { needsConfirm: !d.session };
    },
    async signIn(email, password) { check(await sb.auth.signInWithPassword({ email, password })); },
    // create false: only for an account that already exists (forgot password)
    async sendCode(email, create = true) { check(await sb.auth.signInWithOtp({ email, options: { shouldCreateUser: !!create, emailRedirectTo: homeUrl() } })); },
    async verifyCode(email, token) { check(await sb.auth.verifyOtp({ email, token: String(token).replace(/\s+/g, ''), type: 'email' })); },
    async setPassword(password) { check(await sb.auth.updateUser({ password })); },
    async setName(name) { check(await sb.auth.updateUser({ data: { name: cutText(String(name), 60) } })); },
    // Settings that follow you (prefs.js): { at, s } in the user's own details, nothing else
    prefs() { const p = user && user.user_metadata && user.user_metadata.prefs; return p && typeof p === 'object' ? p : null; },
    async setPrefs(v) { const d = check(await sb.auth.updateUser({ data: { prefs: v } })); if (d && d.user) user = d.user; },
    async refreshUser() { const { data, error } = await sb.auth.getUser(); if (!error && data && data.user && user && data.user.id === user.id) user = data.user; },
    async signOut() { const { error } = await sb.auth.signOut({ scope: 'local' }); if (error) throw new Error(plain(error)); user = null; },

    // The paid plan: what the server says about this account, and the function that talks to Stripe
    ...(PLAN ? {
      async plan() { uid(); return check(await sb.rpc('my_plan')); },
      async planDo(body) {
        uid(); const { data, error } = await sb.functions.invoke('plan', { body });
        if (!error) return data;
        let words = ''; try { words = (await error.context.json()).error; } catch (e) { /* no answer to read */ }
        throw new Error(typeof words === 'string' && words ? words : plain(error.context || error));
      },
    } : {}),

    // Projects -------------------------------------------------------------
    // Each row says whether it is mine (I own it) or one I joined (shared by owner_name).
    // summary (every project at a glance) comes from the server; an account set up before it
    // existed still lists its projects, just without it
    async list() {
      const me = uid(), cols = 'id,name,tattoos,rev,updated_at,owner,shared,owner_name,edited_by';
      const get = (c) => sb.from('projects').select(c).eq('archived', false).order('updated_at', { ascending: false }).limit(200);
      let res = await get(cols + ',summary');
      if (res.error) res = await get(cols);
      return check(res).map((r) => ({ ...r, mine: r.owner === me, summary: r.summary && typeof r.summary === 'object' ? r.summary : null }));
    },
    // 'edit' or 'comment' for someone who joined; the owner can always change everything
    async roleIn(id) {
      const { data, error } = await sb.from('project_members').select('role').eq('project_id', id).eq('user_id', uid()).limit(1);
      return !error && data && data[0] && data[0].role === 'comment' ? 'comment' : 'edit';
    },
    async meta(id) {
      const me = uid();
      const d = check(await sb.from('projects').select('id,name,rev,archived,updated_at,owner,shared,owner_name,edited_by').eq('id', id).limit(1));
      if (!(d && d[0] && !d[0].archived)) return null;
      const mine = d[0].owner === me;
      return { ...d[0], mine, role: mine ? 'edit' : await this.roleIn(id) };
    },
    // The account's copy as it is now, without its pictures: to tell whether it holds real work
    // before anything is sent over it. null when it is gone or archived.
    async peek(id) {
      uid();
      const d = check(await sb.from('projects').select('id,name,rev,archived,state,updated_at,edited_by').eq('id', id).limit(1));
      return d && d[0] && !d[0].archived ? d[0] : null;
    },
    // Whether the account answers at all, after a send failed: a quick, small read.
    async ping() { try { const { error } = await inTime(sb.from('projects').select('id').limit(1), 8000); return !error; } catch (e) { return false; } },
    folderFor(id, shared) { return shared ? 'p/' + id : uid(); },
    // done: the set of artwork keys known to be up already (kept by the caller per folder).
    async create(state, images, name, done, opts = {}) {
      const me = uid(), r = row(state, images, name);
      await uploadArtwork('artwork', me, images, r.image_keys, done, opts.progress);
      const step = `saving the project (${sizeText(JSON.stringify(r).length)})`, second = {};
      if (PLAN && opts.safetyOf) second.safety_of = opts.safetyOf; // the second copy of a project changed on two devices
      try { return stepCheck(await sb.from('projects').insert({ ...r, edited_by: this.displayName() || null, ...second }).select('id,name,rev,updated_at').single(), step); } catch (e) { throw e.step ? e : stepError(e, step); }
    },
    // Saves only if nobody else saved since `rev`. Returns the new row, or { conflict: true }.
    // opts.shared: the artwork goes to the project's shared folder. opts.mine false: someone
    // who joined the project, who cannot rename it, so the name is left as it is.
    async save(id, rev, state, images, name, done, opts = {}) {
      const r = row(state, images, name);
      await uploadArtwork('artwork', this.folderFor(id, opts.shared), images, r.image_keys, done, opts.progress);
      if (opts.mine === false) delete r.name;
      const step = `saving the project (${sizeText(JSON.stringify(r).length)})`;
      let d;
      try { d = stepCheck(await sb.from('projects').update({ ...r, rev: rev + 1, edited_by: this.displayName() || null }).eq('id', id).eq('rev', rev).select('id,name,rev,updated_at,shared'), step); } catch (e) { throw e.step ? e : stepError(e, step); }
      return d && d[0] ? d[0] : { conflict: true };
    },
    // Artwork by key from this account's folders (nothing is ever deleted there), to bring back
    // pictures a copy on this device has lost. Only reads.
    async artwork(keys, projectId) {
      const me = uid(); if (!me || !keys.length) return {};
      const from = (folder) => async (path) => check(await sb.storage.from('artwork').download(folder + '/' + path));
      let { images, missing } = await downloadArtwork(from(me), keys);
      if (missing.length && projectId) { const more = await downloadArtwork(from('p/' + projectId), missing); Object.assign(images, more.images); }
      return images;
    },
    // Lost pictures, looked for in every folder this account can read: its own, every project it
    // owns or joined (p/<id>), and every link it sent (shared-artwork). Only reads. failed counts
    // the folders or pictures that could not be asked about, so "not there" is told apart from
    // "no answer".
    async findArtwork(keys) {
      const me = uid(), images = {}; let failed = 0, folders = 0;
      const left = () => keys.filter((k) => !images[k]);
      const look = async (bucket, folder) => {
        if (!left().length) return; folders++;
        const r = await downloadArtwork(async (path) => check(await sb.storage.from(bucket).download(folder + '/' + path)), left());
        Object.assign(images, r.images); failed += r.failed.length;
      };
      await look('artwork', me);
      let projects = []; try { projects = check(await sb.from('projects').select('id').limit(200)) || []; } catch (e) { failed++; }
      for (const p of projects) if (p && p.id) await look('artwork', 'p/' + p.id);
      let shares = []; try { shares = check(await sb.from('shares').select('id').eq('owner', me).limit(200)) || []; } catch (e) { failed++; }
      for (const s of shares) if (s && s.id) await look('shared-artwork', me + '/' + s.id);
      return { images, failed, folders };
    },
    // Daily backups (src/backups.js): one file a day for each project in this person's own
    // artwork folder, the newest 30 days kept. Only the backups folder is ever trimmed.
    async backup(projectId, state, imageKeys, name, shared) {
      const me = uid(), day = dayKey(), file = backupName(projectId, day);
      if (!file) return 'skipped';
      const folder = me + '/backups', body = new TextEncoder().encode(backupBody({ projectId, name, state, imageKeys, shared }));
      let error = null;
      try { ({ error } = await inTime(sb.storage.from('artwork').upload(folder + '/' + file, body, { contentType: 'application/json', upsert: false, cacheControl: '0' }), 30000)); } catch (e) { error = e; }
      if (error && !/exists|duplicate|409/i.test(String(error.message || '') + (error.statusCode || ''))) throw stepError(error, 'keeping today\'s backup');
      try {
        const old = toPrune([...await namesIn('artwork', folder)].filter((n) => n.startsWith(projectId + '_')));
        if (old.length) await inTime(sb.storage.from('artwork').remove(old.map((n) => folder + '/' + n)), 15000);
      } catch (e) { /* trimmed next time */ }
      return error ? 'had' : 'kept';
    },
    async backups() {
      const me = uid(), names = [...await namesIn('artwork', me + '/backups')];
      let projects = []; try { projects = check(await sb.from('projects').select('id,name').limit(200)) || []; } catch (e) { projects = []; }
      const by = new Map(projects.map((p) => [p.id, p.name]));
      return listBackups(names, (id) => by.get(id) || '');
    },
    // the project as it was that day, with its pictures from wherever the account keeps them
    async loadBackup(file) {
      const me = uid(), b = parseBackupName(file); if (!b) throw new Error('That backup is not there.');
      const blob = check(await sb.storage.from('artwork').download(me + '/backups/' + b.file));
      const r = readBackupBody(await blob.text());
      const images = r.keys.length ? await this.artwork(r.keys, r.projectId) : {};
      return { ...r, images };
    },
    // have(key): artwork already on this device, which is not fetched again. opts as in downloadArtwork.
    // A picture that is simply not in the account is left out and named in missing; one that could not
    // be fetched stops the load, so a bad line never opens a project with holes in it.
    async load(id, have, { signal, progress, got, must = true } = {}) {
      const me = uid();
      const p = check(await sb.from('projects').select('id,name,state,image_keys,rev,updated_at,owner,shared,owner_name,edited_by').eq('id', id).abortSignal(signal || new AbortController().signal).single());
      const keys = Array.isArray(p.image_keys) ? p.image_keys.filter((k) => typeof k === 'string') : [];
      const mine = p.owner === me;
      const from = (folder) => async (path, s) => check(await sb.storage.from('artwork').download(folder + '/' + path, {}, s ? { signal: s } : undefined));
      const opts = { signal, progress, got, must };
      let { images, missing, failed } = await downloadArtwork(from(p.shared ? 'p/' + p.id : me), have ? keys.filter((k) => !have(k)) : keys, opts);
      // the owner's own folder still has anything that was saved before sharing was switched on
      if (p.shared && mine && missing.length) { const more = await downloadArtwork(from(me), missing, { ...opts, progress: null }); Object.assign(images, more.images); missing = more.missing; failed = more.failed; }
      return { id: p.id, name: p.name, rev: p.rev, state: p.state, images, missing, failed, keys, shared: !!p.shared, mine, role: mine ? 'edit' : await this.roleIn(p.id), ownerName: p.owner_name || '', editedBy: p.edited_by || '' };
    },
    // Someone who can only comment: the project as the account has it with their comments,
    // answers and reference pictures on it (src/merge.js commentsOnto). keys: the project's
    // artwork as the account has it; only reference pictures are added to it.
    async saveComments(id, rev, state, keys, images, done) {
      const refKeys = (Array.isArray(state.refs) ? state.refs : []).map((r) => r && r.img).filter((k) => typeof k === 'string' && typeof images[k] === 'string');
      await uploadArtwork('artwork', 'p/' + id, images, refKeys, done);
      const image_keys = [...new Set([...keys, ...refKeys])];
      const d = check(await sb.from('projects').update({ state, image_keys, rev: rev + 1, edited_by: this.displayName() || null }).eq('id', id).eq('rev', rev).select('id,name,rev,updated_at,shared'));
      return d && d[0] ? d[0] : { conflict: true };
    },
    async rename(id, name) { check(await sb.from('projects').update({ name: cutText(String(name).trim(), 80) || 'My tattoos' }).eq('id', id).select('id')); },
    async remove(id) { check(await sb.from('projects').update({ archived: true }).eq('id', id).select('id')); },

    // Working on a project together -----------------------------------------
    // Switching sharing on: the project's artwork is copied into its shared folder first.
    async startSharing(id, images, done) {
      const keys = Object.keys(images).filter((k) => typeof images[k] === 'string');
      await uploadArtwork('artwork', 'p/' + id, images, keys, done);
      check(await sb.from('projects').update({ shared: true, owner_name: this.displayName() || null }).eq('id', id).select('id'));
    },
    // One link for one person, good for 14 days.
    // role 'comment': they can comment, answer and add reference pictures, not change the tattoos
    async invite(id, role = 'edit') {
      const token = linkId();
      check(await sb.from('invites').insert(role === 'comment' ? { id: token, project_id: id, role } : { id: token, project_id: id }));
      return token;
    },
    async setRole(id, userId, role) { check(await sb.rpc('set_member_role', { pid: id, member: userId, new_role: role === 'comment' ? 'comment' : 'edit' })); },
    async acceptInvite(token) {
      if (!/^[A-Za-z0-9_-]{22,64}$/.test(token || '')) throw new Error('That invite link is not complete.');
      const d = check(await sb.rpc('accept_invite', { invite_id: token, my_name: this.displayName() || null }));
      const r = Array.isArray(d) ? d[0] : d;
      if (!r) throw new Error('That invite no longer works. Ask for a new one.');
      return { id: r.project_id, name: r.name, ownerName: r.owner_name || '' };
    },
    async members(id) {
      const get = (c) => sb.from('project_members').select(c).eq('project_id', id).order('added_at', { ascending: true });
      let res = await get('user_id,name,added_at,role');
      if (res.error) res = await get('user_id,name,added_at');
      return check(res).map((m) => ({ ...m, role: m.role === 'comment' ? 'comment' : 'edit' }));
    },
    async removeMember(id, userId) { check(await sb.from('project_members').delete().eq('project_id', id).eq('user_id', userId)); },
    async leave(id) { check(await sb.from('project_members').delete().eq('project_id', id).eq('user_id', uid())); },
    // Who else has a project worked on together open right now: Supabase Realtime presence on a
    // channel named after the project. Nothing is stored anywhere. onSync gets
    // [{ id, name, look, rev, at }] for everyone else there. If the project's Realtime is off,
    // this throws and the app carries on checking every few seconds as before.
    async presence(id, onSync) {
      const row = check(await sb.from('projects').select('owner').eq('id', id).limit(1))[0];
      if (!row) throw new Error('Not on this project');
      const topic = 'ink-here:' + await sha256Hex('ink-atlas-here|' + id + '|' + row.owner);
      const me = uid(), ch = sb.channel(topic, { config: { presence: { key: me } } });
      const others = () => Object.entries(ch.presenceState()).filter(([k]) => k !== me).map(([k, metas]) => {
        const m = metas[metas.length - 1] || {};
        return { id: k, name: typeof m.name === 'string' ? cutText(m.name, 60) : '', look: typeof m.look === 'string' ? m.look.slice(0, 80) : null, rev: Number.isFinite(m.rev) ? m.rev : 0, at: Number.isFinite(m.at) ? m.at : 0, view: cleanView(m.view), point: cleanPoint(m.point), typing: typeof m.typing === 'string' && m.typing.length <= 80 ? m.typing : null };
      });
      ch.on('presence', { event: 'sync' }, () => onSync(others()));
      await new Promise((res, rej) => {
        const t = setTimeout(() => rej(new Error('Realtime did not answer')), 10000);
        ch.subscribe((s) => { if (s === 'SUBSCRIBED') { clearTimeout(t); res(); } else if (s === 'CHANNEL_ERROR' || s === 'TIMED_OUT' || s === 'CLOSED') { clearTimeout(t); rej(new Error('Realtime ' + s)); } });
      }).catch((e) => { sb.removeChannel(ch); throw e; });
      return {
        track: (meta) => ch.track({ name: cutText(String(meta.name || ''), 60), look: meta.look || null, rev: meta.rev || 0, view: cleanView(meta.view), point: cleanPoint(meta.point), typing: typeof meta.typing === 'string' ? meta.typing.slice(0, 80) : null, at: Date.now() }),
        others,
        leave: () => sb.removeChannel(ch),
      };
    },

    // Sending a copy to someone ---------------------------------------------
    async share(state, images, name) {
      const me = uid(), id = linkId(), r = row(state, images, name);
      await uploadArtwork('shared-artwork', me + '/' + id, images, r.image_keys, null);
      check(await sb.from('shares').insert({ id, name: r.name, from_name: this.displayName() || null, state, image_keys: r.image_keys }));
      return id;
    },
    // The copies sent by link, newest first, and one of them turned off for good (its pictures first,
    // so a failure half way leaves it listed to try again).
    async shares() { return check(await sb.from('shares').select('id,name,created_at').eq('owner', uid()).order('created_at', { ascending: false }).limit(1000)) || []; },
    async unshare(id) { await emptyFolder('shared-artwork', uid() + '/' + id); check(await sb.from('shares').delete().eq('id', id).select('id')); },

    // Deleting the account: files first (a project's folder can only be emptied while the project is
    // still there), then links, memberships and projects, then the sign-in itself. Every step can be run
    // again, so a dropped line part way is only a matter of trying once more. Gives back
    // { login: whether the sign-in is gone too, left: pictures the server would not let go of }.
    async deleteAccount(say = () => {}) {
      const me = uid(); let left = 0;
      // a plan stops first: the server keeps an account that would still be charged, and nothing may go before that
      if (PLAN) { say('Stopping your plan…'); await this.planDo({ do: 'cancel', now: true }); }
      say('Deleting your pictures…');
      const owned = check(await sb.from('projects').select('id').eq('owner', me).limit(1000)) || [];
      for (const p of owned) left += await emptyFolder('artwork', 'p/' + p.id);
      for (const s of await this.shares()) left += await emptyFolder('shared-artwork', me + '/' + s.id);
      left += await emptyFolder('artwork', me + '/backups');
      left += await emptyFolder('artwork', me);
      say('Deleting your projects and links…');
      check(await sb.from('shares').delete().eq('owner', me).select('id'));
      check(await sb.from('project_members').delete().eq('user_id', me).select('project_id'));
      check(await sb.from('projects').delete().eq('owner', me).select('id'));
      say('Deleting your sign-in…');
      const r = await sb.rpc('delete_my_account'), missing = r.error && (/PGRST202|42883/.test(r.error.code || '') || /could not find|does not exist|not here/i.test(r.error.message || ''));
      if (r.error && !missing) throw new Error(plain(r.error));
      // a server not set up for it yet keeps the bare email and password: the name and settings go now
      if (missing) check(await sb.auth.updateUser({ data: { name: null, prefs: null } }));
      try { await sb.auth.signOut({ scope: 'local' }); } catch (e) { /* the sign-in is gone already */ }
      return { login: !missing, left };
    },
  };
}

// Opening a link someone sent works signed out too, so it does not need a session.
export async function openShare(id, progress) {
  if (!/^[A-Za-z0-9_-]{22,64}$/.test(id || '')) throw new Error('That link is not complete.');
  const sb = await client();
  const d = check(await sb.rpc('get_share', { share_id: id }));
  const s = Array.isArray(d) ? d[0] : d;
  if (!s) throw new Error('That link no longer works. Ask for a new one.');
  const keys = Array.isArray(s.image_keys) ? s.image_keys.filter((k) => typeof k === 'string') : [];
  const images = {}, missing = []; let i = 0, come = 0;
  if (keys.length && progress) progress(0, keys.length);
  const worker = async () => {
    while (i < keys.length) {
      const k = keys[i++], url = sb.storage.from('shared-artwork').getPublicUrl(s.folder + '/' + pathKey(k)).data.publicUrl;
      for (let attempt = 0; ; attempt++) {
        try {
          const res = await timedFetch(url); if (!res.ok) throw Object.assign(new Error('status ' + res.status), { gone: res.status < 500 });
          const u = await blobToData(await res.blob()); if (typeof u === 'string' && u.startsWith('data:image/')) images[k] = u; else missing.push(k);
          break;
        } catch (e) { if (!e.gone && attempt < 1) continue; missing.push(k); break; }
      }
      come++; if (progress) progress(come, keys.length);
    }
  };
  await Promise.all(Array.from({ length: Math.min(6, keys.length) }, worker));
  return { id: s.id, name: s.name, fromName: s.from_name || '', state: s.state, images, missing };
}
