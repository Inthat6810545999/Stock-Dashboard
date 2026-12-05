import us from '@/data/must-watch-us.json';
import th from '@/data/must-watch-th.json';
import {getSignedInUser,json} from '@/lib/billing/server';
// Daily scanner publishes durable snapshots. Page requests never fan out across a market.
export async function GET(request:Request){
 const auth=await getSignedInUser(request);
 if('response' in auth)return auth.response;
 const market=new URL(request.url).searchParams.get('market')||'us';
 if(market!=='us'&&market!=='th')return json({error:'Invalid market.'},400);
 const result=market==='th'?th:us;
 return json({...result,stale:!result.updatedAt||Date.now()-result.updatedAt>36*3600000});
}
