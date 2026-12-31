// Delete my account with the paid plan switched on (needs dist-paywall and PostgreSQL, like t380): the
// plan is stopped at Stripe before anything goes, so nobody is charged for an account that is gone.
// With Stripe not answering nothing is deleted, and trying again finishes it. Someone who never paid
// can delete theirs without Stripe being asked.
import { startFakePlan } from '../fake-plan.mjs';
export default async function (p) {
  const S = await startFakePlan({ port: 54329, app: p.url().split('?')[0] }); let fails = 0;
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n)), db = (q, a) => S.sql(q, a);
  const check = (n, ok, d = '') => { if (!ok) fails++; console.log(ok ? 'PASS' : 'FAIL', n, ok ? '' : d); };
  const until = async (fn, what, arg = null, ms = 30000) => { try { await p.waitForFunction(fn, { timeout: ms, polling: 80 }, arg); return true; } catch (e) { console.log('timed out:', what, await p.evaluate(() => document.body.innerText.slice(0, 300)).catch(() => '')); return false; } };
  const ready = () => until(() => window.__ink && window.__ink.ready() && window.__ink.paywall && window.__ink.account(), 'ready', null, 40000);
  const tap = (id) => p.evaluate((x) => document.getElementById(x).click(), id);
  const btn = (t) => p.evaluate((x) => { const b = [...document.querySelectorAll('#account button')].find((q) => q.textContent.trim() === x && !q.disabled && q.offsetParent); if (b) b.click(); return !!b; }, t);
  const join = async (email) => {
    await tap('accountBtn'); await until(() => document.querySelector('#account input[type=email]'), 'form'); await wait(300); await btn('Create an account'); await wait(200);
    await p.type('#account input[type=email]', email); await p.type('#account input[type=password]', 'tattoos1'); await btn('Create account');
    await until(() => window.__ink.account().view === 'move', 'asked'); await btn('Add to my account'); await until(() => window.__ink.account().bind && window.__ink.account().text === 'Saved to your account', 'saved');
  };
  const remove = async () => {
    await p.evaluate(() => window.__ink.accountApi().showDelete()); await until(() => document.querySelector('#acctDeleteWord'), 'delete form');
    const says = await p.$eval('#account', (e) => e.textContent); await p.type('#acctDeleteWord', 'DELETE'); await tap('acctDeleteGo'); return says;
  };
  const people = async () => (await db('select count(*)::int as n from auth.users'))[0].n, projects = async () => (await db('select count(*)::int as n from public.projects'))[0].n;
  try {
    await ready(); await p.evaluate(() => { window.__ink.state().tattoos[0].name = 'Kept here'; window.__ink.commitTest(); }); await wait(500);
    await join('pat@example.com'); await p.evaluate(() => document.querySelector('#account .acct-close').click());
    await tap('cUsdz'); await until(() => document.querySelector('#planAgree'), 'offer'); await tap('planAgree'); await tap('planBuy'); await until(() => !!document.querySelector('#pay'), 'payment page'); await tap('pay');
    await ready(); check('paid', await until(() => window.__ink.paywall().state === 'full', 'full')); await until(() => document.querySelector('#planDone'), 'welcome'); await tap('planDone');
    const live = () => [...S.stripe.db.subscriptions.values()].filter((s) => s.status === 'active').length; check('one plan is running', live() === 1);
    S.stripe.setDown(true); const says = await remove(); check('it says the plan goes too', /Your paid plan if you have one/.test(says));
    check('with Stripe not answering it says so', await until(() => /try again/i.test((document.querySelector('#account .acct-msg') || {}).textContent || ''), 'told'));
    check('and nothing was deleted', (await people()) === 1 && (await projects()) === 1 && [...S.files.keys()].length > 0);
    S.stripe.setDown(false); await remove(); check('trying again deletes it', await until(() => !window.__ink.account().signedIn && /Your account is deleted/.test(document.querySelector('#toast').textContent), 'deleted'));
    check('the plan is stopped at Stripe', live() === 0); check('and everything in the account is gone', (await people()) === 0 && (await projects()) === 0 && (await db('select count(*)::int as n from public.plans'))[0].n === 0);
    check('the device keeps its work', await p.evaluate(() => window.__ink.state().tattoos[0].name) === 'Kept here'); await wait(600); check('back on the free plan', await p.evaluate(() => window.__ink.paywall().state) === 'free', await p.evaluate(() => window.__ink.paywall().state));
    const before = S.stripe.log.length; await join('sam@example.com'); await remove(); check('someone who never paid can delete theirs', await until(() => !window.__ink.account().signedIn, 'gone') && (await people()) === 0); check('without Stripe being asked', S.stripe.log.length === before);
  } finally { await S.stop(); }
  if (fails) throw new Error(fails + ' check(s) failed');
}
