import {skillMove} from './life.js'
import {newTrip} from './fruit.js'
import {rand} from './game.js'
import {question,answer} from './bonus.js'
import {roster,field,rates,counts,traits,manage,equipment,equipPlan,income} from './roster.js'
import {fight} from './arena.js'
export const siege=r=>({3:0,6:8,9:11,12:12})[r]??null
export function opponent(s,i){
let n=s.party.length,k=s.round-1-Math.floor(s.round/3)
if(n%2)return (i+1+k%(n-1))%n
// Rotate all but the first seat to give everyone a new rival.
let seats=[0,...Array.from({length:n-1},(_,j)=>1+(j+k)%(n-1))]
return seats[n-1-seats.indexOf(i)]
}
function mirrored(r,slot){
return {...r,rival:slot,points:r.points===1?1:3-r.points,
pieces:r.pieces.map(p=>({...p,side:1-p.side})),
frames:r.frames.map(f=>({...f,state:f.state.map(([x,y,...rest])=>[x,5-y,...rest])}))}
}
// Legacy saves stored stars only. Credit the copies earned at that rank.
export const copies=x=>x?.copies??([0,1,3,9][x?.rank]||0)
export const threshold=x=>x?.rank===2?9:3
export const training=x=>roster[x.id].cost+2
export const resale=x=>copies(x)*roster[x.id].cost
export function stock(s,id){
 const total=[24,20,16,12,10][roster[id].tier]
 return Math.max(0,total-s.party.reduce((n,h)=>n+copies(h.board.find(x=>x?.id===id)),0))
}
function combine(u){
 u.copies=copies(u)+1
 u.rank=u.copies>=9?3:u.copies>=3?2:1
}

function shuffle(s,key,n){
let a=Array.from({length:n},(_,i)=>i)
for(let i=n-1;i>0;i--){let j=Math.floor(rand(s,key+'/'+i)*(i+1));[a[i],a[j]]=[a[j],a[i]]}
return a
}

export function tournament(s){
s.chess=true;s.round=1;s.seat=0
for(let h of s.party){
Object.assign(h,{tactic:0,gold:8,points:0,board:Array(23).fill(null),level:3,rolls:0,bag:[]})
h.max+= [6,-3,-1,2,5,0,-2,-2][h.id];h.hp=h.max
if(h.id===0)h.def=4
h.board[h.id===7||h.id===5?8:2]={id:h.id,rank:1,active:h.active}
}
prepare(s)
}
function market(s,h){
let key='market/'+h.slot+'/'+h.rolls+++'/',odds=rates[h.level-3]
h.shop=[]
for(let i=0;i<6;i++){
let n=rand(s,key+i)*100,t=odds.findIndex(v=>(n-=v)<0)
let pool=roster.filter(u=>u.tier===t&&stock(s,u.id)>0&&!h.board.some(x=>x?.id===u.id&&x.rank===3))
if(!pool.length)pool=roster.filter(u=>odds[u.tier]&&stock(s,u.id)>0&&!h.board.some(x=>x?.id===u.id&&x.rank===3))
if(!pool.length){h.shop.push(null);continue}
let fresh=pool.filter(u=>!h.shop.some(x=>x?.id===u.id))
if(fresh.length)pool=fresh
const pair=pool.filter(u=>h.board.some(x=>x?.id===u.id))
if(pair.length&&rand(s,key+'merge'+i)<.32)pool=pair
let related=pool.filter(u=>h.board.some(x=>x&&(x.id===u.id||x.id===u.partner||roster[x.id].partner===u.id)))
if(related.length&&rand(s,key+'bond'+i)<.4)pool=related
let {id,cost}=pool[Math.floor(rand(s,key+'unit'+i)*pool.length)]
h.shop.push({id,cost})
}
}
function prepare(s){
for(let h of s.party){
h.ready=false
if(s.round%2===0)h.level=Math.min(10,h.level+1)
if(!h.frozen)market(s,h)
h.frozen=false
let mix=(key,n)=>shuffle(s,key+s.round+'-'+h.slot,n)
h.bag.push(mix('pack',8)[0])
if(s.round%2||s.round===12)h.bag.push(8)
if(s.round===4||s.round===8)h.bag.push(9)
delete h.quizResult
if(siege(s.round)!=null)h.quiz=question(s.round/3-1,(key,n)=>shuffle(s,key,n),h.slot,s.party.length)
if(s.round===2||s.round===5)h.trip=newTrip((k,n)=>shuffle(s,k,n),'orchard-'+s.round+'-'+h.slot)
}
}
function purchase(s,h,i){
let offer=h.shop[i]
if(!offer||h.gold<offer.cost||!stock(s,offer.id))return false
let u=h.board.find(x=>x?.id===offer.id)
if(u){if(u.rank>=3)return false;combine(u)}
else{
let slots=field(h).length>=h.level?[18,19,20,21,22]:[3,2,1,4,0,5,9,8,7,10,6,11,15,14,13,16,12,17]
if(roster[offer.id].reach>1)slots.sort((a,b)=>Math.floor(b/6)-Math.floor(a/6))
let pos=slots.find(j=>!h.board[j])
if(pos==null)return false
h.board[pos]={id:offer.id,rank:1,active:0}
}
h.gold-=offer.cost;h.shop[i]=null;return true
}
function bots(s){
for(let h of s.party)if(h.cpu&&!h.ready){
h.trip=h.quiz=null
let score=v=>!v?-1:h.board.some(x=>x?.id===v.id)?10:v.cost+(roster[v.id].partner===h.id?4:0)
for(let i of [0,1,2,3,4,5].sort((a,b)=>score(h.shop[b])-score(h.shop[a]))){
if(field(h).length<h.level||score(h.shop[i])===10)purchase(s,h,i)
}
if(h.blessing){
 const pick=field(h).filter(x=>x.rank<3&&stock(s,x.id)).sort((a,b)=>copies(b)-copies(a))[0]
 if(pick){combine(pick);h.blessing--}
}
const rows=[0,1,2].map(row=>h.board.slice(row*6,row*6+6).filter(Boolean).length)
h.tactic=rows.indexOf(Math.max(...rows))
if(h.level<10&&h.gold>=9){h.level++;h.gold-=4}
for(let u of field(h)){

if(u.rank<3&&h.gold>=training(u)+4&&stock(s,u.id)){h.gold-=training(u);combine(u)}
}
outfit(h)
h.ready=true
}
}
function outfit(h){
// Vary strategies across tables. Keep an unmatched component for the next round.
let fossil=h.bag.indexOf(8),part=h.bag.findIndex(v=>v<8)
if(fossil>=0&&part>=0&&(h.slot%2||h.bag.length>=3))manage(h,'forge',part,fossil)
let a=h.bag.findIndex(v=>v<10&&v!==8),b=h.bag.findIndex((v,i)=>i!==a&&v<10&&v!==8)
if(a>=0&&b>=0)manage(h,'forge',a,b)
for(let i=h.bag.length-1;i>=0;i--){
let id=h.bag[i]
if(id<10)continue
let totals=counts(h),t=equipment[id][4]
if(t!=null&&!totals[t]&&h.gold>=4){
let best=totals.findIndex(n=>[1,3,5,8].includes(n))
if(best>=0){manage(h,'attune',i,best);id=h.bag[i]}
}
let options=field(h).filter(x=>equipPlan(x,id).allowed)
let value=x=>x.rank-(x.items?.length||0)
let pick=options.sort((x,y)=>value(y)-value(x))[0]
if(pick)manage(h,'gear',h.board.indexOf(pick),i)
}
}
export const timed=s=>s.party.filter(h=>!h.cpu).length>1&&s.timed!==false
export function order(s,seat,action){
let h=s.party[seat]
if((timed(s)&&s.deadline&&s.deadline<=Date.now())||!h||h.ready||s.end||action?.round!==s.round)return false
let {cmd,i,j}=action
if(!Number.isInteger(i))return false
if(h.quiz){
if(cmd!=='bonus')return false
let result=answer(h.quiz,h,i,msg=>{h.message=msg})
if(result==='done'){if(h.quiz.chosen!=null)h.quizResult={...h.quiz};h.quiz=null}
return !!result
}
if(h.trip){
if(cmd!=='match')return false
const before=h.trip.score,result=skillMove(h.trip,i,(k,n)=>shuffle(s,k,n),action.trace)
if(!result)return false
h.gold+=h.trip.score-before
if(result==='done')h.trip=null
return true
}
if(cmd==='buy')return purchase(s,h,i)
if(cmd==='priority'&&h.board[i]&&[0,1,2].includes(j)){h.board[i].priority=j;return true}
if(cmd==='tribute'&&h.blessing>0&&[0,1].includes(i)){
 if(i===0)h.gold+=4
 else h.bag.push(8)
 h.blessing--;return true
}
if(cmd==='claim'&&h.blessing&&h.board[i]?.rank<3&&stock(s,h.board[i].id)){
 combine(h.board[i]);h.blessing--;return true
}
if(cmd==='reroll'&&h.gold>=2){h.gold-=2;market(s,h);return true}

let u=h.board[i]
if(cmd==='tactic'&&i>=0&&i<3){h.tactic=i;return true}
if(cmd==='freeze'){h.frozen=!h.frozen;return true}
if(cmd==='acLevel'&&h.level<10&&h.gold>=4){h.level++;h.gold-=4;return true}
if(cmd==='train'&&u&&u.rank<3&&h.gold>=training(u)&&stock(s,u.id)){h.gold-=training(u);combine(u);return true}
if(['gear','forge','attune'].includes(cmd))return manage(h,cmd,i,j)
if(cmd==='sell'&&u&&u.id!==h.id){
h.bag.push(...(u.items||[]))
h.gold+=resale(u);h.board[i]=null;return true
}
if(cmd==='swap'&&u&&Number.isInteger(j)&&j>=0&&j<h.board.length){
if(j>=18&&u.id===h.id||i>=18&&(h.board[j]?.id===h.id||j<18&&!h.board[j]&&field(h).length>=h.level))return false
;[h.board[i],h.board[j]]=[h.board[j],u];return true
}
if(cmd!=='lock')return false
h.ready=true;return true
}
export function tick(s){
if(s.end)return false
// Do not spend an absent player's gold or lock their board on a poll.
if(!s.party.every(h=>h.cpu||h.ready)&&!(timed(s)&&s.deadline&&Date.now()>=s.deadline))return false
bots(s)
let boss=siege(s.round)
let results=[]
for(let [i,h] of s.party.entries()){
if(results[i])continue
let j=opponent(s,i)
results[i]=fight(h,boss==null?s.party[j]:null,boss,s.round)
if(boss==null&&opponent(s,j)===i)results[j]=mirrored(results[i],i)
}
for(let [i,h] of s.party.entries()){
let r=results[i]
h.replay=r;h.points+=r.points;h.trip=h.quiz=null
income(h,r.points,boss!=null)
if(boss!=null&&s.round<12)h.blessing=(h.blessing||0)+1
h.message=''
}
if(s.round===12){s.end='Tournament complete';return true}
if(timed(s))s.deadline=Date.now()+1000*(1+(s.deploySeconds||60))+Math.max(...results.map(r=>r.frames.length))*550
else delete s.deadline
s.round++;prepare(s);return true
}
