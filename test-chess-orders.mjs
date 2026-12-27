import assert from 'node:assert/strict'
import {start} from './sarko-cards/game.js'
import {order} from './sarko-cards/chess.js'
import {fight} from './sarko-cards/arena.js'
const g=start([7,0],'Auto Chess',2,'commands',0,'Medium',true)
const [hero,other]=g.party
const pick=(cmd,i,j)=>order(g,0,{cmd,i,j,round:g.round})
const shooter=hero.board[8]
hero.board[8]=null;hero.board[2]=shooter
other.board[8]={id:7,rank:1,active:0}
const shot=()=>fight(hero,other,null,1).frames[1].shots.find(([i])=>i===0)[1]
assert.equal(shot(),1)
assert(!pick('priority',2,3))
assert(pick('priority',2,2))
assert.equal(shot(),2)
assert(pick('priority',2,1))
assert.equal(shot(),1)
assert(!pick('tribute',1))
hero.blessing=2
const gold=hero.gold
assert(pick('tribute',0))
assert.equal(hero.gold,gold+4)
assert(pick('tribute',1))
assert.equal(hero.bag.at(-1),8)
assert(!pick('tribute',1))
console.log('Target orders and boss reward limits passed')
