// Checks the built site (dist/, built without measurement tools) against the launch checklist: one
// address per app, a title and description per page, static HTML, alt text, canonical, robots.txt,
// sitemap.xml and structured data, and that what the pages say about the apps matches the facts file.
// Run with `npm test` (it builds first).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import {
  APPS,
  SITE_URL,
  attr,
  decode,
  facts,
  jsonLd,
  load,
  textOf,
  walk,
  root,
} from './helpers.mjs';

const { dist, pages } = load('dist');
const page = (urlPath) => pages.find((p) => p.urlPath === urlPath);

test('every page exists: the hubs, the information pages, and three pages per app', () => {
  for (const p of [
    '/',
    '/ios/',
    '/mac/',
    '/about/',
    '/support/',
    '/press/',
    '/privacy/',
    '/cookies/',
    '/terms/',
    '/sitemap/',
    '/404/',
  ]) {
    assert.ok(page(p), `missing ${p}`);
  }
  for (const slug of APPS) {
    for (const suffix of ['', 'privacy/', 'support/']) {
      assert.ok(page(`/${slug}/${suffix}`), `missing /${slug}/${suffix}`);
    }
  }
});

test('each page has a title of 20 to 70 characters and a description of 70 to 160', () => {
  for (const p of pages) {
    const title = decode(attr(p.html, /<title>([^<]*)<\/title>/));
    const description = decode(attr(p.html, /<meta name="description" content="([^"]*)"/));
    assert.ok(
      title && title.length >= 20 && title.length <= 70,
      `${p.urlPath}: title length ${title?.length} (${title})`,
    );
    assert.ok(
      description && description.length >= 70 && description.length <= 160,
      `${p.urlPath}: description length ${description?.length}`,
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
  for (const p of pages.filter((x) => !x.is404)) {
    assert.equal(
      attr(p.html, /<link rel="canonical" href="([^"]*)"/),
      `${SITE_URL}${p.urlPath}`,
      `${p.urlPath}: canonical`,
    );
  }
});

test('exactly one h1 per page, and the page is static HTML with text in it', () => {
  for (const p of pages) {
    assert.equal((p.html.match(/<h1[\s>]/g) || []).length, 1, `${p.urlPath}: h1 count`);
    assert.ok(textOf(p.html).length > 300, `${p.urlPath}: too little text without JavaScript`);
    assert.match(p.html, /<html lang="en"/, `${p.urlPath}: lang`);
  }
});

test('every image has an alt attribute and a size', () => {
  for (const p of pages) {
    for (const tag of p.html.match(/<img\b[^>]*>/g) || []) {
      assert.match(tag, /\balt(?:=|\s|>)/, `${p.urlPath}: img without alt: ${tag.slice(0, 80)}`);
      assert.match(tag, /\bwidth="\d+"/, `${p.urlPath}: img without width: ${tag.slice(0, 80)}`);
      assert.match(tag, /\bheight="\d+"/, `${p.urlPath}: img without height: ${tag.slice(0, 80)}`);
    }
  }
});

test('screenshots on the iPhone app pages have descriptive alt text', () => {
  for (const slug of ['mantissa', 'routeline', 'kitbag']) {
    const alts = (page(`/${slug}/`).html.match(/<img\b[^>]*\balt="([^"]{25,})"/g) || []).length;
    assert.ok(
      alts >= 4,
      `${slug}: expected at least 4 screenshots with descriptive alt text, found ${alts}`,
    );
  }
});

test('structured data parses; app pages carry SoftwareApplication, FAQPage and BreadcrumbList', () => {
  for (const p of pages) assert.doesNotThrow(() => jsonLd(p.html), `${p.urlPath}: invalid JSON-LD`);
  for (const slug of APPS) {
    const blocks = jsonLd(page(`/${slug}/`).html);
    const app = blocks.find((b) => b['@type'] === 'SoftwareApplication');
    assert.ok(app, `${slug}: no SoftwareApplication`);
    for (const key of [
      'name',
      'description',
      'operatingSystem',
      'applicationCategory',
      'url',
      'image',
      'license',
      'featureList',
    ]) {
      assert.ok(app[key], `${slug}: SoftwareApplication.${key} missing`);
    }
    const faq = blocks.find((b) => b['@type'] === 'FAQPage');
    assert.ok(faq && faq.mainEntity.length >= 5, `${slug}: FAQPage needs at least 5 questions`);
    assert.ok(
      blocks.some((b) => b['@type'] === 'BreadcrumbList'),
      `${slug}: no breadcrumb`,
    );
    if (facts[slug].release) {
      assert.equal(app.softwareVersion, facts[slug].release, `${slug}: softwareVersion`);
      assert.ok(
        app.downloadUrl && app.offers,
        `${slug}: released app needs downloadUrl and offers`,
      );
    } else {
      assert.ok(
        !app.softwareVersion && !app.downloadUrl && !app.offers,
        `${slug}: an unreleased app must not claim a version, a download or an offer`,
      );
    }
  }
});

test('what the pages say about each app matches the facts file', () => {
  for (const slug of APPS) {
    const f = facts[slug];
    const html = page(`/${slug}/`).html;
    // The badges at the top of the page: the cards of other apps further down may say "Coming soon".
    const chips = html.match(/<div class="chips">[\s\S]*?<\/div>/)[0];
    assert.match(
      html,
      new RegExp(`<dt>Licence</dt>\\s*<dd>${f.licence}</dd>`),
      `${slug}: licence row`,
    );
    // A page may name GPL-3.0 only when the facts say the repository carries it (the facts come from GitHub).
    if (f.licence !== 'GPL-3.0') {
      assert.ok(
        !/GPL-3\.0/.test(
          textOf(html).replace(/The source of this site is open under the GPL-3\.0\./, ''),
        ),
        `${slug}: the page names a licence the repository does not carry`,
      );
    }
    // An iPhone app that is live on the App Store links there; its GitHub build is on the other-ways page.
    const onAppStore = /https:\/\/apps\.apple\.com\/app\/id\d+/.test(html);
    if (onAppStore) {
      assert.ok(!/coming soon/i.test(chips), `${slug}: an App Store app says "coming soon"`);
      assert.match(
        html,
        /<meta name="apple-itunes-app" content="app-id=\d+"/,
        `${slug}: smart banner`,
      );
      assert.ok(
        page(`/${slug}/other-ways/`).html.includes(`/${f.repo}/releases/latest`),
        `${slug}: the other-ways page links to the GitHub release`,
      );
    }
    if (f.release) {
      if (!onAppStore)
        assert.ok(html.includes(`/${f.repo}/releases/latest`), `${slug}: no download link`);
      assert.ok(html.includes(`Version ${f.release}`), `${slug}: version chip`);
      assert.ok(!chips.includes('Coming soon'), `${slug}: released app says "Coming soon"`);
    } else {
      assert.ok(chips.includes('Coming soon'), `${slug}: unreleased app must say "Coming soon"`);
      assert.ok(
        !html.includes(`/${f.repo}/releases/latest`),
        `${slug}: unreleased app links to a download`,
      );
      assert.ok(!/Version \d/.test(textOf(html)), `${slug}: unreleased app names a version`);
    }
  }
});

test('each app privacy page is the repository statement, and the support page links the channels', () => {
  for (const slug of APPS) {
    const copy = readFileSync(path.join(root, 'src/content/privacy', `${slug}.md`), 'utf8').replace(
      /^---[\s\S]*?---\n\n/,
      '',
    );
    const firstWords = copy.split('\n')[0].replace(/[*`]/g, '').slice(0, 40);
    assert.ok(
      textOf(page(`/${slug}/privacy/`).html)
        .replace(/[*`]/g, '')
        .includes(firstWords.slice(0, 30)),
      `${slug}: privacy page does not carry the statement`,
    );
    const support = page(`/${slug}/support/`).html;
    for (const channel of ['/discussions', '/issues', '/security/advisories/new']) {
      assert.ok(
        support.includes(`/${facts[slug].repo}${channel}`),
        `${slug}: support page lacks ${channel}`,
      );
    }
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
  for (const p of pages) {
    for (const [, href] of p.html.matchAll(/\b(?:href|src)="(\/[^"]*)"/g)) {
      assert.ok(existsSync(resolve(href)), `${p.urlPath}: broken link ${href}`);
    }
    const og = attr(p.html, /<meta property="og:image" content="([^"]*)"/);
    assert.ok(og && og.startsWith(`${SITE_URL}/og/`), `${p.urlPath}: og:image ${og}`);
    assert.ok(
      existsSync(path.join(dist, og.replace(SITE_URL, ''))),
      `${p.urlPath}: og image file missing`,
    );
  }
});

test('robots.txt allows crawling and names the sitemap; the manifest exists', () => {
  const robots = readFileSync(path.join(dist, 'robots.txt'), 'utf8');
  assert.match(robots, /User-agent: \*/);
  assert.match(robots, /Allow: \//);
  assert.ok(robots.includes(`Sitemap: ${SITE_URL}/sitemap-index.xml`));
  assert.doesNotThrow(() => JSON.parse(readFileSync(path.join(dist, 'site.webmanifest'), 'utf8')));
});

test('sitemap lists every indexable page and not the 404', () => {
  assert.match(readFileSync(path.join(dist, 'sitemap-index.xml'), 'utf8'), /sitemap-0\.xml/);
  const sitemap = readFileSync(path.join(dist, 'sitemap-0.xml'), 'utf8');
  const indexable = pages.filter(
    (x) => !x.is404 && !/<meta name="robots" content="noindex/.test(x.html),
  );
  for (const p of indexable) {
    assert.ok(
      sitemap.includes(`<loc>${SITE_URL}${p.urlPath}</loc>`),
      `sitemap misses ${p.urlPath}`,
    );
  }
  assert.ok(!sitemap.includes('/404/'), 'sitemap lists the 404 page');
  assert.ok(!sitemap.includes('/other-ways/'), 'sitemap lists an other-ways page');
});

test('sitemap.xml serves the same pages as the generated sitemap', () => {
  assert.equal(
    readFileSync(path.join(dist, 'sitemap.xml'), 'utf8'),
    readFileSync(path.join(dist, 'sitemap-0.xml'), 'utf8'),
  );
});

test('the 404 page is not indexed', () => {
  assert.match(page('/404/').html, /<meta name="robots" content="noindex/);
});

test('no private values and no third-party requests; no measurement without a configured tool', () => {
  for (const file of walk(dist).filter((f) =>
    /\.(html|xml|txt|css|js|json|svg|webmanifest)$/.test(f),
  )) {
    const text = readFileSync(file, 'utf8');
    const rel = path.relative(dist, file);
    assert.ok(!text.includes('/Users/'), `${rel}: contains a local path`);
    assert.ok(
      !/[\w.+-]+@[\w-]+\.[\w.]+/.test(text.replace(/[\w.+-]+@\d[\w.]*/g, '')),
      `${rel}: contains an e-mail address`,
    );
    assert.ok(
      rel.endsWith('.js') || !/googletagmanager|clarity\.ms|cloudflareinsights/.test(text),
      `${rel}: names a measurement host although none is configured`,
    );
  }
  for (const p of pages) {
    for (const [, url] of p.html.matchAll(
      /<(?:script|img|link|iframe)\b[^>]*\b(?:src|href)="(https?:\/\/[^"]*)"/g,
    )) {
      if (!url.startsWith(SITE_URL)) assert.fail(`${p.urlPath}: third-party resource ${url}`);
    }
    assert.ok(
      !p.html.includes('data-consent-banner'),
      `${p.urlPath}: consent banner without a tool`,
    );
    assert.ok(!p.html.includes('window.gtag'), `${p.urlPath}: gtag without a tool`);
  }
});

test('the privacy page matches the build: no measurement tool, so it says so', () => {
  const text = textOf(page('/privacy/').html);
  assert.ok(text.includes('No measurement tool is switched on'));
  assert.ok(!text.includes('Google Analytics'));
});

test('no placeholder text and no claim the apps cannot back up', () => {
  for (const p of pages) {
    const text = textOf(p.html);
    assert.ok(!/lorem ipsum|TODO|TBD|xxx/i.test(text), `${p.urlPath}: placeholder text`);
    assert.ok(
      !/Loopback|Audio Hijack|Photomath/.test(text),
      `${p.urlPath}: names another app as a model`,
    );
  }
});

test('without the Turnstile key the support pages show no form, and the app privacy pages have no cookie settings', () => {
  const support = page('/mantissa/support/').html;
  assert.ok(!support.includes('class="support-form"'), 'no form without a key');
  assert.ok(!page('/mantissa/privacy/').html.includes('data-consent-open'), 'no cookie button');
});

test('the names of other ways to install appear only on the other-ways pages, never on pages App Review may open', () => {
  const flagged = /sideload|AltStore|Sideloadly/i;
  for (const slug of ['mantissa', 'routeline', 'kitbag']) {
    for (const suffix of ['', 'support/', 'privacy/']) {
      const text = textOf(page(`/${slug}/${suffix}`).html);
      assert.ok(!flagged.test(text), `/${slug}/${suffix}: names another way to install`);
    }
    const app = page(`/${slug}/`).html;
    assert.ok(app.includes(`href="/${slug}/other-ways/"`), `${slug}: links to its other-ways page`);
    const other = textOf(page(`/${slug}/other-ways/`).html);
    assert.ok(/AltStore/.test(other) && /Sideloadly/.test(other), `${slug}: other-ways steps`);
    assert.ok(/unsigned \.ipa/.test(other), `${slug}: unsigned .ipa on the other-ways page`);
    assert.ok(
      /noindex/.test(page(`/${slug}/other-ways/`).html),
      `${slug}: other-ways is not indexed`,
    );
  }
  for (const path of ['/', '/ios/', '/mac/', '/tapdeck/', '/paddock/', '/about/', '/press/']) {
    assert.ok(!flagged.test(textOf(page(path).html)), `${path}: names another way to install`);
  }
});

test('no tracked text file points into private working folders or local paths', () => {
  const here = path.dirname(new URL(import.meta.url).pathname);
  const root = path.resolve(here, '..');
  const files = execFileSync('git', ['ls-files'], { cwd: root, encoding: 'utf8' })
    .split('\n')
    .filter(
      (f) =>
        f &&
        !/\.(png|jpe?g|webp|ico|svg|woff2?|txt)$/i.test(f) &&
        f !== 'package-lock.json' &&
        // this file names the patterns it looks for
        f !== 'tests/site.test.mjs',
    );
  const forbidden = ['Environ' + 'ments/', 'Scra' + 'tch/', '/Us' + 'ers/'];
  for (const file of files) {
    const text = readFileSync(path.join(root, file), 'utf8');
    for (const word of forbidden) {
      assert.ok(!text.includes(word), `${file}: points into a private folder (${word})`);
    }
  }
});
