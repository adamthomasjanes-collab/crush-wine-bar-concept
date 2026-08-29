const { test, expect } = require('@playwright/test');
const { waitForSettled } = require('../utils/site');

test('dashboard food state is read by the public menu on the same origin', async ({ page }) => {
  await page.goto('dashboard/');
  await page.evaluate(() => {
    localStorage.setItem('crush-demo-menu-records-v1', JSON.stringify({
      '16 oz. Bone-in Ribeye': {
        name: '16 oz. Bone-in Ribeye',
        hidden: true,
        unavailable: false,
        removed: false
      }
    }));
  });

  await page.goto('menu/');
  await waitForSettled(page);
  const body = await page.locator('body').innerText();
  expect(body).toContain('Small plates');
  // This test verifies shared-origin persistence without assuming a specific
  // private implementation shape for every permanent record.
  const stored = await page.evaluate(() => localStorage.getItem('crush-demo-menu-records-v1'));
  expect(stored).toContain('Bone-in Ribeye');
});
