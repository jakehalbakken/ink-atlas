// The paid plan's rules (src/plan.js) and that its pieces agree: prices and names shown are the ones
// charged, every paid control exists, nothing that opens, saves or brings work back is paid, and
// while the switch is off a build holds no trace of it.
// Run: node tools/tests/plan-unit.mjs   (after npm run build for the last part)
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import * as C from '../../src/plan-config.js';
import { GATES, gateOf, remember, standing, goodUntil, savedUser, money, yearSaves, dayText } from '../../src/plan.js';
import { PRICES, PRODUCT, SALE_TERMS, REFUND_DAYS } from '../../supabase/functions/plan/index.ts';

const root = resolve(import.meta.dirname, '..', '..'), text = (f) => readFileSync(resolve(root, f), 'utf8');
// shown and charged are the same
assert.equal(C.PRICES.month, PRICES.month.amount); assert.equal(C.PRICES.year, PRICES.year.amount); assert.equal(C.PRO, PRODUCT); assert.equal(C.SALE_TERMS, SALE_TERMS); assert.equal(C.REFUND_DAYS, REFUND_DAYS);
assert.equal(+/free_projects integer not null default (\d+)/.exec(text('supabase/paywall.sql'))[1], C.FREE_PROJECTS);
// every paid control is a real one
const src = ['index.html', 'wrap-studio.js', 'account.js'].map((f) => text('src/' + f)).join('\n');
for (const id of Object.values(GATES).flat()) assert.ok(src.includes(`"${id}"`) || src.includes(`'${id}'`), 'no control called ' + id);
assert.equal(new Set(Object.values(GATES).flat()).size, Object.values(GATES).flat().length);
// and none of the ways to one's own work
for (const id of ['cBackup', 'cRestore', 'cRecover', 'cAnswers', 'cPainted', 'cV47', 'cV47Source', 'openProjects', 'openPlanning', 'pm3dBack', 'pmSleeveBack', 'pcPaste', 'pcFile', 'pcSend', 'wsBack', 'add', 'pasteArt', 'poseBtn', 'cView', 'pvSave', 'bRealSize', 'pmHere', 'acctFixGo', 'accountBtn']) assert.equal(gateOf(id), null, id + ' is free');
assert.equal(gateOf('cShop'), 'artist'); assert.equal(gateOf('constructor'), null);

// the terms and the policy: with the switch off they say nothing about Pro, with it on the terms say the real prices, the refund and how to cancel
const pages = text('vite.config.js').match(/export const proPages = ([\s\S]*?\n  : [^\n]*;)/)[1], proPages = (0, eval)(pages.replace(/;$/, ''));
for (const f of ['terms', 'privacy']) {
  const raw = text(`public/${f}.html`), offPage = proPages(raw, false), onPage = proPages(raw, true);
  assert.ok(!/pro-o|Stripe|Through Pro/.test(offPage), f + ' says something about Pro while it is off'); assert.ok(!/pro-o/.test(onPage), f + ' has a mark left in it');
  assert.ok(/Stripe/.test(onPage) && !/class="draft">Draft/.test(onPage), f);
  if (f === 'terms') { for (const w of [money(C.PRICES.month) + ' a month', money(C.PRICES.year) + ' a year', `within ${C.REFUND_DAYS} days`, 'id="pro"', 'then Cancel plan', 'renews by itself']) assert.ok(onPage.includes(w), 'the terms of sale say ' + w); assert.ok(!onPage.includes('is free to use now')); }
}

const DAY = 864e5, t0 = Date.parse('2027-01-10T12:00:00Z'), at = (d) => new Date(t0 + d * DAY).toISOString();
const paid = { full: true, why: 'paid', status: 'active', every: 'year', amount: 5999, currency: 'usd', period_end: at(200), ends_at: null };
assert.deepEqual(standing(null, null), { state: 'free', signedIn: false });
assert.equal(standing('u', null).state, 'ask', 'signed in and never asked');
const p = remember(paid, 'u', t0);
assert.equal(standing('u', p, t0 + 29 * DAY).state, 'full', 'four weeks with no internet'); assert.equal(standing('u', p, t0 + 31 * DAY).state, 'ask', 'then it asks once, and never says free');
assert.equal(standing('v', p, t0).state, 'ask', "someone else's answer is not used"); assert.equal(standing(null, p, t0).state, 'free');
assert.equal(goodUntil(remember({ ...paid, ends_at: at(3) }, 'u', t0)), t0 + 3 * DAY, 'cancelled: until the day it stops'); 
assert.equal(goodUntil(remember({ ...paid, period_end: at(1) }, 'u', t0)), t0 + 30 * DAY, 'a renewal it could not see never locks anyone out');
assert.equal(goodUntil(remember({ full: true, why: 'gift', until: at(5), status: 'canceled', ends_at: at(-9) }, 'u', t0)), t0 + 5 * DAY, 'an old plan that ended says nothing about full access given since');
assert.equal(standing('u', remember({ full: true, why: 'gift' }, 'u', t0), t0 + DAY).state, 'full'); assert.equal(standing('u', remember({ full: false }, 'u', t0), t0).state, 'free');
assert.equal(remember(null, 'u'), null); assert.equal(remember({ full: 'yes' }, 'u').full, false); assert.equal(remember({ full: true, why: 'boss' }, 'u').why, null);
assert.equal(savedUser('{"user":{"id":"abc"}}'), 'abc'); for (const x of [null, '', '{', '{}', '{"user":null}', '{"user":{"id":3}}']) assert.equal(savedUser(x), null);
assert.equal(money(5999), '$59.99'); assert.equal(yearSaves(), 49); assert.equal(yearSaves({ month: 100, year: 1200 }), 0); assert.equal(dayText('2027-01-24T20:00:00Z'), 'January 24, 2027'); assert.equal(dayText(null), '');

// the switch: off means no trace
const off = /const PAYWALL_ON = false;/.test(text('vite.config.js')), dist = resolve(root, process.env.INK_DIST || 'dist');
if (off && existsSync(dist)) {
  const files = readdirSync(dist, { recursive: true }).filter((f) => /\.(js|html|css|webmanifest)$/.test(f) && !/^preview/.test(f));
  for (const f of files) { const s = readFileSync(resolve(dist, f), 'utf8'); for (const w of [C.PRO, 'paywall', 'my_plan', 'PLAN_NEEDED', 'plan-free', 'safety_of', 'ia-plan', 'free plan', 'pro-on', 'terms of sale']) assert.ok(!s.includes(w), `"${w}" is in ${f} with the switch off`); }
  console.log('switched off: no trace in', files.length, 'files');
}
console.log('plan-unit: ok');
