# Crush Wine Bar project instructions

## Preview-first Netlify workflow

1. Build and test locally before deploying. For review, use a Netlify branch deploy, a PR Deploy Preview, or a CLI draft. For a CLI draft, use `netlify deploy --dir dist --no-build` after building. Omit `--prod` and keep review-only commits off any branch that auto-publishes to production.
2. Verify the project and deploy context in Netlify before sharing the exact review URL. The project name and URL suffix do not establish the context. A standalone concept project's primary Netlify URL can still serve its production deployment. On credit-based plans, successful production deploys use 15 credits and preview deployments have no deploy charge. Preview traffic and bandwidth still count. [Netlify credit usage](https://docs.netlify.com/manage/accounts-and-billing/billing/billing-for-credit-based-plans/how-credits-work/)
3. Batch approved changes into one production publish. Use `--prod`, merge into a production branch, or otherwise update the live URL only when the user explicitly requests that release. Preserve links already shared when switching workflows.
4. Keep review pages lightweight. Compress oversized posters and images. Load full audio and video only after someone presses Play.
5. After every deploy, report the project, the verified Netlify deploy context, the exact URL to review, and whether the main site changed.

## Codex recommendations

Before recommending next steps, tell the user which Codex model and reasoning level to use.
