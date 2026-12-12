function validateObserved(v:unknown){if(v===undefined)return;if(!object(v))throw Error('Invalid observed characteristics');for(const [k,n] of Object.entries(v)){if(k==='clothing'){if(!object(n))throw Error('Invalid clothing observation');for(const [key,value] of Object.entries(n)){if(!['warmthC','windproofC','waterproofPct','protectionPct','sprintPenaltyPct','wetnessPct','frozenPct'].includes(key)||!number(value)||(key.endsWith('Pct')&&value>100))throw Error('Invalid clothing characteristic');}}else if(k==='calories'){if(!number(n))throw Error('Invalid calories');}else if(k==='hydrationPct'){if(typeof n!=='number'||!Number.isFinite(n))throw Error('Invalid hydration');}else throw Error('Unknown observed characteristic');}}
const object=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v);
const string=(v:unknown):v is string=>typeof v==='string'&&v.trim().length>0;
const number=(v:unknown):v is number=>typeof v==='number'&&Number.isFinite(v)&&v>=0;
function uniqueRows(v:unknown,key:string,check:(row:Record<string,unknown>)=>void){
 if(!Array.isArray(v))throw Error('Invalid array');
 const ids=new Set<string>();
 for(const row of v){if(!object(row)||!string(row[key])||ids.has(row[key] as string))throw Error('Invalid or duplicate '+key);ids.add(row[key] as string);check(row);}
}
export function validateCloudData(data:unknown):asserts data is Record<string,string>{
 if(!object(data))throw Error('Invalid backup data');
 for(const [k,v] of Object.entries(data)){
  if(!k.startsWith('gbi-')||/token|secret|auth/i.test(k)||typeof v!=='string')throw Error('Invalid backup key');
  if(k==='gbi-inventory-v2'||k==='gbi-inventory-base-v2'||k.startsWith('gbi-sandbox-inventory-')){
   const d:unknown=JSON.parse(v);
   if(!object(d)||!number(d.revision)||!string(d.playthroughId))throw Error('Invalid inventory');
   uniqueRows(d.places,'id',p=>{if(!string(p.name)||!string(p.region))throw Error('Invalid place');uniqueRows(p.containers,'id',c=>{if(!string(c.name)||!Array.isArray(c.observations))throw Error('Invalid storage');const ids=new Set<string>();for(const o of c.observations){if(!object(o)||!string(o.itemId)||!number(o.quantity)||(o.massKg!==null&&!number(o.massKg))||(o.condition!=null&&(!number(o.condition)||o.condition>100)))throw Error('Invalid observation');validateObserved(o.observedCharacteristics);if(o.entryId!==undefined){if(!string(o.entryId)||ids.has(o.entryId))throw Error('Duplicate observation');ids.add(o.entryId);}}});});
  }else if(k==='gbi-sandboxes'){uniqueRows(JSON.parse(v),'id',s=>{if(!string(s.name)||typeof s.archived!=='boolean')throw Error('Invalid sandbox');});}
  else if(k.startsWith('gbi-current-day-')){if(!/^\d+$/.test(v)||!Number.isSafeInteger(Number(v))||Number(v)<1)throw Error('Invalid game day');}
  else if(k.startsWith('gbi-facilities-')){if(!object(JSON.parse(v)))throw Error('Invalid facilities');}
 }
}
