'use client';

import {LoadingMark} from '@/components/ui/journal-loading';
import {useEffect,useState,type ReactNode} from 'react';
import Link from 'next/link';
import {ArrowRight,ChartNoAxesCombined,Compass,LockKeyhole,Sparkles} from 'lucide-react';
import {getSupabaseBrowserClient} from '@/lib/supabase-browser';
import {LockedRankings} from './locked-rankings';
import './premium-gate.css';

type GateState='loading'|'allowed'|'sign-in'|'upgrade'|'error';
type Feature='Must Watch'|'ToppickAI'|'AI Ecosystem';

const featureDetails={
 'Must Watch':{th:'คัดหุ้นที่น่าจับตา',en:'Find the stocks worth watching',Icon:ChartNoAxesCombined},
 'ToppickAI':{th:'วิเคราะห์หุ้นอย่างมีเหตุผล',en:'Research with a clearer perspective',Icon:Sparkles},
 'AI Ecosystem':{th:'มองภาพธุรกิจให้ครบวงจร',en:'Explore the full business ecosystem',Icon:Compass},
} as const;

export function PremiumGate({children,feature,language='en'}:{children:ReactNode;feature:Feature;language?:'en'|'th'}){
 const [state,setState]=useState<GateState>('loading');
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

 if(state==='upgrade'&&feature==='Must Watch')return <LockedRankings language={language}/>;
 const isThai=language==='th';
 const detail=featureDetails[feature];
 const {Icon}=detail;
 const message=state==='loading'
  ?isThai?'กำลังตรวจสอบสิทธิ์การใช้งาน…':'Checking your access…'
  :state==='error'
   ?isThai?'ยังตรวจสอบสิทธิ์ไม่ได้ในขณะนี้':'We could not check your access right now'
   :state==='sign-in'
    ?isThai?'เข้าสู่ระบบเพื่อใช้งานต่อ':'Sign in to continue'
    :isThai?'ปลดล็อกด้วยสมาชิก Premium':'Unlock with Premium';
 const description=state==='loading'
  ?isThai?'รอสักครู่ เรากำลังเตรียมพื้นที่ของคุณ':'Just a moment while we prepare your workspace.'
  :state==='error'
   ?isThai?'กรุณาลองใหม่อีกครั้งในอีกสักครู่':'Please try again in a moment.'
   :state==='sign-in'
    ?isThai?'เข้าสู่ระบบเพื่อเข้าถึงเครื่องมือวิจัยและข้อมูลหุ้นที่คุณติดตาม':'Your research workspace is ready when you sign in.'
    :isThai?'สมาชิก Premium ใช้ ToppickAI, Must Watch และ AI Ecosystem ได้เต็มรูปแบบ':'Premium includes full access to ToppickAI, Must Watch and AI Ecosystem.';
 const action=state==='sign-in'?{href:'/login',label:isThai?'เข้าสู่ระบบ':'Sign in'}:state==='upgrade'?{href:'/pricing',label:isThai?'ดูแพ็กเกจ':'Explore plans'}:null;

 return <section className="premium-gate panel" aria-labelledby="premium-gate-title" aria-busy={state==='loading'}>
  <div className="premium-gate-copy">
   <div className="premium-gate-kicker"><span className="premium-gate-kicker-mark" aria-hidden="true">✦</span> TOPPICKSTOCK <span className="premium-gate-kicker-divider"/> {isThai?'พื้นที่วิจัยหุ้น':'RESEARCH WORKSPACE'}</div>
   <div className="premium-gate-heading"><span className="premium-gate-icon" aria-hidden="true"><Icon size={27} strokeWidth={1.8}/></span><div><p className="premium-gate-feature">{feature}</p><h1 id="premium-gate-title">{isThai?detail.th:detail.en}</h1></div></div>
   <div className="premium-gate-status" role="status">{state==='loading'?<LoadingMark/>:<span className="premium-gate-status-icon" aria-hidden="true"><LockKeyhole size={16}/></span>}<div><strong>{message}</strong><p>{description}</p></div></div>
   {action?<Link className="premium-gate-action" href={action.href}>{action.label}<ArrowRight size={18} aria-hidden="true"/></Link>:null}
   {state==='upgrade'&&feature==='AI Ecosystem'&&<p><a href={`/${language}/supply-chain/nvda`}>{isThai?'ดูตัวอย่าง NVIDIA และ TSMC ฟรี':'Explore the free NVIDIA and TSMC example'}</a></p>}
  </div>
  <div className="premium-gate-art" aria-hidden="true"><div className="premium-gate-orbit premium-gate-orbit-one"/><div className="premium-gate-orbit premium-gate-orbit-two"/><div className="premium-gate-art-core"><Icon size={72} strokeWidth={1.15}/></div><span className="premium-gate-art-star premium-gate-art-star-one">✦</span><span className="premium-gate-art-star premium-gate-art-star-two">✦</span><span className="premium-gate-art-star premium-gate-art-star-three">✦</span></div>
 </section>;
}
