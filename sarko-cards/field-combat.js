import {townBlocks} from './first-light.js'
import {heroes,petName,moves} from './game.js'
import {resolve} from './battle-cast.js'
export const roster=[
 ['miraculous_heal','Miraculous Heal',28,0x70ffcd],
 ['crosswind_flurry','Crosswind Flurry',42,0xbdeaff],
 ['groundbreaker','Groundbreaker',52,0xffa863],
 ['fortress_descent','Fortress Descent',50,0xf5b831],
 ['radiant_judgment','Radiant Judgment',44,0xffe683],
 ['piercing_current','Piercing Current',43,0x8afae1],
 ['guided_bolt','Guided Bolt',38,0xafd5ff],
 ['celestial_volley','Celestial Volley',45,0xffbddd]
]
export const foes=[0,18,12,1,2,3,4,5,6,7,8,9,10,11]
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const limit=(v,a,b)=>Math.min(b,Math.max(a,v))
export function canWalk(x,z){
 return x>=-10&&x<=10&&z>=-12.4&&z<=9&&townBlocks.every(([a,b,r])=>Math.hypot(a-x,b-z)>r+.31)
}
function clear(a,b){
 const n=Math.ceil(dist(a,b)*5)
 for(let i=1;i<=n;i++)if(!canWalk(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n))return false
 return true
}
// A short path search around the fountain and the building footprints.
export function pathTo(a,b){
 if(clear(a,b))return [b]
 const queue=[a],seen=new Set(),steps=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]
 let best=a
 for(let i=0;i<queue.length;i++){
  const p=queue[i]
  if(dist(p,b)<dist(best,b))best=p
  if(dist(best,b)<.38)break
  for(const [dx,dz] of steps){
   const x=Math.round(p.x*2)+dx,z=Math.round(p.z*2)+dz,key=x*100+z
   if(seen.has(key))continue
   const q={x:x/2,z:z/2,prev:p}
   if(!canWalk(q.x,q.z)||!clear(p,q))continue
   seen.add(key);queue.push(q)
  }
 }
 let out=[]
 while(best!==a){
  out.unshift({x:best.x,z:best.z})
  let prev=best.prev
  while(prev.prev&&clear(prev.prev,best))prev=prev.prev
  best=prev
 }
 return out
}
export function travel(p,dx,dz,arena){
 const x=p.x+dx,z=p.z+dz
 if(arena){
  const k=Math.max(1,Math.hypot(x,z)/8.18);p.x=x/k;p.z=z/k
 }else{
  if(canWalk(x,p.z))p.x=x
  if(canWalk(p.x,z))p.z=z
 }
}
export function fighter(cast,id){
 const e=resolve(cast,'h'+id)
 return {entry:e,id,name:heroes[id][0],x:0,z:6,yaw:Math.PI,hp:100,max:100,action:null,guard:false,combo:0,
  skill:0,evade:0,comboLife:0,flash:0,run:false}
}
// The long muzzles and crests on quadrupeds need room in front of the rig origin.
const clearance={0:2.65,1:2.7,5:2.68,6:2.68,7:2.53,9:2.52,10:2.67,11:2.23,18:2.64,13:2.65,14:2.56,15:2.68,16:2.68,19:2.6,21:2.55,23:2.57,24:2.68,25:2.65,26:2.65,27:2.65,29:2.67}
export function encounter(cast,id,practice=false){
 const e=resolve(cast,'m'+id),max=practice?64:id===0?90:id===18?112:id>12?104:158
 return {entry:e,id,spacing:clearance[id]||1.95,name:petName(id),x:0,z:-4,yaw:0,mode:'approach',hp:max,max,practice,
  speed:practice?2.1:id===0?3.16:2.64,delay:1.05,turn:0,flash:0,run:false,attack:null}
}
const towards=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z)
export function command(p,f,cmd,dir){
 if(!f||f.hp<=0||p.hp<=0||p.action&&!(cmd==='dodge'&&p.action.hit))return false
 if(cmd==='dodge'){
  if(p.evade>0)return false
  p.evade=1.18
  const theta=dir&&Math.hypot(dir.x,dir.z)>.01?Math.atan2(dir.x,dir.z):towards(f,p)
  p.action={key:'dodge',age:0,duration:.42,theta}
  p.guard=false;return true
 }
 if(p.guard||cmd==='skill'&&p.skill>0)return false
 p.yaw=towards(p,f)
 const special=cmd==='skill',ranged=p.id>=6
 const [skill,label,power,color]=roster[p.id]
 const key=special?skill:'attack-'+(p.combo%3)
 const timing=p.entry.timings?.[special?skill:'attack']
 const duration=timing?.duration||(special?1.13:.72)
 const damage=special?(p.id===0?0:power):[15,13,23,23,14,15,15,17][p.id]+p.combo*4
 p.action={key,duration,age:0,contact:timing?.impact||duration*.42,special,damage,color,label,
  ranged:ranged||special&&p.id===4,reach:ranged?17:special?(p.id===4?12:5.5):p.id===5?4.25:3.22}
 if(special)p.skill=6.5
 else {p.combo=(p.combo+1)%3;p.comboLife=duration+1.04}
 return true
}
export function danger(zone,p){
 if(zone.lane){
  const dx=p.x-zone.x,dz=p.z-zone.z,l=dx*zone.dx+dz*zone.dz
  return l>=-.45&&l<=zone.length+.42&&Math.abs(dx*zone.dz-dz*zone.dx)<zone.radius+.24
 }
 return dist(zone,p)<=zone.radius+.22
}
function warn(f,p){
 const yaw=towards(f,p),turn=f.turn++,rage=f.hp<f.max*.48,far=dist(f,p)>3
 const lane=far||turn%3===1,wide=!lane&&turn%3===2
 const name=f.id===0?(lane?'Ravenous Lunge':wide?'Shadow Pounce':'Bite'):f.id===18?(lane?'Briar Rush':wide?'Tusk Sweep':'Gore'):moves[f.id][lane?0:wide?2:1]
 f.mode='windup';f.age=0;f.run=false;f.yaw=yaw
 const dx=Math.sin(yaw),dz=Math.cos(yaw)
 let length=Math.min(9,Math.max(.25,dist(f,p)-f.spacing))
 while(length>.25&&Math.hypot(f.x+dx*length,f.z+dz*length)>8.18)length-=.1
 f.attack={name,x:f.x,z:f.z,dx,dz,yaw,lane,travelDistance:length,length:length+f.spacing,radius:lane?1.22:wide?4.37:2.65,
  wind:(lane?1.07:wide?1.24:.78)*(rage?.82:1)*(f.practice?1.45:1),damage:(wide?25:lane?21:15)+(rage?4:0)}
}
export function advance(p,f,dt,emit){
 if(!f||!f.hp||!p.hp)return
 for(const k of ['skill','evade','flash','comboLife'])p[k]=Math.max(0,p[k]-dt)
 if(!p.comboLife)p.combo=0
 f.flash=Math.max(0,f.flash-dt)
 const a=p.action
 if(a){
  a.age+=dt
  if(a.key==='dodge'){
   travel(p,Math.sin(a.theta)*dt*9,Math.cos(a.theta)*dt*9,true)
  }else if(!a.hit&&a.age>=a.contact){
   a.hit=true
   if(!a.damage){
    const heal=Math.min(p.max-p.hp,roster[0][2]);p.hp+=heal;emit('heal',p,heal,a.color)
   }else if(dist(p,f)<=a.reach){
    const bonus=f.mode==='recover'?1.45:1
    const hit=Math.round(a.damage*bonus)
    f.hp=Math.max(0,f.hp-hit);f.flash=.19
    emit(a.ranged?'arrow':'hit',f,hit,a.color)
    if(!f.hp)return
   }else emit('miss',f,0)
  }
  if(a.age>=a.duration)p.action=null
 }
 f.delay-=dt
 if(f.mode==='approach'){
  const d=dist(p,f);f.yaw=towards(f,p)
  f.run=d>f.spacing+.04
  if(f.run){const step=Math.min(d-f.spacing,f.speed*dt);travel(f,Math.sin(f.yaw)*step,Math.cos(f.yaw)*step,true)}
  if(f.delay<=0&&(d<f.spacing+.22||f.delay<-.63||f.turn%3===1&&d<7.3))warn(f,p)
 }else{
  f.age+=dt
  const z=f.attack
  if(f.mode==='windup'&&f.age>=z.wind){f.mode='strike';f.age=0}
  if(f.mode==='strike'){
   if(z.lane){const d=Math.min(1,f.age/.31)*z.travelDistance;f.x=z.x+d*z.dx;f.z=z.z+d*z.dz}
   if(!z.landed&&f.age>=(z.lane?.23:.19)){
    z.landed=true
    if(p.action?.key==='dodge'||!danger(z,p))emit('evade',p,0)
    else{
     const hit=Math.round(z.damage*(p.guard?.24:1)*(f.practice?.5:1))
     p.hp=Math.max(0,p.hp-hit);p.flash=.23;emit(p.guard?'guard':'hurt',p,hit,0xff7547)
    }
   }
   if(f.age>.49){f.mode='recover';f.age=0;f.delay=1.26}
  }else if(f.mode==='recover'&&f.age>.94){f.mode='approach';f.attack=null}
 }
 // Keep the enemy planted while their warning is active. Roll-throughs are intentional.
 const gap=dist(p,f)
 if(gap<f.spacing&&p.action?.key!=='dodge'&&f.mode!=='strike'){
  const angle=gap<.001?f.yaw:towards(f,p),dx=Math.sin(angle),dz=Math.cos(angle)
  travel(p,dx*(f.spacing-gap),dz*(f.spacing-gap),true)
  const left=f.spacing-dist(p,f)
  if(left>.001&&f.mode!=='windup')travel(f,-dx*left,-dz*left,true)
 }
}
