type AnnualRow={date:Date|string;periodType?:string;totalRevenue?:number;netIncome?:number;costOfRevenue?:number;freeCashFlow?:number;operatingCashFlow?:number};

export type AnnualFinancials={periodEnd:string;revenue:number|null;netIncome:number|null;netMarginFraction:number|null;freeCashFlow:number|null;operatingCashFlow:number|null;costOfRevenue:number|null};

function finite(value:unknown):number|null{return typeof value==='number'&&Number.isFinite(value)?value:null}

export function latestAnnualFinancials(rows:AnnualRow[]):AnnualFinancials|null{
 return annualFinancialHistory(rows,1)[0]??null;
}

export function annualFinancialHistory(rows:AnnualRow[],limit=4):AnnualFinancials[]{
 return rows.filter(row=>row.periodType==='12M'&&Number.isFinite(new Date(row.date).getTime()))
  .sort((a,b)=>new Date(b.date).getTime()-new Date(a.date).getTime())
  .filter(row=>[row.totalRevenue,row.netIncome,row.freeCashFlow,row.costOfRevenue].some(value=>finite(value)!==null))
  .slice(0,limit).map(annual=>{
   const revenue=finite(annual.totalRevenue),netIncome=finite(annual.netIncome);
   return {periodEnd:new Date(annual.date).toISOString().slice(0,10),revenue,netIncome,netMarginFraction:revenue!==null&&revenue>0&&netIncome!==null?netIncome/revenue:null,freeCashFlow:finite(annual.freeCashFlow),operatingCashFlow:finite(annual.operatingCashFlow),costOfRevenue:finite(annual.costOfRevenue)};
  });
}
