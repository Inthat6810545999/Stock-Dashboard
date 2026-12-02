import test from 'node:test';
import assert from 'node:assert/strict';
import {annualFinancialHistory,latestAnnualFinancials} from '../lib/toppick-ai-financials.ts';

test('selects the latest annual statement and calculates net margin',()=>{
 const result=latestAnnualFinancials([
  {date:'2025-12-31',periodType:'12M',totalRevenue:200,netIncome:40,freeCashFlow:25,costOfRevenue:90},
  {date:'2026-03-31',periodType:'3M',totalRevenue:80,netIncome:8},
  {date:'2024-12-31',periodType:'12M',totalRevenue:100,netIncome:10}
 ]);
 assert.deepEqual(result,{periodEnd:'2025-12-31',revenue:200,netIncome:40,netMarginFraction:.2,freeCashFlow:25,operatingCashFlow:null,costOfRevenue:90});
});

test('does not invent missing values or divide by zero',()=>{
 const result=latestAnnualFinancials([{date:'2025-12-31',periodType:'12M',totalRevenue:0,netIncome:10,freeCashFlow:NaN}]);
 assert.equal(result?.netMarginFraction,null);
 assert.equal(result?.freeCashFlow,null);
 assert.equal(result?.costOfRevenue,null);
 assert.equal(latestAnnualFinancials([]),null);
});

test('deep history keeps dated annual periods in descending order',()=>{
 const rows=[
  {date:'2023-12-31',periodType:'12M',totalRevenue:100,netIncome:10},
  {date:'2025-12-31',periodType:'12M',totalRevenue:200,netIncome:30},
  {date:'2025-09-30',periodType:'3M',totalRevenue:70},
  {date:'2024-12-31',periodType:'12M',totalRevenue:150,netIncome:20}
 ];
 assert.deepEqual(annualFinancialHistory(rows,3).map(row=>row.periodEnd),['2025-12-31','2024-12-31','2023-12-31']);
 assert.equal(annualFinancialHistory(rows,2).length,2);
});
