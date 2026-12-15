export type NewsQuote = {
  percent: number | null;
  session: 'regular' | 'pre' | 'post';
  time: number | null;
};
export type NewsQuotes = Record<string, NewsQuote>;
export const quoteBatchSize = 32;

// Related instruments include foreign listings, futures, currencies and indices.
export function validNewsTicker(value:unknown):value is string {
  return typeof value==='string' && /^\^?[A-Z0-9][A-Z0-9.-]{0,17}(?:=[A-Z]{1,3})?$/.test(value);
}

export function articleTickers(symbol:string, related:unknown):string[] {
  const tickers=Array.isArray(related)?related.filter(validNewsTicker):[];
  return [...new Set([symbol,...tickers])];
}

type QuoteTime=Date | number | string;
type YahooQuote = {
  marketState?:string;
  regularMarketChangePercent?:number;
  regularMarketTime?:QuoteTime;
  preMarketChangePercent?:number;
  preMarketTime?:QuoteTime;
  postMarketChangePercent?:number;
  postMarketTime?:QuoteTime;
};

function timestamp(t?:QuoteTime) {
  const value=typeof t==='number' ? (t<1e12?t*1000:t) : t ? new Date(t).getTime() : NaN;
  return Number.isFinite(value)&&value>0?value:null;
}

export function newsQuote(q:YahooQuote):NewsQuote {
  const time=timestamp(q.regularMarketTime);
  const session=q.marketState==='PRE'?'pre':q.marketState==='POST'?'post':null;
  if(session){
    const percent=q[`${session}MarketChangePercent`];
    const extended=timestamp(q[`${session}MarketTime`]);
    if(extended && extended>(time??0) && typeof percent==='number' && Number.isFinite(percent))
      return {percent,session,time:extended};
  }
  const percent=q.regularMarketChangePercent;
  return {percent:typeof percent==='number'&&Number.isFinite(percent)?percent:null,session:'regular',time};
}

export function formatMove(percent:number|null) {
  if(percent===null || !Number.isFinite(percent)) return '—';
  const rounded=Number(percent.toFixed(2));
  return (rounded>0?'+':'')+rounded.toFixed(2)+'%';
}
