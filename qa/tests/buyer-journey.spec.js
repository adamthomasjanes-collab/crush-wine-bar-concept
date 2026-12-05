const { test, expect } = require('@playwright/test');

test('390px buyer journey: Proposal → Restaurant → Wine → Food → What’s On → Reserve', async ({ page, baseURL }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('proposal/');
  await page.waitForLoadState('domcontentloaded');

  await page.locator('.presentation-nav a[href="../"]').click();
  await expect(page).toHaveURL(new URL('./', baseURL).href);

  const go = async (href, hash, options = {}) => {
    const toggle = page.locator('#menuButton');
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');

    const link = options.trackLocation
      ? page.locator(`#mobileNav a[href="${href}"][data-track-location="${options.trackLocation}"]`)
      : page.locator(`#mobileNav nav[aria-label="Crush sections"] > a[href="${href}"]:not(.crush-nav__panel-reserve)`);

    await expect(link).toHaveCount(1);
    await link.click();

    await expect(page).toHaveURL(new RegExp(`${hash}$`));
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    const target = page.locator(hash);
    await expect(target).toBeVisible();
    await expect.poll(async () => target.evaluate(el => {
      const r=el.getBoundingClientRect();
      const h=document.querySelector('#siteHeader')?.getBoundingClientRect().bottom||0;
      return r.top >= h-8 && r.top < innerHeight*.55;
    })).toBe(true);
  };

  await go('#wine', '#wine');
  await go('#kitchen', '#kitchen');
  await go('#happening', '#happening');

  await go('#booking', '#booking', { trackLocation: 'mobile_navigation' });

  await expect(page.locator('#tableBookingPanel')).toBeVisible();
});
