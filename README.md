# Tiny Levers

The website of Tiny Levers by Kohskay: simple, high-quality apps for Mac, iPhone and iPad. A static Astro site with a
scroll-driven hero, a menu for iOS and for Mac, and a detailed page for each app.

## Features

- A home page with a lever that moves as you scroll, a lever you can play with (move the fulcrum), and each app with its own screens.
- Lists for iOS and for Mac, and for each app a page with its screens and a small demo, features, questions, details
  and install steps, plus its own privacy policy and support page (usable as the App Store URLs).
- Android pages: a hub and, for each app that has an Android version, a page with its APK from GitHub Releases, how to
  install and check it, what Android is asked for, and the privacy statement of the Android repository.
- About, support, press kit, privacy, cookies, terms and sitemap pages.
- Complete HTML without JavaScript; the script only adds motion. Reduced motion shows the finished picture.
- Search readiness: a page title and description for every page, canonical links, `robots.txt`, `sitemap.xml`,
  Open Graph images and `SoftwareApplication` structured data.
- Measurement with consent: Google Analytics 4 (Consent Mode v2), Microsoft Clarity and cookieless Cloudflare Web
  Analytics, each off unless its id is set; a consent banner that asks first in the EEA, the UK and Switzerland.
- Facts that are checked: `npm run facts` compares versions, releases, licences and settings with GitHub.

## Getting started

Requires Node 22 or newer.

```bash
npm install
npm run dev      # http://localhost:4321
```

Copy `.env.example` to `.env` to set the site address and the optional measurement and verification ids.

## Quality checks

```bash
npm run format:check   # Prettier
npm run check          # astro check (types)
npm run facts          # the site against GitHub and the local repositories
npm test               # builds twice, then checks the output against the search, Android and consent checklists
```

## Deploying

Cloudflare Pages serves `dist/`; the build command is `npm run build` and the output directory is `dist`. The steps
only the owner can do are in [docs/launch.md](docs/launch.md).

## Licence and name

GPL-3.0; see `LICENSE`. Copyright (c) 2026 Kosuke Satake. Tiny Levers is the official name of this project; forks use another name. Third-party notices are in
[THIRD_PARTY.md](THIRD_PARTY.md). The site was built with the help of AI (Claude, by Anthropic, through Claude Code);
design, review and testing are by Kosuke Satake. Anthropic does not endorse it.
