// The paid plan in one place: what it is called, what it costs and what is free. The switch itself is
// PAYWALL in vite.config.js; while that is off none of this is in the built app.
// Prices are in cents. The server function charges from its own copy (supabase/functions/plan), and
// tools/tests/plan-unit.mjs fails if the two ever differ.
export const APP_NAME = 'Ink It Through';
export const PRO = APP_NAME + ' Pro';
export const PRICES = { month: 999, year: 5999 };
export const FREE_PROJECTS = 1;
// With no internet, someone who pays keeps everything for this long after the last time the account answered.
export const OFFLINE_DAYS = 30;
// Someone who isn't happy gets all of it back this long after their first payment or a yearly renewal.
export const REFUND_DAYS = 14;
// Which version of the terms of sale (public/terms.html, the part about Pro) the buyer ticks. It is kept
// with their plan at Stripe as proof of what they agreed to, so change it whenever that wording changes.
export const SALE_TERMS = '2026-12-31';
