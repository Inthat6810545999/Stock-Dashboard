import {getSupabaseBrowserClient} from '@/lib/supabase-browser';

export async function translateResearch(text:string,kind:'news'|'note'){
 const client=getSupabaseBrowserClient();
 const {data}=await client?.auth.getSession()??{data:{session:null}};
 const token=data.session?.access_token;
 if(!token)throw Error('Sign in to translate with AI.');
 const response=await fetch('/api/translate-research',{method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${token}`},body:JSON.stringify({text,kind})});
 const payload=await response.json() as {translation?:string;error?:string};
 if(!response.ok||!payload.translation)throw Error(payload.error||'AI translation is temporarily unavailable.');
 return payload.translation;
}
