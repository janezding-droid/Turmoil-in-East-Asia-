// Regional coastline, lon/lat, simplified for the 19px hex grid
const coast=[
[[80,58],[147,58],[140,54],[141,49],[136,44],[131,42],[129,41],[127.5,39],[129.6,36],[129,35],[126.4,34.4],[126.5,36],[126,38],[124,40],[121.4,38.7],[122,40.8],[119,39.9],[117.6,39],[118.5,37.8],[121,37.7],[122.7,37],[119.3,35],[121,32.5],[122,31],[120.3,30.3],[122,30],[120.5,27],[118,24.5],[114,22.4],[110.3,21],[109.9,20.2],[109,21.6],[106,21],[105.7,19],[108.3,16],[109.3,12],[105,8.6],[104,11],[100,13],[99,8],[98,9],[98,16],[96,17],[94,16],[92,21],[90,22],[80,22]],
[[120,22.8],[121,25.4],[122,25],[121.5,23],[120.8,21.8]],[[109,18],[111,19.7],[110,20.2],[108.6,19.5]],
[[130,33.9],[131.6,34],[132,32.6],[130.7,31],[129.6,32.8]],[[132,33],[134,34.4],[134.8,33.8],[133,32.7]],
[[130.8,34],[133,35.6],[136,35.6],[139,37.8],[140,41.4],[141.6,41.3],[142,39],[140.7,35.5],[139,35],[138.6,34.6],[136.8,34.7],[135.6,33.4],[135,34.6],[132.6,34.3]],
[[140,41.5],[140.5,43.3],[142,45.6],[145.6,43.5],[143,42],[141,42.6]],
[[141.8,46],[142,52],[143.3,54],[144,49],[143,46]],
[[120,18.6],[122.3,18.5],[122,15],[124,13],[121,14],[120,16]],[[123,12],[125,12.5],[124,10],[122,10]],[[122,7],[126,9.7],[126,6]],[[127.3,26],[128.4,26.9],[127.9,26]]]
function projection(){
 const r=Math.PI/180,m=y=>Math.asinh(Math.tan(y*r)),p=([x,y])=>[1100+1860*r*(x-120.5),850+1860*(m(32.5)-m(y))]
 p.invert=([x,y])=>[(x-1100)/1860/r+120.5,Math.atan(Math.sinh(m(32.5)-(y-850)/1860))/r];return p
}
function onLand(x,y){
 const [a,b]=projection().invert([x,y])
 return coast.some(poly=>{let hit=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){
 const [u,v]=poly[i],[w,z]=poly[j];if((v>b)!=(z>b)&&a<(w-u)*(b-v)/(z-v)+u)hit=!hit
 }return hit})
}
class Layer{
 constructor(ns,p){this.ns=ns;this.p=p;this.ms=0}
 node(){return this.ns[0]}
 select(q){return new Layer([this.node().querySelector(q)])}
 selectAll(q){return new Layer([...this.node().querySelectorAll(q==='polygon'?':scope > polygon':q)],this.node())}
 each(f){this.ns.forEach((n,i)=>f.call(n,n.__data__,i));return this}
 data(rows,key){this.rows=rows;this.key=key;return this}
 join(t){
 const pool=new Map(this.ns.map((n,i)=>[this.key?this.key(n.__data__):i,n]))
 this.ns=this.rows.map((d,i)=>{let k=this.key?this.key(d):i,n=pool.get(k);pool.delete(k)
 if(!n)n=this.p.appendChild(document.createElementNS('http://www.w3.org/2000/svg',t))
 n.__data__=d;return n})
 pool.forEach(n=>n.remove());return this
 }
 append(t){return new Layer(this.ns.map(n=>n.appendChild(document.createElementNS('http://www.w3.org/2000/svg',t))))}
 attr(k,v){return this.each(function(d,i){this.setAttribute(k,typeof v==='function'?v(d,i):v)})}
 style(k,v){return this.each(function(d){this.style.setProperty(k,typeof v==='function'?v(d):v)})}
 text(v){return this.each(function(d){this.textContent=typeof v==='function'?v(d):v})}
 on(k,f){return this.each(function(){this['on'+k]=e=>f(e,this.__data__)})}
 call(f,...args){f(this,...args);return this}
 transition(){return new Layer(this.ns)}
 duration(ms){this.ms=ms;return this}
 remove(){const ms=this.ms;return this.each(function(){if(!ms)this.remove();else {this.style.opacity=1;this.animate([{opacity:1},{opacity:0}],ms);setTimeout(()=>this.remove(),ms)}})}
}
function camera(svg,update){
 let x=0,y=0,k=1,raf,drag=false,last,pts=new Map()
 const el=svg.node();el.style.touchAction='none'
 function set(a,b,c){x=a;y=b;k=c;update('translate('+x+','+y+') scale('+k+')',k)}
 function scale(f,a,b){let c=Math.max(.25,Math.min(4,k*f));set(a+(x-a)*c/k,b+(y-b)*c/k,c)}
 el.onwheel=e=>{e.preventDefault();scale(Math.exp(-e.deltaY*.0015),e.clientX,e.clientY)}
 function center(){let [a,b=a]=pts.values();return [(a[0]+b[0])/2,(a[1]+b[1])/2,Math.hypot(a[0]-b[0],a[1]-b[1])]}
 el.onpointerdown=e=>{cancelAnimationFrame(raf);pts.set(e.pointerId,[e.clientX,e.clientY]);drag=pts.size>1;last=center()}
 el.onpointermove=e=>{if(!pts.has(e.pointerId))return
 pts.set(e.pointerId,[e.clientX,e.clientY]);let [a,b,c]=center(),dx=a-last[0],dy=b-last[1]
 if(!drag&&Math.hypot(dx,dy)<5)return
 drag=true;el.setPointerCapture(e.pointerId);x+=dx;y+=dy;scale(last[2]?c/last[2]:1,a,b);last=[a,b,c]}
 el.onpointerup=el.onpointercancel=e=>{pts.delete(e.pointerId);if(pts.size)last=center()}
 el.addEventListener('click',e=>{if(drag)e.stopImmediatePropagation()},true)
 return {scaleBy:(_,f)=>scale(f,innerWidth/2,innerHeight/2),transform:(s,t)=>{
 cancelAnimationFrame(raf);let start=performance.now(),a=x,b=y,c=k
 function tick(now){let p=s.ms?1-Math.pow(1-Math.min(1,(now-start)/s.ms),3):1;set(a+(t.x-a)*p,b+(t.y-b)*p,c+(t.k-c)*p);if(p<1)raf=requestAnimationFrame(tick)}
 tick(start)}}
}
const atlas={select:q=>new Layer([document.querySelector(q)]),zoomIdentity:{translate:(x,y)=>({scale:k=>({x,y,k})})}}

