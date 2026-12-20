let computing=false,busy=false,badSave=false,mode=0
const touched=new Set()
function valid(r){
 return CampaignSave.validate(r)&&Object.hasOwn(FACTIONS,r.pf)&&Number.isFinite(r.date)&&Number.isInteger(r.turn)&&r.turn>0&&
 (r.schemaVersion||1)<=3&&Array.isArray(r.units)&&Array.isArray(r.airWings)&&r.fac?.[r.pf]&&r.gens&&r.wars&&(r._slim?r.owners&&r.cDefs:r.hexes&&r.cities)
}
function readRaw(k){
 let v=_idbCache[k]
 try{let j=localStorage.getItem(k);if(j){let r=JSON.parse(j);if(!valid(r))throw Error();if(!v||r.savedAt>v.savedAt)v=r}}
 catch{if(k===SAVE_KEY)badSave=true}
 return valid(v)?v:null
}
function restore(r){
 try{if(!mapReady||!valid(r))throw Error()
 if(/[<>]/.test(JSON.stringify(r))||!Array.isArray(r.history||[])||!Array.isArray(r.log||[])||!Array.isArray(r.triggered||[]))throw Error()
 if(r._slim&&Object.values(r.owners).some(o=>!Object.hasOwn(FACTIONS,o)))throw Error()
 if(!r._slim&&(!Object.keys(r.hexes).length||!Object.keys(r.cities).length))throw Error()
 let s=hydrateState(CampaignSave.migrate(r))
 if(!s.units.every(u=>s.hexes[u.hk]&&Object.hasOwn(FACTIONS,u.faction)&&Number.isFinite(u.hp))||!Object.keys(FACTIONS).every(f=>Number.isFinite(s.fac[f]?.ic)))throw Error()
 if(!s.airWings.every(u=>s.hexes[u.hk]&&Object.hasOwn(FACTIONS,u.faction))||!Object.keys(FACTIONS).every(f=>s.wars[f]&&['ic','mp','sup','pp'].every(k=>Number.isFinite(s.fac[f][k]))))throw Error()
 if(!Array.isArray(s.rails)||!s.rails.every(path=>Array.isArray(path)&&path.every(k=>Object.hasOwn(s.hexes,k))))throw Error()
 if(!s.log.every(l=>typeof l?.t==='string'))throw Error()
 Logistics.init(s);return s}catch{badSave=true;return null}
}
function resume(r){let s=restore(r);if(!s)return toast('存檔損毀，請開新局或匯入備份');closePopup();begin(s)}
function clearSlot(k){
 touched.add(k);delete _idbCache[k];if(k===SAVE_KEY)badSave=false
 try{localStorage.removeItem(k)}catch{}
 idbOpen(db=>db?.transaction('slots','readwrite').objectStore('slots').delete(k))
}
function choose(title,rows,fn){
 if(!rows.length)return toast('射程內沒有目標')
 openPopup(title+' · 選擇目標','')
 for(let [k,label] of rows){
 let b=document.createElement('button');b.className='btn target';b.textContent=label+' 〔'+(state.hexes[k]?k:state.units.find(u=>u.id===k)?.hk)+'〕'
 b.onclick=()=>{if(title==='攻擊'||confirm(title+' · '+label+'？')){closePopup();fn(k)}}
 document.getElementById('popup-body').append(b)}
}
function skillDamage(u,g){
 let t=g.skill.type
 return Math.round(t==='barrage'?u.atk*1.25+g.a*4:(u.atk+g.a*5)*({torpedo:2.1,blitz:1.9,charge:1.8}[t]||1.5))
}
function available(){return state.units.filter(u=>u.faction===state.pf&&!u.acted&&!u.stunned&&u.hp>0&&(Object.keys(getMoveHexes(u)).length||getAttackHexes(u).length||getHealHexes(u).length))}
function conquer(u,h){
 let c=state.cities[h.cityId]
 if(c&&['USA','UK'].includes(u.faction)&&c.lon<123&&c.lat>21&&c.lat<42&&!['hongkong','taipei'].includes(c.id)){
 let f=c.o==='PRC'?'PRC':'ROC';if(!atWar(f,u.faction)&&atWar(f,h.owner))return f}
 return u.faction
}
function peace(f){
 function power(id){return state.units.filter(u=>u.faction===id).reduce((s,u)=>s+u.hp/u.maxHp,0)+Object.values(state.cities).filter(c=>state.hexes[c.hk].owner===id).length*2+Math.min(15,state.fac[id].pp/20)}
 let r=power(state.pf)/Math.max(1,power(f))
 return Logistics.peace(r,state.fac[f].support??65,f)
}
async function requestTurn(){
 if(busy||!state||state.ended||document.querySelector('#event-modal.show,#popup-modal.show'))return
 if(typeof flight!=='undefined'&&flight)cancelFlight();const n=available().filter(u=>!u.group||state.plans[u.group]==='manual').length
 if(n&&!confirm('仍有 '+n+' 支部隊可行動，確定結束回合？'))return
 hideAtkPreview();busy=true
 const prev=snapshot(),cover=document.createElement('dialog')
 cover.textContent='各戰區結算中…';document.body.append(cover);cover.oncancel=e=>e.preventDefault();cover.showModal()
 try{
 await new Promise(r=>setTimeout(r,40))
 let done=false,worker,url
 try{
 url=URL.createObjectURL(new Blob([globalThis.workerCode],{type:'text/javascript'}))
 worker=new Worker(url)
 state=await new Promise((resolve,reject)=>{let t=setTimeout(reject,12000);worker.onmessage=e=>{if(e.data.progress){cover.textContent=e.data.progress;return}clearTimeout(t);resolve(e.data)};worker.onerror=reject;worker.postMessage(state)})
 done=true
 }catch(e){console.warn('改用本機結算',e)}finally{worker?.terminate();if(url)URL.revokeObjectURL(url)}
 globalThis.lastEngine=done?"worker":"local";nextTurn(done)
 let msg=recordRound(prev);log(msg);renderMiniLog();summary(msg);save(true)
 }finally{busy=false;cover.remove()}
}
function stats(){return [state.units.filter(u=>u.faction===state.pf).length,Object.values(state.cities).filter(c=>state.hexes[c.hk].owner===state.pf).length,Object.values(state.gens).filter(g=>g.f===state.pf&&g.recover>state.turn).length]}
let _lodRaf=0
function focusUnit(u){
 if(!u)return
 const h=state.hexes[u.hk],k=Math.max(currentK,innerWidth<750?1.85:1.55)
 svg.transition().duration(260).call(zoomBeh.transform,atlas.zoomIdentity.translate(innerWidth/2-h.cx*k,innerHeight*.46-h.cy*k).scale(k))
}
function snapshot(){
 return {units:state.units.filter(u=>u.faction===state.pf).map(u=>u.id),cities:Object.values(state.cities).filter(c=>state.hexes[c.hk].owner===state.pf).map(c=>c.n),events:state.triggered.length}
}
function recordRound(prev){
 const cur=snapshot(),loss=prev.units.filter(id=>!cur.units.includes(id)).length
 const diff=(a,b)=>a.filter(x=>!b.includes(x)).join('、')||'無'
 const events=state.triggered.slice(prev.events).map(id=>HIST_EVENTS.find(e=>e.id===id)?.title).join('、')
 let msg=fmtDate(state.date)+' ｜ 損失 '+loss+' 支 · 失守 '+diff(prev.cities,cur.cities)+' · 收復 '+diff(cur.cities,prev.cities)+(events?' · '+events:'')
 if(fmtDate(state.date)>='1945/08/15'&&!state.rating){
 state.rating=cur.cities.length>=state.initialCities?'A':cur.cities.length>=state.initialCities*.7?'B':'C'
 msg+=' · 1945 戰局評級 '+state.rating}
 state.history=[msg,...(state.history||[])].slice(0,120)
 return msg
}
