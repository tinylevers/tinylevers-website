// Copies each listed app's PRIVACY.md from its local repository into src/content/privacy/, unchanged
// except for the first heading, so the site's privacy pages are the apps' own statements and never a
// paraphrase. Run `npm run sync:privacy` after an app's PRIVACY.md changes, then rebuild.
//
// By default it reads the file in the app's working folder. To take the statement of a given commit instead (an
// app's thread names the commit of the text to publish), pass `slug=commit`, for example:
//   npm run sync:privacy -- routeline=09ed9f8 mantissa=1a2b3c4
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
    .map((arg) => arg.split('='))
    .filter(([slug, hash]) => slug && hash),
);

// With `slug=commit` arguments only those apps are synced; with none, all of them are, from their working folders.
const only = Object.keys(at);
for (const [slug, name, folder] of apps) {
  if (only.length && !(slug in at)) continue;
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
