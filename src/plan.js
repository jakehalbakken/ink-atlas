// The paid plan's rules, with no screen and no network (tools/tests/plan-unit.mjs). The server says
// whether an account has full access (my_plan() in supabase/paywall.sql); this only remembers its
// last answer for when there is no internet, and says which controls belong to the paid plan.
import { PRICES, OFFLINE_DAYS } from './plan-config.js';

const DAY = 864e5;

// Controls by id. Everything not named here is free: placing, editing, poses, pictures, drawing on
// the skin, and always, whatever someone's plan: opening, saving, backing up, Find my saves,
// bringing drawings back from Procreate, and reading answers an artist sent.
export const GATES = {
  procreate: ['bProcreate', 'pmSpot', 'paintGo', 'pmSleeveSend', 'pm3dSend', 'pm3dLayers', 'cSketch', 'cBlank', 'cPsd', 'cUsdz', 'cUsdzLayers', 'cSwatches', 'cObjBaked', 'cGlb', 'cObj', 'wsMakePkg', 'wsSendPkg', 'wqMake', 'wqSend'],
  stencil: ['bStencil', 'spStencil', 'cStencilSheet', 'stSheet', 'wsMakePrint', 'wsSendPrint'],
  artist: ['cLink', 'cApprove', 'cMessage', 'cShop', 'cPacket', 'cSheet', 'cLabels', 'cPrint', 'acctInvite', 'acctInviteEdit', 'acctInviteComment'],
  projects: ['acctNew', 'acctCopy'],
};
const BY_ID = new Map(Object.entries(GATES).flatMap(([why, ids]) => ids.map((id) => [id, why])));
export const gateOf = (id) => BY_ID.get(id) || null;

const time = (v) => { const t = v ? Date.parse(v) : NaN; return Number.isFinite(t) ? t : null; };

// The server's answer, kept with whose it is and when it came.
export function remember(answer, uid, now = Date.now()) {
  if (!answer || typeof answer !== 'object' || !uid) return null;
  const p = { uid, at: now, full: answer.full === true, why: ['off', 'gift', 'paid'].includes(answer.why) ? answer.why : null, late: !!answer.late, stale: !!answer.stale };
  for (const k of ['until', 'period_end', 'ends_at']) if (time(answer[k])) p[k] = answer[k];
  if (typeof answer.status === 'string') p.status = answer.status;
  if (answer.every === 'month' || answer.every === 'year') p.every = answer.every;
  if (Number.isInteger(answer.amount)) p.amount = answer.amount;
  if (typeof answer.currency === 'string') p.currency = answer.currency;
  return p;
}
// How long the last answer is good for without asking again: a month, or the day it was due to stop.
export function goodUntil(p) {
  const month = p.at + OFFLINE_DAYS * DAY, stop = time(p.why === 'paid' ? p.ends_at : p.why === 'gift' ? p.until : null);
  return stop == null ? month : Math.min(month, stop);
}
// kept: what remember() gave, or null. state: 'full' | 'free' | 'ask' (signed in, and the account has
// to be asked: never asked yet, or too long ago).
export function standing(uid, kept, now = Date.now()) {
  if (!uid) return { state: 'free', signedIn: false };
  if (!kept || kept.uid !== uid) return { state: 'ask', signedIn: true };
  if (!kept.full) return { state: 'free', signedIn: true };
  return { state: now < goodUntil(kept) ? 'full' : 'ask', signedIn: true };
}
// Whose session this device holds, for when the account itself can't be reached.
export function savedUser(json) { try { const u = JSON.parse(json).user; return (u && typeof u.id === 'string' && u.id) || null; } catch (e) { return null; } }

export const money = (cents, currency = 'usd') => new Intl.NumberFormat('en-US', { style: 'currency', currency: currency.toUpperCase() }).format(cents / 100);
// what a year saves against twelve months, rounded down so it is never overstated
export const yearSaves = (p = PRICES) => Math.max(0, Math.floor((1 - p.year / (p.month * 12)) * 100));
export const dayText = (v) => { const t = time(v); return t == null ? '' : new Date(t).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }); };
