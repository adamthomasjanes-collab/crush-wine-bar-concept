(() => {
  const script = document.currentScript;
  const lab = script.hasAttribute('data-qa-lab');
  if (!lab && new URLSearchParams(location.search).get('qa') !== 'type') return;
  const list = value => (value || '').split(';').map(x => x.trim()).filter(Boolean);
  const selectors = list(script.dataset.qaTargets || 'h1;main p;main img');
  const round = x => Number.isFinite(x) ? Math.round(x * 100) / 100 : null;

  function measure(element, name) {
    const style = getComputedStyle(element);
    const box = element.getBoundingClientRect();
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    const rects = [];
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (!node.textContent.trim()) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      rects.push(...Array.from(range.getClientRects()).filter(r => r.width && r.height));
    }
    const lineTops = [];
    for (const rect of rects) {
      if (!lineTops.some(top => Math.abs(top - rect.top) < 3)) lineTops.push(rect.top);
    }
    const font = style.fontSize + ' ' + style.fontFamily;
    return {
      name,
      fontPx: parseFloat(style.fontSize),
      fontFamily: style.fontFamily,
      fontWeight: style.fontWeight,
      fontReady: document.fonts?.check(font) ?? null,
      lineHeight: style.lineHeight,
      adjust: style.textSizeAdjust || style.webkitTextSizeAdjust || null,
      width: round(box.width),
      height: round(box.height),
      x: round(box.left + scrollX),
      y: round(box.top + scrollY),
      longestRun: round(Math.max(0, ...rects.map(r => r.width))),
      textHeight: rects.length ? round(Math.max(...rects.map(r => r.bottom)) - Math.min(...rects.map(r => r.top))) : 0,
      lineBands: lineTops.length,
      objectFit: element instanceof HTMLImageElement ? style.objectFit : null,
      objectPosition: element instanceof HTMLImageElement ? style.objectPosition : null,
      naturalWidth: element.naturalWidth ?? null,
      naturalHeight: element.naturalHeight ?? null
    };
  }

  function measureTextScale() {
    const control = document.createElement('div');
    control.setAttribute('aria-hidden','true');
    // Keep this out of the layout without suppressing text layout.
    control.style.cssText = 'position:fixed;inset:0 auto auto 0;pointer-events:none;opacity:0;transform:translateX(-200%);white-space:nowrap';
    const text = document.createElement('span');
    const sample = 'HHHHHHHHHH';
    text.textContent = sample;
    text.style.cssText = 'font:32px/1.25 monospace;letter-spacing:0;word-spacing:0;-webkit-text-size-adjust:100%;text-size-adjust:100%';
    const box = document.createElement('div');
    box.style.cssText = 'box-sizing:border-box;width:32px;height:32px';
    control.append(text,box);
    document.body.append(control);
    try {
      const range = document.createRange();
      range.selectNodeContents(text);
      const ink = range.getBoundingClientRect();
      const canvas = document.createElement('canvas').getContext('2d');
      if (canvas) canvas.font = '32px monospace';
      return {
        cssPx:parseFloat(getComputedStyle(text).fontSize),
        textWidth:round(ink.width),
        textHeight:round(ink.height),
        boxWidth:round(box.getBoundingClientRect().width),
        canvasWidth:canvas ? round(canvas.measureText(sample).width) : null
      };
    } finally {
      control.remove();
    }
  }

  async function capture() {
    if (document.fonts) await document.fonts.ready;
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    const root = document.documentElement;
    const vv = window.visualViewport;
    const rootStyle = getComputedStyle(root);
    const flags = Object.fromEntries(list(script.dataset.qaRootFlags).map(name => [name, root.hasAttribute(name)]));
    const variables = Object.fromEntries(list(script.dataset.qaCssVars).map(name => [name, rootStyle.getPropertyValue(name).trim()]));
    return {
      version: 1,
      page: location.origin + location.pathname,
      mode: lab ? 'lab' : 'site',
      viewport: {
        layoutWidth: root.clientWidth, layoutHeight: root.clientHeight,
        visualWidth: round(vv?.width), visualHeight: round(vv?.height), scale: round(vv?.scale),
        screenWidth: screen.width, screenHeight: screen.height, dpr: devicePixelRatio,
        documentWidth: root.scrollWidth, rootFontPx: parseFloat(getComputedStyle(root).fontSize),
        meta: document.querySelector('meta[name="viewport" i]')?.content || ''
      },
      webFonts: Array.from(document.fonts || [], f => [f.family, f.weight, f.status]),
      fixedText: measureTextScale(),
      siteSignals: {flags, variables},
      targets: selectors.map(selector => {
        const matches = [...document.querySelectorAll(selector)];
        const included = lab ? matches : matches.filter(el => el.getClientRects().length).slice(0, 1);
        return included.length ? included.map(el => measure(el, el.dataset.qaLabel || selector)) : [{name: selector, missing: true}];
      }).flat()
    };
  }

  async function captureSite() {
    const before = await capture();
    const style = document.createElement('style');
    style.textContent = '*, *::before, *::after { -webkit-text-size-adjust:100% !important; text-size-adjust:100% !important; }';
    document.head.append(style);
    try {
      const after = await capture();
      before.forced100 = after.targets;
      before.fixedTextAt100 = after.fixedText;
    } finally {
      style.remove();
    }
    return before;
  }

  function compare(chrome, app) {
    if (chrome?.version !== 1 || app?.version !== 1 || !chrome.viewport || !app.viewport ||
        !Array.isArray(chrome.targets) || !Array.isArray(app.targets)) throw Error('Paste two complete version 1 reports.');
    if (chrome.page !== app.page || chrome.mode !== app.mode) throw Error('Capture both reports from the same URL and diagnostic mode.');
    const a = chrome.viewport;
    const b = app.viewport;
    const grew = (x, y, delta = 1) => typeof x === 'number' && typeof y === 'number' && y > x + delta;
    const differs = (x, y, delta = 1) => grew(x, y, delta) || grew(y, x, delta);
    const notes = [];
    const width = differs(a.layoutWidth, b.layoutWidth) || differs(a.visualWidth, b.visualWidth);
    if (width || differs(a.scale, b.scale, .02) || a.meta !== b.meta) {
      notes.push('Viewport or zoom differs. Match effective width and scale before attributing wrapping changes to text sizing.');
    }
    if (differs(a.visualHeight, b.visualHeight, 4) || differs(a.layoutHeight, b.layoutHeight, 4)) {
      notes.push('Visible height differs. App chrome, keyboard or viewport handling can change first-screen layout.');
    }
    if (differs(a.rootFontPx, b.rootFontPx, .25)) notes.push('Root font size differs. Check default text settings or site CSS that changes relative units.');
    if (chrome.fixedText && app.fixedText && !width && !differs(a.scale, b.scale, .02)) {
      const x = chrome.fixedText;
      const y = app.fixedText;
      const ratio = y.textHeight / x.textHeight;
      if (x.textHeight > 0 && y.textHeight > 0 && ratio > 1.08 && !differs(x.boxWidth,y.boxWidth,.5)) {
        notes.push('The fixed-size control text is about ' + Math.round((ratio-1)*100) +
          '% taller in the app while the reference box is unchanged. This points to text scaling. Check the phone’s font setting and the app’s browser options.');
      }
    }
    const before = new Map(chrome.targets.map(row => [row.name, row]));
    const after = new Map(app.targets.map(row => [row.name, row]));
    const grows = name => {
      const x = before.get(name);
      const y = after.get(name);
      return x && y && (grew(x.fontPx, y.fontPx, .25) || grew(x.longestRun, y.longestRun) || grew(x.textHeight, y.textHeight));
    };
    if (chrome.mode === 'lab' && !width && !differs(a.scale, b.scale, .02)) {
      if (grows('auto') && !grows('100%')) notes.push('Growth is isolated to the auto sample. Browser text adjustment is likely involved.');
      if (grows('100%')) notes.push('The fixed 16px sample also grew. Check app or OS text scaling and font rendering. A 100% text-adjust rule alone may be insufficient.');
      if (grows('relative') && !grows('100%')) notes.push('The relative sample grew while the fixed sample stayed stable. Investigate the root size and inherited settings.');
    }
    if (JSON.stringify(chrome.webFonts) !== JSON.stringify(app.webFonts)) notes.push('Web font states differ. Check whether the same face and weight finished loading.');
    if (JSON.stringify(chrome.siteSignals) !== JSON.stringify(app.siteSignals)) {
      const signals = report => ({...report.siteSignals?.flags, ...report.siteSignals?.variables});
      const x = signals(chrome);
      const y = signals(app);
      const changed = Object.keys({...x,...y}).filter(key => x[key] !== y[key]);
      if (changed.length) notes.push('Site-specific layout rules differ: ' + changed.map(key => key+' '+(x[key] || String(x[key]))+' → '+(y[key] || String(y[key]))).join(', '));
    }
    if (app.mode === 'site' && Array.isArray(app.forced100)) {
      const adjusted = app.forced100.filter(y => {
        const x = after.get(y.name);
        return x && /100%/.test(y.adjust) && (grew(y.fontPx, x.fontPx, .25) || grew(y.textHeight, x.textHeight));
      });
      if (adjusted.length) notes.push('Forcing 100% in the app reduced ' + adjusted.map(x => x.name).join(', ') + '. Test a scoped text-size-adjust rule on the preview to see whether it restores the Chrome layout.');
      else if (!app.forced100.some(y => /100%/.test(y.adjust))) notes.push('The browser did not report the forced 100% rule as applied. Check browser support or the preview’s content security policy.');
      else notes.push('Forcing 100% in the app did not reduce the measured type. Check viewport, font loading and the phone’s text settings.');
    }
    const lines = [];
    for (const name of new Set([...before.keys(), ...after.keys()])) {
      const x = before.get(name);
      const y = after.get(name);
      if (!x || !y || x.missing || y.missing) {
        lines.push(name + ' — missing in one or both captures.');
        continue;
      }
      const changes = [];
      for (const key of ['fontPx','width','height','x','y','longestRun','textHeight','lineBands','naturalWidth','naturalHeight']) {
        if (differs(x[key], y[key], key === 'lineBands' ? 0 : key === 'fontPx' ? .25 : 1)) changes.push(key+' '+x[key]+' → '+y[key]);
      }
      for (const key of ['fontFamily','fontWeight','fontReady','adjust','lineHeight','objectFit','objectPosition']) {
        if (x[key] !== y[key]) changes.push(key+' '+x[key]+' → '+y[key]);
      }
      if (changes.length) lines.push(name + ' — ' + changes.join(', '));
    }
    const metrics = Object.entries(a).filter(([key,value]) => value !== b[key]).map(([key,value]) => key+' '+value+' → '+b[key]);
    return [
      ...notes,
      metrics.length ? 'Viewport — '+metrics.join(', ') : '',
      ...lines,
      lines.length ? 'Compare screenshots for actual crop, weight and wrapping. Web measurements can narrow the cause. Native app settings may still need a controlled change on the phone.' : 'No target differences exceeded the measurement thresholds. Compare the screenshots and capture the affected site with the same settings.'
    ].filter(Boolean).join('\n\n');
  }

  async function copy(report, status) {
    try {
      await navigator.clipboard.writeText(report.value);
      status.textContent = 'Report copied.';
    } catch {
      report.focus();
      report.select();
      status.textContent = 'Report selected. Use your phone’s Copy action.';
    }
  }
  const id = name => document.getElementById('qa-'+name);
  if (lab) {
    id('capture').onclick = async () => {
      try {
        id('report').value = JSON.stringify(await capture(), null, 2);
        id('status').textContent = 'Captured this browser.';
      } catch (error) { id('status').textContent = error.message; }
    };
    id('copy').onclick = () => copy(id('report'), id('status'));
    id('compare').onclick = () => {
      try {
        id('difference').textContent = compare(JSON.parse(id('chrome').value), JSON.parse(id('app').value));
      } catch (error) { id('difference').textContent = error.message; }
    };
    return;
  }

  const toolbar = document.createElement('div');
  toolbar.style.cssText = 'position:fixed;z-index:2147483647;right:8px;bottom:8px;max-width:calc(100% - 16px);color:#111;background:#fff;padding:6px;border:1px solid #777;font:16px system-ui';
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = 'Capture type QA';
  toolbar.append(button);
  document.body.append(toolbar);
  button.onclick = async () => {
    try {
      const data = await captureSite();
      const report = document.createElement('textarea');
      report.readOnly = true;
      report.rows = 5;
      report.setAttribute('aria-label','Type QA report');
      report.style.cssText = 'display:block;width:min(320px,calc(100vw - 44px));font-size:16px';
      report.value = JSON.stringify(data,null,2);
      const copyButton = document.createElement('button');
      copyButton.type = 'button';
      copyButton.textContent = 'Copy report';
      const status = document.createElement('span');
      status.setAttribute('role','status');
      copyButton.onclick = () => copy(report, status);
      toolbar.replaceChildren(button, report, copyButton, status);
    } catch (error) { button.textContent = 'QA capture failed · ' + error.message; }
  };
})();
