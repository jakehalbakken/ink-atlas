// The paid plan end to end, switched on in a build made for it: the real server side
// (supabase/paywall.sql, supabase/functions/plan) with a Stripe stand-in, nothing charged.
//   npm run build:paywall-test
//   PGHOST=/var/run/postgresql PGUSER=$USER INK_DIST=dist-paywall node tools/shot.mjs shots/t380.png tools/tests/t380-paywall.mjs
// Signed out: placing and opening stay free, a paid control opens the sheet and does nothing else.
// Then: make an account from the sheet, pay, come back with everything open, open it again with no
// internet, a tester with nothing to pay, cancel in two taps, keep it, the end, and every project
// still opening and saving after it.
import { startFakePlan } from '../fake-plan.mjs';

export default async function (p) {
  const url = p.url().split('?')[0], S = await startFakePlan({ port: 54329, app: url });
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n)); let fails = 0;
  const check = (name, ok, detail = '') => { if (!ok) fails++; console.log(ok ? 'PASS' : 'FAIL', name, ok ? '' : detail); };
  const pw = (pg = p) => pg.evaluate(() => window.__ink.paywall());
  const until = async (fn, what, arg = null, pg = p, ms = 15000) => { try { await pg.waitForFunction(fn, { timeout: ms, polling: 80 }, arg); return true; } catch (e) { console.log('timed out:', what, pg.url(), S.log.slice(-6).join(' | '), await pg.evaluate(() => (document.querySelector('#plan .pw-say') || {}).textContent).catch(() => ''), JSON.stringify(await pw(pg).catch(() => '')), await pg.evaluate(() => (document.querySelector('#toast') || {}).textContent).catch(() => '')); return false; } };
  const ready = (pg = p) => until(() => window.__ink && window.__ink.ready() && window.__ink.paywall(), 'ready', null, pg, 40000);
  const tap = (id, pg = p) => pg.evaluate((i) => { const b = document.getElementById(i); b && b.click(); return !!b; }, id);
  const sheet = (v, pg = p) => until((x) => { const s = window.__ink.paywall(); return s.open && s.view === x; }, 'sheet ' + v, v, pg);
  const words = (pg = p) => pg.$eval('#plan', (e) => e.textContent);
  const type = async (sel, t, pg = p) => { await wait(120); await pg.$eval(sel, (e) => { e.value = ''; }); await pg.type(sel, t); };
  const btn = (t, pg = p) => pg.evaluate((x) => { const b = [...document.querySelectorAll('#account button')].find((q) => q.textContent.trim() === x && !q.disabled && q.offsetParent); if (b) b.click(); return !!b; }, t);
  const db = (q, a) => S.sql(q, a);
  p.on('pageerror', (e) => check('no page error', false, String(e)));
  const sent = () => p.evaluate(() => window.saved || []);
  const stub = (pg = p) => pg.evaluate(() => { window.saved = []; navigator.canShare = () => true; navigator.share = async (d) => { window.saved.push(d.files ? d.files[0].name : 'text'); }; });
  try {
    await ready(); await stub();
    /* signed out, on the free plan */
    check('nothing is fetched before anyone signs in', S.log.length === 0, S.log.join());
    check('signed out is the free plan', (await pw()).state === 'free');
    for (const [id, lead] of [['cUsdz', 'Procreate'], ['bStencil', 'Stencils'], ['cPacket', 'Sharing with your artist'], ['cLink', 'Sharing with your artist'], ['pmSleeveSend', 'Procreate']]) {
      await p.evaluate(() => window.__ink.select(window.__ink.state().tattoos[0].id)); await tap(id);
      const ok = await sheet('offer'); check(id + ' asks for the plan', ok && (await words()).includes(lead) && !(await p.evaluate(() => !!document.querySelector('#stencil:not([hidden])') || !!document.querySelector('#shareReview:not([hidden])') || !document.querySelector('#pmLimbs').hidden)));
      await p.keyboard.press('Escape'); await until(() => !window.__ink.paywall().open, 'closed');
    }
    check('and nothing was made or sent', (await sent()).length === 0);
    check('Escape left the selected tattoo alone', await p.evaluate(() => !!window.__ink.selected()));
    // what is free stays free
    await tap('shareBtn'); await tap('cView'); check('a picture is free', await until(() => !document.querySelector('#preview').hidden, 'preview')); await p.evaluate(() => { document.querySelector('#preview').hidden = true; });
    await stub(); await tap('cBackup'); check('a backup is free', await until(() => window.saved.length === 1 || !document.querySelector('#preview').hidden, 'backup')); await p.evaluate(() => { document.querySelector('#preview').hidden = true; });
    await tap('poseBtn'); check('poses are free', !(await pw()).open); await p.evaluate(() => { document.querySelector('#posePop').hidden = true; });
    // one more project
    await p.evaluate(() => { window.__ink.state().tattoos[0].name = 'My rose'; window.__ink.commitTest(); }); await wait(300);
    await tap('openProjects'); await until(() => document.querySelector('.ink-shelf [data-new]'), 'shelf');
    await wait(500); await p.click('.ink-shelf [data-new]'); check('a second project asks for the plan', await sheet('offer') && (await words()).includes('one project'));
    check('over the shelf, and the project stays', await p.evaluate(() => { const r = document.querySelector('#planBuy').getBoundingClientRect(); return document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2).id === 'planBuy' && window.__ink.state().tattoos[0].name === 'My rose'; }));
    await tap('planClose'); check('the shelf is still there and working', await until(() => !document.querySelector('.ink-shelf [data-new]').disabled, 'shelf again')); await p.click('.ink-shelf [data-close]');

    /* make an account from the sheet, then pay */
    await tap('cUsdz'); await sheet('offer');
    let t = await words(); check('plain prices', t.includes('$59.99') && t.includes('$9.99') && t.includes('Saves 49%') && t.includes('every year until you cancel'), t);
    await tap('planPick-month'); check('the button says what it costs', (await p.$eval('#planBuy', (e) => e.textContent)) === 'Get Pro for $9.99 a month' && (await words()).includes('every month until you cancel'));
    await p.screenshot({ path: 'shots/t380-offer.png' });
    await tap('planBuy'); check('signing in comes first', await until(() => document.querySelector('#account:not([hidden]) input[type=email]'), 'form') && (await p.$eval('#account', (e) => e.textContent)).includes('Make your account first'));
    await type('#account input[autocomplete=name]', 'Pat'); await type('#account input[type=email]', 'pat@example.com'); await type('#account input[type=password]', 'tattoos1');
    await btn('Create account'); await until(() => window.__ink.account().view === 'move', 'move'); await wait(600); check('the sheet waits its turn', !(await pw()).open);
    await btn('Add to my account'); check('then comes back where it was', await sheet('offer') && (await pw()).every === 'month' && (await words()).includes('Procreate is part of'));
    await tap('planBuy'); await wait(600); check('no payment page without the box ticked', !/\/pay\//.test(p.url()) && /Tick the box first/.test(await words()) && !(await p.$eval('#planAgree', (e) => e.checked)));
    check('the box says the price, that it renews and how to stop', /I agree to pay \$9\.99 today and every month until I cancel, and to the terms of sale\. I can cancel any time in Your account/.test(await words()));
    await tap('planAgree'); await tap('planPick-year'); check('changing the plan clears the box', !(await p.$eval('#planAgree', (e) => e.checked)) && /\$59\.99 today and every year/.test(await words())); await tap('planPick-month');
    await tap('planAgree'); await wait(200); await p.screenshot({ path: 'shots/t380-agree.png' }); await tap('planBuy'); check('off to the payment page', await until(() => /\/pay\//.test(location.pathname) && !!document.querySelector('#pay'), 'payment page') && (await p.$eval('#what', (e) => e.textContent)) === 'Ink It Through Pro, $9.99 per month');
    await tap('back'); await ready(); await wait(1500);
    check('going back without paying changes nothing', (await pw()).state === 'free' && !(await pw()).open && !/plan=/.test(p.url()));
    await tap('cUsdz'); await sheet('offer'); await tap('planAgree'); await tap('planBuy'); await until(() => !!document.querySelector('#pay'), 'payment page again'); await tap('pay');
    await ready(); check('back from paying with everything open', await sheet('welcome') && (await pw()).state === 'full'); await p.screenshot({ path: 'shots/t380-welcome.png' });
    check('the work is still on screen', await p.evaluate(() => window.__ink.state().tattoos[0].name === 'My rose'));
    await tap('planDone'); await stub(); await tap('cUsdz'); check('the same button works now', await until(() => !document.querySelector('#preview').hidden || window.saved.length > 0, 'export', null, p, 30000) && !(await pw()).open); await p.evaluate(() => { document.querySelector('#preview').hidden = true; });
    // a second project and a link
    await tap('accountBtn'); await until(() => document.querySelector('#acctNew'), 'home'); check('Your account says the plan', /\$9\.99 a month, next payment/.test(await p.$eval('#acctPlan', (e) => e.textContent)), await p.$eval('#acctPlan', (e) => e.textContent).catch(() => 'none'));
    await tap('acctNew'); await until(() => window.__ink.account().bind && window.__ink.state().projectName === 'New project' && window.__ink.account().text === 'Saved to your account', 'new project'); check('a second project is in the account', (await db('select count(*)::int as n from public.projects'))[0].n === 2);

    /* with no internet, opened fresh */
    await wait(2500);
    await p.waitForFunction(() => navigator.serviceWorker && navigator.serviceWorker.controller, { timeout: 40000 }).catch(() => 0);
    await p.setOfflineMode(true); await p.reload({ waitUntil: 'load' }); await ready(); await wait(800);
    check('paid and offline, everything is open', (await pw()).state === 'full'); await p.evaluate(() => window.__ink.select((window.__ink.state().tattoos[0] || {}).id)); await tap('cSwatches'); await wait(400); check('and paid controls work', !(await pw()).open);
    // a month later, still offline: it asks to go online once, never to pay again
    await p.evaluate(() => { const k = JSON.parse(localStorage.getItem('ia-plan')); k.at -= 32 * 864e5; localStorage.setItem('ia-plan', JSON.stringify(k)); });
    await p.reload({ waitUntil: 'load' }); await ready(); await wait(500); await tap('cUsdz'); check('after a month offline it asks to go online once', await sheet('ask') && await until(() => /Go online once/.test(document.querySelector('#plan').textContent) && !document.querySelector('#planBuy'), 'offline words'));
    await tap('planClose'); await p.setOfflineMode(false); check('and carries on by itself once online', await until(() => window.__ink.paywall().state === 'full', 'full again'));

    /* cancel, keep, cancel */
    await tap('accountBtn'); await until(() => document.querySelector('#acctPlan'), 'home'); await tap('acctPlan'); await sheet('manage'); t = await words(); check('manage says plan, price and next payment', t.includes('Monthly') && t.includes('$9.99 a month') && t.includes('Next payment'), t); await wait(500); await p.screenshot({ path: 'shots/t380-manage.png' });
    await tap('planCancel'); check('cancelling says what happens', await sheet('cancel') && /keep everything until/.test(await words()) && /still opens and saves/.test(await words())); await wait(500); await p.screenshot({ path: 'shots/t380-cancel.png' });
    await tap('planCancelYes'); check('cancelled in two taps', await until(() => window.__ink.paywall().view === 'manage' && /Canceled\. You keep everything until/.test(document.querySelector('#plan').textContent), 'cancelled') && (await pw()).state === 'full');
    check('Stripe has it', [...S.stripe.db.subscriptions.values()].every((s) => s.cancel_at_period_end));
    await tap('planKeep'); check('and can be kept', await until(() => /Next payment/.test(document.querySelector('#plan').textContent), 'kept'));
    // the payment service not answering is said plainly and changes nothing
    S.stripe.setDown(true); await tap('planCancel'); await sheet('cancel'); await tap('planCancelYes'); check('a failure is said plainly', await until(() => /didn't answer\. Nothing was changed/.test(document.querySelector('#plan .pw-say').textContent), 'failure') && (await pw()).state === 'full'); S.stripe.setDown(false);
    await tap('planClose');

    /* it ends with two projects */
    const sub = [...S.stripe.db.subscriptions.values()][0]; await S.stripe.giveUp(sub.id); await p.reload({ waitUntil: 'load' }); await ready(); check('after it ends, the free plan', await until(() => window.__ink.paywall().state === 'free', 'free'));
    await p.evaluate(() => { window.__ink.state().projectName = 'New project'; window.__ink.commitTest(); }); check('the project on screen still saves to the account', await until(() => window.__ink.account().text === 'Saved to your account', 'saved'));
    await tap('accountBtn'); await until(() => document.querySelectorAll('#account .acct-item').length === 2, 'both listed'); check('both projects are listed', (await p.$$('#account .acct-item')).length === 2);
    await p.evaluate(() => [...document.querySelectorAll('#account .acct-item')].find((r) => !r.classList.contains('here')).querySelector('button.primary').click());
    check('the other one still opens', await until(() => window.__ink.state().tattoos.some((x) => x.name === 'My rose'), 'opened')); check('without being asked to pay', !(await pw()).open);
    await p.evaluate(() => { window.__ink.state().tattoos[0].name = 'My rose, changed'; window.__ink.commitTest(); }); let kept = 0; for (let i = 0; i < 40 && !kept; i++) { await wait(250); kept = (await db(`select 1 from public.projects where state->'tattoos'->0->>'name' = 'My rose, changed'`)).length; } check('and still saves', kept === 1, JSON.stringify(await p.evaluate(() => window.__ink.account())));
    await tap('accountBtn'); await until(() => document.querySelector('#acctNew'), 'home'); await tap('acctNew'); check('a third one asks', await sheet('offer') && (await db('select count(*)::int as n from public.projects'))[0].n === 2); await tap('planClose');

    /* a tester */
    await db(`select public.plan_give('pat@example.com')`); await wait(3200); await tap('cUsdz'); check('given full access, it is there at the next tap', await until(() => window.__ink.paywall().state === 'full', 'gift'));
    await p.evaluate(() => window.__ink.closeAccount && 0); await wait(500); if ((await pw()).open) await tap('planClose');
    await tap('accountBtn'); await until(() => document.querySelector('#acctPlan'), 'home'); check('with nothing to pay', /nothing to pay/.test(await p.$eval('#acctPlan', (e) => e.textContent))); await tap('acctPlan'); await sheet('manage'); check('and nothing to cancel', !(await p.$('#planCancel'))); await tap('planClose');
  } finally { await p.setOfflineMode(false).catch(() => 0); await S.stop(); }
  if (fails) throw new Error(fails + ' check(s) failed');
}
