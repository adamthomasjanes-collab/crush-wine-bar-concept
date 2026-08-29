const { test, expect } = require('@playwright/test');
const { waitForSettled } = require('../utils/site');

test('proposal exposes all three package price points', async ({ page }) => {
  await page.goto('proposal/');
  await waitForSettled(page);
  await expect(page.getByText('$4,500', { exact: false }).first()).toBeVisible();
  await expect(page.getByText('$7,500', { exact: false }).first()).toBeVisible();
  await expect(page.getByText('$11,500', { exact: false }).first()).toBeVisible();
});

test('proposal readiness form updates the mailto draft', async ({ page }) => {
  await page.goto('proposal/#readiness');
  await waitForSettled(page);

  const packageSelect = page.locator('#package-select');
  const outcomeSelect = page.locator('#outcome-select');
  const notes = page.locator('#conversation-notes');
  const draft = page.locator('#email-draft');

  await packageSelect.selectOption('Growth');
  await outcomeSelect.selectOption({ index: 1 });
  await notes.fill('Playwright client-readiness check.');
  await expect(draft).toHaveAttribute('href', /^mailto:/);
  await expect(draft).toHaveAttribute('href', /Crush/);
});
