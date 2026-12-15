import {test} from 'node:test';
import assert from 'node:assert/strict';
import {articleTickers,validNewsTicker,newsQuote,formatMove} from '../lib/news-quotes.ts';

test('article chips prefer the selected stock and keep distinct Yahoo instruments',()=>{
  assert.deepEqual(articleTickers('TSLA',['002594.SZ','TSLA','GC=F','002594.SZ','^GSPC','BRK-B','AAPL','bad value',null]),
    ['TSLA','002594.SZ','GC=F','^GSPC','BRK-B','AAPL']);
  assert.deepEqual(articleTickers('PTT.BK',undefined),['PTT.BK']);
  for(const ticker of ['','<img>','a/b','a','A,'.repeat(10),'TSLA?','FOO&x','x'.repeat(50)]) assert.equal(validNewsTicker(ticker),false);
});

const regular={regularMarketChangePercent:3.83,regularMarketTime:new Date('2026-12-14T21:00:00Z')};
test('percentages are already percent units, active pre-market supersedes previous close',()=>{
 const q=newsQuote({...regular,marketState:'PRE',preMarketTime:'2026-12-15T13:00:00Z',preMarketChangePercent:2.4102});
 assert.equal(q.session,'pre');
 assert.equal(formatMove(q.percent),'+2.41%');
 assert.equal(formatMove(-0.6351),'-0.64%');
});
test('after hours uses newer quotes only and preserves a real zero',()=>{
 const q={...regular,postMarketTime:regular.regularMarketTime.getTime()/1000+60,postMarketChangePercent:0};
 assert.equal(newsQuote({...q,marketState:'POST'}).percent,0);
 assert.equal(newsQuote({...q,marketState:'REGULAR'}).percent,3.83);
 assert.equal(newsQuote({...q,marketState:'POST',postMarketTime:1}).session,'regular');
 assert.equal(newsQuote({...q,marketState:'POST',postMarketChangePercent:NaN}).session,'regular');
});
test('missing changes never appear as a flat market',()=>{
 assert.equal(formatMove(newsQuote({}).percent),'—');
 assert.equal(formatMove(Infinity),'—');
 assert.equal(formatMove(-0.001),'0.00%');
 assert.equal(formatMove(0),'0.00%');
});
