// Try designs here (2026-12-31, Jake: ChatGPT-quality ideas on the body that know what is around them). Add
// tattoo > Try designs here > paint a spot > flip, compare, remix, heart, see it on the body, add one.
// PART=flow (the default runs all): one planned tattoo and one undo, nothing else in the project touched,
// ink that is already there kept clear, a Procreate request left waiting. PART=ideas: hearts and artwork kept
// over a reload, the free stand-ins, and every way the image maker can fail said in plain words.
// PART=fit: 44 pt, nothing cut off or past the edge on an iPad both ways up and a phone, dark and light.
import assert from 'node:assert/strict';
export default async function (p) {
  const wait = (n = 250) => new Promise((r) => setTimeout(r, n)), part = process.env.PART || 'all', errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('dialog', (d) => { errs.push('a browser dialog: ' + d.message()); d.dismiss(); });
  const ready = async () => { await p.waitForFunction(() => window.__ink && window.__ink.ready(), { timeout: 60000 }); await wait(900); await p.evaluate(() => { const c = document.querySelector('#coachOk'); if (c) c.click(); }); };
  const state = () => p.evaluate(() => JSON.stringify(window.__ink.state().tattoos.map((t) => ({ ...t, ink: undefined }))));
  const $t = (id) => p.$eval('#' + id, (e) => e.textContent), hidden = (id) => p.$eval('#' + id, (e) => !e.getClientRects().length);
  const press = async (id) => { await p.$eval(id.startsWith('#') || id.startsWith('.') ? id : '#' + id, (e) => { e.scrollIntoView({ block: 'nearest' }); if (e.disabled) throw new Error(e.id + ' is off'); e.click(); }); await wait(120); };
  const settled = () => p.waitForFunction(() => { const f = document.querySelector('#isFav'), d = document.querySelector('#ideaStudio'); return d && !d.hasAttribute('data-busy') && (!f.disabled || document.querySelector('#isShowBoth').getAttribute('aria-pressed') === 'true'); }, { timeout: 60000 }).then(() => wait(120));
  const paint = async (pts, w = 1) => {
    await p.evaluate(() => { const s = (id) => document.getElementById(id)?.getClientRects().length; if (s('emptyAdd')) { document.getElementById('emptyAdd').click(); return; } document.getElementById('add').click(); }); await wait(200); await p.click('#addIdeas'); await wait(300);
    assert.equal(await hidden('paintIdeas'), false); assert.equal(await hidden('paintHere'), true, 'only the button for this'); assert.equal(await p.$eval('#paintIdeas', (e) => e.disabled), true, 'nothing painted yet');
    await brush(pts);
  };
  const brush = async (pts) => { const s = await p.evaluate((pts) => pts.map(([x, y, side = 1]) => { const h = window.__ink.surfaceAt([x, y, 2 * side], [0, 0, -side]); return window.__ink.screenOfPos(h.pos); }), pts); await p.mouse.move(s[0].x, s[0].y); await p.mouse.down(); for (const q of s.slice(1)) await p.mouse.move(q.x, q.y, { steps: 5 }); await p.mouse.up(); await wait(250); };
  const open = async () => { await p.click('#paintIdeas'); await p.waitForSelector('#ideaStudio[open]', { timeout: 60000 }); await settled(); };
  const gone = () => p.waitForFunction(() => !document.querySelector('#ideaStudio'), { timeout: 60000 }).then(() => wait(300));
  const pixels = () => p.evaluate(() => { const c = document.querySelector('#isCanvas'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; return Array.from({ length: d.length / 64 }, (_, i) => [d[i * 64], d[i * 64 + 1], d[i * 64 + 2]]); });
  const CHEST = [[-.1, 1.2], [0, 1.2], [.1, 1.2], [.1, 1.16], [0, 1.16], [-.1, 1.16]], OVER = [[-.12, 1.36], [0, 1.36], [.14, 1.36], [.14, 1.3], [0, 1.3], [-.12, 1.3], [-.12, 1.25], [.14, 1.25]];
  const square = (color) => p.evaluate((color) => { const c = document.createElement('canvas'); c.width = c.height = 300; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 300, 300); g.fillStyle = color; g.fillRect(20, 20, 260, 260); return c.toDataURL('image/png'); }, color);
  const bring = async (url, name = 'Block') => { const { writeFile, mkdtemp } = await import('node:fs/promises'), dir = await mkdtemp((await import('node:os')).tmpdir() + '/ideas-'), f = `${dir}/${name}.png`; await writeFile(f, Buffer.from(url.split(',')[1], 'base64')); const i = await p.$('#isArtFiles'); await i.uploadFile(f); await p.waitForFunction((n) => document.querySelector('#isName').textContent === n, { timeout: 60000 }, name); await settled(); };

  if (part === 'all' || part === 'flow') {
    await ready(); await p.evaluate(() => localStorage.setItem('ia-procreate-edit', JSON.stringify({ kind: 'new', pos: [0, 1.2, 0.1], normal: [0, 0, 1], width: 0.2, sx: 1, sy: 1 })));
    if (await p.$('#clothesTop')) { await p.evaluate(() => document.querySelector('#clothesBtn').click()); await wait(400); if (await p.$('#clothesTop [data-top=tee]')) { await p.evaluate(() => document.querySelector('#clothesTop [data-top=tee]').click()); await p.waitForFunction(() => /: /.test(document.querySelector('#clothesBtn').textContent), { timeout: 60000 }); } await p.evaluate(() => document.querySelector('#clothesBtn').click()); await wait(200); }
    const before = await state(), pending = await p.evaluate(() => localStorage.getItem('ia-procreate-edit')), undoOff = await p.$eval('#undo', (e) => e.disabled);
    await paint(CHEST); assert.equal(await $t('clothesBtn'), 'Clothes', 'clothes come off so the spot and the designs are on skin'); await open();
    // looking around and leaving changes nothing, and the painted spot is still there
    const first = await $t('isName'); await press('isNext'); await settled(); assert.notEqual(await $t('isName'), first); await press('isBody'); await p.waitForFunction(() => /sits on you/.test(document.querySelector('#isHint').textContent), { timeout: 60000 });
    assert.equal(await state(), before, 'On you leaves the project alone'); await p.keyboard.press('Escape'); await gone();
    assert.equal(await state(), before); assert.equal(await p.$eval('#undo', (e) => e.disabled), undoOff, 'and no undo step'); assert.equal(await p.$eval('#paintIdeas', (e) => e.disabled), false, 'the spot is kept');
    await open(); await press('isPrev'); await settled();
    // compare: A stays, B is remixed, Both shows the two and a tap picks one
    const a = await $t('isName'); await press('isPin'); await press('isTabRemix'); await press('#isRays [data-k=Fan]'); await settled(); await press('#isInks [data-k=Black]'); await settled();
    assert.equal(await $t('isSub'), 'fan rays, black ink'); await press('isShowA'); await settled(); assert.notEqual(await $t('isSub'), 'fan rays, black ink', 'A is untouched'); assert.equal(await $t('isName'), a);
    await press('isShowBoth'); await settled(); assert.equal(await hidden('isTagB'), false); assert.equal(await p.$eval('#isAdd', (e) => e.disabled), true, 'one of them has to be picked to add');
    const c = await p.$eval('#isCanvas', (e) => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height * 0.75 }; }); await p.touchscreen.tap(c.x, c.y); await wait(200); await settled(); assert.equal(await p.$eval('#isShowB', (e) => e.getAttribute('aria-pressed')), 'true', 'a tap on the lower one picks B'); assert.equal(await $t('isSub'), 'fan rays, black ink');
    await press('isUnpin'); await settled(); assert.equal(await $t('isSub'), 'fan rays, black ink', 'and stays when comparing ends');
    // one finger moves it, two size and turn it, arrows nudge it, and its slider follows
    const mid = await p.$eval('#isCanvas', (e) => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }), cdp = await p.createCDPSession(), touch = (type, q) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: q.map(([x, y], id) => ({ x: mid.x + x, y: mid.y + y, id })) });
    const wide = async () => parseFloat(await $t('isFitIs')), w0 = await wide(); await touch('touchStart', [[-90, 0]]); await touch('touchStart', [[-90, 0], [90, 0]]); for (let i = 1; i <= 6; i++) await touch('touchMove', [[-90 + 6 * i, 0], [90 - 6 * i, 0]]); await touch('touchEnd', []); await wait(200);
    const w1 = await wide(); assert.ok(Math.abs(w1 / w0 - 0.6) < 0.05, `a pinch sizes it ${w0} ${w1}`); assert.ok(Math.abs(await p.$eval('#isSize', (e) => +e.value) - 60) <= 4);
    await p.focus('#isCanvas'); const p0 = await pixels(); await p.keyboard.press('ArrowRight', { delay: 20 }); await wait(150); assert.notDeepEqual(await pixels(), p0, 'arrows move it'); await press('isRecenter'); await wait(150); assert.ok(Math.abs(await wide() - w0) < 0.11);
    // words typed here never reach the app's own keys
    await press('isTabIdeas'); await p.focus('#isPrompt'); await p.keyboard.type('z[]d?/'); await p.keyboard.press('Backspace'); assert.equal(await p.$eval('#isPrompt', (e) => e.value), 'z[]d?'); assert.equal(await state(), before);
    assert.equal(await hidden('isLocal'), false, 'making new designs is off'); assert.equal(await hidden('isRemote'), true);
    // add it: one planned tattoo, everything else as it was, the size it said, one undo step
    await p.$eval('#isPrompt', (e) => e.blur()); await press('isAdd'); await gone(); const now = JSON.parse(await state()), was = JSON.parse(before); assert.equal(now.length, was.length + 1); assert.deepEqual(now.slice(0, was.length), was, 'the tattoos already there are the same');
    const t = now.at(-1); assert.equal(t.status, 'planned'); assert.equal(t.name, `${a}, fan rays, black ink`); assert.ok(Math.abs(t.width * 100 / 2.54 - w0) < 0.35, `on the body at the size it said: ${t.width * 100 / 2.54} ${w0}`);
    assert.equal(await hidden('paintBar'), true); assert.equal(await p.evaluate(() => localStorage.getItem('ia-procreate-edit')), pending, 'the drawing out in Procreate still waits');
    await press('undo'); await wait(500); assert.equal(await state(), before, 'one undo'); assert.equal(await p.$eval('#undo', (e) => e.disabled), undoOff); await press('redo'); await wait(500); assert.equal(JSON.parse(await state()).length, now.length); await press('undo'); await wait(400);
    await p.evaluate(() => localStorage.removeItem('ia-procreate-edit'));
    // painted over a tattoo: a solid block bigger than the spot leaves that tattoo's ink bare, and says what is cut
    await paint(OVER); await open(); await bring(await square('#0000ff')); await press('isSkin'); await p.$eval('#isSize', (e) => { e.value = 155; e.dispatchEvent(new Event('input')); }); await wait(300);
    const grab = (k) => p.evaluate((k) => { const c = document.querySelector('#isCanvas'); window[k] = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; }, k); await grab('__skin'); await press('isWhite'); await wait(200); await grab('__white');
    const { ink, clear, blue } = await p.evaluate(() => { const S = window.__skin, W = window.__white, out = { ink: 0, clear: 0, blue: 0 }; for (let i = 0; i < S.length; i += 4) { if (Math.max(S[i], S[i + 1], S[i + 2]) < 45) { out.ink++; if (Math.min(W[i], W[i + 1], W[i + 2]) > 110) out.clear++; } if (W[i + 2] > 200 && W[i] < 60) out.blue++; } delete window.__skin; delete window.__white; return out; });
    assert.ok(ink > 500 && clear / ink > 0.95, `ink already there stays clear ${clear} of ${ink}`); assert.ok(blue > 48000, 'and the open skin is filled ' + blue);
    assert.match(await $t('isCut'), /cut off/); await press('isAdd'); assert.match(await $t('isMsg'), /falls outside your spot/); assert.ok(await p.$('#ideaStudio'), 'it asks first, in the app'); await p.evaluate(() => [...document.querySelectorAll('#isMsg .btn')].find((b) => b.textContent === 'Go back').click()); await wait(200); assert.equal(await $t('isMsg'), '');
    await press('isCancel'); await gone(); assert.equal(await state(), before); await p.click('#paintCancel');
    // saved like any other tattoo
    await paint(CHEST); await open(); await press('isAdd'); await gone(); await wait(1500); const kept = JSON.parse(await state()).at(-1); await p.reload({ waitUntil: 'load' }); await ready(); const again = JSON.parse(await state()).at(-1); assert.deepEqual([again.name, again.width, again.pos], [kept.name, kept.width, kept.pos], 'there after a reload'); await p.evaluate(() => window.__ink.loadState({ ...window.__ink.state(), tattoos: window.__ink.state().tattoos.slice(0, -1) })); await wait(600);
    console.log('ok flow');
  }

  if (part === 'all' || part === 'ideas') {
    await p.evaluate(() => localStorage.setItem('ia-ideas-practice', '1')); await p.reload({ waitUntil: 'load' }); await ready(); await paint(CHEST); await open();
    // hearts: put on, listed, and taken off from inside the list
    for (let i = 0; i < 2; i++) { await press('isFav'); await press('isNext'); await settled(); } await press('#isSets .btn'); assert.equal((await p.$$('#isGrid .thumb')).length, 2); await press('#isGrid .thumb'); await settled(); await press('isFav'); await wait(200); assert.equal((await p.$$('#isGrid .thumb')).length, 1, 'a heart comes off in the list'); assert.deepEqual(errs, []);
    // the price comes first, the stand-ins are free and say what they are
    await press('isTabIdeas'); await press('isPrice'); assert.match(await $t('isMsg'), /what you want/); await p.type('#isPrompt', 'A moth over a crescent moon'); await press('isPrice'); await p.waitForFunction(() => document.querySelector('#isMake').getClientRects().length, { timeout: 60000 }); assert.match(await $t('isMake'), /4 stand-ins, free/); assert.match(await $t('isSends'), /Nothing is sent/);
    await p.type('#isPrompt', '!'); assert.equal(await hidden('isMake'), true, 'a changed idea needs its price again'); await press('isPrice'); await p.waitForFunction(() => document.querySelector('#isMake').getClientRects().length, { timeout: 60000 }); await press('isMake'); await p.waitForFunction(() => document.querySelectorAll('#isGrid .thumb').length === 4 && /^Stand-in/.test(document.querySelector('#isName').textContent), { timeout: 60000 }); await settled();
    await press('isFav'); await press('isCancel'); await gone(); await wait(400); await p.reload({ waitUntil: 'load' }); await ready(); await paint(CHEST); await open();
    const chips = await p.$$eval('#isSets .btn', (b) => b.map((x) => x.textContent)); assert.deepEqual(chips.slice(0, 2), ['♥ 2', 'Yours 4'], 'hearts and artwork are there after a reload'); assert.match(await $t('isName'), /^Stand-in/, 'and it opens on the newest'); await press('isCancel'); await gone(); await p.click('#paintCancel');
    assert.ok(!(await p.evaluate(() => JSON.stringify(window.__ink.state()))).includes('Stand-in'), 'none of it is in the project');
    // the image maker failing: the same studio with a maker that answers badly
    const src = await square('#111'), chunk = await p.evaluate(() => performance.getEntriesByType('resource').map((r) => r.name).find((n) => /idea-studio-[^/]+\.js/.test(n))); assert.ok(chunk);
    const say = async (kind) => {
      await p.evaluate(async (chunk, kind, src) => {
        const openStudio = Object.values(await import(chunk)).find((f) => typeof f === 'function'), sq = (paint) => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = paint; g.fillRect(paint === '#d9b' ? 0 : 40, paint === '#d9b' ? 0 : 40, paint === '#d9b' ? 256 : 176, paint === '#d9b' ? 256 : 176); return c; };
        const fail = (code) => { throw Object.assign(new Error('internal ' + code), { code }); }; window.sent = [];
        const provider = { quote: async (q) => { if (kind === 'noprice') fail('x'); if (kind === 'offline') fail('offline'); return { id: 'q', totalUSD: kind === 'nan' ? NaN : 0.4111 }; }, generate: async (id, b, signal) => { window.sent.push({ id, ...b }); if (kind === 'refused' || kind === 'limit') fail(kind); if (kind === 'lost') throw new Error('HTTP 502'); if (kind === 'short') return [{ name: 'One', src }, { name: 'Two', src: 'data:image/png;base64,AAAA' }]; if (kind === 'slow') await new Promise((r, j) => { signal.addEventListener('abort', () => { window.stopped = true; j(new Error('stopped')); }); }); return []; } };
        window.studio = openStudio({ guide: sq('#d9b'), mask: sq('#000'), widthCm: 20, provider, onCommit: async () => false, onBody: null, save: async () => {} });
      }, chunk, kind, src);
      await p.waitForSelector("#ideaStudio[open]", { timeout: 60000 }); await settled(); await press('isTabIdeas'); await p.type('#isPrompt', 'A moth'); if (kind === 'refused') await press('isNear'); await press('isPrice'); await p.waitForFunction(() => !document.querySelector('#ideaStudio').hasAttribute('data-busy')); await wait(150);
      let words = await $t('isMsg'); if (!(await hidden('isMake'))) { assert.match(await $t('isMake'), /Make 4 designs, up to \$0\.42/, 'the price is rounded up and on the button'); await press('isMake'); await wait(400); words = await $t('isMsg'); } return words;
    };
    const leave = async () => { await press('isCancel'); await gone(); };
    assert.match(await say('noprice'), /nothing was started/); await leave(); assert.match(await say('nan'), /nothing was started/); await leave(); assert.match(await say('offline'), /no internet/); assert.equal(await p.$eval('#isPrompt', (e) => e.value), 'A moth', 'the idea is kept'); await leave();
    assert.match(await say('refused'), /turned that idea down/); let sent = await p.evaluate(() => window.sent); assert.equal(sent.length, 1); assert.deepEqual(Object.keys(sent[0]).sort(), ['count', 'guide', 'id', 'mask', 'prompt', 'reference']); await leave();
    assert.match(await say('limit'), /reached your limit/); sent = await p.evaluate(() => window.sent); assert.ok(!sent[0].guide && !sent[0].mask, 'the picture of the skin goes only when ticked'); await leave();
    assert.match(await say('lost'), /may still have been charged/); assert.equal(await hidden('isMake'), true, 'no second charge from the same price'); await leave(); assert.match(await say('short'), /1 of 2 could not be opened/); assert.equal(await $t('isName'), 'One'); await leave();
    await say('slow'); await press('isCancel'); assert.match(await $t('isMsg'), /leaving now loses them/); await p.evaluate(() => [...document.querySelectorAll('#isMsg .btn')].find((b) => b.textContent === 'Leave').click()); await gone(); assert.equal(await p.evaluate(() => window.stopped), true, 'leaving stops it');
    await p.evaluate(() => localStorage.removeItem('ia-ideas-practice')); console.log('ok ideas');
  }

  if (part === 'all' || part === 'fit') {
    const bad = () => p.evaluate(() => { const d = document.querySelector('#ideaStudio'), out = [], show = (n) => n.getClientRects().length > 0; for (const b of d.querySelectorAll('button,ink-slider,summary,label')) { if (!show(b)) continue; const r = b.getBoundingClientRect(), set = b.closest('#isSets'); if (r.height < 43.5 || r.width < 43.5) out.push(`small ${b.id || b.textContent} ${r.width}x${r.height}`); if (!set && (r.left < -0.5 || r.right > innerWidth + 0.5)) out.push(`past the edge ${b.id}`); if (b.matches('.btn') && b.scrollWidth > b.clientWidth + 1) out.push(`cut ${b.id || b.textContent}`); } for (const n of d.querySelectorAll('#isMain,#isSide')) if (n.scrollWidth > n.clientWidth + 1) out.push('sideways ' + n.id); const h = d.querySelector('header').getBoundingClientRect(); if (h.right > innerWidth + 0.5) out.push('header'); return out; });
    for (const [w, h] of [[1180, 820], [820, 1180], [1024, 768], [744, 1133], [390, 844], [375, 667]]) {
      await p.setViewport({ width: w, height: h, deviceScaleFactor: 1, hasTouch: true }); await p.reload({ waitUntil: 'load' }); await ready(); await paint(CHEST);
      const bar = await p.$eval('#paintIdeas', (e) => { const r = e.getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return e.contains(t) && r.height >= 43.5; }); assert.ok(bar, `${w}x${h}: Try designs can be pressed`); await open();
      const see = async (what) => { const b = await bad(); assert.deepEqual(b, [], `${w}x${h}, ${what}`); }; await see('designs'); const c = await p.$eval('#isCanvas', (e) => { const r = e.getBoundingClientRect(); return Math.min(r.width, r.height); }); assert.ok(c >= 240, `${w}x${h}: the picture is big enough to judge (${c})`);
      await press('isFav'); await press('isPin'); await press('isTabRemix'); await press('#isRays [data-k=Waves]'); await settled(); await see('remix'); await press('isShowBoth'); await settled(); await see('both'); await press('isTabIdeas'); await see('ideas'); await press('#isFit summary'); await see('size and position'); await press('isTabDesigns'); await press('#isSets .btn'); await see('favorites');
      await press('isFav').catch(() => 0); await press('isCancel'); await gone(); await p.click('#paintCancel');
    }
    console.log('ok fit');
  }
  assert.deepEqual(errs, []); console.log('PASS t395 try designs ' + part);
}
