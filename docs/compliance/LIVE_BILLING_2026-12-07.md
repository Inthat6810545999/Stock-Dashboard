# Live billing preparation — 2026-12-07

The requested Premium tier is ฿199/month or ฿1,990/year. It includes ToppickAI (standard and deep), Must Watch, and the full AI Ecosystem. The free tier retains the dashboard, charts, watchlist and company information.

## Prepared

- Checkout requires `BILLING_CHECKOUT_ENABLED=true` and `BILLING_LIVE_CHARGING_ENABLED=true` in Production, with a Live Stripe key, both price IDs, a webhook signing secret and the Supabase server key. It is limited to `BILLING_PILOT_EMAIL` until `BILLING_PREMIUM_ACCESS_ENABLED=true` opens the Premium offer to everyone. Stripe prices are checked for active THB recurring amounts and intervals before Checkout.
- Premium APIs and the page gate use Supabase subscription status or a valid complimentary grant. A Checkout return alone does not unlock access. Without the Premium flag, the existing free access continues.
- Production Supabase `billing_customers` primary key now includes `(user_id, stripe_livemode)`, preserving separate Test and Live customer mappings. Migration was applied and its key verified on 2026-12-07.
- Checkout, Billing Portal, subscription status and webhook routes remain server side and verify the existing session/signature as appropriate.

## Still required before enabling collection

1. Reconnect Stripe in Codex or inspect the Live account directly. The connector returned `UNAUTHORIZED` on 2026-12-07. Vercel CLI returns `[SECRET]` placeholders for sensitive Production variables. Current Live price values, account capability, webhook destination and signing secret could not be independently rechecked. Historical Test mode checks do not prove Live mode.
2. The operator stated on 2026-12-07 that commercial use rights for market data are fully secured. This is an operator attestation; the contracts and field-by-field scopes were not provided for review. Archive the grants and match them to each displayed provider and exchange before representing them as independently verified.
3. Confirm seller identity, tax presentation, refund/cancellation and renewal disclosures, payment methods and applicable regulatory classification with the actual live offering.
4. Re-run a separate Test checkout/webhook/portal lifecycle using the new code. Use `BILLING_PILOT_EMAIL` for a controlled Live Checkout without changing free access for others. Verify signed Live webhook delivery with a controlled real transaction before public launch. Do not infer payment from a browser success redirect.
5. Once the pilot and commercial checks are complete, enable `BILLING_PREMIUM_ACCESS_ENABLED=true` in Production and redeploy. Verify a nonmember cannot read Premium APIs, a member can, and cancellation/expiry removes access at the paid-through time.

No Production billing flags were enabled and no real payment was initiated in this preparation.
