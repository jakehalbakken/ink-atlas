// Hidden, not missing (2026-11-30, QA). With every tattoo hidden, the Share pictures said "Add a tattoo
// first" and the planned ones said "Mark a tattoo as planned", though the project had both. Now they say
// to show one. With no tattoos, or none planned, they keep their own words.
export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  const fails = [];
  await p.setViewport({ width: 1180, height: 820, hasTouch: true, deviceScaleFactor: 1 });
  await p.waitForFunction(() => window.__ink && window.__ink.ready(), { timeout: 30000 }); await wait(1200);
  await p.evaluate(() => { window.__savedNames = []; const a = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () { if (this.download) { window.__savedNames.push(this.download); return; } return a.call(this); }; });
  const keep = await p.evaluate(() => JSON.stringify(window.__ink.state()));
  const setUp = async (fn) => { await p.evaluate((k, f) => { const s = JSON.parse(k); s.tattoos = s.tattoos.slice(0, 2); s.tattoos.forEach((t, i) => new Function('t', 'i', f)(t, i)); window.__ink.loadState(s); }, keep, fn); await wait(1500); };
  const tryIt = async (open, card) => {
    for (let i = 0; i < 2; i++) { await p.keyboard.press('Escape'); await wait(150); }
    await p.evaluate(() => { document.querySelector('#toast').hidden = true; window.__savedNames.length = 0; });
    await p.evaluate((o) => document.querySelector(o).click(), open); await wait(700);
    await p.evaluate((c) => document.querySelector(c).click(), card); await wait(1800);
    return p.evaluate(() => ({ toast: document.querySelector('#toast').hidden ? '' : document.querySelector('#toast').innerText, preview: !document.querySelector('#preview').hidden, saved: window.__savedNames.slice() }));
  };
  const any = ['#cLabels', '#cSizes', '#cPoses', '#cMirror', '#cDistance', '#cAging', '#cBodyChange', '#cPrint', '#cPsd'];
  const planned = ['#cApprove', '#cMessage', '#cShop', '#cCompare'];
  // a tattoo on my skin and a planned one, both hidden
  await setUp("t.status = i ? 'planned' : 'existing'; t.hidden = true;");
  for (const c of any) { const r = await tryIt('#shareBtn', c); if (!/No tattoos are showing/.test(r.toast) || r.preview || r.saved.length) fails.push(`${c} all hidden: ${JSON.stringify(r)}`); }
  for (const c of planned) { const r = await tryIt('#shareBtn', c); if (!/planned tattoos are hidden/.test(r.toast) || r.preview || r.saved.length) fails.push(`${c} all hidden: ${JSON.stringify(r)}`); }
  const ba = await tryIt('#lookBtn', '#baBtn'); if (!/planned tattoos are hidden/.test(ba.toast)) fails.push('Before and after all hidden: ' + JSON.stringify(ba));
  // only the planned one hidden: the planned pictures say so, the others work
  await setUp("t.status = i ? 'planned' : 'existing'; t.hidden = !!i;");
  for (const c of planned) { const r = await tryIt('#shareBtn', c); if (!/planned tattoos are hidden/.test(r.toast)) fails.push(`${c} planned hidden: ${JSON.stringify(r)}`); }
  const sz = await tryIt('#shareBtn', '#cSizes'); if (!sz.preview) fails.push('#cSizes with one showing: no preview ' + JSON.stringify(sz));
  // none planned at all: the planned pictures still ask for one
  await setUp("t.status = 'existing'; t.hidden = false;");
  const m = await tryIt('#shareBtn', '#cMessage'); if (!/Mark a tattoo as planned/.test(m.toast)) fails.push('#cMessage none planned: ' + JSON.stringify(m));
  // no tattoos: still asks to add one
  await p.evaluate(() => { const s = JSON.parse(JSON.stringify(window.__ink.state())); s.tattoos = []; s.groups = []; window.__ink.loadState(s); }); await wait(1000);
  for (const c of ['#cSizes', '#cPrint']) { const r = await tryIt('#shareBtn', c); if (!/Add a tattoo first/.test(r.toast)) fails.push(`${c} empty: ${JSON.stringify(r)}`); }
  await p.evaluate((k) => window.__ink.loadState(JSON.parse(k)), keep); await wait(1000);
  if (fails.length) throw new Error(fails.join('\n'));
  console.log('ok');
}
