import { expect, test } from '@playwright/test';
import { chapterSection, progressBar, progressText, switchLocale, trackConsoleErrors } from './helpers';

test.describe('导航 / navigation', () => {
  test('首屏 h1 可见，章节导航把对应 section 带进视口', async ({ page }) => {
    const errors = trackConsoleErrors(page);
    await page.goto('/');

    const h1 = page.getByRole('heading', { level: 1 });
    await expect(h1).toBeVisible();
    await expect(h1).toBeInViewport();

    const railLink = page.locator('nav a[href="#/ch01/0"]');
    await expect(railLink).toBeVisible();
    await railLink.click();

    await expect(page).toHaveURL(/#\/ch01\/0$/);
    const ch01 = chapterSection(page, 'ch01');
    await expect(ch01).toBeInViewport();
    await expect(progressBar(ch01)).toBeVisible();

    expect(errors).toEqual([]);
  });

  test('深链 /#/ch04/3 恢复第 4 步，刷新后仍是第 4 步', async ({ page }) => {
    const errors = trackConsoleErrors(page);
    await page.goto('/#/ch04/3');

    const section = chapterSection(page, 'ch04');
    await expect(progressBar(section)).toBeVisible();
    await expect(progressBar(section)).toHaveAttribute('aria-valuenow', '4');
    await expect(progressText(section)).toContainText(/第 4 \/|Step 4/);

    await page.reload();

    const reloaded = chapterSection(page, 'ch04');
    await expect(progressBar(reloaded)).toBeVisible();
    await expect(progressBar(reloaded)).toHaveAttribute('aria-valuenow', '4');
    await expect(progressText(reloaded)).toContainText(/第 4 \/|Step 4/);
    await expect(page).toHaveURL(/#\/ch04\/3$/);

    expect(errors).toEqual([]);
  });

  // 缺陷（不在本任务范围内修复 src/）：深链的首次滚动在懒加载演示挂载前执行，
  // 页面高度之后才增长，ch04 最终停在视口下方约 1900px。根因见 src/App.tsx
  // 的 scrollToHash 只在 mount 时跑一次。CI 先以 fixme 保留失败用例。
  test('深链应把目标章节滚进视口', async ({ page }) => {
    await page.goto('/#/ch04/3');
    await expect(page.getByRole('progressbar')).toHaveCount(7);
    await expect(chapterSection(page, 'ch04')).toBeInViewport();
  });

  test('语言开关写入 <html lang> 与 localStorage，刷新后保持并可切回', async ({ page }) => {
    const errors = trackConsoleErrors(page);
    await page.goto('/');

    await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN');
    await expect(page.getByRole('button', { name: 'EN', exact: true })).toHaveAttribute(
      'aria-pressed',
      'false',
    );

    await switchLocale(page, 'en');
    await expect(page.getByRole('button', { name: 'EN', exact: true })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(await page.evaluate(() => window.localStorage.getItem('acl.locale'))).toBe('en');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.getByRole('button', { name: 'EN', exact: true })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    await switchLocale(page, 'zh');
    await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN');
    await expect(page.getByRole('button', { name: '中', exact: true })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(await page.evaluate(() => window.localStorage.getItem('acl.locale'))).toBe('zh');

    expect(errors).toEqual([]);
  });
});
