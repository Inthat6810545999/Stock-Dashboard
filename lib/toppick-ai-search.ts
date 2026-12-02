export type WebSource={title:string;url:string;content:string;publishedDate:string|null};
export type WebSearch={status:'available'|'unavailable';sources:WebSource[]};

export function parseSerperResults(value:unknown):WebSource[]{
 if(!value||typeof value!=='object'||!('organic'in value)||!Array.isArray(value.organic))return [];
 return value.organic.flatMap((item:unknown)=>{
  if(!item||typeof item!=='object'||!('link'in item)||typeof item.link!=='string')return [];
  let url:URL;try{url=new URL(item.link)}catch{return []}
  if(!['https:','http:'].includes(url.protocol))return [];
  const entry=item as {title?:unknown;snippet?:unknown;date?:unknown};
  const content=typeof entry.snippet==='string'?entry.snippet.trim().slice(0,900):'';
  if(!content)return [];
  return [{title:typeof entry.title==='string'?entry.title.slice(0,160):url.hostname,url:url.href,content,publishedDate:typeof entry.date==='string'?entry.date.slice(0,40):null}];
 }).slice(0,5);
}

export async function searchStockContext(symbol:string,name:string,sector:string|null):Promise<WebSearch>{
 const key=process.env.SERPER_API_KEY;
 if(!key)return {status:'unavailable',sources:[]};
 try{
  const response=await fetch('https://google.serper.dev/search',{method:'POST',headers:{'Content-Type':'application/json','X-API-KEY':key},body:JSON.stringify({q:`${name} ${symbol} latest earnings industry outlook ${sector||''} official report`,num:5}),signal:AbortSignal.timeout(10000),cache:'no-store'});
  if(!response.ok)return {status:'unavailable',sources:[]};
  const sources=parseSerperResults(await response.json());
  return {status:sources.length?'available':'unavailable',sources};
 }catch{return {status:'unavailable',sources:[]}}
}
