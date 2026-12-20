namespace Logistics {
 export type Stocks = {arms:number; heavy:number; hull:number; aero:number}
 export type Account = {ic:number;mp:number;sup:number;pp:number;stock?:Stocks;line?:keyof Stocks|'auto'|'stop';support?:number}
 export type Unit = {id:string; faction:string;hk:string;branch:string;lt:string|null;embarked?:boolean;move:number;maxMove:number;hp:number;maxHp:number;acted:boolean;stunned:number;group?:number}
 type Hex={q:number;r:number;owner:string|null;isLand:boolean;terrain:string;cityId:string|null}
 type City={id:string;hk:string;port:number;vp:number;def:number}
 export type Game={fac:Record<string,Account>;cities:Record<string,City>;hexes:Record<string,Hex>;units:Unit[];turn:number;pf:string;rails?:string[][];plans?:string[]}
 const dirs=[[1,0],[0,1],[-1,1],[-1,0],[0,-1],[1,-1]]
 const near=(h:Hex)=>dirs.map(([a,b])=>(h.q+a)+','+(h.r+b))
 const dist=(a:Hex,b:Hex)=>Math.max(Math.abs(a.q-b.q),Math.abs(a.r-b.r),Math.abs(a.q+a.r-b.q-b.r))
 export const labels={arms:'步兵裝備',heavy:'重型裝備',hull:'艦艇零件',aero:'航空器材'}
 export const cost={arms:2,heavy:4,hull:6,aero:5}
 export function stock(f:Account){return f.stock??={arms:32,heavy:21,hull:18,aero:16}}
 export function kind(u:Pick<Unit,'branch'|'lt'>):keyof Stocks{return u.branch==='air'?'aero':u.branch==='navy'?'hull':u.lt==='tank'||u.lt==='art'?'heavy':'arms'}
 export function make(f:Account,k:keyof Stocks,qty:number){
  const count=Math.max(0,Math.min(120-stock(f)[k],Math.floor(f.ic/cost[k]),Math.floor(qty)))
  f.ic-=count*cost[k];stock(f)[k]+=count;return count
 }
 export function need(u:Pick<Unit,'branch'|'lt'>){return kind(u)==='arms'?3:4}
 export function repair(f:Account,u:Unit,points:number,sup:number){
  const k=kind(u),n=Math.ceil(points/25),mp=Math.ceil(points*(k==='arms'?6:3))
  if(points<=0||stock(f)[k]<n||f.mp<mp||f.sup<sup)return false
  stock(f)[k]-=n;f.mp-=mp;f.sup-=sup;return true
 }
 export function init(s:Game){
  for(const f of Object.values(s.fac)){stock(f);f.line??='auto';f.support??=65}
  s.plans??=['manual','guard','repair','advance']
  if(s.rails)return
  s.rails=[]
  const cities=Object.values(s.cities),seen=new Set<string>()
  for(const c of cities){
   const h=s.hexes[c.hk]
   const links=cities.filter(d=>c!==d&&dist(h,s.hexes[d.hk])<=9).sort((a,b)=>dist(h,s.hexes[a.hk])-dist(h,s.hexes[b.hk])).slice(0,3)
   for(const d of links){
    let key=[c.id,d.id].sort().join('/')
    if(seen.has(key))continue
    seen.add(key)
    let line=[c.hk],end=s.hexes[d.hk]
    for(let i=0;i<10&&line.at(-1)!==d.hk;i++){
     const last=s.hexes[line.at(-1)!]
     const next=near(last).filter(k=>s.hexes[k]?.isLand&&dist(s.hexes[k],end)<dist(last,end)).sort((a,b)=>Number(s.hexes[a].terrain==='mountain')-Number(s.hexes[b].terrain==='mountain'))[0]
     if(!next)break
     line.push(next)
    }
    if(line.at(-1)===d.hk)s.rails.push(line)
   }
  }
 }
 let ref:Game|undefined,turn=-1
 const nets=new Map<string,{score:Map<string,number>,ports:Hex[],rail:Set<string>}>()
 export function invalidate(){ref=undefined}
 export function net(s:Game,id:string){
  if(ref!==s||turn!==s.turn){init(s);ref=s;turn=s.turn;nets.clear()}
  const cached=nets.get(id);if(cached)return cached
  const score=new Map<string,number>(),ports:Hex[]=[],rail=new Set<string>(),q:string[]=[]
  const own=(k:string)=>s.hexes[k]?.owner===id
  for(const path of s.rails!)if(path.every(own))for(const k of path)rail.add(k)
  for(const c of Object.values(s.cities))if(own(c.hk)){
   if(c.port)ports.push(s.hexes[c.hk])
   if(c.port||c.vp>=4){score.set(c.hk,16);q.push(c.hk)}
   else {score.set(c.hk,6);q.push(c.hk)}
  }
  for(let i=0;i<q.length;i++){
   const k=q[i],v=score.get(k)!
   for(const n of near(s.hexes[k])){
    const h=s.hexes[n];if(!h?.isLand||!own(n))continue
    const left=v-(rail.has(n)&&rail.has(k)?0.5:h.terrain==='mountain'?3:2)
    if(left>(score.get(n)||0)){score.set(n,left);q.push(n)}
   }
  }
  const result={score,ports,rail};nets.set(id,result);return result
 }
 export function level(s:Game,u:Pick<Unit,'hk'|'faction'|'branch'|'embarked'>){
  const h=s.hexes[u.hk],n=net(s,u.faction)
  if(!h)return 0
  if(u.embarked||u.branch==='navy'){
   const d=Math.min(...n.ports.map(p=>dist(h,p)))
   return d<=5?2:d<=13?1:0
  }
  const a=n.score.get(u.hk)||0
  if(a>=7)return 2
  if(a>0||near(h).some(k=>(n.score.get(k)||0)>=3))return 1
  return u.faction==='PRC'&&h.terrain!=='sea'?1:0
 }
 export function settle(s:Game,fraction:number){
  invalidate();init(s)
  for(const [id,f] of Object.entries(s.fac)){
   const a=stock(f)
   if(f.line==='auto'){
    for(const k of Object.keys(labels) as (keyof Stocks)[])if(a[k]<15)make(f,k,Math.min(22-a[k],Math.round((k==='arms'||k==='heavy'?9:4)*fraction)))
   }else if(f.line&&f.line!=='stop')make(f,f.line,Math.round(10*fraction))
   const force=s.units.filter(u=>u.faction===id)
   let isolated=0
   for(const u of force){
    const lv=level(s,u)
    if(lv<2)u.move=Math.min(u.move,Math.max(1,u.maxMove-(2-lv)))
    if(!lv){isolated++;u.hp=Math.max(1,u.hp-Math.ceil(u.maxHp*.045*fraction))}
   }
   f.support=Math.min(100,Math.max(0,(f.support??65)+(isolated>force.length*.22?-2:1)))
  }
 }
 export function peace(ratio:number,support:number,id:string){
  const bias:Record<string,number>={JPN:-14,SOV:-6,UK:3,USA:2,PRC:-8,ROC:-4}
  return Math.min(ratio<1?20:95,Math.max(3,Math.round(18+(ratio-1)*91+(65-support)*.16+(bias[id]||0))))
 }
}
