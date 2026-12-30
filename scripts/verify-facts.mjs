// Checks what the site says about each app against the app's repositories: the published release, the
// licence, the issue, discussion and private-reporting settings the support pages link to, and, when
// the local clone is there, the minimum system, the screenshots and the privacy statement.
// Run with `npm run facts` (needs `gh` signed in). It exits with 1 when a fact is wrong.
//
// The Android apps (src/data/android-facts.json) are checked at the tag of their latest release, not in a local
// clone: the working folders run ahead of what is released. Besides the release, the licence and the support
// channels, that covers the APK and its .sha256 file, the minimum Android version, the permissions in the
// released manifest, and the privacy statement the site shows.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { manifestPermissions, minimumSystem } from './facts-core.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const facts = JSON.parse(readFileSync(path.join(root, 'src/data/app-facts.json'), 'utf8'));
const appsSource = readFileSync(path.join(root, 'src/data/apps.ts'), 'utf8');
const siteSource = readFileSync(path.join(root, 'src/data/site.ts'), 'utf8');
const org = /githubOrg: '([^']+)'/.exec(siteSource)?.[1] ?? 'tinylevers';
const software = path.join(os.homedir(), 'Developer', 'Projects', 'Software');

const gh = (endpoint, jq) => {
  try {
    return execFileSync('gh', ['api', endpoint, ...(jq ? ['--jq', jq] : [])], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    }).trim();
  } catch (error) {
    return `ERROR: ${String(error.stderr || error.message).split('\n')[0]}`;
  }
};
const sha = (file) => createHash('sha256').update(readFileSync(file)).digest('hex');

let failures = 0;
let warnings = 0;
const fail = (slug, message) => {
  failures++;
  console.log(`  FAIL  ${slug}: ${message}`);
};
const warn = (slug, message) => {
  warnings++;
  console.log(`  warn  ${slug}: ${message}`);
};
const ok = (slug, message) => console.log(`  ok    ${slug}: ${message}`);

for (const [slug, f] of Object.entries(facts)) {
  if (slug.startsWith('_')) continue;
  const repo = `repos/${org}/${f.repo}`;

  // Releases: the latest published (not draft) release.
  const latest = gh(
    `${repo}/releases`,
    '[.[] | select(.draft==false and .prerelease==false)] | .[0].tag_name // ""',
  );
  if (latest.startsWith('ERROR')) fail(slug, `cannot read releases (${latest})`);
  else {
    const version = latest.replace(/^v/, '');
    if ((f.release ?? '') !== version)
      fail(slug, `site says release ${f.release ?? 'none'}, GitHub says ${version || 'none'}`);
    else ok(slug, `release ${version || 'none'}`);
  }

  // Licence on the default branch.
  const licence = gh(`${repo}/license`, '.license.spdx_id');
  if (licence.startsWith('ERROR')) fail(slug, `cannot read the licence (${licence})`);
  else if (licence !== f.licence)
    fail(slug, `site says ${f.licence}, the repository says ${licence}`);
  else ok(slug, `licence ${licence}`);

  // The channels the support page links to.
  const settings = gh(repo, '"\\(.has_issues) \\(.has_discussions) \\(.archived)"');
  const [issues, discussions, archived] = settings.split(' ');
  if (issues !== 'true') fail(slug, 'issues are off, the support page links to them');
  if (discussions !== 'true') fail(slug, 'discussions are off, the support page links to them');
  if (archived === 'true') fail(slug, 'the repository is archived');
  const pvr = gh(`${repo}/private-vulnerability-reporting`, '.enabled');
  if (pvr !== 'true')
    fail(slug, 'private vulnerability reporting is off, the support page links to it');

  // The status on the site and the description of "works on".
  const block = appsSource.slice(appsSource.indexOf(`slug: '${slug}'`));
  const worksOn = /worksOn: '([^']+)'/.exec(block)?.[1] ?? '';
  const major = f.minOs.replace(/\D*(\d+).*/, '$1');
  if (!new RegExp(`\\b${major}\\b`).test(worksOn))
    fail(slug, `"works on" says "${worksOn}", the minimum system is ${f.minOs}`);

  // Local clone, when present.
  const dir = path.join(software, f.folder);
  if (!existsSync(dir)) {
    warn(
      slug,
      'no local clone, the minimum system, screenshots and privacy statement were not checked',
    );
    continue;
  }

  // A licence change that exists only in the local clone is not on GitHub yet. The site says what
  // GitHub says, so it keeps the old licence until the change is pushed.
  const licenceFile = path.join(dir, 'LICENSE');
  const localText = existsSync(licenceFile) ? readFileSync(licenceFile, 'utf8') : '';
  const localLicence = /GNU GENERAL PUBLIC LICENSE[\s\S]{0,120}Version 3/.test(localText)
    ? 'GPL-3.0'
    : /\bMIT License\b/.test(localText)
      ? 'MIT'
      : null;
  if (localLicence && localLicence !== f.licence)
    warn(
      slug,
      `the local clone says ${localLicence}, GitHub says ${f.licence}: the site says ${f.licence} until the change is pushed`,
    );

  const declared = (() => {
    const project = path.join(dir, 'project.yml');
    if (existsSync(project)) return /iOS:\s*"?([\d.]+)"?/.exec(readFileSync(project, 'utf8'))?.[1];
    for (const plist of ['Resources/Info.plist']) {
      const file = path.join(dir, plist);
      if (existsSync(file))
        return /LSMinimumSystemVersion<\/key>\s*<string>([\d.]+)</.exec(
          readFileSync(file, 'utf8'),
        )?.[1];
    }
    return undefined;
  })();
  const platformName = f.minOs.split(' ')[0];
  if (!declared) warn(slug, 'could not read the declared minimum system');
  else if (`${platformName} ${declared}` !== f.minOs)
    warn(
      slug,
      `the published release declares ${f.minOs}, the local source declares ${declared} (a later change)`,
    );
  else ok(slug, `minimum system ${f.minOs}`);

  // Screenshots are the repository's own files.
  const shotDir = path.join(dir, 'docs', 'screenshots');
  const siteDir = path.join(root, 'src', 'assets', 'apps', slug);
  if (existsSync(shotDir)) {
    const { readdirSync } = await import('node:fs');
    for (const file of readdirSync(shotDir)) {
      const here = path.join(siteDir, file);
      if (!existsSync(here))
        warn(slug, `screenshot ${file} is in the repository but not on the site`);
      else if (sha(here) !== sha(path.join(shotDir, file)))
        warn(slug, `screenshot ${file} differs from the repository's copy`);
    }
  }

  // The privacy statement is the repository's own file.
  const copy = path.join(root, 'src', 'content', 'privacy', `${slug}.md`);
  const current = readFileSync(path.join(dir, 'PRIVACY.md'), 'utf8').replace(/^# .*\n+/, '');
  const copied = existsSync(copy)
    ? readFileSync(copy, 'utf8').replace(/^---[\s\S]*?---\n\n/, '')
    : '';
  if (copied !== current)
    warn(
      slug,
      'the privacy page differs from PRIVACY.md in the local clone (run npm run sync:privacy)',
    );
  else ok(slug, 'privacy statement identical to PRIVACY.md');
}

// ---------- Android ----------
const androidFacts = JSON.parse(
  readFileSync(path.join(root, 'src/data/android-facts.json'), 'utf8'),
);
const raw = (repo, ref, file) => {
  try {
    return execFileSync(
      'gh',
      [
        'api',
        '-H',
        'Accept: application/vnd.github.raw',
        `repos/${org}/${repo}/contents/${file}?ref=${ref}`,
      ],
      { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] },
    );
  } catch {
    return null;
  }
};
for (const [key, f] of Object.entries(androidFacts)) {
  if (key.startsWith('_')) continue;
  const slug = `${key} (Android)`;
  const repo = `repos/${org}/${f.repo}`;

  const latest = JSON.parse(
    gh(
      `${repo}/releases`,
      '[.[] | select(.draft==false and .prerelease==false)] | .[0] | {tag: .tag_name, assets: [.assets[] | {name, size}]}',
    ) || 'null',
  );
  if (!latest?.tag) {
    fail(slug, 'cannot read the latest release');
    continue;
  }
  const version = latest.tag.replace(/^v/, '');
  if ((f.release ?? '') !== version)
    fail(slug, `site says release ${f.release}, GitHub says ${version}`);
  else ok(slug, `release ${version}`);

  const apk = latest.assets.find((a) => a.name === f.apkName);
  if (!apk) fail(slug, `the release has no ${f.apkName}`);
  else if (apk.size !== f.apkBytes)
    fail(slug, `the APK is ${apk.size} bytes on GitHub, the site says ${f.apkBytes}`);
  else ok(slug, `${f.apkName}, ${apk.size} bytes`);
  if (!latest.assets.some((a) => a.name === `${f.apkName}.sha256`))
    fail(
      slug,
      `the release has no ${f.apkName}.sha256, which the page tells people to check against`,
    );

  const licence = gh(`${repo}/license`, '.license.spdx_id');
  if (licence !== f.licence) fail(slug, `site says ${f.licence}, the repository says ${licence}`);
  else ok(slug, `licence ${licence}`);

  const settings = gh(repo, '"\\(.has_issues) \\(.has_discussions) \\(.archived)"');
  const [issues, discussions, archived] = settings.split(' ');
  if (issues !== 'true') fail(slug, 'issues are off, the page links to them');
  if (discussions !== 'true') fail(slug, 'discussions are off');
  if (archived === 'true') fail(slug, 'the repository is archived');

  // The minimum system and the permissions are those of the released build.
  const minOs = minimumSystem({
    buildGradle: raw(f.repo, latest.tag, 'app/build.gradle.kts') ?? '',
  });
  if (minOs !== f.minOs) fail(slug, `the release declares ${minOs}, the site says ${f.minOs}`);
  else ok(slug, `minimum system ${minOs}`);
  const declared = manifestPermissions(raw(f.repo, latest.tag, 'app/src/main/AndroidManifest.xml'));
  if (JSON.stringify(declared) !== JSON.stringify([...(f.permissions ?? [])].sort()))
    fail(
      slug,
      `the released manifest declares ${declared.join(', ') || 'none'}, the site says ${(f.permissions ?? []).join(', ') || 'none'}`,
    );
  else ok(slug, `${declared.length} permission(s) as released`);

  // The privacy statement the site shows is the repository's, at the released tag.
  const published = (raw(f.repo, latest.tag, 'PRIVACY.md') ?? '').replace(/^# .*\n+/, '');
  const copy = path.join(root, 'src', 'content', 'privacy', `${key}-android.md`);
  const shown = existsSync(copy)
    ? readFileSync(copy, 'utf8').replace(/^---[\s\S]*?---\n\n/, '')
    : '';
  if (!published) fail(slug, 'cannot read PRIVACY.md at the release');
  else if (shown !== published)
    fail(
      slug,
      'the privacy page differs from PRIVACY.md at the release (run npm run sync:privacy -- --android)',
    );
  else ok(slug, 'privacy statement identical to PRIVACY.md at the release');
}

console.log(`\n${failures} failure(s), ${warnings} warning(s)`);
process.exit(failures ? 1 : 0);
