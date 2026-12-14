'use client';
import {useCallback,useRef,useState} from 'react';
import Link from 'next/link';
import {useRouter} from 'next/navigation';
import {ArrowLeft,CheckCircle2,CircleAlert} from 'lucide-react';
import {policyVersion} from '@/lib/legal';
import {getSupabaseBrowserClient,setRememberMePreference} from '@/lib/supabase-browser';
import {GoogleIdentityButton} from './google-identity-button';

export function AuthCard({mode}:{mode:'login'|'signup'}){
  const router=useRouter();
  const signup=mode==='signup';
  const passwordInput=useRef<HTMLInputElement>(null);
  const [email,setEmail]=useState(''),[password,setPassword]=useState(''),[passwordStep,setPasswordStep]=useState(false),[busy,setBusy]=useState(false),[message,setMessage]=useState(''),[error,setError]=useState('');
  const [passwordError,setPasswordError]=useState('');
  const [rememberMe,setRememberMe]=useState(true);
  const googleError=useCallback(()=>setError('Google sign-in could not be completed. Please continue with email.'),[]);
  const continueWithGoogle=useCallback(async(token:string,nonce:string)=>{
    const shouldRemember=signup||rememberMe;setRememberMePreference(shouldRemember);
    const supabase=getSupabaseBrowserClient(shouldRemember);if(!supabase){setError('Sign-in is temporarily unavailable. Please try again later.');return}
    setBusy(true);setError('');setPasswordError('');setMessage('');
    try{
      const {error}=await supabase.auth.signInWithIdToken({provider:'google',token,nonce});
      if(error)setError(error.status===429?'Too many attempts. Please wait before trying again.':'Google sign-in could not be completed. Please continue with email.');
      else router.replace('/');
    }catch{
      setError('Google sign-in could not be completed. Please continue with email.');
    }finally{setBusy(false)}
  },[rememberMe,router,signup]);
  async function continueWithEmail(){
    const shouldRemember=signup||rememberMe;setRememberMePreference(shouldRemember);
    const supabase=getSupabaseBrowserClient(shouldRemember);if(!supabase){setError('Sign-in is temporarily unavailable. Please try again later.');return}
    setBusy(true);setError('');setPasswordError('');setMessage('');
    try{
      const {error}=await supabase.auth.signInWithOtp({email:email.trim(),options:{shouldCreateUser:signup,...(signup?{data:{terms_version:policyVersion,terms_acknowledged_at:new Date().toISOString()}}:{}),emailRedirectTo:`${window.location.origin}/auth/callback`}});
      if(error)setError(error.status===429?'Too many attempts. Please wait before trying again.':'Could not complete sign-in. Please check your email address and try again.');
      else setMessage(signup?'Check your email for a secure link to verify and finish creating your account.':'If this email has an account, check your inbox for a secure sign-in link.');
    }catch{setError('Could not complete sign-in. Please try again.')}finally{setBusy(false)}
  }
  async function continueWithPassword(){
    setRememberMePreference(rememberMe);
    const supabase=getSupabaseBrowserClient(rememberMe);if(!supabase){setPasswordError('Sign-in is temporarily unavailable. Please try again later.');return}
    setBusy(true);setError('');setPasswordError('');setMessage('');
    try{
      const {error}=await supabase.auth.signInWithPassword({email:email.trim(),password});
      if(error){setPasswordError(error.status===429?'Too many attempts. Please wait before trying again.':'Incorrect email or password. Please check your details and try again.');passwordInput.current?.focus();return}
      router.replace('/');
    }catch{setPasswordError('Sign-in could not be completed. Please try again.');passwordInput.current?.focus()}
    finally{setBusy(false)}
  }
  function handleEmailSubmit(e:React.FormEvent<HTMLFormElement>){
    e.preventDefault();
    if(signup){void continueWithEmail();return}
    if(!passwordStep){setEmail(email.trim());setPasswordStep(true);setError('');setMessage('');return}
    void continueWithPassword();
  }
  return <main className={`login-page${signup?' login-page--signup':''}`}><section className="login-card">
    <Link className="login-brand" href="/">✦ <span>TOPPICKSTOCK</span></Link>
    <h1>{signup?'Create your TOPPICKSTOCK account':'Log in to TOPPICKSTOCK'}</h1>
    <p className="login-subtitle">{signup?'Create an account to save your watchlist and access it anywhere.':'Save your watchlist and access it anywhere.'}</p>
    <GoogleIdentityButton onCredential={continueWithGoogle} onError={googleError}/>
    <div className="login-divider"><span>or</span></div>
    <form onSubmit={handleEmailSubmit}>
      <label className="sr-only" htmlFor="auth-email">Email address</label>
      <input id="auth-email" type="email" autoComplete="email" placeholder="Enter your email" required value={email} readOnly={passwordStep} onChange={e=>setEmail(e.target.value)}/>
      {passwordStep&&<><button type="button" className="auth-method-toggle auth-change-email" disabled={busy} onClick={()=>{setPasswordStep(false);setPassword('');setPasswordError('');setError('');setMessage('')}}>Change email</button><label className="sr-only" htmlFor="auth-password">Password</label><input ref={passwordInput} id="auth-password" type="password" autoComplete="current-password" placeholder="Enter your password" autoFocus required value={password} aria-invalid={Boolean(passwordError)} aria-describedby={passwordError?'auth-password-error':undefined} onChange={e=>{setPassword(e.target.value);setPasswordError('')}}/>{passwordError&&<div id="auth-password-error" className="login-error login-error--password" role="alert"><CircleAlert size={19} aria-hidden="true"/><span>{passwordError}</span></div>}</>}
      {!signup&&<label className="remember-me"><input className="remember-me-input" type="checkbox" checked={rememberMe} onChange={e=>{setRememberMe(e.target.checked);setRememberMePreference(e.target.checked)}}/>Remember me</label>}
      <button className="email-login" disabled={busy||!email.trim()||(passwordStep&&!password)}>{busy?'Please wait…':signup?'Create account with email':passwordStep?'Log in':'Continue'}</button>
    </form>
    {passwordStep&&<button type="button" className="auth-method-toggle" disabled={busy} onClick={()=>void continueWithEmail()}>Email me a sign-in link instead</button>}
    <p className="auth-policy">By continuing, you agree to the <Link href="/terms">Terms</Link> and acknowledge the <Link href="/privacy">Privacy notice</Link>. Optional analytics is your choice.</p>
    {message&&<p className="login-success" role="status"><CheckCircle2 size={17}/>{message}</p>}
    {error&&<div className="login-error" role="alert"><CircleAlert size={19} aria-hidden="true"/><span>{error}</span></div>}
    <p className="login-signup">{signup?'Already have an account? ':'Don’t have an account? '}{signup?<Link href="/login">Log in</Link>:<Link href="/signup">Sign up</Link>}</p>
  </section><Link href="/" className="login-back"><ArrowLeft size={15}/> Back to dashboard</Link></main>
}
