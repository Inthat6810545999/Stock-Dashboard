'use client';
import {LoadingMark} from '@/components/ui/journal-loading';

import {useEffect,useState} from 'react';
import Link from 'next/link';
import {formatPrice,priceMinor,type MembershipPlan} from '@/lib/billing/plans';
import {useBillingCurrency} from '@/components/billing/currency';
import {setPricingReturn} from '@/lib/billing/return-path';
import {useRouter} from 'next/navigation';
import {Check,LockKeyhole} from 'lucide-react';
import {getSupabaseBrowserClient} from '@/lib/supabase-browser';
import {CompassMark} from '@/components/market/journal-art';


type PricingState={testMode:boolean;subscription:{status:string}|null;hasPremiumAccess:boolean;premiumRequired:boolean;plans:{monthly:{available:boolean};yearly:{available:boolean}}};

export function PricingPage({premiumRequired}:{premiumRequired:boolean}){
 const [signedIn,setSignedIn]=useState(false),[state,setState]=useState<PricingState|null>(null),[loading,setLoading]=useState(true);
 const router=useRouter();
 const currency=useBillingCurrency();
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState('');
 const [cycle,setCycle]=useState<MembershipPlan>('yearly');
 useEffect(() => {
   const controller = new AbortController();
   async function load() {
     const session = (await getSupabaseBrowserClient()?.auth.getSession())?.data.session;
     if (controller.signal.aborted || !session) return;
     setSignedIn(true);
     if (new URLSearchParams(window.location.search).get('plan') === 'monthly') setCycle('monthly');
     const response = await fetch('/api/subscription', {
       headers: {Authorization: 'Bearer ' + session.access_token},
       cache: 'no-store',
       signal: controller.signal,
     });
     if (response.ok) {
       const result = await response.json() as PricingState;
       if (!controller.signal.aborted) setState(result);
     }
   }
   void load().catch(() => {
     if (!controller.signal.aborted) setError('Unable to check membership. Reload to try again.');
   }).finally(() => {
     if (!controller.signal.aborted) setLoading(false);
   });
   return () => controller.abort();
 }, []);

 const premium=state?.premiumRequired??premiumRequired;
 const available=state?.plans[cycle].available;
 const manage=state?.hasPremiumAccess || (state?.subscription &&
   !['canceled','incomplete_expired'].includes(state.subscription.status));
 function rememberPlan(){setPricingReturn(true, cycle)}

 async function choosePlan(){
   if(!signedIn){
     rememberPlan();
     window.location.assign('/login');
     return;
   }
   if(manage){
     router.push('/settings?section=billing');
     return;
   }
   if(!available || busy)return;
   setBusy(true);
   setError('');
   try {
     const session=(await getSupabaseBrowserClient()?.auth.getSession())?.data.session;
     if(!session)throw Error('Please sign in again.');
     const response=await fetch('/api/subscription/checkout',{
       method:'POST',
       headers:{Authorization:'Bearer '+session.access_token,'Content-Type':'application/json'},
       body:JSON.stringify({plan:cycle,currency}),
     });
     const result=await response.json() as {url?:string;error?:string};
     if(!response.ok||!result.url)throw Error(result.error||'Checkout unavailable.');
     window.location.assign(result.url);
   }catch(reason){
     setError(reason instanceof Error?reason.message:'Checkout unavailable.');
     setBusy(false);
   }
 }
 const monthly=priceMinor('monthly',currency),yearly=priceMinor('yearly',currency);
 const money=(minor:number)=>formatPrice(minor,currency);
 return <main className="pricing-page"><header className="pricing-topbar"><Link href="/" className="pricing-brand"><CompassMark className="pricing-brand-mark"/><span>TOPPICKSTOCK</span></Link><nav><Link href="/data-methodology">How it works</Link><a href="#plans">Plans</a>{signedIn?<Link href="/settings">Account</Link>:<a href="/login" onClick={rememberPlan}>Log in</a>}</nav></header>
  <section className="pricing-intro"><p className="pricing-kicker">US &amp; THAI MARKETS · YOUR INVESTING JOURNAL</p><h1>Choose the plan that fits you</h1><p>{premium?'Compare free stock tracking with Premium research for US and Thai markets.':'Must Watch, ToppickAI and AI Ecosystem are currently included for all signed-in accounts.'}</p><div className="pricing-cycle" role="group" aria-label="Billing period"><button disabled={busy} aria-pressed={cycle==='yearly'} onClick={()=>setCycle('yearly')}>Yearly <span>{'Save '+money(monthly*12-yearly)}</span></button><button disabled={busy} aria-pressed={cycle==='monthly'} onClick={()=>setCycle('monthly')}>Monthly</button></div></section>
  <section className="pricing-cards" id="plans" aria-label="Membership plans">
   <article className="pricing-card"><div className="pricing-card-heading"><div><p className="pricing-card-label">START HERE</p><h2>Free</h2><p>For exploring the market journal</p></div></div><div className="pricing-amount"><strong>{currency==='usd'?'$0':'฿0'}</strong><span>/ forever</span></div><p className="pricing-summary">Use the core TOPPICKSTOCK journal without a subscription.</p>
    {signedIn?<Link className="pricing-secondary" onClick={()=>setPricingReturn(false)} href="/">Open the journal</Link>:<a className="pricing-secondary" onClick={()=>setPricingReturn(false)} href="/signup">Create a free account</a>}
    <ul><li><Check/>Market dashboard and charts</li><li><Check/>Watchlist and stock search</li><li><Check/>Company research and NVIDIA supply chain example</li><li><Check/>US and Thai stock coverage</li><li><Check/>{premium?'Must Watch top-five percentage preview':'Must Watch, ToppickAI and AI Ecosystem'}</li></ul>
   </article>
   <article className="pricing-card pricing-card--featured"><div className="pricing-recommended">TOPPICKSTOCK PREMIUM</div><div className="pricing-card-heading"><div><p className="pricing-card-label">SELECTED PLAN</p><h2>Premium</h2><p>Full stock research tools</p></div></div><div className="pricing-amount"><strong>{money(cycle==='monthly'?monthly:yearly/12)}</strong><span>/{cycle==='monthly'?'month':'month, billed yearly'}</span></div><p className="pricing-summary">{money(cycle==='yearly'?yearly:monthly)} {cycle==='yearly'?'charged once per year.':'charged each month.'}</p>
    <button className="pricing-primary" disabled={loading||busy||(signedIn&&!manage&&!available)}
      onClick={choosePlan}>
      {(loading||busy)&&<LoadingMark inline/>} {loading?'Checking membership…':busy?'Opening secure checkout…':manage?'Manage membership'
        :!signedIn?'Log in to view plans':available?'Choose membership':'Checkout unavailable'}
    </button>
    {available&&state?.testMode&&<p className="pricing-coming">Stripe Test mode · Use a test card only.</p>}
    {signedIn&&!loading&&!available&&!manage&&!error&&<p className="pricing-coming">{state?'Checkout is closed for this plan.':'Unable to check membership. Reload to try again.'}</p>}
    {error&&<p className="pricing-error" role="alert">{error}</p>}
    <ul><li><Check/>Full Must Watch market rankings</li><li><Check/>ToppickAI standard and deep analysis</li><li><Check/>Full AI Ecosystem and company links</li><li><Check/>Manage or cancel membership from Settings</li></ul><p className="pricing-benefit-note">Membership renews automatically until canceled. <Link href="/terms">Read payment and cancellation terms</Link>.</p>
   </article>
  </section>
  <p className="pricing-security"><LockKeyhole size={15}/>Secure payment details will be handled by Stripe Checkout. TOPPICKSTOCK does not store card numbers.</p>
  <footer className="pricing-footer"><Link href="/terms">Terms</Link><Link href="/privacy">Privacy</Link><Link href="/data-methodology">Data & methodology</Link><Link href="/">Back to dashboard</Link><span>{currency==='usd'?'Prices in US dollars · applicable tax and renewal terms shown before any payment.':'Prices in Thai baht · applicable tax and renewal terms shown before any payment.'}</span></footer>
 </main>
}
