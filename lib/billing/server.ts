import 'server-only';
import {createClient, type User} from '@supabase/supabase-js';
import Stripe from 'stripe';
import {stripeCheckoutKeyAllowed,stripeKeyMatchesDeployment,stripeSecretForDeployment} from './plans';
import {hasComplimentaryEntitlement,hasMembershipEntitlement} from './entitlements';

export const privateHeaders={'Cache-Control':'private, no-store'};
export function json(body:unknown,status=200){return Response.json(body,{status,headers:privateHeaders})}

export async function getSignedInUser(request:Request):Promise<{user:User;token:string;url:string;key:string}|{response:Response}>{
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
 const key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
 if(!url||!key)return {response:json({error:'Account services are temporarily unavailable.'},503)};
 const token=request.headers.get('authorization')?.match(/^Bearer ([^\s]+)$/i)?.[1];
 if(!token)return {response:json({error:'Sign in to continue.'},401)};
 const client=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false},global:{headers:{Authorization:`Bearer ${token}`}}});
 const {data,error}=await client.auth.getUser(token);
 if(error||!data.user)return {response:json({error:'Your session is no longer valid. Please sign in again.'},401)};
 return {user:data.user,token,url,key};
}

export function getStripe(){
 const secret=stripeSecretKey();
 if(!secret||!stripeKeyMatchesDeployment(secret,process.env.VERCEL_ENV))return null;
 return new Stripe(secret);
}

export function stripeSecretKey(){
 return stripeSecretForDeployment(process.env.STRIPE_LIVE_SECRET_KEY,process.env.STRIPE_SECRET_KEY,process.env.VERCEL_ENV);
}

export function getAdmin(url=process.env.NEXT_PUBLIC_SUPABASE_URL){
 const key=process.env.SUPABASE_SECRET_KEY||process.env.SUPABASE_SERVICE_ROLE_KEY;
 if(!url||!key)return null;
 return createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
}

export async function getComplimentaryGrant(userId:string){
 const admin=getAdmin();
 if(!admin)return {grant:null,error:true} as const;
 const {data,error}=await admin.from('premium_access_grants').select('expires_at,revoked_at').eq('user_id',userId).maybeSingle();
 return {grant:data,error:Boolean(error)};
}

export async function hasPremiumAccess(userId:string){
 const admin=getAdmin();
 if(!admin)return {access:false,error:true} as const;
 const {data,error}=await admin.from('subscriptions').select('status,current_period_end,billing_attention_required')
  .eq('user_id',userId).eq('stripe_livemode',process.env.VERCEL_ENV==='production').eq('status','active').limit(10);
 if(error)return {access:false,error:true} as const;
 if(data?.some(row=>hasMembershipEntitlement(row)))return {access:true,error:false} as const;
 const {grant,error:grantError}=await getComplimentaryGrant(userId);
 return {access:hasComplimentaryEntitlement(grant),error:grantError} as const;
}

export function premiumRequired(){return process.env.BILLING_PREMIUM_ACCESS_ENABLED==='true'}

export function checkoutReady(plan?:'monthly'|'yearly',email?:string){
 const priceId=plan==='yearly'?process.env.STRIPE_PRICE_YEARLY:process.env.STRIPE_PRICE_MONTHLY;
 const pilotEmail=process.env.BILLING_PILOT_EMAIL?.trim().toLowerCase();
 const audienceReady=premiumRequired()||Boolean(pilotEmail&&email&&email.toLowerCase()===pilotEmail);
 return Boolean(priceId&&getAdmin()&&process.env.STRIPE_WEBHOOK_SECRET&&audienceReady&&
  process.env.BILLING_CHECKOUT_ENABLED==='true'&&stripeCheckoutKeyAllowed(stripeSecretKey(),process.env.VERCEL_ENV,process.env.BILLING_LIVE_CHARGING_ENABLED==='true'));
}

export function sameOriginJsonRequest(request:Request){
 return request.headers.get('origin')===new URL(request.url).origin&&Boolean(request.headers.get('content-type')?.toLowerCase().startsWith('application/json'));
}

export function epochToIso(seconds:number|null|undefined){return seconds?new Date(seconds*1000).toISOString():null}

export function subscriptionPlan(priceIds:string[]):'monthly'|'yearly'|null{
 if(priceIds.length!==1)return null;
 if(priceIds[0]===process.env.STRIPE_PRICE_MONTHLY)return 'monthly';
 if(priceIds[0]===process.env.STRIPE_PRICE_YEARLY)return 'yearly';
 return null;
}
