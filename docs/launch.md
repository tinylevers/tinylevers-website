# Launch steps

Everything here is outward-facing or happens in your accounts, so each step needs your own action or go. The site
builds and passes its tests without any of it.

## 0. Before every deploy

```bash
npm run facts    # the site against GitHub and the local repositories; must say 0 failures
npm test         # builds twice (without and with test tracking ids) and runs both test files
```

If an app's PRIVACY.md changed, run `npm run sync:privacy` first. If a release was published, change `release` in
`src/data/app-facts.json` (and the licence there if the repository's licence changed), then `npm run facts`.

## 1. Create the Cloudflare Pages project

- Cloudflare dashboard, Workers & Pages, Create, Pages, connect the GitHub repository (or upload `dist/` with
  `wrangler pages deploy dist`).
- Project name `tinylevers`, so the address is `https://tinylevers.pages.dev` (check that the name is free; if it is
  not, set `SITE_URL` to the address Cloudflare gives).
- Build command `npm run build`, output directory `dist`, Node 22 or newer.
- Environment variables (Settings, Variables and secrets; none is a secret): `SITE_URL`, and the ids in steps 2 to 4.

## 2. Google Analytics 4

1. analytics.google.com: create an account and a property ("Tiny Levers"), add a Web data stream for the site
   address, and copy the Measurement ID (`G-XXXXXXXXXX`) into `PUBLIC_GA_MEASUREMENT_ID`.
2. Admin, Data collection and modification, Data retention: set event data retention to 14 months (the longest;
   the privacy page says "at most 14 months").
3. Admin, Data collection: turn on Google signals if you want age, gender and interest reports. They are filled only
   from visitors who accept "Audience insights", and the privacy page describes this.
4. Admin, Product links: link Search Console, so queries show beside the visits.
5. Mark `download` and `github_repo` as key events (Admin, Events), so the downloads are counted as conversions.

## 3. Microsoft Clarity

Created 2026-11-29. The project id is `zlagwar6ug`; the GA4 measurement id is `G-3108VYXMVJ` (both are public: they are in the page source). Set them in the Pages project as `PUBLIC_CLARITY_PROJECT_ID` and `PUBLIC_GA_MEASUREMENT_ID`.

clarity.microsoft.com: create a project for the site, copy the project id into `PUBLIC_CLARITY_PROJECT_ID`. It
records heatmaps and sessions only for visitors who accept "Session replay".

## 4. Cloudflare Web Analytics

The Pages project's Web Analytics switch (Workers & Pages, the project, Settings) makes Cloudflare add its own beacon to every
page. It uses no cookies and no other storage, so it needs no consent. The user decided on 2026-11-29 to keep it on, the apps'
privacy pages included (the apps' threads asked for none there; they set no cookies and carry no GA4, Clarity or banner).
Cloudflare adds it at the edge whatever a page says (a `no-transform` header does not stop it, tried 2026-11-29).

With it on, set `PUBLIC_CF_BEACON_TOKEN=auto` so that the privacy and cookie pages describe it (the site then adds no
script of its own). A token from "Add a site" is for a domain of your own; it does not work on a `pages.dev` address. If
the browser console shows a CORS error from `cloudflareinsights.com`, look at the Web Analytics dashboard: with no data
there, the beacon is not working on this address and the switch can be turned off. Check with
`curl -s https://<address>/mantissa/privacy/ | grep -c cloudflareinsights` (1 when the switch is on, 0 when off).

## 4b. Support form (no e-mail address on the site)

The support pages can show a form instead of an address. A message goes to a Cloudflare Pages Function
(`functions/api/support.js`), which checks Cloudflare Turnstile and mails it to you through Resend. All are free.

1. Cloudflare dashboard, Turnstile, add a widget for the site address. Copy the **site key** into
   `PUBLIC_TURNSTILE_SITE_KEY` (a build variable) and the **secret key** into a Pages secret `TURNSTILE_SECRET`.
2. resend.com: create an account, then an API key with "sending access". Put it in a Pages secret `RESEND_API_KEY`.
   Without a domain of your own, Resend lets its own test sender (shown in Resend's quickstart) send only to the
   e-mail address of the Resend account, so set the Pages secret `SUPPORT_TO` to that address. It is never in the
   repository or the HTML. Set the variable `SUPPORT_FROM` to that test sender, written as
   `Tiny Levers <sender address>` (with a domain of your own later, use an address on it).
3. Redeploy. Send a test message from `/mantissa/support/` and check that it arrives; replies go to the address the
   visitor typed, if they typed one.
4. The privacy policy page describes the form only when the site key is set.

App Store Connect: the Support URL is `/<slug>/support/`; App Review contact details (name, e-mail, phone) are
entered in App Store Connect and are not public. Trader status under the EU Digital Services Act decides whether an
address, phone number and e-mail are shown publicly on EU product pages (see the answer in the session log).

## 5. How the consent works

- Google Analytics starts with every kind of storage denied. Visitors from the EEA, the UK and Switzerland, or whose
  country cannot be told, are asked first, and nothing is measured with cookies until they accept.
- Elsewhere, statistics and session replay start on and the banner offers the choice at once; audience insights
  stay off until the visitor agrees, everywhere.
- The choice is the first-party cookie `tl_consent` (180 days); "Cookie settings" in the footer reopens it.
- The country comes from Cloudflare's `/cdn-cgi/trace`, which exists once the site is on Cloudflare. On the local
  preview it is missing, so the banner always asks first.

## 6. Make the site visible to search engines

See `docs/seo.md`. The short list: Search Console and Bing verification (`PUBLIC_GOOGLE_SITE_VERIFICATION`,
`PUBLIC_BING_SITE_VERIFICATION`), submit `sitemap-index.xml`, run `scripts/indexnow.mjs`, then link to the site from
the places in the same document.

## 7. Open items

- Mac screenshots are in (Tapdeck, Paddock). A short screen recording of each is still wanted; the pages work without.
- The GitHub organization is `tinylevers` (renamed from `kosuke-apps` on 2026-11-28; the old address redirects).
  To change it again, change `githubOrg` in `src/data/site.ts`, rebuild, and run `npm run facts` and `npm test`.
- Routeline and Kitbag have no published release, so their pages say "Coming soon" and link to the repository.
- No support e-mail address is published (`supportEmail` stays empty): the support pages use the form above.
- A Japanese version (`/ja/`) is not built; the structure leaves room for it.
