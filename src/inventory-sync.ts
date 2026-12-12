import type {ItemObservation} from './item-characteristics';
// Three-way merge for published inventory and browser edits.
// Each observation has a stable entryId; legacy data is aligned by item and storage slot.
export type Observation={entryId?:string;itemId:string;quantity:number;massKg:number|null;condition?:number;addedDay?:number|null;lastInventoriedDay?:number|null;observedCharacteristics?:ItemObservation};
export type StorageEnvironment='indoors'|'outdoors'|null;
export type Container={id:string;name:string;gameDay?:number;storageEnvironment?:StorageEnvironment;storageMethod?:'container'|'surface'|null;observations:Observation[];[key:string]:unknown};
export type Place={id:string;region:string;name:string;containers:Container[];[key:string]:unknown};
export type Inventory={revision:number;updatedAt:string;playthroughId:string;currentGameDay?:number;difficulty?:string;places:Place[];[key:string]:unknown};
const autoId=(pid:string,cid:string,i:number)=>pid+'/'+cid+'/'+String(i+1).padStart(4,'0');
const same=(a:unknown,b:unknown)=>JSON.stringify(a??null)===JSON.stringify(b??null);
const unit=(o:Observation)=>o.massKg===null?null:Math.round(o.massKg/o.quantity*1000000);
const resemblance=(a:Observation,b:Observation)=>a.itemId===b.itemId&&(a.condition??null)===(b.condition??null)&&unit(a)===unit(b);
export function withEntryIds(doc:Inventory,reference?:Inventory):Inventory{
  return {...doc,places:doc.places.map(p=>{const refP=reference?.places.find(z=>z.id===p.id);return {...p,containers:p.containers.map(c=>{
    const ref=(refP?.containers.find(z=>z.id===c.id)?.observations||[]).map(o=>o.itemId==='cooking-oil'?{...o,itemId:'animal-fat'}:o.itemId==='water-bottle'?{...o,itemId:'water'}:o);
    const used=new Set<string>();
    const observations=c.observations.map((raw,i)=>{
      const o=raw.itemId==='cooking-oil'?{...raw,itemId:'animal-fat'}:raw.itemId==='water-bottle'?{...raw,itemId:'water'}:raw;
      if(o.entryId){used.add(o.entryId);return o;}
      let match:Observation|undefined=ref[i];
      if(!(match&&match.itemId===o.itemId&&!used.has(match.entryId||autoId(p.id,c.id,i)))){
        match=ref.find(z=>z.entryId&&!used.has(z.entryId)&&resemblance(z,o));
        if(!match)match=ref.find(z=>z.entryId&&!used.has(z.entryId)&&z.itemId===o.itemId);
      }
      const id=match?.entryId||(reference?'local:'+autoId(p.id,c.id,i)+':'+o.itemId:autoId(p.id,c.id,i));
      used.add(id);
      return {...o,entryId:id};
    });
    return {...c,observations};
  })}})};
}
const fields=['itemId','quantity','massKg','condition','addedDay','lastInventoriedDay','observedCharacteristics'] as const;
function mergeObservation(base:Observation|undefined,left:Observation|undefined,right:Observation|undefined,conflicts:string[],id:string):Observation|undefined{
  if(!base){if(left&&right){if(!same(left,right))conflicts.push(id);const combined={...right,...left};if(combined.addedDay==null)combined.addedDay=right.addedDay;if(combined.lastInventoriedDay==null&&same(left.condition,right.condition))combined.lastInventoriedDay=right.lastInventoriedDay;return combined;}return left||right;}
  if(!left){if(right&&!same(right,base))conflicts.push(id);return undefined;} // user deleted it
  if(!right){if(!same(left,base)){conflicts.push(id+':upstream-deleted');return left;}return undefined;} // accept published deletion unless user changed it
  const result={...right,entryId:right.entryId} as Observation;
  for(const key of fields){
    const was=(base as unknown as Record<string,unknown>)[key];
    const l=(left as unknown as Record<string,unknown>)[key];
    const rr=(right as unknown as Record<string,unknown>)[key];
    if(!same(l,was)){
      if(!same(rr,was)&&!same(l,rr))conflicts.push(id+':'+key);
      (result as unknown as Record<string,unknown>)[key]=l;
    }
  }
  if(!same(left.condition,base.condition)&&!same(right.lastInventoriedDay,base.lastInventoriedDay)&&same(left.lastInventoriedDay,base.lastInventoriedDay)){
    result.lastInventoriedDay=left.lastInventoriedDay??null;
    conflicts.push(id+':observation-day');
  }
  return result;
}
function mergeRows(old:Observation[]|undefined,local:Observation[],remote:Observation[],conflicts:string[],label:string):Observation[]{
  const b=new Map((old||[]).map(x=>[x.entryId,x]));
  const l=new Map(local.map(x=>[x.entryId,x]));
  const q=new Map(remote.map(x=>[x.entryId,x]));
  const ids=new Set([...remote.map(x=>x.entryId),...local.map(x=>x.entryId)]);
  return Array.from(ids).flatMap(id=>{if(!id)return[];const value=mergeObservation(b.get(id),l.get(id),q.get(id),conflicts,label+'/'+id);return value?[value]:[];});
}
export function mergePublished(previous:Inventory|undefined,local:Inventory,remote:Inventory):{inventory:Inventory;conflicts:string[]}{
  const fresh=withEntryIds(remote);
  const old=previous?withEntryIds(previous,fresh):undefined;
  const mine=withEntryIds(local,old||fresh);
  const conflicts:string[]=[];
  const result:Inventory={...fresh,places:[]};
  const pIds=new Set([...fresh.places.map(p=>p.id),...mine.places.map(p=>p.id)]);
  for(const pid of pIds){
    const p=fresh.places.find(x=>x.id===pid),l=mine.places.find(x=>x.id===pid),b=old?.places.find(x=>x.id===pid);
    if(!p){if(l)result.places.push(l);continue}
    if(!l){if(b){conflicts.push(pid+':shelter-deleted');continue;}result.places.push(p);continue}
    const target:Place={...p,...l,region:b&&same(l.region,b.region)?p.region:l.region,name:b&&same(l.name,b.name)?p.name:l.name,containers:[]};
    const cIds=new Set([...p.containers.map(c=>c.id),...l.containers.map(c=>c.id)]);
    for(const cid of cIds){
      const rc=p.containers.find(x=>x.id===cid),lc=l.containers.find(x=>x.id===cid),bc=b?.containers.find(x=>x.id===cid);
      if(!rc){if(lc)target.containers.push(lc);continue;}
      if(!lc){if(bc){conflicts.push(pid+'/'+cid+':container-deleted');continue;}target.containers.push(rc);continue;}
      const env=bc&&(!same(lc.storageEnvironment,bc.storageEnvironment))?lc.storageEnvironment:rc.storageEnvironment??lc.storageEnvironment;
      const merged=mergeRows(bc?.observations,lc.observations,rc.observations,conflicts,pid+'/'+cid);
      target.containers.push({...rc,...lc,name:bc&&same(lc.name,bc.name)?rc.name:lc.name,storageEnvironment:env,storageMethod:bc&&!same(lc.storageMethod,bc.storageMethod)?lc.storageMethod:rc.storageMethod??lc.storageMethod,gameDay:rc.gameDay??lc.gameDay,observations:merged});
    }
    result.places.push({...target,containers:target.containers});
  }
  return {inventory:result,conflicts:[...new Set(conflicts)]};
}
