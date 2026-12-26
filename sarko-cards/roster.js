import {heroes,bosses,monsters,petPower,skills} from './game.js'
export const rarity=['Common','Uncommon','Rare','Epic','Legendary']
export const rates=[[70,30,0,0,0],[50,40,10,0,0],[36,42,20,2,0],[25,40,30,5,0],[15,35,35,15,0],[11,27,35,22,5],[5,20,35,30,10],[0,5,30,40,25]]
export const equipment=[
['Levi’s Dawnblade','+1 strike',0],['Isaac’s Rampart','Start with 5 shield',3],['Sarko’s Dove Crest','Heal 2 on cast',12],['Hailey’s Starbow','+1 range',7],['Amaya’s Storm Band','Start with 2 energy',5],['Naomi’s Beacon','+2 skill hit',4],['Diago’s Thorncoat','Reflect 1 on a hit',14],['Waiz’s Trail Boots','Move twice',1]]
export const classes=[
['Sun','Heal 2 each cast'],['Bastion','Start with 2 shield'],['Shadow','Skills hunt the weakest'],['Grove','Heal 3 below half HP once'],
['Fang','Third strikes hit +4'],['Frost','Cast slows next hit by 2'],['Storm','Cast arcs 2 damage'],['Flame','Cast burns for 2'],
['Tide','Start with 1 energy and 2 HP'],['Crag','+3 HP'],['Bloom','Cast heals weakest 2'],['Gale','Move twice and gain 2 HP'],
['Forge','+1 strike'],['Oracle','+2 skill hit'],['Ward','Cast grants 2 shield'],['Thorn','Reflect 1 every other incoming strike'],
['Sky','+1 range'],['Dawn','Gain 2 HP and cleanse slow on cast'],['Royal','First strike +2'],['Hunter','+3 vs wounded below half'],
['Quake','Break 2 shield on hit'],['Choir','Cast powers a friend'],['Veil','Dodge first strike'],['Ash','Gain 1 HP and strike +4 below half'],
['Crystal','First cast +3 shield'],['River','Heal 1 on strike'],['Spring','First cast restores 4 HP'],['Pride','Gain 1 HP and +2 attack per knockout'],
['Shepherd','Give weakest 2 shield on cast'],['Scout','Mark first target'],['Iron','Block 1 on alternating strikes'],['Beacon','Start with 2 energy']
]
// Rarity, bonded hero, reach, classes and special targeting.
const rows=[
[1,4,1,0,27,28],[0,2,1,2,4,29],[1,1,1,1,12,23],[1,6,1,1,20,30],
[1,5,1,5,18,14],[0,7,2,11,19,29],[1,3,3,3,10,26],[0,0,3,8,16,31],
[2,1,1,4,2,23,'hunt'],[2,7,1,8,25,20,'rush'],[3,3,1,9,24,30,'guard'],[3,6,3,8,13,26,'gift'],
[3,4,2,5,14,17,'frost'],[3,5,3,6,11,16,'arc'],[3,7,3,5,16,24,'frost'],[3,2,1,7,18,23,'burn'],
[4,3,1,6,9,20,'quake'],[4,5,2,7,11,19,'burn'],[4,6,3,0,10,28,'gift'],[4,0,2,7,18,27,'arc'],[4,0,2,2,22,27,'hunt'],
[0,1,1,4,22,29,'hunt'],[0,6,2,3,14,28,'guard'],[0,7,3,16,19,23,'hunt'],
[1,5,2,15,22,19,'snare'],[1,3,1,9,1,30,'guard'],[0,2,1,15,4,20,'rush'],[1,2,1,3,15,26,'gift'],
[0,6,2,10,26,31,'gift'],[1,7,1,24,8,14,'guard'],[0,1,2,22,21,13,'drain'],[1,3,1,9,30,12,'rush'],
[2,6,1,3,10,28,'guard'],[2,1,1,4,19,23,'hunt'],[3,1,1,18,2,21,'howl'],[0,4,1,17,12,29,'howl'],
[2,3,1,12,6,31,'guard'],[3,5,2,7,10,11,'burn'],[2,0,1,27,0,17,'howl'],[2,5,1,2,22,11,'hunt'],
[0,7,2,25,13,5,'snare'],[2,2,1,20,1,21,'quake'],[1,4,2,24,6,13,'arc'],[1,4,2,15,25,31,'drain']]
export const specials={hunt:'Seek weakest',rush:'Break 3 shield',guard:'Protect weakest',gift:'Heal weakest',frost:'Weaken hit',arc:'Chain to second target',burn:'Burn on next turn',quake:'Splash nearby',snare:'Root for one move',drain:'Drain health',howl:'Charge ally'}
// Names only. Keep the shared encounter stats and targeting rules.
const recruits={
 28:['Garden Brightcap','Bloom of First Light'],
 35:['Gatewatch Wolf','Call of the Watch'],
 36:['Citadel Sentinel','Iron Covenant'],
 37:['Garden Drake','Garden Fire'],
 38:['Exiled Lion','Roar of Remembrance'],
 39:['Malachar’s Scout','Dusk Ambush'],
 40:['River Serpent','Binding Coil'],
 41:['Grove Silverback','Canopy Quake'],
 42:['Hollow Shard','Shattered Rampart'],
 43:['Briar Root','Thirsting Vines']
}
export function unit(id){
let [tier,partner,reach,a,b,c,type]=rows[id],hero=id<8,boss=!hero&&id<8+bosses.length
let skill=hero?null:petPower(id-8,1)
let [name,hp,atk,def]=hero?heroes[id]:[boss?bosses[id-8]:monsters[id-21],10+tier*2+(reach===1?3:0),tier>=3?4:3,reach===1?3:1]
if(recruits[id]){
 const [title,ability]=recruits[id]
 name=title
 skill={...skill,name:ability}
}
// Auto Chess has its own frontline durability and unit-specific balance.
let base=hp
hp+=(reach===1?3:reach===3?-2:0)+([0,1,4,8,10,12,15,16,21,26,31,34,35,40].includes(id)?4:0)
hp+=({2:-1,3:-1,7:-2,9:2,11:2,15:-2,20:-2,21:3,23:2,24:4,29:-2,32:-3,39:4,40:2,42:-2}[id]||0)
atk+=Number(reach===1)+Number([16,34,15].includes(id))
return {id,name,hp,base,atk,def,reach:Math.min(2,reach),partner,tier,type,hero,boss,skill,traits:[a,b,c],cost:tier+1}
}
// Resolve the game data lazily so both browser and server can import the rules first.
export const roster=[]
rows.forEach((_,id)=>{
let cached
Object.defineProperty(roster,id,{enumerable:true,get:()=>cached??=unit(id)})
})
export function describe(x){
let p=roster[x.id],r=x.rank-1
if(p.hero)return skills[x.id][x.active||0].join(' · ')
let a=p.skill
return [a.name,'Hit '+(a.hit+2+r*2),a.hp&&'Heal '+(a.hp+r),a.armor&&'Shield '+(a.armor+r),specials[p.type],a.effect].filter(Boolean).join(' · ')
}
export function field(h){return h.board.slice(0,18).filter(Boolean)}
export function counts(h){return classes.map((_,i)=>field(h).filter(x=>traits(x).includes(i)).length)}
export function linked(u,group){
return group.some(x=>x.id===roster[u.id].partner||u.id<8&&x.id>=8&&roster[x.id].partner===u.id)
}
export function income(h,points,pve){
if(!pve&&points!==1){
let outcome=points===3?'Win':'Loss'
h.streak=h.outcome===outcome?h.streak+1:1;h.outcome=outcome
}
let win=points===3?1:0,interest=Math.min(5,Math.floor((h.gold+win)/10)),streak=pve?0:Math.min(5,Math.max(0,(h.streak||0)-1))
h.pay={win,interest,streak,total:5+interest+streak+win}
h.gold+=h.pay.total
}

// The first ten IDs are components. Finished items never merge again.
equipment.push(['First Light fossil','Forge with gear to add a class',16],['Guild Hall ribbon','+2 HP',13])
export const recipes=new Map()
const key=(a,b)=>Math.min(a,b)*10+Math.max(a,b)
export const merge=(a,b)=>Number.isInteger(a)&&Number.isInteger(b)&&a>=0&&b>=0&&a<10&&b<10?recipes.get(key(a,b)):undefined
const stoneStart=equipment.length
for(let [t,[name,desc]] of classes.entries())equipment.push([name+' stone','Adds '+name+' · '+desc,[0,3,2,7,5,4,14,1][t%8],[],t])
const titles=['First Light','Heavenly City','Shepherd’s','Starfall','Stormrunner’s','Prophet’s','Briarclaw','Pilgrim’s','Amber','Covenant']
const forms=['sabre','aegis','pendant','longbow','signet','sceptre','mantle','greaves','relic','standard']
for(let a=0;a<10;a++)for(let b=a;b<10;b++){
let k=key(a,b)
if(a===8||b===8){
recipes.set(k,stoneStart+[12,1,10,16,6,7,15,11,24,21][a===8?b:a]);continue
}
let parts=[a,b],name=titles[a]+' '+forms[b]
let desc=parts.map(n=>equipment[n][1]).join(' · ')
if(a===b&&a===7)desc='Move twice · Start with 4 shield'
equipment.push([name,desc+' · +2 HP',equipment[b][2],parts])
recipes.set(k,equipment.length-1)
}
export function traits(x){return roster[x.id].traits.concat((x.items||[]).map(id=>equipment[id][4]).filter(v=>v!=null))}
export function gearStats(x){
let n=Array(10).fill(0),hp=0
for(let id of x.items||[]){
let parts=equipment[id][3]||[id]
for(let a of parts)n[a]++
if(parts.length===2)hp+=2
}
return {n,hp:hp+2*n[9]}
}
export function equipPlan(u,id){
let items=u.items||[],at=items.findIndex(v=>merge(v,id)!=null)
let result=at<0?id:merge(items[at],id)
let conflict=items.includes(result)||traits(u).includes(equipment[result][4])
return {at,result,conflict,allowed:at>=0||(!conflict&&items.length<3)}
}
export function manage(h,cmd,i,j){
if(!Number.isInteger(j))return false
let bag=h.bag,u=h.board[i]
if(cmd==='forge'){
let result=merge(bag[i],bag[j])
if(i===j||result==null)return false
bag.splice(Math.max(i,j),1);bag.splice(Math.min(i,j),1,result)
return true
}
if(cmd==='attune'){
if(equipment[bag[i]]?.[4]==null||!classes[j]||h.gold<2||bag[i]===stoneStart+j)return false
bag[i]=stoneStart+j;h.gold-=2;return true
}
if(!u||cmd!=='gear')return false
let items=u.items??=[]
if(j<0){
let k=-j-1
if(k>=items.length)return false
bag.push(...items.splice(k,1));return true
}
if(bag[j]==null)return false
let {at,result,conflict,allowed}=equipPlan(u,bag[j])
if(!allowed)return false
bag.splice(j,1)
if(at>=0)items.splice(at,1)
if(conflict)bag.push(result)
else items.push(result)
return true
}