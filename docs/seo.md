# Search: how the site is made to be found

The goal: show up for the app names and for the things people actually type, such as "madison bus tracker",
and look right in the results. What is built in, what each page targets, and how to measure.

## What is in the site

- One address per app, and per app a privacy page and a support page (`/mantissa/`, `/mantissa/privacy/`,
  `/mantissa/support/`). Each page has its own title (20 to 70 characters) and description (70 to 160), checked by
  the tests.
- Static HTML: every word is in the page without JavaScript, and `robots.txt` allows everything.
- `sitemap-index.xml` for engines and `/sitemap/` for people; canonical links; Open Graph and Twitter images for
  every page (`public/og/`); a favicon in SVG and PNG; a web manifest.
- Structured data: `WebSite`, `Organization` and an `ItemList` of the apps on the home page; `SoftwareApplication`,
  `FAQPage` and `BreadcrumbList` on every app page. An app that has no release does not claim a version, a download
  or an offer (the tests check this).
- Questions and answers on every app page, written the way people ask ("Does it work offline?", "Is it the official
  app?"). They match long search phrases and feed the `FAQPage` data.
- Facts that cannot drift: versions, releases, licence, minimum system and the support channels are checked against
  GitHub and the repositories with `npm run facts`, and the privacy pages are the repositories' own files.
- IndexNow: `scripts/indexnow.mjs` tells Bing and the other IndexNow engines about every page after a deploy.

## What each page is meant to be found for

| Page      | Words people use                                                                                             | Where they are on the page                         |
| --------- | ------------------------------------------------------------------------------------------------------------ | -------------------------------------------------- |
| Routeline | Madison bus tracker, Madison Metro live bus map, Madison bus arrivals, offline bus map                       | title, description, tagline, features, questions   |
| Mantissa  | exact scientific calculator, graphing calculator with exact answers, offline calculator iPhone               | title, description, hero demo, features, questions |
| Kitbag    | student planner app, timetable and GPA app, college deadline reminders                                       | title, description, features, questions            |
| Tapdeck   | route audio between Mac apps, share Mac audio on a call, record one app's audio on Mac, virtual audio device | title, description, features, questions            |
| Paddock   | Ollama menu bar app, turn Ollama off on Mac, local-only Ollama                                               | title, description, features, questions            |

The pages never name another app as a model or a competitor (the workspace rule on provenance), so "alternative to
…" pages are not part of the plan.

## After the first deploy

1. Add the site to Google Search Console and Bing Webmaster Tools (the meta tags come from
   `PUBLIC_GOOGLE_SITE_VERIFICATION` and `PUBLIC_BING_SITE_VERIFICATION`), submit `sitemap-index.xml`, and use URL
   inspection to request indexing of the home page and the five app pages.
2. Run `SITE_URL=<the address> node scripts/indexnow.mjs`.
3. Check the rich results in Search Console (Enhancements) and the Rich Results Test for one app page.
4. Run PageSpeed Insights on the home page and one app page, and fix what it names.

## Getting linked (what moves the ranking most)

Search engines rank a new site by who links to it. The places that cost nothing and are honest:

- The GitHub organization profile and the README of every app repository: link to the app page.
- The author's other sites.
- For Routeline: places where Madison riders ask about the bus, such as local forums and communities, answering
  real questions and following each community's rules about self-promotion.
- The apps' App Store pages, when they exist, link back to the app pages (the marketing URL).

## Measuring

- Search Console: queries, impressions, clicks and positions per page; the words in the table above should appear
  there within weeks.
- Google Analytics and Clarity (when switched on): which pages are read, where people come from, how far they
  scroll, which download and GitHub links they click (events `download`, `github_repo`, `github_org`, `card_open`,
  `deck_open`, `support_*`, `outbound_click`, `scroll_depth`).
- Tag the links you place yourself with `?utm_source=...&utm_medium=...&utm_campaign=...` so Analytics can tell
  them apart.
