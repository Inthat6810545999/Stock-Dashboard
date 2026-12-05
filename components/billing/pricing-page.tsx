'use client';

import {useEffect,useState} from 'react';
import Link from 'next/link';
import {Check} from 'lucide-react';
import {getSupabaseBrowserClient} from '@/lib/supabase-browser';
import {CompassMark} from '@/components/market/journal-art';

type PricingState={hasPaidAccess:boolean;complimentaryAccess:boolean};

export function PricingPage(){
 const [signedIn,setSignedIn]=useState(false);
 const [paid,setPaid]=useState(false);
 const [loading,setLoading]=useState(true);
 useEffect(()=>{let active=true;void(async()=>{try{const client=getSupabaseBrowserClient();const {data}=await client?.auth.getSession()??{data:{session:null}};if(!active)return;setSignedIn(Boolean(data.session));if(!data.session)return;const response=await fetch('/api/subscription',{headers:{Authorization:`Bearer ${data.session.access_token}`},cache:'no-store'});if(response.ok){const result=await response.json() as PricingState;if(active)setPaid(result.hasPaidAccess)}}catch{}finally{if(active)setLoading(false)}})();return()=>{active=false}},[]);
 return <main className="pricing-page"><header className="pricing-topbar"><Link href="/" className="pricing-brand"><CompassMark className="pricing-brand-mark"/><span>TOPPICKSTOCK</span></Link><nav><Link href="/data-methodology">How it works</Link><a href="#plans">Access</a>{signedIn?<Link href="/settings">Account</Link>:<Link href="/login">Log in</Link>}</nav></header>
  <section className="pricing-intro"><p className="pricing-kicker">US &amp; THAI MARKETS · YOUR INVESTING JOURNAL</p><h1>Research access for every account</h1><p>Sign in to use Must Watch and ToppickAI. A Premium membership is no longer required for either feature.</p></section>
  <section className="pricing-cards" id="plans" aria-label="Account access">
   <article className="pricing-card"><div className="pricing-card-heading"><div><p className="pricing-card-label">AVAILABLE NOW</p><h2>Free account</h2><p>Full research access after sign in</p></div></div><div className="pricing-amount"><strong>฿0</strong><span>/ no subscription</span></div><p className="pricing-summary">Use the market journal with your account.</p><ul><li><Check/>Market dashboard, charts and watchlist</li><li><Check/>Must Watch market rankings and growth screens</li><li><Check/>ToppickAI standard and deep analysis</li><li><Check/>Company research and supply-chain map</li></ul><Link className="pricing-secondary" href={signedIn?'/':'/signup'}>{signedIn?'Open the journal':'Create a free account'}</Link></article>
   <article className="pricing-card pricing-card--featured"><div className="pricing-recommended">EXISTING MEMBERSHIPS</div><div className="pricing-card-heading"><div><p className="pricing-card-label">BILLING</p><h2>Premium</h2><p>New memberships are paused</p></div></div><p className="pricing-summary">Must Watch and ToppickAI are available to every signed-in user. Existing paid memberships are not canceled automatically.</p><ul><li><Check/>Review your current billing status</li><li><Check/>Manage or cancel an existing subscription in Settings</li></ul><Link className="pricing-primary" href={signedIn?'/settings?section=billing':'/login'}>{loading?'Checking account…':paid?'Manage membership':signedIn?'View billing status':'Log in to view billing'}</Link><p className="pricing-coming">If you have an active paid subscription, check its renewal and cancellation details in your account.</p></article>
  </section>
  <footer className="pricing-footer"><Link href="/terms">Terms</Link><Link href="/privacy">Privacy</Link><Link href="/data-methodology">Data &amp; methodology</Link><Link href="/">Back to dashboard</Link></footer>
 </main>;
}
