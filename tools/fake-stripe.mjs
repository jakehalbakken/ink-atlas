// A small stand-in for Stripe, for testing the paid plan without an account, a key or any money.
// It answers only what supabase/functions/plan asks, refuses anything it doesn't know, serves a
// payment page to press Pay or Back on, and sends signed webhooks the way Stripe does.
// Usage: const stripe = await startFakeStripe(); ... STRIPE_API_BASE = stripe.url ... await stripe.stop();
import { createServer } from 'node:http';
import { createHmac, randomBytes } from 'node:crypto';

const DAY = 86400, nowS = () => Math.floor(Date.now() / 1000);
const id = (p) => p + '_' + randomBytes(8).toString('hex');
// a[b][0]=x back into objects
export function unform(text) {
  const out = {};
  for (const [k, v] of new URLSearchParams(text)) {
    const path = k.replace(/\]/g, '').split('['); let o = out;
    path.forEach((p, i) => { if (i === path.length - 1) o[p] = v; else o = o[p] = o[p] || {}; });
  }
  return out;
}

export async function startFakeStripe({ key = 'sk_live_standin', port = 0 } = {}) {
  const db = { customers: new Map(), products: new Map(), prices: new Map(), sessions: new Map(), subscriptions: new Map(), webhooks: new Map(), configs: new Map(), portals: new Map() };
  const log = [], sent = [], once = new Map(); let down = false, mute = false;
  const list = (m, f = () => true) => ({ object: 'list', data: [...m.values()].filter(f).reverse(), has_more: false });

  async function tell(type, object) {
    if (mute) return;
    const body = JSON.stringify({ id: id('evt'), type, created: nowS(), data: { object } });
    for (const w of db.webhooks.values()) {
      if (!w.enabled_events.includes(type)) continue;
      const t = nowS(), sig = `t=${t},v1=${createHmac('sha256', w.secret).update(t + '.' + body).digest('hex')}`;
      const r = await fetch(w.url, { method: 'POST', body, headers: { 'Content-Type': 'application/json', 'Stripe-Signature': sig } }).catch(() => ({ status: 0 }));
      sent.push({ type, status: r.status, body, sig });
    }
  }
  // the period sits on the item, where Stripe has kept it since 2025
  function subscribe(customer, price, metadata = {}) {
    const P = db.prices.get(price), end = nowS() + (P.recurring.interval === 'year' ? 365 : 30) * DAY;
    const s = { id: id('sub'), object: 'subscription', customer, status: 'active', created: nowS(), cancel_at_period_end: false, cancel_at: null, canceled_at: null, ended_at: null, metadata, items: { data: [{ id: id('si'), price: P, current_period_start: nowS(), current_period_end: end }] } };
    db.subscriptions.set(s.id, s); return s;
  }
  async function pay(sessionId) {
    const s = db.sessions.get(sessionId); if (!s || s.status !== 'open') throw new Error('This payment page is no longer open.');
    s.status = 'complete'; const sub = subscribe(s.customer, s.price, s.subMeta); s.subscription = sub.id;
    await tell('customer.subscription.created', sub); await tell('checkout.session.completed', s); await tell('invoice.paid', { id: id('in'), customer: s.customer });
    return sub;
  }

  const bad = (status, message) => Object.assign(new Error(message), { status });
  const routes = [
    ['GET', /^prices$/, (_, q) => list(db.prices, (p) => p.active && Object.values(q.lookup_keys || {}).includes(p.lookup_key))],
    ['POST', /^prices$/, (_, b) => {
      if (!db.products.has(b.product)) throw bad(400, 'No such product');
      if (!/^\d+$/.test(b.unit_amount) || !b.currency || !['month', 'year'].includes(b.recurring && b.recurring.interval)) throw bad(400, 'Bad price');
      for (const p of db.prices.values()) if (p.lookup_key === b.lookup_key) { if (b.transfer_lookup_key !== 'true') throw bad(400, 'A price already uses that lookup key'); p.lookup_key = null; }
      const p = { id: id('price'), active: true, product: b.product, currency: b.currency, unit_amount: +b.unit_amount, recurring: { interval: b.recurring.interval }, lookup_key: b.lookup_key || null }; db.prices.set(p.id, p); return p;
    }],
    ['POST', /^products$/, (_, b) => { if (db.products.has(b.id)) throw bad(400, 'Product already exists'); const p = { id: b.id || id('prod'), name: b.name, active: true }; db.products.set(p.id, p); return p; }],
    ['GET', /^products\/(\w+)$/, ([x]) => db.products.get(x)],
    ['POST', /^products\/(\w+)$/, ([x], b) => { const p = db.products.get(x); if (p) Object.assign(p, b); return p; }],
    ['POST', /^customers$/, (_, b) => { const c = { id: id('cus'), email: b.email || null, metadata: b.metadata || {} }; db.customers.set(c.id, c); return c; }],
    ['GET', /^subscriptions$/, (_, q) => list(db.subscriptions, (s) => s.customer === q.customer)],
    ['POST', /^subscriptions\/(\w+)$/, async ([x], b) => {
      const s = db.subscriptions.get(x); if (!s) return null; if (s.status === 'canceled') throw bad(400, 'A canceled subscription can only update its details');
      if (b.cancel_at_period_end != null) { s.cancel_at_period_end = b.cancel_at_period_end === 'true'; s.cancel_at = s.cancel_at_period_end ? s.items.data[0].current_period_end : null; }
      if (b.cancel_at === '') { s.cancel_at = null; s.cancel_at_period_end = false; }
      await tell('customer.subscription.updated', s); return s;
    }],
    ['DELETE', /^subscriptions\/(\w+)$/, async ([x]) => { const s = db.subscriptions.get(x); if (!s) return null; s.status = 'canceled'; s.ended_at = s.canceled_at = nowS(); await tell('customer.subscription.deleted', s); return s; }],
    ['GET', /^checkout\/sessions$/, (_, q) => list(db.sessions, (s) => s.customer === q.customer && (!q.status || s.status === q.status))],
    ['POST', /^checkout\/sessions\/(\w+)\/expire$/, ([x]) => { const s = db.sessions.get(x); if (s) s.status = 'expired'; return s; }],
    ['POST', /^checkout\/sessions$/, (_, b) => {
      const li = b.line_items && b.line_items[0];
      if (b.mode !== 'subscription' || !li || !db.prices.has(li.price) || li.quantity !== '1' || !db.customers.has(b.customer) || !b.success_url || !b.cancel_url) throw bad(400, 'Bad checkout session');
      const s = { id: id('cs'), object: 'checkout.session', status: 'open', customer: b.customer, client_reference_id: b.client_reference_id, price: li.price, success_url: b.success_url, cancel_url: b.cancel_url, subMeta: (b.subscription_data && b.subscription_data.metadata) || {}, words: (b.custom_text && b.custom_text.submit && b.custom_text.submit.message) || '' };
      s.url = url + '/pay/' + s.id; db.sessions.set(s.id, s); return s;
    }],
    ['GET', /^webhook_endpoints$/, () => list(db.webhooks)],
    ['POST', /^webhook_endpoints$/, (_, b) => { const w = { id: id('we'), url: b.url, enabled_events: Object.values(b.enabled_events), metadata: b.metadata || {}, secret: id('whsec') }; db.webhooks.set(w.id, w); return w; }],
    ['DELETE', /^webhook_endpoints\/(\w+)$/, ([x]) => { db.webhooks.delete(x); return { id: x, deleted: true }; }],
    ['POST', /^billing_portal\/configurations$/, (_, b) => { const c = { id: id('bpc'), features: b.features }; db.configs.set(c.id, c); return c; }],
    ['POST', /^billing_portal\/sessions$/, (_, b) => { if (!db.customers.has(b.customer) || !db.configs.has(b.configuration)) throw bad(400, 'Bad portal session'); const s = { id: id('bps'), customer: b.customer, return_url: b.return_url }; s.url = url + '/card/' + s.id; db.portals.set(s.id, s); return s; }],
  ];

  const page = (title, inner) => `<!doctype html><meta name=viewport content="width=device-width"><title>${title}</title><body style="font:17px system-ui;max-width:420px;margin:60px auto;padding:0 20px"><h1>${title}</h1>${inner}`;
  const server = createServer(async (req, res) => {
    const chunks = []; for await (const c of req) chunks.push(c);
    const raw = Buffer.concat(chunks).toString(), u = new URL(req.url, 'http://x');
    const send = (code, body, type = 'application/json') => { res.statusCode = code; res.setHeader('Content-Type', type); res.end(type === 'application/json' ? JSON.stringify(body) : body); };
    const go = (to) => { res.statusCode = 303; res.setHeader('Location', to); res.end(); };
    try {
      const hosted = /^\/pay\/(\w+)$/.exec(u.pathname), card = /^\/card\/(\w+)$/.exec(u.pathname);
      if (hosted) {
        const s = db.sessions.get(hosted[1]); if (!s) return send(404, 'gone', 'text/html');
        if (req.method === 'POST') { await pay(s.id); return go(s.success_url); }
        const P = db.prices.get(s.price), name = db.products.get(P.product).name;
        return send(200, page('Stand-in payment page', s.status !== 'open' ? '<p>This page has expired.</p>' : `<p id=what>${name}, $${(P.unit_amount / 100).toFixed(2)} per ${P.recurring.interval}</p><form method=post><button id=pay>Pay</button></form><p><a id=back href="${s.cancel_url}">Back</a></p>`), 'text/html');
      }
      if (card) { const s = db.portals.get(card[1]); return send(200, page('Stand-in card page', `<a id=back href="${s.return_url}">Back</a>`), 'text/html'); }
      const path = u.pathname.replace(/^\/v1\//, ''), args = unform(req.method === 'GET' ? u.search.slice(1) : raw);
      log.push(req.method + ' ' + path);
      if (down) return send(500, { error: { message: 'The stand-in is switched off' } });
      if (req.headers.authorization !== 'Bearer ' + key) return send(401, { error: { message: 'Invalid API Key provided' } });
      const ik = req.headers['idempotency-key']; if (ik && once.has(ik)) return send(200, once.get(ik));
      const hit = routes.find(([m, re]) => m === req.method && re.test(path));
      if (!hit) return send(404, { error: { message: 'Unrecognized request URL ' + req.method + ' ' + path } });
      const out = await hit[2](hit[1].exec(path).slice(1), args);
      if (!out) return send(404, { error: { message: 'No such object' } });
      if (ik) once.set(ik, out);
      send(200, out);
    } catch (e) { send(e.status || 500, { error: { message: e.message } }); }
  });
  await new Promise((r) => server.listen(port, '127.0.0.1', r));
  const url = `http://127.0.0.1:${server.address().port}`;
  return {
    url, key, db, log, sent, pay, tell, subscribe,
    setDown(v) { down = v; }, setMute(v) { mute = v; },
    // what Stripe does by itself as time goes by
    async renew(subId) { const s = db.subscriptions.get(subId), i = s.items.data[0]; i.current_period_start = nowS(); i.current_period_end = nowS() + (i.price.recurring.interval === 'year' ? 365 : 30) * DAY; s.status = 'active'; await tell('invoice.paid', { id: id('in'), customer: s.customer }); },
    async miss(subId) { const s = db.subscriptions.get(subId); s.status = 'past_due'; await tell('invoice.payment_failed', { id: id('in'), customer: s.customer }); },
    async giveUp(subId) { const s = db.subscriptions.get(subId); s.status = 'canceled'; s.ended_at = s.canceled_at = nowS(); await tell('customer.subscription.deleted', s); },
    async stop() { if (server.closeAllConnections) server.closeAllConnections(); await new Promise((r) => server.close(r)); },
  };
}
