import {heroes,petName,moves,fruit} from './game.js'
import {roster} from './hero-skills.js'
import {SKILLS} from './life.js'
import {fieldFor,project} from './wild.js'
export const actions=['Attack','Block','Dodge','Skill']
export const dodgeNeed=id=>heroes[id][4]
export const blockRate=id=>Math.min(90,45+heroes[id][3]*10)
import {chapterLabel} from './campaign.js'

export const title=id=>heroes[id][0]
export const bookKey='sarko:four-hero-campaign:v1'
export const roads={
 4:[['Serpent','Begin battles with a shield for each hero.'],['Gorilla','Add 2 damage to each hero’s strike.']],
 7:[['Corrupted Stone','Reduce incoming damage by 3.'],['Corrupted Root','Recover 12 extra HP after every battle.']]
}
export const readyHP=id=>[115,92,120,130,110,96,90,94][id]
export const full=(s,id)=>readyHP(id)+s.chests*5+boon(s,0)*4
// A side trip keeps the main trail intact, including its optional chest.
const havens=[
 ['Rootbound Grove',2,1,4,0],['Smith’s Vault',3,1,7],['Bellflower Isle',0,1,2,1],
 ['Ember Hollow',1,2,9,9],['Silver Archive',5,2,10],['Lionheart Forge',4,2,7,2],
 ['Stillwater Den',6,2,3,3],['Crystal Deep',3,3,7,8],['Summit Nest',2,3,10,5],
 ['Hidden Caldera',4,4,9,7],['Garden of Peace',5,4,4,10]
]
export function haven(s){
 const [name,skill,need,art,elite]=havens[s.step]
 return {name,skill,need,art,elite,requirement:SKILLS[skill]+' '+need}
}
export const boon=(s,n)=>s.fruits?.[n]||0
export const gifts=['+4 max HP','+1 attack','+3 starting shield','+2% block','+4 healing','+2 skill damage','+2 pet damage','+3 recovery','+1 counter damage']
export function blessings(s){
 return fruit.flatMap((name,i)=>boon(s,i)?[name+' ×'+boon(s,i)+' · '+gifts[i]]:[])
}
export function openChest(s){
 const old=full(s,0)
 s.fruits??=Array(9).fill(0)
 const items=s.den?[(s.step+4)%9,(s.step+7)%9]:[s.step%9]
 for(const i of items)s.fruits[i]++
 s.chests++
 const gain=full(s,0)-old
 s.hp=s.hp.map(h=>h+gain)
 return items.map(i=>fruit[i]+' · '+gifts[i]).join(' / ')+' · +5 party HP'
}
export function switchTrail(s,enter){
 if(enter){
  s.mainTrail=s.trail;s.den=true;s.trail=s.sideTrail||{}
 }else{
  s.sideTrail=s.trail;s.trail=s.mainTrail||{};delete s.mainTrail;delete s.den
 }
}
export const defense=(s,id)=>Math.min(90,blockRate(id)+2*boon(s,3))
export const petHit=s=>(s.elites?.includes(s.partner)?25:12)+2*boon(s,6)
export const unique=ids=>Array.isArray(ids)&&ids.length===4&&new Set(ids).size===4&&ids.includes(0)&&ids.every(i=>Number.isInteger(i)&&!!heroes[i])
export function newBook(ids,difficulty='Easy'){
 if(!unique(ids))throw Error('Pick Sarko and three companions.')
 return {ids:[...ids],difficulty,step:0,hp:ids.map(readyHP),chests:0,choices:{},trail:{},pets:[],bond:0,lead:0,read:-1}
}
export function fromTable(g){
 const selected=[...new Set([0,...g.party.map(h=>h.id),1,2,7])].slice(0,4)
 const s=newBook(selected,g.story.difficulty)
 s.step=Math.min(9,Math.max(0,g.total|0))
 for(const [j,k] of [4,7].entries())if(g.story.route?.[j]!=null)s.choices[k]=Number(g.story.route[j])
 s.pets=g.party.map(h=>h.pet?.id).filter(i=>Number.isInteger(i)&&i!==11&&i!==12)
 return s
}
export function loadBook(){
 try{
  const s=JSON.parse(localStorage.getItem(bookKey))
  if(unique(s?.ids)&&Number.isInteger(s.step)&&s.step>=0&&s.step<=10&&s.hp?.length===4&&s.hp.every(Number.isFinite)&&['Easy','Medium','Hard'].includes(s.difficulty))return s
 }catch{}
}
export function chapter(s){
 if(s.den){const h=haven(s);return {name:h.name,theme:'haven',pack:h.elite==null?[]:[h.elite],label:'Hidden area · '+h.requirement}}
 const side=s.choices[4]?33:32,stone=s.choices[7]?35:34
 const [name,theme,pack]=[
  ['Wolf Hollow','forest',[22,13,25]],
  ['First Light Trials','light',[28,27]],
  ['The Gathering','fall',[31,13,22]],
  ['Briarwood','meadow',[16,24,18]],
  ['Hidden Garden','garden',[side,24,35]],
  ['The Fallen Lion','jungle',[30,31,side]],
  ['Grace','garden',[12]],
  ['The Broken Sanctuary','cave',stone===35?[34,17,23]:[35,24,18]],
  ['Breath of Heaven','valley',stone===34?[34,17,23]:[35,24,18]],
  ['Luminous Canyon','canyon',[11]],
  ['City of Light','city',[]]
 ][s.step]
 return {name,theme,pack,label:chapterLabel({total:s.step,end:s.step===10?'First Light restored':''})}
}
export function trailFor(s){
 const {name,pack}=chapter(s)
 const t=fieldFor(s,name,pack)
 const h=haven(s)
 if(s.den){
  t.art=h.art;t.end.name='Return to trail'
  t.nodes=t.nodes.filter(n=>n.type!=='view')
  if(!t.fight)t.chest.required=true
  t.objective=t.fight?'Defeat the elite to tame it.':'Open the hidden chest.'
 }else{
  t.gate={...project(t,{x:s.step%2?-10:10,z:5}),...h,type:'gate'}
 }
 return t
}
export const live=a=>a.hp>0
export function fightFor(s){
 const {pack}=chapter(s),hard=['Easy','Medium','Hard'].indexOf(s.difficulty)
 const team=s.ids.map((id,i)=>({id,i,name:title(id),hero:true,hp:s.hp[i],max:full(s,id),cd:0,shield:(s.choices[4]===0?10:0)+boon(s,2)*3}))
 const enemies=pack.map((id,i)=>{
  const base=s.den?260+12*s.step:pack.length===1?(id===11?425:330):i===0?103:61
  const max=Math.round((base+3*s.step)*[.88,1.12,1.35][hard])
  return {id,i,name:(s.den?'Elite ':'')+petName(id),hp:max,max,hero:false}
 })
 return {s,team,enemies,turn:0,hard,focus:0,lead:team[s.lead].hp?s.lead:team.findIndex(live),bond:s.bond,pet:s.partner}
}
export function cue(b){
 const living=b.enemies.filter(live),e=living[b.turn%living.length]
 if(!e)return null
 const order=[0,0,1,2,1,2],k=(order[b.turn%6]+e.id+(e.hp<e.max*.5?1:0))%3
 const team=b.team.filter(live)
 return {e,k,name:moves[e.id][k],target:team[(b.turn+e.i)%team.length],wave:(b.turn%3===2||b.enemies.length===1&&b.turn%2===1)}
}
// Resolve one exchange as a queue of contacts. Animation and simulation consume the same events.
export function plan(b,cmd,random=Math.random){
 const captain=b.team[b.lead],c=cue(b)
 if(!c?.target||!live(captain)||!live(b.enemies[b.focus]))return
 const block=cmd===1,dodge=cmd===2,special=cmd===3,united=cmd===0&&b.bond===4
 if((special&&captain.cd)||!Number.isInteger(cmd)||cmd<0||cmd>3)return
 const roll=dodge?1+Math.floor(random()*6):0,evade=dodge&&roll>=dodgeNeed(captain.id)
 const events=[],friends=[captain,...b.team.filter(h=>h!==captain&&live(h))]
 for(const h of friends)h.cd=Math.max(0,h.cd-1)
 if(special)captain.cd=3
 const petHelp=b.pet!=null&&(cmd===b.pet%3||united)
 const push=(source,target,key,value,kind)=>events.push({source,target,key,value,kind})
 const harm=Math.round((20+b.s.step*2+(b.enemies.length===1?10:0))*[.75,1,1.33][b.hard])
 function incoming(){
  const targets=b.team.filter(live)
  for(const [i,e] of [c.e,...b.enemies.filter(x=>x!==c.e&&live(x))].entries()){
   const victim=i===0?c.target:targets[(b.turn+i)%targets.length]
   const factor=evade?0:block?1-defense(b.s,captain.id)/100:1
   const value=Math.round(harm*(i ? .42 : 1)*factor)
   push(e,victim,i?moves[e.id][0]:c.name,value,!i&&c.wave?'wave':'hurt')
   events.at(-1).defense=evade?'dodge':block?'block':null
  }
 }
 // A defense meets the enemy first, then the surviving party counters.
 if(block||dodge)incoming()
 for(const [j,h] of friends.entries()){
  const power=special&&j===0
  const key=power||united?roster[h.id][0]:'attack-'+((j+cmd+b.turn)%3)
  if((power||united)&&h.id===0){
   push(h,h,key,(united?26:35)+boon(b.s,4)*4,'heal')
  }else{
   let value=power?43:j===0?8*heroes[h.id][2]:[11,14,16,13,15,13,12,14][h.id]
   if(block||dodge)value=j===0?(evade?24:8):Math.ceil(value*(evade?1:.55))
   value+=boon(b.s,1)+(power?2*boon(b.s,5):0)+(block||dodge?boon(b.s,8):0)
   if(b.s.choices[4]===1)value+=2
   push(h,b.enemies[b.focus],key,Math.round(value*(united?1.75:1)),'hit')
  }
 }
 if(petHelp)push(null,b.enemies[b.focus],moves[b.pet][0],(united?2:1)*petHit(b.s),'assist')
 if(!block&&!dodge&&!united)incoming()
 b.turn++
 b.bond=united?0:Math.min(4,b.bond+(block||evade?2:1))
 const label=united?'United strike':special?roster[captain.id][1]:dodge?'Dodge · '+roll+' · '+(evade?'Evaded':'Missed'):actions[cmd]
 return {events,block,dodge,roll,evade,united,petHelp,label}
}
export function contact(b,event,emit=()=>{}){
 const {source,kind,value}=event
 if(source&&!live(source))return
 if(kind==='heal'){
  for(const h of b.team.filter(live)){
   const heal=Math.min(h.max-h.hp,value)
   h.hp+=heal;if(heal)emit('heal',h,heal)
  }
  return
 }
 const targets=kind==='wave'?b.team.filter(live):[event.target]
 for(const a of targets){
  if(!live(a))continue
  let loss=value
  if(a.hero){
   if(a!==event.target)loss=Math.ceil(loss*.52)
   if(b.s.choices[7]===0)loss=Math.max(0,loss-3)
   const block=Math.min(loss,a.shield);a.shield-=block;loss-=block
  }
  loss=Math.min(a.hp,loss);a.hp-=loss
  emit(a.hero?(event.defense||'hurt'):'hit',a,loss)
 }
}
export function aim(b,event){
 if(event.source&&!live(event.source))return false
 if(!live(event.target))event.target=(event.target.hero?b.team:b.enemies).find(live)
 return !!event.target
}
export function settle(b){
 if(!live(b.team[b.lead]))b.lead=b.team.findIndex(live)
 if(!live(b.enemies[b.focus]))b.focus=b.enemies.findIndex(live)
 return b.lead<0?'lost':b.focus<0?'won':'next'
}
export function recordWin(s,b){
 if(b.enemies.some(live)||!b.team.some(live))return
 s.bond=b.bond
 s.hp=b.team.map(h=>Math.min(h.max,Math.max(h.hp,10)+[40,30,23][b.hard]+(s.choices[7]===1?12:0)+3*boon(s,7)))
 const id=b.enemies[0].id
 if(s.den){
  s.elites??=[]
  if(!s.elites.includes(id))s.elites.push(id)
  if(!s.pets.includes(id))s.pets.push(id)
  s.partner=id
  return id
 }
 if(id!==12&&id!==11&&!s.pets.includes(id)){s.pets.push(id);s.partner??=id;return id}
}
export function advanceBook(s){
 if(s.step>=10){s.finished=true;return}
 s.step++;s.trail={};delete s.sideTrail
}
