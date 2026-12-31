// The paid plan's whole server side for the checks: supabase/setup.sql and supabase/paywall.sql in a
// real PostgreSQL, the real function (supabase/functions/plan) and the Stripe stand-in, wired
// together as they are when live. Nothing leaves this computer.
import { resolve } from 'node:path';
import { startFakeSupabase } from './fake-supabase.mjs';
import { startFakeStripe } from './fake-stripe.mjs';
import { createPlan } from '../supabase/functions/plan/index.ts';

export async function startFakePlan({ port = 0, app = 'http://127.0.0.1/ink-atlas/', on = true, extraEnv = {} } = {}) {
  const stripe = await startFakeStripe(), fns = {};
  const fake = await startFakeSupabase({ port, functions: fns, extraSql: [resolve(import.meta.dirname, '..', 'supabase', 'paywall.sql')] });
  const env = { SUPABASE_URL: fake.url, SUPABASE_SERVICE_ROLE_KEY: fake.serviceKey, SUPABASE_ANON_KEY: fake.anonKey, STRIPE_SECRET_KEY: stripe.key, STRIPE_API_BASE: stripe.url, APP_URLS: app, ...extraEnv };
  fns.plan = createPlan((k) => env[k]);
  const sql = async (q, a) => (await fake.pool.query(q, a)).rows;
  await sql('select public.plan_live(true)');
  await sql('select public.plan_switch($1)', [on]);
  return { ...fake, stripe, env, sql, async stop() { await fake.stop(); await stripe.stop(); } };
}
