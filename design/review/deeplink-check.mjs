import { chromium } from '@playwright/test';
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
for (const hash of ['#/ch01/4', '#/ch04/7', '#/ch05/2']) {
  await p.goto('http://127.0.0.1:4173/' + hash, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(2200);
  const r = await p.evaluate(() => {
    const id = location.hash.split('/')[1];
    const root = document.getElementById(id);
    const band = root?.querySelector('.demo-band');
    return {
      hash: location.hash,
      scrollY: Math.round(window.scrollY),
      chapterTop: Math.round(root.getBoundingClientRect().top + window.scrollY),
      demoTop: band ? Math.round(band.getBoundingClientRect().top + window.scrollY) : null,
      demoInView: band ? band.getBoundingClientRect().top < window.innerHeight && band.getBoundingClientRect().bottom > 0 : null,
      step: [...root.querySelectorAll('[aria-live]')].map(e=>e.textContent.trim()).find(t=>/步/.test(t)),
    };
  });
  console.log(JSON.stringify(r));
}
await b.close();
