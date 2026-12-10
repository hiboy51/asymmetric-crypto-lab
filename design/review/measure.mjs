// Read-only flow audit: measures where each chapter's demo sits relative to the
// prose that needs it. Writes design/review/metrics.json + evidence screenshots.
import { chromium } from '@playwright/test';
import { writeFileSync } from 'node:fs';

const URL = 'http://127.0.0.1:4173/';
const CHAPTERS = ['ch00', 'ch01', 'ch02', 'ch03', 'ch04', 'ch05', 'ch06'];
const VIEWPORTS = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'mobile', width: 390, height: 844 },
];

const REF_RE = /(演示|实验台|试试|下面|下方|下表|这张表|下图|上一屏|往下|动手|lab bench|demo|try it|below|scroll down)/i;

async function settle(page) {
  await page.evaluate(() => document.fonts.ready);
  // Trigger lazy demo chunks by walking the page once.
  await page.evaluate(async () => {
    const step = Math.round(window.innerHeight * 0.8);
    for (let y = 0; y < document.body.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 30));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(600);
  await page.evaluate(() => document.fonts.ready);
}

const GEOMETRY = (refSource) => {
  const REF_RE = new RegExp(refSource, 'i');
  const abs = (el) => el.getBoundingClientRect().top + window.scrollY;
  const textOf = (el) => (el?.innerText ?? '').replace(/\s+/g, ' ').trim();

  return ['ch00', 'ch01', 'ch02', 'ch03', 'ch04', 'ch05', 'ch06'].map((id) => {
    const root = document.getElementById(id);
    if (!root) return { id, missing: true };
    const isHero = root.hasAttribute('data-hero');

    const demo = root.querySelector('.demo-band') || root.querySelector('.instrument-panel');
    const demoTop = demo ? abs(demo) : null;

    const header = root.querySelector('header');
    const title = root.querySelector('h1, h2');

    // Section = direct child section carrying an h3 (chapter body sections only).
    const sectionEls = [...root.querySelectorAll('div > section')].filter(
      (s) => s.querySelector(':scope > div > h3') || s.querySelector(':scope > div > div > h3'),
    );

    const sections = sectionEls.map((s, i) => {
      const h3 = s.querySelector('h3');
      const num = textOf(s.querySelector('span.font-mono'));
      const ps = [...s.querySelectorAll('p')].filter((p) => p.className.includes('text-body'));
      const paragraphs = ps.map((p, j) => {
        const t = textOf(p);
        const m = t.match(REF_RE);
        return {
          index: j + 1,
          top: Math.round(abs(p)),
          text: t.length > 110 ? `${t.slice(0, 110)}…` : t,
          refWord: m ? m[0] : null,
        };
      });
      const aside = s.querySelector('aside');
      const table = s.querySelector('figure');
      return {
        index: i + 1,
        number: num || null,
        heading: textOf(h3),
        top: Math.round(abs(s)),
        bottom: Math.round(abs(s) + s.getBoundingClientRect().height),
        paragraphCount: paragraphs.length,
        paragraphs,
        aside: aside ? { top: Math.round(abs(aside)), label: textOf(aside.querySelector('p')) } : null,
        table: table ? { top: Math.round(abs(table)), caption: textOf(table.querySelector('figcaption')) } : null,
      };
    });

    const cards = root.querySelectorAll('.rounded-lg.border.border-line.bg-surface');
    const takeaway = cards[0] ? { top: Math.round(abs(cards[0])), text: textOf(cards[0]).slice(0, 80) } : null;

    return {
      id,
      isHero,
      chapterTop: Math.round(abs(root)),
      chapterHeight: Math.round(root.getBoundingClientRect().height),
      headerTop: header ? Math.round(abs(header)) : null,
      title: textOf(title),
      demo: demo
        ? {
            top: Math.round(demoTop),
            height: Math.round(demo.getBoundingClientRect().height),
            toChapterTop: Math.round(demoTop - abs(root)),
          }
        : null,
      sections,
      takeaway,
    };
  });
};

const DEMO_INFO = () => {
  const out = {};
  for (const id of ['ch00', 'ch01', 'ch02', 'ch03', 'ch04', 'ch05', 'ch06']) {
    const root = document.getElementById(id);
    if (!root) continue;
    const band = root.querySelector('.demo-band') || root.querySelector('.instrument-panel');
    if (!band) continue;
    const norm = (s) => (s ?? '').replace(/\s+/g, ' ').trim();
    out[id] = {
      buttons: [...band.querySelectorAll('button')].map((b) => norm(b.getAttribute('aria-label') || b.innerText)).filter(Boolean),
      inputs: [...band.querySelectorAll('input')].map((i) => ({
        type: i.type,
        label: norm(i.getAttribute('aria-label')),
        value: i.value,
      })),
      sliders: [...band.querySelectorAll('[role="slider"]')].map((s) => norm(s.getAttribute('aria-label'))),
      selects: [...band.querySelectorAll('select')].map((s) => norm(s.getAttribute('aria-label'))),
      counters: [...band.querySelectorAll('[aria-live]')].map((e) => norm(e.textContent)).filter(Boolean).slice(0, 4),
    };
  }
  return out;
};

async function walkSteps(page, chapterId) {
  // Reads step labels by pressing "next" until it disables, capturing the live
  // announce text next to the transport.
  return page.evaluate(async (id) => {
    const root = document.getElementById(id);
    const band = root?.querySelector('.demo-band') || root?.querySelector('.instrument-panel');
    if (!band) return null;
    const norm = (s) => (s ?? '').replace(/\s+/g, ' ').trim();
    const nextBtn = [...band.querySelectorAll('button')].find((b) =>
      /下一步|Next step/.test(b.getAttribute('aria-label') ?? ''),
    );
    const live = () => {
      const el = [...band.querySelectorAll('[aria-live]')].find((e) => /\/|步/.test(e.textContent ?? ''));
      return norm(el?.textContent);
    };
    const labels = [];
    labels.push(live());
    for (let i = 0; i < 15; i += 1) {
      if (!nextBtn || nextBtn.disabled) break;
      nextBtn.click();
      await new Promise((r) => setTimeout(r, 90));
      labels.push(live());
    }
    return { stepCount: labels.length, labels };
  }, chapterId);
}

const browser = await chromium.launch();
const result = {
  generatedAt: new Date().toISOString(),
  url: URL,
  note: 'Read-only measurements. Positions are absolute document Y in px; screens = px / viewport height.',
  viewports: Object.fromEntries(VIEWPORTS.map((v) => [v.name, { width: v.width, height: v.height }])),
  chapters: [],
};

// Pass 1: geometry at both viewports.
const geoByVp = {};
for (const vp of VIEWPORTS) {
  const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: 1 });
  await page.goto(URL, { waitUntil: 'networkidle' });
  await settle(page);
  geoByVp[vp.name] = await page.evaluate(GEOMETRY, REF_RE.source);
  if (vp.name === 'desktop') {
    result.demoInventory = await page.evaluate(DEMO_INFO);
    result.steps = {};
    for (const id of CHAPTERS) {
      result.steps[id] = await walkSteps(page, id);
    }
  }
  await page.close();
}

// Screenshots for evidence (desktop): ch01 §1.3 and its demo band.
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  await page.goto(URL, { waitUntil: 'networkidle' });
  await settle(page);
  const targets = [
    { name: 'ch01-section-1-3', chapter: 'ch01', anchor: 'section' },
    { name: 'ch01-demo-band', chapter: 'ch01', anchor: 'demo' },
  ];
  for (const t of targets) {
    const box = await page.evaluate(
      ({ chapter, anchor }) => {
        const root = document.getElementById(chapter);
        const el = anchor === 'demo' ? root?.querySelector('.demo-band') : root?.querySelectorAll('div > section')[2];
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return { y: r.top + window.scrollY, h: r.height };
      },
      { chapter: t.chapter, anchor: t.anchor },
    );
    if (!box) continue;
    await page.evaluate((y) => window.scrollTo(0, y), Math.max(0, box.y - 80));
    await page.waitForTimeout(250);
    await page.screenshot({ path: `design/review/${t.name}.png` });
  }
  await page.close();
}

// Merge geometry + steps into a per-chapter record with screen distances.
for (const id of CHAPTERS) {
  const d = geoByVp.desktop.find((c) => c.id === id);
  const m = geoByVp.mobile.find((c) => c.id === id);
  if (!d) continue;
  const perVp = (g, vp) => {
    if (!g || g.missing) return null;
    const vh = vp.height;
    const refs = [];
    for (const s of g.sections) {
      for (const p of s.paragraphs) {
        if (p.refWord) refs.push({ section: s.number, para: p.index, word: p.refWord, top: p.top, text: p.text });
      }
    }
    const first = refs[0] ?? null;
    return {
      viewportHeight: vh,
      chapterTop: g.chapterTop,
      chapterHeight: g.chapterHeight,
      chapterScreens: +(g.chapterHeight / vh).toFixed(2),
      demo: g.demo
        ? {
            ...g.demo,
            fromChapterTopScreens: +(g.demo.toChapterTop / vh).toFixed(2),
          }
        : null,
      sections: g.sections.map((s) => ({
        number: s.number,
        heading: s.heading,
        top: s.top,
        screensFromChapterTop: +((s.top - g.chapterTop) / vh).toFixed(2),
        paragraphCount: s.paragraphCount,
      })),
      demoReferences: refs,
      firstDemoReference: first
        ? {
            ...first,
            pxToDemo: g.demo ? g.demo.top - first.top : null,
            screensToDemo: g.demo ? +((g.demo.top - first.top) / vh).toFixed(2) : null,
          }
        : null,
      lastSectionToDemoPx:
        g.sections.length && g.demo ? g.demo.top - g.sections[g.sections.length - 1].bottom : null,
    };
  };
  result.chapters.push({
    id,
    isHero: d.isHero,
    title: d.title,
    desktop: perVp(d, VIEWPORTS[0]),
    mobile: perVp(m, VIEWPORTS[1]),
    steps: result.steps?.[id] ?? null,
    inventory: result.demoInventory?.[id] ?? null,
    rawDesktop: d,
    rawMobile: m,
  });
}

writeFileSync('design/review/metrics.json', `${JSON.stringify(result, null, 2)}\n`);
await browser.close();
console.log('chapters measured:', result.chapters.length);
for (const c of result.chapters) {
  console.log(
    c.id,
    'demo from chapter top:',
    c.desktop?.demo?.fromChapterTopScreens,
    'screens (desktop) /',
    c.mobile?.demo?.fromChapterTopScreens,
    '(mobile); first ref → demo:',
    c.desktop?.firstDemoReference?.screensToDemo,
    'screens',
  );
}
