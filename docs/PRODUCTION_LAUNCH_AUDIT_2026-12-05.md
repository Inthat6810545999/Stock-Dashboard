# TOPPICKSTOCK production launch audit — 2026-12-05

Scope: Vercel Hobby project `stock-dashboard`, public domain `toppickstock.com`, production Supabase project `ziqkxevoaqqoyzeoipsl`. This is a dated snapshot, not an assertion that unchecked controls are enabled. No production settings were changed by this audit.

Status: **Done** = verified current state; **Partial** = some controls exist; **Open** = missing or unverified; **N/A** = plan-specific or not used.

## Operational excellence

| Checklist item | Status | Evidence / next action |
| --- | --- | --- |
| Incident response, escalation, communication, rollback | Partial | `docs/compliance/OPERATIONS.md` has a privacy incident procedure, but no named technical on-call backup or tested deployment rollback. Use the runbook below and assign a backup before launch. |
| Stage, promote, rollback | Partial | GitHub `main` deploys to Production and old deployments remain rollback candidates. Rehearse rollback using a Preview deployment without touching live traffic. |
| Monorepo build cache | N/A | Single Next.js app; no Turborepo. `vercel.json` skips builds when commits touch only the known market snapshot files. |
| Zero-downtime DNS migration | Done | Vercel reports `toppickstock.com` and `www` verified; authoritative nameservers are `ns1.vercel-dns.com` and `ns2.vercel-dns.com`; apex redirects to `www`. |

## Security

| Checklist item | Status | Evidence / next action |
| --- | --- | --- |
| CSP and security headers | Partial | Live HTML has `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, HSTS, and a CSP limited to `frame-ancestors`, `object-src`, and `base-uri`. Inventory scripts, images, fonts, Supabase, and external APIs before enforcing a full CSP; use report-only first. |
| Deployment Protection | Partial | Vercel SSO protection is enabled for generated deployment URLs except custom domains. Public production custom domains are intentionally accessible. Verify Preview access with a non-member account. |
| WAF, IP blocking, managed rules | Partial | Vercel CLI reports default mitigations active, no custom firewall config, Bot Protection off, OWASP off. Create a log-only rule for costly API paths, observe traffic, then consider a rate-limit rule. Do not broadly block known search crawlers without a business decision. |
| Log Drains | N/A on Hobby | Vercel Drains require Pro or Enterprise. Decide whether the retention available on Hobby is sufficient, or upgrade/add external logging when retention becomes a requirement. |
| SSL certificates | Done | Live HTTPS returned 200, HSTS is present, and the certificate for `*.toppickstock.com` was valid through 2027-01-09 at audit time. Monitor renewal. |
| Preview Deployment Suffix | Open/optional | No custom Preview suffix verified. Avoid adding a domain unless Preview branding is needed. |
| Lockfile | Done | `package-lock.json` is committed; CI uses `npm ci`. |
| Rate limiting | Open | ToppickAI has a three-second `Map` cooldown per user in one Function instance. This is not a distributed limit and does not bound total Gemini/Serper spend across instances. Add an edge WAF rule for coarse abuse and a shared per-account quota before broad launch. |
| Access roles | Done for current team | Vercel team has one confirmed Owner. Review roles before inviting anyone. |
| SAML SSO, SCIM, Audit Logs, Enterprise cookie policy | N/A on Hobby | Plan-gated items. Reassess if the plan changes. |
| Unwanted-bot rule | Open/optional | No bot rule configured. Start with traffic observation; avoid blocking legitimate indexing or API clients. |

## Reliability

| Checklist item | Status | Evidence / next action |
| --- | --- | --- |
| Observability Plus | N/A on Hobby | Pro/Enterprise feature. Basic Vercel deployment and runtime logs remain available subject to their plan retention. |
| Function failover and Secure Compute passive region | N/A on Hobby | Enterprise-only options; Secure Compute is not known to be enabled. |
| Static and Function cache headers | Partial | Vercel serves the static home page from CDN (`x-vercel-cache: HIT`). Some API responses explicitly use private or public cache headers; the authenticated Must Watch route uses `private, no-store`. Audit all API responses before sharing any cache. |
| Cache headers versus ISR | Partial | Market snapshots use server-side `fetch` revalidation (60 seconds for Must Watch and 3600 seconds for earnings), not ISR for the whole page. Document data freshness and upstream GitHub caching. |
| Distributed tracing | Open | No tracing instrumentation found. Add only after selecting a collector and privacy/retention policy. |
| Enterprise load test | N/A on Hobby | Avoid uncoordinated production load tests. A small Preview smoke test is reasonable. |

## Performance

| Checklist item | Status | Evidence / next action |
| --- | --- | --- |
| Speed Insights | Open | Vercel project has a Speed Insights ID but no data; no `@vercel/speed-insights` integration found. Add with a privacy review and the site's consent behavior. |
| TTFB | Partial | One live cached home-page sample measured about 0.23 seconds TTFB. Measure uncached pages and signed-in API p50/p95 before setting a target. |
| Image Optimization | Partial | `next/image` is used, but stock logos use `unoptimized`; a 2.2 MB header PNG and 1.1 MB pet GLB are in `public`. Compress and measure before changing delivery. |
| Script Optimization | Open to review | No `next/script` usage found. Inventory third-party scripts and check their loading impact in a browser trace. |
| Font Optimization | Done | Inter/Kanit WOFF2 files are self-hosted under `public/fonts`; no Google Fonts request found in code. |
| Function and database region | Open/high priority | Vercel Function region is `iad1` (US East); connected production Supabase is `ap-south-1` (Mumbai). Benchmark signed-in routes and evaluate Vercel `bom1` before switching; static CDN delivery is separate. |
| Third-party proxy | N/A/unknown | No fronting third-party proxy found in the Vercel/domain check. Reassess if one is introduced. |

## Cost optimization

| Checklist item | Status | Evidence / next action |
| --- | --- | --- |
| Fluid compute | Unverified | Project API did not expose an enabled flag. Inspect Functions settings before claiming it is on. |
| Usage review | Partial | Data-only commits now have an ignored build step; use Vercel Usage to track build minutes, Function invocations, bandwidth, and Image Optimization. Skipped deployments may still appear in history. |
| Spend Management | N/A on Hobby | Vercel documents Spend Management for Pro. Monitor Hobby usage limits and provider-specific quotas separately. |
| Function duration and memory | Open | No explicit per-route limits found; review actual p95 duration, timeouts, and configured defaults before changing. |
| ISR/revalidation | Partial | Snapshot fetch revalidation is 60/3600 seconds. Validate update lag and source availability after the next data-only commit. |
| Image pricing migration | N/A to verify | Project was created in October 2026, after the checklist cutoff of 2025-02-18. |
| Large media to Blob | Optional | The largest checked media are a 2.2 MB PNG and 1.1 MB GLB, not large video/GIF files. Optimize first; Blob is not automatically cheaper. |

## Launch blockers and next steps

1. Add shared quota/rate limiting for ToppickAI, plus a coarse WAF rule after observing live traffic. The current process-local timer is insufficient across Function instances.
2. Benchmark authenticated API latency from the current `iad1` region and a `bom1` Preview deployment, then select the region that balances Supabase, Yahoo, Gemini, and Serper latency.
3. Expand CSP in report-only mode and verify login, Supabase, analytics consent, stock logos, and external data flows before enforcement.
4. Verify production login, two-account data isolation, account export/deletion with disposable accounts, AI search, Must Watch snapshot freshness, and error recovery. A READY deployment and passing CI do not establish these flows.
5. Close the existing commercial data licensing and legal review items in `docs/COMMERCIAL_READINESS.md` before paid launch. Billing checkout is disabled; do not describe paid launch as ready.
6. Assign an on-call backup, run a Preview rollback rehearsal, and record the evidence in this document.

## Incident response runbook (draft for owner review)

- **Primary:** project Owner (Inthat Niramarn), using the monitored contact in `docs/compliance/OPERATIONS.md`. **Backup:** not assigned; assign a person and private contact channel before broad launch.
- **Detection:** Vercel deployment/runtime errors and usage, Supabase health, external provider status, user reports. Record the first observed time, affected routes, customer impact, and current deployment SHA in a restricted incident log.
- **Triage:** For login or user-data exposure, treat as highest severity; pause the affected path, preserve logs, revoke exposed credentials, and follow the privacy incident procedure in `docs/compliance/OPERATIONS.md`. For degraded quotes/AI, show truthful provider-unavailable status and protect upstream quotas.
- **Communication:** Use the monitored operator inbox for incoming reports. Assign an owner to post a short public status update if users are affected. Do not paste secrets or personal data in GitHub issues or public status posts. Check Vercel and Supabase status pages before attributing cause.
- **Rollback:** Identify the last known-good Production deployment in Vercel, compare its commit and environment variables, then use Vercel's Instant Rollback or promote a known-good deployment. Confirm `www.toppickstock.com`, login, and key APIs after rollback. Database migrations and external credential changes may not roll back with the deployment; assess them separately.
- **Recovery:** Apply the fix in Preview, run CI and targeted smoke checks, deploy, verify production flows, and record the timeline, impact, root cause, and prevention action. Owner decides whether customer or regulator notices are needed with qualified advice.

Evidence collected with Vercel project/domain/team/drain APIs, Vercel CLI firewall status, Supabase project listing, live HTTP/TLS checks, and local repository inspection on 2026-12-05. Vercel firewall configuration API denied access; CLI showed status only, not full rules. A single TTFB sample is not a performance benchmark.
