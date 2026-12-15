import {businesses, networkFor} from './supply-chain.ts';

// Local demo snapshot of the largest mapped US listings by USD market cap.
// /api/supply-chain/size, 2026-12-14 close. Keep this stable across demo sessions.
export const top20 = new Set([
  'AAPL','GOOGL','MSFT','NVDA','AMZN','META','TSM','AVGO','TSLA','WMT',
  'MU','AMD','ORCL','TXN','ANET','DELL','ARM','SBUX','GLW','TGT',
]);
export const mapped = Object.keys(businesses).filter(t => {
  const {incoming, outgoing} = networkFor(t);
  return businesses[t].usListed && incoming.length + outgoing.length > 0;
});
export const maxPicks = 3;
export type Preview = {
  month: string;
  premium: boolean;
  used: string[];
  freeBoard: string[];
  premiumBoard: string[];
  selected: string;
};
export function monthKey(date = new Date()) {
  return new Intl.DateTimeFormat('sv-SE', {timeZone:'Asia/Bangkok', year:'numeric', month:'2-digit'}).format(date);
}
export function initialPreview(month: string, demo = true): Preview {
  return {month, premium:false, used:demo?['TSM']:[], freeBoard:demo?['TSM']:[], premiumBoard:[], selected:demo?'TSM':''};
}
export function board(p: Preview) {
  return p.premium ? p.premiumBoard : p.freeBoard;
}
export function restriction(p: Preview, t: string) {
  if (p.premium || p.used.includes(t)) return null;
  if (p.used.length >= maxPicks) return 'quota';
  if (top20.has(t) && p.used.some(s => top20.has(s))) return 'top';
  return null;
}
export function addPick(p: Preview, t: string): Preview {
  if (!mapped.includes(t) || restriction(p,t)) return p;
  if (board(p).includes(t)) return {...p, selected:t};
  if (p.premium) return {...p, premiumBoard:[...p.premiumBoard,t], selected:t};
  return {...p, used:p.used.includes(t)?p.used:[...p.used,t], freeBoard:[...p.freeBoard,t], selected:t};
}
export function removePick(p: Preview, t: string): Preview {
  const next = board(p).filter(s => s !== t);
  return {...p, [p.premium?'premiumBoard':'freeBoard']:next, selected:p.selected===t ? next[0]||'' : p.selected};
}
export function changePlan(p: Preview, premium: boolean): Preview {
  if (premium === p.premium) return p;
  const premiumBoard = premium ? [...new Set([...p.freeBoard,...p.premiumBoard])] : p.premiumBoard;
  const next = premium ? premiumBoard : p.freeBoard;
  return {...p, premium, premiumBoard, selected:next.includes(p.selected)?p.selected:next[0]||''};
}
export function restorePreview(raw: string | null, month: string): Preview {
  if (!raw) return initialPreview(month);
  try {
    const data = JSON.parse(raw);
    const valid = (list: unknown): list is string[] => Array.isArray(list) && list.every(t=>mapped.includes(t)) && new Set(list).size===list.length;
    if (!valid(data.premiumBoard)) return initialPreview(month);
    const state = initialPreview(month,false);
    state.premiumBoard = data.premiumBoard;
    if (data.month===month && valid(data.used) && valid(data.freeBoard)) {
      for (const t of data.used) {
        if (!restriction(state,t)) state.used.push(t);
      }
      state.freeBoard = data.freeBoard.filter((t:string)=>state.used.includes(t));
    }
    state.premium = data.premium===true;
    state.selected = board(state).includes(data.selected)?data.selected:board(state)[0]||'';
    return state;
  } catch { return initialPreview(month); }
}
