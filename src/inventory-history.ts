import type {Inventory,Observation} from './inventory-sync';
export type StockChange={placeId:string;containerId:string;entryId:string;itemId:string;kind:'added'|'removed'|'updated';before:Observation|null;after:Observation|null};
export function inventoryChanges(before:Inventory,after:Inventory):StockChange[]{
 if(before.playthroughId!==after.playthroughId)return [];
 const index=(d:Inventory)=>{const m=new Map<string,{placeId:string;containerId:string;entryId:string;row:Observation}>();for(const p of d.places)for(const c of p.containers)for(const o of c.observations){if(!o.entryId)continue; m.set(JSON.stringify([p.id,c.id,o.entryId]),{placeId:p.id,containerId:c.id,entryId:o.entryId,row:o});}return m;};
 const a=index(before),b=index(after),out:StockChange[]=[];
 for(const key of new Set([...a.keys(),...b.keys()])){
  const x=a.get(key),y=b.get(key),z=y??x!;
  const fields=['itemId','quantity','massKg','condition','addedDay','lastInventoriedDay','observedCharacteristics'] as const;
  if(x&&y&&fields.every(k=>JSON.stringify(x.row[k]??null)===JSON.stringify(y.row[k]??null)))continue;
  out.push({placeId:z.placeId,containerId:z.containerId,entryId:z.entryId,itemId:z.row.itemId,kind:!x?'added':!y?'removed':'updated',before:x?{...x.row}:null,after:y?{...y.row}:null});
 }
 return out;
}
