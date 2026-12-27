import assert from 'node:assert/strict'
import {start} from './sarko-cards/game.js'
import {stock,copies,tick,order} from './sarko-cards/chess.js'
import {forecast,squad,fight} from './sarko-cards/arena.js'
import {field,roster} from './sarko-cards/roster.js'
const game=(n,seed)=>start(Array.from({length:n},(_,i)=>i),'Auto Chess',n,seed,0,'Medium',true)
let s=game(2,'copies'),h=s.party[0],buy=(cmd,i)=>order(s,0,{cmd,i,round:s.round})
h.gold=200
let id=7,initial=stock(s,id)
for(let n=1;n<=9;n++){
 h.shop[0]={id,cost:roster[id].cost}
 assert(buy('buy',0))
 const x=h.board.find(u=>u?.id===id)
 assert.equal(copies(x),n)
 assert.equal(x.rank,n<3?1:n<9?2:3)
 assert.equal(stock(s,id),initial-n)
}
const pos=h.board.findIndex(x=>x?.id===id)
assert(!buy('train',pos))
assert(buy('sell',pos))
assert.equal(stock(s,id),initial)
assert.equal(h.gold,200)
assert.equal(copies({rank:2}),3)
h.blessing=1
assert(buy('claim',2))
assert(!buy('claim',2))
assert.equal(copies(h.board[2]),2)
assert(buy('train',2))
assert.equal(h.board[2].rank,2)
assert(buy('freeze',0))
const rival=s.party[1]
assert.deepEqual(forecast(h,rival,null),forecast(rival,h,null))
let p=fight(h,rival,null,1)
assert.deepEqual(p,fight(h,rival,null,1))
let seen=new Set(),skies=new Set(),wins=[0,0,0,0],played=0
for(let n=0;n<36;n++){
 s=game(1+n%8,'auto'+n)
 for(const c of s.party)c.cpu=true
 for(let r=1;r<=12;r++){
  assert.equal(s.round,r)
  assert(tick(s))
  for(const c of s.party){
   assert(c.gold>=0)
   assert(field(c).length<=c.level)
   const q=c.replay
   assert(q.frames.length>1&&q.frames.length<=25)
   skies.add(q.sky.name)
   for(const f of q.frames)for(const [x,y,hp,shield,mana,,cast,reaction,action] of f.state){
    assert(x>=0&&y>=0&&x<=5&&y<=5&&hp>=0&&shield>=0&&mana>=0&&mana<=4)
    if(reaction)seen.add(reaction)
    if(action)seen.add(action)
   }
   if(r%3===0&&q.points===3)wins[r/3-1]++
   played++
  }
  s=JSON.parse(JSON.stringify(s))
 }
 assert(s.end)
}
for(const name of ['Attack','Block','Dodge','Skill'])assert(seen.has(name))
assert(skies.size>=4)
console.log({played,seen,skies,wins})
