# Tiny Levers website

The public website of Tiny Levers: the brand and product pages of the Mac, iPhone and iPad apps. Workspace rules are
in `~/Developer/AGENTS.md`, the rules for all sites in `~/Developer/Projects/Website/AGENTS.md`; this file adds what
is specific to this site.

## Product

- Purpose: the brand home of the apps ("Tiny Levers by Kohskay"): visual impact like an Apple product page, a menu for
  iOS and for Mac with the list of apps, and a detailed page for each app. It must be found in search, it is measured
  (visits, who reads what), and it provides the URLs the App Store needs (marketing, privacy policy, support).
- Intended users: people looking for a small, simple app of this kind, people who reach it from the GitHub
  organization, the READMEs and the author's other sites, and App Store visitors.
- Core journey: land on the home page, pick an app from the menu or the cards, see what it looks like at a
  glance, download from GitHub Releases or read the source.
- Out of scope: accounts, comments, a blog, paid downloads. The only form is the support form (no e-mail address is
  published).

## Brand

- The apps' brand is **Tiny Levers** (chosen 2026-11-23; checked against the App Store in the US and Japan, the US trademark search, GitHub, domain names and the web, with no conflict found).
  **Kohskay** is the umbrella and signature ("Tiny Levers by Kohskay"); it is also used for other kinds of work, so it
  stays out of the apps' brand.
- The brand lines, all chosen by the user (`src/data/site.ts`, `LINES`): "Small tools. Remarkable possibilities."
  (hero), "Less to think about. More you can do." (calm statement), "Every detail matters. Every detail, considered."
  (detail statement), "Great software. Nothing extra. The little things make it better." (closing).
- The idea of the mark and the hero is a lever: a small push on the long arm moves a heavy load with the short arm. The
  lever is a **bell crank**, an L-shaped lever turned on an amber pivot (the L is also the L of Levers); the hero turns
  one as you scroll and slides a block along a shelf (geometry in `src/lib/crank.mjs`). It replaced a seesaw (a beam on a
  triangle) on 2026-11-29, because another small-software brand uses exactly that seesaw. Do not draw a seesaw, and
  keep the look apart from it (a dark page with a geometric headline and a lever on a triangle). The name stays.
- The look: a dark canvas, an amber accent, one glow colour per app taken from its icon, real screenshots in device
  frames, and as few words as possible. The user's direction: graphic, interactive, understood at a glance.

## Content rules

- Every sentence about an app comes from its README or PRIVACY.md and is stated for the **published** version.
  Nothing is written that cannot be backed up and nothing that does not mean anything.
- `src/data/app-facts.json` holds what can be checked: the latest release, the licence (what the repository's licence
  file says today), the minimum system, the status. `npm run facts` compares it with GitHub and the local clones, and
  fails when it is wrong. Run it before every deploy. (It caught the licence: all five public repositories are MIT
  today; the GPL-3.0 change exists only in unpushed local commits.)
- The iPhone and iPad apps (Mantissa, Routeline, Kitbag) are coming to the App Store and are also released as an unsigned
  .ipa on GitHub Releases that the user signs with their own Apple ID (the user's decision, 2026-11-29; an earlier
  "App Store only" was the management thread's, not the user's). The app page, which is the App Store's marketing page,
  says "App Store: coming soon" and carries one link, "Other ways to get <app>", to `/<slug>/other-ways/` (not indexed,
  not in the sitemap). That page holds the unsigned .ipa, the steps to sign it and the building from source. The names
  of other ways to install stay off every page App Review may open (the app, support and privacy pages; Apple guideline
  2.3.10), and a test enforces it. `APP_STORE_IDS` (`src/data/apps.ts`) turns on the App Store button when an id is
  set. An app without a release says "Coming soon". The Mac apps (Tapdeck, Paddock) are GitHub Releases with a .dmg.
- The privacy page of each app is the repository's PRIVACY.md, copied unchanged by `npm run sync:privacy`.
- The Android versions (Mantissa, Routeline, Kitbag) are separate repositories, `<App>-Android`, with their own releases,
  and are not in a store: the page links the APK on GitHub Releases. Their facts are in `src/data/android-facts.json`
  (read from GitHub like the others, plus the APK's size and the permissions of the released manifest); their words
  are in `src/data/android.ts`, from each repository's README, PRIVACY.md and release notes. Say only what they say:
  checked on an emulator, never "tried on a real device" until a repository says so; Routeline carries the
  City of Madison and OpenStreetMap credits and the notice that it is independent. The Android pages are
  `/android/`, `/<slug>/android/` and `/<slug>/android/privacy/` (the privacy text is the repository's statement at
  the release's tag: `npm run sync:privacy -- --android`). The pages an app store reviewer may open (an app's page,
  its privacy and support pages, its other-ways page) never name Android and leave out the footer's Android column
  (`storeFacing` in `Base.astro`; Apple guideline 2.3.10); a test enforces it. Links on the Android pages go only to
  the Android repositories.
- The Mac pages use screenshots the user took (Tapdeck: mixer and the two recording tabs; Paddock: the menu off and on),
  copied unchanged into `src/assets/apps/<slug>/`. Nothing personal may be visible in them (no other app's name or
  icon, no user name, no folder names). The drawn "Illustration" sections (signal flow, menu bar icon states) stay
  below them, marked as illustrations.
- The site never names another app as a model or competitor, and does not talk about other companies' products
  beyond what an app works with.

## Technical context

- Stack: Astro 5 (static output, no adapter), TypeScript, plain CSS, no UI framework, no web fonts (system font
  stack). Astro 5 matches the other Astro sites in the workspace; Astro 7 exists but is not used.
- Runtime and package manager: Node 24 and npm. Dependencies live in `node_modules/` inside this folder only.
- Hosting: Cloudflare Pages (free), at `https://tinylevers.pages.dev` once the Pages project exists. No domain is
  bought. `SITE_URL` (env) must match the real address.
- Architecture:
  - `src/data/site.ts`: brand constants, brand lines, the GitHub organization name (`githubOrg`), the support e-mail
    (empty), and the measurement ids read from the environment.
  - `src/data/android.ts` and `src/data/android-facts.json`: the Android versions of the apps (see Content rules).
  - `src/data/apps.ts` and `src/data/app-facts.json`: the apps. `listed: false` keeps a public repository off the
    site (NotchShelf and SpellBar are public but not listed on purpose).
  - `src/content/privacy/<slug>.md`: the apps' privacy statements (synced, never edited by hand).
  - `src/assets/apps/<slug>/`: each app's icon and screenshots, copied from its repository.
  - `src/layouts/Base.astro`: head (title, description, canonical, Open Graph, JSON-LD, verification tags, manifest),
    skip link, navigation, footer, consent banner.
  - `src/components/`: `Nav`, `Footer`, `LeverHero` (scroll-driven lever), `LeverToy` (move the fulcrum; geometry in
    `src/lib/lever.ts`), `SupportForm` (shown only with the Turnstile key; handled by `functions/api/support.js`,
    rules in `src/lib/support-core.mjs`), `Phone` (device frame with cycling real screenshots and tilt), `ExactDemo` (Mantissa's typing demo),
    `MenuBarDemo` (Paddock), `SignalFlow` (Tapdeck), `Faq`, `AppCard`, `PlatformPage`, `Analytics` (head tags),
    `Consent` (banner), `MenuBarStates`, `LeverMark`, `AndroidCard`.
  - `src/pages/`: `index`, `ios`, `mac`, `android`, `[slug]/index` (app), `[slug]/privacy`, `[slug]/support`,
    `[slug]/android/index`, `[slug]/android/privacy`, `about`,
    `support`, `press`, `privacy`, `cookies`, `terms`, `sitemap`, `404`, `robots.txt.ts`.
  - `src/scripts/site.ts`: motion (hero lever, lever toy, reveals, tilt, cycling screens, demos). `src/scripts/consent.ts`:
    consent and measurement events. Every page is complete HTML without them.
  - `src/styles/global.css`: tokens and all styles. Hero and closing sections are dark; others follow the system
    light or dark setting.
  - `scripts/`: `make-assets.mjs` and `make-press.mjs` (icons, social images, press files), `make-org-assets.mjs` (the GitHub organization's banner and avatar, run with the folder of app icons), `sync-privacy.mjs`,
    `verify-facts.mjs`, `indexnow.mjs`.
  - `tests/`: `site.test.mjs` (build without tools), `android.test.mjs` (the Android pages, on the same build),
    `tracking.test.mjs` (build with test ids), `facts.test.mjs`, `support.test.mjs`, `helpers.mjs`.
- Measurement: Google Analytics 4 (Consent Mode v2, denied by default), Microsoft Clarity (loaded only after
  consent) and Cloudflare Web Analytics (cookieless). Each is off unless its id is in the build environment. The
  privacy and cookie pages describe exactly what is on. Visitors from the EEA, the UK, Switzerland, or an unknown
  country are asked first. Rules and steps: `docs/launch.md`.
- Constraints: no third-party requests from the pages unless a tool is configured (the tests fail on them); no
  personal values in the output (no local paths, no e-mail address); claims about an app must match its README and
  PRIVACY.md.

## Commands

- Install: `npm install`
- Develop: `npm run dev` (port 4321; the session's preview entry `tiny-levers-site` uses 4331)
- Format: `npm run format` (check with `npm run format:check`)
- Lint: formatting and `astro check` are the linters here; there is no ESLint on purpose (small codebase)
- Type-check: `npm run check`
- Test: `npm test` (runs the unit tests, builds twice, then runs the site, Android and tracking tests)
- Facts: `npm run facts:sync` brings `src/data/app-facts.json` up to date with GitHub (release, licence, minimum system,
  support channels); `npm run facts` checks the site against GitHub and the local clones (needs `gh`);
  `npm run sync:privacy`
- Build: `npm run build` (output in `dist/`); it runs the facts sync first in soft mode, so a build always shows what
  GitHub says and falls back to the stored file when GitHub cannot be read. `npm test` builds without the sync.
- Daily rebuild: `.github/workflows/rebuild.yml` calls a Cloudflare Pages deploy hook (secret `CLOUDFLARE_DEPLOY_HOOK`);
  inert until the repository is on GitHub and the secret is set
- Assets: `npm run assets` after changing the brand or the app list (the output in `public/` is committed)

## Versions and the repository

- The site is versioned like the apps: SemVer `0.MINOR.PATCH` in `package.json`, an annotated tag `vX.Y.Z` on the
  commit, minor for new features and pages, patch for fixes and wording. Tags stay local until the repository is
  published. `v0.1.0` is the first build (the lever, the menus, five app pages); `v0.2.0` adds the demos, measurement and consent, the legal and support pages, the fact checks and the new content rules; `v0.3.0` reads the facts from GitHub at build time, shows the brand lines as scroll-driven pictures, adds the support form and the Mac screenshots, and treats the iPhone apps as App Store only; `v0.4.0` has the bell crank identity, the support form, the other-ways pages and the App Store links; `v0.5.0` adds the Android pages.
- Branches: `feat/…`, `fix/…`, `refactor/…`; the first commits are on `main`. The repository is `tinylevers/tinylevers-website` (renamed
  from `tiny-levers` on 2026-11-29; the local folder keeps its old name until the user renames it). The organization was
  renamed from `kosuke-apps` on 2026-11-28. Nothing is pushed, created on GitHub or deployed without the user's approval; the repository is public by default, and the
  pre-publication checks are `gitleaks`, no personal values, and a licence file (GPL-3.0 for the site's source).

## Adding or changing an app

1. Copy the icon and the screenshots into `src/assets/apps/<slug>/`.
2. Add the entry in `src/data/apps.ts` and in `src/data/app-facts.json`, from the app's README and PRIVACY.md.
3. Add the app to `scripts/make-assets.mjs` and `scripts/sync-privacy.mjs`, then run `npm run assets`,
   `npm run sync:privacy`, `npm run facts` and `npm test`.
4. The menu, the lists, the sitemap, the privacy and support pages and the structured data follow from
   the data.

## Definition of done

- The requested behaviour is complete, including edge and error states.
- `npm run format:check`, `npm run check`, `npm run facts` and `npm test` pass.
- The pages are inspected at desktop and phone widths, in light and dark, with the console free of errors.
- Nothing is pushed, deployed or published without the user's approval.
- Documentation matches what was delivered.
