import assert from 'node:assert/strict'
import {start,act} from './game.js'
import {order,tick} from './chess.js'
for(let size=1;size<=8;size++){
let g=start(Array.from({length:size},(_,i)=>i),'Auto Chess',size,'abc',0,'Medium',true)
for(let round=1;round<=7;round++){
for(let i=0;i<size;i++){
let h=g.party[i],send=(cmd,k=0,j)=>order(g,i,{round,i:k,j,cmd})
if(h.quiz){let before=h.atk||0;assert(send('bonus',h.quiz.correct));assert(send('bonus',0));assert.equal(h.atk,before+1)}
while(h.trip)assert(send('match',h.trip.order[h.trip.step]))
assert(send('reroll'));assert(!send('buy',-1))
assert(send('swap',1,2)||send('swap',2,1))
for(let n=0;n<4;n++)send('buy',n)
assert(send('lock'));assert(!send('lock'));if(i<size-1)assert(!tick(g))
}
assert(tick(g))
for(let h of g.party)assert(h.replay.frames.length>1)
}
assert(g.end)
}
let run=(s,action,card=-1)=>act(s,{seat:s.seat,ally:s.seat,action,card})
for(let mode of ['Learn','Duel','Challenge','Campaign','Survival']){
let s=start(mode==='Learn'?[0,1,2,3]:[1,2],mode,mode==='Learn'?1:2,20,5,'Medium',true)
let n=0,bonus=0,life=0
while(!s.end&&s.w<12&&n++<500){
if(s.trip){life++;assert(run(s,'Gather',s.trip.order[s.trip.step]));continue}
if(s.quiz){
let q=s.quiz,h=s.party[s.seat],before=h.max
assert(!run(s,'Strike'))
assert(run(s,'Bible',bonus?(q.correct+1)%3:q.correct))
assert(!run(s,'Bible',4))
if(bonus){assert(!run(s,'Bible',0));assert(run(s,'Bible',-1))}
else {assert(run(s,'Bible',2));assert.equal(h.max,before+3)}
bonus++;continue}
if(s.story?.vote){assert(run(s,'Route',0));continue}
if(s.reward){assert(run(s,'Reward',0));continue}
if(s.growth){assert(run(s,'Grow',0));continue}
if(s.bossOffer){assert(run(s,'Tame',-1));continue}
if(s.ballot){assert(run(s,'Vote',1));continue}
if(!s.duel&&mode!=='Learn'){s.foe.hp=1;s.foe.shield=0}
assert(run(s,'Strike'))
}
assert(life>0);if(!s.duel&&mode!=='Learn')assert(bonus>0)
console.log(mode,life,bonus)
}
console.log('OK')