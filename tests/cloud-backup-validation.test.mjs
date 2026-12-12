import test from 'node:test';
import assert from 'node:assert/strict';
import {validateCloudData} from '../src/cloud-backup-validation.ts';
const row={entryId:'a',itemId:'water',quantity:2,massKg:2,condition:80};
const data=(rows=[row])=>({'gbi-inventory-v2':JSON.stringify({revision:1,playthroughId:'test',places:[{id:'p',name:'p',region:'r',containers:[{id:'c',name:'c',observations:rows}]}]})});
test('valid inventory accepted',()=>assert.doesNotThrow(()=>validateCloudData(data())));
test('legacy entry without ID accepted',()=>assert.doesNotThrow(()=>validateCloudData(data([{...row,entryId:undefined}]))));
test('invalid quantity or condition rejected',()=>{for(const r of [{...row,quantity:-1},{...row,condition:101}])assert.throws(()=>validateCloudData(data([r])));});
test('duplicate entry rejected',()=>assert.throws(()=>validateCloudData(data([row,row]))));
test('malformed inventory JSON rejected',()=>assert.throws(()=>validateCloudData({'gbi-inventory-v2':'{'})));
test('secret keys rejected',()=>assert.throws(()=>validateCloudData({'gbi-token':'secret'})));
test('invalid game day rejected',()=>assert.throws(()=>validateCloudData({'gbi-current-day-test':'-1'})));

test('existing December 10 backup remains compatible',async()=>{
 const {readFile}=await import('node:fs/promises');
 const backup=JSON.parse(await readFile(new URL('../backups/2026-12-10T04-49-53-272Z-5ec81978-2700-427e-ba0e-318e205cc8bc.json',import.meta.url),'utf8'));
 assert.doesNotThrow(()=>validateCloudData(backup.data));
});
