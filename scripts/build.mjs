import {build} from 'vite'
import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
const node=(...args)=>execFileSync(process.execPath,args,{stdio:'inherit'})
node('node_modules/typescript/bin/tsc')
node('node_modules/typescript/bin/tsc','--noEmit','--target','ES2022','--strict','--skipLibCheck','--module','esnext','--moduleResolution','bundler','src/render/sandbox.ts')
await build({configFile:false,publicDir:false,build:{lib:{entry:'src/render/sandbox.ts',formats:['iife'],name:'Sandbox',fileName:()=> 'sandbox.js'},outDir:'runtime',emptyOutDir:false,chunkSizeWarningLimit:1200,minify:'esbuild'}})
const models='public/assets/models/'
const pack=Object.fromEntries(fs.readdirSync(models).filter(n=>n.endsWith('.glb')).map(n=>[n.slice(0,-4),[...fs.readFileSync(models+n)]]))
fs.writeFileSync('runtime/offline.js',"if(location.protocol==='file:')globalThis.modelBytes="+JSON.stringify(pack))
const files=JSON.parse(fs.readFileSync('scripts/files.json','utf8'))
const worker=files.map(f=>fs.readFileSync(f,'utf8')).join('\n;\n')+'\nfunction reportProgress(progress){postMessage({progress})}\nonmessage=e=>{computing=true;state=e.data;runAI();postMessage(state)}'
fs.writeFileSync('runtime/worker.js','globalThis.workerCode='+JSON.stringify(worker))
node('scripts/verify.cjs')
