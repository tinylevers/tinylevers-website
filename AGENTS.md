# Tiny Levers website

The public website of Tiny Levers: the brand and product pages of the Mac, iPhone and iPad apps. Workspace rules are
in `~/Developer/AGENTS.md`, the rules for all sites in `~/Developer/Projects/Website/AGENTS.md`; this file adds what
is specific to this site.

## Product

- Purpose: the brand home of the apps ("Tiny Levers by Kohskay"): visual impact like an Apple product page, a menu for
  iOS and for Mac with the list of apps, and a detailed page for each app. It must be found in search.
- Intended users: people looking for a small, simple app of this kind, and people who reach it from the GitHub
  organization, the READMEs and the author's other sites.
- Core journey: land on the home page, pick an app from the menu or the cards, read its page, download from GitHub
  Releases or read the source.
- Out of scope: accounts, forms, comments, a blog, paid downloads, any third-party script apart from the optional
  Cloudflare Web Analytics beacon.

## Brand

- The apps' brand is **Tiny Levers** (chosen 2026-11-23; name checks in `Environments/Claude/Logs/2026-11-23_name-check-Tiny-Levers/`).
  **Kohskay** is the umbrella and signature ("Tiny Levers by Kohskay"); it is also used for other kinds of work, so it
  stays out of the apps' brand.
- The brand lines, all chosen by the user (`src/data/site.ts`, `LINES`): "Small tools. Remarkable possibilities."
  (hero), "Less to think about. More you can do." (calm statement), "Every detail matters. Every detail, considered."
  (detail statement), "Great software. Nothing extra. The little things make it better." (closing).
- The idea of the mark and the hero is a lever: a small push on the long arm lifts a heavy load on the short arm.

## Technical context

- Stack: Astro 5 (static output, no adapter), TypeScript, plain CSS, no UI framework, no web fonts (system font
  stack). Astro 5 matches the other Astro sites in the workspace; Astro 7 exists but is not used.
- Runtime and package manager: Node 24 and npm. Dependencies live in `node_modules/` inside this folder only.
- Hosting: Cloudflare Pages (free), at `https://tinylevers.pages.dev` once the Pages project exists. No domain is
  bought. `SITE_URL` (env) must match the real address; it feeds canonical links, the sitemap and `robots.txt`.
- Architecture:
  - `astro.config.mjs`: site address, trailing slash, sitemap integration.
  - `src/data/site.ts`: brand constants, brand lines, the GitHub organization name (`githubOrg`; change it in this one
    place when `kosuke-apps` is renamed to `tinylevers`).
  - `src/data/apps.ts`: the apps. Every sentence is taken from the app's own README or PRIVACY.md. `listed: false`
    keeps a public repository off the site (NotchShelf and SpellBar are public but not listed on purpose).
  - `src/assets/apps/<slug>/`: each app's icon and screenshots, copied from its repository (`docs/`); Astro turns
    them into WebP at build time.
  - `src/layouts/Base.astro`: the head (title, description, canonical, Open Graph, JSON-LD, verification tags,
    analytics), the skip link, navigation and footer.
  - `src/components/`: `Nav` (flyouts on desktop, `<details>` menu on phones, both work without JavaScript),
    `LeverHero` (the scroll-driven lever), `AppCard`, `PlatformPage`, `SignalFlow` (Tapdeck's diagram),
    `MenuBarStates` (Paddock's icon states), `Analytics`, `Footer`, `LeverMark`.
  - `src/pages/`: `index`, `ios`, `mac`, `[slug]` (one page per listed app), `about`, `privacy`, `404`, `robots.txt.ts`.
  - `src/scripts/site.ts`: the only client script (reveals, the hero lever, the sticky screen showcase). Every page
    is complete HTML without it; reduced motion shows the finished picture.
  - `src/styles/global.css`: tokens and all styles. Hero and closing sections are always dark; other sections follow
    the system light or dark setting.
  - `scripts/make-assets.mjs`: favicon, touch icon and the social images in `public/` (run `npm run assets`).
  - `tests/site.test.mjs`: checks `dist/` against the search checklist.
- Constraints: no third-party requests from the pages (the tests fail on them); no personal values in the output (no
  local paths, no e-mail address); claims about an app must match its README and PRIVACY.md.

## Commands

- Install: `npm install`
- Develop: `npm run dev` (port 4321; the session's preview entry `tiny-levers-site` uses 4331)
- Format: `npm run format` (check with `npm run format:check`)
- Lint: formatting and `astro check` are the linters here; there is no ESLint on purpose (small codebase)
- Type-check: `npm run check`
- Test: `npm test` (builds, then runs `tests/site.test.mjs`)
- Build: `npm run build` (output in `dist/`)
- Assets: `npm run assets` after changing the brand or the app list (the output in `public/` is committed)

## Adding or changing an app

1. Copy the icon and the screenshots into `src/assets/apps/<slug>/`.
2. Add the entry in `src/data/apps.ts` from the app's README and PRIVACY.md (`listed: true`).
3. Add the app to `scripts/make-assets.mjs` and run `npm run assets`, then `npm test`.
4. The menu, the lists, the sitemap and the structured data follow from the data.

## Launch steps that only the user can do

See `docs/launch.md`: create the Cloudflare Pages project, set the environment variables, verify the site in Google
Search Console and Bing Webmaster Tools, turn on Web Analytics, and link to the site from the other places.

## Definition of done

- The requested behaviour is complete, including edge and error states.
- `npm run format:check`, `npm run check` and `npm test` pass.
- The pages are inspected at desktop and phone widths, in light and dark, with the console free of errors.
- Nothing is pushed, deployed or published without the user's approval.
- Documentation matches what was delivered.
