import { expect, test } from '@playwright/test';
import {
  goToLastStep,
  gotoChapter,
  nextButton,
  progressBar,
  progressText,
  progressValue,
  trackConsoleErrors,
} from './helpers';

const DEMO_CHAPTERS = ['ch01', 'ch02', 'ch03', 'ch04', 'ch05', 'ch06'] as const;

test.describe('章节演示 / chapter demos', () => {
  for (const id of DEMO_CHAPTERS) {
    test(`${id}：演示存在，连点两次「下一步」进度前进，无 console error`, async ({ page }) => {
      const errors = trackConsoleErrors(page);
      const section = await gotoChapter(page, id);

      // 演示区域：进度条 + 步进控件都挂载完成。
      await expect(progressBar(section)).toBeVisible();
      await expect(nextButton(section)).toBeVisible();

      const beforeText = await progressText(section).textContent();
      const beforeValue = await progressValue(section);
      expect(beforeValue).toBe(1);

      await nextButton(section).click();
      await expect.poll(() => progressValue(section)).toBe(2);

      await nextButton(section).click();
      await expect.poll(() => progressValue(section)).toBe(3);

      const afterText = await progressText(section).textContent();
      expect(afterText).not.toBe(beforeText);
      await expect(progressText(section)).toContainText(/第 3 \/|Step 3/);

      expect(errors, `${id} 出现 console error`).toEqual([]);
    });
  }

  test('ch00：输入 → 上锁 → 密文 → 私钥开锁还原', async ({ page }) => {
    const errors = trackConsoleErrors(page);
    const section = await gotoChapter(page, 'ch00');

    const message = '回归测试：明天下午三点见';
    const input = section.locator('#hero-message');
    await expect(input).toBeVisible();
    await input.fill(message);

    // 第 1 步 → 第 2 步：自定义的「下一步」按钮（与 transport 箭头同名，需限定在步骤条目内）。
    const firstStep = section.locator('ol').first().locator('li').nth(0);
    await firstStep.getByRole('button', { name: '下一步', exact: true }).click();
    await expect(progressBar(section)).toHaveAttribute('aria-valuenow', '2');

    await section.getByRole('button', { name: '用公钥上锁', exact: true }).click();
    await expect(progressBar(section)).toHaveAttribute('aria-valuenow', '3');

    // 第 3 步：真正调用 WebCrypto，等密文出现。
    await section.getByRole('button', { name: '上锁', exact: true }).click();
    await expect(progressBar(section)).toHaveAttribute('aria-valuenow', '4');
    await expect(section.getByText('窃听者只看到这段乱码', { exact: true })).toBeVisible();
    await expect(
      section.locator('p').filter({ hasText: /^[A-Za-z0-9+/=]{20,}…$/ }).first(),
    ).toBeVisible();

    // 第 4 步 → 第 5 步：送达收件人，再用私钥开锁。
    await section.getByRole('button', { name: '送到收件人手里', exact: true }).click();
    await expect(progressBar(section)).toHaveAttribute('aria-valuenow', '5');
    await expect(progressText(section)).toContainText(/第 5 \/|Step 5/);

    await section.getByRole('button', { name: '用私钥开锁', exact: true }).click();
    await expect(section.getByText(message, { exact: true })).toBeVisible();

    expect(errors).toEqual([]);
  });

  test('ch04：数字签名模式 + 篡改签名 → 验签不通过', async ({ page }) => {
    const errors = trackConsoleErrors(page);
    const section = await gotoChapter(page, 'ch04');

    await section.getByRole('button', { name: '数字签名', exact: true }).click();
    await expect(section.getByRole('button', { name: '数字签名', exact: true })).toHaveAttribute(
      'aria-pressed',
      'true',
    );

    // 签名模式只有 5 步；验签结论在第 5 步。
    for (let i = 0; i < 4; i += 1) {
      await nextButton(section).click();
    }
    await expect(progressBar(section)).toHaveAttribute('aria-valuenow', '5');

    const tamper = section.getByRole('switch');
    await expect(tamper).toHaveAttribute('aria-checked', 'false');
    await tamper.click();
    await expect(tamper).toHaveAttribute('aria-checked', 'true');

    await expect(section.getByText('不通过', { exact: true })).toBeVisible();
    await expect(section.getByText(/篡改签名，验签失败/)).toBeVisible();

    expect(errors).toEqual([]);
  });

  test('ch03：打开中间人攻击 → 出现两把不同密钥 s₁ ≠ s₂', async ({ page }) => {
    const errors = trackConsoleErrors(page);
    const section = await gotoChapter(page, 'ch03');

    const mitm = section.getByRole('button', { name: '中间人攻击', exact: true });
    await expect(mitm).toHaveAttribute('aria-pressed', 'false');
    await mitm.click();
    await expect(mitm).toHaveAttribute('aria-pressed', 'true');
    await expect(section.getByText(/Eve 正分别与 Alice、Bob 握手/)).toBeVisible();

    // 第 9 步给出两条链的 s 值。
    await goToLastStep(page, section);
    const warning = section.getByText(/s₁ = \d+ ≠ s₂ = \d+/).first();
    await expect(warning).toBeVisible();

    const text = (await warning.textContent()) ?? '';
    const match = text.match(/s₁ = (\d+) ≠ s₂ = (\d+)/);
    expect(match, `未找到 s₁/s₂ 提示：${text}`).not.toBeNull();
    expect(match?.[1]).not.toBe(match?.[2]);
    await expect(section.getByText('s₁ ≠ s₂', { exact: true })).toBeVisible();

    expect(errors).toEqual([]);
  });
});
