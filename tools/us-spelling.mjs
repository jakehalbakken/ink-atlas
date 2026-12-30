// The app speaks American English (Jake is in Los Angeles). `node tools/us-spelling.mjs` lists British spellings a
// person can read on screen, and `--fix` changes them. Only words inside strings and page text are touched, never
// names in the code, keys, class names or comments. `--tests` does the checks too, so they look for the same words.
import { parse } from 'acorn'; import { readFileSync, writeFileSync, readdirSync } from 'node:fs'; import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url));
// generated data, and the photo tools and public pages while they are being worked on elsewhere
export const SKIP = new Set(['body.js', 'body-uv.js', 'face-map.js', 'face-depth.js', 'body-match.js', 'body-photo.js', 'photo-ink.js', 'photo-pose.js', 'photo-fit.js', 'on-photo.js',
  // shader code, and the words people may type in a search, which keep both spellings
  'skin.js', 'clothes.js', 'find-tools.js']);
const WORDS = [['recolour', 'recolor'], ['discolour', 'discolor'], ['colour', 'color'], ['centring', 'centering'], ['centred', 'centered'], ['centre', 'center'], ['greyed', 'grayed'], ['greyer', 'grayer'], ['grey', 'gray'],
  ['millimetre', 'millimeter'], ['centimetre', 'centimeter'], ['metre', 'meter'], ['neighbour', 'neighbor'], ['favourite', 'favorite'], ['licence', 'license'], ['cancelled', 'canceled'], ['cancelling', 'canceling'],
  ['labelled', 'labeled'], ['moustache', 'mustache'], ['behaviour', 'behavior'], ['organise', 'organize'], ['recognise', 'recognize'], ['realise', 'realize'], ['mould', 'mold']];
const like = (from, to) => (from[0] === from[0].toUpperCase() ? to[0].toUpperCase() + to.slice(1) : to);
// a word on its own: not part of a class name, a key, a path or a variable
const SPELL = new RegExp(`(?<![\\w.#$/=-])(${WORDS.map((w) => w[0]).join('|')})(s|d|r|ed|ing|ful|less)?(?![\\w$=(-]|\\.[a-z]|:[^ ])`, 'gi');
const MAP = new Map(WORDS);
export const american = (s) => s.replace(SPELL, (m, w, end) => like(m, MAP.get(w.toLowerCase())) + (end || ''))
  .replace(/(?<![\w-])(R|r)ound(?= (?:the|your|an?|it|its|my|each|that|this|their|any|one|every|him|her|them)\b)/g, (m, r) => (r === 'R' ? 'Around' : 'around'))
  .replace(/(?<=\b(?:it|way|right|turned|them|goes|bends?|carries on|part way|all the way) )round\b(?! (?:number|trip|brush))/g, 'around');
// prose has a space or starts with a capital; a lone lower-case word is a key ('colour' as a mode), left alone
const prose = (v) => /[A-Za-z]/.test(v) && (/\s/.test(v) || /^[A-Z]/.test(v)) && !/^\s*[#.@:\[*]?[\w-]+[^{}]*\{[^}]*:[^}]*\}/.test(v) && !/^(uniform|varying|precision|attribute)\b|gl_|vec[234]|\bfloat\b/.test(v);
function each(node, f) { if (!node || typeof node !== 'object') return; if (Array.isArray(node)) { for (const n of node) each(n, f); return; } if (typeof node.type === 'string') f(node); for (const k in node) if (k !== 'type') { const v = node[k]; if (v && typeof v === 'object' && !(v instanceof RegExp)) each(v, f); } }
export function strings(src, { regex = false } = {}) {
  const out = [], tree = parse(src, { ecmaVersion: 'latest', sourceType: 'module', allowHashBang: true, allowAwaitOutsideFunction: true });
  each(tree, (n) => {
    if (n.type === 'Literal' && typeof n.value === 'string' && prose(n.value)) out.push([n.start, n.end]);
    else if (n.type === 'Literal' && n.regex && regex) out.push([n.start, n.end]);
    else if (n.type === 'TemplateElement') out.push([n.start, n.end]);
  });
  return out.sort((a, b) => a[0] - b[0]);
}
// markup inside a template: only its words, never a style sheet or an attribute that is not read out
const inMarkup = (s) => s.replace(/(<style[\s\S]*?<\/style>|<!--[\s\S]*?-->|<script[\s\S]*?<\/script>)|(<[a-z][^<>]*>)|([^<]+)/gi, (m, skip, tag, text) => (skip ? m : tag ? tag.replace(/((?:aria-label|title|placeholder|alt|data-tip|label)=")([^"]*)/g, (x, a, v) => a + american(v)) : american(text)));
export function fixJs(src, opt) {
  let out = '', at = 0;
  for (const [a, b] of strings(src, opt)) { if (a < at) continue; const raw = src.slice(a, b); out += src.slice(at, a) + (/[{][^}]*:[^}]*;?[^}]*[}]/.test(raw) && !/</.test(raw) && raw.length > 200 ? raw : /<[a-z]/i.test(raw) ? inMarkup(raw) : american(raw)); at = b; }
  return out + src.slice(at);
}
export const fixHtml = (src) => inMarkup(src);
export function files(tests) {
  const src = readdirSync(root + 'src').filter((f) => /\.(js|html)$/.test(f) && !SKIP.has(f)).map((f) => root + 'src/' + f);
  return tests ? src.concat(readdirSync(root + 'tools/tests').filter((f) => f.endsWith('.mjs')).map((f) => root + 'tools/tests/' + f)) : src;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const fix = process.argv.includes('--fix'); let n = 0;
  for (const f of files(process.argv.includes('--tests'))) {
    const src = readFileSync(f, 'utf8'), test = f.includes('/tests/'), out = f.endsWith('.html') ? fixHtml(src) : fixJs(src, { regex: test });
    if (out === src) continue;
    const a = src.split('\n'), b = out.split('\n'); a.forEach((l, i) => { if (l !== b[i]) { n++; if (!test) { let k = 0; while (l[k] === b[i][k]) k++; console.log(`${f.slice(root.length)}:${i + 1}: ${b[i].slice(Math.max(0, k - 50), k + 60)}`); } } });
    if (fix) writeFileSync(f, out);
  }
  console.log(`${n} line${n === 1 ? '' : 's'} ${fix ? 'changed' : 'to change'}`);
}
