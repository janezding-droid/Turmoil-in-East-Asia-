const fs=require('fs'), assert=require('node:assert/strict')
assert.equal(fs.readdirSync('public/assets/models').filter(f=>f.endsWith('.glb')).length,11);const files=require('./files.json')
const code=files.map(f=>{let s=fs.readFileSync(f,'utf8');new Function(s);assert(s.split('\n').length<=400,f);return s}).join('\n')
const html=fs.readFileSync('index.html','utf8')
assert(!/base64,|cdn\.jsdelivr/.test(code+html))
for(const f of new Set((code+html+fs.readFileSync('style.css','utf8')).match(/public\/assets\/[\da-f]+\.\w+/g)||[]))assert(fs.existsSync(f),f)
for(const name of ['tank','gun','escort'])for(const ext of ['png'])assert(fs.statSync('public/assets/'+name+'.'+ext).size>1000)
new Function('assert',code+`
proj=projection();mapReady=true;computing=true
for(const f of Object.keys(FACTIONS)){
 state=buildHexWorld(f);_supplyCacheTurn=-1
 assert(available().length>0)
 const sv=slimState(state)
 const rt=restore(sv);assert(rt)
 assert.deepEqual({...slimState(rt),savedAt:0},{...JSON.parse(JSON.stringify(sv)),savedAt:0,initialCities:undefined,rating:undefined})
 assert(!restore({...sv,units:null}))
 assert(!restore({...sv,schemaVersion:80}))
 const u=available().find(x=>Object.keys(getMoveHexes(x)).length)
 const dest=Object.keys(getMoveHexes(u))[0]
 doMoveUnit(u,dest,false);assert.equal(unitAt(dest),u)
 const attacker=state.units.find(x=>getAttackHexes(x).some(k=>unitAt(k)))
 const k=getAttackHexes(attacker).find(k=>unitAt(k))
 const pv=calcPreview(attacker,k),hp=pv.eu.hp
 doAttackHex(attacker,k,false);assert.equal(pv.eu.hp,hp-pv.dmg)
 console.log(f,'OK')
}
for(const t of TEMPLATES){const m=t.desc?.match(/移動?([0-9]+)/);if(m)assert.equal(+m[1],t.move,t.id)}
`)(assert)

