import { nvidiaLanguageForPath } from '@/lib/public-seo';
import {NextResponse, type NextRequest} from 'next/server';

export function proxy(request:NextRequest){
 const nonce=btoa(crypto.randomUUID());
 const supabaseOrigin=process.env.NEXT_PUBLIC_SUPABASE_URL?new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).origin:'';
 const googleSignInPage=request.nextUrl.pathname==='/login'||request.nextUrl.pathname==='/signup';
 const turnstile=process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?' https://challenges.cloudflare.com':'';
 const scriptSource=`'self' 'nonce-${nonce}' 'strict-dynamic'${googleSignInPage?' https://accounts.google.com/gsi/client':''}${turnstile}${process.env.NODE_ENV==='development'?" 'unsafe-eval'":''}`;
 const frameSources=`${googleSignInPage?'https://accounts.google.com/gsi/':''}${turnstile}`.trim();
 const policy=[
  "default-src 'self'",
  `script-src ${scriptSource}`,
  `style-src 'self' 'unsafe-inline'${googleSignInPage?' https://accounts.google.com/gsi/style':''}`,
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  `connect-src 'self' blob: ${supabaseOrigin} wss://streamer.finance.yahoo.com${googleSignInPage?' https://accounts.google.com/gsi/':''}`,
  ...(frameSources?[`frame-src ${frameSources}`]:[]),
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
  ...(process.env.NODE_ENV==='development'?[]:["upgrade-insecure-requests"]),
 ].join('; ');
 const requestHeaders=new Headers(request.headers);
 const language = nvidiaLanguageForPath(request.nextUrl.pathname);
 if (language) requestHeaders.set('x-toppick-language', language);
 else requestHeaders.delete('x-toppick-language');
 requestHeaders.set('x-nonce',nonce);
 requestHeaders.set('Content-Security-Policy',policy);
 const response=NextResponse.next({request:{headers:requestHeaders}});
 response.headers.set('Content-Security-Policy',policy);
 if (/^\/(account|settings|auth)(\/|$)/.test(request.nextUrl.pathname)) {
  response.headers.set('X-Robots-Tag', 'noindex');
 }
 return response;
}

export const config={matcher:[{source:'/((?!api|_next/static|_next/image|favicon.ico).*)',missing:[{type:'header',key:'next-router-prefetch'},{type:'header',key:'purpose',value:'prefetch'}]}]};
