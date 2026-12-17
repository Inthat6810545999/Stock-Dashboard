'use client';

import {useState} from 'react';
import {ArrowRight,Crown} from 'lucide-react';
import {Dialog,DialogContent,DialogDescription,DialogTitle} from '@/components/ui/dialog';
import {formatPrice,priceMinor} from '@/lib/billing/plans';
import {useBillingCurrency} from '@/components/billing/currency';
import {rankPreview,type RankPreview} from '@/lib/must-watch-preview';
import {RankingsMustWatch,type WatchProps,type WatchPreview} from './must-watch';
import {LockedPick,labels} from './locked-pick';

import './supply-preview.css';

type Prompt={item:RankPreview}|{apply:()=>void};

type Demo = Pick<WatchPreview,'controls'|'snapshot'> & {premium:boolean;upgrade:()=>void};

export function FreeMustWatch({demo,...props}:WatchProps & {demo?:Demo}){
  const currency=useBillingCurrency();
  const [prompt,setPrompt]=useState<Prompt|null>(null);
  const thai=props.language==='th';
  const preview:WatchPreview={
    locked:!demo?.premium,
    controls:demo?.controls,
    snapshot:demo?.snapshot,
    onSize:apply=>setPrompt({apply}),
    previewCard(index,kind,value){
      const item=rankPreview(Boolean(demo?.premium),index,kind,value);
      return item?<LockedPick key={item.rank} item={item} language={props.language} open={()=>setPrompt({item})}/>:null;
    },
  };
  const item=prompt&&'item' in prompt?prompt.item:null;
  return <>
    <RankingsMustWatch {...props} preview={preview}/>
    <Dialog open={!!prompt} onOpenChange={open=>{if(!open)setPrompt(null)}}>
      <DialogContent className="sc-dialog">
        <span className="sc-kicker"><Crown size={16}/> Premium · {formatPrice(priceMinor('monthly',currency),currency)}{thai?'/เดือน':'/month'}</span>
        <DialogTitle>{item
          ? thai?`ปลดล็อกหุ้นอันดับ ${item.rank}`:`Reveal the stock at #${item.rank}`
          : thai?'ปลดล็อกตัวกรองขนาดบริษัท':'Unlock company size filters'}</DialogTitle>
        {item&&<p className="mw-highlight"><strong>{item.percent}</strong>{labels[props.language][item.kind]}</p>}
        <DialogDescription>{thai
          ?'ดูชื่อและราคาหุ้นครบทุกอันดับ เพิ่มหุ้นในรายการติดตาม และกรองหุ้นสหรัฐฯ ตามขนาดบริษัท'
          :'See every ranked stock and its price, add it to your watchlist, and filter US rankings by company size.'}</DialogDescription>
        {demo?<><button className="sc-primary" onClick={()=>{
          demo.upgrade();
          if(prompt&&'apply' in prompt)prompt.apply();
          setPrompt(null);
        }}>{thai?'ทดลอง Premium':'Preview Premium'}<ArrowRight size={16}/></button>
        <small>{thai?'ทดสอบในเครื่องเท่านั้น ไม่มีการเรียกเก็บเงิน':'Local preview only. No payment or subscription change.'}</small></>:<a className="sc-primary" href="/pricing">{thai?'ดูแพ็กเกจ Premium':'Explore plans'}<ArrowRight size={16}/></a>}
        <button className="sc-dismiss" onClick={()=>setPrompt(null)}>{thai?'ใช้แบบฟรีต่อ':'Continue with Free'}</button>
      </DialogContent>
    </Dialog>
  </>;
}
