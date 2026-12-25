import {heroes,bosses,monsters,petPower,skills} from './game.js'
export const rarity=['Common','Uncommon','Rare','Epic','Legendary']
export const rates=[[70,30,0,0,0],[50,40,10,0,0],[36,42,20,2,0],[25,40,30,5,0],[15,35,35,15,0],[11,27,35,22,5],[5,20,35,30,10],[0,5,30,40,25]]
export const equipment=[
['Sunsteel blade','+1 strike',0],['Tower shield','Start with 5 shield',3],['Spring charm','Heal 2 on cast',12],['Sky bow','+1 range',7],['Storm ring','Start with 2 energy',5],['Ember staff','+2 skill hit',4],['Briar coat','Reflect 1 on a hit',14],['Pilgrim boots','Move twice',1]]
export const classes=[
['Sun','Heal 1 each cast'],['Bastion','Start with 3 shield'],['Shadow','Skills hunt the weakest'],['Grove','Heal 2 below half HP once'],
['Fang','Third strikes hit +2'],['Frost','Cast slows next hit by 2'],['Storm','Cast arcs 1 damage'],['Flame','Cast burns for 2'],
['Tide','Start with 1 energy'],['Crag','+4 HP'],['Bloom','Cast heals weakest 2'],['Gale','Move twice'],
['Forge','+1 strike'],['Oracle','+2 skill hit'],['Ward','Cast grants 2 shield'],['Thorn','Reflect 1 damage'],
['Sky','+1 range'],['Dawn','Cleanse slow on cast'],['Royal','First strike +3'],['Hunter','+2 vs wounded below half'],
['Quake','Break 2 shield on hit'],['Choir','Cast powers a friend'],['Veil','Dodge first strike'],['Ash','Strike +2 below half'],
['Crystal','First cast +4 shield'],['River','Heal 1 on strike'],['Spring','First cast restores 4 HP'],['Pride','Gain 1 attack on knockout'],
['Shepherd','Give weakest 2 shield on cast'],['Scout','Mark first target'],['Iron','Block 1 per strike'],['Beacon','Start with 2 energy']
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
export function unit(id){
let [tier,partner,reach,a,b,c,type]=rows[id],hero=id<8,boss=!hero&&id<8+bosses.length
let skill=hero?null:petPower(id-8,1)
let [name,hp,atk,def]=hero?heroes[id]:[boss?bosses[id-8]:monsters[id-21],10+tier*2+(reach===1?3:0),tier>=3?4:3,reach===1?3:1]
return {id,name,hp,atk,def,reach,partner,tier,type,hero,boss,skill,traits:[a,b,c],cost:tier+1}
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
export function counts(h){return classes.map((_,i)=>field(h).filter(x=>roster[x.id].traits.includes(i)||x.badge===i).length)}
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
