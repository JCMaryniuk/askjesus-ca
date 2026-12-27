// Run with Node 24 from the repository root. No network or GPU required.
import {registerHooks} from 'node:module'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {skills,moves,petPower} from './sarko-cards/game.js'
import {motion,resolve} from './sarko-cards/battle-cast.js'
import {ModelLibrary,THREE as T,RPGStage} from './rpg3d.bundle.js'
const cast=JSON.parse(readFileSync('assets-3d.json'))
registerHooks({resolve(path,ctx,next){
 if(path==='./rigs/engine.js')return {url:new URL('./rpg3d.bundle.js',import.meta.url).href,shortCircuit:true}
 return next(path,ctx)
}})
globalThis.self=globalThis
globalThis.createImageBitmap=async()=>({width:1,height:1,close(){}})
const {serpent,gorilla,ribbon,ornament}=await import('./sarko-cards/battle-art.js')
const lib=new ModelLibrary()
lib.load=async file=>{
 if(!lib.files.has(file)){
  const data=readFileSync(file)
  lib.files.set(file,lib.loader.parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.length),''))
 }
 return lib.files.get(file)
}
let total=0,failed=0
const arms=new Set()
for(const key of ['h','m','p']){
 for(let i=0;i<(key==='h'?8:36);i++){
  const e=resolve(cast,key+i)
  try{
   if(e.motionFile)lib.motionFiles.set(e.motionFile,Promise.resolve(JSON.parse(readFileSync(e.motionFile)).map(c=>T.AnimationClip.parse(c))))
   const a=e.name==='Serpent'?serpent(e):e.name==='Gorilla'?gorilla(e):await lib.actor(e)
   a.mixer.clipAction(a.clips.get(e.actions.idle)).play();a.mixer.update(.12);ornament(a)
   if(e.pet){assert(a.halo);assert.equal(a.wings,undefined)}
   const scene=new T.Scene(),trail=ribbon(scene)
   scene.add(a.visual)
   const nodes=[],morphs=[]
   a.root.traverse(o=>{if(o.isBone)nodes.push(o);if(o.morphTargetInfluences)morphs.push(o)})
   assert(nodes.length)
   const labels=e.hero?skills[i].map(s=>s[0]):e.pet?[petPower(i,1).name]:moves[i]
   for(const name of labels){
    const m=motion(e,name),clip=a.clips.get(e.actions[m]||m)
    assert(clip, name+' missing '+m)
    a.mixer.stopAllAction()
    const action=a.mixer.clipAction(clip).reset().play()
    const states=new Set()
    for(const t of [0,.19,.39,.56,.74,.91]){
     action.time=t*clip.duration
     a.mixer.update(0);a.visual.updateMatrixWorld(true)
     a.follow(t*1000,t)
     assert(a.hitPoint.toArray().every(Number.isFinite))
     if(e.pet)assert(a.halo.position.toArray().every(Number.isFinite))
     const weights=morphs.flatMap(o=>o.morphTargetInfluences.map(v=>{assert(Number.isFinite(v));return v.toFixed(4)}))
     states.add(weights.join(',')+'|'+nodes.map(n=>n.matrixWorld.elements.map(v=>{assert(Number.isFinite(v));return v.toFixed(4)}).join(',')).join('/'))
     trail.update(a,'#fff',.6,t===0)
    }
    assert(states.size>1, name+' static')
    total++
   }
   if(e.hero&&a.tip)arms.add(e.name)
   a.mixer.stopAllAction()
   a.current=a.mixer.clipAction(a.clips.get(e.actions.idle)).reset().play()
   a.mixer.update(.2)
   if(a.gripFix){RPGStage.prototype.poseIdleSword(a);RPGStage.prototype.restoreSwordPose(a)}
   trail.dispose()
  }catch(err){console.error(key+i,e.name,err.stack);failed++}
 }
}
console.log({total,failed,heroTrailAnchors:arms.size,files:lib.files.size})

// Exercise the live stage with a deterministic clock and a renderer that
// checks scene transforms. This does not validate pixel output or WebGL.
let frame,now=0,renders=0,timers=[]
const stageSource=readFileSync('sarko-cards/battle-rigs.js','utf8')
 .replace('new T.WebGLRenderer(', 'new globalThis.HeadlessRenderer(')
 .replace('new ModelLibrary()','globalThis.testModels()')
 .replaceAll("import.meta.url","'http://test/sarko-cards/battle-rigs.js'")
 .replaceAll("from './battle-", "from '"+new URL('./sarko-cards/battle-',import.meta.url).href)
const original={fetch,performance,setTimeout}
globalThis.matchMedia=()=>({matches:false})
globalThis.window={WebGL2RenderingContext:true}
globalThis.devicePixelRatio=1
globalThis.document={hidden:false}
globalThis.requestAnimationFrame=f=>{frame=f;return 1}
globalThis.cancelAnimationFrame=()=>{frame=null}
globalThis.ResizeObserver=class {observe(){} disconnect(){}}
globalThis.fetch=async url=>({json:async()=>cast})
globalThis.performance={now:()=>now}
globalThis.setTimeout=(f,ms)=>timers.push([now+ms,f])
globalThis.testModels=()=>{
 const cache=new ModelLibrary()
 cache.actor=async e=>{
  const entry={...e}
  for(const k of ['file','motionFile'])if(entry[k])entry[k]=entry[k].split('/rigs/')[1]
  return lib.actor(entry)
 }
 return cache
}
let positions=[],sceneRoot
globalThis.HeadlessRenderer=class {
 domElement={setAttribute(){},addEventListener(){},remove(){}}
 setPixelRatio(){} setSize(){} dispose(){}
 render(scene,camera){
  renders++
  sceneRoot=scene
  scene.updateMatrixWorld(true)
  const burst=scene.children.find(o=>o.isInstancedMesh)
  if(burst?.visible)assert(burst.instanceMatrix.array.every(Number.isFinite))
  const roots=scene.children.filter(o=>o.isGroup)
  assert.equal(roots.length,2)
  for(const o of roots)assert(o.matrixWorld.elements.every(Number.isFinite))
  positions.push(roots[0].position.x)
 }
}
const {mount}=await import('data:text/javascript;base64,'+Buffer.from(stageSource).toString('base64'))
const classes=(...keys)=>{const s=new Set(keys);return {contains:k=>s.has(k),add:k=>s.add(k),remove:k=>s.delete(k)}}
function unit(rig,x,foe){
 const sprite={classList:classes(),getBoundingClientRect:()=>({left:x,bottom:180,width:100,height:145})}
 return {dataset:{rig,unit:rig},classList:classes(foe?'opponent':'lead'),offsetWidth:160,querySelector:()=>sprite}
}
const hero=unit('h0',60,false),foe=unit('m12',490,true),angle={}
const host={isConnected:true,classList:classes(),closest:()=>false,parentElement:{querySelector:()=>angle},append(){},
 getBoundingClientRect:()=>({width:650,height:250,left:0,bottom:250}),getClientRects:()=>[{}],
 querySelectorAll:()=>[hero,foe]}
function advance(){
 for(let j=0;j<68;j++){
  now+=16
  const due=timers.filter(([when])=>when<=now)
  timers=timers.filter(([when])=>when>now)
  for(const [,f] of due)f()
  frame(now)
 }
}
await mount(host);advance()
const initial=positions.at(-1)
for(const [from,to,label,reach] of [[hero,foe,'Strike',.65],[foe,hero,'Corruption Wave',0],[hero,hero,'Miraculous Heal',0]]){
 host.onbattle(from,to,label,{duration:900,color:'#ffda72',support:from===to,reach})
 advance()
 assert.equal(positions.at(-1),initial)
}
assert(Math.max(...positions)>initial+240)
angle.value='180';angle.oninput();advance()
assert(sceneRoot.children.find(o=>o.isGroup).rotation.y>Math.PI)
foe.dataset.rig=foe.dataset.unit='m32';await mount(host);advance()
host.onbattle(foe,hero,'Fang',{duration:900,reach:.68,color:'#8f7aff'})
advance()
host.isConnected=false;frame(now)
assert(!frame)
Object.assign(globalThis,original)
console.log({renders,repeatedActions:'pass',rotation:'pass',swap:'pass',cleanup:'pass'})

await lib.dispose()
assert.equal(failed,0)
assert.equal(total,176)
