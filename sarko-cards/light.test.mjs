import test from 'node:test'
import assert from 'node:assert/strict'
import {act,start,moves,skills,petSkills} from './game.js'
import {findTheme} from './effects.js'
import {roster} from './roster.js'
import {order,tick} from './chess.js'
test('every active skill, enemy move and companion technique has an effect',()=>{
 const names=[...skills.flat().map(x=>x[0]),...moves.flat(),...petSkills.map(x=>x[0]),...roster.slice(8).map(x=>x.skill.name)]
 for(const name of names)assert.ok(findTheme(name)[0],name)
})
test('all 32 hero skills have a visible action even at full hearts and shields',()=>{
 for(let id=0;id<8;id++)for(let active=0;active<4;active++){
  const s=start([id,(id+1)%8],'Survival',2,'demo',0,'Easy',true,[active,0])
  for(const p of s.party)p.shield=8
  assert.ok(act(s,{seat:0,ally:1,card:-1,action:'Skill'}))
  assert.ok(s.last.frames.some(f=>f.source.hero&&f.source.id===id),s.last.action)
 }
})
test('each successful capture identifies its own pet for the transformation',()=>{
 for(let id=0;id<36;id++){
  let caught=false
  for(let i=0;i<100&&!caught;i++){
   const s=start([0,1],'Survival',2,'capture'+i,0,'Easy',true)
   s.foe.id=id;s.isBoss=id<13
   if(s.isBoss){s.foe.hp=0;s.bossOffer={next:0}}
   assert.ok(act(s,{seat:0,ally:0,card:1,action:'Tame'}))
   assert.equal(s.last.tame.foe,id)
   caught=s.last.tame.won
   assert.equal(s.party[0].pet?.id,caught?id:undefined)
  }
  assert.ok(caught)
 }
})
test('shared tournaments wait for each human captain through all twelve rounds',()=>{
 for(const people of [2,3,4,5,6,7,8]){
 const s=start(Array.from({length:people},(_,i)=>i),'Auto Chess',people,'family',0,'Easy',true)
 for(let round=1;round<=12;round++)for(let i=0;i<people;i++){
  assert.equal(s.round,round)
  const h=s.party[i]
  if(h.quiz)assert.ok(order(s,i,{round,cmd:'bonus',i:-1}))
  if(h.trip)assert.ok(order(s,i,{round,cmd:'match',i:-1}))
  assert.ok(order(s,i,{round,cmd:'lock',i:0}))
  assert.equal(tick(s),i===people-1)
  delete s.deadline
 }
 assert.equal(s.end,'Tournament complete')
 }
})
import {cardRoutes} from '../cards-server.js'
test('two separate seats can join and start every online mode with private hands',()=>{
 let api
 cardRoutes({get(){},use(){},post(path,m,handler){api=handler}},'.',{static(){},json(){}})
 function call(op,opts){
  const req={body:{op,nickname:'Test',...opts},ip:'test',is:()=>true}
  let result;api(req,{set(){},status(n){throw Error(op+' failed '+n)},json:v=>result=structuredClone(v)});return result
 }
 for(const mode of ['Survival','Campaign','Challenge','Duel','Auto Chess']){
  const {id,token}=call('create',{mode,pick:0,size:2,open:true})
  const b=call('join',{id})
  call('choose',{id,token,hero:[0],active:0})
  const {rev}=call('choose',{id,token:b.token,hero:[1],active:0})
  const {g}=call('begin',{id,token,rev})
  assert.equal(g.mode,mode)
  assert.equal(g.party[1].hand.length,0)
  assert.equal(call('poll',{id,token:b.token}).g.party[0].hand.length,0)
 }
})
