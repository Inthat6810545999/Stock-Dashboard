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

export function lockedGainers(rows: readonly {percent:number}[]) {
  return rows.slice(0, 5).map((row, index) => rankPreview(false, index, 'daily', row.percent));
}
