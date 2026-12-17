import test from 'node:test';
import assert from 'node:assert/strict';
import {billingCurrency,checkoutItem,formatPrice,priceMinor,matchesUsdSubscription} from '../lib/billing/plans.ts';

test('region is independent of language and missing location retains Thai pricing',()=>{
 for(const [country,currency] of [['TH','thb'],['th','thb'],['US','usd'],['SG','usd'],['JP','usd'],['','thb'],['XX','thb']]){
  const headers=new Headers({'accept-language':'th','x-vercel-ip-country':country});
  assert.equal(billingCurrency(headers),currency);
 }
 assert.equal(billingCurrency(new Headers()),'thb');
});

test('both billing periods use exact minor units and annual savings',()=>{
 for(const [currency,month,year,save] of [['thb','฿199','฿1,990','฿398'],['usd','$5.99','$59.99','$11.89']]){
  const m=priceMinor('monthly',currency),y=priceMinor('yearly',currency);
  assert.equal(formatPrice(m,currency),month);
  assert.equal(formatPrice(y,currency),year);
  assert.equal(formatPrice(m*12-y,currency),save);
 }
});

test('Thai price IDs stay intact and USD checkout matches only the intended recurring product',()=>{
 for(const [plan,interval,amount] of [['monthly','month',599],['yearly','year',5999]]){
  assert.deepEqual(checkoutItem(plan,'thb','price_th','prod'),{price:'price_th',quantity:1});
  const item=checkoutItem(plan,'usd','price_th','prod');
  assert.deepEqual(item,{quantity:1,price_data:{product:'prod',currency:'usd',unit_amount:amount,recurring:{interval}}});
  const price={...item.price_data,active:false,recurring:{interval,interval_count:1,usage_type:'licensed'}};
  assert.ok(matchesUsdSubscription(plan,'prod',price));
  for(const change of [{currency:'thb'},{unit_amount:amount-1},{product:'other'},{recurring:null},{recurring:{...price.recurring,interval_count:2}}]){
   assert.equal(matchesUsdSubscription(plan,'prod',{...price,...change}),false);
  }
 }
});
