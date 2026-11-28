# Launch steps

Everything here is outward-facing, so each step needs the owner's own action or go. The site builds and passes its
tests without any of it.

## 1. Create the Cloudflare Pages project

- Cloudflare dashboard, Workers & Pages, Create, Pages, connect the GitHub repository (or upload `dist/` with
  `wrangler pages deploy dist`).
- Project name: `tinylevers`, so the address is `https://tinylevers.pages.dev` (check that the name is free; if it is
  not, set `SITE_URL` to the address Cloudflare gives).
- Build command `npm run build`, output directory `dist`, Node 22 or newer.
- Environment variable `SITE_URL` = the real address, so canonical links, the sitemap and `robots.txt` match it.

## 2. Make the site visible to search engines

The checklist from the plan, and where each item stands:

| Item                                                                                    | State                                                                                                                                               |
| --------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| One address per app (`/mantissa/`, `/routeline/`, `/kitbag/`, `/tapdeck/`, `/paddock/`) | Done                                                                                                                                                |
| A page-specific title and description                                                   | Done, tested                                                                                                                                        |
| Body text as static HTML                                                                | Done, tested                                                                                                                                        |
| Real screenshots with descriptive file names, alt text and surrounding text             | iPhone apps: done. Mac apps: no screenshots yet (see below)                                                                                         |
| canonical, robots.txt, sitemap.xml, SoftwareApplication data                            | Done, tested                                                                                                                                        |
| Google Search Console                                                                   | Needs you: add the property, copy the tag value into `PUBLIC_GOOGLE_SITE_VERIFICATION`, redeploy, verify, then request indexing with URL inspection |
| Bing Webmaster Tools                                                                    | Same, with `PUBLIC_BING_SITE_VERIFICATION` (it can import from Search Console)                                                                      |
| Links from existing places                                                              | Needs the site to be live: the GitHub organization profile and each repository README, the personal sites                                           |

Submit `https://<site>/sitemap-index.xml` in both tools.

## 3. Analytics

The site is built to be countable without cookies:

- Cloudflare Web Analytics: Cloudflare dashboard, Analytics & Logs, Web Analytics, add the site, copy the token into
  `PUBLIC_CF_BEACON_TOKEN`, redeploy. It counts page views, referrers, countries and browsers without cookies or
  fingerprinting, so no consent banner is needed. The privacy page changes with the setting.
- Search Console and Bing show what people searched for and which pages appeared.
- Anything that would follow people across sites or need a consent banner is left out on purpose: the apps promise
  "no ads, no accounts, no analytics", and the site should not contradict them.

## 4. Open items

- Mac screenshots for Tapdeck and Paddock (the pages use a diagram and the icon states for now). They come with each
  Mac app's next update.
- The GitHub organization is still `kosuke-apps`. When it is renamed to `tinylevers`, change `githubOrg` in
  `src/data/site.ts`, rebuild, and run `npm test`.
- Releases: Routeline and Kitbag have no published release yet, so their pages link to the repository.
- A Japanese version (`/ja/`) is not built; the structure leaves room for it.
