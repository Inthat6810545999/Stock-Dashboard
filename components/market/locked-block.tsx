'use client';

import {LockKeyhole} from 'lucide-react';

// Use an anonymous silhouette instead of putting the real text or logo behind a CSS filter.
export function LockedBlock({count=0}:{count?:number}) {
  return <span className="sc-mask" aria-hidden="true">
    <span className="sc-ghost"><i/><i/><i/><i/></span>
    <span className="sc-badge"><LockKeyhole size={14}/>{count>0&&<span>+{count}</span>}</span>
  </span>;
}
