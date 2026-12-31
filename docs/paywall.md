# The paid plan

Built and switched off (2026-12-24, Jake: "I don't need to worry about the paywall right now, but I do want to like have that being set up in parallel"). While the switch is off, the built app holds no trace of it and everything works for everyone.

## What is free and what is paid

| Free | Paid, $9.99 a month or $59.99 a year |
|---|---|
| One project | As many projects as they like |
| Placing, editing, Clean up, poses, aging, pictures, drawing right on the skin | Sending to Procreate, layered files, the palette and the 3D files |
| Bringing drawings and answers back in | Stencils, the measured wrap's print included |
| Backups, Find my saves, opening every project they already have | For your artist, Ask for approval, links and invites |

`GATES` in `src/plan.js` is the list of paid controls. Someone who joins another person's project needs no plan.

Whatever someone's plan is, or was: every project they have opens, saves, backs up, renames and archives, on the device and in the account. Links and invites they already sent keep working. Only a new project, a new link and a new invite are refused.

## How it works

- `vite.config.js`, `PAYWALL_ON`: the switch in the app. Off, `src/paywall.js` and everything about it is left out of the build (`tools/tests/plan-unit.mjs` checks the built files).
- `supabase/paywall.sql`: who has paid, the testers, and the free limit, on the server. It has a switch of its own, `plan_switch(true)`.
- `supabase/functions/plan/index.ts`: the only thing that talks to Stripe. It makes the product, both prices, the webhook and the card page in Stripe by itself the first time someone goes to pay. Whatever Stripe sends only says who to look up; what is kept is what Stripe answers then.
- `src/plan-config.js`: the name and the prices shown. The name and prices charged are at the top of the function. `plan-unit.mjs` fails if they differ. Changing a price makes a new one in Stripe; people already paying keep theirs.
- With no internet, a paid account keeps everything for 30 days after the account last answered, or until the day a cancelled plan ends. After that it asks to go online once.
- Cancelling is two taps in Your account. They keep everything until the end of what they paid for, and can take it back until then.

## What it can and can't stop

The app runs in the person's own browser. Someone who knows how to change a web page's code can switch the paid controls on there: Procreate, stencils and files for the artist are made on the device, so no server is asked. Backup files also carry any number of projects. What can't be got round is on the server: who has paid, more than one project in the account, new links and new invites.

## Turning it on

Only Jake can do these:

1. Say yes to moving the app to its own web address, inkitthrough.com. GitHub's rules don't allow a paid app on GitHub Pages.
2. Open a Stripe account: his identity, his bank and Stripe's terms.
3. In Supabase, open SQL Editor, paste `supabase/paywall.sql` and press Run. It charges nobody and changes nothing yet. Supabase's free project sleeps after a quiet week, so it needs the paid one first.
4. In Supabase, open Edge Functions and make one named `plan`: paste `supabase/functions/plan/index.ts`, switch off Verify JWT, deploy, then under Secrets add `STRIPE_SECRET_KEY` with the key from Stripe. The key goes there and nowhere else.
5. Agree the terms of sale, refunds and privacy pages. Stripe asks for them, and they are his to approve.
6. Say who gets full access without paying, and say yes to switching it on.

Claude does the rest: checks the new address is the one in `HOMES` in the function (inkitthrough.com, bought 2026-12-24; the `APP_URLS` secret can add another) before step 4, tries it all with Stripe's test key first, turns `PAYWALL_ON` on in the deploy he says yes to, and gives him the two lines to run in the SQL Editor that day:

    select public.plan_give('friend@example.com');   -- one for each tester; or plan_give_everyone() for everyone with an account
    select public.plan_switch(true);

To undo it at once: `select public.plan_switch(false);` opens everything for everyone signed in, and a deploy with the switch off removes the screens.

## With other work

- Deleting an account stops the plan at Stripe before anything goes (`deleteAccount` in `src/cloud.js`). If Stripe does not answer, nothing is deleted. The database also refuses to delete someone whose plan would still renew.
- The privacy policy has to say that Stripe takes the payment, in the same deploy that switches this on.
- Renaming the app: `APP_NAME` in `src/plan-config.js` and `PRODUCT` at the top of the function. Renaming or moving a paid control: its id is in `GATES`.
- The preview copy has no accounts, so the plan can be looked at there with `?paywall=try`: a pretend account, and nothing is charged.

## Checks

- `plan-unit.mjs`: the rules, that the prices agree, and that nothing is left in a build with the switch off.
- `plan-server-unit.mjs`: the SQL and the function against a real PostgreSQL and a Stripe stand-in (`tools/fake-plan.mjs`, `tools/fake-stripe.mjs`).
- `t380-paywall.mjs`: the whole way through on screen (`npm run build:paywall-test`, `INK_DIST=dist-paywall`). `t381-paywall-look.mjs`: the sheet at every screen size, dark and light. `t382-paywall-free-limit.mjs`: a second device on the free plan keeps its own project, the same project changed on two devices is still kept twice, and a link someone sent opens. `t383-paywall-delete.mjs`: deleting an account that pays.
