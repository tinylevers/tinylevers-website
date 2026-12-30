// The rules that turn what GitHub says into the facts the site shows. No network.
import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  androidVersionName,
  buildFacts,
  formatDate,
  formatSize,
  latestRelease,
  licenceName,
  manifestPermissions,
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

test('an Android app declares its minimum system as an API level in build.gradle.kts', () => {
  assert.equal(androidVersionName(26), '8.0');
  assert.equal(androidVersionName('34'), '14');
  assert.equal(androidVersionName(99), null);
  assert.equal(
    minimumSystem({
      buildGradle: 'defaultConfig {\n        minSdk = 26\n        targetSdk = 36\n',
    }),
    'Android 8.0',
  );
  // A level the table does not know is not guessed.
  assert.equal(minimumSystem({ buildGradle: 'minSdk = 99' }), null);
  // The Apple files win when they are there.
  assert.equal(
    minimumSystem({ projectYml: 'iOS: "17.0"', buildGradle: 'minSdk = 26' }),
    'iOS 17.0',
  );
});

test('the permissions come from the manifest, whatever the line layout, and comments do not count', () => {
  const manifest = `<manifest>
    <uses-permission android:name="android.permission.INTERNET" />
    <!-- <uses-permission android:name="android.permission.CAMERA" /> -->
    <uses-permission
        android:name="android.permission.SCHEDULE_EXACT_ALARM"
        android:maxSdkVersion="32" />
    <uses-permission android:name="android.permission.INTERNET" />
    <application><receiver android:name=".Boot" /></application>
  </manifest>`;
  assert.deepEqual(manifestPermissions(manifest), ['INTERNET', 'SCHEDULE_EXACT_ALARM']);
  assert.deepEqual(manifestPermissions('<manifest></manifest>'), []);
  assert.deepEqual(manifestPermissions(undefined), []);
});

test('the size of an APK is written in decimal megabytes', () => {
  assert.equal(formatSize(2140073), '2.1 MB');
  assert.equal(formatSize(10708929), '11 MB');
  assert.equal(formatSize(80830345), '81 MB');
  assert.equal(formatSize(512000), '512 KB');
  assert.equal(formatSize(0), null);
  assert.equal(formatSize(undefined), null);
});

test('an Android release gives its APK, its minimum system and its permissions', () => {
  const releases = [
    {
      tag_name: 'v1.2.9',
      published_at: '2026-12-28T15:28:31Z',
      assets: [
        { name: 'Mantissa-1.2.9.apk', size: 2140073 },
        { name: 'Mantissa-1.2.9.apk.sha256', size: 85 },
      ],
    },
  ];
  const { facts, kept } = buildFacts({
    previous: { repo: 'Mantissa-Android', licence: 'GPL-3.0' },
    repoInfo: { license: { spdx_id: 'GPL-3.0' }, has_issues: true },
    releases,
    buildGradle: 'minSdk = 26',
    manifest: '<uses-permission android:name="android.permission.INTERNET" />',
  });
  assert.equal(facts.release, '1.2.9');
  assert.equal(facts.apkName, 'Mantissa-1.2.9.apk');
  assert.equal(facts.apkBytes, 2140073);
  assert.equal(facts.minOs, 'Android 8.0');
  assert.deepEqual(facts.permissions, ['INTERNET']);
  assert.deepEqual(kept, []);
  // An app with no APK in its release gets no APK fields, and no manifest means no permissions field.
  const ios = buildFacts({
    previous: { repo: 'Mantissa' },
    repoInfo: { license: { spdx_id: 'GPL-3.0' } },
    releases: [{ tag_name: 'v1.3.0', published_at: '2026-12-26T00:00:00Z', assets: [] }],
    projectYml: 'iOS: "17.0"',
  });
  assert.ok(!('apkName' in ios.facts) && !('permissions' in ios.facts));
});
