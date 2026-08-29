const { test, expect } = require('@playwright/test');
const { visualPages, viewports, waitForSettled, layoutAudit } = require('../utils/site');

for (const viewport of viewports) {
  for (const item of visualPages) {
    test(`${item.name} has no blocking layout overflow at ${viewport.name}`, async ({ page }, testInfo) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.goto(item.path);
      await waitForSettled(page);
      const result = await layoutAudit(page);
      await testInfo.attach(`${item.name}-${viewport.name}-layout.json`, {
        body: Buffer.from(JSON.stringify(result, null, 2)),
        contentType: 'application/json'
      });
      expect(
        result.documentOverflow,
        `Horizontal page overflow: scrollWidth=${result.documentScrollWidth}, viewport=${viewport.width}\nLikely overflow elements:\n${JSON.stringify(result.overflowElements, null, 2)}`
      ).toBe(false);
      expect(result.clippedText, `Clipped text detected:\n${JSON.stringify(result.clippedText, null, 2)}`).toEqual([]);
      expect(result.offscreenText, `Visible text outside viewport:\n${JSON.stringify(result.offscreenText, null, 2)}`).toEqual([]);
      expect(result.pathologicallyNarrowText, `Pathologically narrow prose detected:\n${JSON.stringify(result.pathologicallyNarrowText, null, 2)}`).toEqual([]);
      if (result.tinyText.length) {
        console.log(`[tiny-text diagnostic] ${item.name} @ ${viewport.name}: ${JSON.stringify(result.tinyText)}`);
      }
      expect(result.tinyTargets, `Interactive targets below WCAG 2.2 minimum 24px:\n${JSON.stringify(result.tinyTargets, null, 2)}`).toEqual([]);
    });
  }
}
