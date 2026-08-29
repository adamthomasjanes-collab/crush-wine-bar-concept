const { test, expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;
const { visualPages, waitForSettled } = require('../utils/site');

for (const item of visualPages) {
  test(`${item.name} has no serious/critical WCAG 2.2 AA axe violations`, async ({ page }, testInfo) => {
    await page.goto(item.path);
    await waitForSettled(page);
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    const blocking = results.violations.filter(v => ['serious', 'critical'].includes(v.impact));
    if (blocking.length) {
      await testInfo.attach('axe-violations.json', {
        body: Buffer.from(JSON.stringify(blocking, null, 2)),
        contentType: 'application/json'
      });
    }
    expect(blocking, JSON.stringify(blocking, null, 2)).toEqual([]);
  });
}

test('Restaurant skip link and keyboard focus are visible', async ({ page }) => {
  await page.goto('');
  await page.keyboard.press('Tab');
  const first = page.locator(':focus');
  await expect(first).toBeVisible();
  await expect(first).toHaveAttribute('href', '#main-content');
  const focusStyle = await first.evaluate(el => {
    const s = getComputedStyle(el);
    return { outline: s.outlineStyle, outlineWidth: s.outlineWidth, boxShadow: s.boxShadow };
  });
  expect(focusStyle.outline !== 'none' || focusStyle.outlineWidth !== '0px' || focusStyle.boxShadow !== 'none').toBeTruthy();
});
