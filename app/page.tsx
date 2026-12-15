import { publicMetadata } from '@/lib/public-seo';
import Dashboard from './dashboard-view';

export const metadata = publicMetadata(
  '/',
  'US & Thai Stock Dashboard | TOPPICKSTOCK',
  'Track US and Thai stocks with charts, earnings, valuations, analyst targets, watchlists, and company news.',
);

export default function Page() {
  return <Dashboard />;
}
