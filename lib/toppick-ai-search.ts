export type WebSource={title:string;url:string;content:string;publishedDate:string|null;kind:'news'|'web'};
export type WebSearch={status:'available'|'unavailable';sources:WebSource[]};

export function parseSerperResults(value:unknown):WebSource[]{
 if(!value||typeof value!=='object')return [];
 const data=value as {news?:unknown;organic?:unknown};
 const kind:'news'|'web'=Array.isArray(data.news)?'news':'web';
 const items=kind==='news'?data.news:data.organic;
 if(!Array.isArray(items))return [];
 return items.flatMap((item:unknown)=>{
  if(!item||typeof item!=='object'||!('link'in item)||typeof item.link!=='string')return [];
  let url:URL;try{url=new URL(item.link)}catch{return []}
  if(!['https:','http:'].includes(url.protocol))return [];
  const entry=item as {title?:unknown;snippet?:unknown;date?:unknown;source?:unknown};
  const title=typeof entry.title==='string'?entry.title.slice(0,160):url.hostname;
  if(/stock (price|quote).*news|stock quote price/i.test(title))return [];
  const snippet=typeof entry.snippet==='string'?entry.snippet.trim().slice(0,900):'';
  const content=snippet||(kind==='news'?`Headline only: ${title}`:'');
  if(!content)return [];
  const source=kind==='news'&&typeof entry.source==='string'?` (${entry.source.slice(0,80)})`:'';
  return [{title:title+source,url:url.href,content,publishedDate:typeof entry.date==='string'?entry.date.slice(0,40):null,kind}];
 }).slice(0,8);
}

export async function searchStockContext(symbol:string,name:string,sector:string|null):Promise<WebSearch>{
 const key=process.env.SERPER_API_KEY;
 if(!key)return {status:'unavailable',sources:[]};
 const chipCompany=/\b(NVIDIA|AMD|ASML|Broadcom|Intel|TSMC|Taiwan Semiconductor)\b/i.test(name);
 const riskQuery=chipCompany?`${name} ${symbol} government China chip export restrictions`:`${name} ${symbol} government regulation ${sector||''} industry risks`;
 const results=await Promise.all([`${name} ${symbol}`,riskQuery].map(async q=>{
  try{
   const response=await fetch('https://google.serper.dev/news',{method:'POST',headers:{'Content-Type':'application/json','X-API-KEY':key},body:JSON.stringify({q,num:8,tbs:'qdr:w'}),signal:AbortSignal.timeout(10000),cache:'no-store'});
   return response.ok?parseSerperResults(await response.json()):[];
  }catch{return []}
 }));
 const seen=new Set<string>();
 const sources=[...results[1].slice(0,4),...results[0].slice(0,6)].filter(source=>{
  if(seen.has(source.url))return false;
  seen.add(source.url);return true;
 }).slice(0,7);
 return {status:sources.length?'available':'unavailable',sources};
}
