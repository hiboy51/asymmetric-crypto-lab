/**
 * Audit the running v1 site at http://127.0.0.1:4173 and capture evidence.
 *
 * PLAYWRIGHT_BROWSERS_PATH=$PWD/.playwright-browsers node design/v2/tools/audit.mjs
 */
import path from 'node:path';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../../..');
const require = createRequire(path.join(root, 'package.json'));

function loadPlaywrightCore() {
  try {
    return require('playwright-core');
  } catch {
    const pnpm = path.join(root, 'node_modules', '.pnpm');
    const dir = fs.readdirSync(pnpm).find((d) => d.startsWith('playwright-core@'));
    return require(path.join(pnpm, dir, 'node_modules', 'playwright-core'));
  }
}

const { chromium } = loadPlaywrightCore();
const out = path.join(root, 'design/v2/audit');
fs.mkdirSync(out, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' });
await page.evaluate(() => document.fonts.ready);

const metrics = await page.evaluate(() => {
  const px = (v) => Math.round(parseFloat(v) * 100) / 100;
  const cs = (el) => getComputedStyle(el);
  const main = document.querySelector('main') ?? document.body;

  // pick the longest paragraph as the reading specimen
  const ps = [...main.querySelectorAll('p')].filter((p) => p.textContent.trim().length > 80);
  const sample = ps.sort((a, b) => b.textContent.length - a.textContent.length)[0];
  const s = cs(sample);
  const range = document.createRange();
  range.selectNodeContents(sample);
  const lines = range.getClientRects().length;

  // smallest type used anywhere meaningful
  const all = [...main.querySelectorAll('p,span,em,strong,li,button,label,div')];
  const sizes = all
    .map((el) => parseFloat(cs(el).fontSize))
    .filter((n) => Number.isFinite(n));
  const hist = {};
  sizes.forEach((v) => (hist[v] = (hist[v] ?? 0) + 1));
  const tiny = [...main.querySelectorAll('*')].filter((el) => {
    const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1);
    return own && parseFloat(cs(el).fontSize) < 12;
  });

  // reading column width: the closest block wrapping the sample paragraph
  let col = sample;
  while (col.parentElement && col.getBoundingClientRect().width < 700) col = col.parentElement;

  // demo panel: the box that wraps the chapter demo
  const demos = [...main.querySelectorAll('div')].filter((d) =>
    /demo|local only|本地计算/i.test(d.textContent.slice(0, 80)) && d.querySelector('[aria-label],canvas,svg,input'),
  );
  const demo = demos.sort((a, b) => b.clientWidth - a.clientWidth)[0];

  const chapters = [...document.querySelectorAll('section[id^="ch"]')].map((sec) => ({
    id: sec.id,
    height: Math.round(sec.getBoundingClientRect().height),
  }));

  const kickers = [...main.querySelectorAll('p')].filter((p) => /第 0\d 章|CHAPTER 0\d/i.test(p.textContent)).length;

  return {
    bodyFont: s.fontSize,
    bodyLineHeight: px(s.lineHeight),
    bodyLineHeightRatio: px(parseFloat(s.lineHeight) / parseFloat(s.fontSize)),
    bodyColor: s.color,
    pageBg: cs(document.body).backgroundColor,
    sampleWidth: Math.round(sample.getBoundingClientRect().width),
    sampleCharsPerLine: Math.round(sample.textContent.replace(/\s/g, '').length / Math.max(lines, 1)),
    sampleLines: lines,
    columnWidth: Math.round(col.getBoundingClientRect().width),
    demoWidth: demo ? Math.round(demo.getBoundingClientRect().width) : null,
    scrollHeight: document.documentElement.scrollHeight,
    chapters,
    tinyTextNodes: tiny.length,
    fontHistogram: Object.entries(hist)
      .sort((a, b) => Number(a[0]) - Number(b[0]))
      .map(([k, v]) => `${k}px:${v}`),
    kickers,
    labels: [...new Set([...main.querySelectorAll('.label-micro')].map((e) => `${parseFloat(cs(e).fontSize)}px/${px(cs(e).letterSpacing)}`))],
  };
});

// --- screenshots -----------------------------------------------------------
async function shoot(name, opts = {}) {
  await page.screenshot({ path: path.join(out, name), ...opts });
}

await shoot('01-hero-1440.png');

// chapter 01 opening
await page.evaluate(() => document.querySelector('#ch01')?.scrollIntoView());
await page.waitForTimeout(400);
await shoot('02-ch01-opening-1440.png');

// the "why shift letters" block
const target = page.locator('#ch01 h3', { hasText: '为什么演示用「位移」' }).first();
if (await target.count()) {
  await target.scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollBy(0, -140));
  await page.waitForTimeout(300);
  await shoot('03-ch01-shift-block-1440.png');
}

// chapter 04 demo panel
const ch04 = page.locator('#ch04');
if (await ch04.count()) {
  await ch04.scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  const box = await ch04.boundingBox();
  await page.evaluate((y) => window.scrollTo(0, y), (box?.y ?? 0) + 900);
  await page.waitForTimeout(400);
  await shoot('04-ch04-demo-1440.png');
}

// mobile
const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
await mobile.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' });
await mobile.evaluate(() => document.fonts.ready);
await mobile.screenshot({ path: path.join(out, '05-mobile-hero-390.png') });
const overflow = await mobile.evaluate(() => ({
  scrollWidth: document.documentElement.scrollWidth,
  innerWidth: window.innerWidth,
}));

await browser.close();
fs.writeFileSync(path.join(out, 'metrics.json'), JSON.stringify({ metrics, overflow }, null, 2));
console.log(JSON.stringify({ metrics, overflow }, null, 2));
