'use client';

import {useEffect,useState} from 'react';
import {Crown} from 'lucide-react';
import {monthKey,restorePreview,type Preview} from '@/lib/supply-preview';
import './supply-preview.css';

export function useLocalPlan(account:string, freeOnly=false) {
  const key = (freeOnly?'supply-free-v1:':'supply-preview-v1:')+account;
  const [state,setState] = useState<Preview|null>(null);
  useEffect(()=>{
    function read() {
      let raw = null;
      try { raw = localStorage.getItem(key); } catch {}
      const saved=restorePreview(raw,monthKey());
      if(freeOnly){
        saved.premium=false;
        saved.premiumBoard=[];
        if(!saved.freeBoard.includes(saved.selected))saved.selected=saved.freeBoard[0]||'';
      }
      setState(saved);
    }
    const sync = (e:StorageEvent)=>{if(e.key===key) read()};
    queueMicrotask(read);
    window.addEventListener('storage',sync);
    const timer = window.setInterval(()=>{
      const month = monthKey();
      setState(p=>p && p.month!==month ? restorePreview(JSON.stringify(p),month) : p);
    },30000);
    return ()=>{window.removeEventListener('storage',sync);clearInterval(timer)};
  },[key,freeOnly]);
  useEffect(()=>{
    if(state) try { localStorage.setItem(key,JSON.stringify(state)); } catch {}
  },[state,key]);
  return [state,setState] as const;
}

export function PlanSwitch({premium,th,onChange}:{premium:boolean;th:boolean;onChange:(premium:boolean)=>void}) {
  const planNames=['Free','Premium'];
  return <>
          <span>{th?'ทดสอบในเครื่อง':'Local preview'}</span>
          <div className="sc-plans" role="group" aria-label="Local preview">
            {planNames.map((plan,i)=><button key={plan} aria-pressed={premium===Boolean(i)}
              onClick={()=>onChange(Boolean(i))}>{i===1&&<Crown size={13}/>}{plan}</button>)}
          </div>
  </>;
}
