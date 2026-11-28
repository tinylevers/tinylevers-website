// Tells IndexNow search engines (Bing, Yandex, Seznam, Naver and others) which pages exist or changed,
// so they are crawled soon after a deploy. Run it by hand after the site is live:
//   SITE_URL=https://tinylevers.pages.dev node scripts/indexnow.mjs
// The key is public by design: the file public/<key>.txt proves that this site's owner sent the request.
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const site = (process.env.SITE_URL || 'https://tinylevers.pages.dev').replace(/\/$/, '');
const keyFile = readdirSync(path.join(root, 'public')).find((f) => /^[0-9a-f]{32}\.txt$/.test(f));
if (!keyFile) throw new Error('No key file in public/');
const key = keyFile.replace('.txt', '');

const sitemap = readFileSync(path.join(root, 'dist', 'sitemap-0.xml'), 'utf8');
const urlList = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);

const response = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({
    host: new URL(site).host,
    key,
    keyLocation: `${site}/${key}.txt`,
    urlList,
  }),
});
console.log(`IndexNow answered ${response.status} for ${urlList.length} URLs`);
