import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import { resolve, basename } from 'node:path';
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';

// MediaPipe's runtime (automatic cutout) is served from this site, never a CDN.
// It is copied out of node_modules at build time and served from there in dev.
// The models, public/vision/magic_touch.tflite, pose_landmarker_full.task, face_landmarker.task, hair_segmenter.tflite and selfie_multiclass_256x256.tflite (bare skin for On a photo of me), are checked in (Apache-2.0).
const VISION_WASM = resolve(import.meta.dirname, 'node_modules/@mediapipe/tasks-vision/wasm');
function visionRuntime() {
  return {
    name: 'vision-runtime',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const m = /\/vision\/(vision_wasm[a-z_]*\.(?:js|wasm))$/.exec((req.url || '').split('?')[0]);
        if (!m) return next();
        res.setHeader('Content-Type', m[1].endsWith('.wasm') ? 'application/wasm' : 'text/javascript');
        res.end(readFileSync(resolve(VISION_WASM, m[1])));
      });
    },
    generateBundle() {
      for (const f of readdirSync(VISION_WASM)) this.emitFile({ type: 'asset', fileName: 'vision/' + basename(f), source: readFileSync(resolve(VISION_WASM, f)) });
    },
  };
}

const projectRoot = import.meta.dirname;

// Text that follows the device's text size (src/text-size.js): every px font size in the page's styles and
// in the ones the modules write becomes calc(Npx * var(--ts, 1)). With --ts at 1, or in a file that leaves
// the app, it reads as before. Canvas fonts (g.font = ...) are not styles and stay as they are.
export const scaleFonts = (code) => code.replace(/(\bfont(?:-size)?:(?:[\w.]+ )*)(\d+(?:\.\d+)?px)(?![\w.])/g, '$1calc($2*var(--ts,1))');
function textScale() {
  const own = resolve(projectRoot, 'src') + '/', skip = /\/(body|body-uv|text-size)\.js$/;
  return {
    name: 'text-scale', enforce: 'pre',
    transform(code, id) { const f = id.split('?')[0]; if (!f.startsWith(own) || !f.endsWith('.js') || skip.test(f)) return null; const out = scaleFonts(code); return out === code ? null : { code: out, map: null }; },
    transformIndexHtml: { order: 'pre', handler: (html) => html.replace(/<body[\s\S]*$|<style>[\s\S]*?<\/style>/g, (part) => (part.startsWith('<style') ? scaleFonts(part) : part.replace(/style="[^"]*"/g, scaleFonts))) },
  };
}

// The notices the open work in the app asks to travel with it, gathered from the packages themselves at
// build time into licences.html (Privacy and your data > Licences).
function licences() {
  const list = [['three.js', 'three'], ['three-mesh-bvh', 'three-mesh-bvh'], ['mp4-muxer', 'mp4-muxer'], ['Supabase client', '@supabase/supabase-js'], ['Supabase Phoenix client', '@supabase/phoenix'], ['iceberg-js', 'iceberg-js'], ['tslib', 'tslib']];
  const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const text = (pkg) => { const d = resolve(projectRoot, 'node_modules', pkg); const f = readdirSync(d).find((x) => /^licen[cs]e/i.test(x)); if (!f) throw new Error('No licence file in ' + pkg); return readFileSync(resolve(d, f), 'utf8').trim(); };
  return {
    name: 'licences',
    generateBundle() {
      const parts = [
        '<h2>The body</h2><p>The 3D body, its shapes, skeleton and weights are from MakeHuman, released to everyone under CC0 1.0.</p>',
        '<h2>Finding a body, face or cutout in a photo</h2><p>MediaPipe and its models, by Google, under the Apache License 2.0 (apache.org/licenses/LICENSE-2.0). Used unchanged. It also reads compressed 3D scans with Draco, by Google, under the same licence, and meshoptimizer, by Arseny Kapoulkine, under the MIT licence.</p>',
        ...list.map(([n, p]) => `<h2>${n}</h2><pre>${esc(text(p))}</pre>`),
        ...['Bricolage-Grotesque', 'Figtree'].map((f) => `<h2>${f.replace('-', ' ')} (typeface)</h2><pre>${esc(readFileSync(resolve(projectRoot, 'public/fonts/OFL-' + f + '.txt'), 'utf8').trim())}</pre>`),
      ];
      this.emitFile({ type: 'asset', fileName: 'licences.html', source: `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Licences</title><style>:root{color-scheme:light dark}main{max-width:720px;margin:0 auto;padding:24px 20px;font:16px/1.5 system-ui}pre{white-space:pre-wrap;font-size:12px}picture{display:block;max-width:720px;margin:0 auto;padding:24px 20px 0}</style><picture><source srcset="logo-on-dark.svg" media="(prefers-color-scheme:dark)"><img src="logo-on-light.svg" alt="Ink It Through" height="68"></picture><main><h1>Licences</h1><p>Ink It Through is built with this open work. Thank you to everyone who made it.</p>${parts.join('')}</main></html>` });
    },
  };
}

// Offline mode (2026-12-22, Jake: "I need an offline mode"). The photo tools' runtime and models in vision/
// keep the same names from one version to the next, so the cache that keeps them for offline use is named
// after their contents: a new MediaPipe runtime or model gets a fresh cache instead of an old file kept
// forever. The preview copy has its own cache name, since caches are shared by the whole site.
function visionVersion() {
  const h = createHash('sha256');
  const dirs = [resolve(projectRoot, 'public/vision'), VISION_WASM];
  for (const d of dirs) for (const f of readdirSync(d).sort()) { h.update(f); h.update(readFileSync(resolve(d, f))); }
  return h.digest('hex').slice(0, 10);
}

// Source lives in src/ ; static assets (icons, manifest sources) in public/ ;
// the built site goes to dist/ . base is the GitHub Pages project path.
// VITE_PREVIEW=1 builds the preview copy (see src/preview.js and the deploy workflow)
const PREVIEW = process.env.VITE_PREVIEW === '1';
// The paid plan's switch. false: no trace of it is in the live build and everything works for everyone.
// true: src/paywall.js is in, and the server decides who has paid. Turn it on only after
// docs/paywall.md is done, in the same deploy that adds it to New to try. VITE_PAYWALL=1 is for the checks.
const PAYWALL_ON = false;
const PAYWALL = PAYWALL_ON || process.env.VITE_PAYWALL === '1';
const VISION_CACHE = (PREVIEW ? 'ink-atlas-preview-vision-' : 'ink-atlas-vision-') + visionVersion();
// The terms and the privacy policy say what is true of the build they are in: <!--pro-on ... pro-on--> is
// shown only while the paid plan is on, and <!--pro-off-->...<!--/pro-off--> only while it is off. Done
// before the service worker lists the files, so it keeps the finished pages.
export const proPages = (html, on) => (on
  ? html.replace(/<!--pro-off-->[\s\S]*?<!--\/pro-off-->\n?/g, '').replace(/<!--pro-on\n([\s\S]*?)\npro-on-->/g, '$1')
  : html.replace(/<!--pro-on\n[\s\S]*?\npro-on-->\n?/g, '').replace(/<!--\/?pro-off-->/g, ''));
function smallPrint() {
  let out = '';
  return { name: 'small-print', configResolved(c) { out = resolve(c.root, c.build.outDir); }, writeBundle() { for (const f of ['terms.html', 'privacy.html']) { const p = resolve(out, f); if (existsSync(p)) writeFileSync(p, proPages(readFileSync(p, 'utf8'), PAYWALL)); } } };
}
export default defineConfig({
  root: 'src',
  base: '/ink-atlas/',
  // when this copy was built, shown at the foot of New to try so a stale copy is easy to spot
  // BUILD_TIME (the commit's own time, set by the deploy) keeps a rebuild of the same commit byte for byte
  // the same, so publishing a preview never makes the live app think it has an update.
  define: { __BUILD_TIME__: JSON.stringify(process.env.BUILD_TIME || new Date().toISOString()), __VISION_CACHE__: JSON.stringify(VISION_CACHE), __PAYWALL__: JSON.stringify(PAYWALL), __PAYWALL_TRY__: JSON.stringify(PREVIEW) },
  publicDir: resolve(projectRoot, 'public'),
  build: {
    outDir: resolve(projectRoot, 'dist'),
    emptyOutDir: true,
    rollupOptions: {
      output: {
        // Keep three.js and the (large) body data in their own cached chunks
        // instead of inlining everything into one file.
        manualChunks(id) {
          if (id.includes('node_modules/three')) return 'three';
          if (id.includes('/src/body.js') || id.endsWith('body.js')) return 'body';
        },
      },
    },
  },
  plugins: [
    textScale(),
    visionRuntime(),
    licences(),
    smallPrint(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'auto',
      includeAssets: ['icon-blot.svg', 'icon-blot-32.png', 'icon-blot-180.png', 'icon-blot-192.png', 'icon-blot-512.png', 'icon-blot-maskable.png'],
      manifest: {
        name: PREVIEW ? 'Ink It Through Preview' : 'Ink It Through',
        short_name: PREVIEW ? 'Ink Preview' : 'Ink It Through',
        description: 'Plan your next tattoo on a 3D body.',
        theme_color: '#181614',
        background_color: '#181614',
        display: 'standalone',
        orientation: 'any',
        start_url: '.',
        scope: '.',
        icons: [
          { src: 'icon-blot-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-blot-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-blot-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Everything the app needs to open and work with no internet is kept on the device at the first
        // visit: the app, three.js, the body, the fonts, the 3D scan reader and its Draco decoder.
        globPatterns: ['**/*.{js,css,html,svg,png,ico,webmanifest,woff2,wasm}'],
        // The photo tools' runtime and models (about 50 MB) are fetched in the background after the app
        // opens (offline.js) into this cache, which is also where they are read from when a tool loads them.
        globIgnores: ['vision/**', 'link-preview-*.png'],
        runtimeCaching: [{ urlPattern: /\/vision\/[^/?]+\.(?:js|wasm|tflite|task)$/, handler: 'CacheFirst', options: { cacheName: VISION_CACHE } }],
        maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
        // the preview copy at /ink-atlas/preview/ is its own app: the live one must not answer for it
        navigateFallbackDenylist: PREVIEW ? [] : [/\/preview\//],
      },
    }),
  ],
});
