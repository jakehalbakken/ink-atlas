// The last look at the copy for inkitthrough.com before it is published: it must be whole, made for
// the root of a domain, and inside Cloudflare's limits.
// Usage: node tools/check-domain-build.mjs [folder]
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

const dir = resolve(process.argv[2] || 'dist-domain/site'), bad = [];
const files = readdirSync(dir, { recursive: true }).map((f) => join(dir, f)).filter((f) => statSync(f).isFile());
const names = new Set(files.map((f) => relative(dir, f).split('\\').join('/')));
const text = (n) => readFileSync(join(dir, n), 'utf8');

for (const n of ['index.html', 'sw.js', 'registerSW.js', 'manifest.webmanifest', '_headers', '404.html', 'pwa-192.png', 'pwa-512.png', 'apple-touch-icon.png', 'vision/magic_touch.tflite', 'vision/vision_wasm_internal.wasm']) if (!names.has(n)) bad.push('missing: ' + n);
if (!bad.length) {
  // everything the page and its service worker ask for has to be in the folder
  const html = text('index.html');
  for (const [, u] of html.matchAll(/(?:href|src)="(\/[^"#?]+)"|url\((\/[^)]+)\)/g)) if (u && !names.has(u.slice(1))) bad.push('index.html asks for ' + u);
  for (const [, u] of text('sw.js').matchAll(/url:"([^"]+)"/g)) if (!names.has(u)) bad.push('sw.js keeps ' + u + ', which is not here');
  if (!/register\('\/sw\.js', \{ scope: '\/' \}\)/.test(text('registerSW.js'))) bad.push('the service worker is not set up for the root of the domain');
}
for (const n of names) if (/\.(html|js|css|webmanifest)$/.test(n) && !n.startsWith('vision/') && text(n).includes('/ink-atlas/')) bad.push(n + ' still points at /ink-atlas/');
for (const f of files) if (statSync(f).size > 25 * 1024 * 1024) bad.push(relative(dir, f) + ' is over the 25 MB a file Cloudflare takes');
if (files.length > 20000) bad.push('more than 20,000 files');
if (bad.length) { console.error('NOT READY\n' + bad.join('\n')); process.exit(1); }
console.log(`PASS ${files.length} files, made for the root of a domain`);
