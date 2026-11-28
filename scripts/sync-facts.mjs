// Brings src/data/app-facts.json up to date with what GitHub says about each app: the latest published
// release, the licence, the minimum system declared in the release, and the support channels. The site
// reads that file, so the versions and the licence on the pages are the repositories' own, not typed in.
//
//   node scripts/sync-facts.mjs           update the file, fail (exit 1) when GitHub cannot be read
//   node scripts/sync-facts.mjs --soft    the build mode: never fail; whatever cannot be read keeps the
//                                         value stored in the file, and the build goes on with it
//   node scripts/sync-facts.mjs --dry     show what would change and write nothing
//
// `npm run build` runs it with --soft first. GitHub allows 60 unauthenticated calls an hour; this makes
// three per app. A token (GITHUB_TOKEN, or the one `gh` holds on a developer's machine) lifts the limit.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { buildFacts } from './facts-core.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const file = path.join(root, 'src/data/app-facts.json');
const soft = process.argv.includes('--soft');
const dry = process.argv.includes('--dry');

const siteSource = readFileSync(path.join(root, 'src/data/site.ts'), 'utf8');
const org = /githubOrg: '([^']+)'/.exec(siteSource)?.[1];
if (!org) throw new Error('githubOrg not found in src/data/site.ts');

const token =
  process.env.GITHUB_TOKEN ||
  (() => {
    try {
      return execFileSync('gh', ['auth', 'token'], {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'ignore'],
      }).trim();
    } catch {
      return '';
    }
  })();

const headers = {
  Accept: 'application/vnd.github+json',
  'User-Agent': 'tiny-levers-site-build',
  'X-GitHub-Api-Version': '2022-11-28',
  ...(token ? { Authorization: `Bearer ${token}` } : {}),
};

async function get(url, init) {
  const response = await fetch(url, { ...init, signal: AbortSignal.timeout(15000) });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`${response.status} ${response.statusText} for ${url}`);
  return response;
}
const api = async (endpoint) =>
  (await get(`https://api.github.com/${endpoint}`, { headers }))?.json();
const raw = async (repo, ref, filePath) =>
  (await get(`https://raw.githubusercontent.com/${org}/${repo}/${ref}/${filePath}`))?.text();

const previous = JSON.parse(readFileSync(file, 'utf8'));
const next = { ...previous };
const problems = [];
const changes = [];

for (const [slug, before] of Object.entries(previous)) {
  if (slug.startsWith('_')) continue;
  try {
    const repoInfo = await api(`repos/${org}/${before.repo}`);
    if (!repoInfo) throw new Error(`repository ${org}/${before.repo} not found`);
    const releases = await api(`repos/${org}/${before.repo}/releases?per_page=20`);
    // The minimum system is read from the released version; before a first release, from the default branch.
    const tag = (releases ?? []).find((r) => !r.draft && !r.prerelease)?.tag_name;
    const ref = tag ?? repoInfo.default_branch;
    const [projectYml, infoPlist] = await Promise.all([
      raw(before.repo, ref, 'project.yml'),
      raw(before.repo, ref, 'Resources/Info.plist'),
    ]);
    const { facts, kept } = buildFacts({
      previous: before,
      repoInfo,
      releases: releases ?? [],
      projectYml,
      infoPlist,
    });
    for (const name of kept)
      problems.push(`${slug}: could not read ${name}, kept the stored value`);
    for (const key of Object.keys(facts)) {
      if (JSON.stringify(facts[key]) !== JSON.stringify(before[key]))
        changes.push(
          `${slug}.${key}: ${JSON.stringify(before[key])} -> ${JSON.stringify(facts[key])}`,
        );
    }
    next[slug] = facts;
  } catch (error) {
    problems.push(`${slug}: ${error.message}; kept the stored facts`);
  }
}

for (const line of changes) console.log(`  changed  ${line}`);
for (const line of problems) console.log(`  ${soft ? 'warn   ' : 'FAIL   '} ${line}`);
console.log(
  changes.length
    ? `${changes.length} fact(s) differ from the stored file${dry ? ' (dry run, nothing written)' : ''}`
    : 'The stored facts already match GitHub',
);

if (changes.length && !dry) writeFileSync(file, `${JSON.stringify(next, null, 2)}\n`);
process.exit(problems.length && !soft ? 1 : 0);
