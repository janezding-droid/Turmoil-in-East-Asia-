let table=null,tableLoading=false,draw3d=true,effectRate=1
const byId=id=>document.getElementById(id)
function syncView(){
 const m=byId('zoom-root')?.transform.baseVal.consolidate()?.matrix
 if(m&&table&&draw3d)table.view(m.e,m.f,m.a)
}
function switchTable(value){
 draw3d=value;document.body.classList.toggle('in3d',!!table&&value)
 table?.show(value);byId('dim').textContent=table&&value?'3D':'2D'
 if(value&&table){refreshTable();syncView()}
}
async function bootTable(){
 if(tableLoading||table)return
 tableLoading=true
 try{
 if(!byId('terrain').getContext('webgl2',{antialias:true,alpha:false}))throw Error('WebGL 2 不可用');if(!globalThis.createTable)throw Error('3D 套件未載入')
 table=await createTable(byId('terrain'),()=>switchTable(false))
 switchTable(draw3d)
 }catch(e){switchTable(false);console.warn('改用平面地圖',e.message)}
 finally{tableLoading=false}
}
function tokenKind(u){
 if(u.embarked)return 'destroyer'
 if(u.branch==='navy')return /carrier|kido|cv/.test(u.tid+u.vis)?'carrier':/bb|yam|battle/.test(u.tid+u.vis)?'battleship':'destroyer'
 if(u.branch==='air')return /b29|bomb/.test(u.tid+u.vis)?'bomber':'fighter'
 if(u.lt==='tank')return u.faction==='JPN'?'type97':u.faction==='SOV'||u.faction==='PRC'?'t34':'sherman'
 return u.lt==='art'?'artillery':'infantry'
}
const palette={ROC:'#426b98',PRC:'#953f39',JPN:'#b48b42',SOV:'#81527c',USA:'#357c61',UK:'#39868c'}
function refreshTable(){
 if(!state||!mapReady)return
 const rail=byId('rail')
 rail.replaceChildren()
 if(mode===2){
 const network=Logistics.net(state,state.pf)
 for(const line of state.rails)if(line.some(k=>state.hexes[k].owner===state.pf)){
 const el=document.createElementNS('http://www.w3.org/2000/svg','polyline')
 el.setAttribute('points',line.map(k=>state.hexes[k].cx+','+state.hexes[k].cy).join(' '))
 el.setAttribute('stroke',line.every(k=>network.rail.has(k))?'#edffd9':'#ff6f53')
 el.setAttribute('stroke-dasharray','5 3');el.setAttribute('stroke-width','2.3');el.setAttribute('fill','none');rail.append(el)
 }
 for(const city of Object.values(state.cities))if((city.vp>=4||city.port)&&state.hexes[city.hk].owner===state.pf){
 const h=state.hexes[city.hk],circle=document.createElementNS('http://www.w3.org/2000/svg','circle')
 for(const [k,v] of Object.entries({cx:h.cx,cy:h.cy,r:15,stroke:city.port?'#9fe5ff':'#ffec9d',fill:'none','stroke-width':2.5}))circle.setAttribute(k,v)
 rail.append(circle)
 }}
 byId('supplyKey').hidden=mode!==2
 if(!table||!draw3d)return
 const tiles=Object.entries(state.hexes).map(([hk,h])=>{
 let color=palette[h.owner]||'#686f75'
 if(mode===1)color=({mountain:'#9f906d',forest:'#43715a',plain:'#8e9c67'})[h.terrain]||'#7c8861'
 if(mode===2)color=h.owner!==state.pf?'#455157':['#ae4733','#c69f36','#2f8663'][Logistics.level(state,{hk,branch:'land',faction:h.owner})]
 return {cx:h.cx,cy:h.cy,height:h.height||1,isLand:h.isLand,color}
 })
 const tokens=[]
 function put(id,kind,h,color,scale,dx=0,dy=0,z=0){
 tokens.push({id,kind,x:h.cx+dx,y:h.cy+dy,z:z+(h.height||1)*(mode===1?.75:.22),color,scale})
 }
 for(const a of Object.values(state.cities)){const h=state.hexes[a.hk];if(!unitAt(a.hk))put('fort'+a.id,'fort',h,'#bca876',.7)}
 for(const u of state.units)put(u.id,tokenKind(u),state.hexes[u.hk],FACTIONS[u.faction].border,.98)
 const bases=new Set()
 for(const a of state.airWings)if(!bases.has(a.hk)&&state.hexes[a.hk]?.owner===a.faction){
 bases.add(a.hk);put(a.id,tokenKind(a),state.hexes[a.hk],FACTIONS[a.faction].border,.58,10,-5,7)
 }
 table.update(tiles,tokens,mode,effectRate);syncView()
}
function lod(){
 syncView()
 const root=byId('zoom-root')
 root.classList.toggle('far',currentK<.78);root.classList.toggle('near',currentK>1.48)
}
function shot(x,y,tx,ty,col){
 if(!effectRate)return
 const layer=byId('layer-fx'),ns='http://www.w3.org/2000/svg'
 const path=document.createElementNS(ns,'path'),orb=document.createElementNS(ns,'circle')
 const d='M'+x+' '+y+' Q'+(x+tx)/2+' '+(Math.min(y,ty)-26)+' '+tx+' '+ty
 path.setAttribute('d',d);path.setAttribute('fill','none');path.setAttribute('stroke',col);path.setAttribute('stroke-dasharray','4 2')
 orb.setAttribute('r','3');orb.setAttribute('fill','#fff2ab');layer.append(path,orb)
 const t=performance.now(),len=path.getTotalLength()
 function frame(now){
 const f=Math.min(1,(now-t)*effectRate/340),p=path.getPointAtLength(len*f)
 orb.setAttribute('cx',p.x);orb.setAttribute('cy',p.y)
 if(f<1)return requestAnimationFrame(frame)
 path.remove();orb.remove()
 for(let i=0;i<10;i++){
 const a=i*2.4,s=document.createElementNS(ns,'circle')
 s.setAttribute('cx',tx);s.setAttribute('cy',ty);s.setAttribute('r',i%3+1);s.setAttribute('fill',i%2?'#ffd469':'#ff6441');layer.append(s)
 s.animate([{opacity:1},{transform:'translate('+18*Math.cos(a)+'px,'+18*Math.sin(a)+'px)',opacity:0}],300/effectRate).onfinish=()=>s.remove()
 }}
 requestAnimationFrame(frame)
}

function recoil(u){
 const target=Array.from(document.querySelectorAll('.unit-node')).find(n=>n.dataset.uid===u.id)
 if(target)target.animate([{translate:'0px'},{translate:'-4px 2px'},{translate:'0px'}],210/effectRate)
}
