import test from 'node:test'
import assert from 'node:assert/strict'
import {start,act,blessing} from './game.js'
import {tick,order} from './chess.js'
import {equipment,merge,roster} from './roster.js'

function council(people=1){
 const s=start([0,1,2].slice(0,people),'Survival',people,'test',0,'Easy',true)
 s.w=4
 s.tripAt=7
 s.ballot={options:[0,1,2],votes:[],next:0}
 return s
}
const vote=(s,card)=>act(s,{seat:s.seat,card,action:'Vote'})
test('The winning vote determines strength, not the last vote',()=>{
 const s=council(3)
 assert.equal(vote(s,3),false)
 for(const i of [2,2,0])assert(vote(s,i))
 assert.equal(s.foe.scale,3)
 assert.equal(s.foe.id,2)
 const old=council()
 old.ballot.legacy=true;vote(old,2)
 assert.equal(old.foe.scale,1)
 const tie=council(2)
 vote(tie,1);vote(tie,2)
 assert.equal(tie.foe.scale,2)
})
for(const scale of [1,2,3])for(const id of [0,1,2]){
 test('Boss '+id+' at '+scale+'× gives '+blessing(id,scale)+' to all four heroes',()=>{
  const s=council()
  s.ballot.options[scale-1]=id
  const before=s.party.map(x=>x.max)
  assert(vote(s,scale-1))
  assert.equal(s.foe.max,21*scale)
  // Isolate the finishing blow from the optional capture and quiz.
  Object.assign(s.foe,{hp:1,asked:true,offered:true})
  assert(act(s,{seat:0,ally:0,card:-1,action:'Strike'}))
  assert.deepEqual(s.bonusScales,[scale])
  for(const [i,h] of s.party.entries()){
   assert.equal(h.atk||0,id===0?scale:0)
   assert.equal(h.def||0,id===1?scale:0)
   assert.equal(h.max-before[i],id===2?3*scale:0)
  }
  for(const h of s.party)assert(act(s,{seat:h.slot,ally:h.slot,card:0,action:'Reward'}))
  assert.equal(s.foe.scale,1)
 })
}
test('Every forge pair resolves and a full tournament completes',()=>{
 for(let i=0;i<10;i++)for(let j=0;j<10;j++)assert(equipment[merge(i,j)])
 assert.equal(new Set(roster.map(p=>p.name)).size,roster.length)
 const s=start([0],'Auto Chess',1,'chess',0,'Easy',true)
 assert(order(s,0,{cmd:'buy',i:0,round:1}))
 for(let n=1;n<=12;n++){
  s.deadline=Date.now()-1
  assert(tick(s))
  assert.equal(s.party[0].replay.round,n)
  assert(s.party[0].replay.frames.length)
 }
 assert.equal(s.end,'Tournament complete')
})
