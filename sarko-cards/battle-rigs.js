import {THREE as T,ModelLibrary,RPGStage} from './rigs/engine.js'
import {resolve,motion} from './battle-cast.js'
import {ornament,serpent,gorilla,ribbon,impact} from './battle-art.js'

const reduced=matchMedia('(prefers-reduced-motion:reduce)')
let catalogue
const stages=new Map()
const base=new URL('./rigs/',import.meta.url)
const clamp=x=>Math.max(0,Math.min(1,x))
const smooth=x=>clamp(x)**2*(3-2*clamp(x))
function play(a,key,duration,hold=false){
 const clip=a.clips.get(a.entry.actions[key]??key)
 if(!clip)return false
 const act=a.mixer.clipAction(clip)
 if(a.current!==act){
  a.current?.fadeOut(.08)
  act.reset().fadeIn(.08)
 }else act.reset()
 act.clampWhenFinished=hold
 act.setLoop(duration?T.LoopOnce:T.LoopRepeat,duration?1:Infinity)
 act.setEffectiveTimeScale(duration?clip.duration/duration:1)
 act.play()
 a.current=act
 return true
}

class Stage{
 constructor(type){
  this.type=type
  this.renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'})
  this.canvas=this.renderer.domElement
  this.canvas.className='castCanvas'
  this.canvas.setAttribute('aria-hidden','true')
  this.canvas.addEventListener('webglcontextlost',()=>this.close())
  this.scene=new T.Scene()
  this.burst=impact(this.scene)
  this.camera=new T.OrthographicCamera(0,1,1,0,1,5000)
  this.camera.position.z=2000
  this.library=new ModelLibrary()
  this.rows=new Map()
  this.scene.add(new T.HemisphereLight(0xfff4e9,0xbecbea,1.65))
  for(const [color,power,x,y,z] of [[0xffeed1,2.05,-3,6,4],[0x92dfff,3,3,4,-4],[0xffcc8b,1.1,5,1,2]]){
   const light=new T.DirectionalLight(color,power)
   light.position.set(x,y,z);this.scene.add(light)
  }
  this.observer=new ResizeObserver(()=>this.dirty=true)
  this.last=performance.now()
  this.next=t=>{
   try{this.tick(t)}catch(err){console.warn('Battle renderer stopped',err.message);this.close()}
  }
  this.frame=requestAnimationFrame(this.next)
 }
 async attach(host,cast){
  this.host=host;this.dirty=true;this.observer.disconnect();this.observer.observe(host)
  host.append(this.canvas)
  const wanted=new Set(),pending=[]
  for(const node of host.querySelectorAll('[data-rig]')){
   const key=node.dataset.rig,slot=node.dataset.pet?'pet'+node.dataset.pet:node.classList.contains('foeSide')||node.classList.contains('opponent')?'foe':node.dataset.unit||'lead'
   const token=slot+':'+key
   const sprite=node.querySelector(':scope > .sprite')
   if(!sprite)continue
   wanted.add(token)
   let row=this.rows.get(token)
   if(!row){
    row={token,key,node,sprite,right:slot==='foe'}
    this.rows.set(token,row)
    row.ready=this.load(row,resolve(cast,key)).catch(err=>{
     if(!this.closed)console.warn('Rig unavailable',key,err.message)
     this.drop(row)
    })
   }
   row.node=node;row.sprite=sprite
   this.observer.observe(sprite)
   if(row.a)sprite.classList.add('rigged')
   pending.push(row.ready)
  }
  for(const row of this.rows.values())if(!wanted.has(row.token))this.drop(row)
  await Promise.all(pending)
  for(const row of this.rows.values())if(row.a)row.sprite.classList.add("rigged")
 }
 async load(row,entry){
  for(const k of ['file','motionFile'])if(entry[k])entry[k]=new URL(entry[k],base).href
  let lib
  if(entry.file){
   lib=this.library
   // Keep only active sources in the cache, including clones used by pets.
   if(!this.users)this.users=new Map()
   row.entry=entry
   this.users.set(entry.file,(this.users.get(entry.file)||0)+1)
  }
  const a=entry.name==='Serpent'?serpent(entry):entry.name==='Gorilla'?gorilla(entry):await lib.actor(entry)
  row.a=a
  if(row.removed){this.free(row);return}
  row.trail=ribbon(this.scene)
  this.scene.add(a.visual)
  play(a,'idle');a.mixer.update(.12);ornament(a)
  row.sprite.classList.add('rigged')
  this.dirty=true
 }
 free(row){
  const a=row.a
  if(!a)return
  a.mixer.stopAllAction();a.mixer.uncacheRoot(a.root)
  for(const part of [...a.ownedMaterials,...a.ownedGeometries||[]])part.dispose()
  a.root.traverse(obj=>obj.skeleton?.dispose())
  this.scene.remove(a.visual);row.trail?.dispose()
 }
 drop(row){
  if(row.removed)return
  row.removed=true;row.sprite?.classList.remove('rigged')
  this.rows.delete(row.token);this.free(row)
  if(row.entry){
   const {file,motionFile}=row.entry,n=this.users.get(file)-1
   if(n){this.users.set(file,n);return}
   this.users.delete(file)
   const cache=this.library.files
   if(cache.has(file)){
    const retired=new ModelLibrary()
    retired.files.set(file,cache.get(file))
    cache.delete(file);retired.dispose()
   }
   if(motionFile)this.library.motionFiles.delete(motionFile)
  }
 }
 layout(){
  const b=this.host.getBoundingClientRect(),w=b.width,h=b.height
  if(!w||!h)return
  this.dirty=false
  this.renderer.setPixelRatio(Math.min(2,devicePixelRatio,1600/w))
  this.renderer.setSize(w,h,false)
  Object.assign(this.camera,{right:w,top:h});this.camera.updateProjectionMatrix()
  for(const r of this.rows.values()){
   const s=r.sprite.getBoundingClientRect()
   r.x=s.left+s.width*.5-b.left;r.y=b.bottom-s.bottom+3
   r.height=Math.min(s.height*1.05,r.node.offsetWidth*1.34,(h-r.y-3)/(r.a?.entry.pet?1.18:1.04),w*(this.type==='preview'?.44:.65)/(r.a?.span||1))
   if(r.a)r.a.visual.scale.setScalar(Math.max(1,r.height)/r.a.entry.height)
  }
 }
 perform(node,target,name,opt){
  const rows=Array.from(this.rows.values())
  const r=rows.find(o=>o.node===node),to=rows.find(o=>o.node===target)
  if(!r?.a||!to||reduced.matches)return
  const a=r.a
  let key=motion(a.entry,name)
  if(a.entry.hero&&key==='attack'&&/^(Attack|Strike|Basic attack)$/i.test(name)){
   const combo='attack-'+((r.combo||0)%3)
   if(a.clips.has(combo))key=combo
   r.combo=(r.combo||0)+1
  }
  const now=performance.now()
  const step=opt.reach>.08&&r!==to
  const time=opt.duration/1000
  const windup=step?.18:0
  const timing=a.entry.timings?.[key]
  const fraction=timing?Math.max(.24,Math.min(.72,timing.impact/timing.duration)):.48
  // Keep contact aligned with the card engine's existing impact frame.
  const clip=a.clips.get(a.entry.actions[key]??key)||a.clips.get(a.entry.actions.attack)
  if(!clip)return
  r.action={now,step,time,key,windup,fraction,to,color:opt.color,reach:opt.reach,clip}
  if(step)play(a,a.entry.actions.run?'run':'walk')
  const current=r.action
  setTimeout(()=>{
   if(r.removed||to.removed||current!==r.action||!to.a)return
   if(!opt.evade)this.burst.fire(to,opt.color,opt.support,r.right?-1:1,performance.now())
   if(r===to||opt.support)return
   const miss=opt.evade&&to.a.entry.actions.dodge
   const down=to.node.classList.contains('down')
   const react=down?'defeat':miss?'dodge':'hit'
   if(play(to.a,react,down?.83:.35,true)){
    to.action=null;to.reaction={now:performance.now(),down}
   }
  },opt.duration*.54)
  r.reaction=null
 }
 tick(t){
  if(this.closed)return
  if(!this.host?.isConnected||this.host.closest('dialog:not([open])')){this.close();return}
  this.frame=requestAnimationFrame(this.next)
  if(document.hidden||(!this.host.getClientRects().length))return
  if(this.dirty)this.layout()
  const dt=Math.min(.1,(t-this.last)/1000);this.last=t
  for(const r of this.rows.values()){
   if(!r.a||!r.height)continue
   const a=r.a,dir=r.right?-1:1,act=r.action,react=r.reaction
   let x=r.x,y=r.y,z=0,angle=dir*1.07,alpha=0
   if(a.gripFix)RPGStage.prototype.restoreSwordPose(a)
   if(act){
    const u=clamp((t-act.now)/(act.time*1000)),d=act.to
    if(u>=act.windup&&!act.started){
     act.started=true
     if(!play(a,act.key,act.time,true))play(a,'attack',act.time,true)
    }
    if(act.started){
     const p=u<.54?act.fraction*clamp((u-act.windup)/(.54-act.windup)):act.fraction+(1-act.fraction)*smooth((u-.54)/.46)
     a.current.paused=true;a.current.time=act.clip.duration*p
    }
    const thrust=smooth(u/.41)*(1-smooth((u-.61)/.39))
    if(d&&!d.removed&&d!==r){
     x+=(d.x-r.x)*act.reach*thrust
     y+=(d.y-r.y)*act.reach*thrust
     if(act.step)y+=Math.sin(u*Math.PI)*r.height*.065
     angle+=(Math.atan2(d.x-r.x,(d.y-r.y)*.54)-angle)*Math.sin(Math.PI*u)*.74
    }
    z=180;alpha=Math.sin(Math.PI*clamp((u-.19)/.59))*.82
    if(u>=1){r.action=null;play(a,'idle')}
   }else if(react){
    const u=clamp((t-react.now)/350)
    x-=dir*Math.sin(Math.PI*u)*r.height*.08
    if(u>=1&&!react.down){r.reaction=null;play(a,'idle')}
   }
   if(!act&&!react&&r.node.classList.contains('down')&&!r.ko){play(a,'defeat',.7,true);r.ko=true}
   if((r.ko||react?.down)&&!r.node.classList.contains('down')){r.ko=false;r.reaction=null;play(a,'idle')}
   const still=reduced.matches
   a.visual.position.set(x,y,z)
   a.visual.rotation.y=angle+(this.spin||0)
   a.mixer.update(still?0:dt)
   if(a.gripFix)RPGStage.prototype.poseIdleSword(a)
   a.visual.updateMatrixWorld(true)
   a.follow(t,act?clamp((t-act.now)/(act.time*1000)):-1,react?Math.sin(Math.PI*clamp((t-react.now)/350)):0,still)
   r.trail.update(a,act?.color,still?0:alpha,false)
  }
  this.burst.tick(t)
  this.renderer.render(this.scene,this.camera)
 }
 close(){
  if(this.closed)return
  this.closed=true;cancelAnimationFrame(this.frame);this.observer.disconnect()
  for(const row of this.rows.values())this.drop(row)
  this.burst.dispose();this.library.dispose();this.renderer.dispose();this.canvas.remove()
  stages.delete(this.type)
 }
}
export async function mount(host){
 if(!host||!window.WebGL2RenderingContext)return
 catalogue??=fetch(new URL('cast.json',base)).then(r=>r.json()).catch(err=>{catalogue=null;throw err})
 const cast=await catalogue
 if(!host.isConnected||host.closest('dialog:not([open])'))return
 const type=host.classList.contains('previewStage')?'preview':'field'
 let stage=stages.get(type)
 if(!stage){stage=new Stage(type);stages.set(type,stage)}
 const slider=host.parentElement.querySelector('[data-angle]')
 if(slider){
  slider.value=String(Math.round((stage.spin||0)*180/Math.PI))
  slider.oninput=()=>stage.spin=Number(slider.value)*Math.PI/180
 }
 host.castPoint=node=>{
  const r=Array.from(stage.rows.values()).find(o=>o.node===node)
  const p=r?.a?.hitPoint
  return p&&p.x>0?[p.x,host.clientHeight-p.y,r.height]:null
 }
 host.onbattle=(from,to,name,opt)=>stage.perform(from,to,name,opt)
 await stage.attach(host,cast)
}
