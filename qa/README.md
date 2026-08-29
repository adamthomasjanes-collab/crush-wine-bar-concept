# Crush Wine Bar — Playwright QA

This suite is the client-readiness regression harness for the independent Crush Wine Bar concept.

## Local run

Serve the parent `adamthomasjanes` repository from `http://127.0.0.1:5500/`, then from the `crush` folder:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
$env:BASE_URL="http://127.0.0.1:5500/crush/"
npm install
npx playwright install chromium
npm run qa:smoke
```

## What blocks the smoke suite

- serious/critical Axe WCAG 2.2 AA violations
- same-origin runtime/resource errors
- page-level horizontal overflow
- visibly clipped/offscreen text
- pathologically narrow prose
- interactive targets below 24px unless they qualify for the WCAG inline-text exception
- broken presentation-navigation state
- broken reservation/private-event tab behavior
- core dashboard view/search/edit failures
- proposal pricing/readiness-flow regressions

Text below 11px is recorded as a diagnostic only; WCAG does not define a universal 11px minimum font size.

Visual snapshots are intentionally separate. Establish or update them only after the smoke suite and manual visual review are green.
