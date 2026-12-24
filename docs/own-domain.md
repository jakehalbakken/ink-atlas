# inkitthrough.com

The app at its own address, next to the GitHub Pages one. Open since 2026-12-24 (05:32 UTC), on Jake's yes. The steps below are done and kept for the record.

## How it works

1. A push to `main` runs `.github/workflows/domain.yml`. It builds the app for the root of a domain (`npm run build:domain`), with the account settings GitHub already holds, and checks the result (`tools/check-domain-build.mjs`: whole, no `/ink-atlas/` left in it, no file over Cloudflare's 25 MB).
2. It puts the files on the branch `inkitthrough-site`, one commit replaced each time, and sends nothing when the build has not changed.
3. Cloudflare watches that one branch and serves the files (`hosting/wrangler.jsonc`, `hosting/_headers`, `hosting/404.html`). No key is copied anywhere: Cloudflare gets the files, not the settings.

GitHub Pages (`deploy.yml`) is a separate workflow and does not change. Never add inkitthrough.com as the Pages custom domain: that sends the old address to the new one, and saves kept on a device belong to the old address.

## Turning it on

1. (Jake) In Cloudflare, Compute, Workers & Pages, Create application, From Git repository, **Connect GitHub**: sign in to GitHub as `jakehalbakken`, choose **Only select repositories** and `ink-atlas`, approve. This publishes nothing.
2. (Jake's yes) Merge to `main`. The first run makes the `inkitthrough-site` branch.
3. Make a Worker named `inkitthrough` and connect the repository to it with the branch `inkitthrough-site`, no build command, deploy command `npx wrangler deploy`, preview builds off. Cloudflare starts on `main` unless told, so set the branch before the first build: if the import screen has no branch choice, start from Hello World, then Settings, Build. Turn its workers.dev address off.
4. A push to `inkitthrough-site` starts a Cloudflare build by itself (seen 2026-12-24, about 50 seconds), and publishing again keeps the custom domain (seen the same day with Retry build). Connecting the repository does not start a first build: it needs one push, and the workflow sends nothing when the build has not changed.
5. (Jake's yes, this is the public moment) Settings, Domains & Routes, add the custom domain `inkitthrough.com`. Cloudflare makes the DNS record and the certificate.
6. SSL/TLS, Edge Certificates: **Always Use HTTPS** on. Rules: send `www.inkitthrough.com` to `https://inkitthrough.com` with a redirect rule and a proxied `A` record for `www` to `192.0.2.1`, Cloudflare's own placeholder. Both matter because `http://` and `www` are other addresses to a device, with their own empty saves.
7. Caching: Browser Cache TTL on **Respect Existing Headers**, so a new version is seen at once.
8. Look at it for real: `/` and `/sw.js` say `max-age=0`, a wrong address gives 404, sign in, open a sent link, open it with no internet, add it to the home screen. After the next deploy, check the custom domain is still attached.

## What is in Jake's Cloudflare account

The Worker `inkitthrough` (repository `ink-atlas`, branch `inkitthrough-site`, previews and workers.dev off), its custom domain, the redirect rule from `www`, email routing for `hello@inkitthrough.com`, and a build token Cloudflare made for itself ("Workers Builds - 2026-12-23 21:09"). That token can change every Worker and store in the account, the Castle ones included, so whoever can push to `inkitthrough-site` can too: keep write access to this repository to Jake.

## Accounts

The server is the same one, so an account made at either address works at both. Password sign-in needs no change to Supabase. Emails are codes to type, not links, so the Site URL and Redirect URLs matter only if a template keeps a link in it; point them at `https://inkitthrough.com/` when emails are set up, and keep the old address in the list.

## Bringing work over

A device keeps saves per address, so the new address opens empty on a device that has work at the old one. Nothing is moved or removed by itself, and the old address keeps working with its own copy. Two ways over, both checked by `t390-own-address.mjs` tattoo by tattoo:

- **Account:** at the old address the line under the app's name reads Saved to your account, then sign in at the new address and open the project. Each project on the Projects shelf goes too: the box when signing in adds all of them, and afterwards, open one and tap the line under the name.
- **File:** Share, Back up project at the old address, then Share, Open a backup file at the new one. One project a file.

What stays on the device at the old address: the face photo, a body scan, unfinished Clean up drafts, earlier saves, and what the app remembers of Procreate files sent out and not yet brought back. Bring back open Procreate work before switching. Home screen icons keep opening the address they were made from. Links already sent keep working at the old address.

## Forgotten-password emails (proposal, not set up)

The app already has the screens (Forgot your password? Email me a code). What is missing is a sender, since Supabase's own only writes to its project's team. Two ways, both sending from `inkitthrough.com`:

| | Resend | Cloudflare Email Sending |
|---|---|---|
| Cost | Free for 3,000 a month, 100 a day | 3,000 a month inside the paid Workers plan already on this Cloudflare account, then $0.35 per 1,000 |
| Jake's part | Make a Resend account, then approve Cloudflare and Supabase, no key to paste | Make a key in Cloudflare and paste it into Supabase |
| State | Settled, with a Supabase connection of its own | Sending by SMTP is in beta since June 2026 |

Pick: Resend, because no key is handled by hand. After it: put the code (`{{ .Token }}`) in the Magic Link and Confirm signup templates, set the repository variable `SUPABASE_EMAIL_CODES` to `1`, and test with an address that is not on the Supabase team. Supabase then sends about 25 to 30 an hour until the limit is raised. Turning on Confirm email, so nobody can sign up with someone else's address, comes after that is proven.
