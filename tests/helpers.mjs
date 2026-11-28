// Shared helpers for the tests: read a built site and its pages.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const SITE_URL = (process.env.SITE_URL || 'https://tinylevers.pages.dev').replace(/\/$/, '');
export const facts = JSON.parse(readFileSync(path.join(root, 'src/data/app-facts.json'), 'utf8'));
export const APPS = Object.keys(facts).filter((key) => !key.startsWith('_'));

export function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });
}

export function load(distName) {
  const dist = path.join(root, distName);
  const pages = walk(dist)
    .filter((f) => f.endsWith('.html'))
    .map((file) => {
      const rel = path.relative(dist, file).replaceAll(path.sep, '/');
      const urlPath =
        rel === 'index.html'
          ? '/'
          : rel === '404.html'
            ? '/404/'
            : `/${rel.replace(/index\.html$/, '')}`;
      return { file, rel, urlPath, html: readFileSync(file, 'utf8'), is404: rel === '404.html' };
    });
  return { dist, pages };
}

export const attr = (html, re) => (html.match(re) || [])[1];
export const decode = (s = '') =>
  s
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
export const jsonLd = (html) =>
  (html.match(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g) || []).map((block) =>
    JSON.parse(block.replace(/^<script[^>]*>/, '').replace(/<\/script>$/, '')),
  );
export const textOf = (html) =>
  decode(
    html
      .replace(/<script[\s\S]*?<\/script>/g, ' ')
      .replace(/<style[\s\S]*?<\/style>/g, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' '),
  );
