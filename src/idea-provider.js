// Where Try designs gets new artwork from. The studio only knows this shape, never which model is behind it:
//   quote({ count, prompt, inputs }, signal)  -> { id, totalUSD }   the most this batch can cost, before anything is made
//   generate(quoteId, batch, signal)          -> [{ name, src }]    PNG data URLs; called only after the price was shown and tapped
// batch: { prompt, count, reference?, guide?, mask? } (PNG data URLs, only the ones the person left ticked).
// An error may carry code: 'refused' | 'offline' | 'limit' | 'price', and the studio says it in plain words.
//
// Making new designs is OFF in the live app: ideaProvider() is null, so the Ideas tab only helps write a brief
// to use elsewhere. A key never belongs here, in the page or in the repo: the paid call runs on a server
// (server/ideas, docs/ai-ideas.md).

// Stand-ins, so the whole path can be tried with no key, no network and no cost. Each one is a sample
// design that says it is a stand-in; it does not follow the words typed.
export function practiceProvider({ pick = null, wait = 900 } = {}) {
  let turn = 0;
  return {
    practice: true,
    async quote({ count }) { return { id: 'practice-' + count, totalUSD: 0 }; },
    async generate(id, { count }, signal) {
      await new Promise((r) => setTimeout(r, wait)); signal?.throwIfAborted();
      const items = pick || (await import('./idea-samples.js')).samples, out = [];
      for (let i = 0; i < count; i++) { const it = items[(turn++ * 7 + 2) % items.length]; out.push({ name: 'Stand-in, ' + it.name.toLowerCase(), src: await asPng(it.src) }); }
      return out;
    },
  };
}
async function asPng(src) {
  if (src.startsWith('data:image/png')) return src;
  const im = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('A stand-in could not be opened.')); i.src = src; });
  const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; c.getContext('2d').drawImage(im, 0, 0);
  const url = c.toDataURL('image/png'); c.width = c.height = 0; return url;
}

// The real one, for when the server is there: call(name, body, signal) is a signed-in request to it that
// answers with JSON or throws. Nothing in the app makes one yet.
export function serverProvider(call) {
  const send = async (name, body, signal) => {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) throw Object.assign(new Error('offline'), { code: 'offline' });
    return call(name, body, signal);
  };
  return {
    quote: (q, signal) => send('quote', q, signal),
    generate: async (quoteId, batch, signal) => { const r = await send('generate', { quoteId, ...batch }, signal); return Array.isArray(r) ? r : r?.designs; },
  };
}

// Stand-ins only in a build made to try it (VITE_IDEAS_PRACTICE=1) or on a device that asked for them.
export function ideaProvider() {
  if (import.meta.env?.VITE_IDEAS_PRACTICE === '1') return practiceProvider();
  try { if (localStorage.getItem('ia-ideas-practice') === '1') return practiceProvider(); } catch { /* no storage */ }
  return null;
}
