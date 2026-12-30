'use client';
import {JournalLoading} from '@/components/ui/journal-loading';

import type {WatchResult} from '@/lib/must-watch';
import us from '@/data/must-watch-us.json';
import th from '@/data/must-watch-th.json';
import {PlanSwitch,useLocalPlan} from './local-preview';
import {changePlan} from '@/lib/supply-preview';
import type {WatchProps} from './must-watch';
import {FreeMustWatch} from './free-must-watch';

// Local demo uses the same checked-in scans as the local server.
// The normal Must Watch API still requires a session and checks membership.
function snapshot(market:'us'|'th'):WatchResult {
  const file=(market==='us'?us:th) as unknown as Partial<WatchResult>;
  const result={items:[],allSizes:[],...file};
  return {...result,stale:!result.updatedAt||Date.now()-result.updatedAt>36*3600000} as WatchResult;
}

export default function MustWatchPreview({account,...props}:WatchProps & {account:string}){
  const [plan,setPlan]=useLocalPlan(account);
  if(!plan)return <JournalLoading fill>Loading Must Watch…</JournalLoading>;
  const selectPlan=(premium:boolean)=>setPlan(changePlan(plan,premium));
  return <FreeMustWatch {...props} demo={{
    premium:plan.premium, snapshot, upgrade:()=>selectPlan(true),
    controls:<div className="sc-preview mw-preview">
      <div className="sc-controls">
        <PlanSwitch premium={plan.premium} th={props.language==='th'} onChange={selectPlan}/>
      </div>
    </div>,
  }}/>;
}
