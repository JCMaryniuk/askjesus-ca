// Run with Node 24 from the repository root.
import {registerHooks} from 'node:module'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const server=readFileSync('cards-server.js','utf8')
assert(server.includes('company.css'))
registerHooks({resolve(path,ctx,next){
 if(path==='./rigs/engine.js')return {url:new URL('./rpg3d.bundle.js',import.meta.url).href,shortCircuit:true}
 if(path.startsWith('./'))assert(server.includes(path.split('?')[0].split('/').at(-1)),'Game server missing '+path)
 return next(path,ctx)
}})
globalThis.matchMedia=()=>({matches:false})
const {company}=await import('./sarko-cards/company.js')
assert.equal(typeof company,'function')
const {newBook,loadBook,fromTable,chapter,trailFor,fightFor,cue,plan,aim,contact,settle,recordWin,advanceBook}=await import('./sarko-cards/company-rules.js')
const {hike,nextStep,finishNode,trigger,patrol,stalk,inside,project,sees,distance}=await import('./sarko-cards/wild.js')
const {campaignPages}=await import('./sarko-cards/campaign.js')
const {resolve}=await import('./sarko-cards/battle-cast.js')
const {lightNames}=await import('./sarko-cards/tactics.js')
const cast=JSON.parse(readFileSync('assets-3d.json'))
const defaultIds=[0,4,5,7]
assert.throws(()=>newBook([0,1,2,2]))
assert.throws(()=>newBook([1,2,3,4]))
assert.deepEqual(fromTable({party:defaultIds.map(id=>({id})),total:5,story:{route:[1],difficulty:'Medium'}}).ids,defaultIds)
function round(b,cmd){
 const q=plan(b,cmd)
 assert(q)
 for(const e of q.events){
  assert(e.key)
  if(aim(b,e))contact(b,e)
 }
 return settle(b)
}
let fights=0,books=0
const all=new Set()
for(let a=1;a<=5;a++)for(let j=a+1;j<=6;j++)for(let k=j+1;k<=7;k++){
 for(const level of ['Easy','Medium','Hard'])for(let x=0;x<2;x++)for(let y=0;y<2;y++){
  const s=newBook([0,a,j,k],level)
  s.choices={4:x,7:y}
  for(let i=0;i<=10;i++){
   assert.equal(s.step,i)
   for(const p of campaignPages({total:s.step,end:i===10?'First Light restored':null}))all.add(p.chapter)
   const t=trailFor(s),n=nextStep(t)
   assert(hike(t,t.pos,n).length)
   assert.equal(trigger(t,n),i===10?n:undefined)
   if(i<10){
    assert.equal(n.type,'fight')
    const b=fightFor(s)
    for(const e of b.enemies)assert([32,33].includes(e.id)||resolve(cast,'m'+e.id).height,e.name)
    let state='next'
    while(state==='next'&&b.turn<22){
     const c=cue(b)
     b.focus=c.e.i
     state=round(b,b.bond===4?0:c.wave||i>=6?1:0)
    }
    assert.equal(state,'won',chapter(s).name)
    const pet=recordWin(s,b)
    if(pet!=null)assert(lightNames[pet],String(pet))
    assert(s.hp.every(h=>h>0))
    fights++
    finishNode(t,n)
   }else{
    while(nextStep(t).type==='view')finishNode(t,nextStep(t))
   }
   s.trail={open:1,done:[...t.done],pos:n}
   globalThis.localStorage={getItem:()=>JSON.stringify(s)}
   const again=trailFor(loadBook())
   assert.equal(nextStep(again).type,'exit')
   assert(hike(again,again.pos,again.end).length)
   assert.equal(trigger(again,again.end),again.end)
   advanceBook(s)
  }
  assert(s.finished)
  books++
 }
}
assert.equal(all.size,17)
assert.equal(books,420)
assert.equal(fights,4200)
const s=newBook(defaultIds,'Hard')
s.hp[1]-=33
let b=fightFor(s)
round(b,3)
assert(b.team[1].hp>s.hp[1]&&b.team[0].cd>0)
assert.equal(plan(b,3),undefined)
s.step=9;s.hp.fill(1);b=fightFor(s)
let state='next'
while(state==='next'&&b.turn<3)state=round(b,0)
assert.equal(state,'lost')
assert.equal(fightFor(s).turn,0)
console.log({books,fights,chapters:all.size})

const walk=newBook(defaultIds)
const field=trailFor(walk)
assert.equal(trigger(field,field.end).locked,field.fight)
assert.equal(trigger(field,field.chest),field.chest)
assert.equal(trigger(field,field.fight),undefined)
const p={x:0,z:0},m={...patrol(field,0),i:0,x:0,z:-6,yaw:0}
assert(sees(field,m,p))
assert(!sees(field,{...m,yaw:Math.PI},p))
assert(!sees(field,{...m,x:-6,z:0},{x:-6,z:6}))
assert.equal(stalk(field,m,[p],.03),'alert')
let frames=0
while(stalk(field,m,[p],.03)!=='touch')assert(++frames<90)
assert(distance(m,p)<=1.08)
const runaway={...patrol(field,0),i:0,x:0,z:-6,yaw:0}
for(let i=0;i<90;i++){
 const r=stalk(field,runaway,[{x:0,z:Math.min(14,i*.24)}],.03)
 assert.notEqual(r,'touch')
}
assert.equal(runaway.modeAI,'patrol')
let paths=0,roamers=0
for(let step=0;step<=10;step++){
 walk.step=step
 const t=trailFor(walk)
 for(let x=-14;x<=14;x+=2)for(let z=-14;z<=14;z+=2){
  const dest=project(t,{x,z})
  assert(inside(t,dest))
  const path=hike(t,t.pos,dest)
  assert(path.length)
  let prev=t.pos
  for(const q of path){
   for(let i=0;i<40;i++)assert(inside(t,{x:prev.x+(q.x-prev.x)*i/40,z:prev.z+(q.z-prev.z)*i/40}),JSON.stringify({step,x,z,prev,q}))
   prev=q
  }
  paths++
 }
 for(const i of t.pack.keys()){
  const f={...patrol(t,i),i}
  const places=new Set()
  for(let j=0;j<2400;j++){
   stalk(t,f,[],.03)
   assert(inside(t,f),JSON.stringify({step,i,f}))
   places.add(f.cursor)
  }
  assert(places.size>=5,'Patrol stuck '+step+'/'+i)
  roamers++
 }
}
console.log({paths,roamers,cover:true,pursuit:true,escape:true,contact:true})

for(let i=0;i<8;i++){
 const book=newBook(i?[0,i,...[1,2,3].filter(k=>k!==i).slice(0,2)]:defaultIds)
 book.lead=i?1:0
 const sim=(cmd,face=1)=>{
  const f=fightFor(book),q=plan(f,cmd,()=>(face-.5)/6)
  for(const ev of q.events)if(aim(f,ev))contact(f,ev)
  return {loss:f.team.reduce((n,h)=>n+h.max-h.hp,0),q,f}
 }
 const a=sim(0),guard=sim(1),miss=sim(2),evade=sim(2,6),skill=sim(3)
 assert(guard.loss<a.loss&&guard.loss>0)
 assert.equal(miss.loss,a.loss)
 assert.equal(evade.loss,0)
 assert(!miss.q.evade&&evade.q.evade)
 assert.equal(skill.f.team[book.lead].cd,3)
 book.bond=4
 assert(sim(0).q.united)
 assert(!sim(1).q.united)
 assert.equal(plan(fightFor(book),4),undefined)
}
console.log('Attack, block, dodge, skill and full bond passed for all eight heroes')
