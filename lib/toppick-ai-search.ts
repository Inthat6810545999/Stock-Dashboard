export type WebSource={title:string;url:string;content:string;publishedDate:string|null;kind:'news'|'web';topic?:'news'|'filings'|'industry'|'drivers'};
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

export async function searchStockContext(symbol:string,name:string,sector:string|null,mode:'quick'|'deep'='quick'):Promise<WebSearch>{
 const key=process.env.SERPER_API_KEY;
 if(!key)return {status:'unavailable',sources:[]};
 const chipCompany=/\b(NVIDIA|AMD|ASML|Broadcom|Intel|TSMC|Taiwan Semiconductor)\b/i.test(name);
 const riskQuery=chipCompany?`${name} ${symbol} government China chip export restrictions`:`${name} ${symbol} government regulation ${sector||''} industry risks`;
 const queries:{q:string;endpoint:'news'|'search';topic:NonNullable<WebSource['topic']>}[]=[
  {q:`${name} ${symbol}`,endpoint:'news',topic:'news'},
  {q:riskQuery,endpoint:'news',topic:'news'},
  ...(mode==='deep'?[
   {q:`${name} ${symbol} annual report investor relations revenue cash flow debt`,endpoint:'search' as const,topic:'filings' as const},
   {q:`${name} ${symbol} competitors ${sector||'industry'} market growth comparison`,endpoint:'search' as const,topic:'industry' as const},
   {q:`${name} ${symbol} customers demand supply costs regulation opportunities risks`,endpoint:'news' as const,topic:'drivers' as const}
  ]:[])
 ];
 const results=await Promise.all(queries.map(async ({q,endpoint,topic})=>{
  try{
   const response=await fetch(`https://google.serper.dev/${endpoint}`,{method:'POST',headers:{'Content-Type':'application/json','X-API-KEY':key},body:JSON.stringify({q,num:8,...(endpoint==='news'?{tbs:'qdr:w'}:{})}),signal:AbortSignal.timeout(10000),cache:'no-store'});
   return response.ok?parseSerperResults(await response.json()).map(source=>({...source,topic})):[];
  }catch{return []}
 }));
 const seen=new Set<string>();
 const candidates=mode==='deep'?[...results[0].slice(0,3),...results[1].slice(0,2),...results[2].slice(0,3),...results[3].slice(0,3),...results[4].slice(0,3)]:[...results[1].slice(0,4),...results[0].slice(0,6)];
 const sources=candidates.filter(source=>{
  if(seen.has(source.url))return false;
  seen.add(source.url);return true;
 }).slice(0,mode==='deep'?14:7);
 return {status:sources.length?'available':'unavailable',sources};
}
