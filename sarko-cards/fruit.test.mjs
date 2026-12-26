import test from 'node:test'
import assert from 'node:assert/strict'
import {matches,fruitBot,fruitMove,newTrip,solution} from './fruit.js'
import {start,act,rand} from './game.js'
import {order,tick} from './chess.js'
const mix=(_,n)=>Array.from({length:n},(_,i)=>i)
test('Every pattern requires exactly two swaps and only pays once',()=>{
 for(let k=0;k<36;k++){
  const shuffle=(key,n)=>mix(key,n).map(j=>(j+k)%n)
  const t=newTrip(shuffle,'test');t.skill=5
  assert(!matches(t.tiles));assert(!solution(t.tiles,1));assert(solution(t.tiles,2))
  for(const invalid of [6,16,19,16+3*16+4,16+5,272,NaN])assert.equal(fruitMove(t,invalid,shuffle),false)
  assert.equal(t.moves,3)
  for(let i=0;i<2;i++)assert.equal(fruitMove(t,fruitBot(t),shuffle),'swap')
  assert(t.win);assert.equal(t.score,1);assert.equal(t.moves,1)
  assert(!fruitMove(t,17,shuffle));assert.equal(t.score,1)
 }
})
test('Three unsuccessful swaps end the board without a reward',()=>{
 const t=newTrip(mix,'trip');t.skill=5;const swap=fruitBot(t)
 for(let i=0;i<3;i++)assert(fruitMove(t,swap,mix))
 assert(!t.win);assert.equal(t.moves,0);assert.equal(t.score,0)
 assert(!fruitMove(t,swap,mix));assert.equal(fruitMove(t,6,mix),'next')
 assert.equal(t.moves,3)
})
test('Pass one device after each puzzle and keep earned shields',()=>{
 const s=start([0,1],'Challenge',2,'orchard')
 const play=card=>act(s,{seat:s.seat,ally:s.seat,action:'Gather',card})
 for(let i=0;i<3;i++){
  assert.equal(s.seat,i%2)
  assert(play(316))
  assert(play(fruitBot(s.trip)));assert.equal(s.seat,i%2)
  assert(play(fruitBot(s.trip)));assert.equal(s.trip.score,i+1)
  assert(play(6))
 }
 assert(!s.trip);assert(s.party.every(h=>h.shield===3));assert.equal(s.seat,0)
})
test('Duel keeps each side’s score independent',()=>{
 const s=start([0,1],'Duel',2,'d')
 const play=(action,card=-1)=>act(s,{seat:s.seat,ally:s.seat,action,card})
 play('Guard');play('Guard')
 const first=s.seat,old=s.party.map(h=>h.shield)
 assert(play('Gather',316))
 for(let i=0;i<2;i++)assert(play('Gather',fruitBot(s.trip)))
 assert(play('Gather'));assert.equal(s.trip.score,0);assert.notEqual(s.seat,first)
 assert(play('Gather'));assert.equal(s.party[first].shield,old[first]+1);assert.equal(s.party[1-first].shield,old[1-first])
})
test('Chess pays only for completed lines',()=>{
 const s=start([0],'Auto Chess',1,'t',0,'Medium',true),h=s.party[0]
 order(s,0,{round:1,cmd:'lock',i:0});tick(s)
 const gold=h.gold
 while(h.trip)assert(order(s,0,{round:2,cmd:'match',i:fruitBot(h.trip)}))
 assert.equal(h.gold,gold+3)
})
