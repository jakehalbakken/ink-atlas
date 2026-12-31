// The paid plan's server side: supabase/paywall.sql in a real PostgreSQL and the real function
// against the Stripe stand-in. Who counts as paid, the free limit, what a free or lapsed person can
// always still do, testers, webhooks, cancelling, and that nobody can grant themselves anything.
// Run: PGHOST=/var/run/postgresql PGUSER=postgres node tools/tests/plan-server-unit.mjs
import assert from 'node:assert/strict';
import { startFakePlan } from '../fake-plan.mjs';
import { startFakeStripe } from '../fake-stripe.mjs';
import { PRICES, PRODUCT, SALE_TERMS, readSubscription, bestSubscription, signedByStripe, form } from '../../supabase/functions/plan/index.ts';

const APP = 'http://127.0.0.1/ink-atlas/', S = await startFakePlan({ app: APP, on: false });
const quiet = console.error; const errors = []; console.error = (...a) => errors.push(a.join(' '));
try {
  const post = async (path, body, token, headers = {}) => { const r = await fetch(S.url + path, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}), ...headers }, body: typeof body === 'string' ? body : JSON.stringify(body) }); return { status: r.status, body: await r.json().catch(() => null) }; };
  const join = async (email) => { const r = await post('/auth/v1/signup', { email, password: 'tattoos1' }); return { id: r.body.user.id, token: r.body.access_token, email }; };
  const plan = (who, b) => post('/functions/v1/plan', b.do === 'checkout' ? { agree: SALE_TERMS, ...b } : b, who && who.token);
  const mine = async (who) => (await post('/rest/v1/rpc/my_plan', {}, who && who.token)).body;
  const q = (who, sql, args) => S.as(who ? who.id : null, (c) => c.query(sql, args)).then((r) => r.rows);
  const refused = async (who, sql, args, code, what) => { let e = null; try { await q(who, sql, args); } catch (x) { e = x; } assert.ok(e, what + ' should be refused'); assert.equal(e.code, code, what + ': ' + e.message); };
  const add = (who, name, extra = {}) => q(who, `insert into public.projects (name, state, safety_of) values ($1, '{"tattoos":[]}', $2) returning id`, [name, extra.safety_of || null]).then((r) => r[0].id);
  const NEED = 'PT402';

  /* ---------- switched off: everyone has everything ---------- */
  const A = await join('a@example.com');
  let p = await mine(A); assert.equal(p.full, true); assert.equal(p.why, 'off');
  assert.equal((await mine(null)).full, true, 'signed out too');
  const one = await add(A, 'One'), two = await add(A, 'Two'); const three = await add(A, 'Three');
  await q(A, `insert into public.shares (id, name, state) values ('aaaaaaaaaaaaaaaaaaaaaaaa', 'x', '{}')`);
  await q(A, `insert into public.invites (id, project_id) values ('bbbbbbbbbbbbbbbbbbbbbbbb', $1)`, [one]);

  /* ---------- switched on: A has three projects and is over the free limit ---------- */
  await S.sql('select public.plan_switch(true)');
  p = await mine(A); assert.equal(p.full, false); assert.equal(p.why, null); assert.equal((await mine(null)).full, false);
  assert.equal((await q(A, 'select id from public.projects')).length, 3, 'every project still opens');
  for (const id of [one, two, three]) assert.equal((await q(A, `update public.projects set state = '{"tattoos":[1]}', rev = rev + 1, name = 'Still mine' where id = $1 returning rev`, [id])).length, 1, 'and still saves');
  await refused(A, `insert into public.projects (name, state) values ('Four', '{}')`, [], NEED, 'a fourth project');
  await refused(A, `insert into public.shares (id, name, state) values ('cccccccccccccccccccccccc', 'x', '{}')`, [], NEED, 'a new link');
  await refused(A, `insert into public.invites (id, project_id) values ('dddddddddddddddddddddddd', $1)`, [one], NEED, 'a new invite');
  assert.equal((await q(null, `select * from public.get_share('aaaaaaaaaaaaaaaaaaaaaaaa')`)).length, 1, 'a link that went out keeps working');
  const B = await join('b@example.com');
  assert.equal((await q(B, `select * from public.accept_invite('bbbbbbbbbbbbbbbbbbbbbbbb', 'B')`)).length, 1, 'an invite that went out keeps working, for someone on the free plan');
  assert.equal((await q(B, `update public.projects set state = '{"tattoos":[2]}' where id = $1 returning id`, [one])).length, 1, 'and they can work in it');
  // the free one
  const b1 = await add(B, 'Mine'); await refused(B, `insert into public.projects (name, state) values ('Second', '{}')`, [], NEED, 'a second project');
  // a project changed on two devices is kept twice, up to the allowance, and only for one of their own
  for (let i = 0; i < 5; i++) await add(B, 'Mine (iPad)', { safety_of: b1 });
  await refused(B, `insert into public.projects (name, state, safety_of) values ('x', '{}', $1)`, [b1], NEED, 'a sixth second copy');
  await refused(B, `insert into public.projects (name, state, safety_of) values ('x', '{}', $1)`, [one], NEED, "a second copy of someone else's project");
  const C = await join('c@example.com');
  // removing one makes room, and bringing a removed one back is counted
  const c1 = await add(C, 'c1'); await q(C, `update public.projects set archived = true where id = $1`, [c1]); await add(C, 'c2');
  await refused(C, `update public.projects set archived = false where id = $1`, [c1], NEED, 'an archived project coming back over the limit');
  // two at the same moment: one gets in
  const D = await join('d@example.com');
  const race = await Promise.allSettled(Array.from({ length: 6 }, (_, i) => add(D, 'race ' + i))); assert.equal(race.filter((r) => r.status === 'fulfilled').length, 1, 'only one of six at once');

  /* ---------- nobody can grant themselves anything ---------- */
  for (const who of [A, null]) {
    for (const t of ['plans', 'plan_gifts', 'plan_settings', 'plan_private']) {
      await refused(who, `select * from public.${t}`, [], '42501', 'reading ' + t);
      await refused(who, `delete from public.${t}`, [], '42501', 'emptying ' + t);
    }
    await refused(who, `insert into public.plans (user_id, status, period_end) values ($1, 'active', now() + interval '1 year')`, [A.id], '42501', 'writing a paid row');
    await refused(who, `insert into public.plan_gifts (email) values ('a@example.com')`, [], '42501', 'writing a gift');
    for (const f of [`plan_switch(false)`, `plan_give('a@example.com')`, `plan_give_everyone()`, `plan_take('a@example.com')`, `plan_live(true)`, `plan_pretend('a@example.com')`, `plan_link('${A.id}', 'cus_x')`, `plan_record('x', now(), 's', 'active', 'year', 1, 'usd', now(), null)`, `plan_full('${A.id}')`]) await refused(who, `select public.${f}`, [], '42501', f);
  }
  assert.equal((await mine({ token: 'made.up.token' })).full, false);
  await fetch(S.url + '/auth/v1/user', { method: 'PUT', headers: { Authorization: 'Bearer ' + A.token }, body: JSON.stringify({ data: { full: true, plan: 'paid' } }) });
  assert.equal((await mine(A)).full, false, 'what someone writes about themselves counts for nothing');

  /* ---------- testers ---------- */
  await S.sql(`select public.plan_give(' Friend@Example.com ')`); const F = await join('friend@example.com');
  p = await mine(F); assert.equal(p.full, true); assert.equal(p.why, 'gift'); assert.equal(p.until, null);
  await add(F, 'f1'); await add(F, 'f2');
  // the gift stays with that account: someone else taking the address later gets nothing
  await S.sql(`update auth.users set email = 'friend-new@example.com' where id = $1`, [F.id]);
  const imposter = await join('friend@example.com'); assert.equal((await mine(imposter)).full, false); assert.equal((await mine(F)).full, true);
  await S.sql(`select public.plan_give('c@example.com', now() + interval '1 day')`); p = await mine(C); assert.equal(p.full, true); assert.ok(p.until);
  await S.sql(`update public.plan_gifts set until = now() - interval '1 second' where email = 'c@example.com'`); assert.equal((await mine(C)).full, false, 'a dated gift ends');
  await S.sql(`select public.plan_take('friend-new@example.com')`); assert.equal((await mine(F)).full, false); assert.equal((await q(F, 'select id from public.projects')).length, 2, 'their projects stay');
  const n = (await S.sql('select public.plan_give_everyone() as n'))[0].n; assert.equal(n, 6); assert.equal((await mine(A)).why, 'gift');
  await S.sql('delete from public.plan_gifts');

  /* ---------- paying ---------- */
  assert.equal((await plan(null, { do: 'checkout', every: 'year', back: APP })).status, 401, 'signed out cannot pay');
  assert.equal((await plan(A, { do: 'checkout', every: 'week', back: APP })).status, 400);
  assert.equal((await plan(A, { do: 'checkout', every: 'constructor', back: APP })).status, 400);
  assert.equal((await plan(A, { do: 'checkout', every: 'year', back: 'https://evil.example/ink-atlas/' })).status, 400, 'only ever sent back to the app');
  assert.equal((await plan(A, { do: 'toString' })).status, 400);
  for (const agree of [null, true, '2020-01-01']) { const x = await plan(A, { do: 'checkout', every: 'year', back: APP, agree }); assert.equal(x.status, 400, 'nobody pays without ticking the terms as they are now'); assert.match(x.body.error, /tick the box/); }
  assert.equal(S.stripe.db.customers.size, 0, 'and nothing was started at Stripe');
  let r = await plan(A, { do: 'checkout', every: 'year', back: APP + '?x=1#y' }); assert.equal(r.status, 200, JSON.stringify(r)); assert.ok(r.body.url.startsWith(S.stripe.url + '/pay/'));
  assert.equal(S.stripe.db.products.get('pro_plan').name, PRODUCT);
  assert.deepEqual([...S.stripe.db.prices.values()].map((x) => [x.lookup_key, x.unit_amount, x.recurring.interval]), [['pro_year', PRICES.year.amount, 'year']]);
  assert.equal(S.stripe.db.webhooks.size, 1); assert.equal((await mine(A)).full, false, 'opening the payment page gives nothing');
  const s1 = r.body.url.split('/').pop(); assert.equal(S.stripe.db.sessions.get(s1).success_url, APP + '?plan=done');
  r = await plan(A, { do: 'checkout', every: 'month', back: APP }); const s2 = r.body.url.split('/').pop();
  assert.equal(S.stripe.db.sessions.get(s1).status, 'expired', 'the first payment page stops working'); assert.equal(S.stripe.db.customers.size, 1, 'one customer a person'); assert.equal(S.stripe.db.webhooks.size, 1);
  assert.match(S.stripe.db.sessions.get(s2).words, /Renews at \$9\.99 every month until you cancel\. Cancel any time .* 14 days .*terms\.html#pro/, 'the payment page says it renews, how to stop it and where the terms are');
  const sub = await S.stripe.pay(s2);
  assert.equal(sub.metadata.agreed_to, 'Terms of sale ' + SALE_TERMS); assert.equal(sub.metadata.agreed_price, '$9.99 every month until canceled'); assert.ok(Math.abs(Date.parse(sub.metadata.agreed_at) - Date.now()) < 60000, 'proof of what was agreed, and when');
  assert.ok(S.stripe.sent.length >= 3 && S.stripe.sent.every((x) => x.status === 200), 'webhooks taken: ' + JSON.stringify(S.stripe.sent.map((x) => x.status)));
  p = await mine(A); assert.equal(p.full, true); assert.equal(p.why, 'paid'); assert.equal(p.every, 'month'); assert.equal(p.amount, PRICES.month.amount); assert.equal(p.ends_at, null);
  assert.equal((await mine(B)).full, false, 'and only for the one who paid');
  await add(A, 'Four'); await q(A, `insert into public.shares (id, name, state) values ('eeeeeeeeeeeeeeeeeeeeeeee', 'x', '{}')`);
  r = await plan(A, { do: 'checkout', every: 'year', back: APP }); assert.equal(r.body.already, true, 'never sold a second one'); assert.equal(r.body.url, undefined);

  /* ---------- messages that are not from Stripe ---------- */
  const evt = S.stripe.sent[0];
  assert.equal((await post('/functions/v1/plan', evt.body, null, { 'Stripe-Signature': 't=1,v1=00' })).status, 400);
  assert.equal((await post('/functions/v1/plan', evt.body.replace('evt_', 'evx_'), null, { 'Stripe-Signature': evt.sig })).status, 400, 'a changed message');
  assert.equal((await post('/functions/v1/plan', evt.body, null, { 'Stripe-Signature': evt.sig })).status, 200, 'the same one twice is fine');
  assert.equal(await signedByStripe(evt.body, evt.sig, [...S.stripe.db.webhooks.values()][0].secret, Date.now() + 301000), false, 'an old one is refused');
  // an answer from Stripe older than the one kept is dropped
  const cus = sub.customer; await S.sql(`select public.plan_record($1, now() - interval '1 hour', 'old', 'canceled', 'month', 1, 'usd', now(), now())`, [cus]); assert.equal((await mine(A)).full, true);

  /* ---------- the card page, cancelling, changing their mind ---------- */
  r = await plan(A, { do: 'portal', back: APP }); assert.ok(r.body.url.includes('/card/')); await plan(A, { do: 'portal', back: APP }); assert.equal(S.stripe.db.configs.size, 1);
  assert.equal((await plan(B, { do: 'portal', back: APP })).status, 400, 'nothing to manage for someone who never paid');
  r = await plan(A, { do: 'cancel' }); assert.equal(r.body.plan.full, true, 'kept until the end of what was paid for'); assert.ok(new Date(r.body.plan.ends_at) > new Date()); assert.equal(sub.cancel_at_period_end, true);
  r = await plan(A, { do: 'resume' }); assert.equal(r.body.plan.ends_at, null); assert.equal(sub.cancel_at_period_end, false);
  // cancelled another way (a date on it, as Stripe's own page can do), and back
  sub.cancel_at = sub.items.data[0].current_period_end; r = await plan(A, { do: 'refresh' }); assert.ok(r.body.plan.ends_at); r = await plan(A, { do: 'resume' }); assert.equal(r.body.plan.ends_at, null);

  /* ---------- a card that fails, news that is late, the end ---------- */
  await S.stripe.miss(sub.id); p = await mine(A); assert.equal(p.full, true, 'late: still has it while Stripe tries again'); assert.equal(p.late, true);
  await S.stripe.renew(sub.id); assert.equal((await mine(A)).late, false);
  S.stripe.setMute(true); // the renewal's message never arrives
  await S.sql(`update public.plans set period_end = now() - interval '1 day' where user_id = $1`, [A.id]);
  p = await mine(A); assert.equal(p.full, true, 'a day late is still open'); assert.equal(p.stale, true);
  r = await plan(A, { do: 'refresh' }); assert.equal(r.body.plan.stale, false, 'asking Stripe puts it right');
  await S.sql(`update public.plans set period_end = now() - interval '4 days' where user_id = $1`, [A.id]); assert.equal((await mine(A)).full, false);
  await plan(A, { do: 'refresh' }); assert.equal((await mine(A)).full, true); S.stripe.setMute(false);
  // Stripe not answering changes nothing
  S.stripe.setDown(true); r = await plan(A, { do: 'cancel' }); assert.equal(r.status, 502); assert.ok(!/sk_live|Stripe 5/.test(JSON.stringify(r.body)), 'no insides shown'); assert.equal((await mine(A)).full, true); S.stripe.setDown(false);
  await S.stripe.giveUp(sub.id); p = await mine(A); assert.equal(p.full, false); assert.equal(p.status, 'canceled');
  assert.equal((await q(A, 'select id from public.projects')).length, 4, 'after it ends every project still opens');
  assert.equal((await q(A, `update public.projects set state = '{"tattoos":[9]}' where id = $1 returning id`, [three])).length, 1, 'and still saves');
  await refused(A, `insert into public.projects (name, state) values ('Five', '{}')`, [], NEED, 'a new one after it ended');
  r = await plan(A, { do: 'checkout', every: 'year', back: APP }); assert.ok(r.body.url, 'and they can start again'); const again = await S.stripe.pay(r.body.url.split('/').pop()); assert.equal((await mine(A)).every, 'year');

  /* ---------- deleting an account never leaves a payment running ---------- */
  await assert.rejects(S.sql('delete from auth.users where id = $1', [A.id]), /PLAN_RENEWS/, 'refused while it would renew');
  assert.equal((await S.sql('select 1 from auth.users where id = $1', [A.id])).length, 1);
  r = await plan(A, { do: 'cancel', now: true }); assert.equal(r.body.plan.full, false); assert.equal(again.status, 'canceled');
  await S.sql('delete from auth.users where id = $1', [A.id]); assert.equal((await S.sql('select 1 from public.plans where user_id = $1', [A.id])).length, 0);
  await S.sql('delete from auth.users where id = $1', [C.id]); // someone who never paid just goes

  /* ---------- pretend payments first, then real ones ---------- */
  const P = await join('pretend@example.com'), Q = await join('stranger@example.com');
  await assert.rejects((async () => { await plan(P, { do: 'checkout', every: 'month', back: APP }); const u = (await plan(P, { do: 'checkout', every: 'month', back: APP })).body.url; await S.stripe.pay(u.split('/').pop()); await S.sql('select public.plan_live(false)'); })(), /People are paying/, "it can't go back to pretend while someone is paying");
  await plan(P, { do: 'cancel', now: true }); await S.sql('select public.plan_live(false)'); assert.equal((await S.sql('select 1 from public.plans')).length, 0, 'customers of one kind mean nothing to the other');
  const { createPlan } = await import('../../supabase/functions/plan/index.ts');
  const T = await startFakeStripe({ key: 'sk_test_standin' }), both = { ...S.env, STRIPE_API_BASE: T.url, STRIPE_TEST_KEY: 'sk_test_standin' }; S.functions.plan = createPlan((k) => both[k]);
  r = await plan(P, { do: 'checkout', every: 'month', back: APP }); assert.equal(r.status, 503, 'nobody is named yet'); assert.equal(r.body.error, "Payments aren't open yet.");
  await S.sql(`select public.plan_pretend(' Pretend@example.com, other@example.com ')`);
  assert.equal((await plan(Q, { do: 'checkout', every: 'month', back: APP })).status, 503, 'a stranger never lands on a pretend payment page'); assert.equal(T.db.customers.size, 0);
  r = await plan(P, { do: 'checkout', every: 'month', back: APP }); assert.ok(r.body.url, JSON.stringify(r)); await T.pay(r.body.url.split('/').pop()); assert.equal((await mine(P)).why, 'paid', 'the person named can go all the way');
  S.functions.plan = createPlan((k) => (k === 'STRIPE_TEST_KEY' ? 'sk_live_wrong_place' : both[k])); assert.equal((await plan(Q, { do: 'refresh' })).status, 200); assert.equal((await plan(P, { do: 'refresh' })).body.error, "Payments aren't set up yet.", 'a real key in the pretend place is never used');
  S.functions.plan = createPlan((k) => both[k]); assert.match((await S.sql('select public.plan_live(true) as t'))[0].t, /real from now on/); assert.equal((await mine(P)).full, false, 'pretend payments buy nothing once they are real'); assert.equal((await S.sql('select 1 from public.plans')).length, 0);
  const late = T.sent.length; const old2 = [...T.db.subscriptions.values()][0]; await T.renew(old2.id); assert.ok(T.sent.length > late && T.sent.slice(late).every((x) => x.status === 200), 'a late pretend message is taken'); assert.equal((await S.sql('select 1 from public.plans')).length, 0, 'and changes nothing');
  await T.stop(); S.functions.plan = createPlan((k) => S.env[k]);

  /* ---------- no key yet ---------- */
  S.functions.plan = createPlan((k) => (k === 'STRIPE_SECRET_KEY' ? '' : S.env[k]));
  r = await plan(B, { do: 'checkout', every: 'year', back: APP }); assert.equal(r.status, 503); assert.equal(r.body.error, "Payments aren't set up yet.");
  /* ---------- the newer kind of server key ---------- */
  S.functions.plan = createPlan((k) => (k === 'SUPABASE_SECRET_KEYS' ? JSON.stringify({ default: 'sb_secret_x' }) : S.env[k]));
  r = await plan(B, { do: 'refresh' }); assert.equal(r.status, 502, 'the stand-in only knows the older key, so this shows the newer one is what is sent');

  /* ---------- pure parts ---------- */
  assert.equal(form({ a: { b: 1 }, c: [{ d: 2 }], e: null, f: '' }).toString(), 'a%5Bb%5D=1&c%5B0%5D%5Bd%5D=2&f=');
  const old = readSubscription({ id: 's', status: 'active', current_period_end: 1e9, cancel_at_period_end: true, items: { data: [{ price: { unit_amount: 999, currency: 'usd', recurring: { interval: 'month' } } }] } }); assert.equal(old.ends_at, new Date(1e12).toISOString(), 'the older shape reads too');
  assert.equal(bestSubscription([{ id: 1, status: 'canceled', created: 9 }, { id: 2, status: 'active', created: 1 }, { id: 3, status: 'past_due', created: 5 }]).id, 2); assert.equal(bestSubscription([]), null);
  console.log('plan-server-unit: ok');
} finally { console.error = quiet; if (errors.length) console.log('logged by the function:', [...new Set(errors)].join(' | ').slice(0, 600)); await S.stop(); }
