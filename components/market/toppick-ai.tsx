'use client';
import {useEffect,useRef,useState} from 'react';
import {Sparkles,ArrowRight,RefreshCw} from 'lucide-react';
import {getSupabaseBrowserClient} from '@/lib/supabase-browser';
import {validSymbol} from '@/lib/market-locale';
import {StockLogo} from './stock-logo';
import {translateResearch} from '@/lib/translate-research-client';

type Props={selectedSymbol:string;language:'en'|'th';onExplore:(symbol:string)=>void};
export function ToppickAI({selectedSymbol,language,onExplore}:Props){
 const [symbol,setSymbol]=useState(selectedSymbol),[loading,setLoading]=useState(false),[error,setError]=useState(''),[result,setResult]=useState<{symbol:string;analysis:string;asOf:string;source:string;language:'en'|'th'}|null>(null),[translation,setTranslation]=useState(''),[translating,setTranslating]=useState(false),[translationError,setTranslationError]=useState(''),[showOriginal,setShowOriginal]=useState(false);
 const translationBusy=useRef(false);
 useEffect(()=>{queueMicrotask(()=>setShowOriginal(false))},[language]);
 async function analyze(){
  const ticker=symbol.trim().toUpperCase();if(!validSymbol(ticker)){setError(language==='th'?'กรุณากรอกสัญลักษณ์หุ้นที่ถูกต้อง':'Enter a valid stock symbol.');return}
  setLoading(true);setError('');setResult(null);setTranslation('');setTranslationError('');setShowOriginal(false);
  try{
   const client=getSupabaseBrowserClient();const {data}=await client?.auth.getSession()??{data:{session:null}};
   const token=data.session?.access_token;if(!token)throw Error(language==='th'?'กรุณาเข้าสู่ระบบก่อนใช้ ToppickAI':'Sign in to use ToppickAI.');
   const response=await fetch('/api/toppick-ai',{method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${token}`},body:JSON.stringify({symbol:ticker,language})});
   const payload=await response.json() as {error?:string;symbol?:string;analysis?:string;asOf?:string;source?:string};
   if(!response.ok||!payload.analysis||!payload.asOf||!payload.symbol)throw Error(payload.error||'Analysis unavailable.');
   setResult({symbol:payload.symbol,analysis:payload.analysis,asOf:payload.asOf,source:payload.source||'Market data',language});
  }catch(reason){setError(reason instanceof Error?reason.message:'Analysis unavailable.')}finally{setLoading(false)}
 }
 async function translateNote(){
  if(!result)return;
  if(translation){setShowOriginal(value=>!value);return}
  translationBusy.current=true;setTranslating(true);setTranslationError('');
  try{setTranslation(await translateResearch(result.analysis,'note',language))}
  catch(reason){setTranslationError(reason instanceof Error?reason.message:'AI translation is temporarily unavailable.')}
  finally{translationBusy.current=false;setTranslating(false)}
 }
 useEffect(()=>{if(!result||language===result.language||translation||translationError||translationBusy.current)return;let active=true;translationBusy.current=true;const source=result.analysis;queueMicrotask(()=>{if(active)setTranslating(true)});void translateResearch(source,'note',language).then(value=>{if(active)setTranslation(value)}).catch(reason=>{if(active)setTranslationError(reason instanceof Error?reason.message:'AI translation is temporarily unavailable.')}).finally(()=>{translationBusy.current=false;if(active)setTranslating(false)});return()=>{active=false}},[language,result,translation,translationError]);
 return <section className="toppick-ai-view" aria-label="ToppickAI stock analysis"><div className="toppick-ai-hero"><div className="toppick-ai-mark"><Sparkles size={30}/></div><div><span className="toppick-ai-eyebrow">TOPPICKSTOCK · RESEARCH ASSISTANT</span><h1>Toppick<span>AI</span></h1><p>{language==='th'?'ดูข้อดี ความเสี่ยง และเหตุผลที่ควรซื้อหรือรอ จากข้อมูลหุ้นที่ตรวจสอบได้':'Explore strengths, risks, and reasons to buy or wait using a dated stock snapshot.'}</p></div></div><div className="toppick-ai-workspace"><div className="toppick-ai-form"><label htmlFor="toppick-ai-symbol">{language==='th'?'เลือกหุ้นที่จะวิเคราะห์':'Stock to analyze'}</label><div className="toppick-ai-input"><StockLogo symbol={symbol.trim().toUpperCase()||selectedSymbol}/><input id="toppick-ai-symbol" value={symbol} onChange={event=>setSymbol(event.target.value)} onKeyDown={event=>{if(event.key==='Enter')void analyze()}} placeholder="NVDA / PTT.BK" autoCapitalize="characters" spellCheck={false}/><button type="button" onClick={()=>void analyze()} disabled={loading}>{loading?<RefreshCw size={18} className="spinning"/>:<Sparkles size={18}/>} {loading?(language==='th'?'กำลังวิเคราะห์…':'Analyzing…'):(language==='th'?'วิเคราะห์หุ้น':'Analyze stock')}</button></div><p>{language==='th'?'รองรับหุ้นสหรัฐฯ และหุ้นไทย · ต้องเข้าสู่ระบบ':'US and Thai stocks · Sign in required'}</p>{error&&<div className="toppick-ai-error" role="alert">{error}</div>}</div><div className="toppick-ai-output" aria-live="polite">{result?<><div className="toppick-ai-result-heading"><div><span>RESEARCH NOTE</span><h2>{result.symbol}</h2><small>{result.source} · {new Date(result.asOf).toLocaleString(language==='th'?'th-TH':'en-GB',{timeZone:'Asia/Bangkok',dateStyle:'medium',timeStyle:'short'})} ICT</small></div><button type="button" onClick={()=>onExplore(result.symbol)}>{language==='th'?'ดูหน้าหุ้น':'View stock'} <ArrowRight size={16}/></button></div><div className="toppick-ai-prose" lang={language!==result.language&&translation&&!showOriginal?language:result.language} translate="no">{translating&&language!==result.language?<p className="toppick-ai-translating" role="status">{language==='th'?'กำลังแปลบทวิเคราะห์…':'Translating research note…'}</p>:null}{language!==result.language&&translation&&!showOriginal?translation:result.analysis}</div>{language!==result.language&&<div className="toppick-ai-translation-actions"><button type="button" onClick={()=>void translateNote()} disabled={translating}>{translating?(language==='th'?'กำลังแปล…':'Translating…'):translation?(showOriginal?(language==='th'?'ดูคำแปลภาษาไทย':'View English translation'):(language==='th'?'ดูต้นฉบับภาษาอังกฤษ':'View Thai original')):(language==='th'?'แปล Research Note เป็นภาษาไทย':'Translate research note into English')}</button>{translationError&&<p role="alert">{translationError}</p>}</div>}<p className="toppick-ai-disclaimer">{language==='th'?'บทวิเคราะห์โดย AI จากข้อมูล ณ เวลาที่ระบุ ไม่ใช่คำแนะนำการลงทุนเฉพาะบุคคล ตรวจสอบข้อมูลล่าสุดก่อนตัดสินใจ':'AI analysis of the dated snapshot. Not personalized investment advice. Verify current data before deciding.'}</p></>:<div className="toppick-ai-empty"><Sparkles size={30}/><h2>{language==='th'?'เริ่มจากหุ้นที่คุณสนใจ':'Start with a stock you follow'}</h2><p>{language==='th'?'ToppickAI จะสรุปข้อดี ความเสี่ยง และเงื่อนไขที่ทำให้การซื้อหรือรอสมเหตุสมผล':'ToppickAI will weigh the strengths, risks, and conditions behind buying or waiting.'}</p></div>}</div></div></section>
}
