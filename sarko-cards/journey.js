import {petName} from './game.js'

// Original campaign landmarks. Web routes and encounter placements are condensed.
export const regions=[
 ['Hillside Meadows','meadow',[0,18,2],'Follow the trail through the flowering hills.'],
 ['First Light Forest','forest',[16,26,1],'Track the pack past the forest camp.'],
 ['Diago’s Cavern','cave',[27,28,8],'Face the trials among crystal columns.'],
 ['Guarded Crossing','water',[21,3],'Cross the river on the timber bridge.'],
 ['Northern Ridge','winter',[6,4,5],'Follow the blue lanterns over the snow.'],
 ['Hidden Garden','garden',[30,31,32,33,12],'Break through the ambush and confront Malachar.'],
 ['Luminous Canyon','canyon',[9,7,11],'Descend between the cliffs to Rex Draconum.'],
 ['Final Valley','valley',[24,10],'Follow the crystal river to the city approach.'],
 ['Tree of Life Cove','cove',[],'Walk beside the spring beneath the Tree of Life.'],
 ['City of Light','city',[],'Walk the golden road through the city gates.']
]
// AdventureSevenGates — progression is personal to each hero.
export const gates=[
 ['First Light','light',[20,25,2]],['Fire','fire',[14,19,7]],
 ['Winter','winter',[13,6,4]],['Water','water',[21,1,3]],
 ['Jungle','jungle',[16,24,29]],['Desert','desert',[15,23,8]],['Fall','fall',[22,17,10]]
]
export const areas=[...regions,...gates]
export const offset=regions.length
export function unlock(id,hero,data){
 if(!areas[id])return false
 if(id>=offset)return id===offset||!!data.clears?.[hero+'-'+(id-1)]
 if(id===9)return !!data.clears?.[6]&&Array.from({length:12},(_,i)=>i+1).every(i=>data.wins?.includes(i))
 return true
}
export const slot=(id,hero)=>id>=offset?hero+'-'+id:String(id)
export const length=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export function makeTrip(id,hero,save={},custom=null){
 const [name,theme,enemies,description]=custom||areas[id],vault=!custom&&id>=offset,key=slot(id,hero)
 const nodes=[],edges=[],width=vault?1.72:2.08
 function node(x,z,type,foe,prev){
  const n={x,z,type,foe,index:nodes.length,r:type==='fight'?3.35:type==='chest'?2.03:2.75}
  n.name=type==='fight'?petName(foe):({chest:'Dove chest',exit:'Waystone',seal:'Light the beacon',start:'Arrival',view:theme==='city'?'Golden court':'Tree of Life'})[type]
  if(prev)edges.push([prev,n])
  nodes.push(n);return n
 }
 let tail=node(0,0,'start'),chests=0
 const pattern=(id*5+(vault?hero:0))%7,dir=pattern%2?1:-1
 const side=(prev,sign,type)=>node(prev.x+sign*(type==='seal'?7:8),prev.z,type,null,prev)
 const lines=enemies.length?enemies:[null,null]
 for(let i=0;i<lines.length;i++){
  const sign=i%2?-dir:dir
  if(vault||i===0){side(tail,sign,'chest');chests++}
  if(vault&&i===lines.length-1)side(tail,-sign,'seal')
  const dx=theme==='water'&&!vault?0:sign*(2+((pattern+i*3)%4))
  tail=node(dx,tail.z-11-(pattern+i)%3,lines[i]==null?'view':'fight',lines[i],tail)
 }
 const end=node(0,tail.z-10,'exit',null,tail)
 const done=new Set()
 for(const n of nodes){
  if(!['fight','chest','seal','view'].includes(n.type)||!save.done?.includes(n.index))continue
  if(n.type==='fight'&&n===tail&&vault&&!done.has(nodes.find(o=>o.type==='seal').index))continue
  done.add(n.index)
 }
 const trip={id,key,hero,name,theme,vault,description,nodes,edges,width,done,end,guardian:tail,chests}
 trip.pos=nodes[0]
 if(save.pos&&Number.isFinite(save.pos.x)&&Number.isFinite(save.pos.z)&&walkable(trip,save.pos))trip.pos=save.pos
 return trip
}
export const pending=(t,n)=>!t.done.has(n.index)&&n.type!=='start'
export function nextStep(t){
 return t.nodes.find(n=>pending(t,n)&&n.type!=='chest')
}
export const bonus=t=>t.nodes.filter(n=>n.type==='chest'&&!pending(t,n)).length*5
export function trigger(t,p){
 for(const n of t.nodes){
  if(!pending(t,n)||length(n,p)>(n.type==='fight'?3:1.35))continue
  if(n.type==='exit'||n===t.guardian&&t.vault){
   const first=nextStep(t)
   if(n!==first)return {locked:first}
  }
  return n
 }
}
export function finishNode(t,n){
 if(!n||n.type==='exit'||!pending(t,n))return false
 t.done.add(n.index);return true
}
export function checkpoint(t,data,p){
 data.trips??={}
 data.trips[t.key]={done:[...t.done],pos:{x:p.x,z:p.z}}
 if(nextStep(t)===t.end){
  data.clears??={};data.clears[t.key]=true
 }
}
function project(a,b,p){
 const x=b.x-a.x,z=b.z-a.z
 const q=Math.max(0,Math.min(1,((p.x-a.x)*x+(p.z-a.z)*z)/(x*x+z*z)))
 return {x:a.x+q*x,z:a.z+q*z}
}
export function walkable(t,p){
 return t.nodes.some(n=>length(n,p)<=n.r)||t.edges.some(([a,b])=>length(p,project(a,b,p))<=t.width)
}
function clear(t,a,b){
 const steps=Math.ceil(length(a,b)*6)
 for(let i=1;i<=steps;i++)if(!walkable(t,{x:a.x+(b.x-a.x)*i/steps,z:a.z+(b.z-a.z)*i/steps}))return false
 return true
}
// Visibility graph of court centres. A tap on water or rocks snaps to the nearest path.
export function hike(t,from,to){
 if(!walkable(t,to))to=t.edges.map(([a,b])=>project(a,b,to)).sort((a,b)=>length(a,to)-length(b,to))[0]
 if(clear(t,from,to))return [to]
 const points=[from,...t.nodes,to],cost=points.map(()=>Infinity),via=[],seen=new Set()
 cost[0]=0
 while(true){
  let k=-1
  for(let i=0;i<points.length;i++)if(!seen.has(i)&&cost[i]<(k<0?Infinity:cost[k]))k=i
  if(k<0)return []
  if(k===points.length-1)break
  seen.add(k)
  for(let j=1;j<points.length;j++){
   const d=cost[k]+length(points[k],points[j])
   if(d<cost[j]&&clear(t,points[k],points[j])){cost[j]=d;via[j]=k}
  }
 }
 let path=[]
 for(let i=points.length-1;i>0;i=via[i])path.unshift(points[i])
 return path
}
