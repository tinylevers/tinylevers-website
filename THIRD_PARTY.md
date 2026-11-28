# Third-party notices

The site ships its own HTML, CSS and one small script. No code, font, icon or image from another project is copied
into the output. The licences below were checked on 2026-11-23 against the installed packages.

## Used to build the site (not part of the output)

| Package                         | Version    | Licence    | Use                                                                          |
| ------------------------------- | ---------- | ---------- | ---------------------------------------------------------------------------- |
| astro                           | 5.18       | MIT        | Static site generator                                                        |
| @astrojs/sitemap                | 3.7        | MIT        | Generates `sitemap-index.xml`                                                |
| @astrojs/check                  | 0.9        | MIT        | Type checking of `.astro` files                                              |
| typescript                      | 5.9        | Apache-2.0 | Type checking                                                                |
| prettier, prettier-plugin-astro | 3.10, 0.14 | MIT        | Formatting                                                                   |
| sharp                           | 0.34       | Apache-2.0 | Turns screenshots into WebP at build time; draws the icons and social images |

All 338 installed packages (dependencies of the above) are under MIT, ISC, Apache-2.0, BSD, BlueOak, CC0, 0BSD or
Python-2.0, with one exception:

- `@img/sharp-libvips-darwin-arm64` (libvips, built for macOS on Apple silicon): **LGPL-3.0-or-later**. It is the
  image library inside `sharp`, loaded as a separate shared library at build time only. It is not linked into, copied
  into or shipped with the site, and the images it produces are not derivative works of it. If this is not wanted,
  set `image: { service: passthrough }` in `astro.config.mjs` (screenshots are then served as they are, larger) and
  draw the social images another way.

## In the output

- The apps' own icons and screenshots, from their repositories (GPL-3.0, by the same author).
- Measurement scripts, each loaded from its provider only when its id is set in the build environment, and the
  Google and Microsoft ones only after consent; none is bundled and all are off by default: Google Analytics 4
  (`googletagmanager.com`), Microsoft Clarity (`clarity.ms`) and Cloudflare Web Analytics
  (`static.cloudflareinsights.com`). Their terms are those of the providers; the privacy and cookie pages describe
  what they collect.
- Fonts: none. The pages use the system font stack.
