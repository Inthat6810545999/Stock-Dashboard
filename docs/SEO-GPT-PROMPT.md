# TOPPICKSTOCK SEO implementation prompt

Copy the text below into a coding assistant with access to the repository. The [SEO audit and rollout plan](TOPPICKSTOCK-SEO.md) is on the same branch.

```text
Work in Inthat6810545999/Stock-Dashboard on Henry-testing-bullshit. Read AGENTS.md, docs/TOPPICKSTOCK-SEO.md, docs/UI_REQUIREMENTS.md and the relevant installed Next.js guides before editing. Check the current branch, local changes, routes, language runtime and access rules. Preserve other contributors’ work. Treat the audit as a dated snapshot and verify assumptions against the current code.

Implement the first SEO milestone locally. The goal is to help Thai and English readers find a sourced answer about NVIDIA and continue into TOPPICKSTOCK.

1. Give indexable public pages distinct titles, descriptions and canonical URLs on https://www.toppickstock.com. Add robots.txt and sitemap.xml using Next.js metadata routes. Include only public canonical pages that actually exist. Keep account, settings, auth callbacks and personal data out of the sitemap.
2. Build /th/supply-chain/nvda and /en/supply-chain/nvda as public, server-rendered pages. Include a concise original answer, a small accessible diagram with a text equivalent, a dated primary source, a methodology link and a working next step to the dashboard or sign-up. Verify the claim using the NVIDIA source linked in the audit. Never fabricate a reviewer or financial data.
3. Link to the pilot from the homepage with descriptive HTML links. Provide reciprocal language links, self-canonical URLs, correct document language and reciprocal hreflang including self. A saved language preference must respect the explicit URL. Preserve the current dashboard, visual design and mobile navigation.
4. Use an explicit public subset of the content. Preserve existing authentication, billing and plan rules. Keep restricted identities out of guest HTML, serialized data, scripts, metadata, diagrams and API responses. Check that crawlers and signed-out readers get the same public answer. Leave the local plan toggle in development. Defer Apple, the industry hub, Must Watch and bulk stock pages to later milestones.
5. Add regression tests and run the relevant project checks, npx next build and the responsive checks required by the repo. Verify signed-out pages with JavaScript disabled, status codes, canonical and alternate links, sitemap contents, unknown ticker 404s and access boundaries. Document any verification you could not perform.

Make the changes and test them. Report the files changed, local preview URLs, test results, remaining issues and Search Console steps for the site owner after release. Leave the work local for review. Do not push, deploy or change external accounts without separate authorization.
```
