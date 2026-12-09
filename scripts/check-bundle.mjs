#!/usr/bin/env node
// Enforces the initial-payload budget from the plan: entry JS <= 250 KB gzip,
// entry CSS <= 60 KB gzip. Lazy chapter chunks are not counted here.
import { readFile, readdir } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import path from 'node:path';

const DIST = path.resolve(import.meta.dirname, '..', 'dist');
const JS_BUDGET = 250 * 1024;
const CSS_BUDGET = 60 * 1024;

function fail(message) {
  console.error(`✗ ${message}`);
  process.exit(1);
}

function gzipSize(buffer) {
  return gzipSync(buffer, { level: 9 }).length;
}

const html = await readFile(path.join(DIST, 'index.html'), 'utf8').catch(() => {
  fail('dist/index.html not found — run `pnpm build` first.');
});

const referenced = new Set();
for (const match of html.matchAll(/(?:src|href)="([^"]+\.(?:js|css))"/g)) {
  referenced.add(match[1].replace(/^\//, ''));
}

const assets = await readdir(path.join(DIST, 'assets')).catch(() => []);
const totals = { js: 0, css: 0 };
const rows = [];

for (const file of assets) {
  if (!/\.(js|css)$/.test(file)) continue;
  if (!referenced.has(`assets/${file}`)) continue;
  const buffer = await readFile(path.join(DIST, 'assets', file));
  const size = gzipSize(buffer);
  const kind = file.endsWith('.css') ? 'css' : 'js';
  totals[kind] += size;
  rows.push({ file, kind, size });
}

rows.sort((a, b) => b.size - a.size);
for (const row of rows) {
  console.log(`${row.kind.padEnd(3)} ${(row.size / 1024).toFixed(1).padStart(7)} KB  ${row.file}`);
}

console.log(
  `\ninitial: js ${(totals.js / 1024).toFixed(1)} KB gzip / ${JS_BUDGET / 1024} KB, ` +
    `css ${(totals.css / 1024).toFixed(1)} KB gzip / ${CSS_BUDGET / 1024} KB`,
);

if (totals.js === 0) fail('no initial JS assets detected — check dist output.');
if (totals.js > JS_BUDGET) fail(`initial JS exceeds budget by ${((totals.js - JS_BUDGET) / 1024).toFixed(1)} KB.`);
if (totals.css > CSS_BUDGET) fail(`initial CSS exceeds budget by ${((totals.css - CSS_BUDGET) / 1024).toFixed(1)} KB.`);

console.log('✓ bundle budget ok');
