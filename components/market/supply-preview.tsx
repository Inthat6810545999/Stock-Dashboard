'use client';

import {useEffect, useRef, useState} from 'react';
import {ArrowRight, Check, Crown, LockKeyhole, Plus, RotateCcw, Search, X} from 'lucide-react';
import {Dialog, DialogContent, DialogDescription, DialogTitle} from '@/components/ui/dialog';
import {businesses, networkFor} from '@/lib/supply-chain';
import {
  addPick, board, changePlan, initialPreview, mapped, maxPicks, monthKey,
  removePick, restorePreview, restriction, top20, type Preview,
} from '@/lib/supply-preview';
import {membershipPlans} from '@/lib/billing/plans';
import {StockLogo} from './stock-logo';
import {SupplyChain, type SupplyProps} from './supply-chain';
import './supply-preview.css';

type Props = Omit<SupplyProps,'symbol'|'name'|'preview'> & {account:string; language:'en'|'th'};
type Prompt = 'pick'|'reset'|'quota'|'top'|'relationship'|'history'|'industry';

export default function SupplyPreview({account,language,...props}:Props) {
  const key = 'supply-preview-v1:'+account;
  const [state,setState] = useState<Preview|null>(null);
  const [prompt,setPrompt] = useState<Prompt|null>(null);
  const [query,setQuery] = useState('');
  const [pending,setPending] = useState('');
  const rail = useRef<HTMLDivElement>(null);
  const th = language==='th';
  useEffect(()=>{
    function read() {
      let raw = null;
      try { raw = localStorage.getItem(key); } catch {}
      setState(restorePreview(raw,monthKey()));
    }
    const sync = (e:StorageEvent)=>{if(e.key===key) read()};
    queueMicrotask(read);
    window.addEventListener('storage',sync);
    const timer = window.setInterval(()=>{
      const month = monthKey();
      setState(p=>p && p.month!==month ? restorePreview(JSON.stringify(p),month) : p);
    },30000);
    return ()=>{window.removeEventListener('storage',sync);clearInterval(timer)};
  },[key]);
  useEffect(()=>{
    if(state) try { localStorage.setItem(key,JSON.stringify(state)); } catch {}
  },[state,key]);
  useEffect(()=>{
    const row=rail.current, card=row?.querySelector<HTMLElement>('[aria-pressed=true]');
    if (!row || !card) return;
    const reveal=()=>{
      const r=row.getBoundingClientRect(), c=card.getBoundingClientRect();
      if(c.right>r.right) row.scrollLeft+=c.right-r.right+32;
      if(c.left<r.left) row.scrollLeft-=r.left-c.left;
    };
    const observer = new ResizeObserver(reveal);
    observer.observe(row);
    observer.observe(card);
    reveal();
    return ()=>observer.disconnect();
  },[state]);
  if (!state) return <p role="status">Loading board…</p>;
  const p=state, {selected,premium,used}=p;
  const picks=board(p);
  const full=!premium && used.length>=maxPicks;
  const topUsed=used.some(t=>top20.has(t));
  const network=networkFor(selected);
  const first=network.incoming[0]||network.outgoing[0];
  const peer=first && (first.from===selected?first.to:first.from);
  const watch=props.watchlist.map(w=>w.symbol==='GOOG'?'GOOGL':w.symbol);
  const rank=(t:string)=>picks.includes(t)?0:restriction(p,t)?4:used.includes(t)?1:watch.includes(t)?2:3;
  const choices=mapped.filter(t=>(t+' '+businesses[t].name).toLowerCase().includes(query.toLowerCase().trim()))
    .sort((a,b)=>rank(a)-rank(b)||a.localeCompare(b));
  function openPick(){setPending('');setQuery('');setPrompt('pick')}
  function choose(t:string){
    const reason=restriction(p,t);
    if(reason){setPending(t);setPrompt(reason);return}
    setState(addPick(p,t));setPrompt(null);
  }
  function upgrade(){
    const next=changePlan(p,true);
    setState(pending?addPick(next,pending):next);
    setPending('');setPrompt(null);
  }
  const messages={
    quota:th?'ใช้สิทธิ์ครบ 3 บริษัทในเดือนนี้แล้ว':'You’ve used all 3 picks this month',
    top:th?'ใช้สิทธิ์ Top 20 แล้ว':'You’ve used your Top 20 pick',
    relationship:th?'ดูความเชื่อมโยงทั้งหมด':'Unlock every business connection',
    industry:th?'ดูแผนที่อุตสาหกรรม AI ฉบับเต็ม':'Explore the full AI industry map',
    history:th?'ดูประวัติความสัมพันธ์':'Explore historical disclosures',
  };
  const resetLabel=th?'รีเซ็ตตัวอย่าง':'Reset preview';
  const addLabel=th?'เพิ่มบริษัท':'Add company';
  const planNames=['Free','Premium'];
  return <>
    <section className="sc-preview" aria-label="Supply chain board">
      <div className="sc-toolbar">
        <div className="sc-title">
          <strong>{th?'กระดานซัพพลายเชน':'Supply chain board'}</strong>
          <span aria-live="polite">{premium?(th?'ไม่จำกัด':'Unlimited') :
            th?`${used.length}/3 บริษัทเดือนนี้`:`${used.length}/3 this month`}</span>
          {!premium&&<span className="sc-top" title={th?'เลือกหุ้น Top 20 ได้ 1 บริษัทต่อเดือน':'One Top 20 company per month'}>Top 20 · {Number(topUsed)}/1</span>}
        </div>
        <div className="sc-controls">
          <span>{th?'ทดสอบในเครื่อง':'Local preview'}</span>
          <div className="sc-plans" role="group" aria-label="Local preview">
            {planNames.map((plan,i)=><button key={plan} aria-pressed={premium===Boolean(i)}
              onClick={()=>setState(changePlan(p,Boolean(i)))}>{i===1&&<Crown size={13}/>}{plan}</button>)}
          </div>
          <button className="sc-reset" title={resetLabel} aria-label={resetLabel} onClick={()=>setPrompt('reset')}><RotateCcw size={15}/></button>
        </div>
      </div>
      <div className="sc-row">
        <div className="sc-rail" data-free={!premium} ref={rail}>
          {picks.map(t=><div className="sc-pick" key={t}>
            <button aria-pressed={t===selected} onClick={()=>choose(t)}>
              <StockLogo symbol={t}/><span><strong>{t}</strong><small>{businesses[t].name}</small></span>
              {top20.has(t)&&<em>Top 20</em>}
            </button>
            <button className="sc-remove" aria-label={th?`นำ ${t} ออกจากกระดาน`:`Remove ${t} from board`} onClick={()=>setState(removePick(p,t))}><X size={14}/></button>
          </div>)}
          {!picks.length&&<span className="sc-empty">{th?'เลือกบริษัทเพื่อดูความเชื่อมโยง':'Choose a company to start exploring.'}</span>}
        </div>
        {(!full||picks.length<used.length)&&<button className="sc-add" onClick={openPick}><Plus size={16}/>{full?(th?'เพิ่มอีกครั้ง':'Restore pick'):addLabel}</button>}
        {full&&<button className="sc-upgrade" onClick={()=>setPrompt('quota')}><LockKeyhole size={14}/>{th?'อัปเกรด':'Upgrade'}</button>}
      </div>
    </section>
    {!selected&&<section className="sc-start panel">
      <h2>{th?'เลือกบริษัทแรก':'Pick your first company'}</h2>
      <p>{premium?(th?'สำรวจทุกบริษัทได้ไม่จำกัด':'Explore all mapped companies without a limit.'):
        th?'เลือกได้ 3 บริษัทต่อเดือน รวม Top 20 ได้ 1 บริษัท เพิ่มบริษัทเดิมซ้ำได้โดยไม่เสียสิทธิ์':
        'Explore three companies a month, including one Top 20 stock. Restore previous picks at no extra cost.'}</p>
      <button className="sc-primary" onClick={openPick}>{th?'ดูบริษัททั้งหมด':'Browse companies'} <ArrowRight size={15}/></button>
    </section>}
    {selected&&<SupplyChain {...props} key={selected} symbol={selected} name={businesses[selected].name}
      preview={premium?undefined:{link:first.id,peer,request:setPrompt,th}}/>}
    <Dialog open={!!prompt} onOpenChange={open=>{if(!open){setPrompt(null);setPending('')}}}>
      <DialogContent className="sc-dialog">
        {prompt==='pick'?<>
          <DialogTitle>{addLabel}</DialogTitle>
          <DialogDescription>{premium?(th?'เลือกได้ทุกบริษัทที่มีข้อมูล':'Explore any mapped company.') :
            th?'เลือกได้ 3 บริษัทต่อเดือน รวม Top 20 ได้ 1 บริษัท การลบไม่คืนสิทธิ์ แต่เพิ่มบริษัทเดิมซ้ำได้':
            'Pick 3 companies per month, including 1 from the Top 20. Removing a pick won’t refund it. You can restore it for free.'}</DialogDescription>
          <label className="sc-search"><Search size={16}/><input aria-label="Search mapped companies" placeholder={th?'ค้นหาชื่อหรือสัญลักษณ์':'Search by company or ticker'} value={query} onChange={e=>setQuery(e.target.value)}/></label>
          <div className="sc-results">
            {choices.map(t=>{
              const locked=restriction(p,t);
              return <button key={t} onClick={()=>choose(t)}>
                <StockLogo symbol={t}/><span><strong>{t}</strong><small>{businesses[t].name}{watch.includes(t)&&(th?' · รายการติดตาม':' · Watchlist')}</small></span>
                {top20.has(t)&&<em>Top 20</em>}
                {picks.includes(t)?<Check size={16}/>:locked?<LockKeyhole aria-label="Premium" size={15}/>:!premium&&used.includes(t)?<RotateCcw size={15}/>:<Plus size={16}/>}
              </button>
            })}
            {!choices.length&&<p role="status">{th?'ไม่พบแผนที่สำหรับบริษัทนี้':'No mapped companies match this search.'}</p>}
          </div>
          <small>{th?'Top 20 ตามมูลค่าตลาดของหุ้นจดทะเบียนในสหรัฐฯ ที่มีแผนที่ ณ 14 ธ.ค. 2026':'Top 20 by market cap among mapped US listings · Dec 14, 2026'}</small>
        </>:prompt==='reset'?<>
          <DialogTitle>{resetLabel}</DialogTitle>
          <DialogDescription>{th?'ล้างทั้งสองกระดานและเริ่มทดสอบใหม่ด้วยสิทธิ์ฟรีทั้งหมด รายการติดตามจะไม่เปลี่ยนแปลง':'Clear both demo boards and start Free with all three picks available. Your dashboard watchlist stays unchanged.'}</DialogDescription>
          <button className="sc-primary" onClick={()=>{setState(initialPreview(monthKey(),false));setPrompt(null)}}>{resetLabel}</button>
        </>:prompt&&<>
          <span className="sc-kicker"><Crown size={16}/> Premium · ฿{membershipPlans.monthly.amountThb}{th?'/เดือน':'/month'}</span>
          <DialogTitle>{messages[prompt]}</DialogTitle>
          <DialogDescription>{th?'เพิ่มบริษัทได้ไม่จำกัด ดูทุกความสัมพันธ์ ประวัติ และแผนที่อุตสาหกรรม AI ฉบับเต็ม':'Add unlimited companies, including every Top 20 stock. See all linked companies, historical disclosures and the full AI industry map.'}</DialogDescription>
          <button className="sc-primary" onClick={upgrade}>{th?'ทดลอง Premium':'Preview Premium'}{pending&&` · ${pending}`}<ArrowRight size={16}/></button>
          <small>{th?'ทดสอบในเครื่องเท่านั้น ไม่มีการเรียกเก็บเงิน':'Local preview only. No payment or subscription change.'}</small>
          <button className="sc-dismiss" onClick={()=>{setPending('');setPrompt(null)}}>{th?'ใช้แบบฟรีต่อ':'Continue with Free'}</button>
        </>}
      </DialogContent>
    </Dialog>
  </>;
}
