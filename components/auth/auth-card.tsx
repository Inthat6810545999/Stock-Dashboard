'use client';
import {LoadingMark} from '@/components/ui/journal-loading';
import {useCallback,useEffect,useRef,useState} from 'react';
import Link from 'next/link';
import {afterLogin} from '@/lib/billing/return-path';
import {useRouter} from 'next/navigation';
import {ArrowLeft,CheckCircle2,CircleAlert} from 'lucide-react';
import {policyVersion} from '@/lib/legal';
import {getSupabaseBrowserClient,setRememberMePreference} from '@/lib/supabase-browser';
import {GoogleIdentityButton} from './google-identity-button';

declare global {
  interface Window {
    turnstile?: {
      render: (container: HTMLElement, options: {
        sitekey: string; action: string; callback: (token:string)=>void;
        'error-callback': ()=>void; 'expired-callback': ()=>void;
        'timeout-callback': ()=>void; 'unsupported-callback': ()=>void;
      })=>string;
      reset: (widgetId?:string)=>void;
      remove: (widgetId:string)=>void;
    };
  }
}

function GoogleMark(){return <svg aria-hidden="true" viewBox="0 0 48 48" width="20" height="20"><path fill="#4285F4" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5.1h6.7c3.9-3.6 6-8.8 6-15Z"/><path fill="#34A853" d="M24 44c5.5 0 10.1-1.8 13.5-4.8l-6.7-5.1c-1.8 1.2-4 1.9-6.8 1.9-5.2 0-9.6-3.5-11.2-8.2H5.9v5.2A20 20 0 0 0 24 44Z"/><path fill="#FBBC05" d="M12.8 27.8a12 12 0 0 1 0-7.6V15H5.9a20 20 0 0 0 0 18Z"/><path fill="#EA4335" d="M24 12.1c3 0 5.7 1 7.8 3.1l5.9-5.9A19.7 19.7 0 0 0 24 4 20 20 0 0 0 5.9 15l6.9 5.2c1.6-4.7 6-8.1 11.2-8.1Z"/></svg>}

export function AuthCard({mode}:{mode:'login'|'signup'}){
  const router=useRouter();
  const siteKey=process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  const captchaContainer=useRef<HTMLDivElement>(null);
  const turnstileId=useRef<string|null>(null);
  const [captchaToken,setCaptchaToken]=useState('');
  const [captchaLoaded,setCaptchaLoaded]=useState(false);
  const [captchaStatus,setCaptchaStatus]=useState<'loading'|'ready'|'failed'>('loading');
  const [useGoogleIdentity,setUseGoogleIdentity]=useState(false);
  const signup=mode==='signup';
  const passwordInput=useRef<HTMLInputElement>(null);
  const [email,setEmail]=useState(''),[password,setPassword]=useState(''),[passwordStep,setPasswordStep]=useState(false),[busy,setBusy]=useState(false),[message,setMessage]=useState(''),[error,setError]=useState('');
  const [passwordError,setPasswordError]=useState('');
  const [rememberMe,setRememberMe]=useState(true);
  useEffect(()=>{
    if(!siteKey||captchaLoaded||useGoogleIdentity)return;
    const timeout=window.setTimeout(()=>setCaptchaStatus('failed'),12_000);
    return()=>window.clearTimeout(timeout);
  },[captchaLoaded,siteKey,useGoogleIdentity]);
  const markCaptchaLoaded=useCallback(()=>{setCaptchaLoaded(true);setCaptchaStatus('ready')},[]);
  const markCaptchaPassed=useCallback((token:string)=>{setCaptchaToken(token);setCaptchaStatus('ready')},[]);
  const markCaptchaExpired=useCallback(()=>{setCaptchaToken('');setCaptchaStatus('ready')},[]);
  const markCaptchaFailed=useCallback(()=>{setCaptchaToken('');setCaptchaStatus('failed')},[]);
  useEffect(()=>{
    if(!siteKey||useGoogleIdentity||!captchaContainer.current)return;
    let mounted=true;
    const renderWidget=()=>{
      if(!mounted||!window.turnstile||!captchaContainer.current)return;
      try{
        turnstileId.current=window.turnstile.render(captchaContainer.current,{
          sitekey:siteKey,action:'google_sign_in',
          callback:markCaptchaPassed,
          'error-callback':markCaptchaFailed,
          'expired-callback':markCaptchaExpired,
          'timeout-callback':markCaptchaFailed,
          'unsupported-callback':markCaptchaFailed,
        });
        markCaptchaLoaded();
      }catch{markCaptchaFailed()}
    };
    const scriptId='cf-turnstile-script';
    let script=document.getElementById(scriptId) as HTMLScriptElement|null;
    const handleScriptError=()=>{if(mounted)markCaptchaFailed()};
    if(window.turnstile)renderWidget();
    else{
      const createScript=!script;
      if(!script){
        script=document.createElement('script');
        script.id=scriptId;
        script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
        script.async=true;
        script.defer=true;
      }
      script.addEventListener('load',renderWidget);
      script.addEventListener('error',handleScriptError);
      if(createScript)document.head.appendChild(script);
    }
    return()=>{
      mounted=false;
      script?.removeEventListener('load',renderWidget);
      script?.removeEventListener('error',handleScriptError);
      if(turnstileId.current&&window.turnstile){
        window.turnstile.remove(turnstileId.current);
        turnstileId.current=null;
      }
    };
  },[siteKey,useGoogleIdentity,markCaptchaLoaded,markCaptchaPassed,markCaptchaExpired,markCaptchaFailed]);
  const googleError=useCallback(()=>setError('Google sign-in could not be completed. Please continue with email.'),[]);
  function resetCaptcha(){
    if(!siteKey)return;
    setCaptchaToken('');
    setCaptchaStatus('ready');
    if(turnstileId.current)window.turnstile?.reset(turnstileId.current);
  }
  const continueWithGoogle=useCallback(async(token:string,nonce:string)=>{
    const shouldRemember=signup||rememberMe;setRememberMePreference(shouldRemember);
    const supabase=getSupabaseBrowserClient(shouldRemember);if(!supabase){setError('Sign-in is temporarily unavailable. Please try again later.');return}
    setBusy(true);setError('');setPasswordError('');setMessage('');
    try{
      const {error}=await supabase.auth.signInWithIdToken({provider:'google',token,nonce});
      if(error)setError(error.status===429?'Too many attempts. Please wait before trying again.':'Google sign-in could not be completed. Please continue with email.');
      else router.replace(afterLogin());
    }catch{
      setError('Google sign-in could not be completed. Please continue with email.');
    }finally{setBusy(false)}
  },[rememberMe,router,signup]);
  async function startGoogleSignIn(){
    setRememberMePreference(signup||rememberMe);
    setBusy(true);setError('');
    const controller=new AbortController();
    const timeout=window.setTimeout(()=>controller.abort(),12_000);
    try{
      const response=await fetch('/api/auth/google',{
        method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'start',captchaToken}),signal:controller.signal,
      });
      if(!siteKey&&(response.status===503||response.status===403)){setUseGoogleIdentity(true);return}
      if(!response.ok)throw new Error('Google sign-in is unavailable');
      const payload=await response.json();
      if(!payload||typeof payload!=='object'||!('url' in payload)||typeof payload.url!=='string')throw new Error('Google sign-in is unavailable');
      window.location.assign(payload.url);
    }catch{googleError();setCaptchaToken('');setCaptchaStatus('ready');if(turnstileId.current)window.turnstile?.reset(turnstileId.current)}
    finally{window.clearTimeout(timeout);setBusy(false)}
  }
  function retrySecurityCheck(){
    if(!captchaLoaded){window.location.reload();return}
    setCaptchaToken('');setCaptchaStatus('ready');if(turnstileId.current)window.turnstile?.reset(turnstileId.current);
  }
  async function continueWithEmail(){
    if(siteKey&&!captchaToken){setError('Complete the security check to continue signing in.');return}
    const shouldRemember=signup||rememberMe;setRememberMePreference(shouldRemember);
    const supabase=getSupabaseBrowserClient(shouldRemember);if(!supabase){setError('Sign-in is temporarily unavailable. Please try again later.');return}
    setBusy(true);setError('');setPasswordError('');setMessage('');
    try{
      const {error}=await supabase.auth.signInWithOtp({email:email.trim(),options:{shouldCreateUser:signup,...(signup?{data:{terms_version:policyVersion,terms_acknowledged_at:new Date().toISOString()}}:{}),emailRedirectTo:`${window.location.origin}/auth/callback`,...(siteKey?{captchaToken}:{})}});
      if(error)setError(error.status===429?'Too many attempts. Please wait before trying again.':'Could not complete sign-in. Please check your email address and try again.');
      else setMessage(signup?'Check your email for a secure link to verify and finish creating your account.':'If this email has an account, check your inbox for a secure sign-in link.');
    }catch{setError('Could not complete sign-in. Please try again.')}finally{if(siteKey&&captchaToken)resetCaptcha();setBusy(false)}
  }
  async function continueWithPassword(){
    if(siteKey&&!captchaToken){setPasswordError('Complete the security check to continue signing in.');return}
    setRememberMePreference(rememberMe);
    const supabase=getSupabaseBrowserClient(rememberMe);if(!supabase){setPasswordError('Sign-in is temporarily unavailable. Please try again later.');return}
    setBusy(true);setError('');setPasswordError('');setMessage('');
    try{
      const {error}=await supabase.auth.signInWithPassword({email:email.trim(),password,...(siteKey?{captchaToken}:{})});
      if(error){resetCaptcha();setPasswordError(error.status===429?'Too many attempts. Please wait before trying again.':'Incorrect email or password. Please check your details and try again.');passwordInput.current?.focus();return}
      resetCaptcha();
      router.replace(afterLogin());
    }catch{resetCaptcha();setPasswordError('Sign-in could not be completed. Please try again.');passwordInput.current?.focus()}
    finally{setBusy(false)}
  }
  function handleEmailSubmit(e:React.FormEvent<HTMLFormElement>){
    e.preventDefault();
    if(siteKey&&!captchaToken){setError('Complete the security check to continue signing in.');return}
    if(signup){void continueWithEmail();return}
    if(!passwordStep){setEmail(email.trim());setPasswordStep(true);setError('');setMessage('');return}
    void continueWithPassword();
  }
  return <main className={`login-page${signup?' login-page--signup':''}`}><section className="login-card">
    <Link className="login-brand" href="/">✦ <span>TOPPICKSTOCK</span></Link>
    <h1>{signup?'Create your TOPPICKSTOCK account':'Log in to TOPPICKSTOCK'}</h1>
    <p className="login-subtitle">{signup?'Create an account to save your watchlist and access it anywhere.':'Save your watchlist and access it anywhere.'}</p>
    {useGoogleIdentity
      ? <GoogleIdentityButton onCredential={continueWithGoogle} onError={googleError}/>
      : <button type="button" className={`google-login${busy?' is-busy':''}`} onClick={startGoogleSignIn} disabled={busy||Boolean(siteKey&&!captchaToken)} aria-busy={busy} aria-describedby={siteKey&&!useGoogleIdentity?'auth-captcha-status':undefined}>{busy?<><LoadingMark inline/> Please wait…</>:<><GoogleMark/>Continue with Google</>}</button>}
    <div className="login-divider"><span>or</span></div>
    <form onSubmit={handleEmailSubmit}>
      <label className="sr-only" htmlFor="auth-email">Email address</label>
      <input id="auth-email" type="email" autoComplete="email" placeholder="Enter your email" required value={email} readOnly={passwordStep} onChange={e=>setEmail(e.target.value)}/>
      {passwordStep&&<><button type="button" className="auth-method-toggle auth-change-email" disabled={busy} onClick={()=>{setPasswordStep(false);setPassword('');setPasswordError('');setError('');setMessage('')}}>Change email</button><label className="sr-only" htmlFor="auth-password">Password</label><input ref={passwordInput} id="auth-password" type="password" autoComplete="current-password" placeholder="Enter your password" autoFocus required value={password} aria-invalid={Boolean(passwordError)} aria-describedby={passwordError?'auth-password-error':undefined} onChange={e=>{setPassword(e.target.value);setPasswordError('')}}/>{passwordError&&<div id="auth-password-error" className="login-error login-error--password" role="alert"><CircleAlert size={19} aria-hidden="true"/><span>{passwordError}</span></div>}</>}
      {!signup&&<label className="remember-me"><input className="remember-me-input" type="checkbox" checked={rememberMe} onChange={e=>{setRememberMe(e.target.checked);setRememberMePreference(e.target.checked)}}/>Remember me</label>}
      {siteKey&&!useGoogleIdentity&&<div className="auth-security-check">
        <div ref={captchaContainer} className="auth-turnstile-widget" role="group" aria-label="Cloudflare security check"/>
        <p id="auth-captcha-status" className={`auth-security-status${captchaStatus==='failed'?' is-error':''}`} role={captchaStatus==='failed'?'alert':'status'}>
          {captchaStatus==='loading'?'Loading security check…':captchaStatus==='failed'?'Security check could not load. Check your connection or content blocker, then retry.':captchaToken?'Security check complete. You can continue.':'Complete the security check to continue signing in.'}
        </p>
        {captchaStatus==='failed'&&<button type="button" className="auth-security-retry" onClick={retrySecurityCheck}>Retry security check</button>}
      </div>}
      <button className="email-login" disabled={busy||!email.trim()||(passwordStep&&!password)||Boolean(siteKey&&!captchaToken)} aria-describedby={siteKey&&!useGoogleIdentity?'auth-captcha-status':undefined}>{busy?<><LoadingMark inline/> Please wait…</>:signup?'Create account with email':passwordStep?'Log in':'Continue'}</button>
    </form>
    {passwordStep&&<button type="button" className="auth-method-toggle" disabled={busy} onClick={()=>void continueWithEmail()}>Email me a sign-in link instead</button>}
    <p className="auth-policy">By continuing, you agree to the <Link href="/terms">Terms</Link> and acknowledge the <Link href="/privacy">Privacy notice</Link>. Optional analytics is your choice.</p>
    {message&&<p className="login-success" role="status"><CheckCircle2 size={17}/>{message}</p>}
    {error&&<div className="login-error" role="alert"><CircleAlert size={19} aria-hidden="true"/><span>{error}</span></div>}
    <p className="login-signup">{signup?'Already have an account? ':'Don’t have an account? '}{signup?<Link href="/login">Log in</Link>:<Link href="/signup">Sign up</Link>}</p>
  </section><Link href="/" className="login-back"><ArrowLeft size={15}/> Back to dashboard</Link></main>
}
