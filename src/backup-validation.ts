type Stock=Record<string,number>;
type Container={id:string;name:string;stock:Stock};
type Place={id:string;region:string;name:string;containers:Container[]};
const migrateStock=(stock:Stock):Stock=>{const next={...stock};if('cooking-oil' in next){next['animal-fat']=(next['animal-fat']||0)+next['cooking-oil'];delete next['cooking-oil'];}if('water-bottle' in next){next.water=(next.water||0)+next['water-bottle'];delete next['water-bottle'];}return next;};
export function validateDraftBackup(value:unknown,knownIds:ReadonlySet<string>):Place[]{
 const obj=(v:unknown):v is Record<string,unknown>=>typeof v==='object'&&v!==null&&!Array.isArray(v);
 const str=(v:unknown):v is string=>typeof v==='string'&&v.trim().length>0&&v.length<=500;
 if(!obj(value)||value.schemaVersion!==1||!Array.isArray(value.places)||!value.places.length)throw Error('schema');
 const ids=new Set<string>();
 return value.places.map(p=>{if(!obj(p)||!str(p.id)||!str(p.region)||!str(p.name)||ids.has(p.id)||!Array.isArray(p.containers)||!p.containers.length)throw Error('place');ids.add(p.id);const cs=new Set<string>();return {id:p.id,region:p.region,name:p.name,containers:p.containers.map(c=>{if(!obj(c)||!str(c.id)||!str(c.name)||cs.has(c.id)||!obj(c.stock))throw Error('container');cs.add(c.id);const stock:Stock={};for(const [id,n] of Object.entries(c.stock)){if(!(id==='cooking-oil'||id==='water-bottle'||knownIds.has(id))||typeof n!=='number'||!Number.isFinite(n)||n<0)throw Error('stock');stock[id]=n;}return {id:c.id,name:c.name,stock:migrateStock(stock)};})};});
}
