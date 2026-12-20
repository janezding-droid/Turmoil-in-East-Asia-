import fs from 'node:fs'
const L=new Function(fs.readFileSync('src/logistics.js','utf8')+';return Logistics')()
const account=()=>({ic:70,mp:900,sup:80,pp:100})
function grid(){
 const s={turn:1,pf:'ROC',units:[],fac:{ROC:account()},cities:{a:{hk:'0,0',vp:5,port:1}},hexes:{},rails:[[]]}
 for(let i=0;i<=12;i++){s.hexes[i+',0']={q:i,r:0,isLand:true,owner:'ROC',terrain:'plain'};s.rails[0].push(i+',0')}
 return s
}
test('rail cut lowers downstream coverage and movement',()=>{
 const s=grid(),u={hk:'12,0',branch:'land',faction:'ROC',hp:100,maxHp:100,move:4,maxMove:4}
 s.units.push(u);expect(L.level(s,u)).toBe(2)
 s.hexes['6,0'].owner='JPN';L.settle(s,1)
 expect(L.level(s,u)).toBe(0);expect(u.hp).toBe(95);expect(u.move).toBe(2)
})
test('ships lose port connection',()=>{
 const s=grid(),u={hk:'12,0',branch:'navy',faction:'ROC'}
 expect(L.level(s,u)).toBe(1);s.hexes['0,0'].owner='JPN';L.invalidate();expect(L.level(s,u)).toBe(0)
})
test('factory cannot spend unavailable IC',()=>{
 const f=account();expect(L.make(f,'heavy',99)).toBe(17);expect(f.ic).toBe(2)
})
test('failed repair is atomic',()=>{
 const f=account();L.stock(f).arms=0
 expect(L.repair(f,{branch:'land'},30,12)).toBe(false);expect(f.mp).toBe(900);expect(f.sup).toBe(80)
})
test('support and battlefield strength influence peace',()=>{
 expect(L.peace(.6,65,'JPN')).toBeLessThanOrEqual(20)
 expect(L.peace(1.8,65,'JPN')).toBeGreaterThanOrEqual(60)
 expect(L.peace(1.3,90,'UK')).toBeLessThan(L.peace(1.3,10,'UK'))
})
