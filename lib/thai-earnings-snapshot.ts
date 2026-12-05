import snapshot from '@/data/alpha-earnings-th.json';
import type {CorporateEvent} from './corporate-events';
import type {ThaiEarnings} from './thai-set-earnings';
import {liveMarketSnapshot} from './live-market-snapshot';

type StoredEvent=CorporateEvent&{newsId?:string};
type StoredSnapshot={updatedAt:number|null;symbols:Record<string,{events:StoredEvent[]}>};
const bundled=snapshot as StoredSnapshot;
const staleAfter=3*86400000;

/** Snapshot of SET investor alerts accumulated by the daily repository workflow. */
export async function getStoredThaiEarnings(symbol:string,now=Date.now()):Promise<ThaiEarnings>{
 const stored=await liveMarketSnapshot('alpha-earnings-th.json',bundled,3600);
 if(!stored.updatedAt)return {events:[],status:'unavailable'};
 const entry=stored.symbols[symbol];
 const events=(entry?.events??[]).map(event=>Object.fromEntries(Object.entries(event).filter(([key])=>key!=='newsId')) as CorporateEvent);
 const stale=now-stored.updatedAt>staleAfter;
 return {events,status:stale?'stale':events.length?'available':'empty'};
}
