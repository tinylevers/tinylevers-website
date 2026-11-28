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

clarity.microsoft.com: create a project for the site, copy the project id into `PUBLIC_CLARITY_PROJECT_ID`. It
records heatmaps and sessions only for visitors who accept "Session replay".

## 4. Cloudflare Web Analytics

Cloudflare dashboard, Analytics & Logs, Web Analytics, add the site, copy the token into `PUBLIC_CF_BEACON_TOKEN`.
It counts page views without cookies, so it needs no consent.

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

- Mac screenshots and a short recording for Tapdeck and Paddock: the pages use an illustration (marked as one) until
  the real files exist.
- The GitHub organization is still `kosuke-apps`. When it is renamed to `tinylevers`, change `githubOrg` in
  `src/data/site.ts`, rebuild, and run `npm run facts` and `npm test`.
- Routeline and Kitbag have no published release, so their pages say "Coming soon" and link to the repository.
- A support e-mail address: `supportEmail` in `src/data/site.ts` is empty, so the support pages point to GitHub
  only. App Store Connect may ask for a contact address for support.
- A Japanese version (`/ja/`) is not built; the structure leaves room for it.
