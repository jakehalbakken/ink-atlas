import assert from 'node:assert/strict';
// QA batch 97: a project whose only work is unplaced artwork, a saved layout or checkpoint, an artwork board or a kept v47 original is never taken as blank,
// so it is kept as an earlier save and never written over by an empty start or a samples-only account copy
export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
  await p.waitForFunction(() => window.__ink && window.__ink.ready(), { timeout: 60000 }); await wait(800);
  const r = await p.evaluate(() => {
    const s = window.__ink.state(), keep = JSON.stringify(s), out = {};
    const t0 = JSON.parse(JSON.stringify(s.tattoos[0]));
    const real = { ...t0, id: 'kept-1', name: 'Kept rose' };
    const clear = () => { s.tattoos = s.tattoos.map((t) => ({ ...t, name: (t.name || 'Tattoo') + ' (sample)' })); delete s.unplacedTattoos; delete s.v47Source; s.layouts = []; s.checkpoints = []; s.artworkBoards = []; s.regions = []; s.refs = []; s.notes = []; delete s.paint; };
    clear(); out.samples = window.__ink.looksBlank();
    s.unplacedTattoos = [{ ...real, pos: null, normal: null }]; out.unplaced = window.__ink.looksBlank();
    s.unplacedTattoos = [{ ...real, name: 'Rose (sample)' }]; out.unplacedSample = window.__ink.looksBlank();
    clear(); s.layouts = [{ id: 'l1', name: 'Option B', state: { tattoos: [real] } }]; out.layout = window.__ink.looksBlank();
    clear(); s.layouts = [{ id: 'l1', name: 'Option B', state: { tattoos: [{ ...real, name: 'Rose (sample)' }] } }]; out.layoutSample = window.__ink.looksBlank();
    clear(); s.checkpoints = [{ id: 'c1', name: 'Before', at: Date.now(), state: { tattoos: [], unplacedTattoos: [real] } }]; out.checkpoint = window.__ink.looksBlank();
    clear(); s.artworkBoards = [{ id: 'b1', name: 'Sleeve ideas', entryIds: ['e1'] }]; out.board = window.__ink.looksBlank();
    clear(); s.artworkBoards = [{ id: 'b1', name: 'Empty board', entryIds: [] }]; out.emptyBoard = window.__ink.looksBlank();
    clear(); s.v47Source = { project: { tattoos: [] }, assets: {} }; out.v47 = window.__ink.looksBlank();
    const back = JSON.parse(keep); for (const k of Object.keys(s)) delete s[k]; Object.assign(s, back);
    return out;
  });
  assert.deepEqual(r, { samples: true, unplaced: false, unplacedSample: true, layout: false, layoutSample: true, checkpoint: false, board: false, emptyBoard: true, v47: false }, JSON.stringify(r));
  assert.deepEqual(errs, []);
  console.log('PASS t281 unplaced artwork, layouts, checkpoints, boards and a v47 original count as work, samples alone do not');
}
