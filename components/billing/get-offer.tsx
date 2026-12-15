'use client';

import { useEffect, useState } from 'react';
import { getSupabaseBrowserClient } from '@/lib/supabase-browser';

export function GetOffer({ accountId, language }: { accountId: string; language: 'en' | 'th' }) {
  const [eligible, setEligible] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    async function check() {
      const session = (await getSupabaseBrowserClient()?.auth.getSession())?.data.session;
      if (!session || session.user.id !== accountId) return;
      const response = await fetch('/api/subscription', {
        headers: { Authorization: `Bearer ${session.access_token}` },
        cache: 'no-store',
        signal: controller.signal,
      });
      if (!response.ok) return;
      const state = await response.json() as { hasPremiumAccess: boolean; subscription: {status: string} | null };
      if (!controller.signal.aborted) {
        setEligible(state.hasPremiumAccess === false &&
          (!state.subscription || ['canceled', 'incomplete_expired'].includes(state.subscription.status)));
      }
    }
    void check().catch(() => { /* Keep the offer hidden while status is unknown. */ });
    return () => controller.abort();
  }, [accountId]);

  return eligible ? <a className="login-action get-offer" href="/pricing">
    {language === 'th' ? 'ดูแพ็กเกจ' : 'Get offer'}
  </a> : null;
}
