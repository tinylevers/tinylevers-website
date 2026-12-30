// Copies each listed app's PRIVACY.md from its local repository into src/content/privacy/, unchanged
// except for the first heading, so the site's privacy pages are the apps' own statements and never a
// paraphrase. Run `npm run sync:privacy` after an app's PRIVACY.md changes, then rebuild.
//
// By default it reads the file in the app's working folder. To take the statement of a given commit instead (an
// app's thread names the commit of the text to publish), pass `slug=commit`, for example:
//   npm run sync:privacy -- routeline=09ed9f8 mantissa=1a2b3c4
//
// The Android apps (`mantissa-android`, `routeline-android`, `kitbag-android`) are different: their statement is
// the one published with the latest release, read from GitHub at that release's tag (or at `slug=ref`), because
// their working folders run ahead of what is released. `npm run sync:privacy -- --android` syncs only those.
import { execFileSync } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const software = path.join(os.homedir(), 'Developer', 'Projects', 'Software');

// slug, name, folder under Projects/Software
const apps = [
  ['mantissa', 'Mantissa', 'iOS/Mantissa'],
  ['routeline', 'Routeline', 'iOS/Routeline'],
  ['kitbag', 'Kitbag', 'iOS/Kitbag'],
  ['tapdeck', 'Tapdeck', 'mac-utilities/Tapdeck'],
  ['paddock', 'Paddock', 'mac-utilities/Paddock'],
];

await mkdir(path.join(root, 'src', 'content', 'privacy'), { recursive: true });
const today = new Date().toISOString().slice(0, 10);
const at = Object.fromEntries(
  process.argv
    .slice(2)
    .filter((arg) => !arg.startsWith('--'))
    .map((arg) => arg.split('='))
    .filter(([slug, hash]) => slug && hash),
);

// With `slug=commit` arguments only those apps are synced; with none, all of them are, from their working folders.
const only = Object.keys(at);
const androidOnly = process.argv.includes('--android');
for (const [slug, name, folder] of apps) {
  if (androidOnly || (only.length && !(slug in at))) continue;
  const dir = path.join(software, folder);
  const ref = at[slug];
  const text = ref
    ? execFileSync('git', ['-C', dir, 'show', `${ref}:PRIVACY.md`], { encoding: 'utf8' })
    : await readFile(path.join(dir, 'PRIVACY.md'), 'utf8');
  const commit = execFileSync('git', ['-C', dir, 'rev-parse', '--short', ref ?? 'HEAD'])
    .toString()
    .trim();
  // The page supplies its own h1, so the document's own first heading is dropped.
  const body = text.replace(/^# .*\n+/, '');
  const out = `---\napp: ${name}\nsourceCommit: ${commit}\nsyncedOn: ${today}\n---\n\n${body}`;
  await writeFile(path.join(root, 'src', 'content', 'privacy', `${slug}.md`), out);
  console.log(`${slug}: ${text.split('\n').length} lines from ${commit}`);
}

// The Android apps: the statement at the tag of the release the site shows.
const siteSource = await readFile(path.join(root, 'src', 'data', 'site.ts'), 'utf8');
const org = /githubOrg: '([^']+)'/.exec(siteSource)?.[1];
if (!org) throw new Error('githubOrg not found in src/data/site.ts');
const androidFacts = JSON.parse(
  await readFile(path.join(root, 'src', 'data', 'android-facts.json'), 'utf8'),
);
const gh = (args) => execFileSync('gh', ['api', ...args], { encoding: 'utf8' });
for (const [slug, f] of Object.entries(androidFacts)) {
  if (slug.startsWith('_')) continue;
  const key = `${slug}-android`;
  if (!androidOnly && only.length && !(key in at)) continue;
  const ref = at[key] ?? `v${f.release}`;
  const text = gh([
    '-H',
    'Accept: application/vnd.github.raw',
    `repos/${org}/${f.repo}/contents/PRIVACY.md?ref=${ref}`,
  ]);
  const commit = gh([`repos/${org}/${f.repo}/commits/${ref}`, '--jq', '.sha[0:7]']).trim();
  const body = text.replace(/^# .*\n+/, '');
  const name = f.repo.replace(/-Android$/, '');
  const out = `---\napp: ${name} (Android)\nsourceCommit: ${commit}\nsyncedOn: ${today}\n---\n\n${body}`;
  await writeFile(path.join(root, 'src', 'content', 'privacy', `${key}.md`), out);
  console.log(`${key}: ${text.split('\n').length} lines from ${commit} (${ref})`);
}
