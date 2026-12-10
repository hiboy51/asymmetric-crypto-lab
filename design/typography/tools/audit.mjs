/**
 * Typography audit of the running site (read-only).
 *
 *   PLAYWRIGHT_BROWSERS_PATH=$PWD/.playwright-browsers node design/typography/tools/audit.mjs
 *
 * Detects, per width: line breaks inside Chinese words, punctuation at line
 * start / opening brackets at line end, Latin words split mid-word, number+unit
 * splits, heading orphans and paragraph widows, plus overflow and width metrics.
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

const SITE = process.env.SITE === 'live' ? 'live' : 'local';
const BASE = SITE === 'live'
  ? 'https://hiboy51.github.io/asymmetric-crypto-lab/'
  : 'http://127.0.0.1:4173/';
const WIDTHS = [360, 390, 768, 1024, 1440];
const OUT = path.join(root, 'design/typography');
const SHOTS = path.join(OUT, 'screens');
fs.mkdirSync(SHOTS, { recursive: true });

const browser = await chromium.launch();
const report = { site: SITE, base: BASE, generatedAt: new Date().toISOString(), widths: {}, findings: [], headingLines: [], overlaps: [] };

for (const width of WIDTHS) {
  const page = await browser.newPage({ viewport: { width, height: 900 }, deviceScaleFactor: 1 });
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);

  const data = await page.evaluate((W) => {
    // Only 2-character words where a break between the two characters is
    // unambiguously wrong. Longer compounds (钥匙空间, 密钥交换) are excluded on
    // purpose: breaking between their parts is legitimate typography.
    const ATOMIC = [
      '公开', '钥匙', '对称', '加密', '解密', '密钥', '签名', '证书', '握手', '攻击',
      '安全', '验证', '身份', '算法', '数字', '摘要', '量子', '椭圆', '曲线', '素数',
      '质数', '模数', '指数', '余数', '穷举', '破解', '泄露', '篡改', '伪造', '撤销',
      '信任', '浏览', '服务', '客户', '陌生', '中间', '随机', '强度', '保密', '支付',
      '证明', '伪造', '分组', '时钟', '反向', '正向', '概率', '硬件', '漏洞', '签名',
    ];

    const START_FORBIDDEN = '，。、；：？！）］｝」』】》〉”’…·%‰℃';
    const END_FORBIDDEN = '「『【《〈“‘（［｛';

    const isHan = (c) => /[\u3400-\u4dbf\u4e00-\u9fff]/.test(c);
    const isLatin = (c) => /[A-Za-z0-9]/.test(c);
    const isDigit = (c) => /[0-9]/.test(c);

    const results = [];
    const selectors = 'h1,h2,h3,h4,p,li,td,th,dt,dd,figcaption,button,a,blockquote';

    const candidates = [...document.querySelectorAll(selectors)].filter((el) => {
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden') return false;
      const t = el.textContent.trim();
      if (t.length < 3 || t.length > 1200) return false;
      // skip containers that hold block children (their own text is a merge)
      const hasBlockChild = [...el.children].some((c) => {
        const d = getComputedStyle(c).display;
        return d === 'block' || d === 'flex' || d === 'grid' || d === 'list-item';
      });
      if (hasBlockChild) return false;
      return true;
    });

    const sectionOf = (el) => {
      const sec = el.closest('section[id]');
      return sec ? sec.id : 'page';
    };

    for (const el of candidates) {
      // build text + index map across inline text nodes
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      const nodes = [];
      let text = '';
      let n;
      while ((n = walker.nextNode())) {
        if (!n.nodeValue) continue;
        nodes.push({ node: n, start: text.length });
        text += n.nodeValue;
      }
      if (text.trim().length < 3) continue;
      const index = [];
      for (const { node, start } of nodes) {
        for (let i = 0; i < node.nodeValue.length; i++) index[start + i] = [node, i];
      }

      const range = document.createRange();
      const rectAt = (gi) => {
        const hit = index[gi];
        if (!hit) return null;
        range.setStart(hit[0], hit[1]);
        range.setEnd(hit[0], hit[1] + 1);
        const rects = range.getClientRects();
        return rects.length ? rects[0] : null;
      };

      const tops = [];
      for (let i = 0; i < text.length; i++) {
        const r = rectAt(i);
        tops[i] = r ? Math.round(r.top) : null;
      }

      const cs = getComputedStyle(el);
      const isHead = /^h[1-4]$/.test(el.tagName.toLowerCase());
      const fontSize = parseFloat(cs.fontSize);
      const lineHeight = parseFloat(cs.lineHeight) || fontSize * 1.5;
      const elRect = el.getBoundingClientRect();
      const lines = [...new Set(tops.filter((t) => t !== null))].sort((a, b) => a - b);
      if (lines.length < 2) continue;

      const lastLineChars = tops.filter((t) => t === lines[lines.length - 1]).length;
      const label = el.tagName.toLowerCase();
      const trimmed = text.replace(/\s+/g, ' ').trim();
      const push = (kind, at, detail) => {
        results.push({
          width: W,
          section: sectionOf(el),
          tag: label,
          kind,
          text: trimmed.length > 90 ? trimmed.slice(0, 88) + '…' : trimmed,
          at,
          detail,
          fontSize: Math.round(fontSize * 100) / 100,
          lineHeight: Math.round(lineHeight * 100) / 100,
          lines: lines.length,
          rect: { x: Math.round(elRect.x), y: Math.round(elRect.y), w: Math.round(elRect.width) },
        });
      };

      // breaks
      for (let i = 0; i < text.length - 1; i++) {
        if (tops[i] === null || tops[i + 1] === null) continue;
        if (tops[i] === tops[i + 1]) continue;
        const a = text[i];
        const b = text[i + 1];
        const around = text.slice(Math.max(0, i - 7), i + 8);

        if (START_FORBIDDEN.includes(b)) {
          push('punct-at-line-start', i, `行首出现「${b}」…${around}…`);
        }
        if (END_FORBIDDEN.includes(a)) {
          push('opening-at-line-end', i, `行尾出现「${a}」…${around}…`);
        }

        // Latin word split — always a bug
        if (isLatin(a) && isLatin(b)) {
          const word = (text.slice(0, i + 1).match(/[A-Za-z0-9_.-]+$/) || [''])[0] +
            (text.slice(i + 1).match(/^[A-Za-z0-9_.-]+/) || [''])[0];
          if (/[A-Za-z]/.test(word)) push('latin-word-split', i, `「${word}」被拆在 ${a}|${b}`);
        }

        // Chinese word split — only graded on display type (titles).
        // Body copy may break between Han characters; that is normal CJK typography.
        if (isHead && isHan(a) && isHan(b)) {
          for (const kw of ATOMIC) {
            let from = 0;
            while (true) {
              const p = text.indexOf(kw, from);
              if (p < 0) break;
              if (p < i + 1 && i + 1 < p + kw.length) {
                push('title-word-split', i, `「${kw}」在 ${a}|${b} 处断开 …${around}…`);
                from = -1;
                break;
              }
              from = p + 1;
            }
            if (from === -1) break;
          }
        }

        // number + unit / number + Chinese classifier
        if (isDigit(a) && /[位个年次把章步秒条人倍层轮块]/.test(b)) {
          push(isHead ? 'title-number-unit-split' : 'number-unit-split', i, `数字与量词被拆：${a}|${b} …${around}…`);
        }
        // exponent token, e.g. 2|²⁵⁶ — must never split
        if (isDigit(a) && /[ⁿ⁰¹²³⁴⁵⁶⁷⁸⁹]/.test(b)) {
          push('number-token-split', i, `指数被拆：${a}|${b} …${around}…`);
        }
        // "2048 | 位" — the break lands on the space, number separated from unit
        if (a === ' ' && isDigit(text[i - 1]) && /[位个年次把章步秒条人倍]/.test(b)) {
          push('number-unit-split', i, `数字「${text.slice(Math.max(0, i - 4), i)}」与量词「${b}」分到两行`);
        }
        // superscript / number token split by a space-less break is not detectable
        // from text alone; handled by the Latin rule above.
      }

      // widow / orphan
      if (isHead) {
        if (lastLineChars <= 1 && lines.length >= 2) push('heading-orphan', -1, `标题末行只有 ${lastLineChars} 个字`);
        if (lastLineChars === 2 && lines.length >= 3 && trimmed.length > 14)
          push('heading-orphan-2', -1, `标题末行只有 2 个字`);
      } else if (lastLineChars <= 2 && lines.length >= 3 && trimmed.length > 40) {
        push('paragraph-widow', -1, `段落末行只有 ${lastLineChars} 个字`);
      }
    }

    // overflow + width metrics
    const overflow = [];
    for (const el of document.querySelectorAll('main *, footer *')) {
      if (el.scrollWidth > el.clientWidth + 2 && el.clientWidth > 0) {
        const cs = getComputedStyle(el);
        if (cs.overflowX === 'auto' || cs.overflowX === 'scroll' || cs.overflowX === 'hidden') continue;
        overflow.push({
          tag: el.tagName.toLowerCase(),
          cls: String(el.className).slice(0, 80),
          scrollWidth: el.scrollWidth,
          clientWidth: el.clientWidth,
          text: el.textContent.trim().slice(0, 50),
        });
      }
    }

    // heading overlapping the next block (negative margin / absolute overlap)
    const overlaps = [];
    for (const h of document.querySelectorAll('h1,h2,h3,h4')) {
      const r = h.getBoundingClientRect();
      const next = h.nextElementSibling;
      if (!next) continue;
      const nr = next.getBoundingClientRect();
      if (nr.top < r.bottom - 2 && nr.height > 0 && r.height > 0) {
        overlaps.push({ tag: h.tagName.toLowerCase(), text: h.textContent.trim().slice(0, 30), overlap: Math.round(r.bottom - nr.top) });
      }
    }

    // every heading's line split, for manual review
    const headingLines = [];
    for (const h of document.querySelectorAll('h1,h2,h3')) {
      const cs = getComputedStyle(h);
      if (cs.display === 'none') continue;
      const w = document.createTreeWalker(h, NodeFilter.SHOW_TEXT);
      const nodes = []; let t = ''; let n;
      while ((n = w.nextNode())) { nodes.push({ node: n, start: t.length }); t += n.nodeValue; }
      const idx = []; for (const { node, start } of nodes) for (let i = 0; i < node.nodeValue.length; i++) idx[start + i] = [node, i];
      const r = document.createRange(); const tops = [];
      for (let i = 0; i < t.length; i++) {
        if (!idx[i]) { tops[i] = tops[i - 1] ?? null; continue; }
        const [nd, o] = idx[i]; r.setStart(nd, o); r.setEnd(nd, o + 1);
        const b = r.getClientRects()[0]; tops[i] = b ? Math.round(b.top) : null;
      }
      const lines = []; let cur = ''; let last = null;
      for (let i = 0; i < t.length; i++) {
        if (tops[i] !== last) { if (cur) lines.push(cur); cur = ''; last = tops[i]; }
        cur += t[i];
      }
      if (cur) lines.push(cur);
      if (lines.length > 1) headingLines.push({ tag: h.tagName.toLowerCase(), section: h.closest('section[id]')?.id ?? 'page', lines });
    }

    const h1 = document.querySelector('h1');
    return {
      headingLines,
      overlaps,
      docOverflow: document.documentElement.scrollWidth - window.innerWidth,
      scrollHeight: document.documentElement.scrollHeight,
      h1: {
        text: h1.textContent.trim(),
        fontSize: getComputedStyle(h1).fontSize,
        width: Math.round(h1.getBoundingClientRect().width),
        lines: Math.round(h1.getBoundingClientRect().height / (parseFloat(getComputedStyle(h1).lineHeight) || 1)),
      },
      results,
      overflow: overflow.slice(0, 40),
      chapterTitles: [...document.querySelectorAll('section[id] h2')].map((h) => ({
        section: h.closest('section').id,
        text: h.textContent.trim(),
        font: getComputedStyle(h).fontSize,
        width: Math.round(h.getBoundingClientRect().width),
        parentWidth: Math.round(h.parentElement.getBoundingClientRect().width),
      })),
    };
  }, width);

  report.widths[width] = {
    docOverflow: data.docOverflow,
    scrollHeight: data.scrollHeight,
    h1: data.h1,
    overflow: data.overflow,
    chapterTitles: data.chapterTitles,
    count: data.results.length,
  };
  for (const r of data.results) report.findings.push(r);
  for (const h of data.headingLines) report.headingLines.push({ width, ...h });
  for (const o of data.overlaps) report.overlaps.push({ width, ...o });

  await page.close();
}

await browser.close();
fs.writeFileSync(path.join(OUT, `findings-${SITE}.json`), JSON.stringify(report, null, 2));

// summary
const byKind = {};
for (const f of report.findings) byKind[f.kind] = (byKind[f.kind] ?? 0) + 1;
console.log('site:', SITE, 'widths:', WIDTHS.join(', '));
for (const w of WIDTHS) {
  const r = report.widths[w];
  console.log(
    `  ${w}: h1 ${r.h1.fontSize} / ${r.h1.width}px / ~${r.h1.lines} 行 | findings ${r.count} | overflow ${r.docOverflow} | page ${r.scrollHeight}`,
  );
}
console.log('by kind:', JSON.stringify(byKind, null, 2));
