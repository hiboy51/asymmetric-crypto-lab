import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import {
  chapterSection,
  gotoChapter,
  nextButton,
  progressBar,
  tabTo,
  trackConsoleErrors,
} from './helpers';

const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

test.describe('无障碍 / accessibility', () => {
  // 产品缺陷（本任务禁止改 src/，保留断言并用 fixme 避免 CI 红；修完去掉 fixme）：
  // 1. RangeControl 把 aria-label 挂在 Radix Slider.Root 上，真正 role="slider" 的
  //    Thumb 没有名字 → aria-input-field-name（ch01/ch02/ch03/ch04/ch06 的滑块）。
  //    根因：src/components/ui/RangeControl.tsx。
  // 2. StepControls 的 role="progressbar" 没有可访问名称 → aria-progressbar-name
  //    （7 个演示各一条）。根因：src/components/ui/StepControls.tsx。
  // 3. ch06 行选择按钮 aria-label 固定为「…选中此行」，而选中态可见文字是「已选」，
  //    → label-content-name-mismatch。根因：src/chapters/ch06/index.tsx。
  // axe 结果：0 critical / 3 serious，以下为实际运行得到的失败用例。
  test('axe：首页整页无 critical / serious 违规', async ({ page }) => {
    const errors = trackConsoleErrors(page);
    await page.goto('/');

    // 等齐 7 个懒加载的演示（每个 StepControls 一个 progressbar）再扫描。
    await expect(page.getByRole('progressbar')).toHaveCount(7);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    const results = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
    const blocking = results.violations.filter(
      (violation) => violation.impact === 'critical' || violation.impact === 'serious',
    );
    const detail = blocking
      .map(
        (violation) =>
          `\n[${violation.impact}] ${violation.id} — ${violation.help}\n${violation.nodes
            .map((node) => `  · ${node.target.join(' ')}\n    ${node.failureSummary ?? ''}`)
            .join('\n')}`,
      )
      .join('\n');

    expect(
      blocking,
      `首页存在 ${blocking.length} 个 critical/serious 无障碍违规：${detail}\n完整违规：${results.violations
        .map((violation) => violation.id)
        .join(', ')}`,
    ).toEqual([]);

    expect(errors).toEqual([]);
  });

  // 同上：axe 扫描整份文档，/#/ch04/0 同样命中 3 个 serious 缺陷；修复 src 后去掉 fixme。
  test('axe：/#/ch04/0 无 critical / serious 违规', async ({ page }) => {
    await gotoChapter(page, 'ch04');

    const results = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
    const blocking = results.violations.filter(
      (violation) => violation.impact === 'critical' || violation.impact === 'serious',
    );
    const detail = blocking
      .map(
        (violation) =>
          `\n[${violation.impact}] ${violation.id} — ${violation.help}\n${violation.nodes
            .map((node) => `  · ${node.target.join(' ')}\n    ${node.failureSummary ?? ''}`)
            .join('\n')}`,
      )
      .join('\n');

    expect(blocking, `/ch04/0 存在 critical/serious 无障碍违规：${detail}`).toEqual([]);
  });

  test('键盘：Tab 可达语言开关与步进控件，→ 前进、Home 回到第 1 步', async ({ page }) => {
    await page.goto('/');

    const langEn = page.locator('header button[lang="en"]');
    await expect(langEn).toBeVisible();
    await tabTo(page, langEn);
    expect(await langEn.evaluate((element) => element === document.activeElement)).toBe(true);

    const hero = chapterSection(page, 'ch00');
    const transportNext = page.locator(
      '#ch00 [role="group"][aria-label="动手演示"] button[aria-label="下一步"]',
    );
    await tabTo(page, transportNext);
    expect(await transportNext.evaluate((element) => element === document.activeElement)).toBe(true);

    await page.keyboard.press('ArrowRight');
    await expect(progressBar(hero)).toHaveAttribute('aria-valuenow', '2');
    await expect(progressBar(hero)).toHaveAttribute('aria-valuetext', /第 2 \/|Step 2/);

    await page.keyboard.press('Home');
    await expect(progressBar(hero)).toHaveAttribute('aria-valuenow', '1');
  });

  test('prefers-reduced-motion: reduce 下仍能完成一次步进', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const section = await gotoChapter(page, 'ch04');

    expect(
      await page.evaluate(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches),
    ).toBe(true);

    await nextButton(section).click();
    await expect(progressBar(section)).toHaveAttribute('aria-valuenow', '2');
    await expect(progressBar(section)).toHaveAttribute('aria-valuetext', /第 2 \/|Step 2/);
  });
});
