namespace CampaignSave {
 type Dict=Record<string,unknown>
 function record(a:unknown):a is Dict{return !!a&&typeof a==='object'&&!Array.isArray(a)}
 function numeric(a:unknown){return typeof a==='number'&&Number.isFinite(a)&&a>=0}
 export function validate(r:unknown):boolean{
  if(!record(r)||!record(r.fac)||!record(r.gens)||!record(r.wars))return false
  if(!Number.isInteger(r.schemaVersion??1)||Number(r.schemaVersion??1)<1||Number(r.schemaVersion??1)>3)return false
  if(!numeric(r.turn)||!Number.isInteger(r.turn)||!Number.isFinite(r.date)||!Number.isFinite(new Date(Number(r.date)).valueOf()))return false
  if(r.plans!==undefined&&(!Array.isArray(r.plans)||r.plans.length!==4||!r.plans.every(p=>['manual','guard','repair','advance'].includes(p))))return false
  if(r.awards!==undefined&&(!Array.isArray(r.awards)||!r.awards.every(a=>typeof a==='string')))return false
  for(const f of Object.values(r.fac)){
   if(!record(f)||!['ic','mp','pp','sup'].every(k=>numeric(f[k])))return false
   if(f.stock!==undefined){const a=f.stock;if(!record(a)||!Object.keys(Logistics.labels).every(k=>numeric(a[k])))return false}
   if(f.line!==undefined&&!['arms','heavy','hull','aero','auto','stop'].includes(String(f.line)))return false
  }
  const ids=new Set<string>()
  for(const list of [r.units,r.airWings]){
   if(!Array.isArray(list))return false
   for(const u of list){
    if(!record(u)||typeof u.id!=='string'||ids.has(u.id)||typeof u.hk!=='string'||!numeric(u.hp)||!numeric(u.maxHp)||!numeric(u.range)||Number(u.range)>100)return false
    ids.add(u.id)
   }
  }
  return true
 }
 export function migrate(r:Dict){
  if(!validate(r))throw Error('存檔版本或內容無效')
  const data=JSON.parse(JSON.stringify(r)) as Dict
  if(!data._slim)delete data.rails
  data.plans??=['manual','guard','repair','advance']
  data.awards??=[];data.tutorial??=-1
  return data
 }
}
