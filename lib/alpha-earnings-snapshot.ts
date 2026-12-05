import snapshot from '@/data/alpha-earnings-us.json';
import type {CorporateEvent} from './corporate-events';
import type {AlphaHistory} from './alpha-earnings';
import {liveMarketSnapshot} from './live-market-snapshot';

type StoredEarnings={updatedAt:number;events:CorporateEvent[]};
type StoredSnapshot={symbols:Record<string,StoredEarnings>};
const bundled=snapshot as StoredSnapshot;
const maxAge=600*86400000;

/** Daily GitHub Action snapshot, refreshed without deploying application code. */
export async function getStoredAlphaEarnings(symbol:string,now=Date.now()):Promise<AlphaHistory>{
 const stored=await liveMarketSnapshot('alpha-earnings-us.json',bundled,3600);
 const entry=stored.symbols[symbol];
 if(!entry)return {events:[],earnings:'unavailable'};
 const events=Array.isArray(entry.events)?entry.events:[];
 const age=now-entry.updatedAt;
 return {events,earnings:!events.length?'empty':age>maxAge?'stale':'available'};
}
