import test from 'node:test';
import assert from 'node:assert/strict';
import {freeRankings,rankPreview} from '../lib/must-watch-preview.ts';

test('only ranks 1–5 are masked in Free across every ranking type',()=>{
  for(const kind of ['daily','annual','growth']){
    for(let i=0;i<10;i++){
      assert.equal(rankPreview(true,i,kind,12),null);
      const card=rankPreview(false,i,kind,12);
      if(i>=5) assert.equal(card,null);
      else {
        assert.equal(card.rank,i+1);
        assert.deepEqual(Object.keys(card).sort(),['kind','percent','rank']);
      }
    }
  }
});

test('locked rankings use the same precision and units as open cards',()=>{
  assert.equal(rankPreview(false,0,'daily',217.3913).percent,'+217.39%');
  assert.equal(rankPreview(false,1,'annual',4910.6601).percent,'+4,910.66%');
  assert.equal(rankPreview(false,4,'growth',3.779).percent,'+377.9%');
  assert.equal(rankPreview(false,0,'growth',0.105).percent,'+10.5%');
  assert.equal(rankPreview(false,0,'daily',NaN).percent,'—');
});

test('Free rankings omit top-five identities, quote candidates and size bands', () => {
  const rows = Array.from({length:10}, (_, i) => ({
    symbol:i<5?'RESTRICTED':'OPEN', percent:10-i, salesGrowth:(10-i)/10,
  }));
  const response = freeRankings({
    todayGainers:rows, priceGainers:rows, items:rows, allSizes:rows,
    todayCandidates:rows, growthByMarketCap:{small:rows},
  });
  assert.doesNotMatch(JSON.stringify(response), /RESTRICTED|todayCandidates|growthByMarketCap/);
  for (const key of ['daily','annual']) assert.deepEqual(response.locked[key],[10,9,8,7,6]);
  for (const key of ['growth','allSizes']) assert.deepEqual(response.locked[key],[1,.9,.8,.7,.6]);
  for (const key of ['items','allSizes','todayGainers','priceGainers']) {
    assert.deepEqual(response[key],rows.slice(5));
  }
});
