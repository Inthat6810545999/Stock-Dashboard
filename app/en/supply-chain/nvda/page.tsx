import { NvidiaSupplyChain, nvidiaMetadata } from '@/components/seo/nvidia-supply-chain';

export const metadata = nvidiaMetadata('en');

export default function Page() {
  return <NvidiaSupplyChain language="en" />;
}
