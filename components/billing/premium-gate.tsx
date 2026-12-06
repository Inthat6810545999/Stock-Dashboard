'use client';

import {useEffect,useState,type ReactNode} from 'react';
import Link from 'next/link';
import {getSupabaseBrowserClient} from '@/lib/supabase-browser';

export function PremiumGate({children,feature}:{children:ReactNode;feature:string}){
 const [state,setState]=useState<'loading'|'allowed'|'sign-in'|'upgrade'|'error'>('loading');
 useEffect(()=>{
  let active=true;
  void(async()=>{
   try{
    const client=getSupabaseBrowserClient();
    const {data}=await client?.auth.getSession()??{data:{session:null}};
    if(!data.session){if(active)setState('sign-in');return}
    const response=await fetch('/api/subscription',{headers:{Authorization:`Bearer ${data.session.access_token}`},cache:'no-store'});
    if(!response.ok)throw Error('Membership status unavailable');
    const result=await response.json() as {premiumRequired:boolean;hasPremiumAccess:boolean};
    if(active)setState(!result.premiumRequired||result.hasPremiumAccess?'allowed':'upgrade');
   }catch{if(active)setState('error')}
  })();
  return()=>{active=false};
 },[]);
 if(state==='allowed')return <>{children}</>;
 return <section className="premium-gate panel" aria-live="polite"><h1>{feature}</h1>
  {state==='loading'?<p>Checking membership…</p>:state==='error'?<p>Membership status is unavailable. Please try again shortly.</p>:state==='sign-in'?<><p>Sign in to continue.</p><Link href="/login">Sign in</Link></>:<><p>Full access is included with Premium membership.</p><Link href="/pricing">View plans · ฿199/month or ฿1,990/year</Link></>}
 </section>;
}
