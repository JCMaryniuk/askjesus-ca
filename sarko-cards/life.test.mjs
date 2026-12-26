import test from 'node:test'
import assert from 'node:assert/strict'
import {newTrip,fruitBot} from './fruit.js'
import {SKILLS,timedRound,stepTimer,actActivity,finished,meter,timingWindow,skillMove,level} from './life.js'
import {credit,progress,allowed} from './life-view.js'
import {start,act} from './game.js'
const mix=(_,n)=>Array.from({length:n},(_,i)=>i)
for(const [i,name] of SKILLS.entries())test(name+' • all tiers, progression and duplicate credit',()=>{
 const code=300+i*3
 for(const [k,d] of [0,0,0,0,1,1,1,2].entries()){
  assert.equal(allowed(i,code+1),k>=3)
  assert.equal(allowed(i,code+2),k>=7)
  const t=newTrip(mix,'x')
  assert(skillMove(t,code+d,mix))
  if(i===5){
   assert.equal(t.moves,4-d)
   for(let j=0;j<2;j++)assert(skillMove(t,fruitBot(t),mix))
  }else{
   assert(!skillMove(t,7,mix,[3000]))
   const a=timedRound(t),trace=[]
   while(!finished(a)){
    const hit=i===0?(a.phase==='cast'||a.phase==='bite'||a.phase==='reel'&&(a.reel?a.tension>.64:a.tension<.34)):i===1&&a.step===2?a.time>2.5:Math.abs(meter(a)-timingWindow(a).center)<.05
    if(hit){trace.push(a.ticks||0);actActivity(a)}
    if(!finished(a))stepTimer(a)
   }
   trace.push(a.ticks)
   assert(skillMove(t,7,mix,trace))
  }
  assert.equal(t.result,'won');assert(credit(i,t,'play'+k));assert(!credit(i,t,'play'+k))
 }
 assert.equal(level(progress(i).xp[i]),7)
 assert.equal(progress(i).points[i],13)
 assert(!credit(i,{skill:i,difficulty:2,result:'lost'},'miss'))
})
test('Jungle rivals are distinct, targeting is free, growth waits for the group',()=>{
 const s=start([0,1],'Survival',2,'pack')
 assert.equal(s.dungeon.name,'Hidden Jungle')
 const ids=[s.foe.id,...s.flank.map(x=>x.id)]
 assert.equal(new Set(ids).size,2)
 assert(ids.every(id=>[33,32,24,35,29].includes(id)))
 const play=(action,card=-1)=>act(s,{seat:s.seat,ally:s.seat,action,card})
 const hand=s.party[0].hand.slice()
 assert(!play('Target',99));assert(play('Target',ids[1]));assert.equal(s.foe.id,ids[1])
 assert.equal(s.turn,0);assert.deepEqual(s.party[0].hand,hand)
 s.foe.hp=1;assert(play('Strike'));assert.equal(s.foe.id,ids[0]);assert(!s.growth&&!s.quiz)
 s.foe.hp=1;assert(play('Strike'));assert(s.growth)
})
test('Boss warns before area attack and Guard mitigates party damage',()=>{
 const s=start([0,1],'Challenge',2,'waves')
 function play(state,action){return act(state,{seat:state.seat,ally:state.seat,action,card:-1})}
 assert(play(s,'Gather'));assert(play(s,'Guard'))
 assert.equal(s.foe.area,2);assert.match(s.foe.move,/Shockwave/)
 const alt=structuredClone(s),other=1-s.seat
 assert(play(s,'Guard'));assert(play(alt,'Strike'))
 assert.equal(s.party[other].hp+s.party[other].shield,alt.party[other].hp+alt.party[other].shield+1)
})
