// Checks the Android pages of the built site (dist/): that they say what the Android repositories' releases
// say, that the pages an app store reviewer may open never name Android, and that the claims about testing,
// permissions and data sources are the repositories' own. Run with `npm test` (it builds first).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { formatSize } from '../scripts/facts-core.mjs';
import { APPS, SITE_URL, facts, jsonLd, load, root, textOf } from './helpers.mjs';

const { pages } = load('dist');
const page = (urlPath) => pages.find((p) => p.urlPath === urlPath);
const android = JSON.parse(readFileSync(path.join(root, 'src/data/android-facts.json'), 'utf8'));
const SLUGS = Object.keys(android).filter((key) => !key.startsWith('_'));
const NAMES = { mantissa: 'Mantissa', routeline: 'Routeline', kitbag: 'Kitbag' };

test('the Android facts are complete: a release, its APK, the minimum Android and the permissions', () => {
  assert.deepEqual(SLUGS.sort(), ['kitbag', 'mantissa', 'routeline']);
  for (const slug of SLUGS) {
    const f = android[slug];
    assert.equal(f.repo, `${NAMES[slug]}-Android`, `${slug}: repository`);
    assert.ok(f.release, `${slug}: no release`);
    assert.equal(f.apkName, `${NAMES[slug]}-${f.release}.apk`, `${slug}: APK name`);
    assert.ok(f.apkBytes > 100_000, `${slug}: APK size`);
    assert.match(f.minOs, /^Android \d+(\.\d+)?$/, `${slug}: minimum system`);
    assert.ok(Array.isArray(f.permissions), `${slug}: permissions`);
    assert.equal(f.licence, 'GPL-3.0', `${slug}: licence`);
    // Every Android app is also an app of the main list, so that its icon and colour are the same.
    assert.ok(APPS.includes(slug), `${slug}: not an app of the site`);
  }
});

test('the Android pages exist: a hub, and a page and a privacy page for each app, all indexable', () => {
  for (const urlPath of [
    '/android/',
    ...SLUGS.flatMap((s) => [`/${s}/android/`, `/${s}/android/privacy/`]),
  ]) {
    const p = page(urlPath);
    assert.ok(p, `missing ${urlPath}`);
    assert.ok(!/<meta name="robots" content="noindex/.test(p.html), `${urlPath}: not indexed`);
    assert.ok(
      p.html.includes(`<link rel="canonical" href="${SITE_URL}${urlPath}"`),
      `${urlPath}: canonical`,
    );
  }
});

test('what an Android page says matches the Android facts', () => {
  for (const slug of SLUGS) {
    const f = android[slug];
    const p = page(`/${slug}/android/`);
    const text = textOf(p.html);
    assert.ok(text.includes(`Version ${f.release}`), `${slug}: version chip`);
    assert.ok(
      text.includes(`${f.apkName}, ${formatSize(f.apkBytes)}`),
      `${slug}: APK file and size`,
    );
    assert.ok(text.includes(`${f.minOs} or later`), `${slug}: minimum Android`);
    assert.match(
      p.html,
      new RegExp(`<dt>Licence</dt>\\s*<dd>${f.licence}</dd>`),
      `${slug}: licence`,
    );
    assert.ok(
      p.html.includes(`https://github.com/tinylevers/${f.repo}/releases/latest`),
      `${slug}: download link`,
    );
    assert.ok(
      text.includes(`shasum -a 256 -c ${f.apkName}.sha256`),
      `${slug}: how to check the download`,
    );
    const app = jsonLd(p.html).find((b) => b['@type'] === 'SoftwareApplication');
    assert.ok(app, `${slug}: SoftwareApplication`);
    assert.equal(app.softwareVersion, f.release, `${slug}: softwareVersion`);
    assert.ok(/Android/.test(app.operatingSystem), `${slug}: operatingSystem`);
    assert.ok(app.downloadUrl && app.offers, `${slug}: downloadUrl and offers`);
    assert.ok(
      jsonLd(p.html).some((b) => b['@type'] === 'BreadcrumbList'),
      `${slug}: breadcrumb`,
    );
  }
});

test('the permissions an Android page lists are the ones the released manifest declares', () => {
  for (const slug of SLUGS) {
    const html = page(`/${slug}/android/`).html;
    const listed = [...html.matchAll(/<li data-ids="([^"]*)"/g)]
      .flatMap((m) => m[1].split(' '))
      .filter(Boolean)
      .sort();
    assert.deepEqual(listed, [...android[slug].permissions].sort(), `${slug}: permissions`);
  }
  // An app that declares none says so, and the others do not claim they have none.
  assert.deepEqual(android.mantissa.permissions, []);
  assert.ok(/declares no network permission/.test(textOf(page('/mantissa/android/').html)));
  assert.ok(!/declares no network permission/.test(textOf(page('/kitbag/android/').html)));
});

test('the pages say the apps were checked on an emulator, never that they were tried on a phone', () => {
  for (const slug of SLUGS) {
    const text = textOf(page(`/${slug}/android/`).html);
    assert.ok(/emulator/i.test(text), `${slug}: says nothing about the emulator`);
    assert.ok(text.includes('not yet on a physical phone'), `${slug}: not yet on a physical phone`);
    const rest = text.replace(/not yet on a physical phone( or an older Android version)?/g, '');
    assert.ok(
      !/real device|physical (device|phone)|tested on (a )?phone/i.test(rest),
      `${slug}: claims a test on a phone`,
    );
  }
  const hub = textOf(page('/android/').html);
  assert.ok(/emulator/.test(hub) && /not yet on a physical phone/.test(hub), 'hub: emulator note');
});

test('Routeline names its data sources and says it is independent; Kitbag credits Open-Meteo', () => {
  const routeline = textOf(page('/routeline/android/').html);
  for (const line of [
    'Data provided under license granted by City of Madison, WI, Metro Transit.',
    'Map © OpenStreetMap contributors.',
    'It is not made, endorsed or supported by the City of Madison or Metro Transit.',
  ]) {
    assert.ok(routeline.includes(line), `routeline: lacks "${line}"`);
  }
  assert.ok(textOf(page('/kitbag/android/').html).includes('Open-Meteo.com, licensed CC BY 4.0'));
});

test('an Android page links only to the Android repository of its app, never to the iPhone one', () => {
  for (const slug of SLUGS) {
    for (const urlPath of [`/${slug}/android/`, `/${slug}/android/privacy/`]) {
      const html = page(urlPath).html;
      for (const [, repo] of html.matchAll(/https:\/\/github\.com\/tinylevers\/([^/"#?]+)/g)) {
        assert.equal(repo, android[slug].repo, `${urlPath}: links to ${repo}`);
      }
    }
  }
});

test('the privacy page of an Android app is the statement of its repository', () => {
  for (const slug of SLUGS) {
    const copy = readFileSync(
      path.join(root, 'src/content/privacy', `${slug}-android.md`),
      'utf8',
    ).replace(/^---[\s\S]*?---\n\n/, '');
    const firstWords = copy.split('\n')[0].replace(/[*`]/g, '').slice(0, 30);
    assert.ok(
      textOf(page(`/${slug}/android/privacy/`).html)
        .replace(/[*`]/g, '')
        .includes(firstWords),
      `${slug}: the Android privacy page does not carry the statement`,
    );
    assert.ok(
      !page(`/${slug}/android/privacy/`).html.includes('data-consent-open'),
      `${slug}: cookie settings on a policy page`,
    );
  }
});

test('the pages an app store reviewer may open never name Android', () => {
  for (const slug of APPS) {
    const paths = [`/${slug}/`, `/${slug}/support/`, `/${slug}/privacy/`];
    if (facts[slug].repo && page(`/${slug}/other-ways/`)) paths.push(`/${slug}/other-ways/`);
    for (const urlPath of paths) {
      const html = page(urlPath).html;
      assert.ok(!/android/i.test(html), `${urlPath}: names Android`);
    }
  }
});

test('the other pages lead to the Android pages: the footer, About and the sitemap', () => {
  for (const urlPath of ['/', '/about/', '/sitemap/', '/ios/']) {
    const html = page(urlPath).html;
    for (const slug of SLUGS) {
      assert.ok(
        html.includes(`href="/${slug}/android/"`),
        `${urlPath}: no link to ${slug}/android`,
      );
    }
  }
  for (const urlPath of ['/about/', '/sitemap/']) {
    assert.ok(page(urlPath).html.includes('href="/android/"'), `${urlPath}: no link to the hub`);
  }
  assert.ok(page('/sitemap/').html.includes('href="/routeline/android/privacy/"'));
  // The Android pages lead back to the apps' other pages and across to each other.
  for (const slug of SLUGS) {
    const html = page(`/${slug}/android/`).html;
    assert.ok(html.includes(`href="/${slug}/"`), `${slug}: no link to the iPhone page`);
    assert.ok(html.includes('href="/android/"'), `${slug}: no link to the hub`);
  }
});
