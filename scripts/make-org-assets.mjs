// Makes the GitHub organization's banner (3200 x 880, JPEG) and avatar (1024 x 1024, PNG) from the brand mark
// and the app icons. The icons are the organization's profile icons; pass the folder that holds them:
//
//   node scripts/make-org-assets.mjs <icons folder>
//
// The folder must contain kitbag.png, mantissa.png, notchshelf.png, paddock.png, routeline.png, spellbar.png and
// tapdeck.png. The results go to public/press/ (org-banner.jpg, org-avatar.png).
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const iconsDir = process.argv[2];
if (!iconsDir) {
  console.error('Usage: node scripts/make-org-assets.mjs <icons folder>');
  process.exit(1);
}
const out = (name) => path.join(root, 'public', 'press', name);

const AMBER = '#f5a524';
const PAPER = '#f4f4f1';
const FONT = "-apple-system, 'Helvetica Neue', Helvetica, Arial, sans-serif";

// The mark (a beam on a fulcrum that points up), in a 30 x 18 box.
const mark = (stroke = PAPER) => `
  <path d="M2 11.5 28 5" stroke="${stroke}" stroke-width="2.4" stroke-linecap="round" fill="none"/>
  <path d="M15 8.7 19.4 17.2h-8.8L15 8.7Z" fill="${AMBER}"/>`;

// ---------- banner ----------
const W = 3200;
const H = 880;
const size = 280;
const gap = 68;
const iphone = ['routeline', 'kitbag', 'mantissa'];
const mac = ['notchshelf', 'paddock', 'spellbar', 'tapdeck'];
const macX = 1715;
const iphoneX = macX + (size + gap); // the iPhone row starts one icon to the right, as before
const macY = 520;
const iphoneY = 150;

const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#14171c"/>
      <stop offset="0.55" stop-color="#0b0c0e"/>
      <stop offset="1" stop-color="#1a1710"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.8" cy="0.5" r="0.45">
      <stop offset="0" stop-color="${AMBER}" stop-opacity="0.16"/>
      <stop offset="1" stop-color="${AMBER}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  <rect width="${W}" height="${H}" fill="url(#glow)"/>
  <g transform="translate(200 150) scale(5.2)">${mark()}</g>
  <text x="196" y="430" font-family="${FONT}" font-weight="800" font-size="196" letter-spacing="-5" fill="${PAPER}">Tiny Levers</text>
  <text x="200" y="540" font-family="${FONT}" font-weight="500" font-size="66" fill="#c4c8d2">Small tools.</text>
  <text x="200" y="620" font-family="${FONT}" font-weight="500" font-size="66" fill="${AMBER}">Remarkable possibilities.</text>
  <rect x="200" y="672" width="110" height="9" rx="4.5" fill="${AMBER}"/>
  <text x="200" y="766" font-family="${FONT}" font-weight="700" font-size="40" letter-spacing="6" fill="${AMBER}">FREE  ·  OPEN SOURCE  ·  BY KOHSKAY</text>
  <text x="${iphoneX}" y="${iphoneY - 30}" font-family="${FONT}" font-weight="600" font-size="30" letter-spacing="7" fill="#8f96a8">IPHONE</text>
  <text x="${macX}" y="${macY - 30}" font-family="${FONT}" font-weight="600" font-size="30" letter-spacing="7" fill="#8f96a8">MAC</text>
</svg>`;

const tile = async (name) =>
  sharp(await readFile(path.join(iconsDir, `${name}.png`)))
    .resize(size, size)
    .toBuffer();
const layers = [];
for (const [i, name] of iphone.entries())
  layers.push({ input: await tile(name), left: iphoneX + i * (size + gap), top: iphoneY });
for (const [i, name] of mac.entries())
  layers.push({ input: await tile(name), left: macX + i * (size + gap), top: macY });

await sharp(Buffer.from(svg))
  .composite(layers)
  .jpeg({ quality: 92, mozjpeg: true })
  .toFile(out('org-banner.jpg'));

// ---------- avatar: a full square (GitHub rounds it itself) ----------
const avatar = `
<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  <rect width="1024" height="1024" fill="#0b0c0e"/>
  <g transform="translate(112 262) scale(26.4)">${mark()}</g>
</svg>`;
await sharp(Buffer.from(avatar)).png().toFile(out('org-avatar.png'));
await writeFile(path.join(root, 'public', 'press', '.gitkeep'), '');
console.log('wrote public/press/org-banner.jpg and org-avatar.png');
