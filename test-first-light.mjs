// Node 24, from the repository root. Exercise the town geometry and combat simulation.
import {registerHooks} from 'node:module'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
registerHooks({resolve(path,ctx,next){
 if(path==='./rigs/engine.js')return {url:new URL('./rpg3d.bundle.js',import.meta.url).href,shortCircuit:true}
 return next(path,ctx)
}})
const {stops,city}=await import('./sarko-cards/first-light.js')
const {roster,foes,fighter,encounter,command,advance,dist,pathTo,canWalk,travel,danger}=await import('./sarko-cards/field-combat.js')
const cast=JSON.parse(readFileSync('assets-3d.json'))
const origin={x:0,z:6}
for(const arena of [false,true]){
 const zone=city(arena);zone.animate(1);zone.root.updateMatrixWorld(true)
 let parts=0
 zone.root.traverse(o=>{
  assert(o.matrixWorld.elements.every(Number.isFinite))
  if(o.isInstancedMesh){assert(o.instanceMatrix.array.every(Number.isFinite));parts+=o.count}
 })
 assert(parts>500);console.log(arena?'Wilds':'Town',parts);zone.dispose()
}
let count=0
for(const s of [...stops,origin]){
 const start=s===origin?origin:pathTo(origin,s).at(-1)
 for(const goal of stops){
  const pos={x:start.x,z:start.z}
  for(const n of pathTo(pos,goal)){
   const dx=n.x-pos.x,dz=n.z-pos.z
   for(let k=0;k<30;k++){travel(pos,dx/30,dz/30,false);assert(canWalk(pos.x,pos.z))}
  }
  assert(dist(pos,goal)<1.15,goal.name+' unreachable from '+s.name+' at '+JSON.stringify(pos))
  count++
 }
}
console.log('Routes',count)
for(let i=0;i<8;i++){
 const p=fighter(cast,i),f=encounter(cast,0)
 p.z=f.z+1.5;p.hp=44
 assert(p.entry.actions[roster[i][0]])
 assert(command(p,f,'skill'))
 for(let j=0;j<114;j++)advance(p,f,1/60,()=>{})
 assert(i===0?p.hp>44:f.hp<90)
 assert(!command(p,f,'skill'))
}
const zone={x:0,z:0,radius:1.2,dx:0,dz:1,length:6,lane:true}
assert(danger(zone,{x:0,z:5})&&!danger(zone,{x:3,z:4}))
for(const kind of ['guard','dodge','idle']){
 const p=fighter(cast,0),f=encounter(cast,0)
 p.z=f.z+1
 for(let j=0;j<170;j++){
  if(f.mode==='strike'&&f.age===0){if(kind==='dodge')command(p,f,'dodge');if(kind==='guard')p.guard=true}
  advance(p,f,1/60,()=>{})
 }
 assert.equal(p.hp,kind==='guard'?96:kind==='dodge'?100:85)
}
let victories=0
for(let id of foes)for(let i=0;i<8;i++){
 const p=fighter(cast,i),f=encounter(cast,id)
 for(let j=0;j<60*60&&p.hp&&f.hp;j++){
  if(f.mode==='windup'&&f.attack.wind-f.age<.095)command(p,f,'dodge',{x:p.x>0?-1:1,z:0})
  if(!p.action){
   const d=dist(p,f)
   if(d>2.67&&i<6)travel(p,(f.x-p.x)*.095/d,(f.z-p.z)*.095/d,true)
   else if(f.mode!=='windup'||f.attack.wind-f.age>.76)command(p,f,p.skill===0&&i!==0?'skill':'strike')
  }
  advance(p,f,1/60,()=>{})
  assert([p.hp,f.hp,p.x,p.z,f.x,f.z].every(Number.isFinite))
 }
 if(!f.hp)victories++
}
console.log('Winning matchups',victories,'of',foes.length*8)
assert.equal(victories,foes.length*8)

for(const id of foes){
 const p=fighter(cast,0),f=encounter(cast,id)
 p.x=-4;p.z=.55;f.x=4;f.z=-.55
 p.guard=true
 let lanes=0
 for(let i=0;i<600;i++){
  advance(p,f,1/60,()=>{})
  if(f.mode==='recover'){
   if(f.attack.lane)lanes++
   assert(dist(p,f)>=f.spacing-.001 && dist(p,f)<3.22,'melee clearance '+id)
  }
 }
 assert(lanes>0)
}
console.log('Charge spacing',foes.length)
