import {createHash,randomBytes} from 'node:crypto';
import {createClient} from '@supabase/supabase-js';
import {NextRequest,NextResponse} from 'next/server';

const origin='https://www.toppickstock.com';
const redirectUri=origin+'/auth/callback';
const cookieName='__Host-toppick-google-oauth';
const cookieOptions={httpOnly:true,secure:true,sameSite:'lax',path:'/'} as const;
const randomValue=()=>randomBytes(32).toString('base64url');
const hash=(value:string)=>createHash('sha256').update(value);
const json=(body:object,status=200)=>NextResponse.json(body,{
  status,headers:{'Cache-Control':'no-store'},
});

export async function POST(request:NextRequest){
  if(request.headers.get('origin')!==origin)return json({},403);
  const clientId=process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  const clientSecret=process.env.GOOGLE_OAUTH_CLIENT_SECRET;
  const supabaseUrl=process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if(!clientId||!clientSecret||!supabaseUrl||!supabaseKey)return json({},503);

  const input=await request.json().catch(()=>null);
  const body=input&&typeof input==='object'?input as Record<string,unknown>:null;
  if(body?.action==='start'){
    const turnstileSecret=process.env.TURNSTILE_SECRET_KEY;
    if(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY||turnstileSecret){
      if(!turnstileSecret)return json({},500);
      if(typeof body.captchaToken!=='string'||!body.captchaToken||body.captchaToken.length>2048)return json({},400);
      try{
        const verification=await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{
          method:'POST',body:new URLSearchParams({secret:turnstileSecret,response:body.captchaToken}),
          cache:'no-store',signal:AbortSignal.timeout(8000),
        });
        const result=verification.ok?await verification.json():null;
        if(!result||typeof result!=='object'||!('success' in result)||result.success!==true||
          !('hostname' in result)||result.hostname!==new URL(origin).hostname||
          !('action' in result)||result.action!=='google_sign_in')return json({},422);
      }catch{
        return json({},502);
      }
    }
    const state='google.'+randomValue();
    const verifier=randomValue();
    const nonce=randomValue();
    const url=new URL('https://accounts.google.com/o/oauth2/v2/auth');
    url.search=new URLSearchParams({
      client_id:clientId,redirect_uri:redirectUri,response_type:'code',
      scope:'openid email profile',prompt:'select_account',state,
      nonce:hash(nonce).digest('hex'),code_challenge:hash(verifier).digest('base64url'),
      code_challenge_method:'S256',
    }).toString();
    const response=json({url:url.toString()});
    response.cookies.set(cookieName,[state,verifier,nonce].join(':'),{...cookieOptions,maxAge:600});
    return response;
  }

  if(body?.action!=='exchange'||typeof body.code!=='string'||typeof body.state!=='string')return json({},400);
  const [state,verifier,nonce]=request.cookies.get(cookieName)?.value.split(':')??[];
  if(!state||state!==body.state||!verifier||!nonce)return json({},400);

  function finish(body:object,status=200){
    const response=json(body,status);
    response.cookies.set(cookieName,'',{...cookieOptions,maxAge:0});
    return response;
  }

  try{
    const response=await fetch('https://oauth2.googleapis.com/token',{
      method:'POST',body:new URLSearchParams({
        code:body.code,client_id:clientId,client_secret:clientSecret,
        redirect_uri:redirectUri,grant_type:'authorization_code',code_verifier:verifier,
      }),cache:'no-store',signal:AbortSignal.timeout(10000),
    });
    if(!response.ok)return finish({},502);
    const payload=await response.json();
    const token=payload&&typeof payload==='object'&&'id_token' in payload?payload.id_token:null;
    if(typeof token!=='string')return finish({},502);
    const supabase=createClient(supabaseUrl,supabaseKey,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
    const {data,error}=await supabase.auth.signInWithIdToken({provider:'google',token,nonce});
    if(error||!data.session)return finish({},401);
    return finish({access_token:data.session.access_token,refresh_token:data.session.refresh_token});
  }catch{
    return finish({},502);
  }
}
