const { test } = require('@playwright/test');
const { waitForSettled, layoutAudit } = require('../utils/site');

const cases = [
  { name: 'Proposal phone-320', path: 'proposal/', width: 320, height: 568 },
  { name: 'Presenter phone-390', path: 'presenter/', width: 390, height: 844 },
  { name: 'Case Study tablet-820', path: 'case-study/', width: 820, height: 1180 },
  { name: 'Restaurant desktop-1280', path: '', width: 1280, height: 720 },
  { name: 'Restaurant desktop-1920', path: '', width: 1920, height: 1080 }
];

for (const item of cases) {
  test(`${item.name} reports exact overflow elements`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width: item.width, height: item.height });
    await page.goto(item.path);
    await waitForSettled(page);

    const result = await layoutAudit(page);

    console.log(`\n[overflow diagnostic] ${item.name}`);
    console.log(JSON.stringify({
      viewport: result.viewport,
      documentScrollWidth: result.documentScrollWidth,
      overflowElements: result.overflowElements
    }, null, 2));

    await testInfo.attach(`${item.name.replace(/\s+/g, '-')}-overflow.json`, {
      body: Buffer.from(JSON.stringify(result, null, 2)),
      contentType: 'application/json'
    });
  });
}
