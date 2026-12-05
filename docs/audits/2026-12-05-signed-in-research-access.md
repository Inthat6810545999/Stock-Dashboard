# Signed-in research access — 2026-12-05

Must Watch now requires a valid Supabase user session but no paid membership. ToppickAI already used the same signed-in check. New membership checkout is paused because these research features are included with every account. Existing subscriptions are not canceled by this change.

## Verification

- `npm test`: 54 passed.
- `npx next build`: passed.
- Guest browser: Must Watch shows a sign-in link; ToppickAI form remains visible and its API rejects unauthenticated requests.
- Pricing page: all 23 required viewport sizes from `docs/UI_REQUIREMENTS.md` had no page-width overflow in the in-app browser. The guest Must Watch sign-in state had no page-width overflow at 360×800, 768×1024, and 1280×720.

The browser checks used viewport simulation in one browser engine. A signed-in end-to-end session, physical devices, Safari, Android, and Windows were not tested.
