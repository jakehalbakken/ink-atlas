// The paid plan's screens: the upgrade sheet, managing and cancelling, and the one listener that asks
// for the plan when a paid control is tapped. app.js loads this file only in a build with the plan
// switched on (PAYWALL in vite.config.js), or in the preview copy opened with ?paywall=try.
//
// It never stands between someone and their work: nothing here is asked about opening, saving,
// backing up or bringing back a project (src/plan.js names every paid control). The browser runs this
// code, so it can be got round by someone who sets out to; what can't be is on the server
// (supabase/paywall.sql): who has paid, more projects in the account, links and invites.
import { APP_NAME, PRO, PRICES, FREE_PROJECTS, REFUND_DAYS, SALE_TERMS } from './plan-config.js';
import { GATES, gateOf, remember, standing, savedUser, money, yearSaves, dayText } from './plan.js';

const KEPT = 'ia-plan', PICK = 'ia-plan-pick';
const read = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
const write = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage off */ } };

const svg = (d) => `<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const PARTS = {
  procreate: { glyph: svg('<path d="M4 20l1-4.5L16.2 4.3a1.8 1.8 0 0 1 2.6 0l.9.9a1.8 1.8 0 0 1 0 2.6L8.5 19 4 20z"/><path d="M14.5 6l3.5 3.5"/>'), title: 'Send it to Procreate', text: 'A tattoo, a whole sleeve or the 3D body, ready to draw on. It comes back in place.' },
  stencil: { glyph: svg('<rect x="5" y="3.5" width="14" height="17" rx="2.5"/><path d="M9 15.5c0-4 6-3 6-7M9 9.5h.01M15 14.5h.01"/>'), title: 'Stencils at real size', text: 'Clean black lines to print, sized for the skin they go on.' },
  artist: { glyph: svg('<path d="M12 15V4M8.5 7L12 3.5 15.5 7"/><path d="M7 11H6a1.5 1.5 0 0 0-1.5 1.5V19A1.5 1.5 0 0 0 6 20.5h12a1.5 1.5 0 0 0 1.5-1.5v-6.5A1.5 1.5 0 0 0 18 11h-1"/>'), title: 'Share with your artist', text: 'Links, invites, approvals and a packet with every size.' },
  projects: { glyph: svg('<path d="M3.5 7A1.5 1.5 0 0 1 5 5.5h4l2 2.2h8A1.5 1.5 0 0 1 20.5 9.2V18a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 18z"/><path d="M12 11v5M9.5 13.5h5"/>'), title: 'As many projects as you like', text: 'A sleeve, a back piece and a friend’s idea, each on its own.' },
};
const LEAD = {
  procreate: `Drawing in Procreate is part of ${PRO}.`,
  stencil: `Stencils are part of ${PRO}.`,
  artist: `Sharing with your artist is part of ${PRO}.`,
  projects: `The free plan keeps ${FREE_PROJECTS === 1 ? 'one project' : FREE_PROJECTS + ' projects'}. ${PRO} keeps as many as you like.`,
  plain: 'Take your tattoo from the screen to the shop.',
};

const CSS = `
#plan{z-index:10050;-webkit-user-select:none;user-select:none}
#plan .modal{width:min(480px,100%);padding:20px 24px 24px;gap:18px}
#plan p{margin:0;line-height:1.4;text-wrap:pretty}
#plan .pw-top{display:flex;justify-content:flex-end;margin:-6px -10px -30px 0;position:relative;z-index:1}
#plan .pw-x{border-radius:22px;width:44px;padding:0;border:0;background:transparent;color:var(--muted)}#plan .pw-x i{display:grid;place-items:center;width:30px;height:30px;border-radius:15px;background:var(--fill-strong)}
#plan .pw-head{display:flex;flex-direction:column;align-items:center;text-align:center;gap:6px}
#plan .pw-icon{width:76px;height:76px;border-radius:18px;box-shadow:0 0 0 1px var(--line),0 6px 20px rgba(0,0,0,.28);margin-bottom:8px}
#plan h2{font:700 28px/1.15 var(--body);letter-spacing:-.02em}
#plan .pw-lead{color:var(--muted);font-size:16px}
#plan .pw-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:14px}
#plan .pw-list li{display:grid;grid-template-columns:32px 1fr;gap:12px;align-items:start}#plan .pw-list svg{color:var(--stencil);margin-top:1px}
#plan .pw-list b{display:block;font-weight:650;font-size:16px}#plan .pw-list span{display:block;color:var(--muted);font-size:14px;line-height:1.35;margin-top:1px}
#plan .pw-picks{display:grid;grid-template-columns:1fr 1fr;gap:10px}
#plan .pw-pick{position:relative;display:flex;flex-direction:column;align-items:flex-start;gap:2px;min-height:92px;padding:14px;border-radius:16px;border:2px solid var(--line);background:var(--fill-soft);color:var(--text);text-align:left;font:500 14px/1.3 var(--body)}
#plan .pw-pick[aria-checked=true]{border-color:var(--stencil);background:var(--stencil-soft)}
#plan .pw-pick b{font-weight:650;font-size:15px}#plan .pw-pick strong{font:700 20px/1.2 var(--body);letter-spacing:-.01em}#plan .pw-pick small{font-size:13px;color:var(--muted)}
#plan .pw-pick i{position:absolute;top:12px;right:12px;width:22px;height:22px;border-radius:11px;border:2px solid var(--line-strong)}#plan .pw-pick[aria-checked=true] i{border-color:var(--accent-fill);background:var(--accent-fill) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='3.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 12.5l4 4 8-9'/%3E%3C/svg%3E") center/16px no-repeat}
#plan .pw-go{width:100%;min-height:52px;font-size:17px;border-radius:16px;white-space:normal}
#plan .pw-col{display:flex;flex-direction:column;gap:10px}
#plan .pw-fine{color:var(--muted);font-size:13px;text-align:center}
#plan .pw-agree{display:grid;grid-template-columns:28px 1fr;gap:10px;align-items:start;min-height:44px;font-size:15px;line-height:1.35;color:var(--text);cursor:pointer}#plan .pw-agree.told{display:block;min-height:0;text-align:center;cursor:auto}
#plan .pw-agree input{width:24px;height:24px;margin:0;accent-color:var(--accent-fill)}#plan .pw-agree a{color:inherit;text-decoration:underline;text-underline-offset:2px}
#plan .pw-link{align-self:center;min-height:44px;padding:0 12px;border:0;background:none;color:var(--stencil);font:600 15px/1.2 var(--body)}
#plan .pw-say{color:var(--danger);font-weight:600;text-align:center;font-size:15px}#plan .pw-say:empty{display:none}
#plan .pw-group{background:var(--fill-soft);border-radius:var(--r-md);overflow:hidden}#plan .pw-line{display:flex;justify-content:space-between;gap:16px;padding:13px 16px;min-height:48px;align-items:center}#plan .pw-line+.pw-line{border-top:1px solid var(--line)}#plan .pw-line span{color:var(--muted);text-align:right}
#plan .pw-group .btn{width:100%;min-height:50px;border:0;border-radius:0;background:transparent;justify-content:flex-start;padding:0 16px;font-weight:500;font-size:16px;color:var(--stencil)}#plan .pw-group .btn+.btn{border-top:1px solid var(--line)}#plan .pw-group .btn.danger{color:var(--danger)}
#plan .btn:disabled,#plan .pw-pick:disabled{opacity:.55}
@media (max-width:520px){#plan{padding:0;align-items:flex-end}#plan .modal{border-radius:22px 22px 0 0;padding:18px 18px calc(18px + env(safe-area-inset-bottom,0px));gap:14px}#plan .pw-icon{width:60px;height:60px;border-radius:14px;margin-bottom:4px}#plan h2{font-size:25px}}
@media (max-height:860px){#plan .modal{gap:13px;padding-top:16px;padding-bottom:18px}#plan .pw-icon{width:58px;height:58px;border-radius:14px;margin-bottom:3px}#plan h2{font-size:25px}#plan .pw-list{gap:9px}#plan .pw-pick{min-height:82px;padding:11px 14px}}
@media (max-height:760px){#plan .modal{gap:11px}#plan .pw-icon{width:46px;height:46px;border-radius:12px}#plan .pw-list{gap:6px}#plan .pw-list span{display:none}#plan .pw-list b{line-height:26px}#plan .pw-pick{min-height:76px;padding:9px 12px}}
body.plan-free .card[data-pro] b::after{content:'Pro';display:inline-block;margin-left:8px;padding:2px 7px;border-radius:7px;background:var(--stencil-soft);color:var(--text);font:650 12px/1.3 var(--body);vertical-align:1px}
`;

const el = (tag, props = {}, ...kids) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) { if (v == null || v === false) continue; if (k === 'text') n.textContent = v; else if (k === 'html') n.innerHTML = v; else if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else n.setAttribute(k, v === true ? '' : v); }
  for (const c of kids.flat()) if (c) n.append(c);
  return n;
};

// api: { account() -> the account (its plan part, or null until it is there), toast, saveNow(), projects() -> Promise<number of projects with work here> }
export function startPaywall(api) {
  document.head.append(el('style', { text: CSS }));
  const root = el('div', { id: 'plan', class: 'scrim', hidden: true }), panel = el('div', { class: 'modal glass', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'planTitle2' });
  root.append(panel); document.body.append(root);
  let kept = read(KEPT), asking = null, askedAt = 0, view = '', reason = 'plain', every = read(PICK) === 'month' ? 'month' : 'year', busy = false, say = null, back = null, shown = 0;

  /* ---------- where this person stands ---------- */
  const door = () => { const a = api.account(); return (a && a.plan) || null; };
  const uid = () => { const d = door(), u = d && d.uid(); if (u) return u; if (d && d.reached()) return null; try { return savedUser(localStorage.getItem('ia-auth')); } catch (e) { return null; } };
  const now = () => standing(uid(), kept);
  function mark() { document.body.classList.toggle('plan-free', now().state !== 'full'); for (const id of Object.values(GATES).flat()) { const n = document.getElementById(id); if (n) n.dataset.pro = ''; } }
  function take(answer) { const p = remember(answer, uid()); if (p) { kept = p; write(KEPT, p); askedAt = Date.now(); } mark(); return p; }
  // ask the account; nothing changes when it doesn't answer
  async function ask() {
    if (asking) return asking;
    const d = door(); if (!d || !uid()) { mark(); return null; }
    asking = (async () => {
      try {
        let p = take(await d.ask());
        // the paid time ran out and nothing newer came: have the server look before believing it
        if (p && p.stale) { try { p = take((await d.call({ do: 'refresh' })).plan) || p; } catch (e) { /* as it stands */ } }
        return p;
      } catch (e) { return null; } finally { asking = null; mark(); }
    })();
    return asking;
  }
  const refresh = () => { if (!document.hidden && uid() && Date.now() - askedAt > 6e5) ask(); };
  document.addEventListener('visibilitychange', refresh); 
  // the line can take a moment to be any use after it comes back, so no answer is asked for again
  const pause = (ms) => new Promise((r) => setTimeout(r, ms));
  async function persist() { for (const ms of [0, 2500, 6000, 20000]) { await pause(ms); if (!uid() || navigator.onLine === false) return; const at = askedAt; if (await ask() || askedAt > at) return; } }
  addEventListener('online', () => { if (uid()) persist(); });

  /* ---------- a paid control is tapped ---------- */
  // Ahead of every other listener, so the control's own work never starts. False stops it.
  function may(why) {
    const s = now(); if (s.state === 'full') return true;
    if (s.state === 'ask') { open('ask', why); return false; }
    open('offer', why); return false;
  }
  addEventListener('click', (e) => {
    const b = e.target instanceof Element && e.target.closest('button[id]'), why = b && gateOf(b.id);
    if (!why || root.contains(b)) return;
    if (why === 'projects') return; // these ask mayAdd() themselves, since the first project is free
    if (!may(why)) { e.preventDefault(); e.stopImmediatePropagation(); }
  }, true);
  // one more project: free up to the limit. Opening one that is already there never asks.
  async function mayAdd() { if (now().state === 'full') return true; let n = 1; try { n = await api.projects(); } catch (e) { n = 1; } return n < FREE_PROJECTS ? true : may('projects'); }

  /* ---------- the sheet ---------- */
  function close() { if (busy) return; root.hidden = true; view = ''; shown++; if (back && back.isConnected) back.focus({ preventScroll: true }); back = null; }
  root.addEventListener('click', (e) => { if (e.target === root) close(); });
  addEventListener('keydown', (e) => {
    if (root.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (e.key === 'Tab') { const f = [...panel.querySelectorAll('button:not(:disabled)')], a = document.activeElement; if (!f.length) return; if (!panel.contains(a) || (!e.shiftKey && a === f.at(-1)) || (e.shiftKey && a === f[0])) { e.preventDefault(); (e.shiftKey ? f.at(-1) : f[0]).focus(); } }
    e.stopImmediatePropagation(); // nothing reaches the tattoo behind
  }, true);
  function open(v, why = 'plain') { if (root.hidden) back = document.activeElement; reason = LEAD[why] ? why : 'plain'; root.hidden = false; show(v); }
  const VIEWS = { offer, ask: askView, welcome, manage, cancel: cancelView };
  function show(v) {
    view = v; shown++; say = el('p', { class: 'pw-say', role: 'status', 'aria-live': 'polite' });
    panel.replaceChildren(el('div', { class: 'pw-top' }, el('button', { class: 'btn pw-x', type: 'button', id: 'planClose', 'aria-label': 'Close', onclick: close }, el('i', { html: '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M5 5l14 14M19 5L5 19"/></svg>' }))), ...VIEWS[v]().filter(Boolean));
    panel.scrollTop = 0; const f = panel.querySelector('.pw-go') || panel.querySelector('#planClose'); if (f) f.focus({ preventScroll: true });
  }
  const head = (title, lead, icon = true) => el('div', { class: 'pw-head' }, icon ? el('img', { class: 'pw-icon', src: import.meta.env.BASE_URL + 'pwa-192.png', alt: '' }) : null, el('h2', { id: 'planTitle2', text: title }), lead ? el('p', { class: 'pw-lead', text: lead }) : null);
  async function run(fn) {
    if (busy) return; busy = true; say.textContent = ''; const at = shown; panel.querySelectorAll('button').forEach((b) => { b.disabled = true; });
    try { await fn(); } catch (e) { if (shown === at) say.textContent = navigator.onLine === false ? "You're offline. Try this once you're back online. Nothing was changed." : (e && e.message) || 'That did not work. Nothing was changed.'; }
    finally { busy = false; panel.querySelectorAll('button').forEach((b) => { b.disabled = false; }); }
  }
  const go = (url) => { api.saveNow(); const u = new URL(url); if (u.protocol !== 'https:' && u.hostname !== '127.0.0.1') throw new Error('That page could not be opened.'); location.assign(u.href); };
  const here = () => location.origin + location.pathname;

  // What is agreed to, said in full right above the button that pays: the price, that it renews until it is
  // canceled, and how to cancel. Signed in, it is a box the person ticks themselves, never ticked for them,
  // and changing between yearly and monthly clears it. The server refuses a payment without it.
  let agreed = false;
  const price = () => money(PRICES[every]);
  const saleLink = () => el('a', { href: import.meta.env.BASE_URL + 'terms.html#pro', target: '_blank', rel: 'noopener', id: 'planSaleTerms', text: 'terms of sale' });
  function agreeRow(box) {
    if (!now().signedIn) return el('p', { class: 'pw-agree told', id: 'planTerms' }, `${price()} today, then every ${every} until you cancel. Cancel any time in Your account. `, el('span', {}, 'Read the ', saleLink(), '.'));
    return el('label', { class: 'pw-agree', id: 'planTerms' }, box, el('span', {}, `I agree to pay ${price()} today and every ${every} until I cancel, and to the `, saleLink(), '. I can cancel any time in Your account.'));
  }
  function offer() {
    const s = now(), order = reason !== 'plain' ? [reason, ...Object.keys(PARTS).filter((k) => k !== reason)] : Object.keys(PARTS);
    const buy = el('button', { class: 'btn primary pw-go', type: 'button', id: 'planBuy', onclick: () => {
      if (!now().signedIn) { signIn('create'); return; }
      if (!agreed) { say.textContent = 'Tick the box first, so you know what you are agreeing to.'; box.focus(); return; }
      run(checkout);
    } }), box = el('input', { type: 'checkbox', id: 'planAgree', onchange: () => { agreed = box.checked; if (agreed) say.textContent = ''; } });
    agreed = false; let row = agreeRow(box);
    const pick = (k, title, price, under) => el('button', { class: 'pw-pick', type: 'button', role: 'radio', id: 'planPick-' + k, onclick: () => { if (every !== k) agreed = false; every = k; write(PICK, k); paint(); } }, el('b', { text: title }), el('strong', { text: price }), el('small', { text: under }), el('i', { 'aria-hidden': 'true' }));
    const picks = [pick('year', 'Yearly', money(PRICES.year), `Saves ${yearSaves()}%`), pick('month', 'Monthly', money(PRICES.month), 'Billed each month')];
    const paint = () => { picks.forEach((p) => { const on = p.id === 'planPick-' + every; p.setAttribute('aria-checked', String(on)); p.tabIndex = on ? 0 : -1; }); buy.textContent = `Get Pro for ${every === 'year' ? money(PRICES.year) + ' a year' : money(PRICES.month) + ' a month'}`; box.checked = agreed; const next = agreeRow(box); row.replaceWith(next); row = next; };
    paint();
    // something may have changed since the account was last asked, like full access being given
    if (s.signedIn && Date.now() - askedAt > 3e3) { const at = shown; ask().then((p) => { if (p && p.full && at === shown && !busy) { close(); api.toast(`${PRO} is on. Tap it again.`); } }); }
    const group = el('div', { class: 'pw-picks', role: 'radiogroup', 'aria-label': 'How to pay', onkeydown: (e) => { if (!/^Arrow/.test(e.key)) return; e.preventDefault(); every = every === 'year' ? 'month' : 'year'; agreed = false; write(PICK, every); paint(); picks.find((p) => p.tabIndex === 0).focus(); } }, picks);
    return [head(PRO, LEAD[reason]),
      el('ul', { class: 'pw-list' }, order.map((k) => el('li', {}, el('div', { html: PARTS[k].glyph }), el('div', {}, el('b', { text: PARTS[k].title }), el('span', { text: PARTS[k].text }))))),
      group, el('div', { class: 'pw-col' }, row, say, buy),
      el('p', { class: 'pw-fine', text: `Not for you? Ask within ${REFUND_DAYS} days and you get all of it back. On the free plan, everything you’ve made still opens, saves and backs up.` }),
      s.signedIn ? null : el('button', { class: 'pw-link', type: 'button', id: 'planSignIn', text: `Already have ${PRO}? Sign in`, onclick: () => signIn('signin') })];
  }
  async function checkout() {
    const d = door(); if (!d) throw new Error('Your account is still starting. Try again in a moment.');
    // the older address is not where it is sold, and a plan belongs to the account, not the address
    if (/\.github\.io$/.test(location.hostname)) throw new Error(`${PRO} is sold at inkitthrough.com. Open that, sign in with this same account and get it there. It then works here too.`);
    const r = await d.call({ do: 'checkout', every, back: here(), agree: agreed ? SALE_TERMS : null });
    if (r.already) { const p = take(r.plan); busy = false; show(p && p.full && !p.late ? 'welcome' : 'manage'); return; }
    go(r.url);
  }
  // signing in comes first, then this sheet comes back by itself where it was
  let after = null;
  function signIn(mode) {
    const d = door(), why = reason; close(); if (!d) return;
    after = why; d.signIn(mode, mode === 'create' ? `Make your account first, so ${PRO} is yours on every device.` : `Sign in with the account that has ${PRO}.`);
  }
  async function signedIn() {
    askedAt = 0; const p = await ask(); if (!p) persist(); if (after == null) return; const why = after; after = null;
    for (let i = 0; i < 1500 && door() && door().inTheWay(); i++) await new Promise((r) => setTimeout(r, 400)); // still answering what the account asks after signing in
    if (!uid()) return;
    if (p && p.full) { api.toast(`${PRO} is on for this account.`); return; }
    const d = door(); if (d) d.closePanel(); open('offer', why);
  }

  // signed in, and the account has to be asked first
  function askView() {
    const at = shown;
    (async () => {
      const p = await ask(); if (at !== shown || root.hidden) return;
      if (p && p.full) { close(); api.toast(`${PRO} is on. Tap it again.`); return; }
      if (p) { show('offer'); return; }
      lead.textContent = navigator.onLine === false ? `You're offline, and it's been a while since your account was checked. Go online once and ${PRO} carries on. Your work here opens and saves as always.` : "Your account didn't answer just now. Your work here opens and saves as always.";
      again.hidden = false; again.focus({ preventScroll: true });
    })();
    const h = head('Checking your plan', 'This takes a moment.'), lead = h.querySelector('.pw-lead'), again = el('button', { class: 'btn primary pw-go', type: 'button', id: 'planAgain', text: 'Try again', hidden: true, onclick: () => show('ask') });
    return [h, again];
  }

  function welcome() {
    return [head(`You have ${PRO}`, 'Procreate, stencils, sharing with your artist and as many projects as you like are all open.'), el('button', { class: 'btn primary pw-go', type: 'button', id: 'planDone', text: 'Start using it', onclick: close })];
  }

  const priceText = (p) => (p.amount ? money(p.amount, p.currency || 'usd') + (p.every === 'year' ? ' a year' : ' a month') : '');
  function manage() {
    const p = kept || {}, line = (a, b) => el('div', { class: 'pw-line' }, el('b', { text: a }), el('span', { text: b }));
    const again = (what, id) => el('button', { class: 'btn', type: 'button', id, text: what, onclick: () => run(async () => go((await door().call({ do: 'portal', back: here() })).url)) });
    const live = ['active', 'trialing', 'past_due', 'unpaid', 'paused'].includes(p.status);
    if (!live) return p.why === 'gift'
      ? [head(PRO, `You have everything, with nothing to pay${p.until ? ` until ${dayText(p.until)}` : ''}.`), el('button', { class: 'btn primary pw-go', type: 'button', text: 'Done', onclick: close })]
      : [head(PRO, 'You’re on the free plan.'), el('button', { class: 'btn primary pw-go', type: 'button', text: `See ${PRO}`, onclick: () => { reason = 'plain'; show('offer'); } })];
    const late = p.late || p.status === 'unpaid';
    return [head(PRO, late ? 'Your last payment didn’t go through.' : p.ends_at ? `Canceled. You keep everything until ${dayText(p.ends_at)}.` : null),
      el('div', { class: 'pw-group' }, line('Plan', p.every === 'year' ? 'Yearly' : 'Monthly'), line('Price', priceText(p)), late ? null : line(p.ends_at ? 'Ends' : 'Next payment', dayText(p.ends_at || p.period_end))),
      late ? el('button', { class: 'btn primary pw-go', type: 'button', id: 'planCard', text: 'Update your card', onclick: () => run(async () => go((await door().call({ do: 'portal', back: here() })).url)) }) : null,
      p.ends_at ? el('button', { class: 'btn primary pw-go', type: 'button', id: 'planKeep', text: `Keep ${PRO}`, onclick: () => run(async () => { take((await door().call({ do: 'resume' })).plan); busy = false; show('manage'); api.toast(`${PRO} carries on.`); }) }) : null,
      say,
      el('div', { class: 'pw-group' }, late ? null : again('Change card or see receipts', 'planPortal'), p.ends_at ? null : el('button', { class: 'btn danger', type: 'button', id: 'planCancel', text: 'Cancel plan', onclick: () => show('cancel') }))];
  }
  function cancelView() {
    const p = kept || {}, atOnce = !['active', 'trialing'].includes(p.status);
    return [head(`Cancel ${PRO}?`, atOnce ? 'It stops now, and you won’t be charged again.' : `You keep everything until ${dayText(p.period_end)}, and you won’t be charged again.`, false),
      el('p', { class: 'pw-fine', text: 'After that you’re on the free plan. Every project you’ve made still opens and saves.' }), say,
      el('div', { class: 'pw-col' },
        el('button', { class: 'btn danger pw-go', type: 'button', id: 'planCancelYes', text: 'Cancel plan', onclick: () => run(async () => { const q = take((await door().call({ do: 'cancel' })).plan); busy = false; if (q && q.ends_at && q.full) show('manage'); else close(); api.toast(q && q.full && q.ends_at ? `Canceled. You keep ${PRO} until ${dayText(q.ends_at)}.` : 'Canceled. You won’t be charged again.'); }) }),
        el('button', { class: 'btn pw-go', type: 'button', id: 'planCancelNo', text: `Keep ${PRO}`, onclick: () => show('manage') }))];
  }

  // the line in Your account
  function accountRow() {
    const s = now(), p = kept || {};
    if (s.state === 'full' && p.why === 'off') return null;
    const paid = p.why === 'paid' || p.late || p.status === 'unpaid';
    const text = paid ? (p.late || p.status === 'unpaid' ? 'Your last payment didn’t go through' : p.ends_at ? `Ends ${dayText(p.ends_at)}` : `${priceText(p)}, next payment ${dayText(p.period_end)}`) : p.why === 'gift' && s.state === 'full' ? 'Everything is open, with nothing to pay' : 'You’re on the free plan. See what it adds.';
    return el('div', { class: 'cards acct-group' }, el('button', { class: 'card slim acct-go', type: 'button', id: 'acctPlan', onclick: async () => { if (now().state === 'ask') await ask(); open(paid || p.why === 'gift' ? 'manage' : 'offer'); } }, el('b', { text: PRO }), el('span', { text })));
  }

  /* ---------- back from the payment page ---------- */
  async function returned(what) {
    const q = new URLSearchParams(location.search); q.delete('plan'); history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : '') + location.hash);
    if (what !== 'done') { for (let i = 0; i < 40 && !(door() && door().uid()); i++) await new Promise((r) => setTimeout(r, 250)); askedAt = 0; try { take((await door().call({ do: 'refresh' })).plan); } catch (e) { /* asked again later */ } return; }
    api.toast('Finishing up your payment…');
    for (let i = 0; i < 20; i++) {
      if (door() && door().uid()) { try { const p = take((await door().call({ do: 'refresh' })).plan); if (p && p.full && p.why === 'paid') { open('welcome'); return; } } catch (e) { /* once more */ } }
      await new Promise((r) => setTimeout(r, i < 8 ? 700 : 2500));
    }
    api.toast(`Your payment is still going through. ${PRO} opens by itself once it has.`);
  }
  const what = new URLSearchParams(location.search).get('plan');
  if (what === 'done' || what === 'back') returned(what);
  mark(); if (uid()) persist();

  return {
    may, mayAdd, accountRow, open, signedIn, full: () => now().state === 'full', changed: mark,
    // the server refused something the app let through (another project, a link): say so, nothing is lost
    needed: (why) => { askedAt = 0; ask().then((p) => { if (!(p && p.full)) api.toast('Saved on this device. The free plan keeps one project in your account.', `See ${PRO}`, () => open('offer', why), 9000); }); },
    state: () => ({ ...now(), kept, view, open: !root.hidden, reason, every, app: APP_NAME }),
  };
}
