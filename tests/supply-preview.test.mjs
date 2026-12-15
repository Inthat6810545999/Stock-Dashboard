import {test} from 'node:test';
import assert from 'node:assert/strict';
import {addPick, board, changePlan, initialPreview, mapped, monthKey, removePick, restorePreview, restriction, top20} from '../lib/supply-preview.ts';
import {networkFor} from '../lib/supply-chain.ts';

test('only mapped companies, one Top 20 within three monthly picks',()=>{
  assert.equal(top20.size,20);
  for(const t of top20) assert.ok(mapped.includes(t));
  const demo=initialPreview('2026-12');
  assert.equal(restriction(demo,'AAPL'),'top');
  assert.equal(addPick(demo,'AAPL'),demo);
  assert.equal(addPick(demo,'UNKNOWN'),demo);
  const p=addPick(addPick(demo,'GFS'),'CRUS');
  assert.equal(restriction(p,'AMKR'),'quota');
  const removed=removePick(p,'TSM');
  assert.equal(addPick(removed,'AMKR'),removed);
  assert.deepEqual(board(addPick(removed,'TSM')),['GFS','CRUS','TSM']);
  assert.deepEqual(addPick(p,'GFS').used,p.used);
  assert.equal(addPick(initialPreview(p.month,false),'AAPL').selected,'AAPL');
});
test('Premium can view all companies without modifying Free usage',()=>{
  const start=addPick(initialPreview('2026-12'),'AMKR');
  const premium=mapped.reduce(addPick,changePlan(start,true));
  assert.equal(board(premium).length,mapped.length);
  const free=changePlan(restorePreview(JSON.stringify(premium),start.month),false);
  assert.deepEqual(board(free),board(start));
  assert.deepEqual(free.used,start.used);
  assert.ok(board(free).includes(free.selected));
  assert.equal(board(changePlan(free,true)).length,mapped.length);
});
test('Bangkok month rollover resets Free picks and invalid storage recovers',()=>{
  const dec=monthKey(new Date('2026-12-31T16:59:59Z'));
  const jan=monthKey(new Date('2026-12-31T17:00:00Z'));
  assert.equal(dec,'2026-12');
  assert.equal(jan,'2027-01');
  const saved=initialPreview(dec);
  assert.deepEqual(restorePreview(JSON.stringify(saved),jan),initialPreview(jan,false));
  assert.deepEqual(restorePreview('{',dec),saved);
  const invalid=['TSM','AAPL','NVDA','GFS','CRUS','AMKR'];
  const repaired=restorePreview(JSON.stringify({...saved,used:invalid,freeBoard:invalid,selected:'NVDA'}),dec);
  assert.deepEqual(board(repaired),['TSM','GFS','CRUS']);
  assert.equal(repaired.selected,'TSM');
});
test('all mapped picks have at least one connection, with NVIDIA first for TSM',()=>{
  for(const t of mapped){
    const n=networkFor(t);
    const first=n.incoming[0]||n.outgoing[0];
    assert.ok(first);
    if(t==='TSM') assert.equal(first.to,'NVDA');
  }
});
