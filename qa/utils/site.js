const { expect } = require('@playwright/test');

const pages = [
  { name: 'Restaurant', path: '' },
  { name: 'Food Menu', path: 'menu/' },
  { name: 'Wine List', path: 'drinks/' },
  { name: 'Dashboard', path: 'dashboard/' },
  { name: 'Proposal', path: 'proposal/' },
  { name: 'Case Study', path: 'case-study/' },
  { name: 'Presenter', path: 'presenter/' }
];

const visualPages = pages;

const supportPages = [
  { name: 'Reservation result', path: 'reservation-result.html' },
  { name: 'Cancellation', path: 'cancel/' }
];

const viewports = [
  { name: 'phone-320', width: 320, height: 568 },
  { name: 'phone-375', width: 375, height: 667 },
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

function watchRuntime(page) {
  const consoleErrors = [];
  const pageErrors = [];
  const failedRequests = [];
  const badResponses = [];
  const isLocalRun = () => /^https?:\/\/(?:127\.0\.0\.1|localhost)(?::\d+)?\//.test(page.url());
  const isExpectedThirdParty = value => /google-analytics|clarity|script\.google\.com/i.test(value);
  const isLocalFontRequest = value => isLocalRun() && /fonts\.googleapis\.com/i.test(value);

  page.on('console', msg => {
    if (msg.type() === 'error') {
      const text = msg.text();
      const source = msg.location().url || '';
      // The local sandbox may deny the existing remote font stylesheet. Keep
      // that localhost-only limitation from masking real production failures.
      if (!/extension|favicon/i.test(text) &&
        !isExpectedThirdParty(`${text} ${source}`) &&
        !isLocalFontRequest(`${text} ${source}`)) {
        consoleErrors.push(text);
      }
    }
  });
  page.on('pageerror', error => pageErrors.push(String(error)));
  page.on('requestfailed', request => {
    const url = request.url();
    if (isExpectedThirdParty(url) || isLocalFontRequest(url)) return;
    const failure = request.failure();
    failedRequests.push(`${request.method()} ${url} :: ${failure?.errorText || 'failed'}`);
  });
  page.on('response', response => {
    const url = response.url();
    if (isExpectedThirdParty(url) || isLocalFontRequest(url)) return;
    if (response.status() >= 400 && response.request().resourceType() !== 'document') {
      badResponses.push(`${response.status()} ${url}`);
    }
  });

  return {
    assertClean() {
      expect(consoleErrors, `Console errors:\n${consoleErrors.join('\n')}`).toEqual([]);
      expect(pageErrors, `Page errors:\n${pageErrors.join('\n')}`).toEqual([]);
      expect(failedRequests, `Failed requests:\n${failedRequests.join('\n')}`).toEqual([]);
      expect(badResponses, `HTTP resource failures:\n${badResponses.join('\n')}`).toEqual([]);
    }
  };
}

async function waitForSettled(page) {
  await page.waitForLoadState('domcontentloaded');
  await page.waitForLoadState('load').catch(() => {});
  await page.waitForLoadState('networkidle', { timeout: 4000 }).catch(() => {});

  await page.evaluate(async () => {
    const settleWithin = (promise, ms) => Promise.race([
      promise,
      new Promise(resolve => setTimeout(resolve, ms))
    ]);

    await settleWithin(document.fonts?.ready || Promise.resolve(), 3000);
    await settleWithin(Promise.all([...document.images].map(image => image.complete
      ? Promise.resolve()
      : new Promise(resolve => {
          image.addEventListener('load', resolve, { once: true });
          image.addEventListener('error', resolve, { once: true });
        })
    )), 3000);

    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    await new Promise(resolve => setTimeout(resolve, 120));
    await new Promise(resolve => requestAnimationFrame(resolve));
  });
}

async function layoutAudit(page) {
  return page.evaluate(() => {
    const vw = window.innerWidth;
    const root = document.documentElement;
    const documentOverflow = root.scrollWidth > vw + 2;

    const isVisible = el => {
      const style = getComputedStyle(el);
      const rect = el.getBoundingClientRect();
      return style.display !== 'none' &&
        style.visibility !== 'hidden' &&
        Number(style.opacity) !== 0 &&
        !el.hidden &&
        rect.width > 0 &&
        rect.height > 0;
    };

    const isScreenReaderOnly = el => {
      if (el.closest('.visually-hidden, .sr-only, .screen-reader-only')) return true;
      const style = getComputedStyle(el);
      const rect = el.getBoundingClientRect();
      const clippedOnePixel = rect.width <= 1.5 && rect.height <= 1.5 &&
        ['hidden', 'clip'].includes(style.overflow) &&
        (style.clip !== 'auto' || style.clipPath !== 'none');
      return clippedOnePixel;
    };

    const isDuplicateControlText = el => {
      const control = el.parentElement?.closest('a[href], button, [role="button"], [role="tab"]');
      if (!control || control === el) return false;
      const childText = (el.textContent || '').replace(/\s+/g, ' ').trim();
      const controlText = (control.textContent || '').replace(/\s+/g, ' ').trim();
      return !!childText && controlText.includes(childText);
    };

    const reachableHorizontalRail = el => {
      const rail = el.closest('.menu-jump, .menu-index__grid, .toolbar, .statebar, .record-filters, [role="tablist"]');
      if (!rail || documentOverflow) return false;
      const style = getComputedStyle(rail);
      return ['auto', 'scroll'].includes(style.overflowX) && rail.scrollWidth > rail.clientWidth + 2;
    };

    const textElements = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6,p,li,a,button,label,span,strong,small,figcaption,dt,dd')];
    const clippedText = [];
    const offscreenText = [];
    const pathologicallyNarrowText = [];
    const tinyText = [];
    const tinyTargets = [];

    for (const el of textElements) {
      if (isScreenReaderOnly(el) || isDuplicateControlText(el) || !isVisible(el)) continue;
      const style = getComputedStyle(el);
      const rect = el.getBoundingClientRect();
      const text = (el.textContent || '').replace(/\s+/g, ' ').trim();
      if (!text) continue;

      const intentionalX = ['auto', 'scroll'].includes(style.overflowX) || style.textOverflow === 'ellipsis';
      const intentionalY = ['auto', 'scroll'].includes(style.overflowY);

      if (!intentionalX && el.scrollWidth > el.clientWidth + 2 && ['hidden', 'clip'].includes(style.overflowX)) {
        clippedText.push({ tag: el.tagName, cls: el.className, text: text.slice(0, 90), scrollWidth: el.scrollWidth, clientWidth: el.clientWidth });
      }
      if (!intentionalY && el.scrollHeight > el.clientHeight + 2 && ['hidden', 'clip'].includes(style.overflowY)) {
        clippedText.push({ tag: el.tagName, cls: el.className, text: text.slice(0, 90), scrollHeight: el.scrollHeight, clientHeight: el.clientHeight });
      }

      const intentionalOffscreenSkip = el.matches('.skip, .skip-link, [href="#main-content"]') && document.activeElement !== el;
      if ((rect.left < -2 || rect.right > vw + 2) &&
          !intentionalOffscreenSkip &&
          !el.closest('[aria-hidden="true"], [hidden], dialog:not([open]), .crush-nav__panel:not(.open), .drawer-backdrop:not(.open)') &&
          !reachableHorizontalRail(el)) {
        offscreenText.push({ tag: el.tagName, cls: el.className, text: text.slice(0, 90), left: Math.round(rect.left), right: Math.round(rect.right) });
      }

      const px = parseFloat(style.fontSize);
      if (px < 11 && !el.matches('sup,sub')) {
        tinyText.push({ tag: el.tagName, cls: el.className, text: text.slice(0, 90), px });
      }
    }

    for (const el of document.querySelectorAll('p, figcaption, blockquote')) {
      const range = document.createRange();
      range.selectNodeContents(el);
      const textRects = [...range.getClientRects()];
      const renderedLines = textRects.some(line => line.width > 0 && line.height > 0);
      if (isScreenReaderOnly(el) || !renderedLines) continue;

      const style = getComputedStyle(el);
      if (style.writingMode.startsWith('vertical') || el.closest('[aria-hidden="true"], [hidden]')) continue;

      const text = (el.textContent || '').replace(/\s+/g, ' ').trim();
      if (text.length < 40 || parseFloat(style.fontSize) < 12) continue;

      const rect = el.getBoundingClientRect();
      const lineTops = textRects
        .filter(line => line.width > .5 && line.height > .5)
        .map(line => Math.round(line.top))
        .filter((top, index, tops) => index === 0 || top - tops[index - 1] > 2);
      const lineCount = lineTops.length;
      const charactersPerLine = lineCount ? text.length / lineCount : text.length;
      const minimumSaneWidth = Math.max(80, parseFloat(style.fontSize) * 7);

      if (lineCount >= 7 && rect.width < minimumSaneWidth && charactersPerLine <= 4) {
        pathologicallyNarrowText.push({
          tag: el.tagName,
          cls: el.className,
          text: text.slice(0, 90),
          width: Math.round(rect.width),
          height: Math.round(rect.height),
          fontSize: parseFloat(style.fontSize),
          lineCount,
          charactersPerLine: Number(charactersPerLine.toFixed(1))
        });
      }
    }

    const inlineTargetException = el => {
      if (!el.matches('a[href]')) return false;
      const parent = el.parentElement;
      if (!parent) return false;
      const parentText = (parent.textContent || '').replace(/\s+/g, ' ').trim();
      const ownText = (el.textContent || '').replace(/\s+/g, ' ').trim();
      // WCAG 2.2 target-size exception for ordinary inline text links inside sentences.
      return parentText.length > ownText.length + 8 && !el.classList.contains('button') && !el.classList.contains('nav-cta');
    };

    const interactive = [...document.querySelectorAll('a[href],button,input,select,textarea,[role="button"],[role="tab"],[role="radio"]')];
    for (const el of interactive) {
      if (!isVisible(el) || inlineTargetException(el)) continue;
      const rect = el.getBoundingClientRect();
      if (rect.width < 24 || rect.height < 24) {
        tinyTargets.push({
          tag: el.tagName,
          cls: el.className,
          text: (el.getAttribute('aria-label') || el.textContent || el.name || '').trim().slice(0, 80),
          width: Math.round(rect.width),
          height: Math.round(rect.height)
        });
      }
    }

    const overflowElements = [...document.querySelectorAll('body *')]
      .filter(el => {
        if (!isVisible(el) || isScreenReaderOnly(el)) return false;
        const rect = el.getBoundingClientRect();
        const style = getComputedStyle(el);
        const intentionallyOffscreen = el.matches('.skip, .skip-link, [href="#main-content"]') && document.activeElement !== el;
        const hiddenContext = el.closest('[aria-hidden="true"], [hidden], dialog:not([open]), .crush-nav__panel:not(.open), .drawer-backdrop:not(.open)');
        if (intentionallyOffscreen || hiddenContext) return false;
        return rect.right > vw + 2 || rect.left < -2 || el.scrollWidth > vw + 2;
      })
      .map(el => {
        const rect = el.getBoundingClientRect();
        return {
          tag: el.tagName,
          id: el.id || '',
          cls: typeof el.className === 'string' ? el.className : '',
          text: (el.getAttribute('aria-label') || el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 100),
          left: Math.round(rect.left),
          right: Math.round(rect.right),
          width: Math.round(rect.width),
          scrollWidth: Math.round(el.scrollWidth || 0),
          clientWidth: Math.round(el.clientWidth || 0),
          position: getComputedStyle(el).position
        };
      })
      .sort((a, b) => {
        const aOverflow = Math.max(a.right - vw, -a.left, a.scrollWidth - vw);
        const bOverflow = Math.max(b.right - vw, -b.left, b.scrollWidth - vw);
        return bOverflow - aOverflow;
      })
      .slice(0, 25);

    return {
      viewport: { width: vw, height: window.innerHeight },
      documentOverflow,
      documentScrollWidth: root.scrollWidth,
      clippedText: clippedText.slice(0, 30),
      offscreenText: offscreenText.slice(0, 30),
      pathologicallyNarrowText: pathologicallyNarrowText.slice(0, 30),
      tinyText: tinyText.slice(0, 30),
      tinyTargets: tinyTargets.slice(0, 30),
      overflowElements
    };
  });
}

module.exports = { pages, visualPages, supportPages, viewports, watchRuntime, waitForSettled, layoutAudit };
