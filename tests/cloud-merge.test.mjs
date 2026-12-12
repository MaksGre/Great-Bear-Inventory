import test from 'node:test';
import assert from 'node:assert/strict';
import {mergeCloudInventory} from '../src/cloud-merge.ts';
const row={entryId:'a',itemId:'water',quantity:2,condition:80};
const doc=(rows=[row])=>({revision:1,places:[{id:'p',containers:[{id:'c',observations:rows}]}]});
const merge=(b,l,r)=>{const v=mergeCloudInventory(...[b,l,r].map(x=>JSON.stringify(x)));return v===null?null:JSON.parse(v)};
const rows=d=>d.places[0].containers[0].observations;
test('independent edits combine',()=>assert.deepEqual(rows(merge(doc(),doc([{...row,quantity:3}]),doc([{...row,condition:70}]))),[{...row,quantity:3,condition:70}]));
test('same-field conflict stops automatic merge',()=>assert.equal(merge(doc(),doc([{...row,quantity:3}]),doc([{...row,quantity:4}])),null));
test('distinct additions survive',()=>assert.deepEqual(rows(merge(doc(),doc([row,{...row,entryId:'b'}]),doc([row,{...row,entryId:'c'}]))).map(x=>x.entryId).sort(),['a','b','c']));
test('deletion versus edit stops automatic merge',()=>assert.equal(merge(doc(),doc([]),doc([{...row,quantity:4}])),null));
test('malformed JSON stops automatic merge',()=>assert.equal(mergeCloudInventory('{','{}','{}'),null));

test('explicit field resolution retains independent edits',()=>{const conflicts=[];const result=mergeCloudInventory(JSON.stringify(doc()),JSON.stringify(doc([{...row,quantity:3}])),JSON.stringify(doc([{...row,quantity:4,condition:70}])),c=>{conflicts.push(c);return 5});assert.deepEqual(rows(JSON.parse(result)),[{...row,quantity:5,condition:70}]);assert.deepEqual(conflicts,[{path:'.places[p].containers[c].observations[a].quantity',base:2,local:3,remote:4}])});
test('explicit deletion resolution retains chosen remote row',()=>{const result=mergeCloudInventory(JSON.stringify(doc()),JSON.stringify(doc([])),JSON.stringify(doc([{...row,quantity:4}])),c=>c.remote);assert.deepEqual(rows(JSON.parse(result)),[{...row,quantity:4}])});
