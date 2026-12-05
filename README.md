# Crush Wine Bar Concept

[Open the standalone Crush concept](https://crush-wine-bar-preview.netlify.app/).

Build and test locally before sharing a Netlify branch deploy, PR Deploy Preview, or CLI draft. From the linked checkout, build with `npm run build`, then use `netlify deploy --dir dist --no-build` for a draft. Verify the deploy context in Netlify before sharing its review URL. Publish to the main site only when the user explicitly requests a release. See the [project deployment instructions](AGENTS.md#preview-first-netlify-workflow).

A self-directed wine-bar and hospitality website concept featuring responsive restaurant UX, a browser-based staff dashboard, shared menu-state behavior, and Playwright/Axe QA.

This is independent portfolio work. It is not presented as Crush Wine Bar's live production website or an official endorsement.

## What this project demonstrates

- Responsive restaurant, menu, wine, reservation, and private-event experiences
- A browser-based staff dashboard for menu, event, notice, and inquiry demonstrations
- Shared browser-state behavior that makes dashboard changes visible in the public presentation
- Hospitality-focused interaction design, including menu browsing, booking paths, and event promotion
- Accessibility-conscious HTML, CSS, JavaScript, keyboard interaction, focus treatment, and automated Axe checks
- Behavioral, responsive, same-origin resource, and visual-regression quality assurance

## Connected public and staff experience

The public restaurant routes and dashboard are intentionally connected in the browser. Demonstration records use local browser state so an edited menu, event, or notice can flow into the relevant guest-facing presentation without a backend service. Refreshing the page restores the built-in concept data.

## Technical implementation

The project is authored with HTML, CSS, and JavaScript. It uses browser/local state for the connected prototype behavior and Playwright with `@axe-core/playwright` for QA. No front-end framework or production backend is required to run the concept locally.

## Quality assurance

The verified baseline includes:

- **135/135** non-visual checks
- **21/21** visual-regression checks

The suite covers same-origin resource/runtime errors, responsive overflow, navigation, keyboard and focus behavior, interactions, dashboard flows, menu synchronization, and visual regression. These checks support review; they are not an accessibility certification.

## Project structure

```text
├── index.html                 # Restaurant presentation
├── menu/ and drinks/          # Food and wine browsing
├── dashboard/                 # Browser-based staff concept
├── proposal/                  # Concept proposal presentation
├── case-study/                # Design and implementation case study
├── presenter/                 # Presentation route
├── assets/                    # Brand, photography, menu, and concept assets
├── qa/                        # Playwright and Axe test source/snapshots
└── tools/serve-qa.js          # Local QA server
```

## Running locally

```powershell
npm ci
npm run serve:qa
```

In a second PowerShell window:

```powershell
$env:BASE_URL = "http://127.0.0.1:8767/"
npm run qa:smoke
npm run qa:visual
```

## Asset and project note

This repository is a self-directed portfolio concept. Crush brand and business materials included here are used with permission for portfolio presentation. The Case Study includes clearly contextual reference screenshots used to discuss design analysis; project-created concept assets are identified as such. See [asset notes](docs/ASSET-NOTES.md).