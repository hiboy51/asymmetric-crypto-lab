/**
 * Audit annotations: labels in the right margin, 1px leaders, no card overlay.
 *   PLAYWRIGHT_BROWSERS_PATH=$PWD/.playwright-browsers node design/v2/tools/annotate.mjs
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

const out = path.join(root, 'design/v2/audit');
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' });
await page.evaluate(() => document.fonts.ready);

// [selector, nth, label]
const SHOTS = [
  {
    file: '02-ch01-opening-annotated.png',
    scrollTo: '#ch01 h2',
    offset: -150,
    notes: [
      ['#ch01 h2', 0, '章标题 40px；01 占 96px 栏位，正文从 264 起'],
      ['#ch01 p.label-micro', 0, '微标签 11.7px + 2.1px 字距 < 12px 下限'],
      ['#ch01 p.text-lede', 0, '导语 20.6px vs 正文 18px，只差 2.6px'],
      ['#ch01 h3', 0, '小节标题 24px，距首段仅 12px'],
      ['#ch01 p.text-body', 0, '正文 18/29.35px（1.63）；栏宽 816 ≈ 45 字/行'],
    ],
  },
  {
    file: '03-ch01-shift-annotated.png',
    scrollTo: '#ch01 h3',
    scrollIndex: 2,
    offset: -120,
    notes: [
      ['#ch01 h3', 2, '标题是问句，读起来像对话'],
      ['#ch01 p.text-body', 5, '四段连续正文，同字号同颜色，无落点'],
      ['#ch01 p.text-body', 7, '正文自问自答「为什么只有 25 把钥匙？」'],
      ['#ch01 p.text-body', 8, '25→2²⁵⁶ 一句话带过：无表、无图、无提示'],
    ],
  },
];

for (const shot of SHOTS) {
  await page.evaluate(([sel, idx, off]) => {
    // the site sets scroll-behavior: smooth — kill it or every measurement
    // happens mid-animation and the labels land ~100px off.
    document.documentElement.style.scrollBehavior = 'auto';
    const el = document.querySelectorAll(sel)[idx ?? 0];
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + off, behavior: 'instant' });
  }, [shot.scrollTo, shot.scrollIndex ?? 0, shot.offset ?? -120]);
  await page.waitForTimeout(400);

  await page.evaluate((notes) => {
    document.querySelectorAll('.v2-anno').forEach((n) => n.remove());
    const style = document.createElement('style');
    style.textContent = `
      .v2-anno{position:fixed;z-index:99999;pointer-events:none}
      .v2-anno .lab{position:fixed;left:1104px;width:312px;font:12.5px/1.5 ui-monospace,Menlo,monospace;
        color:#F3EDE1;background:#8A4E2C;padding:5px 8px;border-left:2px solid #C97B4A}
      .v2-anno .lead{position:fixed;left:1082px;width:22px;height:1px;background:#C97B4A}
      .v2-anno .dot{position:fixed;width:6px;height:6px;border-radius:50%;background:#C97B4A;
        box-shadow:0 0 0 3px rgba(201,123,74,.25)}
    `;
    document.head.appendChild(style);

    const items = [];
    for (const [sel, nth, text] of notes) {
      const el = document.querySelectorAll(sel)[nth];
      if (!el) continue;
      const r = el.getBoundingClientRect();
      if (r.top < 40 || r.top > 840) continue;
      items.push({ y: r.top + Math.min(r.height / 2, 22), text });
    }
    items.sort((a, b) => a.y - b.y);
    // de-overlap labels vertically
    let last = 0;
    for (const it of items) {
      it.ly = Math.max(it.y - 12, last + 4);
      last = it.ly + 30;
    }
    for (const it of items) {
      const wrap = document.createElement('div');
      wrap.className = 'v2-anno';
      wrap.innerHTML =
        `<span class="dot" style="left:1076px;top:${it.y - 3}px"></span>` +
        `<span class="lead" style="top:${it.y}px"></span>` +
        `<span class="lab" style="top:${it.ly}px">${it.text}</span>`;
      document.body.appendChild(wrap);
    }
  }, shot.notes);

  await page.waitForTimeout(150);
  await page.screenshot({ path: path.join(out, shot.file) });
}

await browser.close();
console.log('ok');
