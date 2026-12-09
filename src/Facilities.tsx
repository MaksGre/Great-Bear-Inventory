import data from './data/facilities.json';
type Facility={present:boolean|null;count?:number; cookingSlots?:number; status?:string};
const facilities:Record<string,Record<string,Facility>>=data;
const types=[['indoors','Закрытое помещение','Indoor shelter'],['bed','Кровать','Bed'],['workbench','Верстак','Workbench'],['forge','Горн','Forge'],['stove','Печь','Stove'],['fireplace','Камин','Fireplace'],['campfireShelter','Укрытие для костра','Sheltered campfire spot'],['radio','Радиоприёмник','Radio'],['tower','Радиовышка','Radio tower'],['ammoBench','Верстак для патронов','Ammunition workbench'],['milling','Фрезерный станок','Milling machine']];
export default function Facilities({placeId,lang}:{placeId:string;lang:'ru'|'en'}){
const t=(ru:string,en:string)=>lang==='ru'?ru:en;
const values=facilities[placeId]||{};
return <section className="facilities"><h2>{t('Оснащение локации','Location facilities')}</h2>{types.map(([id,ru,en])=>{const f=values[id];return <div className="facility-row" key={id}><span>{t(ru,en)}{f?.count!==undefined?' ×'+f.count:''}{(id==='stove'||id==='fireplace'||id==='forge'||id==='campfireShelter')&&f?.present!==false&&<small>{t('Мест готовки','Cooking slots')}: {f?.cookingSlots??'—'}</small>}{f?.status&&<small>{f.status}</small>}</span><strong data-present={String(f?.present??null)} title={f?.present===true?t('Есть','Present'):f?.present===false?t('Нет','Absent'):t('Не уточнено','Unknown')}>{f?.present===true?'✓':f?.present===false?'×':'?'}</strong></div>})}<small>{t('✓ Есть · × Нет · ? Не уточнено','✓ Present · × Absent · ? Unknown')}</small></section>
}