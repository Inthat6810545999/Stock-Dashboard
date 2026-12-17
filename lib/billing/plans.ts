export const membershipPlans={
 monthly:{amountThb:199,amountMinor:19900,usdMinor:599,interval:'month',label:'Monthly membership'},
 yearly:{amountThb:1990,amountMinor:199000,usdMinor:5999,interval:'year',label:'Annual membership'},
} as const;

export type MembershipPlan=keyof typeof membershipPlans;

export type BillingCurrency='thb'|'usd';

export function billingCurrency(headers:Pick<Headers,'get'>):BillingCurrency{
 const country=headers.get('x-vercel-ip-country')?.trim().toUpperCase();
 return country && /^[A-Z]{2}$/.test(country) && !['TH','XX'].includes(country)?'usd':'thb';
}

export function priceMinor(plan:MembershipPlan,currency:BillingCurrency){
 const price=membershipPlans[plan];
 return currency==='usd'?price.usdMinor:price.amountMinor;
}

export function formatPrice(minor:number,currency:BillingCurrency){
 return new Intl.NumberFormat('en-US',{style:'currency',currency,currencyDisplay:'narrowSymbol',minimumFractionDigits:currency==='thb'&&minor%100===0?0:2}).format(minor/100);
}

export function checkoutItem(plan:MembershipPlan,currency:BillingCurrency,priceId:string,product:string){
 if(currency==='thb')return {price:priceId,quantity:1};
 return {price_data:{product,currency,unit_amount:priceMinor(plan,currency),recurring:{interval:membershipPlans[plan].interval}},quantity:1};
}

// Inline prices are archived by Stripe, so validate their terms rather than their active flag.
export function matchesUsdSubscription(plan:MembershipPlan,productId:string,price:{
 product:string|{id:string};currency:string;unit_amount:number|null;
 recurring:{interval:string;interval_count:number;usage_type:string}|null;
}){
 return (typeof price.product==='string'?price.product:price.product.id)===productId &&
  price.currency==='usd' && price.unit_amount===priceMinor(plan,'usd') &&
  price.recurring?.interval===membershipPlans[plan].interval && price.recurring.interval_count===1 && price.recurring.usage_type==='licensed';
}

export function scheduledForPeriodEnd(cancelAtPeriodEnd:boolean,cancelAt:number|null,currentPeriodEnd:number|null){
 return cancelAtPeriodEnd||(cancelAt!==null&&currentPeriodEnd!==null&&cancelAt===currentPeriodEnd);
}

export function matchesMembershipPrice(plan:MembershipPlan,price:{active:boolean;type:string;currency:string;unit_amount:number|null;recurring:{interval:string}|null}){
 const expected=membershipPlans[plan];
 return price.active&&price.type==='recurring'&&price.currency==='thb'&&price.unit_amount===expected.amountMinor&&price.recurring?.interval===expected.interval;
}

export function stripeCheckoutKeyAllowed(secretKey:string|undefined,deploymentEnvironment:string|undefined,liveChargingEnabled:boolean){
 if(!stripeKeyMatchesDeployment(secretKey,deploymentEnvironment))return false;
 return deploymentEnvironment!=='production'||liveChargingEnabled;
}

export function stripeKeyMatchesDeployment(secretKey:string|undefined,deploymentEnvironment:string|undefined){
 if(deploymentEnvironment==='production')return Boolean(secretKey?.startsWith('sk_live_')||secretKey?.startsWith('rk_live_'));
 return Boolean(secretKey?.startsWith('sk_test_')||secretKey?.startsWith('rk_test_'));
}

export function stripeSecretForDeployment(liveKey:string|undefined,testKey:string|undefined,deploymentEnvironment:string|undefined){
 return deploymentEnvironment==='production'?liveKey:testKey;
}

export function stripeEventMatchesDeployment(eventIsLive:boolean,deploymentEnvironment:string|undefined){
 return eventIsLive===(deploymentEnvironment==='production');
}
