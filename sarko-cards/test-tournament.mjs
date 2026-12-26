import {fruitBot} from './fruit.js'
import assert from 'node:assert/strict'
import {start,act} from './game.js'
import {order,tick} from './chess.js'
for(let size=1;size<=8;size++){
let g=start(Array.from({length:size},(_,i)=>i),'Auto Chess',size,'abc',0,'Medium',true)
for(let round=1;round<=12;round++){
for(let i=0;i<size;i++){
let h=g.party[i],send=(cmd,k=0,j)=>order(g,i,{round,i:k,j,cmd})
if(h.quiz){assert(send('bonus',3));let before=h.atk||0;assert(send('bonus',h.quiz.correct));assert(send('bonus',0));assert.equal(h.atk,before+1)}
while(h.trip)assert(send('match',fruitBot(h.trip)))
assert(send('reroll'));assert(!send('buy',-1))
assert(send('swap',h.board.findIndex(x=>x?.id===h.id),round%2?1:2))
for(let n=0;n<6;n++)send('buy',n)
assert(send('lock'));assert(!send('lock'));if(i<size-1)assert(!tick(g))
}
assert(tick(g))
for(let h of g.party)assert(h.replay.frames.length>1)
}
assert(g.end)
}
import {roster,classes,field,counts,income,rates,merge,equipment,recipes,traits} from './roster.js'
import {fight} from './arena.js'
assert.equal(roster.length,44)
assert.equal(classes.length,32)
for(let odds of rates)assert.equal(odds.reduce((a,b)=>a+b),100)
let s=start([0],'Auto Chess',1,'check',0,'Medium',true),h=s.party[0]
let go=(cmd,i=0,j)=>order(s,0,{cmd,i,j,round:1})
h.gold=500
for(let i=0;i<7;i++)assert(go('acLevel'))
assert(!go('acLevel'))
for(let i=1;i<=10;i++){h.shop[0]={id:i,cost:roster[i].cost};assert(go('buy'))}
assert.equal(field(h).length,10)
assert(!go('swap',18,10))
assert(!go('swap',2,19))
assert(go('swap',18,0))
assert(go('gear',0,0));assert(!go('gear',0,5));assert(go('gear',0,-1))
assert(go('train',2));assert(go('train',2));assert(!go('train',2))
assert.equal(recipes.size,55)
for(let i=0;i<10;i++)for(let j=0;j<10;j++){
h.bag=[i,j]
assert(!go('forge',0,0))
assert(go('forge',0,1));assert.deepEqual(h.bag,[merge(j,i)])
assert(equipment[h.bag[0]])
assert.equal(merge(h.bag[0],i),undefined)
}
h.bag=[0,1,2,3,4,5,6]
for(let n=0;n<6;n++)assert(go('gear',0,0))
assert.equal(h.board[0].items.length,3);assert(!go('gear',0,0))
for(let n=0;n<3;n++)assert(go('gear',0,-1))
for(let i=0;i<18;i++)if(h.board[i]&&!traits(h.board[i]).includes(0)){
h.bag=[0,8];assert(go('forge',0,1));assert(go('attune',0,0));assert(go('gear',i,0))
}
assert(!go('badge',1,0))
assert.equal(counts(h)[0],10)
let r=fight(h,null,0,3)
assert.equal(r.pieces.find(p=>p.id===0).max,roster[0].hp+6+12+12)
for(let p of roster)for(let rank of [1,2,3]){
h.board[0]={id:p.id,rank,active:0}
let result=fight(h,null,12,12)
assert(result.frames.every(f=>f.state.every(a=>a.slice(0,5).every(Number.isFinite))))
}
let bank={gold:19}
income(bank,0,false);assert.equal(bank.pay.interest,1)
income(bank,0,false);assert.equal(bank.pay.streak,1)
income(bank,3,true);assert.equal(bank.streak,2)
income(bank,3,false);assert.equal(bank.pay.streak,0)
s.deadline=Date.now()-1
assert(!go('buy'));assert(tick(s));assert.equal(s.round,2)
for(let a of s.party){
let b=s.party[a.replay.rival]
assert.equal(b.replay.rival,a.slot)
assert.equal(a.replay.points+b.replay.points,a.replay.points===1?2:3)
}
import {victoryQuestion} from './bonus.js'
let decks=Array.from({length:8},()=>new Set())
for(let n=0;n<100;n++){
let prompts=decks.map((deck,i)=>{
let q=victoryQuestion(n,i,(key,size)=>Array.from({length:size},(_,j)=>j)).levels[1]
assert(q.verse&&q.prompt&&new Set(q.answers).size===3)
deck.add(q.prompt)
return q.prompt
})
assert.equal(new Set(prompts).size,8)
}
assert(decks.every(d=>d.size===100))
let run=(s,action,card=-1)=>act(s,{seat:s.seat,ally:s.seat,action,card})
for(let mode of ['Learn','Duel','Challenge','Campaign','Survival']){
let s=start(mode==='Learn'?[0,1,2,3]:[1,2],mode,mode==='Learn'?1:2,20,5,'Medium',true)
let n=0,bonus=0,life=0
while(!s.end&&s.w<12&&n++<500){
if(s.trip){life++;assert(run(s,'Gather',fruitBot(s.trip)));continue}
if(s.quiz){
let q=s.quiz,h=s.party[s.seat],before=h.max
assert(!run(s,'Strike'))
assert(run(s,'Bible',5));assert(run(s,'Bible',bonus?(q.correct+1)%4:q.correct))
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
if(mode==='Learn')assert.equal(life,0);else assert(life>0);if(!s.duel&&mode!=='Learn'){assert(bonus>0);assert.equal(bonus,s.total*s.people)}
console.log(mode,life,bonus)
}
console.log('OK')
