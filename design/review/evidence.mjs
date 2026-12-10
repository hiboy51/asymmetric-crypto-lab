// Adds deep-link evidence + a mobile screenshot to the audit artefacts.
import { chromium } from '@playwright/test';
import { readFileSync, writeFileSync } from 'node:fs';

const browser = await chromium.launch();
const out = [];

// Desktop: where does a step deep link actually land?
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  for (const hash of ['#/ch01/4', '#/ch04/7', '#/ch05/2']) {
    await page.goto(`http://127.0.0.1:4173/${hash}`, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(2200);
    out.push(
      await page.evaluate(() => {
        const id = location.hash.split('/')[1];
        const root = document.getElementById(id);
        const band = root?.querySelector('.demo-band');
        const r = band?.getBoundingClientRect();
        return {
          hash: location.hash,
          scrollY: Math.round(window.scrollY),
          chapterTop: Math.round(root.getBoundingClientRect().top + window.scrollY),
          demoTop: band ? Math.round(r.top + window.scrollY) : null,
          demoVisible: r ? r.top < window.innerHeight && r.bottom > 0 : null,
          visibleStep: [...root.querySelectorAll('[aria-live]')].map((e) => e.textContent.trim()).find((t) => /步/.test(t)),
        };
      }),
    );
  }
  await page.close();
}

// Mobile: ch01 §1.3 with no demo in sight.
{
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  await page.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  const y = await page.evaluate(() => {
    const sec = document.getElementById('ch01').querySelectorAll('div > section')[2];
    return sec.getBoundingClientRect().top + window.scrollY;
  });
  await page.evaluate((top) => window.scrollTo(0, top - 40), y);
  await page.waitForTimeout(300);
  await page.screenshot({ path: 'design/review/ch01-section-1-3-390.png' });
  await page.close();
}

const metrics = JSON.parse(readFileSync('design/review/metrics.json', 'utf8'));
metrics.deepLinkCheck = {
  note: 'Hash step index is 0-based; App.tsx scrolls to the chapter section, not the demo band.',
  results: out,
};
writeFileSync('design/review/metrics.json', `${JSON.stringify(metrics, null, 2)}\n`);
await browser.close();
console.log(JSON.stringify(out, null, 1));
