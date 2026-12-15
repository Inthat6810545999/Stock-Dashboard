'use client';

import {useEffect,useState} from 'react';
import {displayTimeZone} from '@/lib/market-locale';
import {formatMove,quoteBatchSize,type NewsQuotes} from '@/lib/news-quotes';
import './news-quotes.css';

export function useNewsQuotes(items:{tickers?:string[]}[]){
 const [quotes,setQuotes]=useState<NewsQuotes>({});
 const symbols=[...new Set(items.flatMap(n=>n.tickers??[]))].join(',');
 useEffect(()=>{
   if(!symbols)return;
   const controller=new AbortController();
   const list=symbols.split(',');
   const batches:string[]=[];
   for(let i=0;i<list.length;i+=quoteBatchSize)
     batches.push(list.slice(i,i+quoteBatchSize).join(','));
   let busy=false;
   async function refresh(){
     if(busy || document.hidden)return;
     busy=true;
     const results=await Promise.all(batches.map(async batch=>{
       try{
         const response=await fetch('/api/news/quotes?symbols='+encodeURIComponent(batch),{signal:controller.signal});
         if(response.ok)return (await response.json() as {quotes:NewsQuotes}).quotes;
       }catch{/* Leave stories readable if quotes fail. */}
       return {};
     }));
     if(!controller.signal.aborted)setQuotes(Object.assign({},...results));
     busy=false;
   }
   void refresh();
   const timer=setInterval(refresh,60000);
   document.addEventListener('visibilitychange',refresh);
   return ()=>{
     controller.abort();
     clearInterval(timer);
     document.removeEventListener('visibilitychange',refresh);
   };
 },[symbols]);
 return quotes;
}

const sessions={
 en:{pre:'Pre-market',post:'After hours',regular:'Regular session'},
 th:{pre:'ก่อนเปิดตลาด',post:'หลังปิดตลาด',regular:'ช่วงตลาดปกติ'},
};

export function ArticleMoves({tickers,quotes,language}:{tickers:string[];quotes:NewsQuotes;language:'en'|'th'}){
 const [expanded,setExpanded]=useState(false);
 const th=language==='th';
 const limit=3;
 return <div className="news-moves" role="group" aria-label={th?'การเปลี่ยนแปลงราคาล่าสุด':'Latest market moves'}>
   {(expanded?tickers:tickers.slice(0,limit)).map(ticker=>{
     const q=quotes[ticker];
     const move=formatMove(q?.percent??null);
     const direction=move.startsWith('+')?'up':move.startsWith('-')?'down':'flat';
     const session=q && q.percent!==null?sessions[language][q.session]:th?'ไม่มีข้อมูลราคา':'Quote unavailable';
     const time=q?.time?' · '+new Date(q.time).toLocaleString('en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZone:displayTimeZone})+' ICT':'';
     const detail=ticker+' '+move+' · '+session+time;
     return <a className="news-move" key={ticker} href={'https://finance.yahoo.com/quote/'+encodeURIComponent(ticker)+'/'} target="_blank" rel="noopener noreferrer" aria-label={detail} title={detail}>
       <span>{ticker}</span><strong data-direction={direction}>{move}</strong>
       {q?.percent!=null&&q.session!=='regular'&&<small>{th?session:q.session==='pre'?'Pre':'Post'}</small>}
     </a>;
   })}
   {tickers.length>limit&&<button type="button" aria-expanded={expanded} onClick={()=>setExpanded(v=>!v)}>
     {expanded?(th?'ย่อ':'Less'):`+${tickers.length-limit} ${th?'รายการ':'more'}`}
   </button>}
 </div>;
}
