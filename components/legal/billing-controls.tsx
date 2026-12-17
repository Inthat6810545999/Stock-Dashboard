'use client';

import {JournalLoading} from '@/components/ui/journal-loading';
import {useCallback,useEffect,useState} from 'react';
import Link from 'next/link';
import {getSupabaseBrowserClient} from '@/lib/supabase-browser';
import {formatPrice,priceMinor,type MembershipPlan} from '@/lib/billing/plans';
import {useBillingCurrency} from '@/components/billing/currency';

type Subscription={plan_key:'monthly'|'yearly';status:string;current_period_start:string|null;current_period_end:string|null;cancel_at_period_end:boolean;canceled_at:string|null;trial_end:string|null;billing_attention_required:boolean;updated_at:string};
type BillingState={subscription:Subscription|null;hasPaidAccess:boolean;hasPremiumAccess:boolean;complimentaryAccess:boolean;complimentaryUntil:string|null;plans:{monthly:{available:boolean};yearly:{available:boolean}};portalAvailable:boolean;testMode:boolean;premiumRequired:boolean};
type BillingControlsProps={checkoutResult?:'return'|'canceled'|null};

function dateLabel(value:string|null){
 if(!value)return null;
 const date=new Date(value);
 if(!Number.isFinite(date.getTime()))return null;
 return new Intl.DateTimeFormat('en-GB',{dateStyle:'medium',timeZone:'Asia/Bangkok'}).format(date);
}
function statusLabel(status:string){
 const labels:Record<string,string>={active:'Active',trialing:'Trial',past_due:'Payment needs attention',unpaid:'Unpaid',canceled:'Canceled',incomplete:'Awaiting payment',incomplete_expired:'Checkout expired',paused:'Paused'};
 return labels[status]??'Status unavailable';
}


export function BillingControls({checkoutResult=null}:BillingControlsProps){
 const currency=useBillingCurrency();
 const priceLabel=(plan:MembershipPlan)=>`${formatPrice(priceMinor(plan,currency),currency)} / ${plan==='monthly'?'month':'year'}`;
 const [state,setState]=useState<BillingState|null>(null),[loading,setLoading]=useState(true),[busy,setBusy]=useState(''),[error,setError]=useState(''),[notice,setNotice]=useState('');
 const load=useCallback(async()=>{
  setError('');
  try{
   const client=getSupabaseBrowserClient();
   const {data}=await client?.auth.getSession()??{data:{session:null}};
   if(!data.session){setState(null);setLoading(false);return false}
   const response=await fetch('/api/subscription',{headers:{Authorization:`Bearer ${data.session.access_token}`},cache:'no-store'});
   const result=await response.json() as BillingState&{error?:string};
   if(!response.ok)throw Error(result.error||'Membership status could not be loaded.');
   setState(result);return result.hasPaidAccess;
  }catch(e){setError(e instanceof Error?e.message:'Membership status could not be loaded.');return false}
  finally{setLoading(false)}
 },[]);
 useEffect(()=>{
  let active=true;let timer:ReturnType<typeof setTimeout>|undefined;let attempts=0;
  if(checkoutResult==='canceled'){
   queueMicrotask(()=>{if(!active)return;setNotice('Checkout was canceled. No payment was made.');void load()});
  }else if(checkoutResult==='return'){
   queueMicrotask(()=>{if(active)setNotice('Checkout returned. Confirming your membership from Stripe…')});
   const refresh=async()=>{
    const paid=await load();if(!active)return;attempts+=1;
    if(paid)setNotice('Your membership is active.');
    else if(attempts>=6)setNotice('A paid membership has not been confirmed yet. Check your payment status or refresh shortly.');
    else timer=setTimeout(()=>void refresh(),3000);
   };
   queueMicrotask(()=>{if(active)void refresh()});
  }else queueMicrotask(()=>{if(active)void load()});
  return()=>{active=false;if(timer)clearTimeout(timer)};
 },[checkoutResult,load]);

 async function launch(path:'/api/subscription/checkout'|'/api/subscription/portal',body?:unknown){
  setBusy(path);setError('');setNotice('');
  try{
   const client=getSupabaseBrowserClient();
   const {data}=await client?.auth.getSession()??{data:{session:null}};
   if(!data.session)throw Error('Sign in again to continue.');
   const response=await fetch(path,{method:'POST',headers:{Authorization:`Bearer ${data.session.access_token}`,'Content-Type':'application/json'},body:JSON.stringify(body??{})});
   const result=await response.json() as {url?:string;error?:string};
   if(!response.ok||!result.url)throw Error(result.error||'The secure billing page is unavailable.');
   window.location.assign(result.url);
  }catch(e){setError(e instanceof Error?e.message:'The secure billing page is unavailable.');setBusy('')}
 }

 if(loading)return <JournalLoading>Loading membership status…</JournalLoading>;
 if(!state)return <>{checkoutResult&&notice&&<p role="status">{notice}</p>}<p>View your plan, renewal and cancellation details here. Signing in is required to load private billing information.</p><p><Link href="/login">Sign in</Link></p>{error&&<p role="alert" className="billing-error">{error}</p>}</>;
 const sub=state.subscription;
 const periodEnd=dateLabel(sub?.current_period_end??null);
 const canStartPlan=Boolean(sub&&['canceled','incomplete_expired'].includes(sub.status));
 return <section className="billing-controls" aria-live="polite">
  {state.complimentaryAccess&&<div className="settings-block"><h3>Complimentary membership status</h3><p>This status is recorded through {dateLabel(state.complimentaryUntil)??'the stated end date'} (Bangkok time). Premium access ends after that date unless you have an active paid membership. No card or automatic renewal is linked to this status.</p></div>}
  {sub?<div className="settings-block">
   <h3>Current membership</h3>
   <p><strong>{sub.plan_key==='yearly'?'Annual':'Monthly'} membership</strong> · {statusLabel(sub.status)}</p>
   {periodEnd&&<p>{sub.cancel_at_period_end?'Membership ends':'Current period ends'} {periodEnd} (Bangkok time)</p>}
   {sub.trial_end&&<p>Trial ends {dateLabel(sub.trial_end)||'date unavailable'}.</p>}
   {sub.billing_attention_required&&<p className="billing-error">Payment needs attention. Update your payment method in billing management.</p>}
   {sub.cancel_at_period_end&&<p>Your membership is set to end after the current paid period.</p>}
   {state.portalAvailable&&<button onClick={()=>void launch('/api/subscription/portal')} disabled={Boolean(busy)}>{busy?'Opening secure billing…':'Manage billing'}</button>}
   {canStartPlan&&<p>You can choose a new plan below when checkout is available.</p>}
  </div>:<div className="settings-block">
   <h3>Membership status</h3><p>{state.complimentaryAccess?'No paid subscription is linked to this account. Your complimentary status is shown above.':'No active membership is linked to this account.'}</p>
   <p>{state.premiumRequired?'ToppickAI, Must Watch and the full AI Ecosystem require Premium access.':state.plans.monthly.available||state.plans.yearly.available?'Must Watch, ToppickAI and AI Ecosystem are currently included with every signed-in account. A membership checkout is available for this account.':'Must Watch, ToppickAI and AI Ecosystem are included with every signed-in account while public memberships are paused.'}</p>
  </div>}
  {!state.hasPremiumAccess&&(!sub||canStartPlan)&&<div className="billing-plan-actions"><button onClick={()=>void launch('/api/subscription/checkout',{plan:'monthly',currency})} disabled={!state.plans.monthly.available||Boolean(busy)}>Subscribe · {priceLabel('monthly')}</button><button onClick={()=>void launch('/api/subscription/checkout',{plan:'yearly',currency})} disabled={!state.plans.yearly.available||Boolean(busy)}>Subscribe · {priceLabel('yearly')}</button></div>}
  <div className="billing-footer-actions"><button onClick={()=>{setNotice('Membership status refreshed.');void load()}} disabled={Boolean(busy)}>Refresh status</button></div>
  {notice&&<p role="status">{notice}</p>}{error&&<p role="alert" className="billing-error">{error}</p>}
  <p><Link href="/terms">Read payment and cancellation terms</Link></p>
 </section>;
}
