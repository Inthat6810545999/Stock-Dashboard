import 'server-only';
import {getAdmin} from '@/lib/billing/server';

type Operation='analysis'|'translation';
type LimitResult={allowed:true}|{allowed:false;retryAfter:number}|{allowed:false;unavailable:true};

export async function consumeAiRateLimit(userId:string,operation:Operation,seconds:number):Promise<LimitResult>{
 const admin=getAdmin();
 if(!admin)return {allowed:false,unavailable:true};
 const {data,error}=await admin.rpc('consume_ai_request_limit',{
  p_user_id:userId,p_operation:operation,p_cooldown_seconds:seconds,
 });
 const row=Array.isArray(data)?data[0]:null;
 if(error||data?.length!==1||typeof row?.allowed!=='boolean')return {allowed:false,unavailable:true};
 if(row.allowed)return {allowed:true};
 return {allowed:false,retryAfter:Math.max(1,Number(row.retry_after_seconds)||1)};
}
