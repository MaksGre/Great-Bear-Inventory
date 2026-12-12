import test from 'node:test';
import assert from 'node:assert/strict';
import {dryClothingEstimate,portionCalories} from '../src/item-characteristics.ts';
test('only temperature attributes scale with condition',()=>assert.deepEqual(dryClothingEstimate({warmthC:4,windproofC:2,waterproofPct:40,protectionPct:5,sprintPenaltyPct:10},50),{warmthC:2,windproofC:1}));
test('unknown or ruined condition has no estimate',()=>{assert.deepEqual(dryClothingEstimate({warmthC:4},undefined),{});assert.deepEqual(dryClothingEstimate({warmthC:4},0),{})});
test('variable mass portion',()=>assert.equal(portionCalories({massMode:'variable',caloriesPerKg:1000},1,.65),650));
test('missing mass is unknown',()=>assert.equal(portionCalories({massMode:'variable',caloriesPerKg:1000},1,null),undefined));
test('fixed food and observed zero',()=>{assert.equal(portionCalories({caloriesPerUnit:600},2,null),1200);assert.equal(portionCalories({caloriesPerUnit:600},2,null,0),0)});

import {mergePublished} from '../src/inventory-sync.ts';
import {inventoryChanges} from '../src/inventory-history.ts';
import {validateCloudData} from '../src/cloud-backup-validation.ts';
const doc=(row)=>({revision:1,updatedAt:'',playthroughId:'test',places:[{id:'p',name:'P',region:'R',containers:[{id:'c',name:'C',observations:[{entryId:'a',itemId:'food',quantity:1,massKg:.5,...row}]}]}]});
test('published merge preserves locally observed calories',()=>{const base=doc({});const local=doc({observedCharacteristics:{calories:500}});const remote=doc({condition:80});const o=mergePublished(base,local,remote).inventory.places[0].containers[0].observations[0];assert.equal(o.observedCharacteristics.calories,500);assert.equal(o.condition,80)});
test('journal detects observed changes',()=>assert.equal(inventoryChanges(doc({}),doc({observedCharacteristics:{calories:500}})).length,1));
test('backup accepts observed zero and rejects invalid percentages',()=>{assert.doesNotThrow(()=>validateCloudData({'gbi-inventory-v2':JSON.stringify(doc({observedCharacteristics:{calories:0}}))}));assert.throws(()=>validateCloudData({'gbi-inventory-v2':JSON.stringify(doc({observedCharacteristics:{clothing:{wetnessPct:101}}}))}))});
