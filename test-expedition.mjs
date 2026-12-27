import assert from 'node:assert/strict'
import {expedition,advance,command,snapshot,gateKeeper} from './sarko-cards/expedition.js'
import {newBook,title,haven,trailFor,full,fightFor,plan,aim,contact,settle,recordWin,openChest,switchTrail,advanceBook} from './sarko-cards/company-rules.js'
import {nextStep,inside,hike,distance} from './sarko-cards/wild.js'
import {companyRooms} from './company-server.js'
const ids=[0,4,5,7],all=[0,1,2,3]
const doIt=(r,i,op,data={})=>command(r,i,{op,seq:r.seq,...data})
const ready=r=>{const seq=r.seq;for(const i of all)command(r,i,{op:'ready',seq})}
const fresh=(s=newBook(ids))=>{
 const r=expedition(s)
 r.people=all.map(i=>({i,levels:Array(7).fill(0),seen:0}))
 doIt(r,0,'start')
 if(r.mode==='road')doIt(r,1,'road',{n:0})
 ready(r);assert.equal(r.mode,'walk')
 return r
}
function step(r,n=1){
 for(let k=0;k<n;k++){
  r.people.forEach(p=>p.seen=r.now)
  advance(r,r.now+100)
 }
}
function fight(r){
 let count=0
 while(r.mode==='fight'){
  assert(++count<24)
  const before=JSON.stringify(r.b)
  const seq=r.seq
  for(const i of all)doIt(r,i,'move',{cmd:0,target:r.b.focus})
  assert.equal(r.mode,'replay')
  assert.equal(JSON.stringify(r.round.before),before)
  const b=structuredClone(r.round.before)
  const unit=i=>i==null?null:i<4?b.team[i]:b.enemies[i-4]
  for(const e of r.round.queue)contact(b,{...e,source:unit(e.source),target:unit(e.target)})
  for(const [j,u] of [...r.b.team,...r.b.enemies].entries())assert.equal(unit(j).hp,u.hp)
  command(r,2,{op:'ready',seq});assert.equal(r.ready.length,0)
  ready(r)
 }
 assert.equal(r.mode,'won')
 ready(r)
 assert.equal(r.mode,'gather')
 ready(r)
 assert.equal(r.mode,'walk')
 return count
}
let r=fresh()
doIt(r,1,'go',{x:5,z:10});doIt(r,2,'go',{x:-5,z:10});step(r,10)
assert(r.actors[1].x>1&&r.actors[2].x< -1)
assert.equal(r.actors[0].x,0)
doIt(r,3,'go',{x:0,z:-4})
for(let i=0;i<100&&r.mode==='walk';i++)step(r)
assert.equal(r.mode,'fight')
assert(r.message.startsWith('Hailey'))
const m=r.seq
doIt(r,0,'move',{cmd:0,target:0})
doIt(r,0,'move',{cmd:1,target:0})
assert.equal(r.picks[0].cmd,0)
doIt(r,1,'move',{cmd:1,target:0})
doIt(r,2,'move',{cmd:2,target:1})
doIt(r,3,'move',{cmd:3,target:2})
assert.equal(r.mode,'replay')
assert(r.round.queue.some(q=>q.key==='celestial_volley'))
ready(r);fight(r)
doIt(r,2,'go',r.t.end)
for(let i=0;i<120&&r.mode==='walk';i++)step(r)
assert.equal(r.mode,'exit')
assert(r.message.startsWith('Amaya'))
doIt(r,0,'ready');assert.equal(r.mode,'exit')
ready(r);assert.equal(r.mode,'story');assert.equal(r.s.step,1)
for(const i of all)assert.equal(snapshot(r,i).s.step,1)
command(r,0,{op:'move',seq:m,cmd:0,target:0});assert.equal(r.mode,'story')
let elites=0
for(let k=0;k<=10;k++){
 const s=newBook(ids);s.step=k
 r=fresh(s)
 const t=r.t,g=t.gate
 assert(inside(t,g)&&hike(t,t.pos,g).length)
 Object.assign(r.actors[2],g)
 doIt(r,2,'gate');assert.equal(r.mode,'walk')
 r.people[3].levels[g.skill]=g.need
 assert.equal(gateKeeper(r),3)
 doIt(r,2,'gate');assert.equal(r.mode,'gate')
 ready(r);ready(r);assert(s.den)
 if(g.elite!=null){
  Object.assign(r.actors[1],r.mobs[0]);step(r)
  assert.equal(r.mode,'fight');fight(r)
  assert(s.elites.includes(g.elite)&&s.partner===g.elite)
  elites++
 }
 const chest=r.t.chest
 Object.assign(r.actors[1],chest)
 doIt(r,1,'go',chest);step(r)
 assert.equal(r.mode,'chest')
 assert.equal(s.chests,1)
 assert.equal(s.fruits.reduce((a,b)=>a+b),2)
 assert(s.hp.every((v,i)=>v<=full(s,s.ids[i])))
 ready(r);doIt(r,0,'return');ready(r);ready(r)
 assert(!s.den)
 assert.equal(s.step,k);assert.equal(r.t.packGone,false)
 assert(s.sideTrail.done.includes(1))
 assert(!r.t.done.has(1))
 doIt(r,2,'gate');ready(r);ready(r)
 assert(r.t.done.has(1)&&!r.mobs.length)
 assert.equal(s.chests,1)
}
let post
companyRooms({post(path,parser,fn){post=fn}},{json(){}})
function request(body,expected=200){
 let response,code=200
 post({body,ip:'local',is:()=>true},{set(){},status(n){code=n;return this},json(x){response=structuredClone(x)}})
 assert.equal(code,expected)
 return response
}
const host=request({op:'create',ids,difficulty:'Easy'})
const clients=[host,...[1,2,3].map(()=>request({op:'join',id:host.id}))]
request({op:'join',id:host.id},400)
request({op:'start',id:host.id,token:'wrong',seq:0},403)
const rpc=(i,op,seq)=>request({id:host.id,token:clients[i].token,op,seq})
assert.equal(rpc(3,'start',0).mode,'lobby')
assert.equal(rpc(0,'start',0).mode,'story')
all.forEach(i=>rpc(i,'ready',1))
for(const i of all){
 const v=rpc(i,'poll');assert.equal(v.mode,'walk')
 assert.equal(v.me,i);assert(!JSON.stringify(v).includes(clients[(i+1)%4].token))
}
rpc(2,'leave')
assert.equal(request({op:'join',id:host.id}).me,2)
console.log({heroes:4,sharedStory:true,simultaneous:true,hiddenAreas:11,elites,privateRooms:true})
