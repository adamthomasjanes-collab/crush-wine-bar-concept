const { test, expect } = require('@playwright/test');
const { waitForSettled } = require('../utils/site');

test('booking tabs switch between table reservations and private gatherings', async ({ page }) => {
  await page.goto('#visit');
  await waitForSettled(page);

  const tableTab = page.locator('[data-booking-tab="table"]');
  const eventTab = page.locator('[data-booking-tab="event"]');
  const tablePanel = page.locator('[data-booking-panel="table"]');
  const eventPanel = page.locator('[data-booking-panel="event"]');

  await expect(tablePanel).toBeVisible();
  await expect(eventPanel).not.toBeVisible();

  await eventTab.click();
  await expect(eventTab).toHaveAttribute('aria-selected', 'true');
  await expect(eventPanel).toBeVisible();
  await expect(tablePanel).not.toBeVisible();

  await tableTab.click();
  await expect(tableTab).toHaveAttribute('aria-selected', 'true');
  await expect(tablePanel).toBeVisible();
});

test('7+ party routes guests toward gathering planning', async ({ page }) => {
  await page.goto('#visit');
  await waitForSettled(page);

  await page.locator('[data-party="7"]').click();
  await expect(page.locator('#largePartyNote')).toBeVisible();

  await page.locator('#switchToEvent').click();
  await expect(page.locator('[data-booking-panel="event"]')).toBeVisible();
});

test('mobile navigation opens and closes accessibly', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('');
  await waitForSettled(page);

  const toggle = page.locator('#menuButton');
  const panel = page.locator('#mobileNav');

  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(panel).toBeVisible();

  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
});

test.describe('mobile gallery', () => {
  test.use({ viewport: { width: 390, height: 664 }, isMobile: true, hasTouch: true });

  test('the gallery Close button dismisses the photo by touch', async ({ page }) => {
    await page.goto('');
    const opener = page.locator('[data-gallery-image]').first();
    await opener.tap();

    const gallery = page.getByRole('dialog', { name: 'Expanded Crush photography' });
    await expect(gallery).toBeVisible();
    await gallery.getByRole('button', { name: 'Next image' }).tap();
    await gallery.getByRole('button', { name: 'Close image' }).tap();
    await expect(gallery).toBeHidden();
  });
});
