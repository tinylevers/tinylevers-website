// Copies the app icons and screenshots into public/press/ for the press kit page, and writes the
// brand mark as an SVG. Run with `npm run assets` (after make-assets.mjs). The output is committed.
import { copyFile, mkdir, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = path.join(root, 'src', 'assets', 'apps');
const out = path.join(root, 'public', 'press');

await mkdir(path.join(out, 'icons'), { recursive: true });
await mkdir(path.join(out, 'screenshots'), { recursive: true });

for (const slug of await readdir(source)) {
  const files = await readdir(path.join(source, slug));
  for (const file of files) {
    const from = path.join(source, slug, file);
    if (file === 'icon.png') {
      // Icons are limited to 512 px so the press page stays light.
      await sharp(from)
        .resize(512, 512, { fit: 'inside' })
        .png()
        .toFile(path.join(out, 'icons', `${slug}.png`));
    } else {
      await copyFile(from, path.join(out, 'screenshots', `${slug}-${file}`));
    }
  }
}

const mark = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 28 26" fill="none">
  <g transform="rotate(10 5.5 20)">
    <path d="M5.5 8V20H22.5" stroke="#0b0c0e" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="5.5" cy="20" r="3.1" fill="#f5a524"/>
  </g>
</svg>
`;
await writeFile(path.join(out, 'tiny-levers-mark.svg'), mark);
console.log('press assets written to public/press/');
