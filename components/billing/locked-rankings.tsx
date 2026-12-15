'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { LockedPick } from '@/components/market/locked-pick';
import { getSupabaseBrowserClient } from '@/lib/supabase-browser';
import type { RankPreview } from '@/lib/must-watch-preview';

type Snapshot = { items: RankPreview[]; updatedAt: number | null };

export function LockedRankings({ language }: { language: 'en' | 'th' }) {
  const [market, setMarket] = useState<'us' | 'th'>('us');
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const router = useRouter();
  const thai = language === 'th';
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      const session = (await getSupabaseBrowserClient()?.auth.getSession())?.data.session;
      if (!session) return null;
      const response = await fetch(`/api/must-watch?view=locked&market=${market}`, {
        headers: { Authorization: `Bearer ${session.access_token}` },
        signal: controller.signal, cache: 'no-store',
      });
      return response.ok ? await response.json() as Snapshot : null;
    }
    void load().catch(() => null).then(result => {
      if (!controller.signal.aborted) setSnapshot(result ?? { items: [], updatedAt: null });
    });
    return () => controller.abort();
  }, [market]);

  return <section className="locked-rankings panel">
    <h1>Must Watch</h1>
    <p>{thai ? 'หุ้นที่ขึ้นมากที่สุดเทียบกับราคาปิดก่อนหน้า' : 'Top gainers since the previous close'}</p>
    <div className="must-watch-actions">
      {(['us', 'th'] as const).map(code => <button key={code} aria-pressed={market === code}
        onClick={() => {
          if (code === market) return;
          setSnapshot(null);
          setMarket(code);
        }}>{code.toUpperCase()}</button>)}
    </div>
    <p role="status">{!snapshot ? (thai ? 'กำลังโหลด…' : 'Loading…') :
      snapshot.updatedAt && snapshot.items.length ?
        new Date(snapshot.updatedAt).toLocaleString(thai ? 'th-TH' : 'en-GB', { timeZone: 'Asia/Bangkok' }) + ' ICT' :
        (thai ? 'ยังไม่มีข้อมูลอันดับ' : 'Rankings unavailable')}</p>
    <div className="locked-rankings-grid">
      {snapshot?.updatedAt ? snapshot.items.map(item => <LockedPick key={item.rank} item={item}
        language={language} open={() => router.push('/pricing')} />) : null}
    </div>
    <a className="login-action" href="/pricing">{thai ? 'ดูแพ็กเกจ Premium' : 'Get offer'}</a>
  </section>;
}
