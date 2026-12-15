'use client';

import {useState} from 'react';
import {ArrowRight,Crown,LockKeyhole} from 'lucide-react';
import {Dialog,DialogContent,DialogDescription,DialogTitle} from '@/components/ui/dialog';
import {membershipPlans} from '@/lib/billing/plans';
import {changePlan} from '@/lib/supply-preview';
import {rankPreview,type RankPreview} from '@/lib/must-watch-preview';
import type {WatchResult} from '@/lib/must-watch';
import us from '@/data/must-watch-us.json';
import th from '@/data/must-watch-th.json';
import {PlanSwitch,useLocalPlan} from './local-preview';
import {RankingsMustWatch,type WatchProps,type WatchPreview} from './must-watch';
import './must-watch-preview.css';

// Local demo uses the same checked-in scans as the local server.
// The normal Must Watch API still requires a session and checks membership.
function snapshot(market:'us'|'th'):WatchResult {
  const result=market==='us'?us:th;
  return {...result,stale:!result.updatedAt||Date.now()-result.updatedAt>36*3600000} as WatchResult;
}

const labels={
  en:{daily:'Change from previous close',annual:'Past 1 year · Price return',growth:'Sales growth · YoY'},
  th:{daily:'เทียบกับราคาปิดก่อนหน้า',annual:'ผลตอบแทนราคา 1 ปี',growth:'ยอดขายเติบโตเทียบปีก่อน'},
};

function LockedPick({item,language,open}:{item:RankPreview;language:'en'|'th';open:()=>void}){
  const {rank,kind,percent}=item;
  const metric=labels[language][kind];
  const unlock=language==='th'?'ปลดล็อกหุ้น':'Unlock stock';
  return <article className="watch-pick gainer-pick mw-locked" style={{animationDelay:rank*35+'ms'}}>
    <div className="pick-title">
      <span className="pick-rank">{String(rank).padStart(2,'0')}</span>
      <span className="mw-mask" aria-hidden="true"><i/><i/><i/></span>
      <LockKeyhole className="mw-lock-icon" size={16} aria-hidden="true"/>
    </div>
    <div className="gainer-return positive">{percent}<small>{metric}</small></div>
    <div className="mw-hidden-prices" aria-hidden="true"><i/><i/></div>
    <button className="mw-unlock" aria-label={`${unlock} #${rank} · ${metric} · ${percent}`} onClick={open}>
      <LockKeyhole size={13}/>{unlock}
    </button>
  </article>;
}

type Prompt={item:RankPreview}|{apply:()=>void};

export default function MustWatchPreview({account,...props}:WatchProps & {account:string}){
  const [plan,setPlan]=useLocalPlan(account);
  const [prompt,setPrompt]=useState<Prompt|null>(null);
  if(!plan)return <p role="status">Loading Must Watch…</p>;
  const thai=props.language==='th';
  const selectPlan=(premium:boolean)=>setPlan(changePlan(plan,premium));
  const preview:WatchPreview={
    locked:!plan.premium,
    controls:<div className="sc-preview mw-preview">
      <div className="sc-controls">
        <PlanSwitch premium={plan.premium} th={thai} onChange={selectPlan}/>
      </div>
    </div>,
    snapshot,
    onSize:apply=>setPrompt({apply}),
    previewCard(index,kind,value){
      const item=rankPreview(plan.premium,index,kind,value);
      return item?<LockedPick key={item.rank} item={item} language={props.language} open={()=>setPrompt({item})}/>:null;
    },
  };
  const item=prompt&&'item' in prompt?prompt.item:null;
  return <>
    <RankingsMustWatch {...props} preview={preview}/>
    <Dialog open={!!prompt} onOpenChange={open=>{if(!open)setPrompt(null)}}>
      <DialogContent className="sc-dialog">
        <span className="sc-kicker"><Crown size={16}/> Premium · ฿{membershipPlans.monthly.amountThb}{thai?'/เดือน':'/month'}</span>
        <DialogTitle>{item
          ? thai?`ปลดล็อกหุ้นอันดับ ${item.rank}`:`Reveal the stock at #${item.rank}`
          : thai?'ปลดล็อกตัวกรองขนาดบริษัท':'Unlock company size filters'}</DialogTitle>
        {item&&<p className="mw-highlight"><strong>{item.percent}</strong>{labels[props.language][item.kind]}</p>}
        <DialogDescription>{thai
          ?'ดูชื่อและราคาหุ้นครบทุกอันดับ เพิ่มหุ้นในรายการติดตาม และกรองหุ้นสหรัฐฯ ตามขนาดบริษัท'
          :'See every ranked stock and its price, add it to your watchlist, and filter US rankings by company size.'}</DialogDescription>
        <button className="sc-primary" onClick={()=>{
          selectPlan(true);
          if(prompt&&'apply' in prompt)prompt.apply();
          setPrompt(null);
        }}>{thai?'ทดลอง Premium':'Preview Premium'}<ArrowRight size={16}/></button>
        <small>{thai?'ทดสอบในเครื่องเท่านั้น ไม่มีการเรียกเก็บเงิน':'Local preview only. No payment or subscription change.'}</small>
        <button className="sc-dismiss" onClick={()=>setPrompt(null)}>{thai?'ใช้แบบฟรีต่อ':'Continue with Free'}</button>
      </DialogContent>
    </Dialog>
  </>;
}
