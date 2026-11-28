// The rules that turn what GitHub says into the facts the site shows. No network.
import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  buildFacts,
  formatDate,
  latestRelease,
  licenceName,
  minimumSystem,
} from '../scripts/facts-core.mjs';

test('licence names: GitHub reports GPL-3.0 under its old SPDX id', () => {
  assert.equal(licenceName('MIT'), 'MIT');
  assert.equal(licenceName('GPL-3.0'), 'GPL-3.0');
  assert.equal(licenceName('GPL-3.0-only'), 'GPL-3.0');
  assert.equal(licenceName('NOASSERTION'), null);
  assert.equal(licenceName(null), null);
});

test('latest release ignores drafts and pre-releases and takes the newest', () => {
  const release = latestRelease([
    { tag_name: 'v0.6.0-beta', prerelease: true, published_at: '2026-11-01T00:00:00Z' },
    {
      tag_name: 'v0.5.0',
      published_at: '2026-10-17T21:10:34Z',
      assets: [{ name: 'Tapdeck-0.5.0.dmg' }],
    },
    { tag_name: 'v0.4.0', published_at: '2026-10-01T00:00:00Z' },
    { tag_name: 'v0.9.0', draft: true, published_at: '2026-11-20T00:00:00Z' },
  ]);
  assert.equal(release.version, '0.5.0');
  assert.equal(release.publishedAt, '2026-10-17');
  assert.deepEqual(release.assets, ['Tapdeck-0.5.0.dmg']);
  assert.equal(latestRelease([]), null);
  assert.equal(latestRelease(undefined), null);
});

test('minimum system comes from project.yml or Info.plist', () => {
  assert.equal(minimumSystem({ projectYml: 'deploymentTarget:\n    iOS: "17.0"\n' }), 'iOS 17.0');
  assert.equal(
    minimumSystem({ infoPlist: '<key>LSMinimumSystemVersion</key><string>26.0</string>' }),
    'macOS 26.0',
  );
  assert.equal(
    minimumSystem({ infoPlist: '<key>LSMinimumSystemVersion</key>\n\t<string>15</string>' }),
    'macOS 15.0',
  );
  assert.equal(minimumSystem({}), null);
});

test('dates are written the same way on every machine', () => {
  assert.equal(formatDate('2026-10-17'), '17 Oct 2026');
  assert.equal(formatDate(null), null);
});

test('a licence change on GitHub shows up, and what could not be read keeps its stored value', () => {
  const previous = {
    repo: 'Tapdeck',
    status: 'released',
    release: '0.5.0',
    releasedAt: '2026-10-17',
    licence: 'MIT',
    minOs: 'macOS 15.0',
  };
  const { facts, kept } = buildFacts({
    previous,
    repoInfo: { license: { spdx_id: 'GPL-3.0' }, has_issues: true, has_discussions: true },
    releases: [{ tag_name: 'v0.5.0', published_at: '2026-10-17T21:10:34Z' }],
  });
  assert.equal(facts.licence, 'GPL-3.0');
  assert.equal(facts.minOs, 'macOS 15.0');
  assert.deepEqual(kept, ['minOs']);
});

test('an app whose releases are gone is coming soon again', () => {
  const { facts } = buildFacts({
    previous: { status: 'released', release: '1.0.0', releasedAt: '2026-01-01' },
    repoInfo: { license: { spdx_id: 'MIT' } },
    releases: [],
    projectYml: 'iOS: "17.0"',
  });
  assert.equal(facts.status, 'coming-soon');
  assert.equal(facts.release, null);
});

test('with no answer from GitHub nothing is overwritten', () => {
  const previous = { status: 'released', release: '1.1.1', licence: 'MIT', minOs: 'iOS 17.0' };
  const { facts, kept } = buildFacts({ previous });
  assert.equal(facts.release, '1.1.1');
  assert.equal(facts.licence, 'MIT');
  assert.ok(kept.includes('release') && kept.includes('licence') && kept.includes('minOs'));
});
