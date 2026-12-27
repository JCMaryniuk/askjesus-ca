import {THREE as T,ModelLibrary} from './rigs/engine.js'
import {resolve,motion} from './battle-cast.js'
import {gorilla,serpent} from './battle-art.js'
import {pose,dispose} from './adventure.js?v=fields1'

const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let manifest,cache,release
function library(){
 if(!cache)cache={lib:new ModelLibrary(),pending:0,busy:false}
 clearTimeout(release)
 release=setTimeout(trim,60000)
 return cache
}
function trim(){
 if(cache?.busy||cache?.pending){release=setTimeout(trim,5000);return}
 cache?.lib.dispose();cache=null
}
async function actor(pool,id){
 pool.pending++
 try{
  manifest??=fetch('rigs/cast.json').then(r=>r.json()).catch(err=>{manifest=null;throw err})
  const e=resolve(await manifest,id<8?'h'+id:'m'+(id-8))
  for(const k of ['file','motionFile'])if(e[k])e[k]='rigs/'+e[k]
  const a=e.name==='Serpent'?serpent(e):e.name==='Gorilla'?gorilla(e):await pool.lib.actor(e)
  a.hitPoint=new T.Vector3()
  return a
 }finally{pool.pending--}
}
// Decode while players shop. Retain the shared source meshes, never a fighter's skeleton.
export function warm(ids){
 if(reduced.matches||navigator.connection?.saveData)return
 const pool=library()
 pool.ids??=new Set()
 pool.queue=[...new Set(ids)].filter(id=>!pool.ids.has(id))
 async function worker(){
  while(!pool.busy&&pool.queue.length&&pool.ids.size<12){
   const id=pool.queue.shift()
   pool.ids.add(id)
   try{dispose(await actor(pool,id))}catch{}
  }
 }
 if(!pool.warming)pool.warming=Promise.all([worker(),worker()]).finally(()=>pool.warming=null)
}

export function show(board,replay){
 if(!board.isConnected||reduced.matches)return
 let renderer
 try{renderer=new T.WebGLRenderer({alpha:true,antialias:true})}catch{return}
 const pool=library(),scene=new T.Scene(),canvas=renderer.domElement
 pool.busy=true
 const camera=new T.OrthographicCamera(-3,3,3,-3,.1,48)
 const sun=new T.DirectionalLight(0xffefd5,2.45),rim=new T.DirectionalLight(0x9dcaff,1.42)
 sun.position.set(-5,9,5);rim.position.set(2,4,-6)
 scene.add(sun,rim,new T.HemisphereLight(0xfffcf4,0xc3cfef,1.8))
 canvas.setAttribute('aria-hidden','true')
 board.prepend(canvas)
 const rows=[...board.querySelectorAll('.pawn')]
 const models=[],pieces=replay.pieces,frames=replay.frames
 let stopped=false,raf,last=0,beat=-1,start=0,shots,index=0,depth
 const resize=new ResizeObserver(size)
 function size(){
  const w=board.clientWidth,h=board.clientHeight
  if(!w||!h)return
  renderer.setPixelRatio(Math.min(devicePixelRatio,2,1440/Math.max(w,h)))
  renderer.setSize(w,h,false)
  camera.top=3*h/w;camera.bottom=-camera.top
  camera.position.set(0,11,13);camera.lookAt(0,0,0);camera.updateProjectionMatrix()
  depth=h/w*Math.hypot(11,13)/11
 }
 function stop(){
  if(stopped)return
  stopped=true;pool.busy=false;cancelAnimationFrame(raf);resize.disconnect();watch.disconnect()
  for(const row of rows)row.classList.remove('rigged')
  for(const a of models)if(a)dispose(a)
  renderer.dispose();canvas.remove()
  if(cache===pool&&pool.lib.files.size>12)trim()
 }
 const watch=new MutationObserver(()=>{if(!board.isConnected)stop()})
 watch.observe(board.parentNode.parentNode,{childList:true})
 canvas.addEventListener('webglcontextlost',stop,{once:true})
 resize.observe(board);size()
 async function load(){
  while(index<pieces.length&&!stopped){
   const i=index++,p=pieces[i]
   try{
    const a=await actor(pool,p.id)
    if(stopped){dispose(a);return}
    a.visual.visible=false
    a.visual.scale.setScalar((p.raid?1.62:.99+.075*p.rank)/a.entry.height)
    a.visual.rotation.y=p.side?0:Math.PI
    models[i]=a;scene.add(a.visual)
   }catch{} // Keep that piece's illustrated sprite if its model is unavailable.
  }
 }
 function draw(now){
  if(stopped||!board.isConnected){stop();return}
  const dt=Math.min(.06,(now-last)/1000),n=Number(board.dataset.beat)
  last=now
  const {state,shots:targets}=frames[n],prev=frames[n-1]?.state||state
  if(n!==beat){
   beat=n;start=now
   shots=pieces.map((p,i)=>{
    const shot=targets.find(([a])=>a===i),cast=state[i][6]
    let target=shot?.[1]
    if(target==null){
     let best=Infinity
     for(const [j,q] of pieces.entries())if(q.side!==p.side&&state[j][2]){
      const d=Math.hypot(state[j][0]-state[i][0],state[j][1]-state[i][1])
      if(d<best){best=d;target=j}
     }
    }
    return {target,attacking:!!shot||!!cast,name:cast||'attack',duration:.51}
   })
  }
  const elapsed=now-start,k=Math.min(1,elapsed/420),ease=k*k*(3-2*k),pulse=Math.sin(Math.PI*Math.min(1,elapsed/515))
  for(const [i,a] of models.entries()){
   if(!a)continue
   const [x,y,hp,, ,flash,cast,reaction]=state[i],[px,py,alive]=prev[i]
   a.visual.visible=!!hp||!!alive&&elapsed<440
   if(!a.visual.visible)continue
   const p=pieces[i],act=shots[i],target=state[act.target]
   const dx=x-px,dy=y-py,run=!!(dx||dy)&&k<1
   const yaw=run?Math.atan2(dx,dy*depth):target&&act.target!==i?Math.atan2(target[0]-x,(target[1]-y)*depth):a.visual.rotation.y
   const reach=act.attacking?pulse*(cast ? .22 : .17):0,step=reaction==='Dodge' ? .24*pulse:0
   const s={x:px+dx*ease-2.5+Math.sin(yaw)*reach+Math.cos(yaw)*step,
    z:(py+dy*ease-2.12)*depth+Math.cos(yaw)*reach-Math.sin(yaw)*step,
    yaw,run,hp,guard:reaction==='Block',flash:flash&&elapsed<225 ? .15:0}
   if(act.attacking){
    if(p.id<8){
     act.key=cast?motion(a.entry,cast):a.entry.actions['attack-0']?'attack-0':'attack'
     s.action=act
    }else{s.mode='strike';s.attack=act}
   }
   pose(a,s,dt,p.id<8)
   if(!hp)a.visual.scale.multiplyScalar(Math.max(.01,1-2*dt))
   rows[i].classList.add('rigged')
  }
  renderer.render(scene,camera)
 }
 function loop(now){
  try{draw(now);if(!stopped)raf=requestAnimationFrame(loop)}
  catch(err){console.warn('Battle view',err.message);stop()}
 }
 load();load();load();raf=requestAnimationFrame(loop)
}
