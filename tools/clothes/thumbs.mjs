// The little pictures in the Clothes panel: each garment on its own in each of its colors, taken from
// the app itself. Run after `npm run build`: CHROME=... node tools/clothes/thumbs.mjs [name ...]
import puppeteer from 'puppeteer-core';
import { createServer } from 'node:http'; import { readFile, writeFile } from 'node:fs/promises'; import { extname, join } from 'node:path'; import { fileURLToPath } from 'node:url';
import { WARDROBE } from '../../src/wardrobe.js';
const root = join(fileURLToPath(new URL('.', import.meta.url)), '../..'), dist = join(root, 'dist'), only = process.argv.slice(2);
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.wasm': 'application/wasm' };
const srv = createServer(async (q, r) => { try { let p = decodeURIComponent(q.url.split('?')[0]).replace(/^\/ink-atlas/, ''); if (!p || p === '/') p = '/index.html'; const b = await readFile(join(dist, p)); r.setHeader('Content-Type', MIME[extname(p)] || 'application/octet-stream'); r.end(b); } catch { r.statusCode = 404; r.end(); } });
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const browser = await puppeteer.launch({ executablePath: process.env.CHROME, headless: 'shell', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage(); await page.setViewport({ width: 900, height: 900 }); page.on('pageerror', (e) => console.log('error', e.message));
await page.goto(`http://127.0.0.1:${srv.address().port}/ink-atlas/`, { waitUntil: 'load' }); await page.waitForFunction(() => window.__ink && window.__ink.ready(), { timeout: 60000 });
const AIM = { bra: [1.22, 0.75], tank: [1.2, 1.15], tee: [1.2, 1.35], long: [1.15, 1.7], crew: [1.15, 1.75], swim: [0.9, 0.75], shorts: [0.8, 1.0], leggings: [0.5, 1.75], pants: [0.52, 1.8], joggers: [0.52, 1.75] }, HER = ['bra', 'leggings', 'tank'];
let bytes = 0;
for (const slot of ['top', 'bottom']) for (const [name, look] of Object.entries(WARDROBE[slot])) {
  if (only.length && !only.includes(name)) continue;
  await page.evaluate(async (slot, name, her, arms) => { const I = window.__ink; I.select(null); I.setPose(arms ? 'relaxedSides' : 'neutral'); I.setShape({ figure: her ? 'female' : 'male', muscle: 0.5, weight: 0.5, fit: {} }); for (let i = 0; i < 100 && !I.pose().settled; i++) await new Promise((r) => setTimeout(r, 30)); await I.setClothes({ top: 'none', bottom: 'none', [slot]: name }); I.clothesBounds(); }, slot, name, HER.includes(name), ['tee', 'long', 'crew'].includes(name));
  for (const c of look.colours) {
    const b64 = await page.evaluate(async (slot, id, [y, r]) => {
      const I = window.__ink; I.clothColour(slot, id); I.aim([0, y, 0], r * 1.25, 0.2, 1.5); await new Promise((r) => setTimeout(r, 120)); I.clothesBounds();
      const { scene, renderer, camera, canvas } = I.stage3d(), mesh = I.clothesMeshes().find(Boolean), was = [], bg = scene.background, Color = mesh.material.color.constructor, W = canvas.width, H = canvas.height;
      for (const o of scene.children) { let lit = false; o.traverse((q) => { lit = lit || !!q.isLight; }); if (o !== mesh && !lit && o !== camera) { was.push([o, o.visible]); o.visible = false; } }
      const grab = (hex) => { scene.background = new Color(hex); renderer.render(scene, camera); const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.drawImage(canvas, 0, 0); return g.getImageData(0, 0, W, H); };
      const w = grab(0xffffff), k = grab(0x000000); scene.background = bg; for (const [o, v] of was) o.visible = v;
      let x0 = W, x1 = 0, y0 = H, y1 = 0; for (let i = 0; i < W * H; i++) { const a = 255 - (w.data[i * 4 + 1] - k.data[i * 4 + 1]), o = i * 4; if (a < 3) { k.data[o + 3] = 0; continue; } for (let j = 0; j < 3; j++) k.data[o + j] = Math.min(255, k.data[o + j] * 255 / a); k.data[o + 3] = a; const x = i % W, y = i / W | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').putImageData(k, 0, 0);
      const S = 192, w1 = x1 - x0 + 1, h1 = y1 - y0 + 1, f = Math.min(S * 0.9 / w1, S * 0.9 / h1), out = document.createElement('canvas'); out.width = out.height = S; const g = out.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(c, x0, y0, w1, h1, (S - w1 * f) / 2, (S - h1 * f) / 2, w1 * f, h1 * f);
      return out.toDataURL('image/webp', 0.8).split(',')[1];
    }, slot, c.id, AIM[name]);
    const buf = Buffer.from(b64, 'base64'); bytes += buf.length; await writeFile(join(root, 'src/garments', `${name}-${c.id}.webp`), buf);
  }
  console.log(name);
}
console.log(Math.round(bytes / 1024), 'KB'); await browser.close(); srv.close();
