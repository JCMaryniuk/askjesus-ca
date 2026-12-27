// Run with Node 24 from the repository root.
import {registerHooks} from 'node:module'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {areas,offset,makeTrip,unlock,slot,hike,walkable,length,trigger,finishNode,nextStep,bonus,checkpoint} from './sarko-cards/journey.js'
import {intent,turnStart,turnTick,lightNames} from './sarko-cards/tactics.js'
const server=readFileSync('cards-server.js','utf8')
assert(server.includes('journey.css'))
registerHooks({resolve(path,ctx,next){
 if(path==='./rigs/engine.js')return {url:new URL('./rpg3d.bundle.js',import.meta.url).href,shortCircuit:true}
 if(path.startsWith('./'))assert(server.includes(path.split('?')[0].split('/').at(-1)),'Game server missing '+path)
 return next(path,ctx)
}})
globalThis.matchMedia=()=>({matches:false})
const {prepareCompanion,explore}=await import('./sarko-cards/adventure.js')
assert.equal(typeof explore,'function')
const {city}=await import('./sarko-cards/first-light.js')
const {encounter,fighter,command,advance,travel}=await import('./sarko-cards/field-combat.js')
const cast=JSON.parse(readFileSync('assets-3d.json'))
const data={wins:[]},ids=new Set()
let routes=0,stages=0,walks=0
assert(!unlock(9,0,data))
for(let h=0;h<8;h++){
 assert(!unlock(offset+1,h,data))
 for(let id=h?offset:0;id<areas.length;id++){
  assert(unlock(id,h,data),'locked '+id)
  const t=makeTrip(id,h)
  if(!h)for(const battle of [false,true]){
   const zone=city(battle,t)
   zone.animate(1);zone.root.updateMatrixWorld(true)
   zone.root.traverse(o=>{
    if(o.isInstancedMesh)assert(o.instanceMatrix.array.every(Number.isFinite))
    assert(o.matrixWorld.elements.every(Number.isFinite))
   })
   zone.dispose();stages++
  }
  let pos=t.pos
  assert(!trigger(t,pos))
  if(t.vault)assert(trigger(t,t.guardian).locked)
  for(const n of t.nodes.slice(1)){
   const path=hike(t,pos,n)
   assert(path.length)
   let target
   for(const w of path){
    for(let i=0;i<200&&length(pos,w)>.12;i++){
     const fraction=Math.min(1,.091/length(pos,w))
     pos={x:pos.x+(w.x-pos.x)*fraction,z:pos.z+(w.z-pos.z)*fraction}
     assert(walkable(t,pos),'off path '+t.key+' '+n.index)
     target=trigger(t,pos)
     if(target)break
    }
    if(target)break
   }
   assert.equal(target?.index,n.index,'wrong encounter '+t.key+' '+n.index)
   if(n.type==='exit')break
   if(n.type==='fight'){
    ids.add(n.foe);assert(lightNames[n.foe]);data.wins.push(n.foe)
    assert.equal(nextStep(t).index,n.index)
   }
   assert(finishNode(t,n));assert(!finishNode(t,n))
   pos=n;checkpoint(t,data,pos)
   const restored=makeTrip(id,h,data.trips[t.key])
   assert(!trigger(restored,pos));assert.equal(restored.done.size,t.done.size)
   walks++
  }
  assert.equal(bonus(t),t.vault?15:5)
  assert.equal(nextStep(t),t.end);assert(data.clears[slot(id,h)]);routes++
 }
}
console.log({routes,walks,stages,enemies:ids.size})
let turns=0,live=0
for(const id of ids)for(let h=0;h<8;h++){
 const p=fighter(cast,h),f=encounter(cast,id)
 for(let i=0;i<12&&f.hp;i++){
  const choice=(intent(f)+1)%3
  const q=turnStart(p,f,choice,id)
  assert(q.win&&q.name)
  for(let j=0;j<60;j++)turnTick(p,f,q,1/60,()=>{})
 }
 assert(f.hp===0&&p.hp===100);turns++
 const a=fighter(cast,h),b=encounter(cast,id)
 a.x=-4;a.z=.55;b.x=4;b.z=-.55
 for(let i=0;i<3000&&a.hp&&b.hp;i++){
  const d=length(a,b)
  if(!a.action){
   if(d>2.8&&h<6)travel(a,(b.x-a.x)*.087/d,(b.z-a.z)*.087/d,true)
   else command(a,b,h!==0&&!a.skill?'skill':'strike')
  }
  advance(a,b,1/60,()=>{})
 }
 if(!b.hp)live++
}
console.log({turns,live})
assert.equal(turns,live)

globalThis.self=globalThis
globalThis.createImageBitmap=async()=>({width:1,height:1,close(){}})
const {ModelLibrary,THREE:T}=await import('./rpg3d.bundle.js')
const {gorilla,serpent}=await import('./sarko-cards/battle-art.js')
const {resolve}=await import('./sarko-cards/battle-cast.js')
const lib=new ModelLibrary()
lib.load=async file=>{
 if(!lib.files.has(file)){
  const bytes=readFileSync(file)
  lib.files.set(file,lib.loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),''))
 }
 return lib.files.get(file)
}
for(let i=0;i<36;i++){
 const e=resolve(cast,'p'+i)
 if(e.motionFile)lib.motionFiles.set(e.motionFile,Promise.resolve(JSON.parse(readFileSync(e.motionFile)).map(c=>T.AnimationClip.parse(c))))
 const a=e.name==='Serpent'?serpent(e):e.name==='Gorilla'?gorilla(e):await lib.actor(e)
 prepareCompanion(a)
 a.visual.scale.setScalar(1.28/e.height)
 a.visual.position.set(-2.8,.095,-1.1);a.visual.rotation.y=1.3
 for(let j=0;j<12;j++){
  a.mixer.update(.08);a.visual.updateMatrixWorld(true);a.follow(j*80)
  assert(a.halo.position.length()<1.65&&a.halo.position.y>.62,'detached halo '+e.name)
 }
 assert(!a.wings)
}
lib.dispose()
console.log('Companion pose checks',36)
