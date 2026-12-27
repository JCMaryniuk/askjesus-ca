import {power,skills,heroes} from './game.js'
import {roster,counts,linked,traits as unitTraits,gearStats} from './roster.js'
const dist=(a,b)=>Math.max(Math.abs(a.x-b.x),Math.abs(a.y-b.y))
export function squad(h,side){
let totals=counts(h)
return h.board.slice(0,18).map((x,i)=>{
if(!x)return null
// Apply the selected formation once, before either team moves.
let tactic=h.tactic??0,row=Math.floor(i/6)
let p=roster[x.id],lead=x.id===h.id,r=x.rank-1
let traits=unitTraits(x).filter(t=>totals[t]>=2)
let has=t=>+traits.includes(t),tier=n=>+(n>=4)+(n>=6)+2*(n>=9)
let bonus=traits.reduce((n,t)=>n+tier(totals[t]),0)
let {n:kit,hp:extra}=gearStats(x)
let max=(lead&&h.trade===1?5:!p.hero&&h.trade===6?2:0)+extra+p.hp+(lead?h.max-p.base:0)+r*6+has(9)*3+bonus*3+2*has(17)+2*has(11)+2*has(8)+has(27)+has(23)
return {...p,...x,x:i%6,y:side?2-Math.floor(i/6):3+Math.floor(i/6),side,has,kit,max,hp:max,
atk:p.atk+r+Number(lead&&h.trade===4)+Number(tactic===2&&row===2)+Number(lead&&p.id===0)-Number(lead&&p.id===7)+(lead?h.atk||0:0)+has(12)+kit[0]+bonus,
shield:(i<6?p.def+Number(h.trade===2)+(tactic===0?3:0):0)+(lead?h.def||0:0)+has(1)*2+5*kit[1]+(kit[7]>1?4:0),
range:p.reach+Number(lead&&h.trade===0)+has(16)+kit[3],mana:Math.min(4,Number(lead&&h.trade===5)+Number(tactic===1&&row===1)+has(8)+has(31)*2+2*kit[4]),strikes:0,casts:0}
}).filter(Boolean)
}
function raid(id,round){
let max=[0,160,420,385,505][round/3]
return [{...roster[id+8],x:2,y:1,rank:3,side:1,has:()=>0,max,hp:max,atk:7+round/3,shield:5,range:3,mana:0,strikes:0,casts:0,raid:true,kit:Array(10).fill(0)}]
}
// Both formations influence the terrain. A unit votes once per affinity.
const climates=[
 ['Morning light',1,'+2 shield',[0,1,14,17,18,21,28,31]],
 ['Briar rain',3,'+3 HP',[3,8,10,15,25,26]],
 ['Canyon heat',9,'+1 attack',[4,7,12,19,20,23,27]],
 ['Starfall',7,'+1 energy',[2,5,6,11,13,16,22,29]],
 ['Stone court',2,'+4 shield',[9,24,30]]
]
export function forecast(h,rival,boss){
 const units=[...h.board.slice(0,18),...(rival?rival.board.slice(0,18):boss!=null?[{id:boss+8}]:[])].filter(Boolean)
 const scores=climates.map(([, , ,group])=>units.filter(u=>unitTraits(u).some(t=>group.includes(t))).length)
 const best=Math.max(...scores)
 if(best<2||scores.filter(n=>n===best).length!==1)return {name:'Clear skies',art:0,bonus:'No terrain bonus',group:[]}
 const index=scores.indexOf(best),[name,art,bonus,group]=climates[index]
 return {name,art,bonus,group,index}
}
function terrain(u,sky){
 if(!unitTraits(u).some(t=>sky.group.includes(t)))return
 if(sky.index===0)u.shield+=2
 if(sky.index===1){u.max+=3;u.hp+=3}
 if(sky.index===2)u.atk++
 if(sky.index===3)u.mana=Math.min(4,u.mana+1)
 if(sky.index===4)u.shield+=4
}
// The actor keeps its attack or skill. A threatened defender can react once
// every three beats. The roll is stable during replays and on mirrored boards.
function react(v,u,step,round,n,pierce){
 if(v.raid||v.root||step<(v.recover||0)||v.hp>v.max*.65&&u.mana!==0&&n<=v.shield+2)return
 v.recover=step+3
 const need=v.hero?heroes[v.id][4]:v.reach>1?4:5
 if(!pierce&&(v.def>=3||v.shield>=n)){
  v.reaction='Block'
  return Math.max(0,n-1-v.def)
 }
 const roll=1+((step*5+round*3+v.id*7+u.id*11+v.x+v.y+v.strikes*2+u.casts)%6)
 v.reaction=roll>=need?'Dodge':'Dodge missed'
 return roll>=need?0:n
}
export function fight(h,rival,boss,round){
let units=[...squad(h,0),...(rival?squad(rival,1):raid(boss,round))],frames=[]
const sky=forecast(h,rival,boss)
for(const unit of units)terrain(unit,sky)
let pieces=units.map(({id,max,side,rank,raid})=>({id,max,side,rank,raid}))
let living=s=>units.filter(x=>x.hp>0&&x.side===s)
let shots=[]
let frame=label=>frames.push({label,shots,state:units.map(x=>[x.x,x.y,x.hp,x.shield,x.mana,x.flash||'',x.cast||'',x.reaction||'',x.action||''])})
function move(u,v){
if(u.root){u.root=false;return}
for(let n=u.has(11)||u.kit[7]?2:1;n>0&&dist(u,v)>u.range;n--){
let near=[]
for(let x=Math.max(0,u.x-1);x<=Math.min(5,u.x+1);x++)
for(let y=Math.max(0,u.y-1);y<=Math.min(5,u.y+1);y++)
if(!units.some(p=>p.hp&&p.x===x&&p.y===y))near.push({x,y})
let score=p=>dist(p,v)*10+Math.abs(p.x-v.x)+Math.abs(p.y-v.y)
let pos=near.sort((a,b)=>score(a)-score(b))[0]
if(pos&&dist(pos,v)<=dist(u,v))Object.assign(u,pos)
}
}
function damage(v,n,pierce=false){
let block=pierce?0:Math.min(v.shield,n),loss=Math.min(v.hp,n-block)
v.shield-=block;v.hp-=loss
if(loss)v.flash+='−'+loss+' '
else if(block)v.flash+='⛨ '
return loss
}
function heal(v,n){
let gain=Math.min(n,v.max-v.hp)
if(gain&&v.hp){v.hp+=gain;v.flash+='+'+gain+' '}
}
frame(sky.name+' · '+sky.bonus)
for(let step=0;step<24&&living(0).length&&living(1).length;step++){
let log=[];shots=[]
for(let u of units){u.action=u.reaction=u.cast=u.flash='';if(u.burn&&u.hp){damage(u,u.burn);u.burn=0}}
let teams=[living(0),living(1)]
for(let i=0;i<Math.max(...teams.map(t=>t.length));i++)for(let side of [(step+round)%2,1-(step+round)%2]){
let u=teams[side][i],foes=living(1-side)
if(!u?.hp||!foes.length)continue
let allies=living(side),friend=allies.sort((a,b)=>(b.max-b.hp)-(a.max-a.hp))[0],bond=linked(u,allies)
let has=u.has,t=u.type,cast=u.mana>=4
let near=foes.sort((a,b)=>dist(u,a)-dist(u,b)||a.hp-b.hp),v=near[0]
if(dist(u,v)>u.range){move(u,v);continue}
// Each fighter keeps their own orders. Never abandon a target in range to cross the field.
if(u.priority){
 const reachable=near.filter(z=>dist(u,z)<=u.range)
 const score=z=>u.priority===1?z.hp/z.max:(u.side?-z.y:z.y)
 v=reachable.reduce((best,z)=>score(z)<score(best)?z:best,v)
}
let hit=u.atk+(bond?1:0),name='Attack',pierce=false,r=u.rank-1
u.action=cast?'Skill':'Attack'
if(cast){
u.mana=0;u.casts++
if(has(2)||t==='hunt')v=foes.reduce((a,b)=>a.hp<b.hp?a:b)
if(u.hero){
let p=power(u.id,bond,v.mark,u.active)
name=skills[u.id][u.active][0];hit=p.hit?p.hit+r*2:0;pierce=p.pierce
heal(friend,p.hp?p.hp+r:0);friend.shield+=p.shield;u.shield+=p.block+p.self
if(p.spend)v.mark=false
if(p.mark)v.mark=true
}else{
let a=u.skill
name=a.name;hit=a.hit+2+r*2+(bond?2:0);pierce=a.effect==='pierce'
if(a.hp)heal(friend,a.hp+r)
if(a.armor)friend.shield+=a.armor+r
if(a.effect==='mark')v.mark=true
if(a.effect==='open'||t==='rush')v.shield=Math.max(0,v.shield-3)
if(t==='guard')friend.shield+=3
if(t==='gift')heal(friend,3)
if(t==='snare')v.root=true
if(t==='drain')heal(u,3)
if(u.raid)for(let z of foes)if(z!==v)damage(z,round/3+1)
}
if(t==='quake'&&!u.raid)for(let z of foes)if(z!==v&&dist(z,v)<=1)damage(z,3)
if(t==='arc'||has(6)){let z=near.find(x=>x!==v&&x.hp);if(z)damage(z,(t==='arc'?3:0)+2*has(6))}
if(t==='burn'||has(7))v.burn=(t==='burn'?3:0)+2*has(7)
if(t==='frost'||has(5))v.slow=2
if(has(17))u.slow=0
if(has(21)||t==='howl'){let z=allies.find(x=>x!==u);if(z)z.mana=Math.min(4,z.mana+2)}
heal(u,2*has(0)+2*u.kit[2]+(u.casts===1?4*has(26):0))
heal(friend,2*has(10));friend.shield+=2*has(28)
u.shield+=2*has(14)+(u.casts===1?3*has(24):0)
hit+=2*has(13)+2*u.kit[5]
u.cast=name
}else{
u.strikes++;u.mana=Math.min(4,u.mana+2)
hit+=(u.strikes===1?2*has(18):0)+(u.strikes%3===0?4*has(4):0)+(u.hp*2<u.max?4*has(23):0)
if(v.mark){hit+=2;v.mark=false}
if(has(29)&&u.strikes===1)v.mark=true
heal(u,has(25));hit=Math.max(1,hit-(v.blocked?0:v.has(30)))
v.blocked=!v.blocked
if(v.has(22)&&!v.evaded){v.evaded=true;v.reaction='Dodge';v.flash+='Dodge ';shots.push([units.indexOf(u),units.indexOf(v),false]);log.push(v.name+' · Dodge');continue}
}
if(hit){
v.shield=Math.max(0,v.shield-2*has(20))
hit=Math.max(1,hit+(v.hp*2<v.max?3*has(19):0)-(u.slow||0));u.slow=0
shots.push([units.indexOf(u),units.indexOf(v),cast])
const defended=react(v,u,step,round,hit,pierce)
const loss=damage(v,defended??hit,pierce)
if(defended!==0)v.mana=Math.min(4,v.mana+1)
if(!v.hp&&has(27))u.atk+=2
if(v.hp*2<v.max&&v.has(3)&&!v.saved){heal(v,3);v.saved=true}
if(defended!==0)damage(u,(v.has(15)&&!cast&&v.blocked?1:0)+v.kit[6])
let line=u.name+' · '+(cast?'Skill · ':'')+name+' → '+v.name+(defended!=null?' · '+v.reaction:'')+' −'+loss+' HP'
if(cast)log.unshift(line);else log.push(line)
 }else {
 shots.push([units.indexOf(u),units.indexOf(friend),cast,true])
 log.unshift(u.name+' · '+name+' → '+friend.name)
 }
}
frame(log.slice(0,2).join('   /   ')||'Closing the distance')
}
let score=side=>living(side).reduce((sum,x)=>sum+x.hp,0)
let diff=score(0)-score(1)
return {sky,pieces,frames,round,rival:rival?.slot,boss,points:diff>0?3:diff===0?1:0}
}