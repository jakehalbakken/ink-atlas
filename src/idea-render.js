// All coordinates are in the upright square guide. Only the artwork enters the
// returned PNG. The backdrop, composited skin and neighboring tattoos never do.
function surface(width, height, out = null) {
  const c = out || document.createElement('canvas');
  if (c.width !== width) c.width = width;
  if (c.height !== height) c.height = height;
  return c;
}
const read = c => c.getContext('2d', { willReadFrequently: true });
const data = c => read(c).getImageData(0, 0, c.width, c.height);
function bounds(p, w, h) {
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0, i = 3; y < h; ++y) {
    for (let x = 0; x < w; ++x, i += 4) {
      if (p[i] < 8) continue; // Same visible-alpha floor as inkBox().
      x0 = Math.min(x0, x); x1 = Math.max(x1, x);
      y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
  }
  return x1 < 0 ? null : { x: x0, y: y0, w: x1 + 1 - x0, h: y1 + 1 - y0 };
}

export function prepareInk(source, { paper = true, max = 1536 } = {}) {
  const w = source.naturalWidth ?? source.width, h = source.naturalHeight ?? source.height;
  if (![w, h, max].every(n => Number.isFinite(n) && n >= 1)) throw Error('Choose a readable drawing.');
  const scale = Math.min(1, max / Math.max(w, h));
  const c = surface(Math.max(1, Math.round(w * scale)), Math.max(1, Math.round(h * scale)));
  const g = read(c);
  g.imageSmoothingEnabled = scale < 1;
  if (scale < 1) g.imageSmoothingQuality = 'high';
  g.drawImage(source, 0, 0, c.width, c.height);
  const image = data(c), p = image.data;
  if (paper) {
    // Remove the white contribution, not just pure white pixels. A gray line
    // becomes translucent black; a pale red edge becomes translucent red.
    // Preserve source alpha. Drawing back onto white recovers the input.
    for (let i = 0; i < p.length; i += 4) {
      const white = Math.min(p[i], p[i + 1], p[i + 2]), coverage = 255 - white;
      if (coverage < 7) { p[i + 3] = 0; continue; }
      for (let j = i; j < i + 3; ++j) p[j] = (p[j] - white) * 255 / coverage;
      p[i + 3] = p[i + 3] * coverage / 255;
    }
  }
  const box = bounds(p, c.width, c.height);
  if (!box) throw Error('No visible ink. Choose a drawing with more contrast.');
  const out = surface(box.w, box.h);
  read(out).putImageData(image, -box.x, -box.y);
  c.width = c.height = 0;
  return out;
}

export function maskBounds(mask) {
  if (!mask?.width || mask.width !== mask.height) throw Error('Choose a square area mask.');
  const n = mask.width, b = bounds(data(mask).data, n, n);
  if (!b) throw Error('Paint a little more skin to try a design.');
  return { x: b.x / n, y: b.y / n, w: b.w / n, h: b.h / n };
}

function alpha(c) {
  const p = data(c).data;
  let total = 0, visible = false;
  for (let i = 3; i < p.length; i += 4) {
    total += p[i];
    if (p[i] >= 8) visible = true;
  }
  return visible ? total : 0;
}

// fit.x/y are the center, fit.width a fraction of the guide, angle clockwise
// radians. Pass a dedicated scratch canvas as "into" when dragging. A fully
// missed area returns clipped === 1; disable committing until ink is visible.
export function renderInk(art, mask, fit, size = 1024, into = null) {
  const { x, y, width, angle = 0 } = fit;
  if (!Number.isInteger(size) || size < 1 || size > 4096 || ![x, y, width, angle].every(Number.isFinite)
      || width <= 0 || !art.width || !art.height || (into && (into === mask || into === art))) {
    throw Error('Invalid ink placement.');
  }
  const canvas = surface(size, size, into), g = read(canvas);
  const w = width * size, h = w * art.height / art.width;
  g.save();
  try {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    g.clearRect(0, 0, size, size);
    g.translate(x * size, y * size); g.rotate(angle);
    g.drawImage(art, -w / 2, -h / 2, w, h);
    const before = alpha(canvas);
    if (before === 0) return { canvas, clipped: 1 };
    let total = before;
    // Account for ink that left the square before the mask was applied. The
    // estimate uses area scaling because raster sampling can lose a few pixels.
    const a = Math.abs(Math.cos(angle)), b = Math.abs(Math.sin(angle));
    if (Math.min(x, 1 - x) * size < (a * w + b * h) / 2 ||
        Math.min(y, 1 - y) * size < (b * w + a * h) / 2) {
      total = Math.max(before, alpha(art) * (w / art.width) ** 2);
    }
    if (mask) {
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalCompositeOperation = 'destination-in';
      g.drawImage(mask, 0, 0, size, size);
    }
    return { canvas, clipped: 1 - (mask ? alpha(canvas) : before) / total };
  } finally { g.restore(); }
}
