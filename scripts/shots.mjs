#!/usr/bin/env node
// Captures chapter screenshots from a running preview server, used for design
// review and the README. Usage: pnpm preview & node scripts/shots.mjs
import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const BASE = process.env.SHOT_BASE ?? 'http://127.0.0.1:4173';
const OUT = path.resolve(import.meta.dirname, '..', 'design', 'screens');
const PUBLIC = path.resolve(import.meta.dirname, '..', 'public');
const chapters = ['ch01', 'ch02', 'ch03', 'ch04', 'ch05', 'ch06'];

await mkdir(OUT, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });

for (const id of chapters) {
  await page.goto(`${BASE}/#/${id}/0`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(700);
  const section = page.locator(`#${id}`);
  await section.scrollIntoViewIfNeeded();
  await section.screenshot({ path: path.join(OUT, `chapter-${id}.png`) });
  console.log(`captured ${id}`);
}

await page.setViewportSize({ width: 390, height: 844 });
await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
await page.waitForTimeout(600);
await page.screenshot({ path: path.join(OUT, 'site-mobile-390.png') });
console.log('captured mobile');

const og = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await og.goto(BASE, { waitUntil: 'networkidle' });
await og.waitForTimeout(800);
await og.screenshot({ path: path.join(PUBLIC, 'og.png') });
console.log('captured og');

await browser.close();
