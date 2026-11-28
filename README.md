# Tiny Levers

The website of Tiny Levers by Kohskay: simple, high-quality apps for Mac, iPhone and iPad. A static Astro site with a
scroll-driven hero, a menu for iOS and for Mac, and a detailed page for each app.

## Features

- A home page with a lever that moves as you scroll, and the brand lines.
- Lists for iOS and for Mac, and one page per app with screenshots, features, details, install steps and a privacy
  summary.
- Complete HTML without JavaScript; the script only adds motion. Reduced motion shows the finished picture.
- Search readiness: a page title and description for every page, canonical links, `robots.txt`, `sitemap.xml`,
  Open Graph images and `SoftwareApplication` structured data.
- Optional, cookieless Cloudflare Web Analytics, off unless a token is set.

## Getting started

Requires Node 22 or newer.

```bash
npm install
npm run dev      # http://localhost:4321
```

Copy `.env.example` to `.env` to set the site address and the optional analytics and verification tokens.

## Quality checks

```bash
npm run format:check   # Prettier
npm run check          # astro check (types)
npm test               # builds, then checks dist/ against the search checklist
```

## Deploying

Cloudflare Pages serves `dist/`; the build command is `npm run build` and the output directory is `dist`. The steps
only the owner can do are in [docs/launch.md](docs/launch.md).

## Licence and name

GPL-3.0; see `LICENSE`. Copyright (c) 2026 Kosuke Satake. Tiny Levers is the official name of this project; forks use another name. Third-party notices are in
[THIRD_PARTY.md](THIRD_PARTY.md). The site was built with the help of AI (Claude, by Anthropic, through Claude Code);
design, review and testing are by Kosuke Satake. Anthropic does not endorse it.
