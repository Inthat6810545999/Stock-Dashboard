import {LockKeyhole} from 'lucide-react';
import type {RankPreview} from '@/lib/must-watch-preview';
import './must-watch-preview.css';

export const labels={
  en:{daily:'Change from previous close',annual:'Past 1 year · Price return',growth:'Sales growth · YoY'},
  th:{daily:'เทียบกับราคาปิดก่อนหน้า',annual:'ผลตอบแทนราคา 1 ปี',growth:'ยอดขายเติบโตเทียบปีก่อน'},
};

export function LockedPick({item,language,open}:{item:RankPreview;language:'en'|'th';open:()=>void}){
  const {rank,kind,percent}=item;
  const metric=labels[language][kind];
  const unlock=language==='th'?'ปลดล็อกหุ้น':'Unlock stock';
  return <article className="watch-pick gainer-pick mw-locked" style={{animationDelay:rank*35+'ms'}}>
    <div className="pick-title">
      <span className="pick-rank">{String(rank).padStart(2,'0')}</span>
      <span className="mw-mask" aria-hidden="true"><i/><i/><i/></span>
      <LockKeyhole className="mw-lock-icon" size={16} aria-hidden="true"/>
    </div>
    <div className="gainer-return positive">{percent}<small>{metric}</small></div>
    <div className="mw-hidden-prices" aria-hidden="true"><i/><i/></div>
    <button className="mw-unlock" aria-label={`${unlock} #${rank} · ${metric} · ${percent}`} onClick={open}>
      <LockKeyhole size={13}/>{unlock}
    </button>
  </article>;
}
