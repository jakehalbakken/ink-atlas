// Why something failed, in everyday words (QA batch 136). A message the app wrote itself for the
// person (a sentence, or an error marked plain) is kept. What a browser or a library throws, like a
// part of the app that would not load after an update, a dropped connection, a full device or
// code words, is turned into what it means and what to do. Pure: no DOM.
const LOAD = /dynamically imported module|importing a module script failed|error loading dynamically|loading chunk|loading css chunk|module script/i;
const NET = /failed to fetch|networkerror|network error|load failed|network request failed|the internet connection/i;
const FULL = /quota|exceeded the quota|no space|disk full/i;
const MEMORY = /out of memory|allocation failed|invalid array length|invalid typed array length|array buffer allocation|maximum call stack/i;
const BADFILE = /damaged (tile|property list)|not a (property list|keyed archive|psd)\b|cannot be decoded|could not be decoded|unable to decode|not a picture\b|outside the bounds of the DataView|unexpected end of (data|file)/i;
const CODE = /\b(undefined|null|NaN|is not a function|is not defined|is not iterable|cannot read propert|cannot set propert|unexpected token|of undefined|of null|\[object |TypeError|ReferenceError|SyntaxError|RangeError|DOMException|identity)\b|=>|\(\)|[{}<>]|\w+\.\w+\(|https?:\/\//i;

export const WHY = {
  update: 'Ink It Through was updated while it was open. Reload to use this.',
  load: 'Part of the app didn\'t load. Check the internet, or close the app and open it again.',
  net: 'The internet connection dropped. Try again in a moment.',
  full: 'This device is out of storage space. Free some up and try again.',
  memory: 'This device ran out of memory for it. Close other apps and try again.',
  file: 'The file looks damaged or is not the right kind. Save it again and try once more.',
  other: 'Something went wrong. Try again.',
};

export function plainWhy(e, fallback = WHY.other) {
  const name = (e && e.name) || '';
  const msg = String((e && e.message) || (typeof e === 'string' ? e : '') || '').trim();
  if (e && e.plain && msg) return msg;
  if (LOAD.test(msg)) return WHY.load;
  if (name === 'QuotaExceededError' || FULL.test(msg)) return WHY.full;
  if (MEMORY.test(msg)) return WHY.memory;
  if (NET.test(msg) || name === 'NetworkError') return WHY.net;
  if (name === 'EncodingError' || BADFILE.test(msg)) return WHY.file;
  if (!msg || name === 'TypeError' || name === 'ReferenceError' || name === 'SyntaxError' || name === 'RangeError') return fallback;
  if (CODE.test(msg)) return fallback;
  // a few words the app wrote in lower case read as a sentence once capitalised ('there is nothing drawn')
  const said = /^[a-z]+\b/.test(msg) ? msg[0].toUpperCase() + msg.slice(1) : msg;
  if (said.split(/\s+/).length < 3) return fallback;
  return /[.!?]$/.test(said) ? said : said + '.';
}

// A toast line: what could not be done, then why. 'Could not open notes.' + ' ' + why
export function couldNot(what, e, fallback) {
  return 'Could not ' + what.replace(/[.\s]+$/, '') + '. ' + plainWhy(e, fallback);
}

// Opening a backup from the old Ink Atlas (QA batch 140). Its reader checks every part of the file and
// says what failed in code words ('Invalid v47 mark'); turn those into what they mean. A message the
// app wrote for the person, or a device problem plainWhy knows (memory, storage), is left to plainWhy.
export const OLD_BACKUP_BAD = 'Part of the file is damaged or was not saved by the old Ink Atlas.';
export function oldBackupWhy(e) {
  const msg = String((e && e.message) || '').trim();
  if (e && e.plain && msg) return msg;
  const w = plainWhy(e, '');
  if (w && w !== WHY.other && Object.values(WHY).includes(w)) return null;
  if (/^Not a v47 project$/.test(msg)) return 'The file is from a version of the old Ink Atlas that this app cannot read.';
  if (/exceeds 256 MiB/.test(msg)) return 'The backup is over 256 MB, which is too big to open here.';
  const map = /^Cannot safely map v47 tattoo (.+)$/.exec(msg);
  if (map) return map[1] + ' sits where this body is shaped differently, so it could not be placed.';
  if (/^(Missing or invalid tattoo image|Missing v47 image asset|Unsupported v47 image|Invalid v47 image (assets|reference))$/.test(msg)) return 'A tattoo\u2019s picture is missing or is not a PNG, JPEG or WebP.';
  if (/v47|^(Invalid|Duplicate|Missing|Conflicting|Unsupported)\b|references a missing|^Layout duplicates|^Non-planned/.test(msg)) return OLD_BACKUP_BAD;
  return null;
}

// Making the copy for the old Ink Atlas (QA batch 143). Its own checks that a placement, size or saved
// list fits the old file say what failed in code words ('Invalid v47 tattoo transform: a1b2'); the
// person can only act on what to do instead. A message written for the person, or a device problem
// plainWhy knows (memory, storage, a part that did not load), is kept.
export const OLD_COPY_BAD = 'Part of this project doesn\u2019t fit the old app\u2019s file. Save the full backup instead.';
export function oldCopyWhy(e) {
  const msg = String((e && e.message) || '').trim();
  if (e && e.plain && msg) return msg;
  const w = plainWhy(e, '');
  if (w && w !== WHY.other && Object.values(WHY).includes(w)) return w;
  return OLD_COPY_BAD;
}
