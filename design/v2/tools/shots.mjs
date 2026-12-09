/**
 * Export v2 specimens for both directions.
 *   PLAYWRIGHT_BROWSERS_PATH=$PWD/.playwright-browsers node design/v2/tools/shots.mjs
 */
import path from 'node:path';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../../..');
const require = createRequire(path.join(root, 'package.json'));

function pw() {
  try {
    return require('playwright-core');
  } catch {
    const pnpm = path.join(root, 'node_modules', '.pnpm');
    const dir = fs.readdirSync(pnpm).find((d) => d.startsWith('playwright-core@'));
    return require(path.join(pnpm, dir, 'node_modules', 'playwright-core'));
  }
}

const { chromium } = pw();
const outDir = path.join(root, 'design/v2/screens');
fs.mkdirSync(outDir, { recursive: true });

const THEMES = [
  { key: 'a', file: 'mock-a.html', name: '暖夜蓝图' },
  { key: 'b', file: 'mock-b.html', name: '日间工作台' },
];

const browser = await chromium.launch();
const report = {};

for (const t of THEMES) {
  const url = pathToFileURL(path.join(root, 'design/v2', t.file)).href;
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  await page.goto(url, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(250);

  const rect = async (sel) =>
    page.locator(sel).first().evaluate((el) => {
      const r = el.getBoundingClientRect();
      return {
        x: r.left + window.scrollX,
        y: r.top + window.scrollY,
        width: r.width,
        height: r.height,
        top: r.top,
      };
    });

  // 1. chapter opening (top bar + chapter head + first section)
  await page.screenshot({
    path: path.join(outDir, `${t.key}-01-chapter-open-1440.png`),
    clip: { x: 0, y: 0, width: 1440, height: 940 },
  });

  // 2. the reworked key-space section, full 1440 width
  const s13 = await rect('#s13');
  await page.screenshot({
    path: path.join(outDir, `${t.key}-02-keyspace-section-1440.png`),
    fullPage: true,
    clip: { x: 0, y: s13.y - 24, width: 1440, height: s13.height + 48 },
  });

  // 3. full-width demo band
  const demo = await rect('#demo');
  await page.screenshot({
    path: path.join(outDir, `${t.key}-03-demo-fullwidth-1440.png`),
    fullPage: true,
    clip: { x: 0, y: demo.y, width: 1440, height: demo.height },
  });

  // 4. whole page, 1440
  await page.screenshot({ path: path.join(outDir, `${t.key}-04-fullpage-1440.png`), fullPage: true });

  // metrics
  const m = await page.evaluate(() => {
    const cs = (el) => getComputedStyle(el);
    const p = document.querySelector('#s13 .prose p');
    const s = cs(p);
    const range = document.createRange();
    range.selectNodeContents(p);
    const lines = range.getClientRects().length;
    const demoEl = document.querySelector('.bench');
    const kicker = document.querySelector('.ch-kicker');
    const micro = document.querySelector('.bench-h .micro');
    const sizes = [...document.querySelectorAll('*')]
      .filter((el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1))
      .map((el) => parseFloat(cs(el).fontSize));
    const ch1 = document.querySelector('#ch01').getBoundingClientRect().height;
    const ch4 = document.querySelector('#ch04').getBoundingClientRect().height;
    return {
      bodyFont: s.fontSize,
      bodyLineHeight: Math.round(parseFloat(s.lineHeight) * 100) / 100,
      bodyRatio: Math.round((parseFloat(s.lineHeight) / parseFloat(s.fontSize)) * 100) / 100,
      bodyColor: s.color,
      bg: cs(document.body).backgroundColor,
      measure: Math.round(p.getBoundingClientRect().width),
      charsPerLine: Math.round(p.textContent.replace(/\s/g, '').length / Math.max(lines, 1)),
      demoWidth: Math.round(demoEl.getBoundingClientRect().width),
      kicker: parseFloat(cs(kicker).fontSize),
      micro: parseFloat(cs(micro).fontSize),
      minFont: Math.min(...sizes),
      scrollHeight: document.documentElement.scrollHeight,
      ch01: Math.round(ch1),
      ch04: Math.round(ch4),
      overflowX: document.documentElement.scrollWidth - window.innerWidth,
    };
  });

  // 5. mobile full page
  const mob = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  await mob.goto(url, { waitUntil: 'load' });
  await mob.evaluate(() => document.fonts.ready);
  await mob.waitForTimeout(250);
  await mob.screenshot({ path: path.join(outDir, `${t.key}-05-fullpage-390.png`), fullPage: true });
  await mob.screenshot({ path: path.join(outDir, `${t.key}-06-chapter-390.png`), fullPage: false });
  const mobMetrics = await mob.evaluate(() => ({
    scrollHeight: document.documentElement.scrollHeight,
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
    bodyFont: getComputedStyle(document.querySelector('#s13 .prose p')).fontSize,
    demoWidth: Math.round(document.querySelector('.bench').getBoundingClientRect().width),
  }));

  report[t.key] = { ...m, mobile: mobMetrics };
  await mob.close();
  await page.close();
}

await browser.close();
fs.writeFileSync(path.join(root, 'design/v2/screens/metrics-v2.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
