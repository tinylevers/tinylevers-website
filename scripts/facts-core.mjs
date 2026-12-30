// Pure helpers for reading the facts about an app out of what GitHub returns. No network, no files: the
// sync script (sync-facts.mjs) fetches, these functions decide, and tests/facts.test.mjs checks them.

/** The names the site uses for a licence. GitHub reports the deprecated SPDX id "GPL-3.0" for GPL-3.0. */
const LICENCE_NAMES = {
  MIT: 'MIT',
  'GPL-3.0': 'GPL-3.0',
  'GPL-3.0-only': 'GPL-3.0',
  'GPL-3.0-or-later': 'GPL-3.0 or later',
};

/** Returns the licence name for an SPDX id, or null when GitHub could not tell ("NOASSERTION") or sent none. */
export function licenceName(spdx) {
  if (!spdx || spdx === 'NOASSERTION') return null;
  return LICENCE_NAMES[spdx] ?? spdx;
}

/** The newest published release: not a draft, not a pre-release. Returns null when there is none. */
export function latestRelease(releases) {
  const published = (Array.isArray(releases) ? releases : [])
    .filter((r) => r && !r.draft && !r.prerelease && r.tag_name)
    .sort((a, b) => Date.parse(b.published_at ?? 0) - Date.parse(a.published_at ?? 0));
  const r = published[0];
  if (!r) return null;
  return {
    version: String(r.tag_name).replace(/^v/, ''),
    tag: r.tag_name,
    publishedAt: r.published_at ? String(r.published_at).slice(0, 10) : null,
    assets: (r.assets ?? []).map((a) => a.name),
    files: (r.assets ?? []).map((a) => ({ name: a.name, size: a.size ?? null })),
  };
}

/** Android's API levels and the names people know them by. */
const ANDROID_VERSIONS = {
  26: '8.0',
  27: '8.1',
  28: '9',
  29: '10',
  30: '11',
  31: '12',
  32: '12L',
  33: '13',
  34: '14',
  35: '15',
  36: '16',
};

/** "8.0" for API level 26, or null for a level this table does not know. */
export function androidVersionName(apiLevel) {
  return ANDROID_VERSIONS[Number(apiLevel)] ?? null;
}

/** The minimum system an app declares, from its project.yml (iOS), Info.plist (macOS) or build.gradle.kts (Android). */
export function minimumSystem({ projectYml, infoPlist, buildGradle }) {
  if (projectYml) {
    const ios = /^\s*iOS:\s*"?([\d.]+)"?/m.exec(projectYml)?.[1];
    if (ios) return `iOS ${normaliseVersion(ios)}`;
  }
  if (infoPlist) {
    const mac = /LSMinimumSystemVersion<\/key>\s*<string>([\d.]+)</.exec(infoPlist)?.[1];
    if (mac) return `macOS ${normaliseVersion(mac)}`;
  }
  if (buildGradle) {
    const sdk = /^\s*minSdk\s*=\s*(\d+)/m.exec(buildGradle)?.[1];
    const name = sdk ? androidVersionName(sdk) : null;
    if (name) return `Android ${name}`;
  }
  return null;
}

/** The permissions an Android manifest declares, without the "android.permission." prefix, sorted. */
export function manifestPermissions(manifestXml) {
  const ids = [
    ...String(manifestXml ?? '')
      .replace(/<!--[\s\S]*?-->/g, '')
      .matchAll(/<uses-permission(?:-sdk-23)?\b[^>]*?android:name="([^"]+)"/g),
  ].map((m) => m[1].replace(/^android\.permission\./, ''));
  return [...new Set(ids)].sort();
}

/** "2.1 MB", "11 MB" or "81 MB": decimal megabytes, one decimal below 10. */
export function formatSize(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return null;
  if (bytes < 1e6) return `${Math.max(1, Math.round(bytes / 1e3))} KB`;
  const mb = bytes / 1e6;
  return mb < 10 ? `${mb.toFixed(1)} MB` : `${Math.round(mb)} MB`;
}

/** "26" becomes "26.0" so that the same value is always written the same way. */
function normaliseVersion(version) {
  return version.includes('.') ? version : `${version}.0`;
}

/** "17 Oct 2026" from an ISO date, in English and independent of the machine's locale. */
export function formatDate(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso ?? '');
  if (!m) return null;
  const months = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ];
  return `${Number(m[3])} ${months[Number(m[2]) - 1]} ${m[1]}`;
}

/**
 * Builds one app's facts from what GitHub said. `previous` is the stored snapshot: any value GitHub did
 * not give (a file that could not be read) keeps its previous value, and the names of those values are
 * returned in `kept` so the caller can say so.
 */
export function buildFacts({
  previous,
  repoInfo,
  releases,
  projectYml,
  infoPlist,
  buildGradle,
  manifest,
}) {
  const kept = [];
  const next = { ...previous };

  const licence = licenceName(repoInfo?.license?.spdx_id);
  if (licence) next.licence = licence;
  else kept.push('licence');

  const release = releases === undefined ? undefined : latestRelease(releases);
  if (release === undefined) {
    kept.push('release');
  } else {
    next.release = release ? release.version : null;
    next.releasedAt = release ? release.publishedAt : null;
    next.status = release ? 'released' : 'coming-soon';
    // An Android release carries its APK: the file name and size the page shows.
    const apk = release?.files.find((f) => /\.apk$/.test(f.name));
    if (apk) {
      next.apkName = apk.name;
      next.apkBytes = apk.size;
    }
  }

  const minOs = minimumSystem({ projectYml, infoPlist, buildGradle });
  if (minOs) next.minOs = minOs;
  else kept.push('minOs');

  // The permissions come from the manifest of the released version; only an Android entry has them.
  if (manifest) next.permissions = manifestPermissions(manifest);

  if (repoInfo) {
    next.issues = Boolean(repoInfo.has_issues);
    next.discussions = Boolean(repoInfo.has_discussions);
    next.archived = Boolean(repoInfo.archived);
  } else {
    kept.push('issues', 'discussions', 'archived');
  }
  return { facts: next, kept };
}
