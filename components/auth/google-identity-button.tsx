'use client';

import {useEffect,useRef,useState} from 'react';
import Script from 'next/script';

type CredentialResponse={credential?:string};
type GoogleIdentity={accounts:{id:{initialize(options:{client_id:string;callback:(response:CredentialResponse)=>void;nonce:string}):void;renderButton(element:HTMLElement,options:{type:'standard';theme:'outline';size:'medium';locale:'th'|'en';text:'continue_with';shape:'rectangular';logo_alignment:'center';width:number}):void}}};
declare global {interface Window {google?:GoogleIdentity}}

const clientId=process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

async function createNonce(){
 const nonce=btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32))));
 const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(nonce));
 const hashedNonce=Array.from(new Uint8Array(hash),byte=>byte.toString(16).padStart(2,'0')).join('');
 return {nonce,hashedNonce};
}

export function GoogleIdentityButton({onCredential,onError}:{onCredential:(token:string,nonce:string)=>void;onError:()=>void}){
 const container=useRef<HTMLDivElement>(null);
 const [ready,setReady]=useState(false);
 useEffect(()=>{
  if(!ready||!clientId||!container.current||!window.google)return;
  let active=true;
  const target=container.current;
  let languageObserver:MutationObserver|undefined;
  let resizeObserver:ResizeObserver|undefined;
  target.replaceChildren();
  void createNonce().then(({nonce,hashedNonce})=>{
   if(!active||!window.google)return;
   window.google.accounts.id.initialize({client_id:clientId,nonce:hashedNonce,callback:response=>{
    if(!active)return;
    if(response.credential)onCredential(response.credential,nonce);
    else onError();
   }});
   let renderedLocale:string|undefined;
   let renderedWidth=0;
   const renderButton=()=>{
    const locale=document.documentElement.lang==='th'?'th':'en';
    const width=Math.min(400,target.clientWidth);
    if(!width||(locale===renderedLocale&&width===renderedWidth))return;
    renderedLocale=locale;
    renderedWidth=width;
    target.replaceChildren();
    window.google?.accounts.id.renderButton(target,{
     type:'standard',theme:'outline',size:'medium',locale,text:'continue_with',
     shape:'rectangular',logo_alignment:'center',width,
    });
   };
   renderButton();
   languageObserver=new MutationObserver(renderButton);
   languageObserver.observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
   resizeObserver=new ResizeObserver(renderButton);
   resizeObserver.observe(target);
  }).catch(()=>{if(active)onError()});
  return()=>{active=false;languageObserver?.disconnect();resizeObserver?.disconnect();target.replaceChildren()};
 },[ready,onCredential,onError]);
 return <><div className="google-login-container" ref={container} aria-label="Continue with Google">
  {!clientId&&<span>Google sign-in is unavailable</span>}
 </div>{clientId&&<Script src="https://accounts.google.com/gsi/client" strategy="afterInteractive" onReady={()=>setReady(true)} onError={onError}/>}</>;
}
