// @ts-check
import { copyFile } from 'node:fs/promises';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// The public address of the site. It must match the Cloudflare Pages project name once that exists;
// override it for a build with SITE_URL (for example a preview deployment).
const site = process.env.SITE_URL || 'https://tinylevers.pages.dev';

// The search consoles are often given "sitemap.xml" by habit. The sitemap integration writes sitemap-0.xml
// and an index, so the one file of pages is also served at the plain address.
const plainSitemap = {
  name: 'plain-sitemap',
  hooks: {
    'astro:build:done': ({ dir }) =>
      copyFile(new URL('sitemap-0.xml', dir), new URL('sitemap.xml', dir)),
  },
};

export default defineConfig({
  site,
  trailingSlash: 'always',
  build: { format: 'directory' },
  integrations: [sitemap({ filter: (page) => !page.includes('/other-ways/') }), plainSitemap],
  devToolbar: { enabled: false },
});
