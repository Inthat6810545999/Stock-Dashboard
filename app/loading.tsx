import {JournalLoading} from '@/components/ui/journal-loading';

export default function Loading(){
  return <main className="journal-route-loading">
    <JournalLoading>Loading workspace…</JournalLoading>
    <div className="journal-loading-grid" aria-hidden="true"><span/><span/><span/><span/></div>
  </main>;
}
