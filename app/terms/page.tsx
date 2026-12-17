import { publicMetadata } from '@/lib/public-seo';
import {LegalPage} from '@/components/legal/legal-page';
export const dynamic='force-dynamic';
export const metadata = publicMetadata(
  "/terms",
  "Terms of Service | TOPPICKSTOCK",
  "Read the terms for using TOPPICKSTOCK stock research, market data, and account features.",
);

export default function TermsPage(){
const premium=process.env.BILLING_PREMIUM_ACCESS_ENABLED==='true';
return <LegalPage title="Terms of service">
<section><h2>The service</h2><p>TOPPICKSTOCK provides stock charts, factual price rankings, valuation and earnings data, publisher news links, company relationships and personal watchlists. Screens apply published mathematical filters to available provider data. A rank is not a prediction of future returns or a recommendation tailored to your circumstances.</p><p>Market data and analyst targets are for research only; they do not guarantee profit or suitability for any user. This notice does not itself grant the service an investment license.</p></section>
<section><h2>Data limitations</h2><p>Quotes may be delayed, missing or revised. Stream connectivity and a 15-second refresh are not guarantees of exchange real-time data. Check the source timestamp, trading session, scan coverage and methodology. After-market confirmation uses provider-reported regular-session data, which may differ from exchange-certified closing records. Historical performance does not guarantee future results.</p></section>
<section><h2>Your account</h2><p>Keep your sign-in links and browser secure. Use an email address or Google identity that you control. Avoid Remember me on a shared device. Do not bypass access controls, impersonate others or attempt to access another person’s watchlist. You can export your data and request deletion using Account & privacy.</p></section>
<section><h2>Third-party rights</h2><p>Source links and attribution identify providers; they do not grant redistribution rights. Third-party data, news excerpts and logos remain subject to their owners’ terms and rights. A software library license does not license the market data it retrieves. Commercial display and redistribution require appropriate written permissions, including any applicable exchange requirements.</p></section>
<section><h2>Payments and cancellation</h2><p>{premium?'Premium membership includes ToppickAI, Must Watch and the full AI Ecosystem. New subscriptions cost ฿199 per month or ฿1,990 per year in Thailand and US$5.99 per month or US$59.99 per year elsewhere. Access lasts while the paid subscription is active; cancellation stops future renewals and access remains until the paid period ends.':'Must Watch, ToppickAI and the AI Ecosystem are available to every signed-in account while new membership checkout is paused.'} Existing paid subscriptions are not canceled automatically and may continue renewing under their original billing terms until canceled. Review renewal and cancellation details in Settings and use Manage billing to make changes. Signing in does not create a paid membership or renewal.</p></section>
<section><h2>Responsibility and complaints</h2><p>Users remain responsible for investment decisions and should independently verify material information. Nothing here excludes mandatory consumer rights or liability that cannot lawfully be excluded. Report errors, privacy requests or complaints through the operator contact. Applicable jurisdiction and operator details must be settled before commercial launch.</p></section>
</LegalPage>}
