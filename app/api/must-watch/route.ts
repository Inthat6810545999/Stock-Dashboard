import {freeRankings} from '@/lib/must-watch-preview';
import type {WatchResult} from '@/lib/must-watch';
import us from '@/data/must-watch-us.json';
import th from '@/data/must-watch-th.json';
import {getSignedInUser,hasPremiumAccess,json,premiumRequired} from '@/lib/billing/server';
import {liveMarketSnapshot} from '@/lib/live-market-snapshot';
// Daily scanner publishes durable snapshots. Page requests never fan out across a market.
export async function GET(request:Request){
 const auth=await getSignedInUser(request);
 if('response' in auth)return auth.response;
 const params=new URL(request.url).searchParams;
 const market=params.get('market')||'us';
 if(market!=='us'&&market!=='th')return json({error:'Invalid market.'},400);
 const preview=params.get('view')==='locked';
 if(!preview&&premiumRequired()){
  const entitlement=await hasPremiumAccess(auth.user.id);
  if(entitlement.error)return json({error:'Membership access could not be checked.'},503);
  if(!entitlement.access)return json({error:'Premium membership is required for Must Watch.',upgradeUrl:'/pricing'},403);
 }

 const result=market==='th'?await liveMarketSnapshot('must-watch-th.json',th as unknown as WatchResult,60):await liveMarketSnapshot('must-watch-us.json',us as unknown as WatchResult,60);
 const snapshot=preview?freeRankings(result as WatchResult):result;
 return json({...snapshot,stale:!result.updatedAt||Date.now()-result.updatedAt>36*3600000});
}
