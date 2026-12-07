# Access gate responsive audit — 2026-12-07

Scope: signed-out Must Watch and ToppickAI access cards, including the shared membership-check presentation. The AI Ecosystem uses the same shared card. Login and entitlement behavior was not changed.

## Verification

- `npm run lint` and `npx next build` passed.
- The production build served locally with `next start`. The sign-in action opened `/login`.
- In the in-app browser, both cards were measured at desktop 1280×720, 1366×768, 1440×900, 1536×864, 1920×1080, 2560×1440; tablet 768×1024, 1024×768, 820×1180, 1180×820, 834×1194, 1194×834, 1024×1366, 1366×1024, 1180×690; phone 360×800, 800×360, 375×667, 667×375, 390×844, 844×390, 430×932, 932×430.
- No document-level horizontal overflow was found at those sizes. Screenshots were inspected at 1280×720 and 360×800, including Thai text. The access button remained inside the card at every size; on short landscape screens it is reached by normal vertical scrolling.
- The browser console had no error entries during these checks.

This was viewport simulation in the in-app browser, not physical-device, Safari, Android, or Windows testing. The loading and paid-upgrade states were reviewed in code and build output; the signed-out state was visually exercised. The signed-in research features were not changed by this UI edit.
