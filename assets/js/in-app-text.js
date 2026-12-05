const sampleText = 'HHHHHHHHHH';
const sampleSize = 32;
const sampleLine = 40;
const absoluteLengths = /(-?(?:\d+\.?\d*|\.\d+))(px|vw|vh|vmin|vmax|svw|svh|lvw|lvh|dvw|dvh|cqw|cqh|cqi|cqb|cqmin|cqmax)\b/gi;
const close = (a, b, tolerance) => Math.abs(a - b) <= tolerance;

function makeProbe() {
  const host = document.createElement('div');
  host.setAttribute('aria-hidden', 'true');
  host.style.cssText = 'position:fixed;left:0;top:0;transform:translateX(-200%);opacity:0;pointer-events:none;white-space:nowrap';
  const sample = document.createElement('span');
  sample.textContent = sampleText;
  sample.style.cssText = 'display:inline-block;font:32px/40px monospace;letter-spacing:0;word-spacing:0;text-size-adjust:100%;-webkit-text-size-adjust:100%;transition-property:none!important';
  host.append(sample);
  document.body.append(host);
  return sample;
}

function measure(sample, canvasWidth) {
  const css = getComputedStyle(sample);
  const bounds = sample.getBoundingClientRect();
  return {font: parseFloat(css.fontSize) / sampleSize, glyph: bounds.width / canvasWidth, line: bounds.height / sampleLine};
}

function scaleAbsoluteTypography(rules, factor, lineFactor, undo) {
  for (const rule of rules) {
    if (rule.style && rule.selectorText) {
      // A font shorthand containing a variable may expose only the shorthand.
      const fontProperty = rule.style.getPropertyValue('font-size') ? 'font-size' : 'font';
      for (const [property, ratio] of [[fontProperty, factor], ['line-height', lineFactor]]) {
        const value = rule.style.getPropertyValue(property);
        const scaled = value.replace(absoluteLengths, (match, number, unit) => +(Number(number) / ratio).toFixed(5) + unit);
        if (value === scaled) continue;
        const original = rule.style.cssText;
        undo.push(() => { rule.style.cssText = original; });
        rule.style.setProperty(property, scaled, rule.style.getPropertyPriority(property));
      }
    }
    if (rule.cssRules) scaleAbsoluteTypography(rule.cssRules, factor, lineFactor, undo);
  }
}

function restoreProperty(style, property) {
  const value = style.getPropertyValue(property);
  const priority = style.getPropertyPriority(property);
  return () => {
    if (value) style.setProperty(property, value, priority);
    else style.removeProperty(property);
  };
}

export function applyInAppTextCorrection({designRootPx = 16} = {}) {
  const root = document.documentElement;
  if (!/Android/i.test(navigator.userAgent) || root.hasAttribute('data-in-app-text')) return;

  const requested = new URLSearchParams(location.search).get('text');
  // Keep the explicit reader choice for subsequent visits in this browser.
  let deviceText = requested === 'device';
  try {
    if (deviceText) localStorage.setItem('site-text-preference', 'device');
    deviceText ||= localStorage.getItem('site-text-preference') === 'device';
  } catch {
    // Private browsing may block storage. The URL still controls this visit.
  }
  if (deviceText && requested !== 'design') return;

  const canvas = document.createElement('canvas').getContext('2d');
  if (!canvas) return;
  canvas.font = '32px monospace';
  const expected = canvas.measureText(sampleText).width;
  if (!expected) return;
  const sample = makeProbe();
  let restoreTransition;
  try {
    const before = measure(sample, expected);
    // Limit the automatic correction to the 150% case verified on the phone.
    // Preserve other enlargement settings and ordinary browser zoom.
    if (!close(before.font, 1.5, .05) || !close(before.font, before.glyph, .05)) return;

    restoreTransition = restoreProperty(root.style, 'transition-property');
    const restoreFont = restoreProperty(root.style, 'font-size');
    root.style.setProperty('transition-property', 'none', 'important');

    const meta = document.createElement('meta');
    meta.name = 'text-scale';
    meta.content = 'scale';
    document.head.append(meta);
    const afterMeta = measure(sample, expected);
    const honorsMeta = close(afterMeta.font, 1, .04) && close(afterMeta.glyph, 1, .04);
    const undo = [];
    if (!honorsMeta) meta.remove();

    try {
      const current = measure(sample, expected);
      if (!honorsMeta && !close(current.font, before.font, .05)) return;
      root.style.setProperty('font-size', (designRootPx / current.font) + 'px', 'important');
      if (!close(parseFloat(getComputedStyle(root).fontSize), designRootPx, .3)) {
        throw new Error('Root text calibration did not take effect');
      }
      if (!honorsMeta) {
        for (const sheet of document.styleSheets) {
          if (sheet.href && new URL(sheet.href).origin !== location.origin) continue;
          scaleAbsoluteTypography(sheet.cssRules, current.font, current.line > 1.08 ? current.line : 1, undo);
        }
      }
      root.setAttribute('data-in-app-text', 'design');
      root.setAttribute('data-in-app-text-method', honorsMeta ? 'webview-meta' : 'measured');
      root.style.setProperty('--in-app-original-scale', String(+before.font.toFixed(3)));
    } catch {
      for (const restore of undo.reverse()) restore();
      restoreFont();
      meta.remove();
    }
  } finally {
    sample.parentElement.remove();
    if (restoreTransition) requestAnimationFrame(restoreTransition);
  }
}
