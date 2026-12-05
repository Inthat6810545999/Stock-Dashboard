const base='https://raw.githubusercontent.com/Inthat6810545999/Stock-Dashboard/main/data/';
const files=['must-watch-us.json','must-watch-th.json','alpha-earnings-us.json','alpha-earnings-th.json'] as const;
type SnapshotFile=typeof files[number];

/** Read the current GitHub Action snapshot without requiring a Vercel rebuild. */
export async function liveMarketSnapshot<T>(file:SnapshotFile,fallback:T,revalidate:number):Promise<T>{
 if(process.env.VERCEL!=='1')return fallback;
 try{
  const response=await fetch(base+file,{next:{revalidate},signal:AbortSignal.timeout(8000)});
  if(!response.ok)throw Error(`Snapshot HTTP ${response.status}`);
  const value:unknown=await response.json();
  if(!value||typeof value!=='object'||Array.isArray(value))throw Error('Invalid snapshot');
  const record=value as Record<string,unknown>;
  const valid=file.startsWith('must-watch-')
   ?Array.isArray(record.priceGainers)&&typeof record.updatedAt==='number'
   :record.symbols!==null&&typeof record.symbols==='object'&&!Array.isArray(record.symbols);
  if(!valid)throw Error('Invalid snapshot shape');
  return value as T;
 }catch(error){
  console.error(`Live market snapshot ${file} unavailable:`,error);
  return fallback;
 }
}
