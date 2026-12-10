/**
 * Evidence screenshots for the typography audit.
 *   PLAYWRIGHT_BROWSERS_PATH=$PWD/.playwright-browsers node design/typography/tools/shots.mjs
 */
import path from 'node:path';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../../..');
const require = createRequire(path.join(root, 'package.json'));
const { chromium } = (() => {
  try {
    return require('playwright-core');
  } catch {
    const pnpm = path.join(root, 'node_modules', '.pnpm');
    const dir = fs.readdirSync(pnpm).find((d) => d.startsWith('playwright-core@'));
    return require(path.join(pnpm, dir, 'node_modules', 'playwright-core'));
  }
})();

const OUT = path.join(root, 'design/typography/screens');
fs.mkdirSync(OUT, { recursive: true });

const SITES = {
  live: 'https://hiboy51.github.io/asymmetric-crypto-lab/',
  local: 'http://127.0.0.1:4173/',
};

const browser = await chromium.launch();

async function pageAt(site, width) {
  const page = await browser.newPage({ viewport: { width, height: 900 }, deviceScaleFactor: 1 });
  await page.goto(SITES[site], { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => {
    document.documentElement.style.scrollBehavior = 'auto';
  });
  return page;
}

/** Screenshot the element plus `pad` px around it, full width. */
async function shotElement(page, site, sel, width, name, pad = 24, index = 0) {
  const box = await page.evaluate(([s, i]) => {
    const el = document.querySelectorAll(s)[i];
    if (!el) return null;
    el.scrollIntoView({ block: 'center', behavior: 'instant' });
    const r = el.getBoundingClientRect();
    return { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height };
  }, [sel, index]);
  if (!box) {
    console.warn('missing', sel, site, width);
    return;
  }
  // fullPage clips paint sticky headers at the current scroll offset — go home first
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(150);
  await page.screenshot({
    path: path.join(OUT, `${site}-${name}-${width}.png`),
    fullPage: true,
    clip: {
      x: Math.max(0, Math.round(box.x - pad)),
      y: Math.max(0, Math.round(box.y - pad)),
      width: Math.min(width, Math.round(box.w + pad * 2)),
      height: Math.round(box.h + pad * 2),
    },
  });
}

// ---- live: hero at every width -------------------------------------------
for (const w of [360, 390, 768, 1024, 1440]) {
  const page = await pageAt('live', w);
  await page.screenshot({ path: path.join(OUT, `live-hero-${w}.png`), clip: { x: 0, y: 0, width: w, height: 900 } });
  await page.close();
}

// ---- local: hero (fixed build) ------------------------------------------
for (const w of [390, 1024]) {
  const page = await pageAt('local', w);
  await page.screenshot({ path: path.join(OUT, `local-hero-${w}.png`), clip: { x: 0, y: 0, width: w, height: 900 } });
  await page.close();
}

// ---- live: chapter titles + problem headings -----------------------------
const headingJobs = [
  { sel: '#ch01 h2', name: 'ch01-title' },
  { sel: '#ch03 h2', name: 'ch03-title' },
  { sel: '#ch05 h2', name: 'ch05-title' },
  { sel: '#ch05 h3', name: 'ch05-h3-cert', index: 0 },
  { sel: '#ch05 h3', name: 'ch05-h3-https', index: 1 },
  { sel: '#ch02 h2', name: 'ch02-title' },
  { sel: '#ch04 h2', name: 'ch04-title' },
  { sel: '#ch06 h2', name: 'ch06-title' },
];
const widthsForHeadings = [360, 390, 768, 1024, 1440];
for (const w of widthsForHeadings) {
  const page = await pageAt('live', w);
  for (const job of headingJobs) {
    await shotElement(page, 'live', job.sel, w, job.name, 28, job.index ?? 0);
  }
  await page.close();
}

// ---- live: demo panels at narrow widths ---------------------------------
const demoJobs = [
  { sel: '#ch03 [class*="rounded-lg"]', name: 'demo-ch03' },
  { sel: '#ch04 [class*="rounded-lg"]', name: 'demo-ch04' },
  { sel: '#ch06 [class*="rounded-lg"]', name: 'demo-ch06' },
];
for (const w of [360, 390, 768, 1024]) {
  const page = await pageAt('live', w);
  for (const job of demoJobs) {
    await shotElement(page, 'live', job.sel, w, job.name, 20);
  }
  await page.close();
}

// ---- live: widows, number+unit, sources ---------------------------------
{
  const page = await pageAt('live', 390);
  await shotElement(page, 'live', '#glossary dl', 390, 'glossary-widow', 20);
  await page.close();
}
{
  const page = await pageAt('live', 360);
  const box = await page.evaluate(() => {
    const el = [...document.querySelectorAll('#ch02 p')].find((x) => /2048\s*位/.test(x.textContent));
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height };
  });
  if (box) {
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(150);
    await page.screenshot({
      path: path.join(OUT, 'live-number-unit-360.png'),
      fullPage: true,
      clip: { x: Math.max(0, Math.round(box.x - 16)), y: Math.round(box.y - 16), width: Math.min(360, Math.round(box.w + 32)), height: Math.min(340, Math.round(box.h + 32)) },
    });
  }
  await page.close();
}
{
  const page = await pageAt('live', 360);
  await shotElement(page, 'live', '#sources', 360, 'sources-link', 20);
  await page.close();
}

// ---- local: same headings, for the fixed/failing comparison -------------
for (const w of [360, 390]) {
  const page = await pageAt('local', w);
  await shotElement(page, 'local', '#ch05 h3', w, 'ch05-h3-https', 28, 1);
  await page.close();
}

await browser.close();
console.log('screens:', fs.readdirSync(OUT).length);
