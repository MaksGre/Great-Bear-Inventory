import catalog from './data/catalog.json';
import refs from '../docs/item-screenshot-reference.json';
import {clothingKeys,dryClothingEstimate,portionCalories} from './item-characteristics';
import type {CatalogItem} from './item-characteristics';
import type {Observation} from './inventory-sync';
const items=catalog as CatalogItem[];
type Lang='ru'|'en';
export function ItemDescriptionText({id,lang}:{id:string;lang:Lang}){
 const value=items.find(i=>i.id===id)?.description?.[lang]??(lang==='ru'?refs.items.find(i=>i.itemId===id)?.description:undefined);
 return value?<p className="item-description" lang={lang}>{value}</p>:null;
}
export function ItemCharacteristics({id,lang,observation}:{id:string;lang:Lang;observation?:Observation}){
 const item=items.find(i=>i.id===id);if(!item)return null;
 const t=(ru:string,en:string)=>lang==='ru'?ru:en;
 const c=item.characteristics,cl=c?.clothing,actual=observation?.observedCharacteristics;
 const estimate=cl?dryClothingEstimate(cl,observation?.condition):{};
 const fmt=(n:number|undefined,unit:string)=>n===undefined?'—':n.toLocaleString(lang,{maximumFractionDigits:2})+' '+unit;
 const rows:[string,number|undefined,string][]=[];
 const add=(name:string,n:number|undefined,unit:string)=>{if(n!==undefined)rows.push([name,n,unit])};
 if(item.verified)add(t('Масса единицы','Unit weight'),item.mass,t('кг','kg'));
 const food=c?.food??(item.calories!==undefined?{caloriesPerUnit:item.calories}:undefined);
 add(t('Калорийность единицы','Calories per unit'),food?.caloriesPerUnit,t('ккал','kcal'));
 add(t('Калорийность на кг','Calories per kg'),food?.caloriesPerKg,t('ккал/кг','kcal/kg'));
 add(t('Утоление жажды на единицу','Hydration per unit'),food?.hydrationPctPerUnit,'%');
 add(t('Утоление жажды на кг','Hydration per kg'),food?.hydrationPctPerKg,'%/kg');
 add(t('Время горения','Burn time'),c?.fuel?.burnMinutes,t('мин','min'));
 add(t('Теплоотдача','Heat'),c?.fuel?.heatC,'°C');
 add(t('Бонус розжига','Ignition bonus'),c?.fuel?.ignitionBonusPct,'%');
 add(t('Вместимость','Capacity'),c?.weapon?.capacity,t('шт.','pcs'));
 add(t('Бонус тепла','Warmth bonus'),c?.equipment?.warmthC,'°C');
 add(t('Грузоподъёмность','Load capacity'),c?.equipment?.capacityKg,t('кг','kg'));
 add(t('Объём топлива','Fuel capacity'),c?.equipment?.fuelCapacityL,t('л','L'));
 add(t('Расход топлива','Fuel consumption'),c?.equipment?.fuelUseLPerHour,t('л/ч','L/h'));
 add(t('Время сушки','Curing time'),c?.material?.cureDays,t('сут.','days'));
 const labels={warmthC:t('Теплоизоляция','Warmth'),windproofC:t('Ветрозащита','Windproof'),waterproofPct:t('Влагозащита','Waterproof'),protectionPct:t('Защита','Protection'),sprintPenaltyPct:t('Ограничение бега','Sprint penalty')};
 const keys=clothingKeys.filter(k=>cl?.[k]!==undefined||actual?.clothing?.[k]!==undefined);
 const slots={head:t('Голова','Head'),torso:t('Торс','Torso'),legs:t('Ноги','Legs'),hands:t('Руки','Hands'),feet:t('Ступни','Feet'),accessory:t('Аксессуар','Accessory')};
 const layers={inner:t('Внутренний','Inner'),outer:t('Внешний','Outer'),either:t('Любой','Either'),single:t('Один слой','Single layer')};
 const calories=observation?portionCalories(food,observation.quantity,observation.massKg,actual?.calories):undefined;
 const ammo=items.find(i=>i.id===c?.weapon?.ammoItemId);
 return <section className="item-base detail-group"><h3>{t('Характеристики предмета','Item characteristics')}</h3>
 {cl?.slot&&<p>{t('Слот','Slot')}: {slots[cl.slot]}</p>}{cl?.layer&&<p>{t('Слой','Layer')}: {layers[cl.layer]}</p>}
 {keys.length>0&&<><table className="characteristics-table"><thead><tr><th>{t('Параметр','Attribute')}</th><th>100%</th>{observation&&<><th>{t('Факт','Observed')}</th><th>{t('Расчёт (сух.)','Dry estimate')}</th></>}</tr></thead><tbody>{keys.map(k=>{const unit=k.endsWith('C')?'°C':'%';return <tr key={k}><td>{labels[k]}</td><td>{fmt(cl?.[k],unit)}</td>{observation&&<><td>{fmt(actual?.clothing?.[k],unit)}</td><td>{fmt(estimate[k],unit)}</td></>}</tr>})}</tbody></table>{observation&&<small>{t('Расчёт по последнему измеренному состоянию, без намокания и замерзания.','Estimate uses last observed condition, excluding wetness and freezing.')}</small>}</>}
 {rows.map(([name,n,unit])=><p key={name}>{name}: {fmt(n,unit)}</p>)}
 {ammo&&<p>{t('Боеприпасы','Ammunition')}: {lang==='ru'?ammo.name:ammo.en}</p>}
 {calories!==undefined&&<p>{actual?.calories!==undefined?t('Калорийность порции (факт)','Portion calories (observed)'):t('Калорийность запаса (расчёт)','Stock calories (estimated)')}: {fmt(calories,t('ккал','kcal'))}</p>}
 {actual?.hydrationPct!==undefined&&<p>{t('Утоление жажды (факт)','Hydration (observed)')}: {fmt(actual.hydrationPct,'%')}</p>}
 {actual?.clothing?.wetnessPct!==undefined&&<p>{t('Намокание','Wetness')}: {fmt(actual.clothing.wetnessPct,'%')}</p>}
 {actual?.clothing?.frozenPct!==undefined&&<p>{t('Промерзание','Frozen')}: {fmt(actual.clothing.frozenPct,'%')}</p>}
 {c?.extra?.map((e,i)=>e.label[lang]&&e.value[lang]?<p key={i}>{e.label[lang]}: {e.value[lang]}</p>:null)}
 </section>;
}
