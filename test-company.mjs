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
const {hike,nextStep,finishNode,trigger}=await import('./sarko-cards/journey.js')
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
   assert.equal(trigger(t,n),n)
   if(i<10){
    assert.equal(n.type,'fight')
    const b=fightFor(s)
    for(const e of b.enemies)assert([32,33].includes(e.id)||resolve(cast,'m'+e.id).height,e.name)
    let state='next'
    while(state==='next'&&b.turn<22){
     const c=cue(b)
     b.focus=c.e.i
     state=round(b,b.bond===4?4:(c.k+1)%3)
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
   s.trail={done:[...t.done],pos:n}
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
while(state==='next'&&b.turn<3)state=round(b,(cue(b).k+2)%3)
assert.equal(state,'lost')
assert.equal(fightFor(s).turn,0)
console.log({books,fights,chapters:all.size})
