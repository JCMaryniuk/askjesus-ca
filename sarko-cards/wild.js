// Each chapter is a continuous field. World coordinates are shared by taps,
// the roaming enemies, collision, loot, map markers and saved positions.
export const art=[0,1,2,3,4,4,4,7,7,9,10]
export const objectives=[
 ['Clear the hollow on the way to First Light.','First Light'],
 ['Stand together against Diago’s constructs.','Guild hall'],
 ['Stop Malachar at the breach in the guild hall.','Briarwood'],
 ['Find the hidden passage beyond the briars.','Hidden Garden'],
 ['Defend the silver tree and the Evolution Shards.','Silver tree'],
 ['Face the fallen lion and his companions.','Shared burden'],
 ['Stand beside your friends against Malachar.','Sanctuary'],
 ['Protect the garden from the Dragon King’s creatures.','Sanctuary pass'],
 ['Hold the line with Hailey as the creatures regroup.','Canyon'],
 ['Confront Rex in the canyon.','City of Light'],
 ['Walk through the gardens to the heavenly gates.','Heavenly gates']
]
export const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const angle=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z)
const point=(x,z)=>({x,z})
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
const layouts=[
 [[-6,3,0],[6,-3,3],[-8,-7,0]],
 [[-7,-4,2],[5,4,2],[9,-7,2]],
 [[-6,1,2],[7,-6,3],[8,5,2]],
 [[-8,3,0],[5,-4,0],[-6,-8,0]],
 [[-5,4,3],[8,0,0],[-8,-6,0]],
 [[-8,1,0],[6,-5,3],[7,5,0]],
 [[-7,-5,0],[6,1,3],[-6,6,0]],
 [[7,4,3],[-6,1,3],[6,-6,3]],
 [[-8,5,3],[6,0,3],[-6,-5,3]],
 [[-6,1,3],[7,-4,3],[8,6,3]],
 [[-8,0,3],[8,3,3]]
]
export function fieldFor(s,name,pack){
 const i=s.step
 const walls=layouts[i].map(([x,z,kind])=>({x,z,kind,r:kind===2?1.65:1.98}))
 const t={id:i,name,art:art[i],walls,pack,objective:objectives[i][0],nodes:[],done:new Set(),packGone:false}
 function add(type,x,z,name){const n={type,x,z,name,index:t.nodes.length};t.nodes.push(n);return n}
 const start=add('start',0,10.65,'Arrival')
 t.chest=add('chest',i%2?10.8:-10.8,i%3===0?6.4:-3.8,'Dove chest')
 if(pack.length)t.packGone=s.trail?.done?.includes(2)||false
 if(pack.length)t.fight=add('fight',0,-4,'Encounter')
 else {add('view',-6,6,'City gardens');add('view',6,-6,'Golden court')}
 t.end=add('exit',0,-13.35,objectives[i][1])
 for(const n of t.nodes)if(n.type!=='exit'&&n.type!=='start'&&s.trail?.done?.includes(n.index))t.done.add(n.index)
 const pos=s.trail?.open===1&&s.trail.pos
 t.pos=pos&&inside(t,pos)?point(pos.x,pos.z):point(start.x,start.z)
 t.chest=Object.assign(t.chest,project(t,t.chest))
 return t
}
export function nextStep(t){return t.nodes.find(n=>(n.required||!['start','chest'].includes(n.type))&&!t.done.has(n.index))}
export function finishNode(t,n){
 if(!n||n.type==='exit'||t.done.has(n.index))return false
 t.done.add(n.index)
 if(n===t.fight)t.packGone=true
 return true
}
// A curved woodland boundary keeps feet clear of the water, walls and canopies.
function edge(z){return 13.5-5.1*Math.pow(Math.abs(z-.5)/14.8,3)}
export function inside(t,p){
 return p.z>=-14&&p.z<=15&&Math.abs(p.x)<=edge(p.z)&&t.walls.every(o=>distance(o,p)>=o.r-.001)
}
export function project(t,p){
 let z=clamp(p.z,-14,15),x=clamp(p.x,-edge(z),edge(z))
 for(const o of t.walls){
  const d=Math.hypot(x-o.x,z-o.z)
  if(d<o.r){const a=Math.atan2(x-o.x,z-o.z);x=o.x+Math.sin(a)*o.r;z=o.z+Math.cos(a)*o.r}
 }
 return {x,z}
}
function clear(t,a,b,margin=0){
 const dx=b.x-a.x,dz=b.z-a.z
 return t.walls.every(o=>{
  const u=clamp(((o.x-a.x)*dx+(o.z-a.z)*dz)/(dx*dx+dz*dz||1),0,1)
  return Math.hypot(o.x-a.x-dx*u,o.z-a.z-dz*u)>=o.r-margin-.00001
 })
}
// Shortest walk around props via a small visibility graph, calculated only on request.
export function hike(t,a,goal){
 const b=project(t,goal)
 if(clear(t,a,b))return [b]
 const v=[a,b]
 for(const o of t.walls)for(let k=0;k<12;k++){
  const h=k*Math.PI/6,q=point(o.x+(o.r+.14)*Math.cos(h),o.z+(o.r+.14)*Math.sin(h))
  if(inside(t,q))v.push(q)
 }
 const open=new Set(v.keys()),cost=v.map(()=>Infinity),prior=[]
 cost[0]=0
 while(open.size){
  let j=-1
  for(const k of open)if(j<0||cost[k]<cost[j])j=k
  if(!Number.isFinite(cost[j]))break
  if(j===1){const arr=[];while(j){arr.unshift(v[j]);j=prior[j]}return arr}
  open.delete(j)
  for(const k of open){
   const c=cost[j]+distance(v[j],v[k])
   if(c<cost[k]&&clear(t,v[j],v[k])){cost[k]=c;prior[k]=j}
  }
 }
 return []
}
export function trigger(t,p){
 for(const n of t.nodes){
  if(['fight','start'].includes(n.type)||t.done.has(n.index)||distance(p,n)>1.26)continue
  if(n.type==='exit'&&nextStep(t)!==n)return {locked:nextStep(t)}
  return n
 }
}
export function patrol(t,i){
 const side=t.id%2===0?1:-1
 const routes=[
  [[0,-4],[3,-.4],[-3,.25],[-4,-5],[1,-9],[4,-6]],
  [[-8,-1],[-10,4],[-6,2],[-4,-3],[-7,-9],[-10,-4]],
  [[8,-5],[10,2],[6,2],[4,-3],[4,-9],[9,-7]]
 ]
 const points=routes[i].map(([x,z])=>project(t,point(side*x,z)))
 const j=points.findIndex(p=>distance(p,t.pos)>9)
 const start=Math.max(j,0)
 return {...points[start],route:points,cursor:(start+1)%points.length,modeAI:'patrol',memory:0,nav:[],timer:0,yaw:0,run:false}
}
export function sees(t,m,p){
 const d=distance(m,p)
 return d<=8.8&&(d<2.45||Math.cos(angle(m,p)-m.yaw)>.34)&&clear(t,m,p,.35)
}
export function stalk(t,m,party,dt){
 let nearest=null,range=Infinity
 for(const h of party){
  const d=distance(m,h)
  if(d<=1.08&&clear(t,m,h,.25))return 'touch'
  if(d<range&&sees(t,m,h)){nearest=h;range=d}
 }
 const before=m.modeAI
 if(nearest){
  m.memory=1.55;m.last=point(nearest.x,nearest.z)
  if(before==='patrol'){m.modeAI='alert';m.pause=.43}
 }else m.memory-=dt
 if(m.modeAI==='alert'){
  m.yaw=angle(m,m.last);m.run=false
  if((m.pause-=dt)>0)return 'alert'
  m.modeAI='chase'
 }
 if(m.modeAI==='chase'&&m.memory<=0)m.modeAI='patrol'
 const chase=m.modeAI==='chase'
 if(!chase&&distance(m,m.route[m.cursor])<.18){m.cursor=(m.cursor+1)%m.route.length;m.timer=0}
 const goal=chase?m.last:m.route[m.cursor]
 if(before!==m.modeAI||(m.timer-=dt)<=0||!m.nav.length){m.nav=hike(t,m,goal);m.timer=chase ? .22 : 1.4}
 const q=m.nav[0]
 if(!q){m.run=false;return m.modeAI}
 const d=distance(m,q),step=Math.min(d,dt*(chase?3.72:1.14+m.i*.13))
 if(d>.005){
  m.yaw=angle(m,q);m.x+=(q.x-m.x)*step/d;m.z+=(q.z-m.z)*step/d
 }
 if(d<=step+.005)m.nav.shift()
 m.run=d>.005;m.strolling=!chase
 return m.modeAI
}
