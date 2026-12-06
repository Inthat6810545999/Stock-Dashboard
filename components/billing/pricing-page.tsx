'use client';

import {useEffect,useState} from 'react';
import Link from 'next/link';
import {Check} from 'lucide-react';
import {getSupabaseBrowserClient} from '@/lib/supabase-browser';
import {CompassMark} from '@/components/market/journal-art';

type PricingState={hasPremiumAccess:boolean;premiumRequired:boolean;plans:{monthly:{available:boolean};yearly:{available:boolean}}};

export function PricingPage(){
 const [signedIn,setSignedIn]=useState(false),[state,setState]=useState<PricingState|null>(null),[loading,setLoading]=useState(true);
 useEffect(()=>{let active=true;void(async()=>{try{const client=getSupabaseBrowserClient();const {data}=await client?.auth.getSession()??{data:{session:null}};if(!active)return;setSignedIn(Boolean(data.session));if(!data.session)return;const response=await fetch('/api/subscription',{headers:{Authorization:`Bearer ${data.session.access_token}`},cache:'no-store'});if(response.ok){const result=await response.json() as PricingState;if(active)setState(result)}}catch{}finally{if(active)setLoading(false)}})();return()=>{active=false}},[]);
 const premium=state?.premiumRequired??false,available=Boolean(state?.plans.monthly.available&&state?.plans.yearly.available);
 return <main className="pricing-page"><header className="pricing-topbar"><Link href="/" className="pricing-brand"><CompassMark className="pricing-brand-mark"/><span>TOPPICKSTOCK</span></Link><nav><Link href="/data-methodology">How it works</Link><a href="#plans">Access</a>{signedIn?<Link href="/settings">Account</Link>:<Link href="/login">Log in</Link>}</nav></header>
  <section className="pricing-intro"><p className="pricing-kicker">US &amp; THAI MARKETS · YOUR INVESTING JOURNAL</p><h1>{premium?'Research more with Premium':'Research access for every account'}</h1><p>{premium?'Premium includes ToppickAI, Must Watch and the full AI Ecosystem.':'Sign in to use Must Watch, ToppickAI and the AI Ecosystem while memberships are paused.'}</p></section>
  <section className="pricing-cards" id="plans" aria-label="Account access">
   <article className="pricing-card"><div className="pricing-card-heading"><div><p className="pricing-card-label">AVAILABLE NOW</p><h2>Free account</h2><p>Market journal after sign in</p></div></div><div className="pricing-amount"><strong>฿0</strong><span>/ no subscription</span></div><p className="pricing-summary">Follow markets with your account.</p><ul><li><Check/>Market dashboard and charts</li><li><Check/>Watchlist and company information</li>{!premium&&<><li><Check/>Must Watch and ToppickAI</li><li><Check/>AI Ecosystem</li></>}</ul><Link className="pricing-secondary" href={signedIn?'/':'/signup'}>{signedIn?'Open the journal':'Create a free account'}</Link></article>
   <article className="pricing-card pricing-card--featured"><div className="pricing-recommended">PREMIUM MEMBERSHIP</div><div className="pricing-card-heading"><div><p className="pricing-card-label">MONTHLY OR ANNUAL</p><h2>Premium</h2><p>{available?'Recurring membership':'New checkout is not available yet'}</p></div></div><div className="pricing-amount"><strong>฿199</strong><span>/ month · or ฿1,990 / year</span></div><p className="pricing-summary">Full research access while your membership is active.</p><ul><li><Check/>ToppickAI standard and deep analysis</li><li><Check/>Must Watch market rankings and growth screens</li><li><Check/>Full AI Ecosystem and company links</li><li><Check/>Manage or cancel renewal in Settings</li></ul><Link className="pricing-primary" href={signedIn?'/settings?section=billing':'/login'}>{loading?'Checking account…':state?.hasPremiumAccess?'Manage membership':available?'Choose a plan':signedIn?'View membership status':'Log in to view plans'}</Link><p className="pricing-coming">{available?'Recurring payments in THB. Review the terms and renewal date before checkout.':'Existing memberships remain manageable in Settings.'}</p></article>
  </section>
  <footer className="pricing-footer"><Link href="/terms">Terms</Link><Link href="/privacy">Privacy</Link><Link href="/data-methodology">Data &amp; methodology</Link><Link href="/">Back to dashboard</Link></footer>
 </main>;
}
