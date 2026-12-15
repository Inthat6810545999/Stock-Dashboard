import type {WatchResult} from './must-watch';
export type RankKind='daily'|'annual'|'growth';
export type RankPreview={rank:number;kind:RankKind;percent:string};

// Only the rank and its public metric are needed by locked cards and dialogs.
export function rankPreview(premium:boolean,index:number,kind:RankKind,value:number):RankPreview|null {
  if(premium||index<0||index>=5)return null;
  const growth=kind==='growth';
  const digits=growth?1:2;
  const number=growth?value*100:value;
  const percent=Number.isFinite(number)
    ? number.toLocaleString('en-US',{minimumFractionDigits:digits,maximumFractionDigits:digits,
        signDisplay:'exceptZero',useGrouping:!growth})+'%'
    : '—';
  return {rank:index+1,kind,percent};
}

// Return only the public metric for hidden ranks. Never spread the full
// snapshot here: candidate pools and size bands also contain stock identities.
export function freeRankings(result: WatchResult) {
  const daily = result.todayGainers ?? [];
  const annual = result.priceGainers ?? [];
  return {
    locked: {
      daily: daily.slice(0, 5).map(row => row.percent),
      annual: annual.slice(0, 5).map(row => row.percent),
      growth: result.items.slice(0, 5).map(row => row.salesGrowth),
      allSizes: result.allSizes.slice(0, 5).map(row => row.salesGrowth),
    },
    todayGainers: daily.slice(5, 10),
    priceGainers: annual.slice(5, 10),
    items: result.items.slice(5, 10),
    allSizes: result.allSizes.slice(5, 10),
    todayScan: result.todayScan,
    todayGainersUpdatedAt: result.todayGainersUpdatedAt,
    priceScan: result.priceScan,
    scan: result.scan,
    activeScan: result.activeScan,
    updatedAt: result.updatedAt,
  };
}
