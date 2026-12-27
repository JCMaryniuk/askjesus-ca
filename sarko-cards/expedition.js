// Same simulation for one-screen co-op and private server rooms. No DOM or WebGL.
import {heroes,moves} from './game.js'
import {roster} from './hero-skills.js'
import {hike,project,inside,distance,trigger,nextStep,finishNode,patrol,stalk} from './wild.js'
import {newBook,trailFor,roads,title,haven,openChest,switchTrail,fightFor,live,cue,contact,aim,settle,recordWin,advanceBook,defense,dodgeNeed,boon,petHit} from './company-rules.js'
const copy=x=>JSON.parse(JSON.stringify(x))
const point=p=>({x:p.x,z:p.z})
const seats=[0,1,2,3]
export function expedition(s,local=false){
 const r={s,local,seq:0,area:0,people:[],now:0,mode:'lobby',ready:[],picks:[],actors:[],mobs:[],message:''}
 if(local)for(const i of seats)r.people.push({i,levels:[],seen:0})
 return r
}
export const present=r=>r.people.filter(p=>r.local||r.now-p.seen<18000).map(p=>p.i)
function phase(r,mode,msg=''){
 r.mode=mode;r.message=msg;r.seq++;r.ready=[];r.picks=[];r.until=0
 for(const p of r.actors){p.path=[];p.run=false;p.steer=null}
}
function checkpoint(r){
 r.s.trail={open:1,pos:point(r.actors[0]),done:[...r.t.done],spots:r.actors.map(point)}
}
function area(r){
 const s=r.s
 if(s.finished){phase(r,'end');return}
 if(!s.den&&roads[s.step]&&s.choices[s.step]==null){phase(r,'road');return}
 const t=r.t=trailFor(s)
 r.area++;r.b=null;r.round=null;r.chest=''
 r.actors=s.ids.map((id,i)=>{
  const old=s.trail.spots?.[i]
  return {i,id,...(old&&inside(t,old)?old:project(t,{x:t.pos.x+[0,-1.8,1.8,0][i],z:t.pos.z+[0,1.4,1.4,2.6][i]})),yaw:Math.PI,path:[],dash:0}
 })
 r.mobs=t.fight&&!t.packGone?t.pack.map((id,i)=>({i,id,...patrol(t,i)})):[]
 checkpoint(r)
 phase(r,s.read!==s.step&&!s.den?'story':'gather')
}
function battle(r,i,who){
 checkpoint(r)
 r.b=fightFor(r.s);r.b.focus=i;r.round=null
 phase(r,'fight',title(r.s.ids[who])+' encountered '+r.b.enemies[i].name)
}
function transition(r){
 const s=r.s
 switch(r.mode){
 case 'story':s.read=s.step;phase(r,'walk');break
 case 'gather':case 'view':case 'chest':phase(r,'walk');break
 case 'gate':switchTrail(s,true);area(r);break
 case 'exit':
  if(s.den)switchTrail(s,false)
  else advanceBook(s)
  area(r);break
 case 'replay':
  if(r.round.result==='next'){phase(r,'fight');break}
  if(r.round.result==='lost'){phase(r,'lost');break}
  recordWin(s,r.b);finishNode(r.t,r.t.fight);checkpoint(r)
  phase(r,'won',s.den?'Elite tamed · travelling with the company':'The company recovers together')
  break
 case 'won':case 'lost':area(r);break
 }
}
function check(r){
 const online=present(r)
 if(!online.length)return
 if(r.mode==='fight'){
  const active=online.filter(i=>live(r.b.team[i]))
  if(active.every(i=>r.picks[i])||r.until&&r.now>=r.until)resolveRound(r)
 }else if(!['lobby','walk','road','end'].includes(r.mode)&&
    (online.every(i=>r.ready.includes(i))||r.until&&r.now>=r.until))transition(r)
}
// One intent per living hero. Resolve once and send the same animation queue to everyone.
function resolveRound(r){
 const b=r.b,s=r.s,c=cue(b),events=[],before=copy(b)
 const choices=b.team.map((h,i)=>r.picks[i]||{cmd:0,target:b.focus})
 const united=b.bond===4&&choices.some((v,i)=>live(b.team[i])&&v.cmd===0)
 let bonus=false
 const attacks=[c.e,...b.enemies.filter(e=>e!==c.e&&live(e))]
 const party=b.team.filter(live)
 const harm=Math.round((20+s.step*2+(b.enemies.length===1?10:0))*[.75,1,1.33][b.hard])
 const guard=[]
 for(const h of party){
  const {cmd,target}=choices[h.i]
  const special=cmd===3
  h.cd=special?3:Math.max(0,h.cd-1)
  if(cmd===1){guard[h.i]='block';bonus=true}
  if(cmd===2&&Math.floor(Math.random()*6)+1>=dodgeNeed(h.id)){guard[h.i]='dodge';bonus=true}
  const key=special||united?roster[h.id][0]:'attack-'+((h.i+b.turn)%3)
  if((special||united)&&h.id===0)events.push({source:h,target:h,key,value:(united?26:35)+4*boon(s,4),kind:'heal'})
  else{
   let value=special?34+2*boon(s,5):cmd===0?heroes[h.id][2]*5:cmd===2&&guard[h.i]?18:7
   value+=boon(s,1)+(s.choices[4]===1?2:0)+(cmd===1||cmd===2?boon(s,8):0)
   events.push({source:h,target:b.enemies[target],key,value:Math.round(value*(united?1.75:1)),kind:'hit'})
  }
 }
 if(b.pet!=null&&(united||choices.some((v,i)=>live(b.team[i])&&v.cmd===b.pet%3)))
  events.push({source:null,target:b.enemies[b.focus],key:moves[b.pet][0],value:petHit(s)*(united?2:1),kind:'assist'})
 if(!united)attacks.forEach((e,i)=>{
  const victim=i?party[(b.turn+i)%party.length]:c.target
  for(const h of (!i&&c.wave?party:[victim])){
   const def=guard[h.i],factor=def==='block'?1-defense(s,h.id)/100:def==='dodge'?0:1
   events.push({source:e,target:h,key:i?moves[e.id][0]:c.name,value:Math.round(harm*(i ? .42 : h!==victim ? .52 : 1)*factor),kind:'hurt',defense:def})
  }
 })
 const key=u=>!u?null:u.hero?u.i:4+u.i
 const queue=[]
 for(const e of events){
  if(!aim(b,e))continue
  queue.push({...e,source:key(e.source),target:key(e.target)})
  contact(b,e)
 }
 b.turn++;b.bond=united?0:Math.min(4,b.bond+(bonus?2:1))
 const result=settle(b)
 r.round={before,queue,united,result}
 phase(r,'replay');r.until=r.now+18000
}
function visit(r,p,n){
 if(n.locked){p.path=[];return}
 const label=title(p.id)+' reached '+n.name
 if(n.type==='exit'){checkpoint(r);phase(r,'exit',label);return}
 if(!finishNode(r.t,n))return
 checkpoint(r)
 if(n.type==='chest'){r.chest=openChest(r.s);phase(r,'chest',label)}
 else phase(r,'view',label)
}
function step(r,dt){
 const t=r.t,online=present(r)
 for(const p of r.actors){
  let goal=p.path[0]
  if(p.steer&&r.now<p.steer.until)goal={x:p.x+p.steer.x,z:p.z+p.steer.z}
  if(!online.includes(p.i)){
   const lead=r.actors[online[0]]
   if(!lead)continue
   if(distance(p,lead)>3.6&&(!p.follow||p.follow<r.now)){
    p.follow=r.now+450;p.path=hike(t,p,lead)
   }
   goal=distance(p,lead)>2.5?p.path[0]:null
  }
  p.run=false
  if(!goal)continue
  const d=distance(goal,p),v=Math.min(d,dt*(p.dash>r.now?7.9:online.includes(p.i)?4.95:6.2))
  if(d>.002){
   p.yaw=Math.atan2(goal.x-p.x,goal.z-p.z)
   const x=p.x+(goal.x-p.x)*v/d,z=p.z+(goal.z-p.z)*v/d
   if(inside(t,{x,z})){p.x=x;p.z=z;p.run=true}
   else if(inside(t,{x,z:p.z})){p.x=x;p.run=true}
   else if(inside(t,{x:p.x,z})){p.z=z;p.run=true}
   else p.path=[]
  }
  if(d<=v+.01)p.path.shift()
  if(!online.includes(p.i))continue
  const n=trigger(t,p)
  if(n){visit(r,p,n);if(r.mode!=='walk')return}
 }
 for(const m of r.mobs)if(stalk(t,m,r.actors,dt)==='touch'){
  const near=r.actors.slice().sort((a,b)=>distance(a,m)-distance(b,m))[0]
  battle(r,m.i,near.i);return
 }
}
export function advance(r,now){
 const delta=Math.max(0,Math.min(.5,(now-r.now)/1000))
 r.now=now
 if(!present(r).length)return
 for(let left=delta;r.mode==='walk'&&left>0;left-=.04)step(r,Math.min(left,.04))
 check(r)
}
export function gateKeeper(r){
 const h=haven(r.s)
 return r.people.find(p=>present(r).includes(p.i)&&p.levels[h.skill]>=h.need)?.i
}
export function command(r,i,q){
 if(!present(r).includes(i)||q.seq!==r.seq)return
 const p=r.actors[i],s=r.s,m=r.mode
 if(q.op==='start'&&m==='lobby'&&(i===present(r)[0]||r.local)){area(r);return}
 if(q.op==='road'&&m==='road'&&[0,1].includes(q.n)){s.choices[s.step]=q.n;area(r);return}
 if(q.op==='ready'&&!['lobby','walk','fight','road','end'].includes(m)){
  if(r.local)r.ready=seats.slice()
  else if(!r.ready.includes(i))r.ready.push(i)
  if(!r.until&&m!=='story')r.until=r.now+30000
  check(r);return
 }
 if(q.op==='move'&&m==='fight'&&live(r.b.team[i])&&!r.picks[i]&&[0,1,2,3].includes(q.cmd)&&
    (q.cmd!==3||!r.b.team[i].cd)&&Number.isInteger(q.target)&&r.b.enemies[q.target]?.hp){
  r.picks[i]={cmd:q.cmd,target:q.target}
  if(!r.local)r.until||=r.now+30000
  check(r);return
 }
 if(m!=='walk')return
 if(q.op==='gate'&&r.t.gate&&distance(p,r.t.gate)<=1.9&&gateKeeper(r)!=null){
  checkpoint(r);phase(r,'gate',title(p.id)+' opened '+r.t.gate.name);return
 }
 if(q.op==='return'&&s.den){checkpoint(r);phase(r,'exit','Return to the main trail');return}
 if(q.op==='pet'&&(q.n===null||s.pets.includes(q.n))){s.partner=q.n;checkpoint(r);area(r);return}
 if(q.op==='dash')p.dash=r.now+3000
 if(q.op==='stop'){p.steer=null;p.path=[]}
 if(!['go','steer'].includes(q.op)||![q.x,q.z].every(v=>Number.isFinite(v)&&Math.abs(v)<=80))return
 p.path=[];p.steer=null
 if(q.op==='steer')p.steer={x:q.x,z:q.z,until:r.now+450}
 else p.path=hike(r.t,p,q)
}
export function snapshot(r,i){
 const pos=p=>({x:p.x,z:p.z,yaw:p.yaw,run:p.run,modeAI:p.modeAI,strolling:p.strolling})
 const members=present(r)
 return {mode:r.mode,seq:r.seq,area:r.area,s:r.s,me:i,members,keeper:gateKeeper(r),message:r.message,chest:r.chest,
  ready:r.ready,picked:seats.map(j=>!!r.picks[j]),seconds:r.until?Math.max(0,Math.ceil((r.until-r.now)/1000)):0,
  actors:r.actors.map(pos),mobs:r.mobs.map(pos),b:r.mode==='fight'?r.b:null,round:r.mode==='replay'?r.round:null}
}
