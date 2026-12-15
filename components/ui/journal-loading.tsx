import type {ReactNode} from 'react';
import './journal-loading.css';

export function LoadingMark(){
  return <span className="journal-loading-mark" aria-hidden="true">✦</span>;
}

export function JournalLoading({children,compact=false}:{children:ReactNode;compact?:boolean}){
  return <div className={compact?'journal-loading journal-loading--compact':'journal-loading'} role="status">
    <LoadingMark/>
    <span>{children}</span>
    <span className="journal-loading-track" aria-hidden="true"/>
  </div>;
}
