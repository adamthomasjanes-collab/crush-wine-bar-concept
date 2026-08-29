const { test, expect } = require('@playwright/test');
const { visualPages, viewports, waitForSettled } = require('../utils/site');

const visualViewports = viewports.filter(v => ['phone-390', 'tablet-820', 'desktop-1440'].includes(v.name));

for (const viewport of visualViewports) {
  for (const item of visualPages) {
    test(`@visual ${item.name} at ${viewport.name}`, async ({ page }) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.goto(item.path);
      await waitForSettled(page);
      await expect(page).toHaveScreenshot(`${item.name}-${viewport.name}.png`, { fullPage: true });
    });
  }
}
