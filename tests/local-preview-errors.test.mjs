import assert from 'node:assert/strict';
import test from 'node:test';
import {filterPreviewRejection} from '../lib/local-preview-errors.ts';

const message="Cannot read properties of undefined (reading 'M_ID')";
const extension='chrome-extension://eppiocemhmnlbhjplcgkofciiegomcon/executors/200.js';
const frames='    at b ('+extension+':1:761)\n    at T ('+extension+':1:1442)';
function stopped(stack,reason=new TypeError(message)){
  reason.stack=reason.toString()+'\n'+stack;
  let stopped=false;
  filterPreviewRejection({reason,stopImmediatePropagation(){stopped=true}});
  return stopped;
}

test('only matching Urban VPN errors stay out of the local preview overlay',()=>{
  assert.ok(stopped(frames));
  assert.equal(stopped(frames,new TypeError('Other error')),false);
  assert.equal(stopped(frames,new Error(message)),false);
  assert.equal(stopped(frames.replaceAll('/200.js','/201.js')),false);
  assert.equal(stopped(frames.replaceAll('eppiocem','aaaaaaaa')),false);
});

test('dashboard, mixed, missing and non-error stacks are left alone',()=>{
  const app='    at load (http://127.0.0.1:5173/app/page.tsx:10:20)';
  assert.equal(stopped(app),false);
  assert.equal(stopped(frames+'\n'+app),false);
  assert.equal(stopped(''),false);
  assert.doesNotThrow(()=>filterPreviewRejection({reason:null}));
});
