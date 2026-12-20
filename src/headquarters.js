const plansText={manual:'手動指揮',guard:'駐守防線',repair:'自動整補',advance:'沿線推進'}
function theater(){
 const own=state.units.filter(x=>x.faction===state.pf)
 const sel=own.find(x=>x.id===selUnitId)
 openPopup('戰區司令部',`<div class="hq"><p>命令每回合持續執行。已攻擊或整補的部隊跳過本輪命令。手動組保留給你指揮。</p>
 <div class="line"><b>${sel?.name||'請先點選我軍'} · ${sel?.group?'第 '+sel.group+' 戰區':'手動'}</b>
 <button class="btn" id="free">解除編組</button></div>
 ${[1,2,3].map(i=>`<section><div class="line"><strong>第 ${i} 戰區　${own.filter(u=>u.group===i).length} 支</strong>
 <select data-plan="${i}">${Object.entries(plansText).map(([k,v])=>`<option value="${k}" ${state.plans[i]===k?'selected':''}>${v}</option>`).join('')}</select></div>
 <div class="line"><button class="btn" data-unit="${i}" ${sel?'':'disabled'}>編入所選</button>
 <button class="btn" data-area="${i}" ${sel?'':'disabled'}>編入周圍 4 格</button>
 <button class="btn" data-all="${i}">編入未分組</button></div></section>`).join('')}
 <p>駐守會就地反擊。整補會撤往友城並消耗對應裝備、人力與補給。推進會先攻擊射程內敵軍，低於 48% 兵力時優先撤退。</p>
 <div class="line"><button class="btn" id="auto">自動分區</button><button class="btn" id="release">全軍手動</button><button class="btn gold" id="done">完成</button></div></div>`)
 function redraw(){save(true);theater()}
 byId('free').onclick=()=>{if(sel)sel.group=0;redraw()}
 byId('auto').onclick=()=>{for(const u of own)u.group=u.gid?0:u.hp<u.maxHp*.55?2:state.hexes[u.hk].cityId?1:3;redraw()}
 byId('release').onclick=()=>{own.forEach(u=>u.group=0);redraw()}
 byId('done').onclick=()=>{closePopup();renderAll()}
 document.querySelectorAll('[data-plan]').forEach(b=>b.onchange=()=>{state.plans[+b.dataset.plan]=b.value;redraw()})
 for(const a of ['unit','area','all'])document.querySelectorAll('[data-'+a+']').forEach(b=>b.onclick=()=>{
  for(const u of own)if(a==='unit'?u===sel:a==='area'?sel&&hdist(u,sel)<=4:!u.group)u.group=+b.dataset[a]
  redraw()
 })
}
function industry(){
 const f=state.fac[state.pf],l=Logistics,items=Object.entries(l.labels),a=l.stock(f)
 openPopup('軍需署 · 裝備生產',`<div class="hq"><div class="line"><b>可用工業 ${f.ic} IC</b><span>戰爭支持度 ${f.support}%</span></div>
 <section>${items.map(([k,name])=>`<div class="line"><strong>${name}　${a[k]}</strong><button class="btn" data-make="${k}" ${a[k]>=120||f.ic<l.cost[k]?'disabled':''}>生產 ${Math.min(5,120-a[k],Math.floor(f.ic/l.cost[k]))} 件 · 每件 ${l.cost[k]} IC</button></div>`).join('')}</section>
 <div class="line">每回合產線<select id="line">${Object.entries({auto:'自動補庫',stop:'暫停',...l.labels}).map(([k,name])=>`<option value="${k}" ${f.line===k?'selected':''}>${name}</option>`).join('')}</select></div>
 <p>自動模式優先補充庫存低於 15 件的類別。指定產線每 25 天最多生產 10 件，每類可儲存 120 件。整補每 25 HP 消耗一件，另需人力及補給。</p>
 <button class="btn gold" id="recruitNow">前往招募</button></div>`)
 byId('line').onchange=e=>{f.line=e.target.value;save(true)}
 byId('recruitNow').onclick=openRecruitModal
 document.querySelectorAll('[data-make]').forEach(b=>b.onclick=()=>{l.make(f,b.dataset.make,5);updateTopHUD();save(true);industry()})
}
function award(id){
 state.awards??=[]
 if(!state.awards.includes(id)){state.awards.push(id);log('戰功 · '+id)}
}
function guideStep(event){
 if(!state)return
 if(event==='move')award('首次調動')
 if(event==='attack')award('初次交鋒')
 const steps=[['move','點藍格移動，青色錨點可登船。'],['next','按「未動」切到另一支可行動部隊。'],['mode','按右側「政區」查看地形，再按一次看補給。'],['industry','開啟下方「軍需」，查看裝備與產線。'],['recruit','開啟下方「招募」，查看可招募的兵種。'],['theater','開啟下方「戰區」，了解自動編組。'],['turn','按「下一回合」結算，查看戰況摘要。']]
 let i=state.tutorial??-1
 if(i>=0&&steps[i]?.[0]===event)i++
 if(i>=steps.length){award('完成初訓');i=-1}
 state.tutorial=i
 byId('coach').hidden=i<0
 if(i>=0)byId('coachText').textContent=(i+1)+'/'+steps.length+'　'+steps[i][1]
 if(typeof Story!=='undefined')Story.step(i,-1,steps)
}
function summary(msg){
 guideStep('turn')
 if(state.turn>=10)award('十回合堅守')
 if(state.pf==='ROC'&&fmtDate(state.date)>='1942/12/01'&&fmtDate(state.date)<'1943/01/01'&&['chongqing','changsha'].every(k=>state.hexes[state.cities[k]?.hk]?.owner==='ROC'))award('兩城不失')
 if(state.pf==='ROC'&&state.hexes[state.cities.chongqing.hk].owner!=='ROC')state.heldCQ=false
 if(state.defeated>=50)award('敵方損失五十軍')
 if(state.rating){
  if(state.pf==='ROC'&&state.heldCQ!==false)award('陪都不失')
  if(!Object.values(state.gens).some(g=>g.f===state.pf&&g.dead))award('名將俱全')
  award('1945 戰局 '+state.rating)
 }
 const recent=Object.values(state.gens).filter(g=>g.f===state.pf&&(g.recover===state.turn+3||g.deadDate===state.log[1]?.d&&g.dead)).map(g=>g.n)
 byId('recapText').textContent=msg+(recent.length?' · 傷亡 '+recent.join('、'):'')
 byId('recap').hidden=false
 clearTimeout(summary.timer);summary.timer=setTimeout(()=>byId('recap').hidden=true,8500)
}
function bindV2(){
 byId('cancelFlight').onclick=cancelFlight
 document.addEventListener('click',e=>{if(flight&&e.target.closest('#hud-dock,#btn-next-unit,#hud-top'))cancelFlight()},true)
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&flight)cancelFlight()})
 document.addEventListener('click',e=>{if(e.target.id==='again'){closePopup();state.tutorial=0;guideStep()}})
 byId('industry').onclick=()=>{guideStep('industry');industry()}
 byId('dim').onclick=()=>{if(!table){draw3d=true;bootTable()}else switchTable(!draw3d)}
 byId('speed').onclick=e=>{effectRate=effectRate===1?3:effectRate===3?0:1;e.target.textContent=effectRate?'演出 '+effectRate+'×':'演出關';refreshTable()}
 byId('coachNext').onclick=()=>{state.tutorial=(state.tutorial??0)+1;guideStep()}
 byId('coachClose').onclick=()=>{state.tutorial=-1;guideStep()}
 byId('recap').onclick=()=>{byId('recap').hidden=true;openLogModal()}
 byId('btn-next-unit').addEventListener('click',()=>guideStep('next'))
 byId('mode').addEventListener('click',()=>guideStep('mode'))
 window.addEventListener('resize',()=>requestAnimationFrame(syncView))
}
let flight=null
function cancelFlight(){
 flight=null;byId('flight').hidden=true
 if(state&&mapReady)renderHighlights()
}
function fly(a,type){
 if(!a||a.acted)return
 const start=state.hexes[a.hk],keys=new Set(),pf=a.faction
 if(type!=='base'&&start.owner!==pf)return toast('基地已失守，請先轉場')
 for(const [k,h] of Object.entries(state.hexes)){
  const d=hdist(start,h)
  if(d<1||d>a.range)continue
  if(type==='base'&&h.owner===pf&&state.cities[h.cityId]?.air)keys.add(k)
  if(type==='drop'&&h.isLand&&!unitAt(k)&&(h.owner===pf||atWar(pf,h.owner)&&!(state.cities[h.cityId]?.def>0)))keys.add(k)
  if(type==='strike'&&atWar(pf,unitAt(k)?.faction))keys.add(k)
 }
 if(!keys.size)return toast('射程內無合適目標')
 closePopup();hideAtkPreview()
 flight={a,type,keys};selUnitId=null;selHexKey=a.hk
 byId('flight').hidden=false
 byId('flightText').textContent=a.name+' · '+({base:'選擇藍色友軍機場',drop:'選擇藍色空降區',strike:'選擇紅色目標'})[type]+' · '+keys.size+' 格'
 const k=Math.min(1.6,Math.max(.45,Math.min(innerWidth,innerHeight-130)/(70*(a.range+1))))
 svg.transition().duration(260).call(zoomBeh.transform,atlas.zoomIdentity.translate(innerWidth/2-start.cx*k,innerHeight/2-start.cy*k).scale(k))
 renderHighlights();updateActionBar()
}
function landAt(k){
 if(!flight.keys.has(k))return toast('請選擇已標記的目標，或取消任務')
 const {a,type}=flight,h=state.hexes[k],c=state.cities[h.cityId],t=unitAt(k)
 if(type==='skill'){
  const {u,g,targets}=flight,sk=g.skill
  const affected=sk.type==='barrage'?[t,...targets.filter(x=>x!==t)].slice(0,3):[t]
  const text=affected.map(x=>x.name+' 〔'+x.hk+'〕 −'+simulateCombat(u,x.hk,'skill',g).dmg+' HP').join(' ／ ')
  if(!confirm(sk.name+' · '+text+' · 冷卻 '+sk.cd+' 回合？'))return
  cancelFlight();useGeneralSkill(u,g,false,t.id);save(true);return
 }
 const label=type==='base'?'轉場至 '+c.n:type==='drop'?'空降 '+(c?.n||k)+' · 35 IC、900 人力、30 補給、3 件步兵裝備':'空襲 '+t.name+' · 傷害 '+simulateCombat(a,k,'air').dmg+' ／ HP '+t.hp
 if(!confirm(label+'？'))return
 cancelFlight()
 if(type==='base'){a.hk=k;a.cityId=c.id;a.acted=true;log(a.name+' 轉場至 '+c.n)}
 else if(type==='drop')launchParaDrop(a,k)
 else launchAirStrike(a,false,t.id)
 renderAll();save(true)
}


function markSkill(u,g,targets){
 if(!targets.length)return toast('射程內沒有敵軍')
 hideAtkPreview();flight={type:'skill',u,g,targets,keys:new Set(targets.map(t=>t.hk))}
 byId('flightText').textContent=g.skill.name+' · 點紫色星號選擇目標'
 byId('flight').hidden=false;renderHighlights()
}
