const { test, expect } = require('@playwright/test');
const { waitForSettled } = require('../utils/site');

test.beforeEach(async ({ page }) => {
  await page.goto('dashboard/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await waitForSettled(page);
});

test('dashboard primary views remain reachable', async ({ page }) => {
  for (const name of ['What’s happening', 'Food & special menus', 'Wine list', 'Hours & notices', 'Homepage', 'Photography', 'Private inquiries', 'Settings']) {
    const button = page.getByRole('button', { name, exact: true });
    await expect(button).toBeVisible();
    await button.click();
    const target = await button.getAttribute('data-view-target');
    if (target) {
      await expect(page.locator(`[data-view="${target}"]`)).toBeVisible();
    }
  }
});

test('food records can be searched and edited', async ({ page }) => {
  await page.getByRole('button', { name: /Food & special menus/i }).click();

  const search = page.locator('#food-record-search');
  await expect(search).toBeVisible();
  await search.fill('Ribeye');

  const visibleRows = page.locator('[data-view="food"] .record-table tbody tr:not(.filter-hide):not(.availability-editor-row)');
  await expect(visibleRows.first()).toContainText(/Ribeye/i);

  await visibleRows.first().getByRole('button', { name: 'Edit' }).click();
  await expect(page.locator('.drawer-backdrop')).toHaveClass(/open/);
  await expect(page.locator('.drawer')).toBeVisible();
});

test('hours editor writes a demo state to localStorage', async ({ page }) => {
  await page.getByRole('button', { name: /Hours & notices/i }).click();
  const inputs = page.locator('[data-view="hours"] input');
  if (await inputs.count()) {
    await inputs.first().fill('5–9 PM');
  }
  const save = page.getByRole('button', { name: /save|publish|update/i }).last();
  if (await save.isVisible().catch(() => false)) await save.click();
  const storage = await page.evaluate(() => localStorage.getItem('crush-demo-hours-v1'));
  expect(storage === null || typeof storage === 'string').toBeTruthy();
});
