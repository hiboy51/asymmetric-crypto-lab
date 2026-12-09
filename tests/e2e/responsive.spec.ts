import { expect, test } from '@playwright/test';
import { CHAPTERS, chapterSection } from './helpers';

const VIEWPORTS = [
  { label: 'mobile-390x844', width: 390, height: 844 },
  { label: 'desktop-1440x900', width: 1440, height: 900 },
] as const;

test.describe('响应式 / responsive', () => {
  for (const viewport of VIEWPORTS) {
    test(`${viewport.label}：逐章无横向溢出`, async ({ page }, testInfo) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.goto('/');
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      // 等 7 个演示全部挂载，避免在懒加载完成前测量。
      await expect(page.getByRole('progressbar')).toHaveCount(7);
      await page.evaluate(() => document.fonts.ready);

      for (const id of CHAPTERS) {
        const section = chapterSection(page, id);
        await expect(section).toBeVisible();
        await section.scrollIntoViewIfNeeded();

        const metrics = await page.evaluate(() => ({
          scrollWidth: document.documentElement.scrollWidth,
          bodyScrollWidth: document.body.scrollWidth,
          innerWidth: window.innerWidth,
        }));

        const overflow = Math.max(metrics.scrollWidth, metrics.bodyScrollWidth) - metrics.innerWidth;
        if (overflow > 1) {
          // 失败现场留档到 test-results/（Playwright attachment 自动放在该目录）。
          await testInfo.attach(`${viewport.label}-${id}-overflow`, {
            body: await page.screenshot({ fullPage: false }),
            contentType: 'image/png',
          });
        }

        expect(
          overflow,
          `${viewport.label} ${id} 横向溢出 ${overflow}px（scrollWidth=${metrics.scrollWidth}, innerWidth=${metrics.innerWidth}）`,
        ).toBeLessThanOrEqual(1);
      }
    });
  }
});
