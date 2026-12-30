// The sewing you see on trousers: pockets, fly, yoke, belt loops, topstitching, drawstring and the
// wear of denim, drawn on a canvas from the garment's own flat pattern (metres), so every line
// follows the cloth. Red holds thread, green the height of the cloth, blue how worn it is
// (128 = as dyed). Nothing is downloaded for this.
const SIZE = 2048, MM = 1 / 0.00052; // canvas pixels per metre

// Where each panel sits on the canvas: { panel index: [dx, dy] } to add to its pattern coordinates.
function layout(g) {
  const box = g.panels.map(() => [1e9, 1e9, -1e9, -1e9]);
  for (let i = 0; i < g.pan.length; i++) { const b = box[g.pan[i]], x = g.uv[i * 2], y = g.uv[i * 2 + 1]; b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); }
  const at = []; let x = 0.006, tall = 0; const order = g.panels.map((p, i) => i);
  // the legs side by side, then the waistband pieces in rows above
  for (const i of order.filter((k) => /^(front|back)/.test(g.panels[k].name))) { const same = g.panels.findIndex((p, k) => k < i && p.name === 'backL' && g.panels[i].name === 'backR'); if (same >= 0) { at[i] = at[same]; continue; } at[i] = [x - box[i][0], 0.006 - box[i][1]]; x += box[i][2] - box[i][0] + 0.01; tall = Math.max(tall, box[i][3] - box[i][1]); }
  let y = tall + 0.016; for (const i of order.filter((k) => !at[k])) { at[i] = [0.006 - box[i][0], y - box[i][1]]; y += box[i][3] - box[i][1] + 0.008; }
  return { at, box, wide: x, tall: y };
}

export function clothArt(g, kind) {
  const L = layout(g), px = Math.min(MM, (SIZE - 8) / L.wide, (SIZE - 8) / L.tall), c = document.createElement('canvas'); c.width = c.height = SIZE;
  const ctx = c.getContext('2d'); ctx.fillStyle = 'rgb(0,128,128)'; ctx.fillRect(0, 0, SIZE, SIZE);
  const panel = (name) => g.panels.findIndex((p) => p.name === name);
  const edge = (p, e) => Array.from(g.edgeVerts[p + '.' + e] || [], (v) => [g.uv[v * 2], g.uv[v * 2 + 1]]);
  // draw in one panel's own metres, clipped to it
  const on = (name, fn) => { const i = panel(name); if (i < 0) return; const [dx, dy] = L.at[i], b = L.box[i]; ctx.save(); ctx.beginPath(); ctx.rect((b[0] + dx) * px - 3, (b[1] + dy) * px - 3, (b[2] - b[0]) * px + 6, (b[3] - b[1]) * px + 6); ctx.clip(); ctx.translate(dx * px, dy * px); ctx.scale(px, px); ctx.lineJoin = ctx.lineCap = 'round'; fn(b); ctx.restore(); };
  const path = (p, close) => { ctx.beginPath(); p.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); if (close) ctx.closePath(); };
  // a line moved sideways off another (left of its direction when d > 0)
  const beside = (p, d) => p.map((q, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [q[0] - (b[1] - a[1]) / l * d, q[1] + (b[0] - a[0]) / l * d]; });
  // channels are kept apart by blending: 'lighter' adds, so thread only raises red
  const ridge = (p, w, v, close) => { ctx.globalCompositeOperation = 'source-over'; ctx.strokeStyle = `rgba(0,${v},128,.8)`; ctx.lineWidth = w; path(p, close); ctx.stroke(); };
  const stitch = (p, close, w = 0.0011) => { ridge(p, 0.0022, 104, close); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgb(255,46,0)'; ctx.lineWidth = w; ctx.lineCap = 'butt'; ctx.setLineDash([0.0031, 0.0011]); path(p, close); ctx.stroke(); ctx.setLineDash([]); ctx.lineCap = 'round'; ctx.globalCompositeOperation = 'source-over'; };
  const twin = (p, a = 0.0022, b = 0.0085) => { stitch(beside(p, a)); stitch(beside(p, b)); };
  const raise = (p, v = 156) => { ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = `rgba(0,${v},128,1)`; path(p, true); ctx.fill(); ctx.strokeStyle = 'rgba(0,92,118,.9)'; ctx.lineWidth = 0.0014; ctx.stroke(); };
  const wear = (x, y, rx, ry, v, a = 1, turn = 0) => { ctx.save(); ctx.translate(x, y); ctx.rotate(turn); ctx.scale(rx, ry); const q = ctx.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, `rgba(0,0,${v},${a})`); q.addColorStop(1, `rgba(0,0,${v},0)`); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = q; ctx.fillRect(-1, -1, 2, 2); ctx.restore(); ctx.globalCompositeOperation = 'source-over'; };
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const along = (p, m) => { let s = m; for (let i = 1; i < p.length; i++) { const d = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); if (s <= d) return mix(p[i - 1], p[i], s / d); s -= d; } return p.at(-1); };
  const curve = (a, k, b, n = 20) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return mix(mix(a, k, t), mix(k, b, t), t); });

  for (const S of ['L', 'R']) on('front' + S, (b) => {
    const f = 'front' + S, out = edge(f, 'out'), waist = edge(f, 'waist'), rise = edge(f, 'rise'), side = waist[0], mid = waist.at(-1), up = [...out].reverse();
    if (kind === 'denim') {
      const w = b[2] - b[0], cx = (b[0] + b[2]) / 2 + 0.01, H = b[3] - b[1];
      wear(cx, b[3] - H * 0.36, w * 0.34, H * 0.24, 60, 1); wear(cx, b[1] + H * 0.47, w * 0.26, H * 0.13, 44, 1); wear(cx, b[1] + H * 0.16, w * 0.2, H * 0.12, 22, 1);
      for (let i = 0; i < 4; i++) wear(mix(mid, side, 0.52)[0] + i * 0.006, b[3] - 0.135 - i * 0.021, 0.062 - i * 0.005, 0.0052, 26 - i * 4, 1, 0.3 - i * 0.05);
    }
    // the front pocket: a curve from the waist to the side seam, with its bag set a little lower
    const a = along(waist, 0.098), e = along(up, kind === 'denim' ? 0.082 : 0.15);
    if (kind === 'denim') {
      const mouth = curve(a, [a[0] + 0.008, e[1] - 0.004], e); ctx.fillStyle = 'rgba(0,96,112,1)'; path([...mouth, ...up.filter((q) => q[1] > e[1]).reverse(), side], true); ctx.fill();
      ridge(mouth, 0.0024, 178); stitch(beside(mouth, -0.0024)); stitch(beside(mouth, -0.0088));
      if (S === 'R') { const y = side[1] - 0.034; path([[a[0] + 0.02, y], [side[0] + 0.02, y + 0.004]]); const line = [[a[0] + 0.012, y], [side[0] + 0.02, y + 0.004]]; ctx.save(); path([...mouth, ...up.filter((q) => q[1] > e[1]).reverse(), side], true); ctx.clip(); ridge(line, 0.0018, 150); stitch(beside(line, -0.0022)); ctx.restore(); }
      twin(edge(f, 'in').map((q) => q), 0.0022, 0.0085);
      twin(up.slice(0, Math.max(2, up.findIndex((q) => q[1] < side[1] - 0.17))).reverse().map((q) => q), 0.0024, 0.0024);
      twin(rise.map((q) => q), 0.0022, 0.0085);
    } else { // a slanted pocket with a rolled edge
      const m = [a, e]; ctx.fillStyle = 'rgba(0,108,116,1)'; path([a, e, ...up.filter((q) => q[1] > e[1]).reverse(), side], true); ctx.fill(); ridge(m, 0.003, 176); stitch(beside(m, -0.0065), false, 0.0008);
    }
    // the fly
    if (S === 'L' && kind !== 'fleece') { const y0 = mid[1], w = 0.036, low = y0 - 0.135, r = rise.reduce((q, k) => (Math.abs(k[1] - low) < Math.abs(q[1] - low) ? k : q), rise[0]); const j = (d) => [[mid[0] + w - d, y0], [mid[0] + w - 0.002 - d, low + 0.05], ...curve([mid[0] + w - 0.002 - d, low + 0.05], [mid[0] + w - 0.006 - d, low + 0.004 + d], [r[0], low - 0.002 + d], 14)]; stitch(j(0)); stitch(j(0.0064)); }
  });
  for (const S of ['L', 'R']) on('back' + S, (b) => {
    const f = 'back' + S, out = edge(f, 'out'), waist = edge(f, 'waist'), rise = edge(f, 'rise'), side = waist[0], mid = waist.at(-1), up = [...out].reverse(), w = b[2] - b[0], H = b[3] - b[1];
    if (S === 'R' && L.at[panel('backR')] === L.at[panel('backL')]) return;
    const pw = 0.066, cx = mix(side, mid, 0.5)[0] - 0.004, top = side[1] - (kind === 'denim' ? 0.068 : 0.075), tilt = 0.006;
    if (kind === 'denim') {
      wear(cx, side[1] - 0.17, w * 0.36, 0.14, 50, 1); wear(cx, b[1] + H * 0.44, w * 0.24, H * 0.1, 18, 1); wear((b[0] + b[2]) / 2, b[1] + 0.03, w * 0.3, 0.07, 30, 1);
      const yk = [along(up, 0.034), along(rise, 0.07)]; ridge(yk, 0.0026, 172); stitch(beside(yk, 0.0024)); stitch(beside(yk, 0.0088));
      const P = [[cx - pw, top + tilt], [cx + pw, top - tilt], [cx + pw - 0.006, top - 0.13], [cx, top - 0.155], [cx - pw + 0.006, top - 0.128]];
      raise(P); const inset = (d) => { const o = [cx, top - 0.07]; return P.map((q) => { const l = Math.hypot(q[0] - o[0], q[1] - o[1]); return mix(q, o, d / l * 1.3); }); }; stitch(inset(0.0028).slice(1)); stitch([...inset(0.0088)].slice(1)); const I = inset(0.0028); stitch([I[0], I.at(-1)]); stitch([beside([P[0], P[1]], -0.012)[0], beside([P[0], P[1]], -0.012)[1]]);
      twin(rise.map((q) => q), 0.0022, 0.0085);
    } else if (kind === 'twill') { const P = [[cx - pw * 0.95, top + 0.004], [cx + pw * 0.95, top - 0.004]]; ridge(P, 0.012, 150); ridge(P, 0.0016, 60); stitch(beside(P, 0.0072), false, 0.0008); stitch(beside(P, -0.0072), false, 0.0008); }
  });
  // the waistband
  for (const nm of ['bandF', 'bandB']) on(nm, (b) => {
    const h = b[3] - b[1], y0 = b[1], y1 = b[3];
    if (kind === 'denim') {
      stitch([[b[0], y0 + 0.0024], [b[2], y0 + 0.0024]]); stitch([[b[0], y1 - 0.0028], [b[2], y1 - 0.0028]]);
      const loops = nm === 'bandF' ? [-0.105, 0.105] : [-0.13, 0, 0.13]; for (const x of loops) { raise([[x - 0.006, y0 - 0.002], [x + 0.006, y0 - 0.002], [x + 0.006, y1 + 0.002], [x - 0.006, y1 + 0.002]], 200); stitch([[x - 0.0034, y0], [x - 0.0034, y1]], false, 0.0009); stitch([[x + 0.0034, y0], [x + 0.0034, y1]], false, 0.0009); }
      if (nm === 'bandF') { ridge([[0.012, y0], [0.012, y1]], 0.0018, 70); ctx.fillStyle = 'rgba(150,215,150,1)'; ctx.beginPath(); ctx.arc(-0.004, y0 + h * 0.5, 0.0085, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(110,120,90,1)'; ctx.lineWidth = 0.0016; ctx.beginPath(); ctx.arc(-0.004, y0 + h * 0.5, 0.0058, 0, 7); ctx.stroke(); }
    } else if (nm === 'bandF' && kind !== 'lycra') { // eyelets for the drawstring
      for (const x of [-0.022, 0.022]) { ctx.fillStyle = 'rgba(0,30,40,1)'; ctx.beginPath(); ctx.arc(x, y0 + h * 0.5, 0.0032, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(120,210,150,1)'; ctx.lineWidth = 0.0016; ctx.stroke(); }
    }
  });
  return { canvas: c, at: L.at, scale: px / SIZE };
}
