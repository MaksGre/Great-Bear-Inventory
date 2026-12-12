import rates from './data/decay-rates.json';
export type StorageEnvironment='indoors'|'outdoors'|null;
export type Rate={indoorPercentPerDay:number|null;outdoorPercentPerDay:number|null;source:string|null};
export type DatedObservation={itemId:string;quantity:number;massKg:number|null;condition?:number;addedDay?:number|null;lastInventoriedDay?:number|null};
const entries=rates.items as Record<string,Rate>;
export function decayRate(itemId:string,environment:StorageEnvironment):number|null{
  const rate=entries[itemId];
  if(!rate||!environment)return null;
  const n=environment==='indoors'?rate.indoorPercentPerDay:rate.outdoorPercentPerDay;
  return typeof n==='number'&&Number.isFinite(n)&&n>=0?n:null;
}
export function decaySource(itemId:string):string|null{return entries[itemId]?.source??null;}
export function estimatedCondition(o:DatedObservation,currentDay:number,environment:StorageEnvironment):number|null{
  if(o.lastInventoriedDay==null||o.condition===undefined||!Number.isFinite(o.condition)||currentDay<o.lastInventoriedDay)return null;
  if(currentDay===o.lastInventoriedDay)return o.condition;
  const rate=decayRate(o.itemId,environment);
  if(rate===null)return null;
  const value=Math.max(0,Math.min(100,o.condition-(currentDay-o.lastInventoriedDay)*rate));
  return Math.round(value*100)/100;
}
export function validGameDay(n:unknown):n is number{return typeof n==='number'&&Number.isSafeInteger(n)&&n>=1&&n<=1000000;}
