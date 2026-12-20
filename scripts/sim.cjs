const fs=require('fs')
const src=require('./files.json').map(f=>fs.readFileSync(f,'utf8')).join('\n')
new Function('results','games',src+`
proj=projection();mapReady=true
for(let game=Number(process.env.FIRST||1);game<=games;game++){
 let seed=game;Math.random=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296)
 state=buildHexWorld('ROC');_supplyCacheTurn=-1;state.observer=process.argv.includes('--observer')
 let info={observer:state.observer,strong:Logistics.peace(.6,65,'JPN'),weak:Logistics.peace(1.8,65,'JPN'),game,start:calcIncome('ROC'),japan:calcIncome('JPN'),maxMs:0}
 if(game===1)console.log(info,fmtDate(state.date),state.units.length)
 while(fmtDate(state.date)<'1945/08/15'&&state.turn<105){
 let t=performance.now();computing=true;runAI();nextTurn(true);computing=false
 info.maxMs=Math.max(info.maxMs,Math.round(performance.now()-t))
 if(state.turn===22)Object.assign(info,{ic:state.fac.ROC.ic,mp:state.fac.ROC.mp,kia:Object.values(state.gens).filter(g=>g.dead).length})
 if(!atWar('SOV','JPN'))info.sov=state.units.filter(u=>u.faction==='SOV').length
 }
 info.prcCities=Object.values(state.cities).filter(c=>state.hexes[c.hk].owner==='PRC').length
 info.prcCombat=state.units.filter(u=>u.faction==='PRC'&&u.branch==='land'&&u.lt!=='med'&&u.hp>0&&u.atk>0).length
 info.prcReady=state.units.filter(u=>u.faction==='PRC'&&u.branch==='land'&&u.lt!=='med'&&u.hp>u.maxHp*.2&&Logistics.level(state,u)>0).length
 info.prc=state.units.filter(u=>u.faction==='PRC').length;info.end=fmtDate(state.date)
 info.allies=Object.values(state.cities).filter(c=>['ROC','PRC'].includes(c.o)&&['USA','UK'].includes(state.hexes[c.hk].owner)).length
 console.log(game,info.end,info.ic,info.mp,info.kia,info.sov,info.prc,info.allies,info.maxMs)
 results(info)
}`)(info=>fs.appendFileSync(process.env.RESULT||(info.observer?'observer.jsonl':'audit.jsonl'),JSON.stringify(info)+'\n'),Number(process.argv[process.argv.indexOf('--games')+1])||1)



