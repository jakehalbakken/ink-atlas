// Find any tool understands more ways of asking (QA batch 51). The audit typed 60 everyday words:
// opacity, blur, sharpen, undo, new project and rename found nothing, stencel (one letter off) found
// nothing, "how do I ..." found nothing because of how and do, and two buttons read with their count
// or a second wording glued on: "Planned2" and "Hide plannedPlanned". Checks each, on screen at 1180x820,
// and that a line still lands on its control.
import assert from 'node:assert/strict';

export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  await p.setViewport({ width: 1180, height: 820, deviceScaleFactor: 1 });
  await p.waitForFunction(() => window.__ink && window.__ink.ready(), { timeout: 30000 }); await wait(1500);
  await p.evaluate(() => document.querySelector('#ldList .ld-tat')?.click()); await wait(800);
  await p.evaluate(() => { if (document.querySelector('#findPop').hidden) document.querySelector('#findBtn').click(); }); await wait(300);
  const results = (q) => p.evaluate((q) => { const i = document.querySelector('#findQ'); i.value = q; i.dispatchEvent(new Event('input')); return [...document.querySelectorAll('#findList .find-row')].map((e) => e.querySelector('b').textContent); }, q);
  const first = [
    ['opacity', /^Ink strength$/], ['transparency', /^Ink strength$/], ['blur', /^Clean up$/], ['sharpen', /^Clean up$/],
    ['undo', /^Undo$/], ['new project', /^Projects$/], ['stencel', /stencil/i], ['how do i make a stencil', /stencil/i],
    ['tattoo on me', /On my skin/],
  ];
  for (const [q, want] of first) {
    const l = await results(q);
    assert.ok(l.length && want.test(l[0]), `${q}: first line ${want} (${l.slice(0, 3).join(' / ') || 'nothing'})`);
  }
  const all = [...await results('planned'), ...await results('hide'), ...await results('help')];
  assert.ok(!all.some((x) => /\d$|plannedPlanned|skinOn my skin|not tried yet/.test(x)), 'no count or second wording glued on: ' + all.join(' / '));
  assert.ok(all.includes('Hide planned') && all.includes('Planned'), 'Hide planned and Planned read plainly');
  const l = await results('light');
  assert.ok(!l.slice(0, 3).includes('Right'), 'light does not offer the Right view: ' + l.slice(0, 3).join(' / '));
  // a line still lands on its control
  await results('opacity');
  await p.evaluate(() => document.querySelector('#findList .find-row').click()); await wait(1200);
  const ring = await p.evaluate(() => { const r = document.querySelector('#rFade'); if (!r) return null; const b = r.getBoundingClientRect(); return { on: b.width > 0 && b.height > 0 && b.top >= 0 && b.bottom <= innerHeight, findClosed: document.querySelector('#findPop').hidden }; });
  assert.ok(ring && ring.on && ring.findClosed, 'tapping Ink strength shows its slider: ' + JSON.stringify(ring));
  console.log('ok t232 find more: opacity, blur, undo, new project, stencel and how-do-I questions find their control; counts no longer glued to names');
}
