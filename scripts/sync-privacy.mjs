// Copies each listed app's PRIVACY.md from its local repository into src/content/privacy/, unchanged
// except for the first heading, so the site's privacy pages are the apps' own statements and never a
// paraphrase. Run `npm run sync:privacy` after an app's PRIVACY.md changes, then rebuild.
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

for (const [slug, name, folder] of apps) {
  const dir = path.join(software, folder);
  const text = await readFile(path.join(dir, 'PRIVACY.md'), 'utf8');
  const commit = execFileSync('git', ['-C', dir, 'rev-parse', '--short', 'HEAD']).toString().trim();
  // The page supplies its own h1, so the document's own first heading is dropped.
  const body = text.replace(/^# .*\n+/, '');
  const out = `---\napp: ${name}\nsourceCommit: ${commit}\nsyncedOn: ${today}\n---\n\n${body}`;
  await writeFile(path.join(root, 'src', 'content', 'privacy', `${slug}.md`), out);
  console.log(`${slug}: ${text.split('\n').length} lines from ${commit}`);
}
