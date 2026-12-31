// Ink on a flexed arm (2026-12-30): a piece on the biceps and one in the crook of the elbow ride the
// skin through Left biceps flexed, Double biceps, Boxing guard, the Biceps curl, Arm warm-up and Punches.
// Each stays whole, a finger on it in the pose lands on its own skin, nothing saved changes, and Standing
// puts the ink back exactly. The bending itself is checked on the skeleton in arm-flex-unit.mjs.
import assert from 'node:assert/strict';
export default async function (p) {
  const wait = (n = 400) => new Promise((r) => setTimeout(r, n));
  const settled = () => p.waitForFunction(() => window.__ink.settled() && window.__ink.pose().settled, { timeout: 30000 });
  await settled(); await wait(600);
  const ids = await p.evaluate(async () => {
    const I = window.__ink, sh = I.restJoint('upperarm01.L'), el = I.restJoint('lowerarm01.L');
    const art = (label) => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 256);
      g.strokeStyle = '#111'; g.lineWidth = 12; g.beginPath(); g.arc(128, 128, 96, 0, 7); g.stroke(); g.font = 'bold 120px sans-serif'; g.fillStyle = '#111'; g.textAlign = 'center'; g.fillText(label, 128, 170); return c.toDataURL('image/png'); };
    const mid = sh.map((x, i) => x * 0.42 + el[i] * 0.58);
    const b = I.surfaceAt([mid[0], mid[1], mid[2] + 0.5], [0, 0, -1]), e = I.surfaceAt([el[0], el[1] + 0.005, el[2] + 0.5], [0, 0, -1]);
    const tb = await I.addArt(art('B'), 'Biceps', { ...b, width: 0.06 }); I.commitTest();
    const te = await I.addArt(art('E'), 'Inner elbow', { ...e, width: 0.04 }); I.commitTest(); I.select(null);
    return { b: tb.id, e: te.id };
  });
  await wait(500); await settled();
  const cover = async () => Object.fromEntries((await p.evaluate(() => window.__ink.decalCover())).map((c) => [c.name, c.cover]));
  const restCover = await cover();
  assert.ok(restCover.Biceps > 0.95 && restCover['Inner elbow'] > 0.9, 'both pieces whole on the standing arm: ' + JSON.stringify(restCover));
  const spot = (id) => p.evaluate((id) => window.__ink.viewSpot(id), id);
  const rest = { b: await spot(ids.b), e: await spot(ids.e) };
  assert.ok(rest.b.pos[2] > 0 && rest.e.pos[2] > -0.02 && rest.b.pos[1] > rest.e.pos[1], 'the pieces sit on the front of the upper arm and in the crook of the elbow: ' + rest.b.pos + ' / ' + rest.e.pos);
  const before = await p.evaluate(() => JSON.stringify(window.__ink.state()));
  const report = [];
  for (const key of ['leftBiceps', 'doubleBiceps', 'guard', 'm:elbow:.5', 'm:warmup:.5', 'm:punches:.75']) {
    await p.evaluate((k) => { if (k.startsWith('m:')) { const [, kind, ph] = k.split(':'); window.__ink.scrubMotion(kind, +ph); } else window.__ink.setPose(k); }, key);
    await wait(500); await settled();
    const c = await cover();
    // a piece right in the crook is partly squeezed shut in the deepest bends, as skin is, but it keeps its triangles
    assert.ok(c.Biceps > restCover.Biceps - 0.02, `${key}: the biceps piece stays whole (${c.Biceps.toFixed(3)})`);
    assert.ok(c['Inner elbow'] > restCover['Inner elbow'] - 0.02, `${key}: the inner elbow piece keeps its skin (${c['Inner elbow'].toFixed(3)})`);
    const posed = { b: await spot(ids.b), e: await spot(ids.e) };
    assert.ok(Math.hypot(...posed.b.pos.map((v, i) => v - rest.b.pos[i])) > 0.02, `${key}: the biceps piece moves with the arm`);
    // a finger on the biceps piece in the pose lands on its own skin, from the first of a few views that sees
    // it (the raised forearm hides it from straight above); hits come back on the standing skin
    const sp = posed.b; let best = Infinity;
    for (const [th, ph] of [[0, 1.45], [0.8, 1.25], [-0.8, 1.25], [Math.atan2(sp.normal[0], sp.normal[2]), Math.acos(Math.max(-1, Math.min(1, sp.normal[1])))]]) {
      await p.evaluate((pos, th, ph) => window.__ink.aim(pos, 0.5, th, ph), sp.pos, th, ph); await wait(500); await settled();
      const a = await p.evaluate((pos) => window.__ink.projectPoint(pos), sp.pos), under = await p.evaluate((x, y) => window.__ink.hitBody(x, y), a.x, a.y);
      if (under) best = Math.min(best, Math.hypot(...under.point.map((v, i) => v - rest.b.pos[i]))); if (best < 0.015) break;
    }
    assert.ok(best < 0.015, `${key}: a finger on the posed biceps piece is on its own skin (${(best * 100).toFixed(1)} cm off)`);
    await p.screenshot({ path: `shots/t394-${key.replace(/[:.]/g, '_')}.png` });
    report.push(`${key} ${c.Biceps.toFixed(3)}/${c['Inner elbow'].toFixed(3)}`);
  }
  assert.equal(await p.evaluate(() => JSON.stringify(window.__ink.state())), before, 'the poses change nothing saved');
  await p.evaluate(() => window.__ink.setPose('neutral')); await wait(500); await settled();
  for (const k of ['b', 'e']) { const s = await spot(ids[k]); assert.ok(Math.hypot(...s.pos.map((v, i) => v - rest[k].pos[i])) < 1e-6, 'Standing puts the ink back exactly'); }
  console.log('PASS t394 ink on a flexed arm: cover standing ' + restCover.Biceps.toFixed(3) + '/' + restCover['Inner elbow'].toFixed(3) + '; ' + report.join(', '));
}
