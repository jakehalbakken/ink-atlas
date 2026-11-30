// Card lists line up (2026-11-30, QA). In Share, Plan and Procreate the cards sit two to a row on an
// iPad; each was centred in its row, so when one card's words ran to three lines its neighbour's title
// sat lower (At the shop beside Full artist packet, 8 px). Now every title in a row starts at the same
// height, and one-column lists (a narrow screen, the account choices) are unchanged.
export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  const fails = [];
  const measure = () => p.evaluate(() => {
    const out = { rows: 0, worst: 0, where: '', cols: 0 };
    for (const g of document.querySelectorAll('.modal .cards')) {
      if (!g.getClientRects().length) continue;
      const cards = [...g.children].filter((c) => c.classList.contains('card') && c.getClientRects().length && !c.hidden);
      out.cols = Math.max(out.cols, getComputedStyle(g).gridTemplateColumns.split(' ').length);
      const rows = new Map();
      for (const c of cards) { const k = Math.round(c.getBoundingClientRect().top); (rows.get(k) || rows.set(k, []).get(k)).push(c); }
      for (const [, cs] of rows) {
        if (cs.length < 2) continue; out.rows++;
        const tops = cs.map((c) => c.querySelector('b')?.getBoundingClientRect().top).filter((x) => x != null);
        const d = Math.max(...tops) - Math.min(...tops);
        if (d > out.worst) { out.worst = d; out.where = cs.map((c) => c.querySelector('b')?.textContent).join(' / '); }
      }
    }
    return out;
  });
  const open = async (what) => {
    if (what === 'Procreate') await p.evaluate(() => document.querySelector('#drawNew').click());
    else await p.evaluate((b) => document.querySelector(b).click(), what === 'Share' ? '#shareBtn' : '#projectsBtn');
    await wait(900);
  };
  for (const [w, h] of [[1180, 820], [820, 1180], [744, 1133], [1366, 1024]]) {
    for (const what of ['Share', 'Plan', 'Procreate']) {
      await p.setViewport({ width: w, height: h, hasTouch: true, deviceScaleFactor: 1 }); await p.reload();
      await p.waitForFunction(() => window.__ink && window.__ink.ready(), { timeout: 30000 }); await wait(900);
      await open(what);
      const m = await measure();
      console.log(`${w}x${h} ${what}: ${m.rows} rows of two, titles apart by at most ${m.worst.toFixed(1)} px${m.where ? ' (' + m.where + ')' : ''}`);
      if (m.cols < 2) fails.push(`${w}x${h} ${what}: only ${m.cols} column`);
      if (!m.rows) fails.push(`${w}x${h} ${what}: no rows of two found`);
      if (m.worst > 1) fails.push(`${w}x${h} ${what}: titles side by side ${m.worst.toFixed(1)} px apart (${m.where})`);
      if (w === 820 && what === 'Share') await p.screenshot({ path: 'shots/t226-share.png' });
    }
  }
  // a narrow screen keeps one column, each card unchanged
  await p.setViewport({ width: 390, height: 844, hasTouch: true, isMobile: true, deviceScaleFactor: 1 }); await p.reload();
  await p.waitForFunction(() => window.__ink && window.__ink.ready(), { timeout: 30000 }); await wait(900);
  await open('Share');
  const ph = await p.evaluate(() => { const g = [...document.querySelectorAll('.modal .cards')].find((x) => x.getClientRects().length); const c = g && [...g.children].find((x) => x.getClientRects().length); return g ? { cols: getComputedStyle(g).gridTemplateColumns.split(' ').length, ac: getComputedStyle(c).alignContent } : null; });
  console.log('phone', JSON.stringify(ph));
  if (!ph || ph.cols !== 1 || ph.ac !== 'center') fails.push('phone list changed: ' + JSON.stringify(ph));
  if (fails.length) throw new Error(fails.join('\n'));
  console.log('ok');
}
