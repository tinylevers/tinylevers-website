// Checks the built site in dist/ against the launch checklist: one address per app, a title and a
// description per page, static HTML, alt text, canonical, robots.txt, sitemap.xml and structured data.
// Run with `npm test` (it builds first).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const SITE_URL = (process.env.SITE_URL || 'https://tinylevers.pages.dev').replace(/\/$/, '');
const APPS = ['mantissa', 'routeline', 'kitbag', 'tapdeck', 'paddock'];

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });
}

const htmlFiles = walk(dist).filter((f) => f.endsWith('.html'));
const pages = htmlFiles.map((file) => {
  const rel = path.relative(dist, file).replaceAll(path.sep, '/');
  const urlPath =
    rel === 'index.html'
      ? '/'
      : rel === '404.html'
        ? '/404/'
        : `/${rel.replace(/index\.html$/, '')}`;
  return { file, rel, urlPath, html: readFileSync(file, 'utf8'), is404: rel === '404.html' };
});

const attr = (html, re) => (html.match(re) || [])[1];
const decode = (s = '') =>
  s
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');

test('every app has its own address', () => {
  for (const slug of APPS) {
    assert.ok(existsSync(path.join(dist, slug, 'index.html')), `missing /${slug}/`);
  }
  for (const p of ['ios', 'mac', 'about', 'privacy']) {
    assert.ok(existsSync(path.join(dist, p, 'index.html')), `missing /${p}/`);
  }
});

test('each page has a title of 20 to 70 characters and a description of 70 to 160', () => {
  for (const page of pages) {
    const title = decode(attr(page.html, /<title>([^<]*)<\/title>/));
    const description = decode(attr(page.html, /<meta name="description" content="([^"]*)"/));
    assert.ok(
      title && title.length >= 20 && title.length <= 70,
      `${page.urlPath}: title length ${title?.length} (${title})`,
    );
    assert.ok(
      description && description.length >= 70 && description.length <= 160,
      `${page.urlPath}: description length ${description?.length}`,
    );
  }
});

test('titles and descriptions are unique', () => {
  const titles = pages.map((p) => attr(p.html, /<title>([^<]*)<\/title>/));
  const descriptions = pages.map((p) => attr(p.html, /<meta name="description" content="([^"]*)"/));
  assert.equal(new Set(titles).size, titles.length, 'duplicate titles');
  assert.equal(new Set(descriptions).size, descriptions.length, 'duplicate descriptions');
});

test('canonical is absolute and matches the page address', () => {
  for (const page of pages.filter((p) => !p.is404)) {
    const canonical = attr(page.html, /<link rel="canonical" href="([^"]*)"/);
    assert.equal(canonical, `${SITE_URL}${page.urlPath}`, `${page.urlPath}: canonical`);
  }
});

test('exactly one h1 per page, and the page is static HTML with text in it', () => {
  for (const page of pages) {
    const count = (page.html.match(/<h1[\s>]/g) || []).length;
    assert.equal(count, 1, `${page.urlPath}: ${count} h1`);
    const text = page.html
      .replace(/<script[\s\S]*?<\/script>/g, '')
      .replace(/<style[\s\S]*?<\/style>/g, '')
      .replace(/<[^>]+>/g, ' ');
    assert.ok(
      text.replace(/\s+/g, ' ').length > 300,
      `${page.urlPath}: too little text without JavaScript`,
    );
    assert.match(page.html, /<html lang="en"/, `${page.urlPath}: lang`);
  }
});

test('every image has alt text attribute and a size', () => {
  for (const page of pages) {
    for (const tag of page.html.match(/<img\b[^>]*>/g) || []) {
      // A decorative image has an empty alt, which Astro writes as a bare `alt` attribute.
      assert.match(tag, /\balt(?:=|\s|>)/, `${page.urlPath}: img without alt: ${tag.slice(0, 80)}`);
      assert.match(tag, /\bwidth="\d+"/, `${page.urlPath}: img without width: ${tag.slice(0, 80)}`);
      assert.match(
        tag,
        /\bheight="\d+"/,
        `${page.urlPath}: img without height: ${tag.slice(0, 80)}`,
      );
    }
  }
});

test('screenshots on app pages have descriptive alt text', () => {
  for (const slug of ['mantissa', 'routeline', 'kitbag']) {
    const html = readFileSync(path.join(dist, slug, 'index.html'), 'utf8');
    const alts = (html.match(/<img\b[^>]*\balt="([^"]{25,})"/g) || []).length;
    assert.ok(
      alts >= 4,
      `${slug}: expected at least 4 screenshots with descriptive alt text, found ${alts}`,
    );
  }
});

test('structured data parses, and app pages carry a SoftwareApplication', () => {
  for (const page of pages) {
    for (const block of page.html.match(
      /<script type="application\/ld\+json">[\s\S]*?<\/script>/g,
    ) || []) {
      const json = block.replace(/^<script[^>]*>/, '').replace(/<\/script>$/, '');
      assert.doesNotThrow(() => JSON.parse(json), `${page.urlPath}: invalid JSON-LD`);
    }
  }
  for (const slug of APPS) {
    const html = readFileSync(path.join(dist, slug, 'index.html'), 'utf8');
    const blocks = (
      html.match(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g) || []
    ).map((b) => JSON.parse(b.replace(/^<script[^>]*>/, '').replace(/<\/script>$/, '')));
    const app = blocks.find((b) => b['@type'] === 'SoftwareApplication');
    assert.ok(app, `${slug}: no SoftwareApplication`);
    for (const key of [
      'name',
      'description',
      'operatingSystem',
      'applicationCategory',
      'offers',
      'url',
      'image',
    ]) {
      assert.ok(app[key], `${slug}: SoftwareApplication.${key} missing`);
    }
    assert.ok(
      blocks.some((b) => b['@type'] === 'BreadcrumbList'),
      `${slug}: no breadcrumb`,
    );
  }
});

test('internal links and the social image resolve to files in dist', () => {
  const resolve = (href) => {
    const clean = href.split('#')[0].split('?')[0];
    if (!clean || clean === '/') return path.join(dist, 'index.html');
    const direct = path.join(dist, clean);
    if (existsSync(direct) && statSync(direct).isFile()) return direct;
    return path.join(direct, 'index.html');
  };
  for (const page of pages) {
    for (const [, href] of page.html.matchAll(/\b(?:href|src)="(\/[^"]*)"/g)) {
      assert.ok(existsSync(resolve(href)), `${page.urlPath}: broken link ${href}`);
    }
    const og = attr(page.html, /<meta property="og:image" content="([^"]*)"/);
    assert.ok(og && og.startsWith(`${SITE_URL}/og/`), `${page.urlPath}: og:image ${og}`);
    assert.ok(
      existsSync(path.join(dist, og.replace(SITE_URL, ''))),
      `${page.urlPath}: og image file missing`,
    );
  }
});

test('robots.txt allows crawling and names the sitemap', () => {
  const robots = readFileSync(path.join(dist, 'robots.txt'), 'utf8');
  assert.match(robots, /User-agent: \*/);
  assert.match(robots, /Allow: \//);
  assert.ok(robots.includes(`Sitemap: ${SITE_URL}/sitemap-index.xml`));
});

test('sitemap lists every indexable page and not the 404', () => {
  const index = readFileSync(path.join(dist, 'sitemap-index.xml'), 'utf8');
  assert.match(index, /sitemap-0\.xml/);
  const sitemap = readFileSync(path.join(dist, 'sitemap-0.xml'), 'utf8');
  for (const page of pages.filter((p) => !p.is404)) {
    assert.ok(
      sitemap.includes(`<loc>${SITE_URL}${page.urlPath}</loc>`),
      `sitemap misses ${page.urlPath}`,
    );
  }
  assert.ok(!sitemap.includes('/404/'), 'sitemap lists the 404 page');
});

test('the 404 page is not indexed', () => {
  const page = pages.find((p) => p.is404);
  assert.match(page.html, /<meta name="robots" content="noindex/);
});

test('no private values and no third-party requests in the output', () => {
  for (const file of walk(dist).filter((f) => /\.(html|xml|txt|css|js|json|svg)$/.test(f))) {
    const text = readFileSync(file, 'utf8');
    const rel = path.relative(dist, file);
    assert.ok(!text.includes('/Users/'), `${rel}: contains a local path`);
    assert.ok(
      !/[\w.+-]+@[\w-]+\.[\w.]+/.test(text.replace(/[\w.+-]+@\d[\w.]*/g, '')),
      `${rel}: contains an e-mail address`,
    );
  }
  for (const page of pages) {
    for (const [, url] of page.html.matchAll(
      /<(?:script|img|link|iframe)\b[^>]*\b(?:src|href)="(https?:\/\/[^"]*)"/g,
    )) {
      const allowed =
        /^https:\/\/(github\.com|static\.cloudflareinsights\.com|www\.gnu\.org)\//.test(url) ||
        url.startsWith(SITE_URL);
      const isLink = /<a\b/.test(url);
      assert.ok(allowed || isLink, `${page.urlPath}: third-party resource ${url}`);
    }
  }
});
