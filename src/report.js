// Send feedback (2026-12-24, as Report a problem until 2026-12-29: testers have more to say than what broke): opens a mail to the address in the privacy policy, with the version and the
// device in it so a fault can be found. Nothing is sent by the app: the person reads the whole mail in their
// own mail app and sends it there. No tattoo, picture, name or project ever goes into it, and the sheet shows
// every line that does. reportFacts and reportMail are pure; report-unit.mjs checks them.
export const REPORT_TO = 'hello@inkitthrough.com';

// what kind of device and browser this is, in a few plain words
export function deviceWords(ua = '', touch = 0) {
  const v = (re) => { const m = re.exec(ua); return m ? m[1].replace(/_/g, '.').split('.').slice(0, 2).join('.') : ''; };
  const pad = /iPad/.test(ua) || (/Macintosh/.test(ua) && touch > 1);
  const os = v(/(?:CPU (?:iPhone )?OS|iPhone OS) (\d+[_.\d]*)/);
  const device = pad ? 'iPad' + (os ? ', iPadOS ' + os : '') : /iPhone/.test(ua) ? 'iPhone' + (os ? ', iOS ' + os : '') : /Android/.test(ua) ? (/Mobile/.test(ua) ? 'Android phone' : 'Android tablet') + (v(/Android (\d[\d.]*)/) ? ', Android ' + v(/Android (\d[\d.]*)/) : '') : /Windows/.test(ua) ? 'Windows computer' : /Macintosh/.test(ua) ? 'Mac' : /CrOS/.test(ua) ? 'Chromebook' : /Linux/.test(ua) ? 'Linux computer' : 'Not known';
  const b = [['Edge', /Edg(?:iOS|A)?\/(\d[\d.]*)/], ['Firefox', /(?:FxiOS|Firefox)\/(\d[\d.]*)/], ['Chrome', /(?:CriOS|Chrome)\/(\d[\d.]*)/], ['Safari', /Version\/(\d[\d.]*).*Safari/]].find(([, re]) => re.test(ua));
  return { device, browser: b ? b[0] + ' ' + v(b[1]) : 'Not known' };
}
// i: { built, host, ua, touch, w, h, dpr, home, online, threeD }
export function reportFacts(i) {
  const d = deviceWords(i.ua, i.touch);
  return [['Version', (i.built || 'Not known') + (i.host ? ' at ' + i.host : '')], ['Device', d.device], ['Browser', d.browser + (i.home ? ', from the home screen' : '')], ['Screen', `${Math.round(i.w)} by ${Math.round(i.h)}, ${+(i.dpr || 1).toFixed(2)}x`], ['Internet', i.online === false ? 'Off' : 'On']];
}
export function reportMail(text, facts) {
  const said = String(text || '').trim().slice(0, 1500), body = `${said || 'What I liked:\n\nWhat was confusing or broke:\n'}\n\n---\nAbout this copy of Ink It Through (helps us find it)\n${facts.map(([k, v]) => `${k}: ${v}`).join('\n')}\n`;
  return { subject: 'Feedback on Ink It Through', body, href: `mailto:${REPORT_TO}?subject=${encodeURIComponent('Feedback on Ink It Through')}&body=${encodeURIComponent(body.replace(/\n/g, '\r\n'))}` };
}

// someone reporting a copy that was sent to them: the link itself, so it can be looked at and turned off
export function linkReportMail(link) {
  const subject = 'A link to look at', body = `This Ink It Through link shows something that should not be there:\n${link}\n\nWhat is wrong with it (a picture used without asking, something illegal, something else):\n`;
  return { subject, body, href: `mailto:${REPORT_TO}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.replace(/\n/g, '\r\n'))}` };
}

// o: { el, facts() -> reportFacts(...), go(href), toast }
export function createReport(o) {
  const { el } = o;
  document.head.append(el('style', { text: '#reportSheet{z-index:41}#reportSheet .modal{max-width:560px}#reportText{width:100%;min-height:120px;font-size:16px;line-height:1.4;resize:none;box-sizing:border-box;margin:0;padding:12px 14px;border:1px solid var(--line);border-radius:12px;background:var(--fill);color:var(--text);font-family:inherit}#reportText:focus{outline:2px solid var(--accent);outline-offset:-1px}#reportText::placeholder{color:var(--muted)}#reportFacts{margin:0;display:grid;grid-template-columns:auto minmax(0,1fr);gap:4px 14px;font-size:14px}#reportFacts dt{color:var(--muted)}#reportFacts dd{margin:0;overflow-wrap:anywhere}#reportSheet .rp-row{display:flex;flex-wrap:wrap;gap:8px}' }));
  const text = el('textarea', { id: 'reportText', maxlength: '1500', 'aria-label': 'Your feedback', placeholder: 'What did you like? What was confusing, missing or broken?' });
  const facts = el('dl', { id: 'reportFacts' }), all = () => `To: ${REPORT_TO}\n${mail().subject}\n\n${mail().body}`, mail = () => reportMail(text.value, o.facts());
  const sheet = el('div', { id: 'reportSheet', class: 'scrim' }, el('div', { class: 'modal glass', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'reportTitle' },
    el('header', {}, el('h2', { id: 'reportTitle', text: 'Send feedback' }), el('button', { class: 'btn', type: 'button', id: 'reportDone', text: 'Done', onclick: () => close() })),
    text, el('p', { style: 'margin:0', text: `This opens an email to ${REPORT_TO} that you check and send yourself. These lines go with it, and nothing else: none of your tattoos, photos or projects.` }), facts,
    el('div', { class: 'rp-row' }, el('button', { class: 'btn primary', type: 'button', id: 'reportGo', text: 'Open the email', onclick: () => o.go(mail().href) }),
      el('button', { class: 'btn', type: 'button', id: 'reportCopy', text: 'Copy it instead', onclick: async () => { try { await navigator.clipboard.writeText(all()); o.toast('Copied, with the address. Paste it into an email.'); } catch { o.toast(`It could not be copied. Write to ${REPORT_TO}.`); } } }))));
  sheet.hidden = true; sheet.addEventListener('click', (e) => { if (e.target === sheet) close(); });
  sheet.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Escape') close(); });
  (document.querySelector('#viewport') || document.body).append(sheet);
  let from = null;
  function close() { sheet.hidden = true; if (from && from.isConnected && from.getClientRects().length) from.focus({ preventScroll: true }); }
  return { open() { from = document.activeElement; facts.replaceChildren(...o.facts().flatMap(([k, v]) => [el('dt', { text: k }), el('dd', { text: v })])); sheet.hidden = false; sheet.querySelector('.modal').scrollTop = 0; sheet.querySelector('#reportDone').focus({ preventScroll: true }); }, close, get isOpen() { return !sheet.hidden; } };
}
