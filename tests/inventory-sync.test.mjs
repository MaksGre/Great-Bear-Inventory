import test from 'node:test';
import assert from 'node:assert/strict';
import {withEntryIds, mergePublished} from '../src/inventory-sync.ts';

const row = {entryId:'a',itemId:'water',quantity:2,massKg:2,condition:80,lastInventoriedDay:100};
const doc = (rows=[row],revision=1) => ({revision,updatedAt:'2026-01-01',playthroughId:'test',places:[{id:'p',region:'r',name:'p',containers:[{id:'c',name:'c',observations:rows}]}]});
const rows = d => d.places[0].containers[0].observations;
test('legacy IDs preserve quantities, mass, condition and entry identity',()=>{
  const input=doc([{...row,itemId:'water-bottle'},{...row,entryId:'b',itemId:'cooking-oil',quantity:.75,massKg:.75}]);
  const result=withEntryIds(input);
  assert.deepEqual(rows(result),[{...rows(input)[0],itemId:'water'},{...rows(input)[1],itemId:'animal-fat'}]);
  assert.deepEqual(withEntryIds(result),result);
  assert.equal(rows(input)[0].itemId,'water-bottle');
});
test('independent edits merge without conflict',()=>{
  const result=mergePublished(doc(),doc([{...row,quantity:3}]),doc([{...row,condition:70}],2));
  assert.deepEqual(rows(result.inventory),[{...row,quantity:3,condition:70}]);
  assert.deepEqual(result.conflicts,[]);
});
test('same-field conflict retains local edit and reports conflict',()=>{
  const result=mergePublished(doc(),doc([{...row,quantity:3}]),doc([{...row,quantity:4}],2));
  assert.equal(rows(result.inventory)[0].quantity,3);
  assert.ok(result.conflicts.some(x=>x.endsWith(':quantity')));
});
test('distinct additions survive',()=>{
  const l={...row,entryId:'b'},r={...row,entryId:'c'};
  const result=mergePublished(doc(),doc([row,l]),doc([row,r],2));
  assert.deepEqual(rows(result.inventory).map(x=>x.entryId).sort(),['a','b','c']);
});
test('unchanged local row accepts upstream deletion',()=>{
  assert.deepEqual(rows(mergePublished(doc(),doc(),doc([],2)).inventory),[]);
});
test('edited local row survives upstream deletion with conflict',()=>{
  const result=mergePublished(doc(),doc([{...row,quantity:3}]),doc([],2));
  assert.equal(rows(result.inventory)[0].quantity,3);
  assert.ok(result.conflicts.some(x=>x.endsWith(':upstream-deleted')));
});
test('legacy migration does not conflict with independent edits',()=>{
  const old={...row,itemId:'water-bottle'};
  const result=mergePublished(doc([old]),doc([{...old,quantity:3}]),doc([row],2));
  assert.deepEqual(rows(result.inventory),[{...row,quantity:3}]);
  assert.deepEqual(result.conflicts,[]);
});

test('repeated synchronization preserves full storage entry ID',()=>{
  const original=doc([{...row,entryId:'p/c/0001'}]);
  let local=original;
  for(let i=2;i<=5;i++){
    const result=mergePublished(original,local,doc(rows(original),i));
    assert.deepEqual(rows(result.inventory),rows(original));
    assert.deepEqual(result.conflicts,[]);
    local=result.inventory;
  }
});
