import type {ReactNode} from 'react';
import './journal-loading.css';

export function LoadingMark({inline=false}:{inline?:boolean}){
  return <span className={inline?'journal-loading-mark journal-loading-mark--inline':'journal-loading-mark'} aria-hidden="true"/>;
}

export function JournalLoading({children,compact=false,fill=false}:{children:ReactNode;compact?:boolean;fill?:boolean}){
  const layout=compact?' journal-loading--compact':fill?' journal-loading--fill':'';
  return <div className={'journal-loading'+layout} role="status">
    <LoadingMark/>
    <span>{children}</span>
  </div>;
}
