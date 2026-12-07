import type {Metadata} from 'next';
import {headers} from 'next/headers';
import {PrivacyControls} from '@/components/legal/privacy-controls';
import {LanguageRuntime} from '@/components/language-runtime';
import './globals.css';
import './journal-theme.css';
import './light-theme.css';
import './toppick-ai.css';
export const metadata:Metadata={title:'TOPPICKSTOCK | Stock Journal',description:'TOPPICKSTOCK: your US stock journal prices, analyst targets, valuation, quarterly earnings, and company news.',icons:{icon:'/favicon.svg',shortcut:'/favicon.svg'}};
export default async function RootLayout({children}:Readonly<{children:React.ReactNode}>){const nonce=(await headers()).get('x-nonce')??undefined;return <html lang="en" data-moonstar-theme="light" suppressHydrationWarning><head><script nonce={nonce} dangerouslySetInnerHTML={{__html:"try{document.documentElement.dataset.moonstarTheme=localStorage.getItem('moonstar-theme')==='classic'?'classic':'light'}catch{document.documentElement.dataset.moonstarTheme='light'}"}}/></head><body>{children}<LanguageRuntime/><PrivacyControls /></body></html>}
