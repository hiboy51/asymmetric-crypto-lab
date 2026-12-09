/**
 * Render design/mock.html and export one PNG per artboard at exactly its
 * design size (deviceScaleFactor = 1, so 1440×900 → 1440×900 px).
 *
 * Usage:  node design/tools/shot.mjs
 * Requires: a locally installed Google Chrome (no browser download).
 */
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../..');
const require = createRequire(path.join(root, 'package.json'));

function loadPlaywrightCore() {
  try {
    return require('playwright-core');
  } catch {
    const pnpm = path.join(root, 'node_modules', '.pnpm');
    const dir = fs.readdirSync(pnpm).find((d) => d.startsWith('playwright-core@'));
    if (!dir) throw new Error('playwright-core not found in node_modules/.pnpm');
    return require(path.join(pnpm, dir, 'node_modules', 'playwright-core'));
  }
}

const TARGETS = [
  { id: 'hero-a', file: 'hero-a-1440.png' },
  { id: 'hero-b', file: 'hero-b-1440.png' },
  { id: 'rsa-desktop', file: 'rsa-desktop-1440.png' },
  { id: 'hero-a-mobile', file: 'hero-a-390.png' },
];

const { chromium } = loadPlaywrightCore();
const outDir = path.join(root, 'design', 'screens');
fs.mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage({
  viewport: { width: 1600, height: 1200 },
  deviceScaleFactor: 1,
});

await page.goto(pathToFileURL(path.join(root, 'design', 'mock.html')).href, {
  waitUntil: 'load',
});
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(300); // let conic-gradient masks settle

const report = [];
for (const t of TARGETS) {
  const el = page.locator(`#${t.id}`);
  const box = await el.boundingBox();
  await el.screenshot({ path: path.join(outDir, t.file) });
  const bytes = fs.statSync(path.join(outDir, t.file)).size;
  report.push(`${t.file}  box=${Math.round(box.width)}×${Math.round(box.height)}  ${(bytes / 1024).toFixed(0)} KB`);
}

// Font sanity: which family actually rendered the H1s.
const fonts = await page.evaluate(() => {
  const ids = ['hero-a', 'hero-b', 'rsa-desktop', 'hero-a-mobile'];
  return ids.map((id) => {
    const h = document.querySelector(`#${id} h1`);
    const cs = h ? getComputedStyle(h) : null;
    return { id, family: cs ? cs.fontFamily.split(',')[0] : null, size: cs ? cs.fontSize : null };
  });
});

await browser.close();
console.log(report.join('\n'));
console.log('fonts:', JSON.stringify(fonts));
