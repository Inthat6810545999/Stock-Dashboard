import assert from 'node:assert/strict';
import test from 'node:test';
import {openSnapshot,sealSnapshot} from '../lib/snapshot-crypto.mjs';

const value={items:[{symbol:'TEST'}],updatedAt:1};

test('sealed snapshot round-trips and hides symbols',()=>{
 const sealed=sealSnapshot(value,'k');
 assert.equal(JSON.stringify(sealed).includes('TEST'),false);
 assert.deepEqual(openSnapshot(sealed,'k'),value);
});

test('plain snapshots pass through and a missing or wrong key fails',()=>{
 assert.equal(sealSnapshot(value,''),value);
 assert.equal(openSnapshot(value,'k'),value);
 assert.throws(()=>openSnapshot(sealSnapshot(value,'k'),''));
 assert.throws(()=>openSnapshot(sealSnapshot(value,'k'),'other'));
});

test('sealing an already sealed snapshot still opens to the original',()=>{
 const once=sealSnapshot({scan:{status:'complete'}},'k');
 assert.deepEqual(openSnapshot(sealSnapshot(once,'k'),'k'),{scan:{status:'complete'}});
});
