import { expect, type Locator, type Page } from '@playwright/test';

/** Chapter ids in reading order. ch00 is the hero, ch01–ch06 are the body. */
export const CHAPTERS = ['ch00', 'ch01', 'ch02', 'ch03', 'ch04', 'ch05', 'ch06'] as const;

export type ChapterId = (typeof CHAPTERS)[number];

/** Collect console errors and uncaught exceptions for a test. */
export function trackConsoleErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(`console: ${message.text()}`);
  });
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
  return errors;
}

export function chapterSection(page: Page, id: ChapterId | string): Locator {
  return page.locator(`section#${id}`);
}

export function progressBar(section: Locator): Locator {
  return section.getByRole('progressbar').first();
}

/** The visible "第 n / m 步" line rendered by StepControls. */
export function progressText(section: Locator): Locator {
  return section.locator('p[aria-live="polite"][aria-atomic="true"]').first();
}

export async function progressValue(section: Locator): Promise<number> {
  const raw = await progressBar(section).getAttribute('aria-valuenow');
  return Number(raw);
}

/**
 * StepControls intentionally renders an arrow button whose accessible name is
 * "下一步"; only the generic chapter demos use this helper.
 */
export function nextButton(section: Locator): Locator {
  return section.getByRole('button', { name: '下一步', exact: true }).first();
}

/**
 * The site has 7 demos (ch00 hero + ch01–ch06). Lazy chunks change the page
 * height after load, so wait for them and pin instant scrolling before we
 * position a chapter; otherwise the initial smooth scroll can still be moving.
 */
export async function waitForDemos(page: Page): Promise<void> {
  await expect(page.getByRole('progressbar')).toHaveCount(7);
  await page.evaluate(async () => {
    await document.fonts.ready;
    document.documentElement.style.scrollBehavior = 'auto';
  });
}

/**
 * Open a chapter, wait for its demo to mount and scroll the section to the top
 * of the viewport (the site's own deep-link scroll runs before lazy demos are
 * laid out, so tests position the section deterministically themselves).
 */
export async function gotoChapter(page: Page, id: ChapterId | string, step = 0): Promise<Locator> {
  await page.goto(step === 0 ? '/' : `/#/${id}/${step}`);
  const section = chapterSection(page, id);
  await expect(section).toBeVisible();
  await expect(progressBar(section)).toBeVisible();
  await waitForDemos(page);
  await section.scrollIntoViewIfNeeded();
  await expect(section).toBeInViewport();
  return section;
}

/** Jump to the final step using the transport's End shortcut. */
export async function goToLastStep(page: Page, section: Locator): Promise<void> {
  await nextButton(section).focus();
  await page.keyboard.press('End');
  await expect
    .poll(async () => {
      const now = await progressBar(section).getAttribute('aria-valuenow');
      const max = await progressBar(section).getAttribute('aria-valuemax');
      return now === max;
    })
    .toBe(true);
}

/** Press Tab until `target` owns document focus (bounded, deterministic). */
export async function tabTo(page: Page, target: Locator, maxTabs = 60): Promise<void> {
  for (let i = 0; i < maxTabs; i += 1) {
    await page.keyboard.press('Tab');
    if (await target.evaluate((element) => element === document.activeElement)) return;
  }
  throw new Error(`Tab 在 ${maxTabs} 次内没有到达目标元素 ${await target.toString()}`);
}

/** Set the locale through the header toggle and wait for the side effects. */
export async function switchLocale(page: Page, locale: 'zh' | 'en'): Promise<void> {
  await page.getByRole('button', { name: locale === 'zh' ? '中' : 'EN', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', locale === 'zh' ? 'zh-CN' : 'en');
  await expect
    .poll(() => page.evaluate(() => window.localStorage.getItem('acl.locale')))
    .toBe(locale);
}
