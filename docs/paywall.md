# The paid plan

Built and switched off (2026-12-24, Jake: "I don't need to worry about the paywall right now, but I do want to like have that being set up in parallel"). While the switch is off, the built app holds no trace of it and everything works for everyone.

## What is free and what is paid

| Free | Paid, $9.99 a month or $59.99 a year |
|---|---|
| One project | As many projects as they like |
| Placing, editing, Clean up, poses, aging, pictures, drawing right on the skin | Sending to Procreate, layered files, the palette and the 3D files |
| Bringing drawings and answers back in | Stencils, the stencil printer sheet and the measured wrap's print included |
| Backups, Find my saves, opening every project they already have | For your artist, Ask for approval, links and invites |

`GATES` in `src/plan.js` is the list of paid controls. Someone who joins another person's project needs no plan.

Whatever someone's plan is, or was: every project they have opens, saves, backs up, renames and archives, on the device and in the account. Links and invites they already sent keep working. Only a new project, a new link and a new invite are refused.

## How it works

- `vite.config.js`, `PAYWALL_ON`: the switch in the app. Off, `src/paywall.js` and everything about it is left out of the build (`tools/tests/plan-unit.mjs` checks the built files).
- `supabase/paywall.sql`: who has paid, the testers, and the free limit, on the server. It has a switch of its own, `plan_switch(true)`.
- `supabase/functions/plan/index.ts`: the only thing that talks to Stripe. It makes the product, both prices, the webhook and the card page in Stripe by itself the first time someone goes to pay. Whatever Stripe sends only says who to look up; what is kept is what Stripe answers then.
- `src/plan-config.js`: the name and the prices shown. The name and prices charged are at the top of the function. `plan-unit.mjs` fails if they differ. Changing a price makes a new one in Stripe; people already paying keep theirs.
- Pretend payments first (2026-12-31): the function holds two keys, `STRIPE_TEST_KEY` and `STRIPE_SECRET_KEY`, both typed into Supabase by Jake in one sitting. The database says which is used: the pretend one until `plan_live(true)`, which forgets every pretend customer and can't be turned back while anyone is paying. While payments are pretend, only the emails in `plan_pretend('...')` can open the payment page. A key of the wrong kind in either place is never used.
- Saying yes to the price (2026-12-31): signed in, the buy button needs a box the person ticks, right above it, with the price, that it renews, how to cancel and the terms of sale. Changing between yearly and monthly clears it. The function refuses a payment without the terms as they are now (`SALE_TERMS`), writes what was agreed and when onto the plan at Stripe (`agreed_to`, `agreed_price`, `agreed_at`), and says the renewal again on Stripe's own page.
- The terms of sale, the refund rule and the policy's lines about Stripe are written into `public/terms.html` and `public/privacy.html` between `<!--pro-on` marks. `smallPrint` in `vite.config.js` shows them only in a build with the switch on; with it off both pages are byte for byte what they were. Change `SALE_TERMS` in both places whenever the wording of the sale changes.
- With no internet, a paid account keeps everything for 30 days after the account last answered, or until the day a cancelled plan ends. After that it asks to go online once.
- Cancelling is two taps in Your account. They keep everything until the end of what they paid for, and can take it back until then.

## What it can and can't stop

The app runs in the person's own browser. Someone who knows how to change a web page's code can switch the paid controls on there: Procreate, stencils and files for the artist are made on the device, so no server is asked. Backup files also carry any number of projects. What can't be got round is on the server: who has paid, more than one project in the account, new links and new invites.

## Turning it on

Only Jake can do these:

1. Open a Stripe account: his identity, his bank and Stripe's terms.
2. Type two keys from Stripe into Supabase, on the page Claude opens for him: `STRIPE_TEST_KEY` (starts `sk_test_`) and `STRIPE_SECRET_KEY` (starts `sk_live_`). Never in a chat, a file or this repo.
3. In Stripe, Settings > Billing > Subscriptions and emails: renewal emails on, 30 days ahead, receipts on, with the link to manage the plan. The terms promise these emails and the law in California asks for them. They are not something the function can switch on.
4. Move Supabase to its paid plan. The free project sleeps after a quiet week, and then nobody can sign in or be recognized as paying.
5. Approve the terms of sale, the refund rule and the policy lines. Then say yes to real payments and to the switch.

Claude does the rest through the Supabase connector, each after his yes: runs the last part of `supabase/setup.sql` (account deletion) and `supabase/paywall.sql`, deploys `supabase/functions/plan` with Verify JWT off, names him in `plan_pretend`, buys, cancels and refunds with pretend payments, then on the day:

    select public.plan_give_everyone();              -- everyone with an account keeps full access
    select public.plan_give('friend@example.com');   -- a tester with no account yet
    select public.plan_live(true);                   -- real payments
    select public.plan_switch(true);                 -- the free limit

and the deploy with `PAYWALL_ON` true. A tester who uses the app without an account is on the free plan like anyone signed out, so testers need an account or their email given.

The older github.io address can't sell it (GitHub Pages doesn't allow that, and `HOMES` holds only inkitthrough.com): the button there says where to go, and a plan bought at inkitthrough.com works at both.

To undo it at once: `select public.plan_switch(false);` opens everything for everyone signed in, and a deploy with the switch off removes the screens.

## With other work

- Deleting an account stops the plan at Stripe before anything goes (`deleteAccount` in `src/cloud.js`). If Stripe does not answer, nothing is deleted. The database also refuses to delete someone whose plan would still renew.
- Renaming the app: `APP_NAME` in `src/plan-config.js` and `PRODUCT` at the top of the function. Renaming or moving a paid control: its id is in `GATES`.
- The preview copy has no accounts, so the plan can be looked at there with `?paywall=try`: a pretend account, and nothing is charged.

## Checks

- `plan-unit.mjs`: the rules, that the prices agree, and that nothing is left in a build with the switch off.
- `plan-server-unit.mjs`: the SQL and the function against a real PostgreSQL and a Stripe stand-in (`tools/fake-plan.mjs`, `tools/fake-stripe.mjs`).
- `t380-paywall.mjs`: the whole way through on screen (`npm run build:paywall-test`, `INK_DIST=dist-paywall`). `t381-paywall-look.mjs`: the sheet at every screen size, dark and light. `t382-paywall-free-limit.mjs`: a second device on the free plan keeps its own project, the same project changed on two devices is still kept twice, and a link someone sent opens. `t383-paywall-delete.mjs`: deleting an account that pays.

## What the law asks for, as read on 2026-12-31 (not a lawyer's read)

- California's automatic renewal law (Business and Professions Code 17602, as changed July 1, 2025): the renewal terms clearly shown right beside the yes, a yes to them, proof kept for three years or one year after the plan ends if later, an email they can keep with how to cancel, canceling online with nothing in the way, a reminder every year, a notice 15 to 45 days before a yearly plan renews, and 7 to 30 days before a price change.
- Federal (ROSCA): the terms before the card is asked for, a clear yes, a simple way to stop. The FTC's 2024 click to cancel rule was struck down in July 2025 and no new one had replaced it as of December 2026.
