// A browser that can't show 3D (WebGL switched off, blocked or worn out) used to leave the page on
// Loading for good, with buttons that did nothing (2026-12-24). Now one plain screen says so, and what
// usually fixes it. Nothing here touches what is saved on the device.
import { logo } from './logo.js';
export function showNo3D(doc = document) {
  if (doc.getElementById('no3d')) return;
  const el = (tag, props = {}, ...kids) => { const n = Object.assign(doc.createElement(tag), props); n.append(...kids); return n; };
  doc.head.append(el('style', { textContent: '#no3d{position:fixed;inset:0;z-index:99;overflow-y:auto;overscroll-behavior:contain;touch-action:pan-y;display:grid;place-items:center;padding:24px;background:var(--bg);color:var(--text)}#no3d>div{max-width:440px;display:flex;flex-direction:column;gap:14px;font-size:17px;line-height:1.45}#no3d :is(h1,p,ul){margin:0}#no3d h1{font:700 26px/1.15 var(--display);text-wrap:balance;outline:0}#no3d ul{padding-left:22px;display:flex;flex-direction:column;gap:6px}#no3d .btn{min-height:48px;align-self:flex-start;padding:0 22px}' }));
  const again = el('button', { type: 'button', className: 'btn primary', id: 'no3dAgain', textContent: 'Try again' });
  again.addEventListener('click', () => doc.defaultView.location.reload());
  const head = el('h1', { id: 'no3dTitle', textContent: "This browser can't show 3D right now", tabIndex: -1 });
  const box = el('div', { id: 'no3d' }, el('div', {},
    logo(56), head, el('p', { textContent: 'Ink It Through draws the body in 3D, so it needs that to open. One of these usually fixes it:' }),
    el('ul', {}, ...['Close other tabs and apps, then try again.', 'Update your browser, or open this page in another one.', 'On a computer, turn on graphics or hardware acceleration in the browser\'s settings.'].map((t) => el('li', { textContent: t }))),
    el('p', { textContent: 'Anything you saved on this device is still here.' }), again));
  box.setAttribute('role', 'alertdialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-labelledby', 'no3dTitle');
  const view = doc.getElementById('viewport'); if (view) view.inert = true; // the buttons behind it can do nothing yet
  const saved = doc.getElementById('saved'); if (saved) saved.textContent = '';
  doc.getElementById('bootLogo')?.remove();
  doc.body.append(box); head.focus({ preventScroll: true });
}
