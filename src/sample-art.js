// Starter artwork, drawn in code so a fresh project is never empty. Returns PNG data URLs.

export function sampleSun(tight) {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
  g.translate(256, 256); g.strokeStyle = '#141416'; g.fillStyle = '#141416'; g.lineCap = 'round';
  g.lineWidth = 9; g.beginPath(); g.arc(0, 0, 78, 0, 7); g.stroke();
  g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 52, 0, 7); g.stroke();
  for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2, long = i % 2 === 0; g.lineWidth = long ? 8 : 4; g.beginPath(); g.moveTo(Math.cos(a) * 104, Math.sin(a) * 104); g.lineTo(Math.cos(a) * (long ? 216 : 160), Math.sin(a) * (long ? 216 : 160)); g.stroke(); if (!long) { g.beginPath(); g.arc(Math.cos(a) * 186, Math.sin(a) * 186, 7, 0, 7); g.fill(); } }
  g.beginPath(); g.arc(0, 0, 14, 0, 7); g.fill();
  return out(c, tight);
}

export function sampleSprig(tight) {
  const c = document.createElement('canvas'); c.width = 300; c.height = 720; const g = c.getContext('2d');
  g.strokeStyle = '#141416'; g.fillStyle = '#141416'; g.lineCap = 'round'; g.lineWidth = 7;
  g.beginPath(); g.moveTo(150, 700); g.bezierCurveTo(120, 500, 185, 300, 150, 30); g.stroke();
  for (let i = 0; i < 9; i++) {
    const y = 640 - i * 68, x = 150 + Math.sin(i * 0.8) * 12, s = 1 - i * 0.07;
    for (const dir of [-1, 1]) { g.save(); g.translate(x, y); g.rotate(dir * (-0.95)); g.scale(s, s); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(dir * 34, -34, dir * 30, -96, 0, -128); g.bezierCurveTo(dir * -18, -92, dir * -16, -36, 0, 0); g.lineWidth = 5; g.stroke(); g.globalAlpha = 0.16; g.fill(); g.restore(); }
  }
  return out(c, tight);
}

// A crescent moon with a few stars and dots.
export function sampleMoon(tight) {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
  g.strokeStyle = g.fillStyle = '#141416'; g.lineCap = g.lineJoin = 'round'; g.translate(236, 256);
  g.lineWidth = 9; g.beginPath(); g.arc(0, 0, 176, 0.62, Math.PI * 2 - 0.62); g.arc(78, 0, 122, Math.PI * 2 - 1.0, 1.0, true); g.closePath(); g.stroke();
  // dots that shade the back of the moon
  for (let r = 0; r < 5; r++) for (let i = 0; i < 22 - r * 2; i++) { const a = 1.5 + (i / (21 - r * 2)) * (Math.PI * 2 - 3), q = 160 - r * 13; g.beginPath(); g.arc(Math.cos(a) * q, Math.sin(a) * q, 3.4 - r * 0.5, 0, 7); g.fill(); }
  const star = (x, y, s) => { g.beginPath(); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4 - Math.PI / 2, q = i % 2 ? s * 0.26 : s; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fill(); };
  star(106, -18, 44); star(168, 62, 24); star(176, -88, 20);
  return out(c, tight);
}

// Three lines of rolling water, long side across.
export function sampleWave(tight) {
  const c = document.createElement('canvas'); c.width = 720; c.height = 330; const g = c.getContext('2d');
  g.strokeStyle = g.fillStyle = '#141416'; g.lineCap = g.lineJoin = 'round';
  for (const [y, w, k] of [[118, 10, 1], [186, 7, 0.8], [244, 5, 0.6]]) {
    g.lineWidth = w; g.beginPath(); g.moveTo(30, y + 34 * k);
    for (let i = 0; i < 3; i++) { const x = 30 + i * 220; g.bezierCurveTo(x + 60, y + 34 * k, x + 70, y - 62 * k, x + 140, y - 62 * k); g.bezierCurveTo(x + 196, y - 62 * k, x + 196, y + 4 * k, x + 150, y + 2 * k); g.bezierCurveTo(x + 128, y, x + 128, y - 26 * k, x + 148, y - 26 * k); g.moveTo(x + 150, y + 2 * k); g.bezierCurveTo(x + 176, y + 34 * k, x + 200, y + 34 * k, x + 220, y + 34 * k); }
    g.stroke();
  }
  for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(70 + i * 72, 292 + (i % 2) * 10, 4, 0, 7); g.fill(); }
  return out(c, tight);
}

// tight: cut to the ink with a little room round it, for the guided start, so its size reads true
function out(c, tight) {
  if (!tight) return c.toDataURL('image/png');
  const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let x0 = c.width, y0 = c.height, x1 = 0, y1 = 0;
  for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 7) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  const n = document.createElement('canvas'); n.width = x1 - x0 + 9; n.height = y1 - y0 + 9; n.getContext('2d').drawImage(c, 4 - x0, 4 - y0);
  return n.toDataURL('image/png');
}
