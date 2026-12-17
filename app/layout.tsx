import type {Metadata} from 'next';
import {BillingCurrencyProvider} from '@/components/billing/currency';
import {billingCurrency} from '@/lib/billing/plans';
import {headers} from 'next/headers';
import {PrivacyControls} from '@/components/legal/privacy-controls';
import {LanguageRuntime} from '@/components/language-runtime';
import './globals.css';
import './journal-theme.css';
import './light-theme.css';
import './toppick-ai.css';
export const metadata:Metadata={title:'TOPPICKSTOCK | Stock Journal',description:'TOPPICKSTOCK: your US stock journal prices, analyst targets, valuation, quarterly earnings, and company news.',icons:{icon:'/favicon.svg',shortcut:'/favicon.svg'}};
export default async function RootLayout({children}:Readonly<{children:React.ReactNode}>){const requestHeaders=await headers();const nonce=requestHeaders.get('x-nonce')??undefined;const language=requestHeaders.get('x-toppick-language');return <html lang={language==='th'?'th':'en'} data-moonstar-theme="light" suppressHydrationWarning><head><script nonce={nonce} dangerouslySetInnerHTML={{__html:"try{document.documentElement.dataset.moonstarTheme=localStorage.getItem('moonstar-theme')==='classic'?'classic':'light';document.documentElement.dataset.journalMotion=localStorage.getItem('market-after-hours-motion')==='off'?'off':'on'}catch{document.documentElement.dataset.moonstarTheme='light'}"}}/></head><body><BillingCurrencyProvider value={billingCurrency(requestHeaders)}>{children}</BillingCurrencyProvider>{!language&&<LanguageRuntime/>}<PrivacyControls /></body></html>}
