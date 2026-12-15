import YahooFinance from 'yahoo-finance2';
import {newsQuote,quoteBatchSize,validNewsTicker,type NewsQuote,type NewsQuotes} from '@/lib/news-quotes';

const yahoo=new YahooFinance({
  suppressNotices:['yahooSurvey'],
  fetch:(input,init={})=>fetch(input,{...init,signal:AbortSignal.timeout(5000)}),
});
const cache=new Map<string,{expires:number;quote:NewsQuote}>();

export async function GET(request:Request) {
  const symbols=[...new Set((new URL(request.url).searchParams.get('symbols')||'').split(','))];
  if(symbols.length>quoteBatchSize||!symbols.every(validNewsTicker))
    return Response.json({error:'Invalid ticker list'},{status:400});
  const quotes:NewsQuotes={};
  const missing=symbols.filter(symbol=>{
    const entry=cache.get(symbol);
    if(!entry || entry.expires<=Date.now()) return true;
    quotes[symbol]=entry.quote;
    return false;
  });
  if(missing.length){
    try {
      const rows=await yahoo.quote(missing,{fields:[
        'symbol','marketState','regularMarketChangePercent','regularMarketTime',
        'preMarketChangePercent','preMarketTime','postMarketChangePercent','postMarketTime',
      ]},{validateResult:false});
      for(const row of rows){
        if(!missing.includes(row.symbol)) continue;
        const quote=newsQuote(row);
        quotes[row.symbol]=quote;
        if(cache.size>=512) cache.delete(cache.keys().next().value!);
        cache.set(row.symbol,{expires:Date.now()+30000,quote});
      }
    } catch {
      // Quotes are optional. Keep cached results available during a provider outage.
    }
  }
  return Response.json({quotes},{headers:{'Cache-Control':'private, no-store'}});
}
