// Privacy and your data (2026-12-24, Jake: "fix those 3 things", the third being trust): one plain
// sheet that says what Ink Atlas keeps and where, takes the face photo and body scan off the device,
// turns off links that were sent, and leads to deleting the account. The privacy policy itself
// (public/privacy.html), the draft terms of use (public/terms.html) and the licences page made at build time open inside it, so they read with no
// internet too. What this says has to stay true to the code: change both together.

import { pinchText } from './text-size.js';

export const KEPT_HERE = 'Your tattoos, body shape and saves are kept in this browser, on this device. Nothing leaves it unless you sign in, send a link or save a file.';
export const NOT_KEPT = 'Photos you use to match your body, your skin or your hair, or to see tattoos on you, are read on this device and dropped when you are done. They are never sent anywhere.';

// o: { el, face() -> bool, scan() -> bool, removeFace(), removeScan(), account() -> account.js or null }
export function createYourData(o) {
  const { el } = o;
  document.head.append(el('style', { text: '#dataSheet{z-index:40}#dataSheet .modal{max-width:620px}#dataSheet .d-doc{overflow-wrap:anywhere;display:flex;flex-direction:column;gap:10px;font-size:15px;line-height:1.5}#dataSheet .d-doc :is(h1,h2,h3,p,ul){margin:0}#dataSheet .d-doc h1{display:none}#dataSheet .d-doc h2{font-size:17px;margin-top:10px}#dataSheet .d-doc ul{padding-left:20px;display:flex;flex-direction:column;gap:4px}#dataSheet .d-doc a{color:var(--stencil)}#dataSheet .d-doc pre{white-space:pre-wrap;overflow-wrap:anywhere;font:12px/1.45 ui-monospace,Menlo,monospace;margin:0;color:var(--muted)}#dataSheet .d-doc .draft{padding:10px 12px;border-radius:12px;background:var(--fill);font-weight:600}#dataSheet .modal>p{margin:0;color:var(--muted);line-height:1.45}#dataSheet .danger b{color:var(--danger)}' }));
  const title = el('h2', { id: 'dataTitle' }), body = el('div', { style: 'display:contents' });
  const back = el('button', { class: 'btn', type: 'button', text: 'Back', onclick: () => home() });
  const sheet = el('div', { id: 'dataSheet', class: 'scrim' }, el('div', { class: 'modal glass', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'dataTitle' }, el('header', {}, back, title, el('button', { class: 'btn', type: 'button', id: 'dataDone', text: 'Done', onclick: close })), body));
  sheet.hidden = true; sheet.addEventListener('click', (e) => { if (e.target === sheet) close(); });
  sheet.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); close(); } });
  (document.querySelector('#viewport') || document.body).append(sheet);
  let from = null; const pinch = pinchText(sheet.querySelector('.modal'), () => body.querySelector('.d-doc.page'));
  function close() { sheet.hidden = true; if (from && from.isConnected && from.getClientRects().length) from.focus({ preventScroll: true }); }
  const card = (icon, name, sub, run, props = {}) => el('button', { class: 'card i-' + icon + (props.cls || ''), type: 'button', id: props.id, onclick: run }, el('b', { text: name }), el('span', { text: sub }));
  const head = (t) => el('h3', { class: 'shHead', text: t });
  function home() {
    title.textContent = 'Privacy and your data'; back.hidden = true;
    const a = o.account(), on = a && a.configured, st = on ? a.status() : null, here = [];
    if (o.face()) here.push(card('person', 'Delete my face photo', 'The picture and its points come off this device now.', () => { o.removeFace(); home(); }, { id: 'dataFace' }));
    if (o.scan()) here.push(card('cube', 'Delete my body scan', 'The scan comes off this device. The sliders it set stay.', () => { o.removeScan(); home(); }, { id: 'dataScan' }));
    body.replaceChildren(...[
      el('div', { class: 'd-doc' }, el('p', { text: KEPT_HERE }), el('p', { text: NOT_KEPT })),
      head('On this device'), here.length ? el('div', { class: 'cards' }, ...here) : el('p', { id: 'dataNone', style: 'margin:0', text: 'There is no face photo or body scan of you on this device.' }),
      ...(on ? [head('In your account'), el('div', { class: 'cards' }, ...(st.signedIn
        ? [card('link', 'Links I sent', 'See each copy you sent by link, and turn any of them off.', () => { close(); a.showLinks(); }, { id: 'dataLinks' }), card('trash', 'Delete my account', 'Your projects, pictures, backups and links, for good.', () => { close(); a.showDelete(); }, { id: 'dataDelete', cls: ' danger' })]
        : [card('person', 'Sign in to see or delete your account', 'Without one, nothing of yours is on our server.', () => { close(); a.showDelete(); }, { id: 'dataDelete' })]))] : []),
      head('The small print'), el('div', { class: 'cards' }, card('doc', 'Privacy policy', 'What is kept, where, who can see it and for how long.', () => doc('Privacy policy', 'privacy.html'), { id: 'dataPolicy' }), card('doc', 'Terms of use', 'What you can expect from the app, and what it asks of you.', () => doc('Terms of use', 'terms.html'), { id: 'dataTerms' }), card('note', 'Licences', 'The open work Ink It Through is built with.', () => doc('Licences', 'licences.html'), { id: 'dataLicences' })),
    ]);
    sheet.querySelector('.modal').scrollTop = 0;
  }
  async function doc(name, file) {
    title.textContent = name; back.hidden = false; const box = el('div', { class: 'd-doc page' }, el('p', { text: 'Opening…' })); body.replaceChildren(box); pinch.apply();
    try {
      const r = await fetch(file); if (!r.ok) throw new Error(r.status);
      const m = new DOMParser().parseFromString(await r.text(), 'text/html').querySelector('main'); if (!m) throw new Error('empty');
      box.replaceChildren(...m.childNodes);
      // one of these pages naming another opens it here, not over the app
      for (const a of box.querySelectorAll('a[href$="privacy.html"]')) a.addEventListener('click', (e) => { e.preventDefault(); doc('Privacy policy', 'privacy.html'); });
    } catch (e) { box.replaceChildren(el('p', { text: 'That page could not be opened. Check your connection and try again.' })); }
    sheet.querySelector('.modal').scrollTop = 0;
  }
  return { open(page) { from = document.activeElement; home(); sheet.hidden = false; if (page === 'policy') doc('Privacy policy', 'privacy.html'); if (page === 'terms') doc('Terms of use', 'terms.html'); sheet.querySelector('#dataDone').focus({ preventScroll: true }); }, close, get isOpen() { return !sheet.hidden; } };
}
