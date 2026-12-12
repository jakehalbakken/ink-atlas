// QA batch 120: the short line under Layers ("2 placed") fits beside the add buttons on every
// iPad size, with no tattoos, two, a dozen and some hidden ("2 hidden"); it used to be cut to "2 on the b…".
import assert from 'node:assert/strict';
export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  const errors = []; p.on('pageerror', (e) => errors.push(e.message));
  await p.evaluate(() => { const c = document.querySelector('#coachOk'); c && c.click(); });
  await p.waitForFunction(() => window.__ink && window.__ink.ready()); await wait(800);
  const sizes = [[1180, 820], [820, 1180], [1366, 1024], [1024, 1366], [1133, 744], [744, 1133], [1210, 834]];
  const read = () => p.evaluate(() => { const e = document.querySelector('#ldCount'); return { text: e.textContent, title: e.title, cw: e.clientWidth, sw: e.scrollWidth }; });
  const check = async (what, want, title) => {
    for (const [w, h] of sizes) {
      await p.setViewport({ width: w, height: h }); await wait(500);
      const r = await read();
      assert.equal(r.text, want, `${what} at ${w}x${h}: the line reads "${want}"`);
      assert.ok(r.sw <= r.cw + 0.5, `${what} at ${w}x${h}: "${r.text}" fits (${r.sw} in ${r.cw})`);
      assert.equal(r.title, title, `${what}: the full words are kept in its title`);
    }
  };
  await check('two tattoos', '2 placed', '2 on the body');
  await p.evaluate(() => { const s = structuredClone(window.__ink.state()); const t = s.tattoos[0]; s.tattoos = Array.from({ length: 12 }, (_, i) => ({ ...structuredClone(t), id: 'k' + i, name: 'Piece ' + i })); window.__ink.loadState(s); });
  await wait(600);
  await check('a dozen', '12 placed', '12 on the body');
  await p.evaluate(() => document.querySelector('#ldPlanned').click()); await wait(400);
  await check('planned hidden', '12 hidden', '12 on the body, 12 hidden');
  await p.evaluate(() => document.querySelector('#ldPlanned').click()); await wait(300);
  await p.evaluate(() => { const s = structuredClone(window.__ink.state()); s.tattoos[3].hidden = true; s.tattoos[7].hidden = true; window.__ink.loadState(s); });
  await wait(600);
  await check('two hidden', '2 hidden', '12 on the body, 2 hidden');
  await p.evaluate(() => { const s = structuredClone(window.__ink.state()); for (const t of s.tattoos) delete t.hidden; window.__ink.loadState(s); });
  await wait(400);
  await p.evaluate(() => { const s = structuredClone(window.__ink.state()); s.tattoos = []; window.__ink.loadState(s); });
  await wait(600);
  await check('nothing placed', 'None yet', 'Nothing placed yet');
  assert.deepEqual(errors, [], 'no page errors');
  console.log('PASS t302 the Layers count line fits');
}
