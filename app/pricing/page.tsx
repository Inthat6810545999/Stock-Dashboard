import { publicMetadata } from '@/lib/public-seo';
import {PricingPage} from '@/components/billing/pricing-page';
import './pricing.css';

export const metadata = publicMetadata(
  "/pricing",
  "Plans & Pricing | TOPPICKSTOCK",
  "Compare TOPPICKSTOCK Free and Premium plans and see which stock research and watchlist features each plan includes.",
);

export default function Page(){return <PricingPage premiumRequired={process.env.BILLING_PREMIUM_ACCESS_ENABLED === 'true'}/>}
