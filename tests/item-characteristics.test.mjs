import test from 'node:test';
import assert from 'node:assert/strict';
import {dryClothingEstimate,portionCalories} from '../src/item-characteristics.ts';
test('only temperature attributes scale with condition',()=>assert.deepEqual(dryClothingEstimate({warmthC:4,windproofC:2,waterproofPct:40,protectionPct:5,sprintPenaltyPct:10},50),{warmthC:2,windproofC:1}));
test('unknown or ruined condition has no estimate',()=>{assert.deepEqual(dryClothingEstimate({warmthC:4},undefined),{});assert.deepEqual(dryClothingEstimate({warmthC:4},0),{})});
test('variable mass portion',()=>assert.equal(portionCalories({massMode:'variable',caloriesPerKg:1000},1,.65),650));
test('missing mass is unknown',()=>assert.equal(portionCalories({massMode:'variable',caloriesPerKg:1000},1,null),undefined));
test('fixed food and observed zero',()=>{assert.equal(portionCalories({caloriesPerUnit:600},2,null),1200);assert.equal(portionCalories({caloriesPerUnit:600},2,null,0),0)});
