// Optional Node 22+ server module. Keep this out of src/ and the browser bundle.
import { Buffer } from 'node:buffer';

const PNG = 'data:image/png;base64,';
const MAX_BYTES = 6 * 1024 * 1024;
const MODELS = ['gpt-image-2.6-flare', 'gpt-image-2.6-sunburst'];
const ALLOWED = new Set(['prompt', 'guide', 'mask', 'reference', 'count', 'signal']);
const SIZE = '1024x1024';

// Bounded format checks, not a full image decoder. Only pass raster assets from
// the authorized project, decoded and freshly re-encoded before reaching here.
function checkPng(src, role) {
  const error = () => { throw new Error('Invalid PNG for ' + role); };
  if (typeof src !== 'string' || !src.startsWith(PNG) || src.length > PNG.length + MAX_BYTES * 4 / 3) error();
  const encoded = src.slice(PNG.length);
  const b = Buffer.from(encoded, 'base64');
  if (b.length < 57 || b.toString('base64') !== encoded ||
      b.toString('hex', 0, 8) !== '89504e470d0a1a0a' || b.readUInt32BE(8) !== 13 ||
      b.toString('ascii', 12, 16) !== 'IHDR' || b.toString('hex', b.length - 12) !== '0000000049454e44ae426082') error();
  const w = b.readUInt32BE(16), h = b.readUInt32BE(20);
  if (!w || !h || w > 2048 || h > 2048 || b.indexOf('IDAT', 33) < 0) error();
  if ((role === 'guide' || role === 'mask') && w !== h) error();
  if (role === 'mask' && ![4, 6].includes(b[25])) error();
  if (role === 'result' && (w !== 1024 || h !== 1024)) error();
  return {role, width: w, height: h, bytes: b.length};
}

async function readResult(res, count) {
  const limit = count * MAX_BYTES * 4 / 3 + 65536;
  if (!res.ok || !res.body || !res.headers.get('content-type')?.startsWith('application/json') ||
      Number(res.headers.get('content-length')) > limit) {
    await res.body?.cancel().catch(() => {});
    throw new Error('Image request failed (HTTP ' + res.status + '). Check usage before retrying.');
  }
  const parts = [];
  let size = 0;
  for await (const part of res.body) {
    size += part.length;
    if (size > limit) throw new Error('Image response too large.');
    parts.push(part);
  }
  let data;
  try { data = JSON.parse(Buffer.concat(parts).toString('utf8')).data; }
  catch { throw new Error('Invalid image response.'); }
  if (!Array.isArray(data) || data.length !== count) throw new Error('Incomplete image batch.');
  return data.map((item, i) => {
    if (typeof item?.b64_json !== 'string') throw new Error('Missing PNG in batch.');
    const src = PNG + item.b64_json;
    checkPng(src, 'result');
    return {name: 'Idea ' + (i + 1), src};
  });
}

/**
 * Construct per authenticated request. The server supplies authorize, bound
 * to a confirmed quote and these specific inputs. No default authorization.
 * Returning true means the server has already reserved this batch's budget.
 */
export function createGenerator({apiKey, model, authorize, quality = 'low', fetchImpl = globalThis.fetch} = {}) {
  if (typeof apiKey !== 'string' || !apiKey.trim() || /\s/.test(apiKey) ||
      !MODELS.includes(model) || !['low', 'medium', 'high'].includes(quality) ||
      typeof authorize !== 'function' || typeof fetchImpl !== 'function')
    throw new Error('Missing or invalid server-side image configuration.');

  return async function generate(input) {
    if (!input || Object.keys(input).some(k => !ALLOWED.has(k))) throw new Error('Unexpected request fields.');
    const {prompt, guide, mask, reference, count = 1, signal} = input;
    if (!Number.isInteger(count) || count < 1 || count > 4) throw new Error('Choose 1 to 4 designs.');
    if (typeof prompt !== 'string' || !prompt.trim() || prompt.length > 3000)
      throw new Error('Provide a description of up to 3000 characters.');
    const abort = signal ? AbortSignal.any([signal, AbortSignal.timeout(150000)]) : AbortSignal.timeout(150000);
    abort.throwIfAborted();

    const images = [], metadata = [], roles = [];
    const add = (role, src, purpose) => {
      if (src == null) return;
      metadata.push(checkPng(src, role));
      images.push({image_url: src});
      roles.push('Image ' + images.length + ' is ' + purpose + '.');
    };
    add('guide', guide, 'a flat context guide. Match the line weight, shading and style of the tattoos around the space, and use them for scale and flow. Exclude all existing ink from the result');
    add('mask', mask, 'a silhouette of available space. Opaque pixels are usable. Shape the design to fit those proportions without drawing the silhouette');
    add('reference', reference, 'the previous design to refine. Retain its recognizable features except where the brief requests changes');
    if (guide != null && mask != null && metadata[0].width !== metadata[1].width)
      throw new Error('Guide and mask must align.');

    const brief = [
      'Draw one isolated, original tattoo concept. Each output must be a single distinct interpretation.',
      ...roles,
      'Design brief: ' + prompt.trim(),
      'Return only new ink on pure, uniform white. Keep the design upright, centered and complete, with open negative space, intentional line weights and a slim white margin. Preserve the requested framing and color accents. Exclude skin, body photos, guides, surrounding tattoos, shadows, watermarks, captions, frames and contact sheets.'
    ].join('\n');
    const body = {model, prompt: brief, n: count, size: SIZE, quality, output_format: 'png', background: 'opaque'};
    // The silhouette is a visual reference only. Pixel protection is performed
    // by the local renderer, using the original mask after fitting the design.
    if (images.length) body.images = images;
    const endpoint = images.length ? 'edits' : 'generations';
    if (await authorize({model, count, quality, size: SIZE, inputImages: metadata,
      promptCharacters: brief.length, signal: abort}) !== true) throw new Error('Generation not approved.');
    abort.throwIfAborted();
    const res = await fetchImpl('https://api.openai.com/v1/images/' + endpoint, {
      method: 'POST', redirect: 'error', signal: abort,
      headers: {'Content-Type': 'application/json', Authorization: 'Bearer ' + apiKey},
      body: JSON.stringify(body)
    });
    return readResult(res, count);
  };
}
