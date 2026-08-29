const { test, expect } = require('@playwright/test');

const surfaces = [
  { path: '', current: /Restaurant/i },
  { path: 'menu/', current: /Restaurant/i },
  { path: 'drinks/', current: /Restaurant/i },
  { path: 'case-study/', current: /Case study/i },
  { path: 'proposal/', current: /Proposal/i }
];

for (const surface of surfaces) {
  test(`${surface.path || 'Restaurant'} presentation navigation has the correct current state`, async ({ page }) => {
    await page.goto(surface.path);
    const nav = page.getByRole('navigation', { name: 'Concept presentation' });
    await expect(nav).toBeVisible();
    await expect(nav.locator('[aria-current="page"]')).toContainText(surface.current);
  });
}

for (const path of ['', 'menu/', 'drinks/', 'case-study/']) {
  test(`${path || 'Restaurant'} Proposal presentation link opens the proposal root`, async ({ page }) => {
    await page.goto(path);
    const nav = page.getByRole('navigation', { name: 'Concept presentation' });
    const proposal = nav.getByRole('link', { name: /Proposal/i });
    const href = await proposal.getAttribute('href');
    expect(href).not.toMatch(/#approach|#readiness|#main-content/);
  });
}

test('Restaurant food and wine routes point to the dedicated menu surfaces', async ({ page }) => {
  await page.goto('');
  await expect(page.getByRole('link', { name: /View Full Menu/i }).first()).toHaveAttribute('href', 'menu/');
  await expect(page.getByRole('link', { name: /View the wine list/i }).first()).toHaveAttribute('href', 'drinks/');
});
