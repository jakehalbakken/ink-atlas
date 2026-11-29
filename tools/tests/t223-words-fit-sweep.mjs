// Words stay inside their buttons in every top-bar panel (QA sweep). Opens Body, Plan, Share, New to try, Find a tool
// and Preview's Pose, Clothes, Aging and Light at four iPad sizes and lists any button whose words run into its
// padding or past its edge without a …, and any visible button under 44 pt.
import assert from 'node:assert/strict';
export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  await p.waitForFunction(() => window.__ink && window.__ink.ready()); await wait(1200);
  const scan = (sel) => p.evaluate((sel) => {
    const root = document.querySelector(sel); if (!root) return ['missing ' + sel];
    const out = [];
    for (const b of root.querySelectorAll('button, .btn, label.btn')) {
      if (!b.getClientRects().length) continue;
      const bb = b.getBoundingClientRect(); if (bb.width < 2 || bb.height < 2) continue;
      const vis = getComputedStyle(b); if (vis.visibility === 'hidden' || +vis.opacity === 0) continue;
      // only what is actually on screen in its scroller
      const sc = b.closest('.pop, .modal, .menu, [class*=scroll]') || root; const sb = sc.getBoundingClientRect();
      if (bb.bottom < sb.top || bb.top > sb.bottom) continue;
      const name = (b.id || b.textContent.trim().replace(/\s+/g, ' ').slice(0, 30));
      const pl = parseFloat(vis.paddingLeft), pr = parseFloat(vis.paddingRight);
      const walk = document.createTreeWalker(b, NodeFilter.SHOW_TEXT);
      for (let n; (n = walk.nextNode());) {
        if (!n.textContent.trim()) continue;
        const el = n.parentElement; const s = getComputedStyle(el);
        if (s.textOverflow === 'ellipsis' || el.closest('[hidden]')) continue;
        const r = document.createRange(); r.selectNodeContents(n); const rb = r.getBoundingClientRect(); if (!rb.width) continue;
        if (rb.right > bb.right - pr + 2 || rb.left < bb.left + pl - 2) out.push(`"${name}": "${n.textContent.trim().slice(0, 30)}" runs ${Math.round(Math.max(rb.right - (bb.right - pr), bb.left + pl - rb.left))} px into its edge`);
      }
      if ((bb.height < 43.5 || bb.width < 43.5) && !b.closest('ink-slider')) out.push(`"${name}" is ${Math.round(bb.width)}x${Math.round(bb.height)}`);
    }
    return out;
  }, sel);
  const close = () => p.evaluate(() => { for (const b of document.querySelectorAll('[data-close]')) if (b.getClientRects().length) b.click(); });
  const panels = [
    ['#bodyBtn', '#bodyPop'], ['#projectsBtn', '#planMenu'], ['#shareBtn', '#share'], ['#newBtn', '#newPop'], ['#findBtn', '#findPop'],
    ['#lookBtn|#poseBtn', '#posePop'], ['#lookBtn|#clothesBtn', '#clothesPop'], ['#lookBtn|#ageBtn', '#agePop'], ['#lookBtn|#lightBtn', '#lightPop'],
  ];
  const all = [];
  for (const [w, h, name] of [[744, 1133, 'mini-port'], [1133, 744, 'mini-land'], [820, 1180, 'air-port'], [1194, 834, 'pro11-land']]) {
    await p.setViewport({ width: w, height: h, deviceScaleFactor: 1 }); await wait(700);
    for (const [open, sel] of panels) {
      for (const o of open.split('|')) { const ok = await p.evaluate((o) => { const e = document.querySelector(o); if (!e || !e.getClientRects().length) return false; e.click(); return true; }, o); if (!ok) { all.push(`${name} ${sel}: no ${o}`); break; } await wait(450); }
      const r = await scan(sel); for (const x of r) all.push(`${name} ${sel} ${x}`);
      await close(); await wait(300);
    }
  }
  console.log(all.join('\n') || 'all fit');
  assert.deepEqual(all, [], 'every button keeps its words inside and is 44 pt');
}
