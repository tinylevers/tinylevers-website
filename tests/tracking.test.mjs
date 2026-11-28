// Checks the build made with test measurement ids (dist-tracking/, `npm run build:tracking`): the consent
// banner, Consent Mode defaults before the Google tag, only allowed hosts, and the policy pages
// describing the tools that are on. The ids in this build are placeholders.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { SITE_URL, load, textOf, walk } from './helpers.mjs';

const { dist, pages } = load('dist-tracking');
const page = (urlPath) => pages.find((p) => p.urlPath === urlPath);

test('every page carries the consent banner once, with the tool ids', () => {
  for (const p of pages) {
    assert.equal(
      (p.html.match(/data-consent-banner/g) || []).length,
      1,
      `${p.urlPath}: banner count`,
    );
    assert.ok(p.html.includes('data-ga="G-TEST000000"'), `${p.urlPath}: GA id on the banner`);
    assert.ok(
      p.html.includes('data-clarity="testproj00"'),
      `${p.urlPath}: Clarity id on the banner`,
    );
    assert.ok(
      p.html.includes('data-consent-open'),
      `${p.urlPath}: footer link to the cookie settings`,
    );
  }
});

test('Consent Mode defaults to denied, before the Google tag loads', () => {
  for (const p of pages) {
    const head = p.html.slice(0, p.html.indexOf('</head>'));
    const defaults = head.indexOf("'consent'");
    const loader = head.indexOf('googletagmanager.com/gtag/js');
    assert.ok(
      defaults > -1 && loader > -1 && defaults < loader,
      `${p.urlPath}: consent defaults must come before the tag`,
    );
    for (const key of ['analytics_storage', 'ad_storage', 'ad_user_data', 'ad_personalization']) {
      assert.match(head, new RegExp(`${key}:\\s*'denied'`), `${p.urlPath}: ${key} default`);
    }
    assert.match(head, /wait_for_update/);
  }
});

test('only the allowed measurement hosts are loaded', () => {
  for (const p of pages) {
    for (const [, url] of p.html.matchAll(
      /<(?:script|img|link|iframe)\b[^>]*\b(?:src|href)="(https?:\/\/[^"]*)"/g,
    )) {
      if (url.startsWith(SITE_URL)) continue;
      assert.match(
        url,
        /^https:\/\/(www\.googletagmanager\.com|static\.cloudflareinsights\.com)\//,
        `${p.urlPath}: unexpected host ${url}`,
      );
    }
  }
});

test('the script asks visitors in the EEA, the UK and Switzerland first, and loads Clarity only after consent', () => {
  const bundles = walk(path.join(dist, '_astro')).filter((f) => f.endsWith('.js'));
  const source = bundles.map((f) => readFileSync(f, 'utf8')).join('\n');
  for (const code of ['DE', 'FR', 'IT', 'GB', 'CH', 'NO'])
    assert.ok(source.includes(code), `country ${code} missing in the script`);
  assert.ok(source.includes('clarity.ms/tag'), 'Clarity loader missing');
  assert.ok(source.includes('tl_consent'), 'consent cookie name missing');
  assert.ok(source.includes('consentv2'), 'Clarity consent call missing');
});

test('the policy pages describe the tools that are on', () => {
  const privacy = textOf(page('/privacy/').html);
  for (const text of [
    'Google Analytics',
    'Microsoft Clarity',
    'Cloudflare Web Analytics',
    'tl_consent',
    'Cookie settings',
  ]) {
    assert.ok(privacy.includes(text), `privacy page lacks "${text}"`);
  }
  assert.ok(!privacy.includes('No measurement tool is switched on'));
  const cookies = textOf(page('/cookies/').html);
  for (const text of [
    'tl_consent',
    '_ga',
    '_ga_TEST000000',
    '_clck',
    '_clsk',
    'Change your choice',
  ]) {
    assert.ok(cookies.includes(text), `cookie page lacks "${text}"`);
  }
});

test('the events the site sends are named on the pages that trigger them', () => {
  const home = page('/').html;
  assert.ok(home.includes('data-track="deck_open"'), 'home deck links');
  assert.ok(home.includes('data-track="card_open"'), 'home card links');
  const mantissa = page('/mantissa/').html;
  assert.ok(mantissa.includes('data-track="download"'), 'download button');
  assert.ok(
    page('/routeline/').html.includes('data-track="github_repo"'),
    'GitHub button of an unreleased app',
  );
});
