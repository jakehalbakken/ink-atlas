// Session planner: a big piece split into sittings with healing time between them, from Time to
// tattoo's guess (estimate.js). Shop rule of thumb: outline first, shading next, colour last,
// about five hours a sitting at most, two to four weeks between sittings for the skin to settle,
// and about four weeks after the last one to heal. Pure maths.

const DAY = 86400000;

// hours: { lo, hi, sessions } from sessionHours; colour: share of the ink in colour (0..1);
// start: 'YYYY-MM-DD' of the first sitting or ''; gapWeeks: weeks between sittings.
// Returns { sittings: [{ n, lo, hi, what, date }], healed } with dates as 'YYYY-MM-DD' or ''.
export function planSittings(hours, { colour = 0, start = '', gapWeeks = 3 } = {}) {
  const n = Math.max(1, hours.sessions | 0), gap = Math.min(12, Math.max(1, Math.round(gapWeeks) || 3));
  const coloured = colour > 0.2;
  const what = (i) => {
    if (n === 1) return 'The whole piece';
    if (i === 0) return 'Outline';
    if (i === n - 1) return coloured ? 'Colour and finish' : 'Shading and finish';
    if (coloured && n >= 4 && i >= Math.ceil((n - 1) / 2)) return 'Colour';
    return 'Shading';
  };
  const t0 = parse(start);
  const sittings = Array.from({ length: n }, (_, i) => ({ n: i + 1, lo: hours.lo / n, hi: hours.hi / n, what: what(i), date: t0 == null ? '' : iso(t0 + i * gap * 7 * DAY) }));
  const healed = t0 == null ? '' : iso(t0 + ((n - 1) * gap + 4) * 7 * DAY);
  return { sittings, healed, gapWeeks: gap };
}

// Fresh ink stays out of pools, the sea, baths and strong sun for about two weeks.
export const KEEP_DRY_DAYS = 14;
export function clearOn(date) { const t = parse(date); return t == null ? '' : iso(t + KEEP_DRY_DAYS * DAY); }

// A trip or beach day ('YYYY-MM-DD') that lands while a sitting is still fresh. Returns null when
// it is clear, else { n, days } (the sitting it follows and how many days after) with the start
// dates that keep it clear: later (every sitting after the trip) and earlier (the last sitting
// two weeks before it, or '' when that would be before today).
export function tripClash(plan, away, today = '') {
  const a = parse(away); if (a == null || !plan.sittings.length || !plan.sittings[0].date) return null;
  const hit = plan.sittings.find((x) => { const d = parse(x.date); return a >= d && a < d + KEEP_DRY_DAYS * DAY; });
  if (!hit) return null;
  const span = (plan.sittings.length - 1) * plan.gapWeeks * 7 * DAY;
  const earlier = a - KEEP_DRY_DAYS * DAY - span, t0 = parse(today);
  return { n: hit.n, days: Math.round((a - parse(hit.date)) / DAY), later: iso(a + DAY), earlier: t0 != null && earlier < t0 ? '' : iso(earlier) };
}

function parse(s) { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); if (!m) return null; const t = Date.UTC(+m[1], +m[2] - 1, +m[3]); return Number.isFinite(t) && iso(t) === s ? t : null; }
function iso(t) { return new Date(t).toISOString().slice(0, 10); }

// "Sat, Dec 6" from 'YYYY-MM-DD'
export function dayWords(s) { const t = parse(s); return t == null ? '' : new Date(t).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' }); }

// "About 2 to 3 hours" for one sitting, in half hours
export function sittingHours({ lo, hi }) {
  const a = Math.max(0.5, Math.floor(lo * 2) / 2), b = Math.max(a + 0.5, Math.ceil(hi * 2) / 2);
  const f = (x) => (x === 1 ? '1' : String(x));
  return hi <= 1.1 ? 'About an hour' : `About ${f(a)} to ${f(b)} hours`;
}

// An .ics calendar file with one all-day event per sitting, to add to the phone's calendar.
// Each event's UID names the piece by its id when given (else by a hash of its whole name), so two
// pieces whose names start alike, or share no plain letters, never give one event the same UID as
// another, which a calendar takes as the same event and keeps only one of.
export function sittingKey(name, id = '') {
  const own = String(id || '').replace(/[^A-Za-z0-9_-]/g, '');
  if (own) return own;
  let h = 0x811c9dc5; for (const c of String(name)) { h ^= c.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; }
  return 'n' + h.toString(36);
}

// Calendar lines fold at 75 bytes, the rest going on after a space. Counted in UTF-8 bytes and cut
// only between whole characters, so an emoji or an accented letter in a name is never split in two
// (which showed as a broken character) and no line runs past 75 bytes.
export function foldLine(l) {
  const bytes = (c) => { const u = c.codePointAt(0); return u < 0x80 ? 1 : u < 0x800 ? 2 : u < 0x10000 ? 3 : 4; };
  let out = '', n = 0, max = 75;
  for (const c of l) {
    const b = bytes(c);
    if (n + b > max) { out += '\r\n '; n = 1; }
    out += c; n += b;
  }
  return out;
}

export function sittingsCalendar(name, plan, stamp = new Date(), wear = '', id = '') {
  const esc = (x) => String(x).replace(/[\\,;]/g, (c) => '\\' + c).replace(/\n/g, '\\n');
  const ymd = (s) => s.replace(/-/g, ''), next = (s) => iso(parse(s) + DAY).replace(/-/g, '');
  const now = stamp.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, ''), key = sittingKey(name, id);
  const ev = plan.sittings.filter((x) => x.date).map((x) => [
    'BEGIN:VEVENT', `UID:${ymd(x.date)}-${x.n}-${key}@ink-atlas`, `DTSTAMP:${now}`,
    `DTSTART;VALUE=DATE:${ymd(x.date)}`, `DTEND;VALUE=DATE:${next(x.date)}`,
    `SUMMARY:${esc(plan.sittings.length > 1 ? `${name}: sitting ${x.n} of ${plan.sittings.length} (${x.what})` : `${name}: tattoo sitting (the whole piece)`)}`, // one sitting is not sitting 1 of 1 (QA batch 156)
    `DESCRIPTION:${esc(`${sittingHours(x)}. Keep it out of pools, the sea, baths and strong sun until ${dayWords(clearOn(x.date))}.${wear ? ' ' + wear : ''} Planned in Ink It Through.`)}`, 'END:VEVENT'].join('\r\n'));
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Ink Atlas//Sittings//EN', 'CALSCALE:GREGORIAN', ...ev, 'END:VCALENDAR'].join('\r\n').split('\r\n').map(foldLine).join('\r\n') + '\r\n';
}

// How to sleep for the first nights after a sitting, so the fresh ink isn't pressed or rubbed:
// from which way the skin under it faces on the standing body (+z front, +x the body's own left).
// one: the piece is done in one sitting, so it says the sitting, not each sitting.
export function sleepLine(pos, normal, one = false) {
  if (!pos || !normal) return '';
  const [nx, , nz] = normal, side = pos[0] > 0.05 ? 'left' : pos[0] < -0.05 ? 'right' : '', other = side === 'left' ? 'right' : side === 'right' ? 'left' : '';
  const say = (how) => `For the first few nights after ${one ? 'the' : 'each'} sitting, sleep ${how} so the fresh ink isn't pressed.`;
  if (nz > 0.55) return say('on your back');
  if (nz < -0.55) return say(other ? `on your front or your ${other} side` : 'on your front');
  if (Math.abs(nx) > 0.5) return say(`on your ${nx > 0 ? 'right' : 'left'} side`);
  return other ? say(`on your ${other} side`) : '';
}

// "about $300 to $450" for one sitting at an hourly rate, on the same half hours as sittingHours
export function sittingCost({ lo, hi }, rate) {
  if (!(rate > 0)) return '';
  const a = Math.max(0.5, Math.floor(lo * 2) / 2), b = Math.max(a + 0.5, Math.ceil(hi * 2) / 2);
  const money = (n) => '$' + Math.round(n).toLocaleString('en-US');
  return hi <= 1.1 ? `about ${money(rate)}` : `about ${money(a * rate)} to ${money(b * rate)}`;
}

// The whole plan's calendar: every planned piece's dated sittings in date order, and the ones that
// land while another piece is still fresh from an earlier sitting (inside its two dry weeks).
// pieces: [{ name, plan, id? }]. Returns { all: [{ name, n, of, what, date, key }], fresh: [{ ...sitting, during }] }.
// Pieces are told apart by id when given, so two pieces with the same name (two Pasted pictures)
// still warn about each other (QA batch 159).
export function planCalendar(pieces) {
  const all = [];
  pieces.forEach(({ name, plan, id }, i) => { const key = id || `${name}#${i}`; for (const s of plan.sittings) if (s.date) all.push({ name, n: s.n, of: plan.sittings.length, what: s.what, date: s.date, key }); });
  all.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : a.name.localeCompare(b.name) || a.n - b.n));
  const fresh = [];
  for (const x of all) {
    const d = parse(x.date);
    const during = all.filter((y) => y.key !== x.key && parse(y.date) < d && d < parse(y.date) + KEEP_DRY_DAYS * DAY).pop();
    if (during) fresh.push({ ...x, during });
  }
  return { all, fresh };
}

// "Coming up: Sat, Dec 5 Rose, outline. Sat, Dec 12 Moth, outline." (the next few from today) and
// one line per clash: "Moth on Sat, Dec 12 is while Rose is still fresh from Sat, Dec 5."
export function planCalendarText(cal, today = '', max = 4) {
  const t0 = parse(today), next = cal.all.filter((x) => t0 == null || parse(x.date) >= t0);
  if (!next.length) return { next: '', clash: [] };
  const part = (x) => `${dayWords(x.date)} ${x.name}${x.of > 1 ? `, ${x.what.toLowerCase()}` : ''}`;
  const shown = next.slice(0, max), more = next.length - shown.length;
  const text = `Coming up: ${shown.map(part).join('. ')}.${more > 0 ? ` And ${more} more.` : ''}`;
  const clash = cal.fresh.filter((x) => t0 == null || parse(x.date) >= t0).map((x) => `${x.name} on ${dayWords(x.date)} is while ${x.during.name === x.name ? `the other ${x.name}` : x.during.name} is still fresh from ${dayWords(x.during.date)}.`);
  return { next: text, clash };
}

// One calendar file for every piece's sittings: each piece's events from sittingsCalendar.
export function planCalendarFile(pieces, stamp = new Date()) {
  const ev = pieces.map(({ name, plan, wear = '', id = '' }) => { const c = sittingsCalendar(name, plan, stamp, wear, id); const a = c.indexOf('BEGIN:VEVENT'), b = c.lastIndexOf('END:VEVENT'); return a < 0 ? '' : c.slice(a, b + 'END:VEVENT'.length); }).filter(Boolean);
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Ink Atlas//Sittings//EN', 'CALSCALE:GREGORIAN', ...ev, 'END:VCALENDAR'].join('\r\n') + '\r\n';
}
