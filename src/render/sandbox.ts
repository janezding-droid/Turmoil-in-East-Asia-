import * as T from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
type Tile={cx:number,cy:number,height:number,color:string,isLand:boolean}
type Token={id:string,kind:string,x:number,y:number,z:number,color:string,scale:number}
const kinds=['infantry','sherman','t34','type97','artillery','destroyer','battleship','carrier','fighter','bomber','fort']
const loader=new GLTFLoader(),tilt=.54,c=Math.cos(tilt),sn=Math.sin(tilt)
async function load(kind:string){
 const url='public/assets/models/'+kind+'.glb'
 const offline=(globalThis as unknown as {modelBytes?:Record<string,number[]>}).modelBytes
 const gltf=offline?await loader.parseAsync(new Uint8Array(offline[kind]).buffer,''):await loader.loadAsync(url)
 gltf.scene.updateMatrixWorld(true)
 const parts:T.BufferGeometry[]=[]
 gltf.scene.traverse(node=>{
  if(!(node instanceof T.Mesh))return
  const g=node.geometry.index?node.geometry.toNonIndexed():node.geometry.clone()
  g.applyMatrix4(node.matrixWorld)
  for(const attr of Object.keys(g.attributes))if(!['normal','position'].includes(attr))g.deleteAttribute(attr)
  const rgb=new Float32Array(g.attributes.position.count*3)
  for(let i=0;i<rgb.length;i+=3)(node.material as T.MeshStandardMaterial).color.toArray(rgb,i)
  g.setAttribute('color',new T.BufferAttribute(rgb,3));parts.push(g)
 })
 const g=mergeGeometries(parts)!
 g.center();g.computeBoundingBox()
 const size=g.boundingBox!.getSize(new T.Vector3()),f=26/Math.max(size.x,size.z)
 g.scale(f,f,f);g.translate(0,size.y*f/2,0)
 return g
}
async function create(el:HTMLCanvasElement,onFailure:()=>void){
 const renderer=new T.WebGLRenderer({canvas:el,antialias:true,alpha:false,powerPreference:'high-performance'})
 const gl=renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info')
 const soft=!!ext&&/swiftshader|llvmpipe|software/i.test(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL))
 renderer.setPixelRatio(soft?.85:Math.min(1.5,devicePixelRatio))
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,1,6000)
 const light=new T.DirectionalLight(0xffefd3,1.76)
 light.position.set(-600,1100,480);scene.add(light,new T.HemisphereLight(0xfff6e0,0x587684,1.3))
 el.addEventListener('webglcontextlost',onFailure)
 const water=new T.Mesh(new T.PlaneGeometry(24000,24000),new T.ShaderMaterial({
 uniforms:{phase:{value:0}},vertexShader:'varying vec2 w; void main(){vec4 p=modelMatrix*vec4(position,1.); w=p.xz; gl_Position=projectionMatrix*viewMatrix*p;}',
 fragmentShader:'varying vec2 w;uniform float phase;void main(){float ripple=sin(w.y*.30+sin(w.x*.065+phase)*1.3+phase)+.42*sin(w.y*.52+w.x*.05-phase); float d=smoothstep(0.,1600.,length(w-vec2(1260.,820.)));vec3 col=mix(vec3(.085,.265,.328),vec3(.028,.096,.164),d);gl_FragColor=vec4(col+vec3(.019,.036,.042)*pow(max(0.,ripple)*.67,5.),1.);}'
 }))
 water.rotation.x=-Math.PI/2;water.position.y=-1;scene.add(water)
 const ground=new T.InstancedMesh(new T.CylinderGeometry(19.04,19.04,1,6),new T.MeshLambertMaterial(),6000)
 const peak=new T.InstancedMesh(new T.ConeGeometry(14,1,6),new T.MeshStandardMaterial({flatShading:true}),6000)
 const forest=new T.InstancedMesh(new T.ConeGeometry(3.3,7,5),new T.MeshLambertMaterial({color:0x294e3f}),9000)
 const foot=new T.InstancedMesh(new T.CylinderGeometry(13.4,14,1.5,24),new T.MeshLambertMaterial(),1600)
 const groups=new Map<string,T.InstancedMesh>()
 const obj=new T.Object3D()
 for(const m of [ground,peak,forest,foot]){m.frustumCulled=false;m.count=0;scene.add(m)}
 await Promise.all(kinds.map(async k=>{
  const model=new T.InstancedMesh(await load(k),new T.MeshStandardMaterial({vertexColors:true,roughness:.84}),1200)
  model.count=0;model.frustumCulled=false;scene.add(model);groups.set(k,model)
 }))
 let w=0,h=0,zoom=1,enabled=true,raf=0,last=0,from=new Map<string,Token>(),tokens:Token[]=[],start=0,speed=1
 function place(m:T.InstancedMesh,x:number,y:number,z:number,sx:number,sy:number,sz:number,angle=0,color?:string){
  obj.position.set(x,y,z/c);obj.scale.set(sx,sy,sz);obj.rotation.y=angle;obj.updateMatrix()
  if(m.count>=m.instanceMatrix.count)return
  m.setMatrixAt(m.count,obj.matrix)
  if(color)m.setColorAt(m.count,new T.Color(color))
  m.count++
 }
 function flush(m:T.InstancedMesh){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}
 function terrain(tiles:Tile[],mode:number){
  ground.count=peak.count=forest.count=0
  for(const t of tiles)if(t.isLand){
   const depth=t.height*(mode===1?.75:.22)
   place(ground,t.cx,depth/2-1,t.cy,1,depth+2,1/c,0,t.color)
   if(t.height>=8)place(peak,t.cx,depth+(mode===1?7:3),t.cy,.98,mode===1?15:6,1,0,t.color)
   else if(t.height===4&&mode===1)for(const dx of [-6,0,6])place(forest,t.cx+dx,depth+3,t.cy+(dx===0?-4:3),1,1,1)
  }
  for(const m of [ground,peak,forest])flush(m)
 }
 function pieces(t:number){
  foot.count=0;for(const m of groups.values())m.count=0
  for(const a of tokens){
   const m=groups.get(a.kind);if(!m)continue
   const old=from.get(a.id)||a
   const x=old.x+(a.x-old.x)*t,z=old.y+(a.y-old.y)*t
   const face=Math.atan2(old.y-a.y,a.x-old.x)
   const sc=a.scale*Math.min(1.05,Math.max(.62,1.15/Math.pow(zoom,.34)))
   if(a.kind!=='fort')place(foot,x,a.z+.78,z,sc,1,sc,0,a.color)
   place(m,x,a.z+1.52,z,sc,sc,sc,t<1?face*(1-t)-.42*t:-.42)
  }
  for(const m of [foot,...groups.values()])flush(m)
 }
 function draw(now:number){
  raf=0;if(!enabled||document.hidden)return
  const t=speed?Math.min(1,Math.max(0,(now-start)*speed/360)):1
  if(start){pieces(t*t*(3-2*t));if(t===1)start=0}
  water.material.uniforms.phase.value=now*.0007;renderer.render(scene,camera);last=now
  if(t<1)queue()
 }
 function queue(){if(!raf&&enabled)raf=soft?window.setTimeout(()=>draw(performance.now()),100):requestAnimationFrame(draw)}
 setInterval(()=>{if(!soft&&speed&&enabled&&!document.hidden&&performance.now()-last>120)queue()},170)
 function view(x:number,y:number,k:number){
  if(w!==innerWidth||h!==innerHeight){w=innerWidth;h=innerHeight;renderer.setSize(w,h,false)}
  const a=(w*.5-x)/k,b=(h*.5-y)/k/c
  camera.left=-w/2/k;camera.right=w/2/k;camera.top=h/2/k;camera.bottom=-h/2/k
  camera.position.set(a,2600*c,b+2600*sn);camera.lookAt(a,0,b);camera.updateProjectionMatrix()
  if(Math.abs(zoom-k)>.02){zoom=k;pieces(1)}
  queue()
 }
 return {view,update(tiles:Tile[],next:Token[],mode:number,rate:number){
  speed=soft?0:rate;terrain(tiles,mode);from=new Map(tokens.map(a=>[a.id,a]));tokens=next
  start=speed&&next.some(a=>{const b=from.get(a.id);return b&&(a.x!==b.x||a.y!==b.y)})?performance.now():0
  pieces(start?0:1);queue()
 },show(value:boolean){enabled=value;el.hidden=!value;if(value)queue()}}
}
Object.assign(globalThis,{createTable:create})
