// Your account: sign in, the projects kept in it, keeping the project on screen saved there,
// opening it on another device, and sending a copy to someone by link.
//
// The project on screen always lives on this device first (src/store.js); the account is a
// second copy kept in step with it. Rules that keep work safe:
// - A project is tied to one project in the account ("bound"). After every save on this device
//   the change goes up, but only if nobody changed that project elsewhere since: otherwise
//   this device's version goes up as a separate project and both are kept.
// - Coming back to the app, a newer version from another device opens by itself, but only
//   when this device has nothing unsent. The version it replaces is kept as a recovery copy.
// - Opening a different project keeps the one on screen (in Projects on this device, unless it
//   is already safe in the account), and work from this device goes into an account only when
//   its owner says so.
// - A project worked on together (shared) is checked every few seconds while it is open, and
//   someone else's changes come in by themselves when this device has nothing unsent. When
//   both changed it, the two are put together (src/merge.js) instead of making a copy.
// - Signed out, or with accounts not set up, nothing here runs and the app is as it was.
import { logo } from './logo.js';
import { driven } from './simple.js';
import { REPORT_TO } from './report.js';
import { cutText, firstLetter } from './text-fit.js';
import { cloudConfigured, emailCodes, openCloud, openShare, plainError, inTime, stopped } from './cloud.js';
import { mergeStates, commentsOnto, withoutComments } from './merge.js';
import { changesBetween } from './changes.js';
import { readPrefs, cleanPrefs, decide } from './prefs.js';
import { dayKey } from './backups.js';
import { tatText } from './tattoo-count.js';

// The paid plan's switch (vite.config.js). While it is off, nothing about it is in the built app.
const PLAN = __PAYWALL__;
const BIND = 'ia-cloud-bind', BASE = 'ia-cloud-base', SEEN = 'ia-cloud-seen', CHANGES = 'ia-cloud-changes', LIVE_MS = 4000;
const ls = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
  set(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage off */ } },
};
const sigOf = (s) => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); } return (h >>> 0).toString(36) + ':' + s.length; };
function h(tag, props, ...kids) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k === 'text') n.textContent = v; else if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else if (k === 'class') n.className = v; else n.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat()) if (c != null && c !== false) n.append(c);
  return n;
}
const when = (iso) => { const d = new Date(iso); if (isNaN(d)) return ''; const now = new Date(); const t = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); return (d.toDateString() === now.toDateString() ? 'Today' : d.toLocaleDateString([], { month: 'short', day: 'numeric' })) + ', ' + t; };
const deviceName = () => { const u = navigator.userAgent || ''; if (/iPad|Macintosh/.test(u) && navigator.maxTouchPoints > 1) return 'iPad'; if (/iPhone/.test(u)) return 'iPhone'; if (/Android/.test(u)) return 'phone'; if (/Mac/.test(u)) return 'Mac'; return 'this device'; };

// api: { snapshot() -> {state, images}, open(state, images, name, {keepCopy, reason}) -> {dropped}, newProject(name),
//        projectName(), setSaved(text, bad), toast(msg, action, fn), saveNow() }
export function createAccount(api) {
  const btn = document.getElementById('accountBtn');
  const shareCard = document.getElementById('cLink');
  if (!cloudConfigured) { if (btn) btn.hidden = true; if (shareCard) shareCard.hidden = true; return { configured: false, saved() {}, start() {}, unbind() {}, open() {}, sendLink() {}, artwork: async () => ({}), findArtwork: async () => ({ images: {}, why: 'none-set-up' }), backups: async () => ({ list: [], why: 'none-set-up' }), status: () => ({ configured: false }) }; }
  btn.hidden = false; shareCard.hidden = false;

  let cloud = null, cloudReady = null, bind = ls.get(BIND), pushing = false, again = false, timer = 0, retry = 0, lastStatus = '';
  const user = () => cloud && cloud.user;
  // artwork known to be up already, per folder: this person's own, or a shared project's
  const upKey = (folder) => 'ia-cloud-up:' + user().id + (folder ? ':' + folder : '');
  const doneSet = (folder) => { const s = new Set(ls.get(upKey(folder)) || []); return { has: (k) => s.has(k), add: (k) => { s.add(k); ls.set(upKey(folder), [...s].slice(-5000)); } }; };
  const doneFor = (b) => doneSet(b && b.shared ? 'p/' + b.id : '');
  // artwork that came down from the account is already up there
  const markUp = (p) => { const f = p.shared ? 'p/' + p.id : '', s = new Set(ls.get(upKey(f)) || []); for (const k of p.keys) if (p.images[k]) s.add(k); ls.set(upKey(f), [...s].slice(-5000)); };
  // the project as it was when this device last matched the account, for putting changes together
  const setBase = (id, json) => { try { localStorage.setItem(BASE, JSON.stringify({ id, json })); } catch (e) { ls.set(BASE, null); } };
  // a blank or sample-only project on screen, while the account copy may hold real work (or it is
  // not known what it holds): it is never sent up over it
  // Only a project this device was tied to when the app opened can hold work this device lost: one
  // made or opened here since is this device's own. trusted: ones the person chose to send over.
  const bootBindId = bind && bind.id, trusted = new Set();
  const lostHere = (b) => !!(b && api.cameUpEmpty && api.cameUpEmpty() && b.id === bootBindId && !trusted.has(b.id));
  const blankOverReal = () => { const b = myBind(); if (!lostHere(b)) return false; const base = baseFor(b.id); return !(base && api.looksBlank && api.looksBlank(base)); };
  const baseFor = (id) => { const b = ls.get(BASE); try { return b && b.id === id ? JSON.parse(b.json) : null; } catch (e) { return null; } };
  const stateJson = () => JSON.stringify(api.snapshot().state);
  // Whether new work on this device goes into this person's account, and whether they were
  // asked yet. Both are cleared on sign out, so the next person to sign in here is asked again.
  const FOLLOW = 'ia-cloud-follow', ASKED = 'ia-cloud-asked', KNOWN = 'ia-acct-known';
  const following = () => !!(user() && ls.get(FOLLOW) === user().id);
  const follow = (on) => ls.set(FOLLOW, on && user() ? user().id : null);
  const asked = () => !!(user() && ls.get(ASKED) === user().id);
  const setBind = (b) => { bind = b; ls.set(BIND, b); renderBtn(); tellRole(); if (typeof liveTrack === 'function') { if (!b || !b.shared) liveLeave(); else liveTrack(); } };
  // someone who joined with a comment-only invite: the app hides moving and changing tattoos
  let roleShown = null;
  const tellRole = () => { const c = !!(myBind() && myBind().role === 'comment'); if (c !== roleShown) { roleShown = c; if (api.setCommentOnly) api.setCommentOnly(c); } };
  const myBind = () => (bind && user() && bind.uid === user().id ? bind : null);
  // a project's tattoos in words, counted the way Find my saves and Projects count them: samples left out, art waiting counted (QA batch 101)
  const countText = (s) => { const list = (s && Array.isArray(s.tattoos)) ? s.tattoos : []; const t = tatText(list.length, api.realCount ? api.realCount(s) : list.length, api.waitingCount ? api.waitingCount(s) : 0); return t.charAt(0).toLowerCase() + t.slice(1); };
  const currentSig = () => sigOf(JSON.stringify(api.snapshot().state));
  // fix: the line under Ink Atlas becomes a button that opens Put it in your account (fixView),
  // and the account button carries a mark, while this device's project is not safely there
  let stuck = '', stuckOn = false, goneName = '', sending = '', onSending = null;
  const status = (text, bad, fix) => {
    lastStatus = text; const was = stuckOn; stuckOn = !!fix;
    api.setSaved(text, bad, fix ? () => openFix() : null);
    if (was !== stuckOn) renderBtn();
  };
  const STUCK = 'Saved on this device. Tap to put it in your account';
  // Offline mode (2026-12-22): with no internet the account simply waits. The line says so calmly, with no
  // ! and nothing to tap, and the send goes as soon as the iPad is back online (the 'online' listener).
  const OFFLINE = 'Offline. Saved on this device';
  const offline = () => typeof navigator !== 'undefined' && navigator.onLine === false;
  // The server keeps one project per free account (supabase/paywall.sql). When it says no to another,
  // the project stays on this device exactly as it is, and the account's own copies are untouched.
  let planNo = false;
  const notThere = (words) => new Error(PLAN && planNo ? 'The free plan keeps one project in your account. This one is saved on this device.' : words);
  async function openFix() { try { await ready(); } catch (e) { api.toast(plainError(e)); return; } open(); show(user() ? 'fix' : 'signin'); }

  function ready() {
    if (!cloudReady) cloudReady = openCloud().then((c) => {
      cloud = c;
      c.onChange((u, event) => { renderBtn(); if (event === 'USER_UPDATED') return; if (PLAN && !u && api.planUser) api.planUser(); if (u) afterSignIn(event); else { setBind(null); ls.set(FOLLOW, null); ls.set(ASKED, null); if (!root.hidden) show('signin'); } });
      renderBtn(); return c;
    }).catch((e) => { cloudReady = null; throw e; });
    return cloudReady;
  }

  /* ---------- settings that follow you ---------- */
  // Hair, beard, body hair, eye colour, light and hourly rate are kept per device; signed in, they
  // also go into the account's user details (prefs.js), so every device shows the same body. The
  // newest change wins. Turned off per device with ia-prefs-off. The face photo never leaves.
  const PREFS_AT = 'ia-prefs-at', PREFS_OFF = 'ia-prefs-off';
  let prefsSent = null, prefsBusy = false;
  const prefsOn = () => !!(cloud && user()) && !ls.get(PREFS_OFF);
  async function syncPrefs(fresh) {
    if (!prefsOn() || prefsBusy) return;
    prefsBusy = true;
    try {
      if (fresh) await cloud.refreshUser();
      if (!prefsOn()) return;
      const local = readPrefs(), remote = cloud.prefs(), d = decide(local, +ls.get(PREFS_AT) || 0, remote);
      if (d === 'take') { api.applyPrefs(remote.s); ls.set(PREFS_AT, remote.at); prefsSent = JSON.stringify(readPrefs()); }
      else if (d === 'send') { const v = { at: Math.max(Date.now(), ((remote && +remote.at) || 0) + 1), s: local }; await cloud.setPrefs(v); ls.set(PREFS_AT, v.at); prefsSent = JSON.stringify(local); }
      else prefsSent = JSON.stringify(local);
    } catch (e) { /* tried again on the next change or return to the app */ } finally { prefsBusy = false; }
  }
  // a change made on this device goes to the account a moment later
  setInterval(() => {
    if (!prefsOn() || prefsBusy || prefsSent == null || document.hidden) return;
    if (JSON.stringify(readPrefs()) !== prefsSent) { ls.set(PREFS_AT, Date.now()); syncPrefs(false); }
  }, 2500);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) syncPrefs(true); });
  function setPrefsOn(on) {
    ls.set(PREFS_OFF, on ? null : true); prefsSent = null;
    if (on) { api.tried && api.tried('prefsSync'); syncPrefs(true); }
  }

  // how many projects wait on this person, as a small count on the account button
  let badgeN = 0;
  let live = null, liveFor = null, liveJoining = false, liveFailedUntil = 0, liveOthers = [], lastTrack = '', liveSeenOnce = false;
  function setBadge(n) { badgeN = n || 0; renderBtn(); }
  async function refreshBadge() {
    if (!user()) return;
    try { const me = cloud.displayName(), rows = await cloud.list(); setBadge(rows.filter((r) => { const t = turnOf(r, me); return t && t.yours; }).length); } catch (e) { /* a nicety */ }
  }
  function renderBtn() {
    const u = user();
    let badge = btn.querySelector('.acct-badge');
    if (!badge) { badge = document.createElement('i'); badge.className = 'acct-badge'; badge.setAttribute('aria-hidden', 'true'); btn.append(badge); }
    badge.hidden = !(u && (badgeN || stuckOn)); badge.textContent = !badgeN ? (stuckOn ? '!' : '') : badgeN > 9 ? '9+' : String(badgeN);
    btn.classList.toggle('signed', !!u);
    const label = btn.querySelector('span');
    if (u) { const n = cloud.displayName(u) || '?'; label.textContent = firstLetter(n); btn.setAttribute('aria-label', 'Your account: ' + n + (badgeN ? `, ${badgeN} project${badgeN === 1 ? '' : 's'} waiting on you` : '') + (stuckOn ? ', this project is not in it yet' : '')); btn.title = 'Signed in as ' + (u.email || n); }
    else { label.textContent = 'Sign in'; btn.setAttribute('aria-label', 'Sign in'); btn.title = 'Sign in'; }
  }

  /* ---------- keeping the account copy in step ---------- */
  // Called after every successful save on this device.
  function saved() {
    if (!user()) return;
    if (!myBind() && !following()) { status('Saved on this device only'); return; }
    clearTimeout(timer); timer = setTimeout(push, 1500);
  }
  // Once a day, a copy of the project as the account has it goes into this person's own backups
  // folder (src/backups.js), so a project changed by mistake, here or on another device, can be
  // brought back as it was on any of the last 30 days. Never for a blank or samples-only screen.
  const BACKUP_DAY = 'ia-cloud-backup';
  let backingUp = false;
  async function maybeBackup() {
    const b = myBind(); if (!b || !cloud || !user() || backingUp || b.role === 'comment') return;
    const day = dayKey(), done = ls.get(BACKUP_DAY) || {}, k = user().id + ':' + b.id;
    if (done[k] === day) return;
    const snap = api.snapshot(), json = JSON.stringify(snap.state);
    if (!snap.state || (api.looksBlank && api.looksBlank(snap.state)) || b.sig !== sigOf(json)) return;
    backingUp = true;
    try {
      const keys = Object.keys(snap.images || {}).filter((x) => typeof snap.images[x] === 'string');
      await cloud.backup(b.id, JSON.parse(json), keys, b.name || api.projectName(), !!b.shared);
      done[k] = day; const ks = Object.keys(done); for (const x of ks.slice(0, Math.max(0, ks.length - 60))) delete done[x];
      ls.set(BACKUP_DAY, done);
    } catch (e) { /* tried again with the next save */ } finally { backingUp = false; }
  }
  async function push() {
    clearTimeout(timer); timer = 0;
    if (!user()) return;
    if (pushing) { again = true; return; }
    if (api.holding && api.holding()) { clearTimeout(retry); retry = setTimeout(push, 1500); return; } // trying something out on this screen: nothing goes up until it is done
    if (!myBind() && !following()) return;
    if (myBind() && myBind().sig === currentSig()) { status('Saved to your account'); maybeBackup(); return; }
    if (offline()) { clearTimeout(retry); retry = 0; status(OFFLINE); return; }
    if (myBind() && blankOverReal()) { status(api.looksBlank(api.snapshot().state) ? 'Not sent: only samples here, so your account copy is kept. Tap to open it' : 'Not sent, so your account copy is kept. Tap to choose', true, true); return; }
    pushing = true; if (PLAN) planNo = false; status('Saving to your account');
    let gone = false;
    // pictures going up, said on the line and in Put it in your account while they go
    const progress = (sent, total) => { sending = sent < total ? `Sending your pictures: ${sent} of ${total}` : ''; status(sending ? 'Saving to your account: ' + sent + ' of ' + total + ' pictures' : 'Saving to your account'); if (onSending) onSending(sending); };
    try {
      for (let tries = 0; ; tries++) {
        const snap = api.snapshot(), json = JSON.stringify(snap.state), sig = sigOf(json), b = myBind();
        if (b && b.sig === sig) break;
        const state = JSON.parse(json), name = api.projectName();
        if (!b) {
          const r = await cloud.create(state, snap.images, name, doneSet(), { progress });
          setBind({ uid: user().id, id: r.id, rev: r.rev, sig, name: r.name, shared: false, mine: true }); setBase(r.id, json);
          break;
        }
        if (b.role === 'comment') { const r = await pushComments(b, json, snap.images); if (r === 'again') continue; break; }
        const r = await cloud.save(b.id, b.rev, state, snap.images, name, doneFor(b), { shared: !!b.shared, mine: b.mine !== false, progress });
        if (!r.conflict) {
          setBind({ ...b, rev: r.rev, sig, name: r.name || b.name, shared: !!(b.shared || r.shared) }); setBase(b.id, json);
          // sharing was switched on from another device: the artwork goes where everyone can see it
          if (r.shared && !b.shared && b.mine !== false) await cloud.startSharing(b.id, snap.images, doneSet('p/' + b.id));
          break;
        }
        // someone saved it elsewhere since this device last did, or it is no longer in the account
        if (!(await cloud.meta(b.id))) {
          setBind(null); follow(false); gone = true; goneName = b.name || api.projectName();
          status('Not in your account any more. Tap to put it back', true, true);
          break;
        }
        const p = await cloud.load(b.id);
        markUp(p);
        if (!p.shared) {
          // changed on another of this person's devices as well: keep both, this one as its own project
          const copyName = cutText(name + ' (' + deviceName() + ')', 80);
          const c = await cloud.create(state, snap.images, copyName, doneSet(), PLAN ? { safetyOf: b.id } : undefined);
          setBind({ uid: user().id, id: c.id, rev: c.rev, sig, name: c.name, shared: false, mine: true }); setBase(c.id, json);
          api.toast(`This project was also changed on another device. Both are in your account: this one is "${c.name}".`);
          break;
        }
        // worked on together: put both people's changes together and save that
        if (tries >= 3) throw new Error('Still changing elsewhere');
        if (api.busy && api.busy()) { pushing = false; clearTimeout(retry); retry = setTimeout(push, 1500); return; }
        if (myBind() !== b || currentSig() !== sig) continue; // changed while loading: start again
        const merged = mergeStates(baseFor(b.id), state, p.state);
        const said = await api.open(merged, { ...p.images, ...snap.images }, p.name, { live: true });
        setBind({ ...b, rev: p.rev, sig: '', name: p.name, shared: true, mine: p.mine }); setBase(b.id, JSON.stringify(p.state));
        if (!(said && said.toasted)) liveNote(`Your changes and ${p.editedBy || 'the other person'}'s are both in "${p.name}".`, true);
      }
      retry = 0;
      if (myBind() && myBind().sig === currentSig()) stuck = '';
      if (!gone) status(myBind() && myBind().sig === currentSig() ? 'Saved to your account' : 'Saving to your account');
      if (!gone && myBind() && myBind().sig === currentSig()) maybeBackup();
    } catch (e) {
      if (PLAN && e && e.plan) { planNo = true; setBind(null); follow(false); clearTimeout(retry); retry = 0; stuck = ''; status('Saved on this device only'); if (api.planNeeded) api.planNeeded('projects'); return; }
      if (offline()) { status(OFFLINE); clearTimeout(retry); retry = 0; return; }
      stuck = await whyNot(e);
      status(STUCK, true, true);
      clearTimeout(retry); retry = setTimeout(push, 30000);
    } finally { sending = ''; if (onSending) onSending(''); if (pushing) { pushing = false; if (again) { again = false; push(); } } }
  }
  // The reason a send stopped, in plain words. When the line dropped, a quick read tells a dropped
  // line from an account that answers but did not take this send, and the step that failed is named.
  async function whyNot(e) {
    const why = plainError(e) || 'Your account did not take it.';
    if (!e || !e.step) return why;
    if (!e.net) return `Your account turned down ${e.step}: ${why}`;
    const up = await (cloud && cloud.ping ? cloud.ping() : Promise.resolve(false));
    return up ? `Your account is answering, but ${e.step} did not get through. Your work is still saved on this device, and it tries again by itself in 30 seconds.` : why;
  }
  // Someone who can only comment: what goes up is the account's project with their comments,
  // answers and reference pictures on it, and what is on screen becomes exactly that.
  async function pushComments(b, json, images) {
    const local = JSON.parse(json), have = (k) => typeof images[k] === 'string';
    const p = await cloud.load(b.id, have);
    markUp(p);
    if (myBind() !== b) return 'again';
    if (p.role !== 'comment') { setBind({ ...b, role: p.role }); return 'again'; } // the owner let them edit meanwhile
    const out = commentsOnto(baseFor(b.id), local, p.state);
    let rev = p.rev;
    if (JSON.stringify(out) !== JSON.stringify(p.state)) {
      const r = await cloud.saveComments(b.id, p.rev, out, p.keys, images, doneFor(b));
      if (r.conflict) return 'again';
      rev = r.rev;
    }
    if (myBind() !== b || currentSig() !== sigOf(json)) return 'again'; // changed while saving: start again
    const base = baseFor(b.id);
    if (p.rev !== b.rev || !base || JSON.stringify(withoutComments(local)) !== JSON.stringify(withoutComments(base))) {
      const said = await api.open(out, { ...p.images, ...images }, p.name, { live: true });
      if (p.rev !== b.rev && !(said && said.toasted)) liveNote(`${p.editedBy || 'Someone'} changed "${p.name}".`);
    }
    setBind({ ...b, rev, sig: currentSig(), name: p.name, shared: true, mine: false, role: 'comment' }); setBase(b.id, stateJson());
    return 'done';
  }
  // a short note when someone else's changes come in, at most once a minute unless it matters
  let lastNote = 0;
  function liveNote(text, always) { const now = Date.now(); if (!always && now - lastNote < 60000) return; lastNote = now; api.toast(text); }
  // Coming back to the app, and every few seconds while a shared project is open: a newer
  // version saved on another device, or by someone else on the project, opens here.
  // A try whose pictures did not all come changes nothing and waits half a minute before the next, so a
  // bad line is not asked for a big project every few seconds.
  let pulling = false, pullAfter = 0;
  async function pull(look) {
    if (look) lookPending = true;
    const b = myBind(); if (!b || pushing || pulling || opening || (!look && Date.now() < pullAfter)) return;
    pulling = true;
    try {
      let meta; try { meta = await cloud.meta(b.id); } catch (e) { return; }
      if (bind !== b) return;
      if (!meta) { // removed from the account on another device, or this person was taken off it
        setBind(null); follow(false);
        if (b.mine === false) { status('Saved on this device'); api.toast(`You are no longer on "${b.name}". It stays on this device.`); }
        else { goneName = b.name || api.projectName(); status('Not in your account any more. Tap to put it back', true, true); }
        return;
      }
      if (!!meta.shared !== !!b.shared || meta.mine !== (b.mine !== false) || (meta.role || 'edit') !== (b.role || 'edit')) {
        if ((meta.role || 'edit') !== (b.role || 'edit') && b.mine === false) api.toast(meta.role === 'comment' ? `You can now comment and answer on "${b.name}", but not change the tattoos.` : `You can now change the tattoos in "${b.name}".`);
        setBind({ ...b, shared: !!meta.shared, mine: meta.mine, role: meta.role || 'edit' });
      }
      const now = myBind();
      if (meta.rev <= now.rev) { if (lookPending) { lookPending = false; lookForChanges(); } return; }
      if (currentSig() !== now.sig) { pulling = false; push(); return; } // both changed: push keeps both, or puts them together
      if (now.shared && api.busy && api.busy()) return; // in the middle of something: the next check brings it in
      const p = await cloud.load(now.id);
      markUp(p);
      if (bind !== now || currentSig() !== now.sig) return;
      if (p.shared) {
        const said = await api.open(p.state, p.images, p.name, { live: true });
        setBind({ ...now, rev: p.rev, sig: currentSig(), name: p.name, shared: true, mine: p.mine, role: p.role }); setBase(now.id, stateJson());
        api.saveNow(); status('Saved to your account');
        if (lookPending) { lookPending = false; if (lookForChanges(said && said.toasted)) return; }
        if (!(said && said.toasted)) liveNote(`${p.editedBy || 'Someone'} changed "${p.name}".` + (p.missing.length ? ` ${p.missing.length} artwork file${p.missing.length === 1 ? ' is' : 's are'} still on the way.` : ''));
        return;
      }
      await api.open(p.state, p.images, p.name, { keepCopy: false, reason: 'Before the newer version from your account' });
      setBind({ ...now, rev: p.rev, sig: currentSig(), name: p.name }); setBase(now.id, stateJson());
      api.saveNow(); status('Saved to your account');
      api.toast('Opened the newest version from your account.' + (p.missing.length ? ` ${p.missing.length} artwork file${p.missing.length === 1 ? ' is' : 's are'} still missing.` : ''));
    } catch (e) { pullAfter = Date.now() + 30000; /* stay as we are; a later check tries again */ } finally { pulling = false; }
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) markSeen(); else if (user()) { pull(true); refreshBadge(); if (stuck && myBind() && myBind().sig !== currentSig()) push(); } });
  window.addEventListener('pagehide', () => markSeen());

  /* ---------- what changed since you last looked ---------- */
  // The shared project as it was when this person last had it on screen (when the app last
  // went to the background, or they last looked at the list), kept for a few projects.
  let lookPending = false;
  const seenAll = () => { const v = ls.get(SEEN); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; };
  function markSeen(id) {
    const b = myBind(); if (!b || !b.shared || (id && id !== b.id)) return;
    const all = seenAll(); delete all[b.id];
    const keep = Object.keys(all).slice(-2), next = {}; for (const k of keep) next[k] = all[k];
    next[b.id] = stateJson();
    try { localStorage.setItem(SEEN, JSON.stringify(next)); } catch (e) { try { localStorage.setItem(SEEN, JSON.stringify({ [b.id]: next[b.id] })); } catch (e2) { /* storage full: no list next time */ } }
  }
  // returns true when it told the person about the changes
  function lookForChanges(alreadyToasted) {
    const b = myBind(); if (!b || !b.shared) return false;
    const was = seenAll()[b.id];
    let before = null; try { before = was ? JSON.parse(was) : null; } catch (e) { before = null; }
    markSeen();
    if (!before) return false;
    const items = changesBetween(before, api.snapshot().state, { me: cloud.displayName(), inches: api.inches });
    if (!items.length) return false;
    ls.set(CHANGES, { uid: user().id, id: b.id, at: new Date().toISOString(), items: items.slice(0, 40) });
    if (items.length === 1 && alreadyToasted) return true;
    api.toast(items.length === 1 ? 'Since you last looked: ' + items[0].text + '.' : `${items.length} changes to "${b.name}" since you last looked.`, 'Show', () => { open(); show('changes'); });
    return true;
  }
  const lastChanges = () => { const c = ls.get(CHANGES), b = myBind(); return c && b && user() && c.uid === user().id && c.id === b.id && Array.isArray(c.items) ? c : null; };
  function changesView() {
    const c = lastChanges();
    const rows = h('div', { class: 'acct-list' });
    if (!c) rows.append(h('p', { class: 'muted', text: 'Nothing has changed since you last looked.' }));
    else for (const it of c.items) {
      const go = it.tattooId || it.noteId || it.refId;
      rows.append(h('div', { class: 'acct-item' }, h('div', { class: 'acct-name' }, h('span', { text: it.text })),
        go ? h('div', { class: 'acct-actions' }, h('button', { class: 'btn', type: 'button', text: 'Show', onclick: () => { close(); if (api.showChange) api.showChange(it); } })) : null));
    }
    put(header('What changed', () => show('home')), c ? h('p', { class: 'muted', text: `In "${myBind().name}" since you last looked, seen ${when(c.at)}.` }) : null, rows, msgEl);
  }
  setInterval(() => { const b = myBind(); if (b && b.shared && !document.hidden && navigator.onLine !== false) pull(); liveSync(); }, LIVE_MS);

  /* ---------- who else has it open right now ---------- */
  // Realtime presence on the shared project's own channel: who is here, and which tattoo each
  // has selected. Nothing is stored. When Realtime is not there, this stays quiet and the
  // check every few seconds above does the work as before.
  const hereBtn = document.getElementById('hereNow');
  const nameOfLook = (id) => (id && api.tattooName ? api.tattooName(id) : '');
  function renderHere() {
    if (api.setPeers) api.setPeers(liveOthers);
    if (liveOthers.length && api.tried) api.tried('hereNow');
    if (!hereBtn) return;
    const list = liveOthers.slice(0, 3);
    hereBtn.hidden = !list.length;
    hereBtn.replaceChildren(...list.map((o) => { const i = document.createElement('i'); i.textContent = firstLetter(o.name); return i; }));
    if (liveOthers.length > 3) { const i = document.createElement('i'); i.className = 'more'; i.textContent = '+' + (liveOthers.length - 3); hereBtn.append(i); }
    const names = liveOthers.map((o) => o.name || 'Someone');
    const label = names.length ? `${names.length === 1 ? names[0] + ' is' : names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1] + ' are'} here now` : '';
    hereBtn.setAttribute('aria-label', label); hereBtn.title = label;
    const rowsKey = liveOthers.map((o) => [o.id, o.look, !!o.view].join()).join('|');
    if (view === 'home' && !root.hidden && rowsKey !== hereRowsKey) { hereRowsKey = rowsKey; renderHereRows(); }
  }
  // "here now · looking at Rose" on the people in Work on it together
  // shown on each person's own row once the list of people is in, on their own row until then
  let hereRowsKey = '';
  function renderHereRows() {
    hereRowsKey = liveOthers.map((o) => [o.id, o.look, !!o.view].join()).join('|');
    const box = document.getElementById('acctHereNow'); if (!box) return;
    const together = document.getElementById('acctTogether');
    for (const e of together.querySelectorAll('.acct-here-line')) e.remove();
    const loose = [];
    for (const o of liveOthers) {
      const n = nameOfLook(o.look), text = 'Here now' + (n ? ` · looking at ${n}` : '');
      const row = [...together.querySelectorAll('[data-uid]')].find((e) => e.dataset.uid === o.id) || together.querySelector('[data-owner]');
      const follow = o.view && api.follow ? h('button', { class: 'btn acct-here-line acct-follow', type: 'button', text: 'Follow their view', onclick: () => { close(); api.follow(o.id); } }) : null;
      if (row) {
        row.querySelector('.acct-name').append(h('small', { class: 'acct-turn yours acct-here-line', text }));
        if (follow) { let acts = row.querySelector('.acct-actions'); if (!acts) { acts = h('div', { class: 'acct-actions' }); row.append(acts); } acts.prepend(follow); }
      } else loose.push(h('div', { class: 'acct-item' }, h('div', { class: 'acct-name' }, h('b', { text: o.name || 'Someone' }), h('small', { class: 'acct-turn yours acct-here-line', text })), follow ? h('div', { class: 'acct-actions' }, follow) : null));
    }
    box.replaceChildren(...loose); box.hidden = !loose.length;
  }
  function liveLeave() {
    if (live) { try { live.leave(); } catch (e) { /* gone already */ } }
    live = null; liveFor = null; lastTrack = ''; liveSeenOnce = false;
    if (liveOthers.length) { liveOthers = []; renderHere(); }
  }
  async function liveSync() {
    const b = myBind(), want = b && b.shared && !document.hidden && navigator.onLine !== false && cloud && cloud.presence ? b.id : null;
    if (liveFor && liveFor !== want) liveLeave();
    if (!want || live || liveJoining || Date.now() < liveFailedUntil) { if (live) liveTrack(); return; }
    liveJoining = true;
    try {
      const ch = await cloud.presence(want, (others) => {
        if (liveFor !== want) return;
        const had = new Set(liveOthers.map((o) => o.id));
        liveOthers = others; renderHere();
        const came = others.filter((o) => !had.has(o.id));
        if (came.length && liveSeenOnce && !(api.busy && api.busy())) api.toast(`${came.map((o) => o.name || 'Someone').join(' and ')} opened "${(myBind() || b).name}".`);
        liveSeenOnce = true;
        peersAhead();
      });
      if (myBind() !== b && (!myBind() || myBind().id !== want)) { ch.leave(); return; }
      live = ch; liveFor = want; liveTrack(true);
    } catch (e) { liveFailedUntil = Date.now() + 60000; } finally { liveJoining = false; }
  }
  // what this person has open, told to the others when it changes
  function liveTrack(force) {
    const b = myBind(); if (!live || !b) return;
    const meta = { name: cloud.displayName() || 'Someone', look: api.looking ? api.looking() : null, rev: b.rev || 0, view: api.view ? api.view() : null, point: api.point ? api.point() : null, typing: api.typing ? api.typing() : null };
    const key = JSON.stringify(meta);
    if (!force && key === lastTrack) return;
    lastTrack = key;
    Promise.resolve(live.track(meta)).catch(() => { lastTrack = ''; });
  }
  // someone here already has a newer version: bring it in now instead of at the next check
  function peersAhead() { const b = myBind(); if (b && liveOthers.some((o) => o.rev > (b.rev || 0))) pull(); }
  document.addEventListener('visibilitychange', () => { if (document.hidden) liveLeave(); else liveSync(); });
  if (hereBtn) hereBtn.addEventListener('click', async () => { try { await ready(); } catch (e) { return; } open(); show('home'); const box = document.getElementById('acctHereNow'); if (box) box.scrollIntoView({ block: 'center' }); });
  window.addEventListener('online', () => { if (user()) { if (myBind() || following()) push(); } else if (waitingForLine) { waitingForLine = false; connectSaved(); } });
  window.addEventListener('offline', () => { if (user() && (myBind() || following()) && !pushing) status(OFFLINE); });

  // Replacing the project on screen another way (Projects on this device, a backup file,
  // a new project): it is no longer the one in the account.
  function unbind() {
    if (!myBind()) return;
    setBind(null);
    if (following()) { clearTimeout(timer); timer = setTimeout(push, 1500); }
  }

  // Brings a project's pictures down on a screen of its own that says how many have come. Cancel, Done and
  // a tap outside stop it, and nothing on this device or in the account has changed. When the line fails
  // it says so, and Try again carries on from the pictures that have come. Gives back the project, or null
  // when it was stopped. first: something to finish before (sending what is on screen).
  let opening = null;
  async function bringProject(id, name, { first = null, without = true, back = () => show('home') } = {}) {
    if (opening) opening.stop();
    const got = {}, called = name ? `"${name}"` : 'the project';
    for (let must = true; ;) {
      const ctl = new AbortController(), me = opening = { stop: () => ctl.abort() };
      const line = h('p', { id: 'acctOpening', role: 'status', 'aria-live': 'polite', text: first ? 'Saving what is on screen first…' : 'Asking your account for it…' });
      const bar = h('div', { class: 'acct-bar-fill', hidden: true, role: 'progressbar', 'aria-label': 'Pictures', 'aria-valuemin': '0' }, h('i'));
      const slow = h('p', { class: 'muted', id: 'acctOpenSlow', hidden: true, text: 'This is taking a while. It is still trying, or you can cancel and come back later.' });
      const cancel = h('button', { class: 'btn', type: 'button', id: 'acctOpenCancel', text: 'Cancel', onclick: () => { me.stop(); back(); } });
      busy = false; open(); view = 'opening'; msgEl = null;
      panel.replaceChildren(header(`Opening ${called}`), line, bar, slow, h('div', { class: 'acct-row' }, cancel)); panel.scrollTop = 0;
      let quiet = 0; const heard = () => { clearTimeout(quiet); slow.hidden = true; quiet = setTimeout(() => { slow.hidden = false; }, 8000); };
      heard();
      const gone = new Promise((_, no) => ctl.signal.addEventListener('abort', () => no(stopped()), { once: true }));
      try {
        if (first) { await Promise.race([first(), gone]); first = null; line.textContent = 'Asking your account for it…'; heard(); }
        const p = await Promise.race([gone, cloud.load(id, null, { signal: ctl.signal, got, must, progress: (n, of) => {
          if (ctl.signal.aborted) return; heard();
          line.textContent = `${n} of ${of} picture${of === 1 ? '' : 's'}`; bar.hidden = false;
          bar.setAttribute('aria-valuemax', String(of)); bar.setAttribute('aria-valuenow', String(n)); bar.firstChild.style.width = (of ? 100 * n / of : 100) + '%';
        } })]);
        clearTimeout(quiet); slow.hidden = true; line.textContent = 'Putting it on the body…'; cancel.remove(); opening = null;
        await new Promise((r) => setTimeout(r, 30)); // the words show before the work starts
        return p;
      } catch (e) {
        clearTimeout(quiet); if (opening === me) opening = null;
        if (ctl.signal.aborted) return null;
        ctl.abort(); gone.catch(() => {});
        // what next: again (with what has come), without the pictures that would not, or not at all
        const n = Object.keys(got).length;
        const next = await new Promise((pick) => {
          opening = { stop: () => pick('no') };
          const b = (id2, text, what, cls = 'btn') => h('button', { class: cls, type: 'button', id: id2, text, onclick: () => pick(what) });
          panel.replaceChildren(header(`Opening ${called}`), h('p', { class: 'acct-msg', role: 'status', id: 'acctOpenWhy', text: e && e.step && !e.net ? 'Your account would not hand over some of the pictures.' : plainError(e) }),
            h('p', { class: 'muted', text: n ? `${n} picture${n === 1 ? ' has' : 's have'} come so far, and Try again carries on from there. Nothing has changed here or in your account.` : 'Nothing has changed here or in your account.' }),
            h('div', { class: 'acct-row' }, b('acctOpenAgain', 'Try again', 'again', 'btn primary'), without && n ? b('acctOpenWithout', 'Open a copy without the rest', 'without') : null, b('acctOpenCancel', 'Cancel', 'cancel')));
        });
        opening = null;
        if (next === 'no') return null;
        if (next === 'cancel') { back(); return null; }
        must = next !== 'without';
      }
    }
  }

  // Open on a project in the list
  async function openNow(r) {
    try { await openFromAccount(r.id, '', r.name); } catch (e) { if (view === 'opening') show('home'); msg(plainError(e)); if (root.hidden) api.toast(plainError(e)); }
  }
  async function openFromAccount(id, said, name = '') {
    const b = myBind();
    if (b && b.id === id) { close(); if (said) api.toast(said); return; }
    const p = await bringProject(id, name, { first: b ? push : null }); // what is on screen goes to the account first
    if (!p) return;
    const safe = myBind() && myBind().sig === currentSig();
    markUp(p);
    await api.open(p.state, p.images, p.name, { keepCopy: !safe, reason: 'Before opening a project from your account' });
    // opened without some of its pictures: a copy on this device only, so the one in the account keeps them all
    if (p.failed.length) {
      setBind(null); follow(false); api.saveNow(); status('Saved on this device only'); close();
      api.toast(`Opened a copy of "${p.name}" on this device without ${p.failed.length} picture${p.failed.length === 1 ? '' : 's'}. The one in your account is untouched.` + (safe ? '' : ' What was on screen is kept in Projects on this device.'));
      return;
    }
    setBind({ uid: user().id, id: p.id, rev: p.rev, sig: currentSig(), name: p.name, shared: p.shared, mine: p.mine, ownerName: p.ownerName, role: p.role }); setBase(p.id, stateJson());
    follow(true);
    const told = p.shared && lookForChanges();
    api.saveNow(); status('Saved to your account');
    close();
    if (told && safe && !p.missing.length) return;
    api.toast((said || `Opened "${p.name}" from your account.`) + (p.missing.length ? ` ${p.missing.length} artwork file${p.missing.length === 1 ? ' is' : 's are'} missing.` : '') + (safe ? '' : ' What was on screen is kept in Projects on this device.'));
  }

  /* ---------- working on a project together ---------- */
  async function joinWith(token) {
    open(); view = 'busy'; panel.replaceChildren(header('Join a project'), h('p', { text: 'Joining…' }));
    try {
      const j = await cloud.acceptInvite(token);
      if (api.tried) api.tried('together');
      const role = await cloud.roleIn(j.id);
      await openFromAccount(j.id, role === 'comment'
        ? `You joined "${j.name}"${j.ownerName ? ' with ' + j.ownerName : ''} to comment and answer. Tap a tattoo to say yes or ask for a change.`
        : `You joined "${j.name}"${j.ownerName ? ' with ' + j.ownerName : ''}. You both see changes as they happen.`, j.name);
    } catch (e) { show('home'); msg(plainError(e)); }
  }
  async function makeInvite(role = 'edit') {
    if (!myBind()) { follow(true); ls.set(ASKED, user().id); await push(); }
    let b = myBind();
    if (!b) throw notThere('Could not reach your account. Try again in a moment.');
    if (b.mine === false) throw new Error('Only the person who owns this project can invite people.');
    if (!b.shared) {
      await push();
      b = myBind();
      await cloud.startSharing(b.id, api.snapshot().images, doneSet('p/' + b.id));
      setBind({ ...myBind(), shared: true });
    }
    const token = await cloud.invite(b.id, role);
    if (api.tried) api.tried(role === 'comment' ? 'comment-invite' : 'together');
    show('invite', { url: location.origin + location.pathname + '?join=' + token, role });
  }

  /* ---------- after signing in ---------- */
  async function afterSignIn() {
    const u = user();
    if (api.tried) api.tried();
    if (PLAN && api.planUser) api.planUser();
    syncPrefs(false);
    if (bind && bind.uid !== u.id) setBind(null);
    refreshBadge();
    // signed in only to see their links or delete the account: nothing is sent up first
    ls.set(KNOWN, '1');
    if (goAfter) { const v = goAfter; goAfter = null; if (v === 'send') sendLink(); else show(v); return; }
    if (pendingJoin) { const t = pendingJoin; pendingJoin = null; await joinWith(t); return; }
    // this device's save was missing or unreadable: bring the account's copy back instead of sending the blank one up
    if (myBind() && blankOverReal()) {
      const b = myBind();
      try {
        const p = await openAccountCopy(b);
        api.toast(`This device had no tattoos saved, so "${p.name}" was opened from your account.`);
      } catch (e) { status('Not sent: only samples here, so your account copy is kept. Tap to open it', true, true); }
      return;
    }
    if (myBind()) { pull(true); status(myBind().sig === currentSig() ? 'Saved to your account' : 'Saving to your account'); if (myBind().sig !== currentSig()) push(); if (!root.hidden && view === 'signin') show('home'); return; }
    if (following()) { push(); if (!root.hidden && view === 'signin') show('home'); return; }
    if (pendingShare) { const s = pendingShare; pendingShare = null; follow(true); ls.set(ASKED, u.id); await push(); close(); api.toast(myBind() ? `"${s}" is saved to your account.` : PLAN && planNo ? `"${s}" is saved on this device. The free plan keeps one project in your account.` : 'Signed in. Your account could not be reached just now; it will try again.'); return; }
    if (!asked()) { if (!resetting) { open(); show('move'); } return; }
    status('Saved on this device only');
    if (!root.hidden && view === 'signin') show('home');
  }

  /* ---------- the panel ---------- */
  const root = h('div', { id: 'account', class: 'scrim', hidden: true });
  const panel = h('div', { class: 'modal glass acct', role: 'dialog', 'aria-labelledby': 'acctTitle' });
  root.append(panel);
  (document.getElementById('viewport') || document.body).append(root);
  root.addEventListener('click', (e) => { if (e.target === root) close(); });
  root.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Escape') close(); });
  let homeFilter = 'all';
  let view = 'home', busy = false, mode = 'create', msgEl = null, codeEmail = '', codeMode = 'signup', resetting = false, pendingShare = null, pendingJoin = null, goAfter = null;
  // focus the first field, unless the person is already typing in one
  const focusSoon = (el) => setTimeout(() => { const a = document.activeElement; if (!(a && a.tagName === 'INPUT' && panel.contains(a))) el.focus(); }, 60);
  const put = (...kids) => panel.append(...kids.flat().filter((k) => k != null && k !== false));
  // back: a leading Back in the sheet's own bar, like a navigation bar, in place of a Back at the bottom
  const header = (title, back) => h('header', { class: back ? 'acct-bar' : null },
    back ? h('button', { class: 'btn quiet acct-back', type: 'button', text: 'Back', onclick: () => { if (!busy) back(); } }) : null,
    h('h2', { id: 'acctTitle', text: title }), h('button', { class: 'btn acct-close', type: 'button', text: 'Done', onclick: () => close() }));
  const msg = (text, good) => { if (msgEl) { msgEl.textContent = text || ''; msgEl.classList.toggle('good', !!good); } };
  // One thing at a time: everything but Done is off while it runs. Done puts the panel away and the work
  // finishes by itself (opening the panel again shows it still going), and a try that fails with the panel
  // away says so in a toast. After a few seconds it says that it is still going.
  const run = async (fn) => {
    if (busy) { msg('Still finishing the last thing. Try again in a moment.'); return; }
    busy = true; msg('');
    const all = () => panel.querySelectorAll('button:not(.acct-close),input');
    all().forEach((b) => { b.disabled = true; });
    const t = setTimeout(() => { if (busy && msgEl && !msgEl.textContent) msg('Still working on it. You can press Done and carry on, and it finishes by itself.', true); }, 4000);
    try { await fn(); clearTimeout(t); if (msgEl && /^Still working on it/.test(msgEl.textContent)) msg(''); } catch (e) { msg(plainError(e)); if (root.hidden) api.toast(plainError(e)); }
    finally { clearTimeout(t); busy = false; all().forEach((b) => { b.disabled = false; }); }
  };
  function open() { root.hidden = false; }
  function close() { root.hidden = true; goAfter = null; if (opening) opening.stop(); }

  function show(v, extra) {
    view = v; panel.replaceChildren(); msgEl = h('p', { class: 'acct-msg', role: 'status', 'aria-live': 'polite' });
    if (v === 'signin') signInView(extra);
    else if (v === 'code') codeView();
    else if (v === 'move') moveView();
    else if (v === 'home') homeView();
    else if (v === 'link') linkView(extra);
    else if (v === 'shared') sharedView(extra);
    else if (v === 'dead') deadView(extra);
    else if (v === 'invite') inviteView(extra);
    else if (v === 'inviteRole') inviteRoleView();
    else if (v === 'changes') changesView();
    else if (v === 'fix') fixView(extra);
    else if (v === 'links') linksView();
    else if (v === 'delete') deleteView();
    panel.scrollTop = 0;
  }

  function signInView(note) {
    const name = h('input', { type: 'text', autocomplete: 'name', placeholder: 'Your name', maxlength: '60', 'aria-label': 'Your name' });
    const email = h('input', { type: 'email', autocomplete: 'email', autocapitalize: 'none', spellcheck: 'false', placeholder: 'Email', 'aria-label': 'Email', inputmode: 'email' });
    const pass = h('input', { type: 'password', autocomplete: mode === 'create' ? 'new-password' : 'current-password', placeholder: mode === 'create' ? 'Make a password (6 or more)' : 'Password', 'aria-label': 'Password', minlength: '6' });
    const go = h('button', { class: 'btn primary', type: 'submit', text: mode === 'create' ? 'Create account' : 'Sign in' });
    const tabs = h('div', { class: 'acct-seg', role: 'group', 'aria-label': 'New or returning' },
      h('button', { class: 'btn', type: 'button', 'aria-pressed': mode === 'create' ? 'true' : 'false', text: 'New here', onclick: () => { mode = 'create'; show('signin', note); } }),
      h('button', { class: 'btn', type: 'button', 'aria-pressed': mode === 'signin' ? 'true' : 'false', text: 'I have an account', onclick: () => { mode = 'signin'; show('signin', note); } }));
    const form = h('form', { class: 'acct-form', onsubmit: (e) => {
      e.preventDefault();
      const em = email.value.trim(), pw = pass.value;
      if (!/^\S+@\S+\.\S+$/.test(em)) { msg('Type your email address.'); email.focus(); return; }
      if (pw.length < 6) { msg(mode === 'create' ? 'Make a password of at least 6 characters.' : 'Type your password.'); pass.focus(); return; }
      run(async () => {
        if (mode === 'create') {
          const r = await cloud.signUp(em, pw, name.value.trim());
          if (r.needsConfirm) { mode = 'signin'; show('signin'); msg('Account made. Open the link in the email we sent to ' + em + ', then sign in here.', true); }
        } else await cloud.signIn(em, pw);
      });
    } }, mode === 'create' ? name : null, email, pass, go);
    put(header(mode === 'create' ? 'Make your account' : 'Sign in'), logo(64),
      h('p', { class: 'muted', text: note || 'Keep your projects in your account and open them on any device. Ink It Through still works without one, on this device only.' }),
      tabs, form, msgEl,
      mode === 'create' ? h('p', { class: 'muted', id: 'acctAge', text: 'You need to be 18 or older to use Ink It Through.' }) : null,
      !emailCodes ? null : h('button', { class: 'btn quiet', type: 'button', id: mode === 'create' ? 'acctCodeSignup' : 'acctForgot', text: mode === 'create' ? 'Sign up with an emailed code instead' : 'Forgot your password? Email me a code', onclick: () => {
        const em = email.value.trim(); if (!/^\S+@\S+\.\S+$/.test(em)) { msg('Type your email address first.'); email.focus(); return; }
        run(async () => { codeMode = mode === 'create' ? 'signup' : 'reset'; await cloud.sendCode(em, mode === 'create'); codeEmail = em; show('code'); });
      } }));
    if (api.openPolicy) put(h('button', { class: 'btn quiet', type: 'button', id: 'acctPolicy', text: 'Privacy policy', onclick: () => api.openPolicy() }));
    focusSoon(mode === 'create' ? name : email);
  }

  function codeView() {
    const code = h('input', { type: 'text', inputmode: 'numeric', autocomplete: 'one-time-code', placeholder: '6-digit code', 'aria-label': 'Code from the email', maxlength: '10' });
    put(header('Check your email'),
      h('p', { text: `We sent a code to ${codeEmail}. Type it here. It can take a minute to arrive.` }),
      h('form', { class: 'acct-form', onsubmit: (e) => { e.preventDefault(); const c = code.value.replace(/\D/g, ''); if (c.length < 6) { msg('Type the code from the email.'); return; } run(async () => {
        if (codeMode === 'reset') resetting = true;
        try { await cloud.verifyCode(codeEmail, c); } catch (err) { resetting = false; throw err; }
        if (codeMode === 'reset') passwordView(true);
      }); } }, code, h('button', { class: 'btn primary', type: 'submit', text: codeMode === 'reset' ? 'Next' : 'Sign in' })),
      msgEl,
      h('div', { class: 'acct-row' }, h('button', { class: 'btn quiet', type: 'button', text: 'Send a new code', onclick: () => run(async () => { await cloud.sendCode(codeEmail, codeMode !== 'reset'); msg('A new code is on its way.', true); }) }), h('button', { class: 'btn quiet', type: 'button', text: 'Back', onclick: () => show('signin') })));
    focusSoon(code);
  }

  function moveView() {
    const snap = api.snapshot(), n = howMany(snap.state), name = api.projectName();
    const shelfBox = h('input', { type: 'checkbox', id: 'acctShelf' });
    const shelfRow = h('label', { class: 'acct-check', for: 'acctShelf', hidden: true }, shelfBox, h('span', { text: '' }));
    if (!(PLAN && api.planFull && !api.planFull())) import('./shelf.js').then(async ({ openProjectShelf }) => { try { const s = await openProjectShelf(); const rows = await s.list(); s.close(); if (rows.length) { shelfRow.hidden = false; shelfRow.querySelector('span').textContent = `Also add the ${rows.length} project${rows.length === 1 ? '' : 's'} saved in Projects on this device`; shelfRow.dataset.n = rows.length; } } catch (e) { /* no shelf */ } });
    const done = () => { ls.set(ASKED, user().id); };
    put(header('Signed in'),
      h('p', { text: `Add what is on this device to your account? "${name}" has ${n}.` }),
      h('p', { class: 'muted', text: 'If this is someone else\'s device, choose Not now. Their work stays here and nothing goes into your account.' }),
      shelfRow, msgEl,
      h('div', { class: 'acct-row' },
        h('button', { class: 'btn primary', type: 'button', text: 'Add to my account', onclick: () => run(async () => {
          follow(true);
          await push();
          if (!myBind()) { if (PLAN && planNo) { done(); show('home'); msg(notThere('').message); return; } throw new Error('Could not reach your account. Your work is still saved on this device. Try again in a moment.'); }
          if (shelfBox.checked) {
            const { openProjectShelf } = await import('./shelf.js'); const s = await openProjectShelf();
            try { for (const r of await s.list()) { const row = await s.get(r.id); if (row) await cloud.create(row.state, row.images, row.name, doneSet()); } } catch (e) { if (!(PLAN && e && e.plan)) throw e; done(); show('home'); msg(plainError(e)); return; } finally { s.close(); }
          }
          done(); show('home');
        }) }),
        h('button', { class: 'btn', type: 'button', text: 'Not now', onclick: () => { done(); status('Saved on this device only'); show('home'); } })));
  }

  // A copy of the project on screen, as this person's own project in their account: theirs to
  // change freely (also for someone who can only comment on the shared one). The shared project
  // stays as it is for everyone else; this screen moves to the copy.
  const copyBtn = () => h('button', { class: 'btn', type: 'button', id: 'acctCopy', text: 'Make my own copy', onclick: () => run(async () => { if (PLAN && api.planMayAdd && !(await api.planMayAdd())) return; await makeCopy(); }) });
  // the names of the people on the shared project on screen, for @mentions; fetched now and then
  let knownPeople = { id: null, names: [], at: 0 }, peopleAsking = false;
  function people() {
    const b = myBind(); if (!b || !(b.shared || b.mine === false)) return [];
    if ((knownPeople.id !== b.id || Date.now() - knownPeople.at > 60000) && !peopleAsking && cloud) {
      peopleAsking = true;
      cloud.members(b.id).then((ms) => { if (myBind() && myBind().id === b.id) knownPeople = { id: b.id, names: [b.mine === false ? b.ownerName : '', ...ms.map((m) => m.name)].filter(Boolean), at: Date.now() }; })
        .catch(() => { knownPeople = { id: b.id, names: knownPeople.id === b.id ? knownPeople.names : [], at: Date.now() }; }).finally(() => { peopleAsking = false; });
    }
    return knownPeople.id === b.id ? knownPeople.names : [];
  }
  async function makeCopy() {
    const b = myBind(); if (!b) return;
    // bring in the newest shared version first, and send this screen's own changes, so the copy has everything
    for (let i = 0; i < 100 && (pushing || pulling); i++) await new Promise((r) => setTimeout(r, 100));
    await pull();
    for (let i = 0; i < 100 && (pushing || pulling); i++) await new Promise((r) => setTimeout(r, 100));
    if (b.role !== 'comment' && myBind() && myBind().sig !== currentSig()) await push();
    const from = myBind() || b, snap = api.snapshot(), json = JSON.stringify(snap.state);
    const name = cutText(from.name.replace(/ \(my copy\)$/, '') + ' (my copy)', 80);
    const r = await cloud.create(JSON.parse(json), snap.images, name, doneSet());
    markSeen();
    setBind({ uid: user().id, id: r.id, rev: r.rev, sig: sigOf(json), name: r.name, shared: false, mine: true }); setBase(r.id, json); follow(true);
    api.rename(r.name); // its own name inside too; saved with the next push
    close(); api.toast(`"${r.name}" is your own copy, in your account. "${from.name}" stays as it is for everyone on it.`);
    if (api.tried) api.tried('ownCopy');
  }
  const hereRows = () => { const box = h('div', { class: 'acct-list acct-here-now', id: 'acctHereNow' }); box.hidden = true; queueMicrotask(renderHereRows); return box; };
  /* ---------- putting this device's project in the account, safely ---------- */
  // What the account holds is looked at first. The send goes ahead in one tap when the account
  // copy is the one this device last matched, is gone, or holds only the samples. When it holds
  // other real work, the one tap keeps both, and replacing it is a second, named step that first
  // keeps the account's copy on this device (Find my saves).
  // art waiting to be placed is counted too, so a project holding only that never reads as 0 tattoos (QA batch 100)
  const n_ = (n, w = 0) => { const t = `${n} tattoo${n === 1 ? '' : 's'}`; return !w ? t : n ? `${t} and ${w} waiting to be placed` : `${w} piece${w === 1 ? '' : 's'} waiting to be placed`; };
  const waitOf = (s) => (api.waitingCount ? api.waitingCount(s) : 0);
  // waits for the send to finish, however long a big project's pictures take (it used to give up
  // after a minute and show the reason of the try before, as if this one had failed)
  async function waitPush() { await push(); for (let i = 0; i < 8000 && (pushing || again); i++) await new Promise((r) => setTimeout(r, 150)); }
  const there = () => !!(myBind() && myBind().sig === currentSig());
  async function planFix() {
    const local = api.snapshot().state, n = api.realCount(local), w = waitOf(local), name = api.projectName(), b = myBind();
    if (!b) return { kind: goneName ? 'gone' : 'add', n, w, name: goneName || name };
    if (b.sig === currentSig()) return { kind: 'done', name: b.name };
    const row = await inTime(cloud.peek(b.id), 15000);
    if (!row) return { kind: 'gone', n, w, name: b.name };
    const m = api.realCount(row.state), mw = waitOf(row.state), blank = !row.state || api.looksBlank(row.state);
    if (sigOf(JSON.stringify(row.state)) === currentSig()) return { kind: 'same', row };
    // this device lost its own save and came up empty: the account's real work is never sent over in one tap
    const lost = lostHere(b);
    if (lost && !blank && api.looksBlank(local)) return { kind: 'open', m, mw, name: row.name };
    if (lost && !blank) return { kind: 'both', n, w, m, mw, name: row.name, rev: row.rev, at: row.updated_at, by: row.edited_by || '' };
    if (row.rev === b.rev || b.shared || b.role === 'comment') return { kind: 'send', n, w, name: row.name };
    if (blank) return { kind: 'blank', n, w, name: row.name, rev: row.rev, s: Array.isArray(row.state && row.state.tattoos) ? row.state.tattoos.length : 0 };
    return { kind: 'both', n, w, m, mw, name: row.name, rev: row.rev, at: row.updated_at, by: row.edited_by || '' };
  }
  function fixView() {
    const body = h('div', { class: 'acct-fix', id: 'acctFix' }, h('p', { class: 'muted', text: 'Looking at the copy in your account…' }));
    const why = stuck ? h('p', { class: 'muted acct-why', text: 'Last try: ' + stuck }) : null;
    put(header('Put it in your account', () => show('home')), body, msgEl, why);
    const doneNow = (text) => { stuck = ''; goneName = ''; if (api.tried) api.tried('accountFix'); status('Saved to your account'); body.replaceChildren(h('p', { class: 'acct-here good', text })); why && why.remove(); };
    const go = (label, fn, id, cls = 'btn primary') => h('button', { class: cls, type: 'button', id, text: label, onclick: () => run(fn) });
    const sendOrSay = async (okText) => {
      const line = h('p', { class: 'muted', id: 'acctFixSending', text: 'Sending…' }); body.append(line); stuck = '';
      onSending = (t) => { line.textContent = t || 'Sending…'; };
      try { await waitPush(); } finally { onSending = null; line.remove(); }
      if (!there() && why && stuck) why.textContent = 'Last try: ' + stuck;
      if (!there()) throw new Error(stuck ? 'It did not go: ' + stuck : 'It did not go. Your account did not take it, so try again in a moment.');
      doneNow(okText);
    };
    const draw = (p) => {
      if (view !== 'fix') return;
      const k = p.kind;
      if (k === 'done') { doneNow(`"${p.name}" is saved to your account.`); return; }
      if (k === 'same') { setBind({ ...myBind(), rev: p.row.rev, sig: currentSig(), name: p.row.name }); setBase(p.row.id, stateJson()); doneNow(`"${p.row.name}" is already in your account, exactly as it is here.`); return; }
      if (k === 'unreachable') { body.replaceChildren(h('p', { text: 'Your account did not answer, so nothing changed. Your work is safe on this device.' }), h('div', { class: 'acct-row' }, go('Try again', async () => show('fix'), 'acctFixAgain'))); return; }
      if (k === 'add' || k === 'gone') {
        body.replaceChildren(h('p', { text: k === 'gone' ? `"${p.name}" is not in your account any more. Put this one, with ${n_(p.n, p.w)}, back in it?` : `"${p.name}" with ${n_(p.n, p.w)} is only on this device. Put it in your account?` }),
          h('div', { class: 'acct-row' }, go('Put it in my account', async () => { setBind(null); follow(true); ls.set(ASKED, user().id); await sendOrSay(`"${api.projectName()}" is saved to your account.`); }, 'acctFixGo')));
        return;
      }
      if (k === 'open') {
        body.replaceChildren(h('p', { text: `This device has only the samples, and your account has "${p.name}" with ${n_(p.m, p.mw)}. Open it here?` }),
          h('div', { class: 'acct-row' }, h('button', { class: 'btn primary', type: 'button', id: 'acctFixGo', text: 'Open it here', onclick: async () => {
            try { const b = myBind(), got = await bringProject(b.id, p.name, { without: false, back: () => show('fix') }); if (!got) return; await openAccountCopy(b, got); show('fix'); } catch (e) { show('fix'); msg(plainError(e)); }
          } })));
        return;
      }
      if (k === 'send') {
        body.replaceChildren(h('p', { text: `Your account has the copy this device last saved. Send this one, with ${n_(p.n, p.w)}, now?` }),
          h('div', { class: 'acct-row' }, go('Put it in my account', () => { trusted.add(myBind().id); return sendOrSay(`"${p.name}" is saved to your account.`); }, 'acctFixGo')));
        return;
      }
      if (k === 'blank') {
        body.replaceChildren(h('p', { text: `The copy in your account has only the ${p.s === 1 ? 'sample' : 'samples'}. Put this project, with your ${n_(p.n, p.w)}, there in its place?` }),
          h('div', { class: 'acct-row' }, go('Put it in my account', async () => { const b = myBind(); trusted.add(b.id); setBind({ ...b, rev: p.rev, sig: '' }); await sendOrSay(`"${p.name}" is saved to your account with your ${n_(p.n, p.w)}.`); }, 'acctFixGo')));
        return;
      }
      // k === 'both': the account holds other real work
      const keepBoth = go('Keep both', async () => {
        const snap = api.snapshot(), json = JSON.stringify(snap.state);
        const c = await cloud.create(JSON.parse(json), snap.images, cutText(api.projectName() + ' (' + deviceName() + ')', 80), doneSet(), PLAN && myBind() ? { safetyOf: myBind().id } : undefined);
        setBind({ uid: user().id, id: c.id, rev: c.rev, sig: sigOf(json), name: c.name, shared: false, mine: true }); setBase(c.id, json); follow(true);
        doneNow(`Both are in your account now. This one is "${c.name}".`);
      }, 'acctFixBoth');
      const replace = h('button', { class: 'btn', type: 'button', id: 'acctFixReplace', text: 'Replace that copy…', onclick: () => {
        body.replaceChildren(h('p', { text: `This puts the ${n_(p.n, p.w)} on this device in your account in place of "${p.name}" with ${n_(p.m, p.mw)}. That copy is kept on this device first, in Share > Find my saves.` }),
          h('div', { class: 'acct-row' },
            go('Replace it', async () => {
              const b = myBind(), a = await cloud.load(b.id); markUp(a);
              if (a.rev !== p.rev) { show('fix'); throw new Error('The copy in your account changed just now, so nothing was replaced. Look again above.'); }
              await api.keepAside(a.state, a.images, `From your account, before this device replaced it`);
              trusted.add(b.id); setBind({ ...b, rev: a.rev, sig: '' }); await sendOrSay(`Replaced. "${p.name}" in your account now has your ${n_(p.n, p.w)}, and its old copy is in Find my saves.`);
            }, 'acctFixReplaceGo', 'btn danger'),
            h('button', { class: 'btn', type: 'button', text: 'Back', onclick: () => draw(p) })));
      } });
      body.replaceChildren(h('p', { text: `Your account has a different "${p.name}" with ${n_(p.m, p.mw)}${p.by ? `, last changed by ${p.by}` : ''}${p.at ? ` on ${when(p.at)}` : ''}. This device has ${n_(p.n, p.w)}.` }),
        h('p', { class: 'muted', text: 'Keep both puts this one in your account as its own project and changes nothing else.' }),
        h('div', { class: 'acct-row' }, keepBoth, replace));
    };
    planFix().then(draw, (e) => draw({ kind: 'unreachable', why: plainError(e) }));
  }
  // the account's copy, opened on this device in place of the samples (what is on screen is kept)
  async function openAccountCopy(b, p) {
    if (!p) p = await cloud.load(b.id);
    markUp(p);
    await api.open(p.state, p.images, p.name, { keepCopy: true, reason: 'Before opening a project from your account' });
    setBind({ ...b, rev: p.rev, sig: currentSig(), name: p.name, shared: p.shared, mine: p.mine, role: p.role }); setBase(p.id, stateJson());
    api.saveNow(); stuck = ''; status('Saved to your account');
    return p;
  }

  async function homeView() {
    const u = user(), b = myBind(), safe = b && b.sig === currentSig();
    const list = h('div', { class: 'acct-list' }, h('p', { class: 'muted', text: 'Loading your projects…' }));
    const here = stuckOn
      ? h('div', { class: 'acct-here' }, h('p', { text: `"${api.projectName()}" is saved on this device but not in your account yet.` }), h('button', { class: 'btn primary', type: 'button', id: 'acctFixGo', text: 'Put it in my account', onclick: () => show('fix') }))
      : b
      ? h('p', { class: 'acct-here good', text: safe ? `"${b.name}" is saved to your account.` : `"${b.name}" is saving to your account.` })
      : h('div', { class: 'acct-here' }, h('p', { text: `"${api.projectName()}" is only on this device.` }), h('button', { class: 'btn primary', type: 'button', text: 'Save it to my account', onclick: () => run(async () => { follow(true); ls.set(ASKED, u.id); await push(); if (!myBind()) throw notThere('Could not reach your account. Try again in a moment.'); show('home'); msg('Saved to your account.', true); }) }));
    // working on the project on screen together with someone
    const people = h('div', { class: 'acct-list' });
    const changed = lastChanges();
    const changedBtn = changed ? h('button', { class: 'btn', type: 'button', id: 'acctChanges', text: `What changed (${changed.items.length})`, onclick: () => show('changes') }) : null;
    const together = b && b.mine === false
      ? h('div', { class: 'acct-together', id: 'acctTogether' },
          h('h3', { class: 'shHead', text: 'Working on it together' }),
          h('p', { class: 'muted', text: b.role === 'comment' ? 'You can pin comments, say yes or ask for a change on each tattoo, and add reference pictures. Only the people who can edit move the tattoos.' : 'You see each other\'s changes as they happen.' }), hereRows(), people,
          changedBtn ? h('div', { class: 'acct-row' }, changedBtn) : null,
          h('div', { class: 'acct-row' }, copyBtn(), h('button', { class: 'btn quiet danger', type: 'button', text: 'Leave this project', onclick: () => leaveRow(people, b) })))
      : h('div', { class: 'acct-together', id: 'acctTogether' },
          h('h3', { class: 'shHead', text: 'Work on it together' }),
          h('p', { class: 'muted', text: b && b.shared ? 'Everyone here sees the same tattoos, and each other\'s changes as they happen.' : 'Invite your partner or your artist into this project. You both see the same tattoos and each other\'s changes as they happen.' }),
          hereRows(), people,
          h('div', { class: 'acct-row' }, h('button', { class: 'btn primary', type: 'button', id: 'acctInvite', text: 'Invite someone', onclick: () => show('inviteRole') }), changedBtn, b && b.shared ? copyBtn() : null));
    put(header('Your account'),
      h('p', { class: 'muted', text: `Signed in as ${cloud.displayName(u)}${u.email ? ' (' + u.email + ')' : ''}` }),
      here, PLAN && api.planRow ? api.planRow() : null, together, h('h3', { class: 'shHead', text: 'Your projects' }), list,
      h('div', { class: 'acct-row' }, h('button', { class: 'btn', type: 'button', id: PLAN ? 'acctNew' : null, text: 'New project', onclick: () => run(async () => {
        if (PLAN && api.planMayAdd && !(await api.planMayAdd())) return;
        if (b) await push();
        const keep = !(myBind() && myBind().sig === currentSig());
        await api.newProject('New project', { keepCopy: keep });
        setBind(null); follow(true); await push(); close();
        if (PLAN && planNo) return;
        api.toast('New project started in your account.' + (keep ? ' What was on screen is kept in Projects on this device.' : ''));
      }) })),
      msgEl,
      h('details', { class: 'acct-more' }, h('summary', { text: 'Account settings' }),
        h('div', { class: 'cards acct-group' },
          h('button', { class: 'card slim acct-go i-lock', type: 'button', onclick: () => passwordView() }, h('b', { text: 'Set a password' })),
          h('button', { class: 'card slim acct-go i-person', type: 'button', onclick: () => nameView() }, h('b', { text: 'Change my name' })),
          h('button', { class: 'card slim acct-go i-link', type: 'button', id: 'acctLinks', onclick: () => show('links') }, h('b', { text: 'Links I sent' })),
          h('button', { class: 'card slim acct-go i-trash', type: 'button', id: 'acctDelete', onclick: () => show('delete') }, h('b', { text: 'Delete my account' }))),
        // a switch row, like Settings: the label on the left, the switch on the right, the footnote under it
        (() => { const b2 = h('button', { class: 'btn acct-switch', type: 'button', id: 'acctPrefs' }, h('span', { text: 'Same on every device' }), h('i', { 'aria-hidden': 'true' })); const paint = () => { b2.setAttribute('aria-pressed', String(!ls.get(PREFS_OFF))); }; paint(); b2.addEventListener('click', () => { setPrefsOn(!!ls.get(PREFS_OFF)); paint(); msg(ls.get(PREFS_OFF) ? 'Settings on this device stay here now.' : 'Settings follow you again.', true); }); return b2; })(),
        h('p', { class: 'muted', text: 'Your hair, beard, body hair, eye color, light and hourly rate follow you to every device you sign in on. Your face photo stays on the device it was taken on.' })),
      h('div', { class: 'acct-row' }, h('button', { class: 'btn danger', type: 'button', text: 'Sign out', onclick: () => signOutView() })));
    try {
      const rows = await cloud.list();
      if (view !== 'home') return;
      list.replaceChildren();
      if (!rows.length) list.append(h('p', { class: 'muted', text: 'Nothing in your account yet.' }));
      // every project at a glance: whose turn it is, yours first
      const me = cloud.displayName(u);
      for (const r of rows) r.turn = turnOf(r, me);
      setBadge(rows.filter((r) => r.turn && r.turn.yours).length);
      const yours = rows.filter((r) => r.turn && r.turn.yours).length, theirs = rows.filter((r) => r.turn && r.turn.waiting).length;
      if (yours || theirs) {
        const pick = (f) => () => { if (homeFilter !== f) { homeFilter = f; show('home'); } };
        const seg = (f, text, label) => h('button', { class: 'btn', type: 'button', 'aria-pressed': homeFilter === f ? 'true' : 'false', 'aria-label': label, text, onclick: pick(f) });
        list.append(h('div', { class: 'acct-seg acct-glance', id: 'acctGlance', role: 'group', 'aria-label': 'Show projects' },
          seg('all', 'All', rows.length === 1 ? 'All, 1 project' : `All ${rows.length} projects`),
          seg('yours', `Needs you · ${yours}`, `${yours} need${yours === 1 ? 's' : ''} you`),
          seg('theirs', `Waiting · ${theirs}`, `${theirs} waiting on others`)));
      }
      const shown = rows.filter((r) => homeFilter === 'yours' ? r.turn && r.turn.yours : homeFilter === 'theirs' ? r.turn && r.turn.waiting : true)
        .sort((a, b) => (b.turn && b.turn.yours ? 1 : 0) - (a.turn && a.turn.yours ? 1 : 0));
      if (rows.length && !shown.length) list.append(h('p', { class: 'muted', text: 'None right now.' }));
      for (const r of shown) {
        const isHere = b && b.id === r.id;
        const who = !r.mine ? ` · shared by ${r.owner_name || 'someone'}` : r.shared ? ' · shared' : '';
        const item = h('div', { class: 'acct-item' + (isHere ? ' here' : '') },
          h('div', { class: 'acct-name' }, h('b', { text: r.name }), h('small', { text: `${r.tattoos} tattoo${r.tattoos === 1 ? '' : 's'} · ${when(r.updated_at)}${who}${isHere ? ' · open now' : ''}` }),
            r.turn ? h('small', { class: 'acct-turn' + (r.turn.yours ? ' yours' : r.turn.done ? ' done' : ''), text: r.turn.text }) : null),
          h('div', { class: 'acct-actions' },
            isHere ? null : h('button', { class: 'btn primary', type: 'button', text: 'Open', onclick: () => openNow(r) }),
            r.mine ? h('button', { class: 'btn', type: 'button', text: 'Rename', onclick: () => renameRow(item, r) }) : null,
            isHere ? null : r.mine ? h('button', { class: 'btn quiet danger', type: 'button', text: 'Remove', onclick: () => removeRow(item, r) })
              : h('button', { class: 'btn quiet danger', type: 'button', text: 'Leave', onclick: () => leaveRow(item, r) })));
        list.append(item);
      }
    } catch (e) { if (view === 'home') list.replaceChildren(h('p', { class: 'acct-msg', text: plainError(e) })); }
    if (b && (b.shared || b.mine === false)) {
      try {
        const ms = await cloud.members(b.id);
        knownPeople = { id: b.id, names: [b.mine === false ? b.ownerName : '', ...ms.map((m) => m.name)].filter(Boolean), at: Date.now() };
        if (view !== 'home') return;
        people.replaceChildren();
        if (b.mine === false) people.append(h('div', { class: 'acct-item', 'data-owner': '1' }, h('div', { class: 'acct-name' }, h('b', { text: b.ownerName || 'The owner' }), h('small', { text: 'owns this project' }))));
        for (const m of ms) {
          const me = m.user_id === u.id, comment = m.role === 'comment';
          const item = h('div', { class: 'acct-item', 'data-uid': m.user_id }, h('div', { class: 'acct-name' }, h('b', { text: me ? 'You' : (m.name || 'Someone') }), h('small', { text: (comment ? 'comments and answers only' : 'can change tattoos') + ' · joined ' + when(m.added_at) })),
            b.mine !== false ? h('div', { class: 'acct-actions' },
              h('button', { class: 'btn', type: 'button', text: comment ? 'Let them edit' : 'Comments only', onclick: () => run(async () => { await cloud.setRole(b.id, m.user_id, comment ? 'edit' : 'comment'); show('home'); msg(comment ? `${m.name || 'They'} can now change the tattoos.` : `${m.name || 'They'} can now only comment and answer.`, true); }) }),
              h('button', { class: 'btn quiet danger', type: 'button', text: 'Take off', onclick: () => takeOffRow(item, b, m) })) : null);
          people.append(item);
        }
        if (!ms.length && b.mine !== false) people.append(h('p', { class: 'muted', text: 'Nobody has joined yet. Each invite link is for one person.' }));
        renderHereRows();
      } catch (e) { /* the list of people is a nicety */ }
    }
  }
  // Whose turn it is on a project, from its summary (supabase/setup.sql): changes asked for
  // first, then a new comment, then tattoos waiting on an answer. yours: something for this
  // person to do; waiting: something for someone else to do.
  function turnOf(r, me) {
    const s = r.summary; if (!s) return null;
    const n = (x, one, many) => `${x} ${x === 1 ? one : many}`;
    const askers = (Array.isArray(s.change_by) ? s.change_by : []).filter((x) => x && x !== me);
    const owner = r.mine ? 'them' : (r.owner_name || 'the owner');
    const canEdit = r.mine || (bind && bind.id === r.id ? bind.role !== 'comment' : true);
    if (s.changes) {
      if (askers.length && canEdit) return { yours: true, text: `Your turn: ${askers.join(' and ')} asked for ${n(s.changes, 'change', 'changes')}` };
      return { waiting: true, text: `Waiting on ${r.mine && askers.length ? 'you' : owner} to make ${n(s.changes, 'change', 'changes')}` };
    }
    if (!r.shared) return s.planned && s.approved === s.planned ? { done: true, text: 'All approved' } : null;
    if (s.comment_by && s.comment_by !== me && r.edited_by !== me) return { yours: true, text: `Your turn: ${s.comment_by} commented "${s.comment_text || ''}"` };
    const open = Math.max(0, (s.planned || 0) - (s.approved || 0) - (s.changes || 0));
    // the owner plans, the people they invited answer
    if (open) return !r.mine ? { yours: true, text: `Your turn: ${n(open, 'tattoo waits', 'tattoos wait')} on your answer` } : { waiting: true, text: `Waiting on an answer for ${n(open, 'tattoo', 'tattoos')}` };
    if (s.planned) return { done: true, text: 'All approved' };
    return null;
  }
  function takeOffRow(item, b, m) {
    item.replaceChildren(h('p', { text: `Take ${m.name || 'this person'} off "${b.name}"? They stop seeing it and their old link stops working.` }),
      h('div', { class: 'acct-actions' }, h('button', { class: 'btn danger', type: 'button', text: 'Take off', onclick: () => run(async () => { await cloud.removeMember(b.id, m.user_id); show('home'); msg(`${m.name || 'They'} can no longer see "${b.name}".`, true); }) }), h('button', { class: 'btn', type: 'button', text: 'Cancel', onclick: () => show('home') })));
  }
  function leaveRow(item, r) {
    item.replaceChildren(h('p', { text: `Leave "${r.name}"? You stop seeing it in your account.${myBind() && myBind().id === r.id ? ' What is on screen stays on this device.' : ''}` }),
      h('div', { class: 'acct-actions' }, h('button', { class: 'btn danger', type: 'button', text: 'Leave', onclick: () => run(async () => {
        await cloud.leave(r.id);
        if (myBind() && myBind().id === r.id) { setBind(null); follow(false); status('Saved on this device'); }
        show('home'); msg(`You left "${r.name}".`, true);
      }) }), h('button', { class: 'btn', type: 'button', text: 'Stay', onclick: () => show('home') })));
  }
  function inviteRoleView() {
    view = 'inviteRole';
    put(header('Invite someone', () => show('home')),
      h('p', { text: `Who are you inviting into "${api.projectName()}"?` }),
      h('div', { class: 'cards acct-choices' },
        h('button', { class: 'card acct-go i-pencil', type: 'button', id: 'acctInviteEdit', onclick: () => run(() => makeInvite('edit')) }, h('b', { text: 'Someone who can change the tattoos' }), h('span', { text: 'Like a partner or a friend. You both move, resize and add tattoos, and see each other\'s changes as they happen.' })),
        h('button', { class: 'card acct-go i-chat', type: 'button', id: 'acctInviteComment', onclick: () => run(() => makeInvite('comment')) }, h('b', { text: 'Someone who comments and answers' }), h('span', { text: 'Like your artist or a client. They pin comments, say yes or ask for a change on each tattoo and add reference pictures, but can\'t move anything.' }))),
      msgEl);
  }
  function inviteView({ url, role }) {
    const box = h('input', { type: 'text', readonly: true, value: url, 'aria-label': 'Invite link', class: 'acct-link' });
    const canShare = !!navigator.share;
    put(header('Invite someone', () => show('inviteRole')),
      h('p', { text: role === 'comment'
        ? `Send this link to one person, like your artist. When they open it and sign in, they join "${api.projectName()}" to comment and answer. They see your changes as they happen.`
        : `Send this link to one person, like your partner. When they open it and sign in, they join "${api.projectName()}". You both see the same tattoos and each other's changes as they happen.` }),
      box,
      h('div', { class: 'acct-row' },
        canShare ? h('button', { class: 'btn primary', type: 'button', text: 'Share link', onclick: () => navigator.share({ title: 'Join my Ink It Through project', url }).catch(() => {}) }) : null,
        h('button', { class: canShare ? 'btn' : 'btn primary', type: 'button', text: 'Copy link', onclick: async () => { try { await navigator.clipboard.writeText(url); msg('Link copied.', true); } catch (e) { box.select(); msg('Select the link and copy it.'); } } })),
      msgEl,
      h('p', { class: 'muted', text: role === 'comment' ? 'Each link is for one person and works for 14 days. They can comment, answer and add reference pictures, not change the tattoos. You can let them edit, or take them off, any time.' : 'Each link is for one person and works for 14 days. They can change the tattoos; only you can rename or remove the project. You can take them off any time.' }));
  }
  function renameRow(item, r) {
    const input = h('input', { type: 'text', value: r.name, maxlength: '80', 'aria-label': 'New name' });
    item.replaceChildren(h('form', { class: 'acct-form inline', onsubmit: (e) => { e.preventDefault(); const name = input.value.trim(); if (!name) return; run(async () => {
      await cloud.rename(r.id, name);
      const b = myBind(); if (b && b.id === r.id) api.rename(name);
      show('home');
    }); } }, input, h('button', { class: 'btn primary', type: 'submit', text: 'Save' }), h('button', { class: 'btn', type: 'button', text: 'Cancel', onclick: () => show('home') })));
    input.focus(); input.select();
  }
  function removeRow(item, r) {
    item.replaceChildren(h('p', { text: `Remove "${r.name}" from your account? It goes from every device.` }),
      h('div', { class: 'acct-actions' }, h('button', { class: 'btn danger', type: 'button', text: 'Remove', onclick: () => run(async () => { await cloud.remove(r.id); show('home'); msg(`Removed "${r.name}".`, true); }) }), h('button', { class: 'btn', type: 'button', text: 'Keep it', onclick: () => show('home') })));
  }
  // reset: straight after signing in with an emailed code because the password was forgotten
  function passwordView(reset) {
    view = reset ? 'reset' : 'password'; panel.replaceChildren(); msgEl = h('p', { class: 'acct-msg', role: 'status' });
    const pass = h('input', { type: 'password', autocomplete: 'new-password', placeholder: 'New password (6 or more)', 'aria-label': 'New password' });
    const after = () => { resetting = false; if (reset && !asked() && !myBind() && !following()) { show('move'); msg('New password saved.', true); } else { show('home'); msg(reset ? 'New password saved. You are signed in.' : 'Password saved.', true); } };
    put(header(reset ? 'Set a new password' : 'Set a password', reset ? null : () => show('home')), h('p', { class: 'muted', text: reset ? 'You are signed in. Choose a new password to use from now on, on any device.' : 'Sign in with it on any device, no email needed.' }),
      h('form', { class: 'acct-form', onsubmit: (e) => { e.preventDefault(); if (pass.value.length < 6) { msg('Use at least 6 characters.'); return; } run(async () => { await cloud.setPassword(pass.value); after(); }); } }, pass, h('button', { class: 'btn primary', type: 'submit', text: 'Save password' })),
      msgEl, reset ? h('button', { class: 'btn quiet', type: 'button', text: 'Not now', onclick: () => { resetting = false; show('home'); } }) : null);
    focusSoon(pass);
  }
  function nameView() {
    view = 'name'; panel.replaceChildren(); msgEl = h('p', { class: 'acct-msg', role: 'status' });
    const name = h('input', { type: 'text', autocomplete: 'name', value: cloud.displayName(), maxlength: '60', 'aria-label': 'Your name' });
    put(header('Your name', () => show('home')), h('p', { class: 'muted', text: 'Shown to people you send a link to.' }),
      h('form', { class: 'acct-form', onsubmit: (e) => { e.preventDefault(); const v = name.value.trim(); if (!v) return; run(async () => { await cloud.setName(v); renderBtn(); show('home'); msg('Name saved.', true); }); } }, name, h('button', { class: 'btn primary', type: 'submit', text: 'Save' })),
      msgEl);
  }
  // Copies sent by link, each with a way to turn it off
  function linksView() {
    const list = h('div', { class: 'acct-list' }, h('p', { class: 'muted', text: 'Loading your links…' }));
    put(header('Links I sent', () => show('home')), h('p', { class: 'muted', text: 'Anyone with one of these links can open that copy. Turn one off and it stops working for everyone. Copies people already saved stay theirs.' }), list, msgEl);
    cloud.shares().then((rows) => {
      if (view !== 'links') return;
      list.replaceChildren(...(rows.length ? rows.map((r) => {
        const item = h('div', { class: 'acct-item' });
        const draw = (ask) => item.replaceChildren(h('div', { class: 'acct-name' }, h('b', { text: r.name }), h('small', { text: ask ? 'This link will stop working.' : 'Sent ' + when(r.created_at) })),
          h('div', { class: 'acct-actions' }, ...(ask ? [h('button', { class: 'btn danger', type: 'button', text: 'Turn it off', onclick: () => run(async () => { await cloud.unshare(r.id); item.remove(); msg('That link is off.', true); if (!list.childElementCount) show('links'); }) }), h('button', { class: 'btn', type: 'button', text: 'Keep it', onclick: () => draw(false) })]
            : [h('button', { class: 'btn quiet danger', type: 'button', text: 'Turn off', 'aria-label': `Turn off the link to ${r.name}`, onclick: () => draw(true) })])));
        draw(false); return item;
      }) : [h('p', { class: 'muted', text: 'No links are on.' })]));
    }, (e) => { if (view === 'links') list.replaceChildren(h('p', { class: 'acct-msg', text: plainError(e) })); });
  }
  // Delete my account: what goes, what stays, a backup first, and a word to type so it is never a slip
  function deleteView() {
    const word = h('input', { type: 'text', id: 'acctDeleteWord', autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', placeholder: 'DELETE', 'aria-label': 'Type DELETE to confirm' });
    const go = h('button', { class: 'btn danger', type: 'submit', id: 'acctDeleteGo', disabled: true, text: 'Delete my account for good' });
    word.addEventListener('input', () => { go.disabled = word.value.trim().toUpperCase() !== 'DELETE'; });
    const li = (t) => h('li', { text: t });
    put(header('Delete my account', () => show('home')),
      h('p', { text: `This deletes the account for ${user().email || 'you'}. It cannot be undone.` }),
      h('h3', { class: 'shHead', text: 'What goes' }),
      h('ul', { class: 'acct-ul' }, li('Every project in your account, and the pictures in them'), li('The daily backups'), li('Links you sent, which stop working'), li('Your name and settings'), li('Projects you own, for everyone you invited'), ...(PLAN ? [li('Your paid plan if you have one, straight away')] : [])),
      h('h3', { class: 'shHead', text: 'What stays' }),
      h('ul', { class: 'acct-ul' }, li('What is on this device now, until you remove it'), li("Comments you made on someone else's project"), li('For now, your email address on the list of sign-ins, and pictures from projects you invited people to, which nobody can open any more. Write to hello@inkitthrough.com to have those removed')),
      api.backup ? h('div', { class: 'acct-row' }, h('button', { class: 'btn', type: 'button', id: 'acctDeleteBackup', text: 'Save a backup of this project first', onclick: () => { close(); api.backup(); } })) : null,
      h('form', { class: 'acct-form', onsubmit: (e) => { e.preventDefault(); if (go.disabled) return; run(async () => {
        const was = go.textContent; word.disabled = true;
        // nothing may be sent back up while it is being emptied
        const b = myBind(), f = following(); setBind(null); follow(false);
        let r;
        try { r = await cloud.deleteAccount((t) => { go.textContent = t; }); }
        catch (err) { setBind(b); follow(f); go.textContent = was; word.disabled = false; throw new Error(plainError(err) + ' Part of your account may be left, so try again.'); }
        stuck = ''; stuckOn = false; for (const k of Object.keys(localStorage)) if (/^ia-(cloud-|prefs-|auth)/.test(k)) ls.set(k, null);
        status('Saved on this device'); renderBtn(); close();
        const rest = r.left ? ` ${r.left} picture${r.left === 1 ? '' : 's'} from shared projects could not be removed, and nobody can open ${r.left === 1 ? 'it' : 'them'} any more.` : '';
        api.toast(r.login && !r.left ? 'Your account is deleted. What is on this device is still here.' : `Your projects, links and backups are deleted.${rest}${r.login ? '' : ' Your email address is still on the list of sign-ins. Write to hello@inkitthrough.com to have it removed.'}`);
      }); } }, h('label', { class: 'muted', for: 'acctDeleteWord', text: 'Type DELETE to confirm' }), word, go),
      msgEl);
  }
  function signOutView() {
    view = 'signout'; panel.replaceChildren(); msgEl = h('p', { class: 'acct-msg', role: 'status' });
    const b = myBind();
    const out = (clear) => run(async () => {
      if (b) { await push(); if (!(myBind() && myBind().sig === currentSig())) throw new Error('Your latest changes have not reached your account yet. Check your connection and try again.'); }
      await cloud.signOut(); setBind(null); ls.set(FOLLOW, null); ls.set(ASKED, null);
      if (clear) await api.newProject('My tattoos', { keepCopy: !b, blank: true });
      status('Saved on this device'); close();
      api.toast(clear ? 'Signed out. Your projects are in your account; this screen is clear.' : 'Signed out. The project on screen stays on this device.');
    });
    put(header('Sign out'),
      h('p', { text: b ? 'Your projects stay in your account. Sign in again on any device to open them.' : 'The project on screen is only on this device. It stays here after you sign out.' }),
      msgEl,
      h('div', { class: 'acct-col' },
        h('button', { class: 'btn danger', type: 'button', text: 'Sign out', onclick: () => out(false) }),
        b ? h('button', { class: 'btn', type: 'button', text: 'Sign out and clear this screen', onclick: () => out(true) }) : null,
        h('button', { class: 'btn quiet', type: 'button', text: 'Cancel', onclick: () => show('home') })));
  }

  /* ---------- sending a copy by link ---------- */
  function linkView(url) {
    const box = h('input', { type: 'text', readonly: true, value: url, 'aria-label': 'Link', class: 'acct-link' });
    const canShare = !!navigator.share;
    put(header('Send to someone'),
      h('p', { text: 'Send this link. They open it, see your project and can save their own copy in their own account.' }),
      box,
      h('div', { class: 'acct-row' },
        canShare ? h('button', { class: 'btn primary', type: 'button', text: 'Share link', onclick: () => navigator.share({ title: 'Ink It Through: ' + api.projectName(), url }).catch(() => {}) }) : null,
        h('button', { class: canShare ? 'btn' : 'btn primary', type: 'button', text: 'Copy link', onclick: async () => { try { await navigator.clipboard.writeText(url); msg('Link copied.', true); } catch (e) { box.select(); msg('Select the link and copy it.'); } } })),
      msgEl,
      h('p', { class: 'muted', text: 'It sends a copy of the project as it is now. Your later changes do not change their copy, and they cannot change yours.' }));
  }
  async function sendLink() {
    await ready().catch((e) => { api.toast(plainError(e)); throw e; });
    open();
    // someone who has never signed in here has no account to sign in to: the form starts on New here, and the link is made as soon as they are in
    if (!user()) { mode = ls.get(KNOWN) ? 'signin' : 'create'; goAfter = 'send'; show('signin', 'A free account keeps your link working. Your link is ready right after this.'); return; }
    view = 'busy'; panel.replaceChildren(header('Send to someone'), h('p', { text: 'Making the link…' }));
    try {
      const snap = api.snapshot();
      if (!snap.state.tattoos.length) throw new Error('Add a tattoo first: there is nothing to send yet.');
      const id = await cloud.share(JSON.parse(JSON.stringify(snap.state)), snap.images, api.projectName());
      const url = location.origin + location.pathname + '?share=' + id;
      show('link', url);
    } catch (e) { show('home'); msg(plainError(e)); }
  }

  // Looking needs no account (2026-12-29): the artist a link was sent to used to land on a sign up form over
  // the tattoo they came to see. The bar along the bottom says who it is from and offers to keep it.
  async function openSent(s) {
    if (myBind()) await push();
    const safe = myBind() && myBind().sig === currentSig();
    await api.open(s.state, s.images, s.name, { keepCopy: !safe && !emptyHere(), reason: 'Before opening a project someone sent' });
    setBind(null);
    if (user()) { follow(true); ls.set(ASKED, user().id); await push(); close(); api.toast(PLAN && planNo ? `Opened "${s.name}". It is saved on this device.` : `Opened "${s.name}" and saved it to your account.`); }
    else { close(); sentBar(s); }
    if (api.sentOpened) api.sentOpened();
    api.saveNow();
  }
  // samples are not work: a new device has them on the body before the link has been read
  const emptyHere = () => !myBind() && !(api.saveHeld && api.saveHeld()) && !!api.looksBlank && api.looksBlank(api.snapshot().state);
  let fromBar = null;
  function sentBar(s) {
    if (fromBar) fromBar.remove();
    const away = () => { fromBar.remove(); fromBar = null; };
    fromBar = h('div', { id: 'sentBar', class: 'glass', role: 'group', 'aria-label': 'A project someone sent you' },
      h('p', {}, h('b', { text: `From ${s.fromName || 'someone'}` }), h('span', { text: s.missing.length ? `${s.missing.length} picture${s.missing.length === 1 ? '' : 's'} could not be fetched` : `${s.name} · ${howMany(s.state)}. Tap one to look closer.` })),
      h('button', { class: 'btn', type: 'button', id: 'sentKeep', text: 'Keep a copy', onclick: () => { pendingShare = s.name; mode = ls.get(KNOWN) ? 'signin' : 'create'; open(); show('signin', `A free account keeps "${s.name}" and opens it on your other devices.`); } }),
      api.reportLink ? h('button', { class: 'btn quiet', type: 'button', id: 'sentReport', text: 'Report', 'aria-label': 'Report this link', onclick: () => { api.reportLink(location.origin + location.pathname + '?share=' + s.id); api.toast(`That opens an email to ${REPORT_TO} with this link in it. Nothing goes until you send it.`); } }) : null,
      h('button', { class: 'btn quiet', type: 'button', id: 'sentClose', text: 'Close', onclick: away }));
    (document.querySelector('#viewport') || document.body).append(fromBar);
  }
  // a link that does not open says that and nothing else, not under a sign up form
  function deadView(why) {
    const gone = /no longer|not there|does not/i.test(why);
    put(header(gone ? 'This link has ended' : 'The link did not open'), logo(64), msgEl,
      h('p', { class: 'muted', text: gone ? 'The person who sent it can make you a new one from Share.' : 'Nothing on this device has changed.' }),
      h('div', { class: 'acct-row' }, h('button', { class: 'btn primary', type: 'button', id: 'acctDeadGo', text: 'Go to Ink It Through', onclick: () => { close(); if (api.welcome) api.welcome(); } })));
    msg(why, true); msgEl.classList.add('plain');
  }
  // samples count here: "only the samples" read as a fault to the person it was sent to
  const howMany = (s) => { const n = (s.tattoos || []).length; return n_(n, waitOf(s)); };
  function sharedView(s) {
    const n = howMany(s.state);
    put(header('Someone sent you a project'), logo(64),
      h('p', { text: `${s.fromName || 'Someone'} sent you "${s.name}", ${n}.` }),
      s.missing.length ? h('p', { class: 'muted', text: `${s.missing.length} artwork file${s.missing.length === 1 ? '' : 's'} could not be fetched and will be left out.` }) : null,
      h('p', { class: 'muted', text: 'Opening it keeps what is on screen now in Projects on this device.' }),
      msgEl,
      h('div', { class: 'acct-row' },
        h('button', { class: 'btn primary', type: 'button', text: 'Open it', onclick: () => run(() => openSent(s)) }),
        h('button', { class: 'btn', type: 'button', text: 'Not now', onclick: () => close() })),
      // a picture used without asking, or worse: it opens a mail with this link in it, sent by the person themselves
      api.reportLink ? h('button', { class: 'btn quiet', type: 'button', id: 'acctReportLink', text: 'Report this link', onclick: () => { api.reportLink(location.origin + location.pathname + '?share=' + s.id); msg(`That opens an email to ${REPORT_TO} with this link in it. Nothing goes until you send it.`, true); } }) : null);
  }

  // A session saved on this device: reach the account and pick up where it left off. Opened with no
  // internet, this waits for the 'online' event instead of saying the account did not answer.
  let waitingForLine = false;
  async function connectSaved(fromLink) {
    try { await ready(); } catch (e) {
      if (fromLink) api.toast(plainError(e));
      else if (offline()) { waitingForLine = true; status(OFFLINE); }
      else { stuck = plainError(e); status('Saved on this device. Your account did not answer. Tap to try again', true, true); }
      return false;
    }
    if (user()) afterSignIn('INITIAL');
    else if (pendingJoin) { open(); mode = 'create'; show('signin', 'Someone invited you to work on their tattoo project with them. Make a free account, or sign in, to join it.'); }
    return true;
  }
  async function start() {
    btn.addEventListener('click', () => openAccount());
    const q = new URLSearchParams(location.search), shareId = q.get('share'), joinId = q.get('join');
    if (shareId || joinId) { q.delete('share'); q.delete('join'); history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : '') + location.hash); }
    // a session saved on this device (or arriving from an email link) loads the client at once;
    // otherwise it waits until it is needed, so signed-out use stays as fast as before
    let hasSession = false; try { hasSession = !!localStorage.getItem('ia-auth') || /access_token=|token_hash=|type=(signup|magiclink|recovery)/.test(location.hash + location.search); } catch (e) { /* no storage */ }
    if (joinId && !shareId) pendingJoin = joinId;
    if (hasSession && !shareId && !joinId && offline()) { waitingForLine = true; status(OFFLINE); }
    else if (hasSession || shareId || joinId) {
      if (await connectSaved(shareId || joinId) === false) return;
    }
    if (shareId) {
      open(); const line = h('p', { id: 'acctOpening', role: 'status', 'aria-live': 'polite', text: 'Opening the link…' });
      view = 'busy'; panel.replaceChildren(header('Someone sent you a project'), logo(64), line);
      try { const s = await openShare(shareId, (n, of) => { line.textContent = `Opening the link: ${n} of ${of} picture${of === 1 ? '' : 's'}`; }); if (!s.state || !Array.isArray(s.state.tattoos)) throw new Error('That link does not hold an Ink It Through project.');
        // nothing of theirs on this device: straight to the body. Work on the screen is asked about first. (A driven
        // browser gets the question unless a check asks for the real thing with ia-real, as in simple.js)
        if (emptyHere() && !driven()) await openSent(s); else show('shared', s); }
      catch (e) { show('dead', plainError(e)); }
    }
  }

  // the account button, and I already have an account on the first screen (which = 'signin')
  async function openAccount(which) {
    if (which) mode = which;
    // the panel opens at once; reaching the account can take a moment, and at worst says it could not
    if (!cloud) { open(); view = 'busy'; panel.replaceChildren(header('Your account'), h('p', { text: 'Reaching your account…' })); }
    try { await ready(); } catch (e) { if (view === 'busy') close(); api.toast(plainError(e)); return; }
    open(); if (busy) return; // something is still finishing: shown as it was
    show(!user() ? 'signin' : stuckOn ? 'fix' : 'home');
  }
  async function openAt(v, note) {
    await ready().catch((e) => { api.toast(plainError(e)); throw e; });
    open(); if (user()) { show(v); return; }
    mode = 'signin'; goAfter = v; show('signin', note);
  }
  return {
    configured: true, saved, start, unbind, sendLink,
    // what the paid plan's screens need from the account (src/paywall.js)
    ...(PLAN ? { plan: {
      uid: () => (user() ? user().id : null), reached: () => !!cloud,
      ask: async () => { await ready(); return cloud.plan(); },
      call: async (body) => { await ready(); return cloud.planDo(body); },
      signIn: async (m, note) => { try { await ready(); } catch (e) { api.toast(plainError(e)); return; } if (user()) { api.planUser(); return; } mode = m === 'signin' ? 'signin' : 'create'; open(); show('signin', note); },
      inTheWay: () => !root.hidden && (busy || ['signin', 'code', 'move', 'busy', 'reset', 'shared'].includes(view)), closePanel: () => close(),
    } } : {}),
    status: () => ({ configured: true, signedIn: !!user(), user: user() ? { id: user().id, email: user().email } : null, bind: myBind(), following: following(), view, open: !root.hidden, text: lastStatus, pushing, stuck, fix: stuckOn }),
    showFix: () => openFix(),
    signedIn: () => !!user(),
    // from Privacy and your data; signed out, it asks to sign in first
    showLinks: () => openAt('links', 'Sign in to see the links you sent.'),
    showDelete: () => openAt('delete', 'Sign in to the account you want to delete.'),
    // the daily backups in this account, newest first, and one of them opened with its pictures
    async backups() { try { await inTime(ready(), 15000); } catch (e) { return { list: [], why: 'unreachable' }; } if (!user()) return { list: [], why: 'signed-out' }; try { return { list: await inTime(cloud.backups(), 20000), why: 'ok' }; } catch (e) { return { list: [], why: 'unreachable' }; } },
    loadBackup: async (file) => { await ready(); const r = await inTime(cloud.loadBackup(file), 60000); return { state: r.state, images: r.images, name: r.name }; },
    backupNow: () => maybeBackup(),
    artwork: async (keys) => { try { return cloud && user() ? await inTime(cloud.artwork(keys, myBind() && myBind().id), 20000) : {}; } catch (e) { return {}; } },
    // Lost pictures from every folder this account can read, waiting for the account to be reached.
    // why: found, none (looked and they are not there), partly (some folders gave no answer),
    // signed-out, unreachable (the account did not answer). Only reads.
    async findArtwork(keys) {
      try { await inTime(ready(), 15000); } catch (e) { return { images: {}, why: 'unreachable' }; }
      if (!user()) return { images: {}, why: 'signed-out' };
      try {
        const r = await inTime(cloud.findArtwork(keys), 60000);
        const n = Object.keys(r.images).length;
        return { images: r.images, why: n === keys.length ? 'found' : r.failed ? 'partly' : n ? 'found' : 'none' };
      } catch (e) { return { images: {}, why: 'unreachable' }; }
    },
    signIn: () => openAccount(), haveAccount: () => openAccount('signin'),
    push, pull, displayName: () => (user() && cloud ? cloud.displayName() : ''),
    // the selected tattoo changed: tell anyone else here
    nudge: () => liveTrack(), here: () => liveOthers.slice(), people,
    // opens the panel at "Work on it together" (New to try's Show me)
    async showForgot() { try { await ready(); } catch (e) { api.toast(plainError(e)); return; } open(); if (user()) { show('home'); return; } mode = 'signin'; show('signin'); },
    async showPrefs() { try { await ready(); } catch (e) { return; } open(); show(user() ? 'home' : 'signin'); const d = root.querySelector('details.acct-more'); if (d) d.open = true; },
    async showTogether() { try { await ready(); } catch (e) { api.toast(plainError(e)); return; } open(); show(user() ? 'home' : 'signin'); return document.getElementById(user() ? 'acctTogether' : 'accountBtn'); },
  };
}
