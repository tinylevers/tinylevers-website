// Generates the icons and the social preview images that live in public/.
// Run with `npm run assets` after changing the brand or the app list. The output is committed.
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import sharp from 'sharp';

import { CRANK, crankState, shelfY } from '../src/lib/crank.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pub = (...p) => path.join(root, 'public', ...p);
const asset = (...p) => path.join(root, 'src', 'assets', 'apps', ...p);

const INK = '#0b0c0e';
const PAPER = '#f4f4f1';
const AMBER = '#f5a524';
const FONT = "'Helvetica Neue', Helvetica, Arial, sans-serif";

// The bell crank, drawn in a 1200 x 630 frame (the finished state of the home hero). `scale`, `ox` and `oy` place it.
function lever({ ox = 0, oy = 0, scale = 1 } = {}) {
  const { px, py, armL, armS, w, a1, blockW, blockH, ground } = CRANK;
  const st = crankState(a1);
  const shelf = shelfY();
  return `<g transform="translate(${ox} ${oy}) scale(${scale})">
    <line x1="40" y1="${ground}" x2="1160" y2="${ground}" stroke="#3a3d44" stroke-width="3"/>
    <rect x="${px - 9}" y="${py}" width="18" height="${ground - py}" fill="#2a2d33" stroke="#5a5e66" stroke-width="2"/>
    <line x1="${px + w / 2}" y1="${shelf}" x2="1160" y2="${shelf}" stroke="#5a5e66" stroke-width="3"/>
    <g transform="translate(${st.blockX.toFixed(1)} 0)">
      <rect x="0" y="${shelf - blockH}" width="${blockW}" height="${blockH}" rx="22" fill="#1d2025" stroke="#8a8f98" stroke-width="2"/>
      <path d="M36 ${shelf - blockH / 2} H${blockW - 36} M36 ${shelf - blockH / 2 + 24} H${blockW - 56}" stroke="#8a8f98" stroke-width="3" stroke-linecap="round"/>
    </g>
    <g transform="rotate(${a1} ${px} ${py})">
      <path d="M${px + armL} ${py}H${px}V${py - armS}" stroke="${PAPER}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    </g>
    <circle cx="${px}" cy="${py}" r="30" fill="#14161a" stroke="#8a8f98" stroke-width="2.5"/>
    <circle cx="${px}" cy="${py}" r="11" fill="${AMBER}"/>
    <g transform="translate(${st.end.x.toFixed(1)} ${st.end.y.toFixed(1)})">
      <circle cx="0" cy="${-w / 2 - 18}" r="16" fill="${AMBER}"/>
      <path d="M0 -92 V-64 M-11 -74 L0 -62 L11 -74" stroke="${AMBER}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    </g>
  </g>`;
}

// The small mark: a bell crank turned a little on its amber pivot, in a 28 x 26 box.
const mark = (stroke = PAPER) => `
  <g transform="rotate(10 5.5 20)">
    <path d="M5.5 8V20H22.5" stroke="${stroke}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <circle cx="5.5" cy="20" r="3.1" fill="${AMBER}"/>
  </g>`;

const faviconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
  <rect width="32" height="32" rx="7" fill="${INK}"/>
  <g transform="translate(2 2.5)" fill="none">${mark()}</g>
</svg>
`;

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

function wrap(text, max) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    if ((line + ' ' + w).trim().length > max) {
      lines.push(line);
      line = w;
    } else {
      line = (line + ' ' + w).trim();
    }
  }
  if (line) lines.push(line);
  return lines;
}

function ogSvg({ title, line, brand = 'Tiny Levers', withLever = false }) {
  const lines = wrap(line, withLever ? 46 : 34);
  const text = lines
    .map(
      (l, i) =>
        `<text x="80" y="${(withLever ? 250 : 380) + i * 52}" font-family="${FONT}" font-size="40" fill="${AMBER}">${esc(l)}</text>`,
    )
    .join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
    <rect width="1200" height="630" fill="${INK}"/>
    ${withLever ? lever({ ox: 560, oy: 190, scale: 0.6 }) : ''}
    <text x="80" y="${withLever ? 170 : 300}" font-family="${FONT}" font-size="${withLever ? 92 : 84}" font-weight="700" fill="${PAPER}">${esc(title)}</text>
    ${text}
    <text x="80" y="${withLever ? 604 : 580}" font-family="${FONT}" font-size="26" fill="#8a8f98">${esc(brand)}</text>
  </svg>`;
}

const apps = [
  {
    slug: 'mantissa',
    name: 'Mantissa',
    line: 'A scientific and graphing calculator that gives exact answers.',
    icon: 'mantissa/icon.png',
  },
  {
    slug: 'routeline',
    name: 'Routeline',
    line: 'A fast, live bus map for Madison, Wisconsin.',
    icon: 'routeline/icon.png',
  },
  {
    slug: 'kitbag',
    name: 'Kitbag',
    line: "A student's everyday tools in one app.",
    icon: 'kitbag/icon.png',
  },
  {
    slug: 'tapdeck',
    name: 'Tapdeck',
    line: 'Audio routing, mixing and recording for macOS.',
    icon: 'tapdeck/icon.png',
  },
  {
    slug: 'paddock',
    name: 'Paddock',
    line: 'The on/off switch for your local Ollama server.',
    icon: 'paddock/icon.png',
  },
];

await mkdir(pub('og'), { recursive: true });
await writeFile(pub('favicon.svg'), faviconSvg);
const fav = Buffer.from(faviconSvg);
await sharp(fav, { density: 600 }).resize(48, 48).png().toFile(pub('favicon-48.png'));
await sharp(fav, { density: 900 }).resize(180, 180).png().toFile(pub('apple-touch-icon.png'));
await sharp(fav, { density: 1200 }).resize(512, 512).png().toFile(pub('icon-512.png'));

await sharp(
  Buffer.from(
    ogSvg({
      title: 'Tiny Levers',
      line: 'Small tools. Remarkable possibilities.',
      brand: 'Simple, high-quality apps for Mac, iPhone and iPad',
      withLever: true,
    }),
  ),
)
  .png()
  .toFile(pub('og', 'default.png'));

for (const app of apps) {
  const iconSize = 220;
  const icon = await sharp(asset(app.icon)).resize(iconSize, iconSize).png().toBuffer();
  const mask = Buffer.from(
    `<svg width="${iconSize}" height="${iconSize}"><rect width="${iconSize}" height="${iconSize}" rx="${iconSize * 0.225}"/></svg>`,
  );
  const rounded = await sharp(icon)
    .composite([{ input: mask, blend: 'dest-in' }])
    .png()
    .toBuffer();
  const base = Buffer.from(
    ogSvg({ title: app.name, line: app.line, brand: 'Tiny Levers by Kohskay' })
      .replace(/(<text x="80")/g, '<text x="340"')
      .replace(/<text x="340" y="580"/, '<text x="80" y="580"'),
  );
  await sharp(base)
    .composite([{ input: rounded, left: 80, top: 200 }])
    .png()
    .toFile(pub('og', `${app.slug}.png`));
}
console.log('assets written to public/');
