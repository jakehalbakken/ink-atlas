// The paid plan to look at in the preview copy (?paywall=try), where there are no accounts and no
// payments: a pretend account that lives in this page only. Paying here charges nothing and is
// forgotten when the page closes. Never in the live app's build.
export function demoDoor(paywall) {
  let user = null, plan = { full: false, why: null };
  const end = (every) => new Date(Date.now() + (every === 'year' ? 365 : 30) * 864e5).toISOString();
  return {
    uid: () => user, reached: () => true, inTheWay: () => false, closePanel() {},
    ask: async () => plan,
    signIn() { user = 'demo'; setTimeout(() => paywall().signedIn(), 300); },
    async call(b) {
      await new Promise((r) => setTimeout(r, 500));
      if (b.do === 'checkout') { plan = { full: true, why: 'paid', status: 'active', every: b.every, amount: b.every === 'year' ? 5999 : 999, currency: 'usd', period_end: end(b.every) }; return { already: true, plan }; }
      if (b.do === 'cancel') plan = { ...plan, ends_at: plan.period_end };
      if (b.do === 'resume') { plan = { ...plan }; delete plan.ends_at; }
      if (b.do === 'portal') throw new Error('Stripe’s own page for changing a card opens here once payments are connected.');
      return { plan };
    },
  };
}
