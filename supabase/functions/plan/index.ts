// The paid plan's server side: a Supabase Edge Function named "plan", all in this one file so it can
// be pasted into the Supabase dashboard. It is the only thing that talks to Stripe, and the only
// thing that writes who has paid (supabase/paywall.sql). The app never says "I paid": it can only
// ask this function to look, and this function asks Stripe.
//
// It needs two secrets, typed into the Supabase dashboard by the owner in one sitting and never seen by
// anyone else: STRIPE_TEST_KEY (sk_test_..., pretend payments) and STRIPE_SECRET_KEY (sk_live_..., or a
// restricted rk_live_... one). Which is used is the database's word: pretend ones until
// plan_live(true) is run (supabase/paywall.sql), and then only the live one. While payments are pretend
// only the emails in plan_pretend() can open the payment page, so a stranger never lands on one.
// "Verify JWT" is switched off (Stripe's own messages carry no sign-in; people's requests are checked
// here). It sets up the rest in Stripe by itself the first time it is used: the product, the two
// prices, the page to change a card, and the webhook.
//
// Signed in, POST { do }:
//   checkout { every: 'month' | 'year', back, agree }  -> { url } Stripe's own payment page. agree: the terms
//                                   of sale the person ticked, kept with the plan at Stripe as proof
//   portal   { back }                           -> { url } change the card, see receipts
//   cancel   { now? }                           -> { plan } stops at the end of what was paid for (now: at once, for deleting an account)
//   resume                                      -> { plan } takes a cancel back before that day
//   refresh                                     -> { plan } asks Stripe how things stand
// From Stripe, POST with a Stripe-Signature: something changed for a customer, so look them up.

// The name on the payment page and the receipts, and the prices in cents. src/plan-config.js shows
// the same ones in the app; tools/tests/plan-unit.mjs fails if they ever differ.
export const PRODUCT = 'Ink It Through Pro';
export const PRICES = { month: { key: 'pro_month', amount: 999 }, year: { key: 'pro_year', amount: 5999 } };
export const CURRENCY = 'usd';
// The same as in src/plan-config.js, checked by plan-unit too: the terms ticked, and how long someone has to ask for their money back.
export const SALE_TERMS = '2026-12-31';
export const REFUND_DAYS = 14;
const HELP = 'hello@inkitthrough.com';
// Where the app lives: people are only ever sent back to one of these after paying.
export const HOMES = ['https://inkitthrough.com/'];

const STRIPE_VERSION = '2025-03-31.basil';
const EVENTS = ['checkout.session.completed', 'customer.subscription.created', 'customer.subscription.updated', 'customer.subscription.deleted', 'customer.subscription.paused', 'customer.subscription.resumed', 'invoice.paid', 'invoice.payment_failed'];
const LIVE = ['active', 'trialing', 'past_due', 'unpaid', 'paused'];
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };

class Say extends Error { constructor(words, status = 400) { super(words); this.status = status; } }
const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });
const iso = (s) => (Number.isFinite(s) && s > 0 ? new Date(s * 1000).toISOString() : null);

// { a: { b: 1 }, c: [{ d: 2 }] } the way Stripe wants it: a[b]=1&c[0][d]=2
export function form(o, at = '', out = new URLSearchParams()) {
  for (const [k, v] of Object.entries(o)) {
    const key = at ? `${at}[${k}]` : k;
    if (v == null) continue;
    if (typeof v === 'object') form(v, key, out); else out.append(key, String(v));
  }
  return out;
}

// One Stripe subscription in the few facts the app needs. Stripe moved the period onto the
// subscription's items in 2025, and says a cancel two ways, so both shapes are read.
export function readSubscription(s) {
  const items = (s.items && s.items.data) || [], price = (items[0] && items[0].price) || {};
  const end = Math.max(0, +s.current_period_end || 0, ...items.map((i) => +i.current_period_end || 0));
  const stops = s.status === 'canceled' || s.status === 'incomplete_expired' ? (s.ended_at || s.canceled_at || end) : s.cancel_at || (s.cancel_at_period_end ? end : null);
  const every = price.recurring && price.recurring.interval;
  return { id: s.id, status: s.status, every: every === 'month' || every === 'year' ? every : null, amount: Number.isInteger(price.unit_amount) ? price.unit_amount : null, currency: price.currency || null, period_end: iso(end), ends_at: iso(stops) };
}
// The one that counts when a customer has had several: one that is still going, then the latest.
export function bestSubscription(list) {
  const rank = (s) => (['active', 'trialing'].includes(s.status) ? 3 : s.status === 'past_due' ? 2 : LIVE.includes(s.status) ? 1 : 0);
  return list.slice().sort((a, b) => rank(b) - rank(a) || (b.created || 0) - (a.created || 0))[0] || null;
}

// Stripe signs "<time>.<body>" with the webhook's own secret. Old messages are refused (5 minutes).
export async function signedByStripe(body, header, secret, now = Date.now()) {
  const parts = String(header || '').split(',').map((p) => p.trim().split('='));
  const t = (parts.find((p) => p[0] === 't') || [])[1], given = parts.filter((p) => p[0] === 'v1').map((p) => p[1] || '');
  if (!secret || !/^\d+$/.test(t || '') || !given.length || Math.abs(now / 1000 - +t) > 300) return false;
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const mac = [...new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(t + '.' + body)))].map((b) => b.toString(16).padStart(2, '0')).join('');
  return given.some((g) => { if (g.length !== mac.length) return false; let d = 0; for (let i = 0; i < mac.length; i++) d |= g.charCodeAt(i) ^ mac.charCodeAt(i); return d === 0; });
}

export function createPlan(env) {
  const get = (k) => (env(k) || '').trim();
  const base = get('SUPABASE_URL').replace(/\/+$/, ''), stripeApi = get('STRIPE_API_BASE') || 'https://api.stripe.com';
  let secret = ''; try { secret = JSON.parse(get('SUPABASE_SECRET_KEYS') || '{}').default || ''; } catch (e) { secret = ''; }
  secret = secret || get('SUPABASE_SERVICE_ROLE_KEY');
  const homes = [...HOMES, ...get('APP_URLS').split(',').map((s) => s.trim()).filter(Boolean)];
  // the newer secret keys go in apikey alone; the older service_role key is also a bearer token
  const serverHeaders = () => ({ apikey: secret, 'Content-Type': 'application/json', ...(secret.startsWith('eyJ') ? { Authorization: 'Bearer ' + secret } : {}) });

  async function db(path, init = {}) {
    const r = await fetch(base + '/rest/v1/' + path, { ...init, headers: { ...serverHeaders(), ...(init.headers || {}) }, signal: AbortSignal.timeout(15000) });
    const text = await r.text();
    if (!r.ok) throw new Error('database ' + r.status + ' ' + path.split('?')[0] + ' ' + text.slice(0, 200));
    return text ? JSON.parse(text) : null;
  }
  const rpc = (name, args) => db('rpc/' + name, { method: 'POST', body: JSON.stringify(args) });
  const recall = async (k) => { const r = await db('plan_private?select=v&k=eq.' + encodeURIComponent(k)); return r && r[0] ? r[0].v : null; };
  const keep = (k, v) => db('plan_private?on_conflict=k', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates' }, body: JSON.stringify({ k, v }) });

  // Everything that talks to Stripe, for one kind of payment: 'test' (pretend) or 'live'. Each keeps its own
  // webhook and card page. A key of the wrong kind in either place is never used.
  function desk(mode) {
  const typed = get(mode === 'live' ? 'STRIPE_SECRET_KEY' : 'STRIPE_TEST_KEY'), stripeKey = typed.includes(`k_${mode}_`) ? typed : '';
  async function stripe(method, path, params, once) {
    if (!stripeKey) throw new Say("Payments aren't set up yet.", 503);
    const q = params ? form(params).toString() : '';
    const r = await fetch(stripeApi + '/v1/' + path + (method === 'GET' && q ? '?' + q : ''), {
      method, body: method === 'GET' ? undefined : q, signal: AbortSignal.timeout(20000),
      headers: { Authorization: 'Bearer ' + stripeKey, 'Stripe-Version': STRIPE_VERSION, ...(method === 'GET' ? {} : { 'Content-Type': 'application/x-www-form-urlencoded' }), ...(once ? { 'Idempotency-Key': once } : {}) },
    });
    const body = await r.json().catch(() => ({}));
    if (!r.ok) { const e = new Error('Stripe ' + r.status + ' ' + path + ': ' + ((body.error && body.error.message) || '')); e.stripe = r.status; throw e; }
    return body;
  }

  /* ---------- set up in Stripe by itself, once ---------- */
  async function priceFor(every) {
    const P = PRICES[every], found = (await stripe('GET', 'prices', { lookup_keys: [P.key], active: true, limit: 1 })).data[0];
    if (found && found.unit_amount === P.amount && found.currency === CURRENCY && found.recurring && found.recurring.interval === every) return found.id;
    let product = null;
    try { product = await stripe('GET', 'products/pro_plan'); } catch (e) { if (e.stripe !== 404) throw e; }
    if (!product) { try { product = await stripe('POST', 'products', { id: 'pro_plan', name: PRODUCT }); } catch (e) { product = await stripe('GET', 'products/pro_plan'); } }
    // a new amount is a new price that takes over the name; people already paying keep theirs
    return (await stripe('POST', 'prices', { product: product.id, currency: CURRENCY, unit_amount: P.amount, recurring: { interval: every }, lookup_key: P.key, transfer_lookup_key: true })).id;
  }
  async function sameName() { const p = await stripe('GET', 'products/pro_plan'); if (p.name !== PRODUCT) await stripe('POST', 'products/pro_plan', { name: PRODUCT }); }
  async function webhook() {
    const k = 'webhook:' + mode; if (await recall(k)) return;
    const url = base + '/functions/v1/plan';
    for (const w of (await stripe('GET', 'webhook_endpoints', { limit: 100 })).data) if (w.url === url && w.metadata && w.metadata.made_by === 'plan') await stripe('DELETE', 'webhook_endpoints/' + w.id);
    const w = await stripe('POST', 'webhook_endpoints', { url, enabled_events: EVENTS, metadata: { made_by: 'plan' }, api_version: STRIPE_VERSION });
    await keep(k, w.secret);
  }
  async function cardPage() {
    const k = 'portal:' + mode, had = await recall(k); if (had) return had;
    const c = await stripe('POST', 'billing_portal/configurations', { features: { payment_method_update: { enabled: true }, invoice_history: { enabled: true }, subscription_cancel: { enabled: true, mode: 'at_period_end' } } });
    await keep(k, c.id); return c.id;
  }

  /* ---------- people ---------- */
  async function person(req) {
    const auth = req.headers.get('authorization') || '';
    if (!/^Bearer \S+/.test(auth)) throw new Say('Sign in first.', 401);
    const r = await fetch(base + '/auth/v1/user', { headers: { apikey: secret, Authorization: auth }, signal: AbortSignal.timeout(15000) });
    const u = r.ok ? await r.json() : null;
    if (!u || !u.id) throw new Say('Sign in first.', 401);
    return { id: u.id, email: u.email || '', auth };
  }
  const rowOf = async (me) => (await db('plans?select=customer_id,subscription_id,status&user_id=eq.' + me.id))[0] || null;
  // what the app shows, read as this person so it is exactly what the server decides for them
  async function planOf(me) {
    const r = await fetch(base + '/rest/v1/rpc/my_plan', { method: 'POST', body: '{}', headers: { apikey: get('SUPABASE_ANON_KEY') || secret, Authorization: me.auth, 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(15000) });
    if (!r.ok) throw new Error('my_plan ' + r.status);
    return r.json();
  }
  async function customerOf(me) {
    const row = await rowOf(me); if (row && row.customer_id) return row.customer_id;
    const c = await stripe('POST', 'customers', { email: me.email || null, metadata: { user_id: me.id } }, 'customer-' + mode + '-' + me.id);
    return rpc('plan_link', { p_user: me.id, p_customer: c.id });
  }
  const subscriptions = async (customer) => (await stripe('GET', 'subscriptions', { customer, status: 'all', limit: 100 })).data;
  async function sync(customer) {
    const asOf = new Date().toISOString(), all = await subscriptions(customer), best = bestSubscription(all);
    if (best) { const s = readSubscription(best); await rpc('plan_record', { p_customer: customer, p_as_of: asOf, p_subscription: s.id, p_status: s.status, p_every: s.every, p_amount: s.amount, p_currency: s.currency, p_period_end: s.period_end, p_ends_at: s.ends_at }); }
    return all;
  }
  function home(back) {
    let u; try { u = new URL(String(back)); } catch (e) { throw new Say('That is not where the app lives.'); }
    u.search = ''; u.hash = '';
    if (!homes.includes(u.href)) throw new Say('That is not where the app lives.');
    return u.href;
  }

  const actions = {
    async checkout(me, b) {
      if (!Object.hasOwn(PRICES, b.every)) throw new Say('Pick monthly or yearly.');
      if (b.agree !== SALE_TERMS) throw new Say('Please close this and open it again, then tick the box to agree to the price and the terms.');
      if (mode === 'test' && !((await recall('pretend')) || '').split(',').includes(me.email.trim().toLowerCase())) throw new Say("Payments aren't open yet.", 503);
      const back = home(b.back), customer = await customerOf(me);
      // someone already paying is never sold a second one
      if ((await sync(customer)).some((s) => LIVE.includes(s.status))) return { plan: await planOf(me), already: true };
      await webhook();
      const price = await priceFor(b.every), P = '$' + (PRICES[b.every].amount / 100).toFixed(2); await sameName();
      // a payment page left open in another tab stops working, so nobody pays twice
      for (const s of (await stripe('GET', 'checkout/sessions', { customer, status: 'open', limit: 20 })).data) await stripe('POST', `checkout/sessions/${s.id}/expire`).catch(() => null);
      const s = await stripe('POST', 'checkout/sessions', { mode: 'subscription', customer, client_reference_id: me.id, line_items: [{ price, quantity: 1 }], success_url: back + '?plan=done', cancel_url: back + '?plan=back', subscription_data: { metadata: { user_id: me.id, agreed_to: `Terms of sale ${SALE_TERMS}`, agreed_price: `${P} every ${b.every} until canceled`, agreed_at: new Date().toISOString() } },
        custom_text: { submit: { message: `Renews at ${P} every ${b.every} until you cancel. Cancel any time in Ink It Through: Your account, then Cancel plan. Ask within ${REFUND_DAYS} days for a full refund: ${HELP}. [Terms of sale](${back}terms.html#pro)` } } });
      return { url: s.url };
    },
    async portal(me, b) {
      const back = home(b.back), row = await rowOf(me); if (!row || !row.customer_id) throw new Say('There is no payment to manage on this account.');
      const s = await stripe('POST', 'billing_portal/sessions', { customer: row.customer_id, configuration: await cardPage(), return_url: back + '?plan=back' });
      return { url: s.url };
    },
    async cancel(me, b) {
      const row = await rowOf(me); if (!row || !row.customer_id) return { plan: await planOf(me) };
      for (const s of await subscriptions(row.customer_id)) {
        if (!LIVE.includes(s.status)) continue;
        // a payment that never went through bought no time to keep, so that one stops now
        if (b.now === true || !['active', 'trialing'].includes(s.status)) await stripe('DELETE', 'subscriptions/' + s.id);
        else if (!readSubscription(s).ends_at) await stripe('POST', 'subscriptions/' + s.id, { cancel_at_period_end: true });
      }
      await sync(row.customer_id); return { plan: await planOf(me) };
    },
    async resume(me) {
      const row = await rowOf(me); if (!row || !row.customer_id) throw new Say('There is no plan to keep going on this account.');
      const s = bestSubscription(await subscriptions(row.customer_id));
      if (!s || !LIVE.includes(s.status)) throw new Say('That plan has already ended. Start a new one.');
      if (s.cancel_at_period_end) await stripe('POST', 'subscriptions/' + s.id, { cancel_at_period_end: false });
      else if (s.cancel_at) await stripe('POST', 'subscriptions/' + s.id, { cancel_at: '' });
      await sync(row.customer_id); return { plan: await planOf(me) };
    },
    async refresh(me) { const row = await rowOf(me); if (row && row.customer_id) await sync(row.customer_id); return { plan: await planOf(me) }; },
  };

  async function fromStripe(body) {
    const e = JSON.parse(body), o = (e.data && e.data.object) || {}, customer = typeof o.customer === 'string' ? o.customer : o.customer && o.customer.id;
    // the message only says who to look up: what is kept is what Stripe answers now, so messages that
    // arrive twice or out of order change nothing
    if (EVENTS.includes(e.type) && customer) await sync(customer);
    return json(200, { ok: true });
  }

  return { actions, fromStripe };
  }

  const isLive = async () => { const r = await db('plan_settings?select=live'); return !!(r && r[0] && r[0].live); };
  const desks = { live: desk('live'), test: desk('test') };
  // a message from the kind of payment that isn't in use (pretend ones after going live) is genuine but changes nothing
  async function message(req) {
    const body = await req.text(), sig = req.headers.get('stripe-signature'), now = (await isLive()) ? 'live' : 'test';
    for (const m of [now, now === 'live' ? 'test' : 'live']) if (await signedByStripe(body, sig, await recall('webhook:' + m))) return m === now ? desks[m].fromStripe(body) : json(200, { ok: true, ignored: true });
    return json(400, { error: 'Not from Stripe.' });
  }

  return async function handle(req) {
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
    if (req.method !== 'POST') return json(405, { error: 'POST only.' });
    try {
      if (req.headers.get('stripe-signature')) return await message(req);
      const b = await req.json().catch(() => null);
      if (!b || typeof b !== 'object' || typeof b.do !== 'string' || !Object.hasOwn(desks.live.actions, b.do)) return json(400, { error: 'Unknown request.' });
      const me = await person(req);
      return json(200, await desks[(await isLive()) ? 'live' : 'test'].actions[b.do](me, b));
    } catch (e) {
      if (e instanceof Say) return json(e.status, { error: e.message });
      console.error('plan:', e.message);
      return json(502, { error: "The payment service didn't answer. Nothing was changed. Try again in a moment." });
    }
  };
}

if (typeof Deno !== 'undefined') Deno.serve(createPlan((k) => Deno.env.get(k)));
