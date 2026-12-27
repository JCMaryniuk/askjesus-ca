import {moves} from './game.js'
export const lightNames=['Dawn Wolf','River King','Stoneheart','Pearl Oracle','Snowguard','Sky Herald','Icewing','Sunmane','Golden Colossus','Suncrest Stag','Dawn Guardian','Crowned Tiger & Dragon','Royal Panther','Silver Wolf','Blossom Stag','Cloudwing','Golden Stalker','Rockwarden','Brighttusk','Honeyclaw','Brightcap','Jewelback','Spirit of Hope','Stonehide','Evergreen Guardian','Wolf of Grace','Radiant Alpha','Faithful Wolf','Golden Sentinel','Garden Dragon','Restored Lion','Silent Watcher','Golden Serpent','Canopy Guardian','Living Stone','Root of Life']
export const styles=['Rush','Brace','Feint']
export function intent(f){
 const order=[0,0,1,2,1,2]
 return (order[f.turn%6]+f.id+(f.hp<f.max/2?1:0))%3
}
export function exchange(p,f,index,pet){
 const incoming=intent(f),win=index===(incoming+1)%3,tie=index===incoming
 const linked=pet!=null&&pet%3===index
 return {incoming,name:moves[f.id][incoming],win,tie,linked,
  hit:(win?28:tie?16:9)+(linked?7:0)+(p.id===2||p.id===3?3:0),
  cost:win?0:tie?12:21,charge:win?2:1}
}
export function turnStart(p,f,index,pet){
 const q=exchange(p,f,index,pet)
 f.turn++
 f.mode='strike';f.attack={name:q.name};f.age=0
 p.action={key:'attack-'+index,duration:.84,age:0,damage:q.hit,color:[0xffcb71,0x76dffe,0x90ffb6][index]}
 return q
}
export function turnTick(p,f,q,dt,emit){
 const a=p.action
 if(!a)return
 a.age+=dt;f.age+=dt
 if(!a.hit&&a.age>=.37){
  a.hit=true;f.hp=Math.max(0,f.hp-q.hit)
  emit('hit',f,q.hit,a.color)
 }
 if(!q.paid&&a.age>=.59&&f.hp){
  q.paid=true;p.hp=Math.max(0,p.hp-q.cost)
  emit(q.cost?'hurt':'guard',p,q.cost,q.cost?0xff7744:0x62ddff)
 }
 if(a.age>=a.duration){p.action=null;f.mode='idle'}
}
