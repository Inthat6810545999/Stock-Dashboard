# Live billing preparation — 2026-12-07

The requested Premium tier is ฿199/month or ฿1,990/year. It includes ToppickAI (standard and deep), Must Watch, and the full AI Ecosystem. The free tier retains the dashboard, charts, watchlist and company information.

## Prepared

- Checkout requires `BILLING_CHECKOUT_ENABLED=true` and `BILLING_LIVE_CHARGING_ENABLED=true` in Production, with a Live Stripe key, both price IDs, a webhook signing secret and the Supabase server key. It is limited to `BILLING_PILOT_EMAIL` until `BILLING_PREMIUM_ACCESS_ENABLED=true` opens the Premium offer to everyone. Stripe prices are checked for active THB recurring amounts and intervals before Checkout.
- Premium APIs and the page gate use Supabase subscription status or a valid complimentary grant. A Checkout return alone does not unlock access. Without the Premium flag, the existing free access continues.
- Production Supabase `billing_customers` primary key now includes `(user_id, stripe_livemode)`, preserving separate Test and Live customer mappings. Migration was applied and its key verified on 2026-12-07.
- Checkout, Billing Portal, subscription status and webhook routes remain server side and verify the existing session/signature as appropriate.

## Production pilot verified on 2026-12-07

- Stripe Live account `acct_1RaM5ECBkypHyv2u` has charges and payouts enabled. The active monthly and annual THB recurring prices are ฿199 and ฿1,990. The Live webhook is enabled for subscription and invoice events at `https://www.toppickstock.com/api/subscription/webhook`.
- Production has `BILLING_CHECKOUT_ENABLED=true`, `BILLING_LIVE_CHARGING_ENABLED=true`, and `BILLING_PILOT_EMAIL=first260549@gmail.com`. `BILLING_PREMIUM_ACCESS_ENABLED` remains off, so public checkout is unavailable and all signed-in users retain free access to these screens.
- From the signed-in owner account, the Production site created a `cs_live` hosted Checkout session showing THB 199.00 per month. No payment was submitted. This verifies the monthly Live price and session creation, but not webhook delivery, entitlement sync, Portal or cancellation. The annual Live Checkout has not been opened in the browser.
- The operator stated they are not VAT registered. No VAT should be described as charged or included on this basis; confirm the actual Stripe Checkout tax presentation and seller obligations before public sales.

## Still required before public collection

1. Verify a controlled real Live payment and signed webhook delivery, then verify the subscription row, Premium entitlement, Billing Portal, renewal/cancellation and paid-through expiry. The Live webhook signing secret cannot be read back from Vercel CLI; a successful Checkout redirect alone does not verify it. Historical Test mode checks do not prove Live mode.
2. The operator stated on 2026-12-07 that commercial use rights for market data are fully secured. This is an operator attestation; the contracts and field-by-field scopes were not provided for review. Archive the grants and match them to each displayed provider and exchange before representing them as independently verified.
3. Confirm seller identity, tax presentation, refund/cancellation and renewal disclosures, payment methods and applicable regulatory classification with the actual live offering.
4. Re-run a separate Test checkout/webhook/portal lifecycle using the new code. Complete the owner-only Live pilot without changing free access for others.
5. Once the pilot and commercial checks are complete, enable `BILLING_PREMIUM_ACCESS_ENABLED=true` in Production and redeploy. Verify a nonmember cannot read Premium APIs, a member can, and cancellation/expiry removes access at the paid-through time.

No real payment was submitted by the agent. The owner-only Live pilot can accept a real recurring payment if the owner completes Checkout; public Premium enforcement remains off.
