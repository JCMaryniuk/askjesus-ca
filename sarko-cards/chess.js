import {heroes,bosses,skills,power,rand,trips} from './game.js'
import {question,answer} from './bonus.js'
export const siege=r=>r===3?8:r===6?12:null
const cost=id=>[3,2,3,3,2,3,3,2][id]
function shuffle(s,key,n){
let a=Array.from({length:n},(_,i)=>i)
for(let i=n-1;i>0;i--){let j=Math.floor(rand(s,key+'/'+i)*(i+1));[a[i],a[j]]=[a[j],a[i]]}
return a
}
export function tournament(s){
s.chess=true;s.round=1;s.seat=0
for(let h of s.party){
h.gold=8;h.points=0;h.board=Array(6).fill(null)
h.board[1]={id:h.id,rank:1,active:h.active};h.rolls=0
}
prepare(s)
}
function market(s,h){
let list=shuffle(s,'shop'+h.slot+'-'+h.rolls++,8)
h.shop=list.slice(0,4).map(id=>({id,cost:cost(id)}))
}
function prepare(s){
for(let h of s.party){
h.ready=false;h.gold+=s.round===1?0:4+Math.min(2,Math.floor(h.gold/5))
market(s,h)
let mix=(key,n)=>shuffle(s,key+s.round+'-'+h.slot,n)
if(siege(s.round)!=null)h.quiz=question(s.round,mix)
if(s.round===2||s.round===5)h.trip={kind:mix('trip',3)[0],tiles:mix('tiles',6),order:mix('find',6).slice(0,3),step:0}
}
}
function purchase(h,i){
let offer=h.shop[i]
if(!offer||h.gold<offer.cost)return false
let u=h.board.find(x=>x?.id===offer.id)
if(u){if(u.rank>=3)return false;u.rank++}
else{
let pos=[0,2,4,3,5,1].find(j=>!h.board[j])
if(pos==null)return false
h.board[pos]={id:offer.id,rank:1,active:0}
}
h.gold-=offer.cost;h.shop[i]=null;return true
}
function bots(s){
for(let h of s.party)if(h.cpu&&!h.ready){
h.trip=h.quiz=null
for(let i=0;i<4;i++)if(h.shop[i]?.id===heroes[h.id][5])purchase(h,i)
for(let i=0;i<4;i++)purchase(h,i)
h.ready=true
}
}
export function order(s,seat,action){
let h=s.party[seat]
if(!h||h.ready||s.end||action?.round!==s.round)return false
let {cmd,i,j}=action
if(!Number.isInteger(i))return false
if(h.quiz){
if(cmd!=='bonus')return false
let result=answer(h.quiz,h,i,msg=>{h.message=msg})
if(result==='done')h.quiz=null
return !!result
}
if(h.trip){
if(cmd!=='match'||i< -1||i>5)return false
let t=h.trip
if(i===t.order[t.step])h.gold++
if(i===-1||++t.step===3)h.trip=null
return true
}
if(cmd==='buy')return purchase(h,i)
if(cmd==='reroll'&&h.gold>=2){h.gold-=2;market(s,h);return true}
if(cmd==='sell'&&h.board[i]&&h.board[i].id!==h.id){
h.gold+=h.board[i].rank;h.board[i]=null;return true
}
if(cmd==='swap'&&h.board[i]&&Number.isInteger(j)&&j>=0&&j<6){
;[h.board[i],h.board[j]]=[h.board[j],h.board[i]]
return true
}
if(cmd!=='lock')return false
h.ready=true;return true
}
export function tick(s){
if(s.end)return false
bots(s)
if(!s.party.every(h=>h.ready))return false
let boss=siege(s.round),count=s.party.length,shift=1+([1,2,4,5,7].indexOf(s.round)%(count-1))
let results=s.party.map((h,i)=>fight(h,boss==null?s.party[(i+shift)%count]:null,boss,s.round))
for(let [i,h] of s.party.entries()){
let r=results[i]
h.replay=r;h.points+=r.points;h.gold+=r.points===3?1:2
h.message=''
}
if(s.round===7){s.end='Tournament complete';return true}
s.round++;prepare(s);return true
}
function squad(h){
return h.board.map((u,i)=>{
if(!u)return null
let [name,max,atk,def,,partner]=heroes[u.id],lead=h.id===u.id
max+=3*(u.rank-1)+(lead?h.max-heroes[u.id][1]:0)
return {...u,name,max,hp:max,atk:atk+u.rank-1+(lead?h.atk||0:0),
shield:(i<3?def:0)+(lead?h.def||0:0),casts:0,partner}
})
}
function fight(h,rival,boss,round){
let hp=round===3?94:145
let enemy=rival?squad(rival):[null,{boss:true,name:bosses[boss],id:boss,hp,max:hp,atk:round===3?7:8,shield:3,casts:0},null,null,null,null]
let sides=[squad(h),enemy],frames=[]
const living=side=>sides[side].filter(u=>u?.hp>0)
function frame(label,src=-1,target=-1){
frames.push({label,src,target,state:sides.flat().map(u=>u?[u.hp,u.shield]:null)})
}
let pieces=sides.flat().map(u=>u&&({id:u.id,boss:u.boss,max:u.max,rank:u.rank}))
frame('Formations ready')
for(let step=0;step<12&&living(0).length&&living(1).length;step++){
for(let i of [1,0,2,4,3,5])for(let side of [(round+step)%2,1-(round+step)%2]){
let pos=side===1&&!rival&&i===4?1:i
let u=sides[side][pos],op=1-side
if(!u?.hp||!living(op).length)continue
let tree=sides[op]
let distance=j=>3*Math.floor(j/3)+Math.abs(i%3-j%3)
let j=[0,1,2,3,4,5].filter(n=>tree[n]?.hp).sort((a,b)=>distance(a)-distance(b))[0]
let v=tree[j],cast=++u.casts%3===0,hit=u.atk+(i>=3?1:0),name='Strike',pierce=false,aid=''
if(u.boss){
if(cast){name='Storm';for(let t of living(op))if(t!==v)t.hp=Math.max(0,t.hp-3);aid=' · others −3'}
}else{
let linked=living(side).some(t=>t.id===u.partner)
if(cast){
let p=power(u.id,linked,v.mark,u.active)
name=skills[u.id][u.active][0];hit=p.hit+(p.hit?u.rank-1:0);pierce=p.pierce
let friend=living(side).sort((a,b)=>(b.max-b.hp)-(a.max-a.hp))[0]
let before=friend.hp
friend.hp=Math.min(friend.max,friend.hp+p.hp)
friend.shield+=p.shield;u.shield+=p.block+p.self
if(p.hp||p.shield)aid=' · '+friend.name+' +'+(friend.hp-before)+' HP +'+p.shield+' shield'
if(p.spend)v.mark=false
if(p.mark)v.mark=true
}else{
if(linked)hit++
if(v.mark){hit+=2;v.mark=false}
}
}
let blocked=pierce?0:Math.min(hit,v.shield),loss=Math.min(v.hp,hit-blocked)
v.shield-=blocked;v.hp-=loss
frame(u.name+' · '+name+(hit?' → '+v.name+' −'+loss+' HP':'')+(blocked?' · blocked '+blocked:'')+aid,6*side+pos,6*op+j)
}
}
let score=side=>living(side).reduce((sum,x)=>sum+x.hp,0)
let diff=score(0)-score(1)
return {pieces,frames,round,rival:rival?.slot,boss,points:diff>0?3:diff===0?1:0}
}