const { test, expect } = require('@playwright/test');

const viewports = [
  { name: 'phone-320', width: 320, height: 720 },
  { name: 'phone-375', width: 375, height: 812 },
  { name: 'phone-390', width: 390, height: 844 },
  { name: 'phone-412', width: 412, height: 915 },
  { name: 'tablet-768', width: 768, height: 1024 },
  { name: 'tablet-820', width: 820, height: 1180 },
  { name: 'desktop-1024', width: 1024, height: 768 },
  { name: 'desktop-1280', width: 1280, height: 720 },
  { name: 'desktop-1366', width: 1366, height: 768 },
  { name: 'desktop-1440', width: 1440, height: 900 },
  { name: 'desktop-1920', width: 1920, height: 1080 }
];

const destinations = [
  { label: 'Why change', id: 'opportunity' },
  { label: 'See the idea', id: 'approach' },
  { label: 'Reservations', id: 'success' },
  { label: 'Private events', id: 'events' },
  { label: 'Investment', id: 'packages' },
  { label: 'Why me', id: 'why-adam' },
  { label: 'Talk', id: 'readiness' }
];

const starts = [
  { name: 'top', ratio: 0 },
  { name: 'middle', ratio: 0.48 },
  { name: 'bottom', ratio: 0.92 }
];

async function moveTo(page, ratio) {
  await page.evaluate(ratio => {
    const max = Math.max(0, document.documentElement.scrollHeight - innerHeight);
    window.scrollTo(0, max * ratio);
  }, ratio);
  await page.waitForTimeout(60);
}

async function openMenu(page) {
  const toggle = page.locator('.pm-nav__toggle');
  await expect(toggle).toBeVisible();
  if (await toggle.getAttribute('aria-expanded') !== 'true') {
    await toggle.click();
  }
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('#crush-proposal-navigation')).toBeVisible();
}

async function landing(page, id) {
  return await page.evaluate(id => {
    const target = document.getElementById(id);
    const nav = document.querySelector('.pm-nav');
    if (!target || !nav) return { missing: true };

    const t = target.getBoundingClientRect();
    const n = nav.getBoundingClientRect();
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - innerHeight);

    return {
      missing: false,
      targetTop: Math.round(t.top),
      targetBottom: Math.round(t.bottom),
      navBottom: Math.round(n.bottom),
      viewportHeight: innerHeight,
      scrollY: Math.round(scrollY),
      maxScroll: Math.round(maxScroll),
      atDocumentEnd: Math.abs(scrollY - maxScroll) <= 5
    };
  }, id);
}

async function assertLanding(page, id, context) {
  await expect(page).toHaveURL(new RegExp(`#${id}$`));
  const result = await landing(page, id);

  expect(result.missing, `${context}: missing #${id}`).toBe(false);

  if (result.atDocumentEnd) {
    expect(
      result.targetBottom > result.navBottom && result.targetTop < result.viewportHeight,
      `${context}: #${id} is not visible at document end: ${JSON.stringify(result)}`
    ).toBe(true);
    return;
  }

  expect(
    result.targetTop >= result.navBottom - 6,
    `${context}: #${id} landed behind sticky nav: ${JSON.stringify(result)}`
  ).toBe(true);

  expect(
    result.targetTop <= result.navBottom + 220,
    `${context}: #${id} landed too far below sticky nav: ${JSON.stringify(result)}`
  ).toBe(true);
}

for (const viewport of viewports) {
  test(`Proposal dropdown navigation works at ${viewport.name}`, async ({ page }) => {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await page.goto('proposal/');
    await page.waitForLoadState('domcontentloaded');

    for (const start of starts) {
      for (const destination of destinations) {
        await moveTo(page, start.ratio);
        await openMenu(page);

        // Target by href rather than accessible text because the numbered
        // <span> inside each link is intentionally part of its visible label.
        const link = page.locator(
          `#crush-proposal-navigation nav[aria-label="Proposal sections"] a[href="#${destination.id}"]`
        );
        await expect(link, `${viewport.name}/${start.name}/${destination.label}`).toHaveCount(1);
        await expect(link).toBeVisible();

        await link.click();
        await expect(page.locator('.pm-nav__toggle')).toHaveAttribute('aria-expanded', 'false');
        await page.waitForFunction(id => location.hash === `#${id}`, destination.id);
        await page.waitForTimeout(100);

        await assertLanding(
          page,
          destination.id,
          `${viewport.name}/${start.name}/${destination.label}`
        );
      }
    }
  });
}

for (const viewport of [
  { name: 'phone-320', width: 320, height: 720 },
  { name: 'phone-390', width: 390, height: 844 },
  { name: 'tablet-768', width: 768, height: 1024 },
  { name: 'desktop-1366', width: 1366, height: 768 }
]) {
  test(`Proposal Current page returns to top at ${viewport.name}`, async ({ page }) => {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await page.goto('proposal/');
    await moveTo(page, 0.85);

    const topLink = page.locator('.pm-nav__page-top[href="#top"]');
    await expect(topLink).toBeVisible();
    await topLink.click();

    await expect(page).toHaveURL(/#top$/);
    await page.waitForTimeout(100);

    const result = await page.evaluate(() => ({
      scrollY: Math.round(window.scrollY),
      topCount: document.querySelectorAll('#top').length
    }));

    expect(result.topCount, 'There must be exactly one #top target').toBe(1);
    expect(result.scrollY, `Current page link left scrollY at ${result.scrollY}`).toBeLessThan(30);
  });
}
