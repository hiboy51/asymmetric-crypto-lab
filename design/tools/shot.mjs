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

/** PNG IHDR: width at byte 16, height at byte 20, big-endian. */
function pngSize(file) {
  const buf = fs.readFileSync(file);
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

const TARGETS = [
  { id: 'hero-a', file: 'hero-a-1440.png', width: 1440, height: 900 },
  { id: 'hero-b', file: 'hero-b-1440.png', width: 1440, height: 900 },
  { id: 'rsa-desktop', file: 'rsa-desktop-1440.png', width: 1440, height: 'auto' },
  { id: 'hero-a-mobile', file: 'hero-a-390.png', width: 390, height: 844 },
];

const { chromium } = loadPlaywrightCore();
const outDir = path.join(root, 'design', 'screens');
fs.mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch({ channel: 'chrome' });
const mockUrl = pathToFileURL(path.join(root, 'design', 'mock.html')).href;

const report = [];
const problems = [];

for (const t of TARGETS) {
  // Isolate the board at (0,0): no rounding drift, no viewport-size limit.
  const page = await browser.newPage({
    viewport: { width: Math.max(t.width, 400), height: 900 },
    deviceScaleFactor: 1,
  });
  await page.goto(`${mockUrl}?only=${t.id}`, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(200); // let conic-gradient masks settle

  const el = page.locator(`#${t.id}`);
  const box = await el.boundingBox();
  const height = t.height === 'auto' ? Math.round(box.height) : t.height;

  const file = path.join(outDir, t.file);
  // Solo mode puts the board at (0,0); an explicit integer clip keeps the
  // exported PNG exactly at spec size (element screenshots can round up 1px).
  await page.screenshot({
    path: file,
    fullPage: true,
    clip: { x: 0, y: 0, width: t.width, height },
  });

  const size = pngSize(file);
  const ok = size.width === t.width && size.height === height;
  if (!ok) problems.push(`${t.file}: expected ${t.width}×${height}, got ${size.width}×${size.height}`);
  report.push(
    `${t.file.padEnd(24)} ${String(size.width).padStart(4)}×${String(size.height).padStart(4)}  ${(
      fs.statSync(file).size / 1024
    ).toFixed(0)} KB  ${ok ? 'OK' : 'SIZE MISMATCH'}`,
  );

  if (t.id === 'hero-a') {
    // Font sanity, checked once on the main artboard.
    globalThis.__fonts = await page.evaluate(() =>
      [...document.querySelectorAll('#hero-a h1')].map((h) => getComputedStyle(h).fontFamily.split(',')[0]),
    );
  }
  await page.close();
}

await browser.close();
console.log(report.join('\n'));
console.log('hero-a h1 font:', JSON.stringify(globalThis.__fonts));
if (problems.length) {
  console.error('\nFAILED:\n' + problems.join('\n'));
  process.exit(1);
}
