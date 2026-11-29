import {getSupabaseBrowserClient} from '@/lib/supabase-browser';

async function tokenForTranslation(){
 const client=getSupabaseBrowserClient();
 const {data}=await client?.auth.getSession()??{data:{session:null}};
 const token=data.session?.access_token;
 if(!token)throw Error('Sign in to translate with AI.');
 return token;
}

export async function translateResearch(text:string,kind:'news'|'note',targetLanguage:'en'|'th'='th'){
 const token=await tokenForTranslation();
 const response=await fetch('/api/translate-research',{method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${token}`},body:JSON.stringify({text,kind,targetLanguage})});
 const payload=await response.json() as {translation?:string;error?:string};
 if(!response.ok||!payload.translation)throw Error(payload.error||'AI translation is temporarily unavailable.');
 return payload.translation;
}

export async function translateNewsBatch(items:{headline:string;summary:string}[],targetLanguage:'en'|'th'='th'){
 const token=await tokenForTranslation();
 const response=await fetch('/api/translate-research',{method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${token}`},body:JSON.stringify({items,kind:'news-batch',targetLanguage})});
 const payload=await response.json() as {translations?:{headline:string;summary:string}[];error?:string;retryAfter?:number};
 if(!response.ok||!payload.translations||payload.translations.length!==items.length){
  const error=new Error(payload.error||'AI translation is temporarily unavailable.') as Error&{retryAfter?:number};
  error.retryAfter=payload.retryAfter;
  throw error;
 }
 return payload.translations;
}
