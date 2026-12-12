export type Localized={ru?:string;en?:string};
export type ClothingStats={warmthC?:number;windproofC?:number;waterproofPct?:number;protectionPct?:number;sprintPenaltyPct?:number};
export type Clothing=ClothingStats&{slot?:'head'|'torso'|'legs'|'hands'|'feet'|'accessory';layer?:'inner'|'outer'|'either'|'single';};
export type Food={massMode?:'fixed'|'variable';caloriesPerUnit?:number;caloriesPerKg?:number;hydrationPctPerUnit?:number;hydrationPctPerKg?:number};
export type Characteristics={clothing?:Clothing;food?:Food;fuel?:{burnMinutes?:number;heatC?:number;ignitionBonusPct?:number};weapon?:{capacity?:number;ammoItemId?:string};equipment?:{warmthC?:number;capacityKg?:number;fuelCapacityL?:number;fuelUseLPerHour?:number};material?:{cureDays?:number};extra?:{label:Localized;value:Localized}[]};
export type ItemObservation={clothing?:ClothingStats&{wetnessPct?:number;frozenPct?:number};calories?:number;hydrationPct?:number};
export type CatalogItem={id:string;name:string;en:string;category:string;mass:number;verified:boolean;calories?:number;description?:Localized;characteristics?:Characteristics};
export const clothingKeys=['warmthC','windproofC','waterproofPct','protectionPct','sprintPenaltyPct'] as const;
export function dryClothingEstimate(base:Clothing,condition:number|undefined):ClothingStats{
 if(condition===undefined||!Number.isFinite(condition)||condition<=0||condition>100)return {};
 const result:ClothingStats={};
 // Only temperature bonuses have sufficiently supported condition rules.
 for(const k of ['warmthC','windproofC'] as const)if(base[k]!==undefined)result[k]=base[k]*condition/100;
 return result;
}
export function portionCalories(food:Food|undefined,quantity:number,massKg:number|null,observed?:number):number|undefined{
 if(observed!==undefined)return observed;
 if(!food)return undefined;
 if(food.massMode==='variable')return massKg!==null&&food.caloriesPerKg!==undefined?massKg*food.caloriesPerKg:undefined;
 return food.caloriesPerUnit!==undefined?quantity*food.caloriesPerUnit:undefined;
}
