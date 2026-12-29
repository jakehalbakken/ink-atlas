// Nothing to hand over (2026-11-30, QA). With no tattoos in the project, every Share picture said
// "Add a tattoo first", but Artist sheet, Full artist packet and the layered PSD still made a file of
// a bare body. Now they say the same, and the PSD says so when every tattoo is hidden. With a
// tattoo they work as before.
export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  const fails = [];
  await p.setViewport({ width: 1180, height: 820, hasTouch: true, deviceScaleFactor: 1 });
  await p.waitForFunction(() => window.__ink && window.__ink.ready(), { timeout: 30000 }); await wait(1200);
  await p.evaluate(() => { Object.defineProperty(navigator, 'canShare', { configurable: true, value: () => false }); window.__savedNames = []; const a = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () { if (this.download) { window.__savedNames.push(this.download); return; } return a.call(this); }; });
  const keep = await p.evaluate(() => JSON.stringify(window.__ink.state()));
  const tryIt = async (card, review = false, makes = false) => {
    await p.keyboard.press('Escape'); await wait(200);
    await p.evaluate(() => { document.querySelector('#toast').hidden = true; window.__savedNames.length = 0; });
    await p.evaluate(() => document.querySelector('#shareBtn').click()); await wait(700);
    await p.evaluate((c) => document.querySelector(c).click(), card);
    if (review) await p.locator('#reviewSend').click();
    await wait(2500);
    // a picture of four views takes longer than that on a slow machine
    if (makes) await p.waitForFunction(() => !document.querySelector('#preview').hidden || window.__savedNames.length, { timeout: 45000 }).catch(() => {});
    return p.evaluate(() => ({ toast: document.querySelector('#toast').hidden ? '' : document.querySelector('#toast').innerText, preview: !document.querySelector('#preview').hidden, saved: window.__savedNames.slice() }));
  };
  // no tattoos at all
  await p.evaluate(() => { const s = JSON.parse(JSON.stringify(window.__ink.state())); s.tattoos = []; s.groups = []; window.__ink.loadState(s); }); await wait(1000);
  for (const c of ['#cSheet', '#cPacket', '#cPsd']) {
    const r = await tryIt(c);
    if (!/Add a tattoo first/.test(r.toast)) fails.push(`${c} empty: toast "${r.toast}"`);
    if (r.preview || r.saved.length) fails.push(`${c} empty: still made something ${JSON.stringify(r)}`);
  }
  // tattoos, every one hidden: the PSD says none are showing
  await p.evaluate((k) => { const s = JSON.parse(k); for (const t of s.tattoos) t.hidden = true; window.__ink.loadState(s); }, keep); await wait(1500);
  const h = await tryIt('#cPsd');
  if (!/No tattoos are showing/.test(h.toast)) fails.push(`#cPsd all hidden: toast "${h.toast}"`);
  if (h.saved.length) fails.push('#cPsd all hidden: still saved ' + h.saved);
  // back to the real project: they work as before
  await p.evaluate((k) => window.__ink.loadState(JSON.parse(k)), keep); await wait(2500);
  const s1 = await tryIt('#cSheet', false, true); if (!s1.preview) fails.push('#cSheet with tattoos: no preview ' + JSON.stringify(s1));
  const s2 = await tryIt('#cPacket', true, true); if (!s2.saved.some((n) => /\.html$/.test(n))) fails.push('#cPacket with tattoos: nothing saved ' + JSON.stringify(s2));
  const s3 = await tryIt('#cPsd', false, true); if (!s3.saved.some((n) => /\.psd$/.test(n))) fails.push('#cPsd with tattoos: nothing saved ' + JSON.stringify(s3));
  if (fails.length) throw new Error(fails.join('\n'));
  console.log('ok');
}
