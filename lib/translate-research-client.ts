import {getSupabaseBrowserClient} from '@/lib/supabase-browser';

async function tokenForTranslation(){
 const client=getSupabaseBrowserClient();
 const {data}=await client?.auth.getSession()??{data:{session:null}};
 const token=data.session?.access_token;
 if(!token)throw Error('Sign in to translate with AI.');
 return token;
}

export async function translateResearch(text:string,targetLanguage:'en'|'th'='th'){
 const token=await tokenForTranslation();
 const response=await fetch('/api/translate-research',{method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${token}`},body:JSON.stringify({text,kind:'note',targetLanguage})});
 const payload=await response.json() as {translation?:string;error?:string};
 if(!response.ok||!payload.translation)throw Error(payload.error||'AI translation is temporarily unavailable.');
 return payload.translation;
}
