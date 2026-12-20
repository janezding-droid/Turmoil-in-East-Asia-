function executeOrders(){
 Logistics.init(state)
 const id=state.pf
 const hostile=Object.values(state.cities).filter(c=>atWar(id,state.hexes[c.hk].owner))
 const enemies=state.units.filter(e=>atWar(id,e.faction))
 const home=Object.values(state.cities).filter(c=>state.hexes[c.hk].owner===id)
 const distance=(h,list)=>list.reduce((v,c)=>Math.min(v,hdist(h,c)),999)
 let count=0
 for(const u of state.units.slice()){
  if(u.faction!==id||!u.group||u.acted||u.stunned||u.hp<=0)continue
  const plan=state.plans[u.group],h=state.hexes[u.hk]
  if(!plan||plan==='manual')continue
  const repair=plan==='repair'||u.hp<u.maxHp*.48
  if(repair&&h.cityId&&h.owner===id&&u.hp<u.maxHp){doCityRepair(u);if(u.acted)count++;continue}
  if(repair&&u.hp===u.maxHp)continue
  if(u.lt==='med'){const k=getHealHexes(u)[0];if(k)doHealUnit(u,k);continue}
  if(!repair){
   const targets=getAttackHexes(u).map(k=>[k,calcPreview(u,k)]).filter(([,p])=>p.counter<u.hp*.6).sort((a,b)=>b[1].dmg-a[1].dmg)
   if(targets.length){doAttackHex(u,targets[0][0],false);count++;continue}
   if(plan==='guard'||h.cityId&&h.owner===id&&distance(h,enemies)<3)continue
  }
  const options=Object.keys(getMoveHexes(u)).filter(k=>repair?state.hexes[k].owner===id:!!state.hexes[k].owner||u.branch==='navy')
  const score=x=>repair?distance(x,home):Math.min(distance(x,hostile),distance(x,enemies)+.5)
  let best=score(h),dest
  for(const k of options){const v=score(state.hexes[k]);if(v<best){best=v;dest=k}}
  if(dest){doMoveUnit(u,dest,false);count++}
 }
 if(count)log('戰區副官完成 '+count+' 項命令')
}
