import type { Metadata } from 'next';

export const siteOrigin = 'https://www.toppickstock.com';
export const nvidiaPaths = {
  en: '/en/supply-chain/nvda',
  th: '/th/supply-chain/nvda',
} as const;
export type NvidiaLanguage = keyof typeof nvidiaPaths;

export const publicPaths = [
  '/', '/pricing', '/privacy', '/terms', '/data-methodology',
  nvidiaPaths.en, nvidiaPaths.th,
];

export function publicMetadata(path: string, title: string, description: string): Metadata {
  return { title, description, alternates: { canonical: new URL(path, siteOrigin) } };
}

export function nvidiaLanguageForPath(path: string): NvidiaLanguage | undefined {
  const normalized = path.replace(/\/$/, '');
  if (normalized === nvidiaPaths.en) return 'en';
  if (normalized === nvidiaPaths.th) return 'th';
}
