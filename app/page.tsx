import { headers } from 'next/headers';
import { publicMetadata, siteOrigin } from '@/lib/public-seo';
import Dashboard from './dashboard-view';

export const metadata = publicMetadata(
  '/',
  'US & Thai Stock Dashboard | TOPPICKSTOCK',
  'Track US and Thai stocks with charts, earnings, valuations, analyst targets, watchlists, and company news.',
);

export default async function Page() {
  const site = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'TOPPICKSTOCK',
    url: siteOrigin,
    inLanguage: ['en', 'th'],
  };
  return <>
    <script type="application/ld+json" nonce={(await headers()).get('x-nonce') ?? undefined}
      dangerouslySetInnerHTML={{ __html: JSON.stringify(site) }} />
    <Dashboard />
  </>;
}
