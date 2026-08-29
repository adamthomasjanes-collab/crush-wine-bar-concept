const { test, expect } = require('@playwright/test');
const { pages, supportPages, watchRuntime, waitForSettled } = require('../utils/site');

for (const item of [...pages, ...supportPages]) {
  test(`${item.name} loads without same-origin runtime/resource errors`, async ({ page }) => {
    const runtime = watchRuntime(page);
    const response = await page.goto(item.path);
    expect(response?.ok(), `${item.name} document failed: ${response?.status()}`).toBeTruthy();
    await waitForSettled(page);
    runtime.assertClean();
  });
}

test('public concept contains no localhost links', async ({ page }) => {
  for (const item of pages) {
    await page.goto(item.path);
    const bad = await page.locator('a[href*="localhost"],a[href*="127.0.0.1"],form[action*="localhost"],form[action*="127.0.0.1"]').count();
    expect(bad, `${item.name} contains localhost references`).toBe(0);
  }
});
