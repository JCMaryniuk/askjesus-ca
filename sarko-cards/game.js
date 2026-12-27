import {hasTrade} from './specialties.js'
import {campAction,finishCraft,attackBoost,guardBoost} from './camp.js'
import {canon} from './canon.js'
import {skillMove,SKILLS} from './life.js'
import {newTrip,fruitBot} from './fruit.js'
import {tournament} from './chess.js'
import {victoryQuestion,answer,stat,restoreTieredQuiz,restoreLegacyQuiz} from './bonus.js'
export const heroes=[
['Sarko',15,3,3,5,4,'Miraculous Heal','Heal 5 and block 3. Levi adds 2 shields.',canon[0].weapon],
['Waiz',12,3,2,3,2,'Radiant Mark','Hit 5 and mark. Hit 6 with Diago.',canon[1].weapon],
['Diago',18,4,3,5,1,'Resolute Strike','Hit 7. With Waiz, spend a mark for +3.',canon[2].weapon],
[canon[3].name,20,3,4,6,6,'Stand Firm','Hit 3 and give 4 shields. Naomi adds 2 HP.',canon[3].weapon],
['Levi',14,4,2,4,5,'Hold Formation','Hit 6 and gain 2 shields. Gain 4 with Amaya.',canon[4].weapon],
['Amaya',13,4,2,4,7,'Precision','Hit 7. With Hailey, hit 8 through shields.',canon[5].weapon],
['Naomi',12,3,2,4,3,'Guiding Light','Hit 3, heal 4 and block 2. Isaac adds a mark.',canon[6].weapon],
['Hailey',11,4,1,3,0,'Starfall','Hit 7. With Sarko, spend a mark for +3.',canon[7].weapon]]
export const bosses=['Corrupted Wolf','Floodfang','Stoneheart Warden','Tidebound Oracle','Frostveil Warden','Stormwing Herald','Icewing','Cinder Crown','Thunderstone Colossus','Ashhorn Inferno','Dawn Guardian','Rex Draconum','Malachar']
export const wild=[
["Shadowthorn Stalker","shadowthorn",4,"Claw","Shadow Pounce","Briar Sweep","Thorn ambush",3,0,0,"mark"],
["Rockshade Brute","rockshade",5,"Stone Jab","Rock Guard","Fault Wave","Crag shield",2,0,4],
["Thornback Boar","thornback",4,"Gore","Tusk Sweep","Briar Rush","Tusk drive",3,0,1,"open"],
["Briarclaw Bear","briarclaw-bear",5,"Maul","Briar Guard","Claw Sweep","Wild honey",3,2,1],
["Brightcap","brightcap",3,"Spore Puff","Glow Ward","Spore Burst","Glow bloom",1,3,1],
["Crystalback Tortoise","crystalback-tortoise",4,"Shell Bash","Crystal Ward","Tidal Wave","Crystal refuge",1,1,4],
["Hollow Wretch","hollow-wretch",4,"Scratch","Hollow Dive","Wailing Burst","Hollow echo",3,1,0,"pierce"],
["Stonehide Rhino","stonehide-rhino",5,"Horn Jab","Stone Guard","Quaking Charge","Stone charge",4,0,0,"open"],
["Vinebound Guardian","vinebound-guardian",5,"Root Snare","Vine Ward","Branch Sweep","Root embrace",2,2,3],
["Elite Corrupted Wolf","elite-corrupted-wolf",5,"Fang","Elite Pounce","Pack Rush","Pack hunt",4,0,0,"mark"],
["The Corrupted Alpha","corrupted-alpha",6,"Bite","Alpha Pounce","Howl Burst","Alpha call",5,0,1,"mark"],
["Trial Wolf","trial-wolf",4,"Nip","Trial Pounce","Snap","Trial howl",2,1,0,"open"],
["Trial Construct","trial-construct",5,"Iron Fist","Iron Ward","Shock Wave","Iron heart",2,0,4,"open"],
["Garden Dragon","garden-dragon",6,"Bite","Tail Sweep","Garden Breath","Wildfire",5,0,0,"pierce"],
["Fallen Lion","garden-fallenlion",6,"Rake","Royal Pounce","Roar Burst","Golden roar",4,1,1,"open"],
["Assassin","garden-assassin",5,"Stab","Shadow Dive","Crosscut","Hidden blade",4,0,0,"pierce"],
["Serpent","garden-serpent",4,"Fang","Tail Sweep","Venom Lance","Viper bite",3,0,0,"pierce"],
["Gorilla","garden-gorilla",5,"Hook","Chest Guard","Quaking Slam","Canopy smash",3,0,2,"open"],
["Corrupted Stone","garden-corruptedstone",4,"Rock Toss","Stone Ward","Stone Burst","Shard wall",2,0,3,"mark"],
["Corrupted Root","garden-corruptedroot",4,"Tangle","Root Guard","Thorn Wave","Life sap",2,3,0,"mark"]
]
export const weaponBonus=(hero,id)=>Number.isInteger(id)&&id>=0&&id<8?(id===hero?3:1):0
export const shieldBonus=(h,id=h.guardItem)=>canon[h.id].shield&&[24,25].includes(id)?(id===(h.id===0?24:25)?3:1):0
export const weapons=h=>[h.weapon??-1,h.offhand??-1].slice(0,canon[h.id].slots)
function autoSlot(h){
 const slots=weapons(h)
 return slots.length===2&&weaponBonus(h.id,slots[1])<weaponBonus(h.id,slots[0])?1:0
}
export function weaponAttack(h,preview){
 const ids=weapons(h)
 if(weaponBonus(h.id,preview))ids[autoSlot(h)]=preview
 return ids.reduce((n,id)=>n+weaponBonus(h.id,id),0)+Number(h.trade===4&&ids.some(id=>id>=0))
}
function wear(h,id,slot){
 const key=['weapon','offhand','guardItem','fruit'][slot]
 if(h[key]>=0)(h.packGear??=[]).push(h[key])
 h[key]=id
}
function autoGear(h){
 for(const id of [...(h.packGear||[])]){
  const slot=id>=24?2:id>=8?3:autoSlot(h)
  if(slot===3?h.fruit>=0:slot===2?shieldBonus(h,id)<=shieldBonus(h):weaponBonus(h.id,id)<=weaponBonus(h.id,weapons(h)[slot]))continue
  h.packGear.splice(h.packGear.indexOf(id),1)
  wear(h,id,slot)
 }
}
function equip(s,a){
 if(!legal(s).includes(a.seat)||!s.gearRules||a.card<0||a.card>129||s.mode==='Learn')return false
 const h=s.party[a.seat],slot=Math.floor(a.card/32),id=a.card%32
 if(!h?.hp)return false
 if(a.card>=128){
  h.manual=a.card===128
  if(!h.manual)autoGear(h)
  return true
 }
 if(!(slot===3?id>=8&&id<17:slot===2?shieldBonus(h,id):slot<canon[h.id].slots&&weaponBonus(h.id,id)))return false
 const bag=h.packGear??[],j=bag.indexOf(id),k=h.hand.indexOf(id)
 if(j<0&&k<0)return false
 if(j>=0)bag.splice(j,1);else h.hand.splice(k,1)
 wear(h,id,slot);h.manual=true
 note(s,h.name+' equipped '+cards[id][0])
 return true
}
function findGear(s){
 if(!s.gearRules||!(s.story||s.mode==='Survival'))return
 for(const h of s.party){
  const shield=canon[h.id].shield&&s.total%3===2
  const own=s.total%4===1||s.total===2||s.total===3
  const id=shield?(own===(h.id===0)?24:25):own?h.id:(h.id+1+Math.floor(rand(s,'gear'+s.total+'-'+h.slot)*7))%8
  const bag=h.packGear??=[]
  h.found=[]
  const gift=8+shuffled(s,'fruitGear'+h.slot,9)[(s.total-1)%9]
  for(const v of [id,gift]){
   const have=bag.filter(n=>n===v).length+weapons(h).filter(n=>n===v).length+Number(h.fruit===v)+Number(h.guardItem===v)
   if(have>=(v<8?canon[h.id].slots:1))continue
   bag.push(v);h.found.push(v)
  }
  if(!h.manual)autoGear(h)
  if(h.found.length)note(s,h.name+' found '+h.found.map(v=>cards[v][0]).join(' · '))
 }
}
// Life profiles live on the device. Store only bounded ranks in replays.
export const cookingBonus=lv=>Number.isInteger(lv)?Math.min(6,Math.max(0,lv)):0
export const tameBonus=lv=>Number.isInteger(lv)?Math.min(2,Math.max(0,Math.ceil(lv/3))):0
export const tameNeed=(id,hp,max,lv)=>Math.max(2,odds(id,hp,max)-tameBonus(lv))
export const monsters=['Shadow Wolf','Ashhorn Stag','Dreadwing Vulture',...wild.map(x=>x[0])]
export const fruit=['Love','Joy','Peace','Patience','Kindness','Goodness','Faithfulness','Gentleness','Self-Control']
export const cards=[...heroes.map((h,i)=>[h[8],'Weapon','Strike +1. '+h[0]+' gains +3 instead.']),...fruit.map((f,i)=>[f,'Fruit of the Spirit',['Heal 1 after a skill','Heal 1 after a strike','Block 1 incoming damage','Counter +2 on guard','Skill heals ally 1 extra','Skills deal +1 if attacking','Gain 1 shield on strike','Guard blocks 2 more','Dodge roll +1'][i]]),['Restoration stew','Meal','Ally or self • +2 HP and 3 temporary hearts.'],['Healing balm','Item','Ally or self • +4 HP.'],['Shield tonic','Item','Ally or self • +3 shields.'],['Power swing','Skill','Strike deals +3 this turn.'],['Guiding star','Skill','Mark the enemy before acting.'],['Quickstep','Skill','Dodge succeeds this turn.'],['Parry','Skill','Guard counters for +3 this turn.']]
cards.push(...[0,4].map(i=>[canon[i].shield,'Shield','Guard +3 for '+canon[i].name+', +1 for the other shield bearer.']))
export const moves=[['Bite','Shadow Pounce','Ravenous Lunge'],['Tusk Jab','Undertow','Boar Charge'],['Horn Jab','Stone Guard','Quaking Fist'],['Tidal Strike','Reef Guard','Crashing Wave'],['Ice Lance','Frost Guard','Whiteout Charge'],['Wing Rake','Thunderstrike','Tempest Burst'],['Beak Strike','Ice Lance','Whiteout Charge'],['Hooking Claw','Ember Guard','Molten Slam'],['Stone Fist','Stone Guard','Thunderstrike'],['Antler Jab','Antler Sweep','Cinder Breath'],['Branch Strike','Radiant Ward','Dawn Lance'],['Dragon Bite','Tail Sweep','Dragon Breath'],['Raking Swipe','Shadow Ward','Corruption Wave'],['Snap','Rake','Lunge'],['Jab','Antler Sweep','Charge'],['Peck','Wing Rake','Dive'],...wild.map(x=>x.slice(3,6))]
export function rand(s,k){let x=2166136261;for(let c of s.seed+':'+k)x=Math.imul(x^c.charCodeAt(0),16777619);x=Math.imul(x^(x>>>16),0x7feb352d);x=Math.imul(x^(x>>>15),0x846ca68b);return ((x^(x>>>16))>>>0)/4294967296}
function shuffled(s,k,n){let a=Array.from({length:n},(_,i)=>i);for(let i=n-1;i;i--){let j=Math.floor(rand(s,k+'.'+i)*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
export const blessing=(id,scale=1)=>['+'+scale+' Attack','+'+scale+' Defense','+'+3*scale+' Max HP'][id%3]
export function boss(s,w){return s.chosenBoss??shuffled(s,'boss'+w,13)[0]}
function council(s){
let pool=shuffled(s,'boss'+s.w,13).filter(id=>!(s.defeated||[]).includes(id))
if(pool.length<3)pool.push(...shuffled(s,'extra'+s.w,13).filter(id=>!pool.includes(id)))
s.ballot={options:pool.slice(0,3),votes:[],next:s.seat};s.seat=0
}
function ballot(s,a){
let v=s.ballot
if(a.action!=='Vote'||a.seat!==s.seat||![0,1,2].includes(a.card))return false
v.votes.push(a.card);s.seat++
if(s.seat===s.people){
let score=i=>v.votes.filter(x=>x===i).length
let win=v.votes.reduce((x,y)=>score(y)>score(x)?y:x)
s.bossScale=v.legacy?1:win+1;s.chosenBoss=v.options[win];s.seat=v.next;s.ballot=null
note(s,bosses[s.chosenBoss]+' chosen · '+blessing(s.chosenBoss,s.bossScale))
s.w++;wave(s)
}
return true
}
function bossReward(s,e){
const scale=e.scale??1
s.defeated??=[]
s.bonusScales??=s.defeated.map(()=>1)
s.bonusScales.push(scale)
s.defeated.push(e.id)
for(let h of s.party){
if(e.id%3===0)h.atk=(h.atk||0)+scale
else if(e.id%3===1)h.def=(h.def||0)+scale
else h.max+=3*scale
h.hp=Math.min(h.max,h.hp+Math.ceil(h.max/2)+(s.story?.heal||s.expedition?.heal?2:0));h.spent=false
}
note(s,'Team bonus · '+blessing(e.id,scale)+' for the rest of the run')
}
function draw(s,h){if(!h.deck.length)h.deck=shuffled(s,'draw'+h.slot+'-'+h.pack++,24).filter(c=>!offering(c));return h.deck.pop()}
function note(s,msg){s.log.unshift(msg);s.log.length=Math.min(s.log.length,12)}
function heal(h,n){if(h.hp)h.hp=Math.min(h.max,h.hp+n)}
function shield(h,n){h.shield=Math.min(8,h.shield+n)}
function hurt(h,n,pierce=false){let absorb=pierce?0:Math.min(h.shield,n);h.shield-=absorb;n-=absorb;let t=Math.min(h.bonus||0,n);if(t)h.bonus-=t;n-=t;h.hp=Math.max(0,h.hp-n);return n}
export const bookScenes=[[["book.ch9.watch-0","Diago","We are not alone."],["book.ch9.watch-1","Sarko","Something is watching between the trees."],["book.ch9.watch-2","Malachar","So... the Kingdom's champions are awakening."]],[["book.ch10.confrontation-0","Malachar","You taught me protection, Levi. You told me sacrifice had meaning. Then I watched people die anyway."],["book.ch10.confrontation-1","Sarko","For a moment, I can hear the grief beneath his anger."],["book.ch10.confrontation-2","Levi","You brought Shepherds into corruption."],["book.ch10.confrontation-3","Malachar","They chose what I chose. Look at them, Sarko. You are not the only ones who can stand together."],["book.ch10.confrontation-4","Sarko","A chained gorilla with a great axe. A shadow pantheress. A pale serpent. And another lion bearing a broken dove."],["book.ch10.confrontation-5","Levi","Stay together. Watch how they cover one another."]],[["book.ch11.counterattack-0","Malachar","You think humility makes you righteous?"],["book.ch11.counterattack-1","Levi","No. Grace does."],["book.ch11.counterattack-2","Sarko","Their formation is giving ground, but Malachar is still standing."]],[["book.ch14.canyon-0","Sarko","I still feel as if I barely understand any of this."],["book.ch14.canyon-1","Levi","The closer you grow to God, the more you realize how infinite He is."],["book.ch14.canyon-2","Naomi","Someone approaches."],["book.ch14.offer-0","Rex","You have grown stronger."],["book.ch14.offer-1","Waiz","That sounded threatening."],["book.ch14.offer-2","Levi","State your purpose."],["book.ch14.offer-3","Rex","To offer truth. You fight, suffer and bleed, yet remain servants."],["book.ch14.offer-4","Naomi","Something is wrong."]],[["book.ch15.dragonfire-0","Rex","Power belongs to those willing to rise above limits."],["book.ch15.dragonfire-1","Levi","Move!"],["book.ch15.dragonfire-2","Sarko","Kingdom Sanctuary!"],["book.ch15.dragonfire-3","Waiz","That was the opening attack?"],["book.ch15.dragonfire-4","Diago","Split formation!"]],[["book.ch15.defeat-0","Sarko","Divine Restoration."],["book.ch15.defeat-1","Rex","So this is what unity looks like."],["book.ch15.defeat-2","Levi","This is what love looks like."],["book.ch15.defeat-3","Sarko","Courage does not mean I never feel afraid. I can love, protect and obey, and trust God with what remains beyond my reach."],["book.ch16.aftermath-0","Waiz","Does this count as a team-building exercise?"],["book.ch16.aftermath-1","Amaya","Yes."],["book.ch16.aftermath-2","Isaac","Best team building!"],["book.ch16.aftermath-3","Hailey","I almost died seven times."],["book.ch16.aftermath-4","Waiz","Only seven? That is improvement."],["book.ch16.horizon-0","Naomi","We are close."],["book.ch16.horizon-1","Sarko","The Heavenly City."],["book.ch16.horizon-2","Waiz","How do you even describe that?"],["book.ch16.horizon-3","Levi","You do not."]]]
const paths=[
[['Serpent',32,'Break the serpent’s formation.','Every hero gains 2 shields each stage.'],['Gorilla',33,'Face the axe of the chained gorilla.','Every hero gains +1 Strike damage.']],
[['Corrupted Stone',34,'Hold the garden against the stone sentry.','Every hero gains +1 Guard defense.'],['Corrupted Root',35,'Break the roots blocking the canyon.','Restore 2 extra hearts after battles, including this one.']]]
function chapter(s){
let c=s.story,i=s.w-1
let [name,id,text]=i===0?['The Shepherd’s call',16,'From First Light to the Hidden Garden.']:
i===2?['Grace',12,'Stand with Levi and drive Malachar back.']:
i===4?['The Dragon King',11,'Face Rex Draconum together.']:paths[(i-1)/2][c.route.at(-1)]
c.name=name;c.text=text;c.foes=[[22,28,31,16],[id,30],[12],[id===34?35:34,id],[11]][i];(c.journey??=[]).push(name)
s.isBoss=id<13;s.count=c.foes.length;s.seat=i%s.people;while(!s.party[s.seat].hp)s.seat=(s.seat+1)%s.party.length
for(let h of s.party){h.bonus=0;h.spent=false;if(c.river)shield(h,2)}
note(s,'Stage '+s.w+' • '+name);spawn(s)
}
function camp(s){
let c=s.story
if(s.w===5){s.end='First Light restored';return}
if(!s.isBoss)for(let h of s.party)heal(h,Math.ceil(h.max/2)+(c.heal?2:0))
if(s.w===1||s.w===3){
s.seat=c.route.length%s.people
c.vote={options:paths[c.route.length],votes:[],leader:s.seat}
}else{s.w++;wave(s)}
}
function vote(s,a){
let c=s.story,v=c.vote
if(a.action!=='Route'||a.seat!==s.seat||![0,1].includes(a.card))return false
v.votes.push(a.card);s.seat=(s.seat+1)%s.people
if(v.votes.length===s.people){
let n=v.votes.filter(Boolean).length*2
let choice=n===s.people?v.votes[0]:Number(n>s.people)
c.route.push(choice);c.boons.push(v.options[choice][3])
if(s.w===1){c.river=!choice;c.smith=choice}
else {c.frost=!choice;c.heal=choice;if(c.heal)for(let h of s.party)heal(h,2)}
c.vote=null;s.w++;wave(s)
}
return true
}
export function start(ids,mode,people,seed,pick=0,difficulty="Medium",fill=false,loadout=[],legacy=false){
let humanSeats=ids.length
if(fill&&mode!=='Duel'&&mode!=='Learn'){
ids=ids.slice()
while(ids.length<4)ids.push([...ids.map(id=>heroes[id][5]),0,1,2,3,4,5,6,7].find(id=>!ids.includes(id)))
}
let s={biomes:!legacy,legacy,gearRules:!legacy,mode,people,seed,pick,w:1,step:0,turn:0,seat:0,kills:0,total:0,cleared:0,duel:mode==='Duel',log:[],party:ids.map((id,slot)=>({id,slot,active:loadout[slot]??0,cpu:slot>=humanSeats,name:heroes[id][0],max:heroes[id][1],hp:heroes[id][1],shield:0,bonus:0,weapon:-1,fruit:-1,deck:[],pack:0,hand:[],damage:0,help:0,plans:0,mark:false,cd:0,block:0}))}
if(mode==='Auto Chess'){tournament(s);return s}
for(let h of s.party)h.hand=mode==='Learn'?[h.id,10,18]:[draw(s,h),draw(s,h)]
if(mode==='Campaign')s.story={difficulty,route:[],boons:[]}
if(s.duel){s.party[1].shield=2;note(s,'Player 2 starts with 2 shields.')}else wave(s)
supplyTurn(s)
return s}
// Older card campaigns stored the rhino's story alias in the party and log.
export function restoreHeroNames(s){
 if(!s?.story)return
 const guardian=heroes[3][0]
 for(const h of s.party||[])if(h.id===3)h.name=guardian
 if(s.log?.some(line=>line.includes('Magnar')))s.log=s.log.map(line=>line.replace(/\bMagnar\b/g,guardian))
}
export function continueRun(s){
if(!s.story||s.end!=='First Light restored'||s.mode!=='Campaign')return false
delete s.opened;for(const h of s.party)delete h.practiced
for(const h of s.party)h.name=heroes[h.id][0]
s.mode='Survival';s.expedition={smith:s.story.smith,frost:s.story.frost,river:s.story.river,heal:s.story.heal,boons:s.story.boons};s.w=1;s.total=0;s.cleared=0;s.seat=Math.max(0,s.party.findIndex(h=>h.hp));s.turn=0;s.suppliedTurn=null
s.end=null;s.story=null;s.last=null;s.recent=[];s.bossScale=1;s.chosenBoss=null
for(let h of s.party){h.spent=false;h.last=null;h.petTurn=-1}
s.expedition.skills=3;wave(s);supplyTurn(s);note(s,'Campaign party • carried gear, pets and bonuses • unranked')
return true
}
export const trips=[['Fishing','🐟','🐠','🐡','🦀','🦐','🐙'],['Mining','💎','🪨','🔮','🪙','💠','🧊'],['Foraging','🌿','🌻','🍄','🫐','🍓','🌷']]
function wave(s){
beginWave(s)

if(s.mode==='Challenge'){outing(s);return}
if(!s.story&&s.mode!=='Survival')return
if(s.w===1)s.tripAt=2+Math.floor(rand(s,'stop'+s.mode)*3)
if(s.w!==s.tripAt)return
s.tripAt+=3+Math.floor(rand(s,'next'+s.w)*3)
outing(s)
}
function outing(s){
let kind=Math.floor(rand(s,'life'+s.w)*3)
s.trip={kind,next:s.seat,...newTrip((k,n)=>shuffled(s,k,n),'fruit-'+s.mode+'-'+s.w)}
s.seat=(s.visits||0)%s.people;s.visits=s.seat+1
}
export function upgradeTrip(s){
 const t=s.trip
 if(!t||t.key)return
 const mix=(k,n)=>shuffled(s,k,n)
 const updated=newTrip(mix,'fruit-'+s.mode+'-'+s.w+(t.second?'-second':''))
 s.trip={...updated,kind:t.kind,next:t.next,second:t.second,step:t.step,score:t.score}
}
function gather(s,a){
 let t=s.trip
 if(a.action!=='Gather'||a.seat!==s.seat)return false
 if(t.camp){
  if(a.card===-1||a.card===6&&t.result){s.trip=null;return true}
  if(a.card!==7||t.result)return false
 }
 const mix=(k,n)=>shuffled(s,k,n)
 if(s.replayPictures){
  // Only server replay of pre-puzzle Survival checkpoints can enter here.
  if(a.card!==-1){
   if(a.card<0||a.card>5)return false
   if(mix('find'+s.w,6)[t.step]===a.card)t.score++
   if(++t.step<3){s.seat=(s.seat+1)%s.people;return true}
  }
 }else{
  const result=skillMove(t,a.card,mix,a.trace)
  if(!result)return false
  if(result==='start')return true
  if(result==='swap'){
   if(t.result==='won'&&a.card===7)finishCraft(s,actor(s),t)
   if(t.result)note(s,actor(s).name+' · '+SKILLS[t.skill]+(t.result==='won'?' completed!':' · missed'))
   return true
  }
  if(result==='next'){
   if(!s.duel)s.seat=(s.seat+1)%s.people
   return true
  }
 }
if(s.duel){
shield(s.party[s.seat],t.score)
note(s,s.party[s.seat].name+' earned '+t.score+' shields')
if(!t.second){s.trip={...newTrip(mix,t.key+'-second'),kind:t.kind,next:t.next,second:true};s.seat=1-s.seat;return true}
s.seat=t.next;s.trip=null;return true
}
for(let h of s.party)if(h.hp)shield(h,t.score)
s.seat=t.next;s.trip=null
note(s,'Life skills · '+t.score+'/3 · +'+t.score+' shield per standing hero')
return true
}
function beginWave(s){s.chain=null;s.kills=0;s.step=0;s.united=s.people>1;if(s.story)return chapter(s);if(s.expedition?.river&&s.w>1)for(let h of s.party)shield(h,2);s.isBoss=s.mode==='Challenge'||s.w%5===0;s.count=s.isBoss?1:s.w-Math.floor(s.w/5);if(!s.expedition||s.w>1)for(let h of s.party)h.bonus=0;spawn(s)}
// Distinct portraits and attack tables, with a stable backdrop for the entire encounter.
export const dungeons=[
 ['Hidden Jungle','Earth',[33,32,24,35,29]],
 ['Wolf Hollow','Shadow',[13,25,26,27,16]],
 ['Thunder Quarry','Thunder',[34,17,28,23]],
 ['Briarwood','Earth',[18,19,20,16,24]],
 ['Flooded Ruins','Water',[21,32,20,24]],
 ['Ashen Pass','Fire',[14,15,29,22]],
 ['First Light Trials','Light',[27,28,30,31,16]],
 ['King’s Canyon','Fire',[29,34,35,15]],
 ['Hidden Garden','Shadow',[31,30,32,33]],
 ['Frostveil Ridge','Snow',[13,19,21,23,15]],
 ['Echoing Cavern','Earth',[17,20,22,34,28]],
 ['Ruined Sanctuary','Light',[27,28,30,22,35]]
]
export const signatures=['Canopy Vine Sweep','Moonshadow Pounce','Thunderstrike','Briar Ward','Undertow Wave','Cinder Breath','Dawn Lance','Rock Toss','Spore Burst','Frost Ward','Echoing Shard Lance','Radiant Ward']
export const survivalCycle=[0,1,2,3,4,5,9,10,11]
function dungeonPack(s){
 const step=s.w-1-Math.floor(s.w/5)
 const index=s.story?[[1,6,8,3][s.kills],8,null,8][s.w-1]:s.biomes?survivalCycle[step%survivalCycle.length]:step%6
 const [name,land,pool]=dungeons[index]
 s.dungeon={name,land}
 const ids=shuffled(s,'pack'+s.w+'-'+s.kills,pool.length).map(i=>pool[i])
 if(s.story){
  const lead=s.story.foes[s.kills]
  if(s.w===1)ids.splice(0,ids.length,...[[13,25],[27,28],[13,22],[24,18]][s.kills])
  if(s.w===2)ids.splice(0,ids.length,...(lead===30?[31,s.story.foes[0]]:[24,35]))
  if(s.w===4)ids.splice(0,ids.length,...(lead===34?[17,23]:[24,18]))
  return [lead,...ids.filter(x=>x!==lead)]
 }
 return ids
}
function spawn(s){
s.dungeon=null;s.flank=[]
const pack=!s.legacy&&!s.isBoss&&(s.story||s.mode==='Survival')?dungeonPack(s):null
let id=pack?pack[0]:s.story?s.story.foes[s.kills]:s.mode==='Learn'?13:s.mode==='Challenge'?s.pick:s.isBoss?boss(s,s.w):13+shuffled(s,'wild'+Math.floor((s.total-Math.floor((s.w-1)/5))/monsters.length),monsters.length)[(s.total-Math.floor((s.w-1)/5))%monsters.length]
let tier=s.mode==='Challenge'?[0,1,2,3,4].indexOf(Math.floor(id/3)):Math.floor((s.w-1)/5)
let hp=s.isBoss?Math.round((30+7*tier)*(.5+.125*s.party.length)):s.mode==='Learn'?22:Math.ceil((7+(id===14?2:id>=16?wild[id-16][2]-3:0)+tier)*(.6+.1*s.party.length))
if(s.story){
 const easy=s.story.difficulty==='Easy',hard=s.story.difficulty==='Hard'
 const strength=[[10,12,15,17],[21,24],[42],[29,32],[s.people>=2&&s.people<=4?74:64]][s.w-1][s.kills]
 const partyFactor=easy?1:1+Math.min(3,s.people-1)*[0,.045,.115,.095,.14][s.w-1]-(s.people>4?(s.people-4)*.055:0)
 hp=Math.round(strength*partyFactor*(.5+.125*s.party.length)*(easy?.53:hard?1.20:1))
}
if(s.story&&s.w>=2&&s.story.difficulty!=='Easy')hp=Math.round(hp*(s.isBoss?(s.story.difficulty==='Hard'?1.68:1.55):1.17))
if(s.story&&s.w>=2&&s.story.difficulty==='Medium')hp=Math.ceil(hp*(s.isBoss?1.09:1.12))
if(s.story&&s.w===5&&s.story.difficulty==='Hard'&&s.people>1)hp=Math.round(hp*.92)
if(!s.story&&s.people<4&&s.party.some(x=>x.cpu))hp=Math.max(1,hp-(4-s.people)*(s.isBoss?3:1))
if(!s.story&&s.people>4)hp=Math.ceil(hp*(1+.085*(s.people-4)))
// Increase pressure with progress, independent of the stats a player chose.
let pressure=s.story?Math.floor((s.w-1)/2):s.mode==='Survival'?tier+(s.expedition?2:0):0
if(s.story)hp=Math.ceil(hp*(1+pressure*(s.story.difficulty==='Easy'?.10:.18)))
if(s.mode==='Survival'){
const gear=s.gearRules?s.party.reduce((sum,h)=>sum+weaponAttack(h)+(h.fruit>=0?1:0)+shieldBonus(h)*.5,0)/s.party.length:0
hp+=Math.floor(gear*(s.isBoss?2.5:.45))
let growth=Math.floor((s.total+1)/s.party.length)
hp+=s.isBoss?4*growth+5*pressure:Math.ceil(.7*growth+pressure)
}
const scale=s.mode==='Survival'&&s.isBoss?s.bossScale??1:1
hp*=scale
if(s.isBoss&&!s.legacy)hp=Math.ceil(hp*(s.story?1.05:1.12))
s.foe={scale,pressure,name:(s.isBoss?bosses[id]:monsters[id-13]),id,hp,max:hp,shield:0,mark:false,tier}
if(pack){
 const n=s.story?s.story.difficulty==='Hard'||s.w===4?3:2:s.w>=3?3:2
 const group=pack.slice(0,n).map((id,place)=>{
  const health=Math.max(place?2:3,Math.round(hp*(place?(n===3?.24:.42):.68)))
  return {...s.foe,id,name:monsters[id-13],hp:health,max:health,place}
 })
 s.foe=group.shift();s.flank=group
}
intent(s)}
function intent(s){for(const e of [s.foe,...(s.flank||[])])plan(s,e)}
function plan(s,e){let d=s.mode==='Learn'?[2,4,6][s.step%3]:1+Math.floor(rand(s,'hit'+s.w+'-'+s.step+(e.place?'-'+e.place:''))*6),k=Math.floor((d-1)/2)
let dmg=(s.isBoss?[3,5,7]:[2,3,5])[k]+Math.floor(e.tier/2)+Math.min(3,Math.floor((s.count-s.kills-1)/2))
dmg+=s.story?.difficulty==='Easy'?Math.floor(e.pressure/2):e.pressure
if(s.isBoss&&e.hp<=e.max/2)dmg++
if(s.people>=5)dmg+=s.people>=7&&!s.story?2:1
e.braced=s.mode!=='Learn'&&s.step%3===1
if(s.step>=12+s.count*4)dmg+=Math.floor((s.step-12-s.count*4)/3)+1
if(s.story)dmg=Math.max(1,dmg+({Easy:-1,Medium:s.w>=3?2:1,Hard:s.w>=3?3:2}[s.story.difficulty]))
// On the second beat each creature can channel its habitat. Old runs retain their plans.
const region=s.picks&&s.dungeon?dungeons.findIndex(d=>d[0]===s.dungeon.name):-1
const regional=region>=0&&(s.step+4-(e.place||0))%4===1
let move=regional?signatures[region]:moves[e.id][k]
if(regional){
 if(/Sweep|Breath|Wave|Burst|Pounce|Lance|Thunderstrike/.test(move))dmg=Math.max(1,dmg-1)
 if(move==='Rock Toss')dmg++
}
e.roll=d;e.power=dmg;e.move=move;e.armor=/Guard|Ward/.test(move)?2:0;e.splash=/Wave|Breath|Sweep|Burst|Quaking/.test(move);e.pierce=/Lance|Dive|Thunderstrike|Pounce/.test(move)
e.area=e.splash?1:0
if(s.isBoss&&!s.legacy&&s.step%3===1){
 e.splash=true;e.area=s.story?.difficulty==='Easy'?1:s.story&&(s.w===5||s.story.difficulty==='Hard')?3:2
 e.move+=' · Shockwave';e.power++
}
}
export function actor(s){return s.party[s.seat]}
export function target(s){return s.duel?s.party[1-s.seat]:s.foe}
export function canLink(s,h){return !s.duel&&s.party.some(x=>x.hp&&x.id===heroes[h.id][5])}
export function legal(s){return s.duel||s.people>1||s.party.some(x=>x.cpu)?[s.seat]:s.party.filter(h=>h.hp&&(!h.spent||s.reward)).map(h=>h.slot)}
function advance(s){
if(s.duel){s.seat=1-s.seat;return}
if(s.party.every(h=>h.hp===0||h.spent))s.party.forEach(h=>h.spent=false)
do{s.seat=(s.seat+1)%s.party.length}while(!s.party[s.seat].hp||s.party[s.seat].spent)
}
export function combo(s,h){
let prev=s.party[s.chain]
if(s.duel||!prev?.hp||prev===h||h.cd)return 0
return heroes[h.id][5]===prev.id?3:1
}
export const passives=['Mercy • Guard heals you','Fleet foot • Dodge gives shield','Tracker • Strike marked foes harder','Bulwark • Guard blocks more','Discipline • Skill gives you shield','Riposte • Successful Dodge hits harder','Grace • Skill heals you','Finisher • Strike harder at half enemy HP or less']
const extras=[
[['Dawn roar',6,0,0,2],['Shelter',0,3,5,0],['Beacon',4,3,0,0]],
[['Twin fang',8,0,0,0],['Night watch',4,0,3,0],['Trail medicine',2,5,0,0]],
[['Mountain oath',3,0,5,0],['Earthsplitter',8,0,0,0],['Mentor’s aid',2,4,0,2]],
[['Forge fire',7,0,0,1],['Iron refuge',0,2,6,0],['Tempered blow',5,0,0,3]],
[['Vanguard',8,0,0,0],['Rally',3,4,0,0],['Banner guard',2,0,4,2]],
[['Thorn wall',4,0,4,0],['Sun spear',6,0,0,2],['Spring water',0,6,2,0]],
[['Light bolt',7,0,0,1],['Sanctuary',0,5,3,0],['Silver ward',4,0,4,0]],
[['Arrow rain',8,0,0,0],['Wind veil',4,0,0,4],['Forest remedy',3,4,0,0]]]
export const skills=heroes.map((h,id)=>[[h[6],h[7]],...extras[id].map(([name,hit,hp,sh,block])=>[name,[hit&&'Hit '+hit,hp&&'Heal '+hp,sh&&'Shield '+sh,block&&'Block '+block].filter(Boolean).join(' · ')+'. '+heroes[h[5]][0]+' adds 2 '+(hp?'HP':sh?'shield':'damage')+'.'])])
export function power(id,link,marked,choice=0){
if(choice){
let [,hit,hp,shield,block]=extras[id][choice-1]
if(link){if(hp)hp+=2;else if(shield)shield+=2;else hit+=2}
return {hit,hp,shield,block,self:0,spend:false,pierce:false,mark:false}
}
let spend=(id===2||id===7)&&link&&marked
return {hit:[0,link?6:5,7,3,6,link?8:7,3,7][id]+(spend?3:0),
hp:[5,0,0,link?2:0,0,0,4,0][id],shield:id===3?4:id===0&&link?2:0,
self:id===4?(link?4:2):0,block:id===0?3:id===6?2:0,mark:id===1||id===6&&link,
pierce:id===5&&link,spend}
}
// Only scale positive effects. A self-heal counts the same HP pool once.
const vitality=h=>Math.max(0,Math.floor((h.max-10)/5))
export const healAmount=(from,to,base)=>base>0?base+vitality(to)+(from===to?0:vitality(from)):0
export function heroPower(s,h,target,marked,choice=h.active,preview){
 const p=power(h.id,canLink(s,h),marked,choice)
 if(s.gearRules){
  if(p.hit)p.hit+=attackBoost(h,preview>=8&&preview<17?preview:h.fruit)+(h.atk||0)+(s.story?.smith||s.expedition?.smith||0)+weaponAttack(h,preview)
  p.hp=healAmount(h,target,p.hp)
 }
 return p
}
export function requiredAction(c){return ({20:'Strike',22:'Dodge',23:'Guard'})[c]}
export const petSkills=[
['Moon bite',3,0,0,'mark'],['River rush',3,2,0],['Stone wall',1,0,5],['Tidal spring',2,4,0],['Frost armor',2,0,4],['Thunder dive',5,0,0,'pierce'],['Ice veil',3,0,4],['Ember fang',4,3,0],['Quake',5,0,0,'open'],['Inferno',6,0,0,'mark'],['Dawn song',2,5,3],['Dragon roar',7,0,0,'pierce'],['Eclipse',8,3,0,'pierce'],['Pack bite',2,0,0,'mark'],['Antler guard',1,0,3],['Sky dive',3,0,0,'pierce'],...wild.map(x=>x.slice(6))]
export const petName=id=>bosses[id]||monsters[id-13]
export function odds(id,hp=1,max=1){
if(id<13)return 5
let base=id<16?[3,4,4][id-13]:wild[id-16][2]
return Math.max(2,base-(hp*4<=max?2:hp*2<=max?1:0))
}
export const offering=c=>c>=17&&c<=19
export function petPower(id,level){
let [name,hit,hp,armor,effect]=petSkills[id]
return {name,hit:hit+level-1,hp:hp?hp+level-1:0,armor:armor?armor+level-1:0,effect}
}
function record(s,result){
result.seq=s.seq=(s.seq||0)+1
s.last=result
s.recent??=[];s.recent.push(result);if(s.recent.length>20)s.recent.shift()
}
function scoreBoss(s,h,n){
if(!s.isBoss||!n)return
let e=s.foe
e.damage??={}
e.damage[h.slot]=(e.damage[h.slot]||0)+n
if(e.leader==null||e.damage[h.slot]>e.damage[e.leader])e.leader=h.slot
}
function catchPet(s,h,id){
if(!h.pet)h.pet={id,level:1}
else s.release={seat:h.slot,id}
}
function finishKill(s,h){
if(!s.foe.hp&&!s.flank?.length&&!s.isBoss&&(s.story||s.mode==='Survival')){
s.growth={seat:h.slot,next:s.seat};s.seat=h.slot
return true
}
return resolveFoe(s,s.foe)
}
function finishCapture(s){
if(s.release){s.release.next=s.seat;s.seat=s.release.seat;return true}
return resolveFoe(s,s.foe)
}
function bossChoice(s,a){
let e=s.foe,h=s.party[s.seat]
if(a.seat!==s.seat||a.action!=='Tame'||![-1,1].includes(a.card)||a.give||a.united)return false
if(a.card!==-1){
let need=tameNeed(e.id,e.hp,e.max,a.taming),roll=1+Math.floor(rand(s,'bossTame'+s.total)*6),won=roll>=need
const spent=h.hand.filter(offering).length
h.hand=h.hand.filter(c=>!offering(c))
if(won)catchPet(s,h,e.id)
let outcome=won?'Caught! '+e.name:'Missed · boss escaped'
let msg=h.name+' → '+e.name+' · Tame '+need+'+ · rolled '+roll+' · '+outcome
note(s,msg)
record(s,{turn:s.turn,seat:h.slot,actor:h.id,name:h.name,roll,action:'Tame boss',outcome,lines:[msg],tame:{need,won,spent,foe:e.id},frames:[{source:{hero:true,id:h.id,name:h.name,hp:h.hp,max:h.max},dest:{id:e.id,name:e.name,hp:0,max:e.max},after:0,fx:won?'heal':'tame',label:'Tame · '+need+'+',amount:won?'Caught!':'Missed'}]})
}else note(s,h.name+' passed on taming '+e.name)
s.seat=s.bossOffer.next;s.bossOffer=null;e.offered=true
return finishCapture(s)
}
function supply(s,a){
let h=s.party[a.seat],x=s.party[a.ally],id=h?.hand[a.card],give=a.action==='Give'
if(!legal(s).includes(a.seat)||!h?.hp||!Number.isInteger(a.ally)||!x?.hp||!offering(id)||s.duel&&x!==h||give&&x===h)return false
if(!give&&(id===18&&x.hp>=x.max||id===19&&x.shield>=8))return false
let before=x.hp,armor=x.shield,temp=x.bonus
h.hand.splice(a.card,1)
if(give)x.hand.push(id)
else if(id===19)shield(x,3)
else {heal(x,s.gearRules?healAmount(h,x,id===17?2:4):id===17?2:4);if(id===17)x.bonus+=3+cookingBonus(a.cooking)}
let amount=give?'Received':id===19?'+'+(x.shield-armor)+' shields':'+'+(x.hp-before)+' HP'+(id===17?' · +'+(x.bonus-temp)+' hearts':'')
if(!give&&x!==h)h.help+=x.hp-before+x.shield-armor+x.bonus-temp
let msg=h.name+' → '+x.name+' · '+cards[id][0]+' · '+amount
note(s,msg)
let info=v=>({hero:true,name:v.name,id:v.id,hp:v.hp,max:v.max})
record(s,{turn:s.turn+1,seat:h.slot,actor:h.id,name:h.name,used:id,supply:true,action:give?'Give':'Use',outcome:msg,lines:[msg],frames:[{source:info(h),dest:{...info(x),hp:before},after:x.hp,fx:'heal',label:cards[id][0],amount}]})
return true
}
function companion(s,a){
if(!['Campaign','Survival'].includes(s.mode)||!legal(s).includes(a.seat))return false
let h=s.party[a.seat],e=s.foe,p=h.pet
if(!p||h.petTurn===s.turn||a.action==='PetSkill'&&h.petCooldown>0)return false
let special=a.action==='PetSkill',q=special?petPower(p.id,p.level):{name:'Bite',hit:1,hp:0,armor:0}
if(q.hit&&hasTrade(s,6))q.hit++
h.petTurn=s.turn;if(special)h.petCooldown=3
let before=e.hp,aid=h.hp+h.shield
heal(h,s.gearRules?healAmount(h,h,q.hp):q.hp);shield(h,q.armor);hurt(e,q.hit,q.effect==='pierce')
if(q.effect==='mark')e.mark=true
if(q.effect==='open')e.open=true
let msg=petName(p.id)+' • '+q.name+' → '+e.name+' −'+(before-e.hp)+' HP'
h.damage+=before-e.hp;scoreBoss(s,h,before-e.hp)
if(h.hp+h.shield>aid)msg+=' • +'+(h.hp+h.shield-aid)+' aid'
s.petResult={msg,owner:h.name};note(s,msg)
record(s,{turn:s.turn+1,seat:h.slot,actor:h.id,name:h.name,pet:p.id,special,action:q.name,outcome:msg,lines:[msg],frames:[{source:{id:p.id,name:petName(p.id),hp:1,max:1,pet:true},dest:{id:e.id,name:e.name,hp:before,max:e.max},after:e.hp,fx:'skill',label:q.name,amount:before===e.hp?'Blocked':'−'+(before-e.hp)+' HP'}]})
if(!e.hp)return finishKill(s,h)
return true
}
function supplyTurn(s){
if(s.mode==='Learn'||s.end||s.suppliedTurn===s.turn||s.quiz||s.trip||s.ballot||s.growth||s.release||s.reward||s.story?.vote||s.bossOffer)return
let h=actor(s),id=17+Math.floor(rand(s,'supply'+s.mode+s.turn)*3)
s.suppliedTurn=s.turn
s.supplyId=id
h.hand.push(id)
note(s,h.name+' drew '+cards[id][0])
}
export const learned=h=>[h.active??0,...(h.extraSkills||[])]
export const skillLimit=s=>s.story?1+Number(s.total>=3)+Number(s.total>=6):s.expedition?.skills||1
// Preview a fresh encounter on a private copy. Require a comfortable win
// with ordinary strikes alone, no draws, healing items or pet assistance.
export function canClimb(s){
 if(s.mode!=='Survival'||s.legacy||s.end||s.trip||s.quiz||s.growth||s.ballot||s.reward||s.release||s.bossOffer||s.isBoss||s.step||s.kills||s.jumpedAt===s.w||s.party.some(h=>h.hp<h.max*.7))return false
 const trial=structuredClone(s)
 // Online seats never see the deck. Simulated strikes cannot use cards.
 for(const h of trial.party)h.hand=[0,0,0,0]
 for(let turn=0;turn<2*s.party.length+2;turn++){
  if(!act(trial,{seat:trial.seat,ally:trial.seat,action:'Strike',card:-1})||trial.end)return false
  if(trial.party.some((h,i)=>h.hp<h.max*.65||h.hp<s.party[i].hp*.75))return false
  if(trial.growth)return true
 }
 return false
}
export function act(s,a){
if(!resolveAction(s,a))return false
if(!s.end&&!s.visits&&(s.duel&&s.turn===2))outing(s)
supplyTurn(s)
return true
}
function resolveAction(s,a){
if(s.end||!a||!Number.isInteger(a.seat)||!Number.isInteger(a.card))return false
if(s.trip)return gather(s,a)
if(s.quiz){
let q=s.questionsBySeat[a.seat]
if(!q||a.action!=='Bible')return false
let result=answer(q,s.party[a.seat],a.card,msg=>note(s,msg))
if(result==='done'){
if(q.chosen!=null)(s.quizResults??=[])[a.seat]={...q}
s.questionsBySeat[a.seat]=null
let pending=s.questionsBySeat.findIndex(Boolean)
if(pending<0){
s.seat=s.afterQuiz;s.questionsBySeat=null;s.quiz=null
return resolveFoe(s,s.foe)
}
s.seat=pending;s.quiz=s.questionsBySeat[pending]
}
return !!result
}
if(s.ballot)return ballot(s,a)
if(s.growth){
let {seat,next}=s.growth,h=s.party[seat]
if(a.action!=='Grow'||a.seat!==seat||![0,1,2].includes(a.card))return false
note(s,h.name+' gained '+stat(h,a.card)+' this run')
s.seat=next;s.growth=null
return resolveFoe(s,s.foe)
}
if(s.release){
let r=s.release,h=s.party[r.seat]
if(a.action!=='Release'||a.seat!==r.seat||![0,1].includes(a.card))return false
note(s,h.name+' released '+petName(a.card?h.pet.id:r.id))
if(a.card)h.pet={id:r.id,level:1}
s.seat=r.next;s.release=null
return resolveFoe(s,s.foe)
}
if(s.bossOffer)return bossChoice(s,a)
if(s.story?.vote)return vote(s,a)
if(s.reward){if(!['Reward',undefined].includes(a.action)||a.seat!==s.seat||a.card<0||a.card>=3)return false
let h=actor(s);h.hand.push(s.reward[a.card]);note(s,h.name+' kept '+cards[s.reward[a.card]][0]);s.seat++
if(s.seat===s.party.length){s.seat=0;s.reward=null;s.w++;wave(s)}else prizes(s);return true}
if(a.action==='Climb'){
 if(a.seat!==s.seat||a.card!==10||!canClimb(s))return false
 s.w+=10;s.jumpedAt=s.w;s.unranked=true;s.tripAt+=10
 s.chosenBoss=null;s.bossScale=1
 wave(s);note(s,'Challenge · floor '+s.w+' · skipped floors give no loot or score')
 return true
}
if(a.action==='LearnSkill'){
 const h=s.party[a.seat]
 if(!h?.hp||!legal(s).includes(a.seat)||a.card<0||a.card>3||learned(h).includes(a.card)||learned(h).length>=skillLimit(s))return false
 ;(h.extraSkills??=[]).push(a.card)
 note(s,h.name+' learned '+skills[h.id][a.card][0])
 return true
}
if(a.action==='Camp')return campAction(s,a,{mix:(k,n)=>shuffled(s,k,n),wear,fruit,note,record})
if(a.action==='Equip')return equip(s,a)
if(a.action==='Target'){
 if(!legal(s).includes(a.seat)||!s.flank?.length)return false
 const i=s.flank.findIndex(e=>e.id===a.card&&e.hp>0)
 if(i<0)return false
 const previous=s.foe;s.foe=s.flank[i];s.flank[i]=previous
 return true
}
if(['Use','Give'].includes(a.action))return supply(s,a)
if(['Pet','PetSkill'].includes(a.action))return companion(s,a)
let tame=a.action==='Tame',give=a.give===true
if(tame){
if(s.isBoss||!['Campaign','Survival'].includes(s.mode)||a.card!==1||give||a.united)return false
}
if(!legal(s).includes(a.seat)||!['Strike','Guard','Dodge','Skill','Tame'].includes(a.action))return false
let h=s.party[a.seat],b=heroes[h.id],ally=s.party[a.ally],skill=a.action==='Skill'
const cast=skill?(a.cast??h.active):h.active
if(skill&&(!learned(h).includes(cast)||(cast===h.active?h.cd:h.resting===cast)))return false
if(!Number.isInteger(a.ally)||!ally||!ally.hp||(s.duel&&ally!==h)||a.card< -1||!tame&&a.card>=h.hand.length)return false
let item=tame?undefined:h.hand[a.card]
if(give&&(ally===h||s.duel||!offering(item)))return false
if(!give&&(item===18&&ally.hp>=ally.max||item===19&&ally.shield>=8))return false
let required=requiredAction(item)
if(required&&required!==a.action)return false
s.petResult=null;s.seat=a.seat;let e=target(s),link=canLink(s,h),c=tame||give?-1:h.hand[a.card]??-1,log=[],united=!!(s.united&&a.united&&s.party.filter(x=>x.hp).length>1)
let dodge=a.action==='Dodge',roll=1+Math.floor(rand(s,(dodge?'dodge':'hero')+s.turn)*6)
let result={name:h.name,seat:h.slot,turn:s.turn+1,roll,active:cast,action:skill?skills[h.id][cast][0]:a.action,lines:[]}
let actorInfo=x=>({id:x.id,name:x.name,hp:x.hp,max:x.max,hero:x.slot!==undefined})
result.frames=[];result.skill=skill;result.actor=h.id
let add=msg=>result.lines.push(msg)
function damage(from,to,value,piercing,move){
 let source=actorInfo(from===h.name?h:e),dest=actorInfo(to)
 let before=to.hp,armor=to.shield,temp=to.bonus||0
 hurt(to,value,piercing)
 let lost=before-to.hp,blocked=armor-to.shield,used=temp-(to.bonus||0)
 result.frames.push({source,dest,after:to.hp,fx:from===h.name?(skill?'skill':a.action):'enemy',label:move,amount:lost?'−'+lost+' HP':blocked?'Shielded':used?'Protected':'Blocked'})
 add(from+' → '+to.name+' · '+move+' · '+lost+' HP lost'+(blocked?' · '+blocked+' absorbed by shields':'')+(used?' · '+used+' bonus hearts used':'')+(!to.hp?' · KO':''))
 return lost
}
let initial=s.party.map(x=>[x.hp,x.shield,x.bonus])
if(united){s.united=false;log.push('United Stand')}
if(give){
h.hand.splice(a.card,1);ally.hand.push(item)
result.card=cards[item][0];result.gift=item
add(h.name+' → '+ally.name+' · Gave '+result.card)
}
if(tame){
let need=tameNeed(e.id,e.hp,e.max,a.taming),won=roll>=need,p=h.pet
const spent=h.hand.filter(offering).length
h.hand=h.hand.filter(c=>!offering(c))
if(won)catchPet(s,h,e.id)
result.tame={need,won,spent,foe:e.id}
result.outcome=won?'Caught! '+e.name:'Missed · enemy strikes back'
result.frames.push({source:actorInfo(h),dest:actorInfo(e),after:e.hp,fx:won?'heal':'tame',label:'Tame · '+need+'+',amount:won?'Caught!':'Missed'})
add('Tame '+e.name+' · needed '+need+'+ · rolled '+roll+' · '+result.outcome)
if(won)e.hp=0
}
if(c>=0){h.hand.splice(a.card,1);log.push(cards[c][0])
if(c<8){if(s.gearRules)wear(h,c,autoSlot(h));else h.weapon=c}else if(c<17){if(s.gearRules)wear(h,c,3);else h.fruit=c}else if(c===17){heal(ally,s.gearRules?healAmount(h,ally,2):2);ally.bonus+=3+cookingBonus(a.cooking)}else if(c===18)heal(ally,s.gearRules?healAmount(h,ally,4):4);else if(c===19)shield(ally,3);else if(c===21)e.mark=true}
if(ally!==h&&c>=17&&c<=19){
let [hp,sh,temp]=initial[ally.slot]
h.help+=ally.hp-hp+ally.shield-sh+ally.bonus-temp
}
if(h.hand.filter(v=>!offering(v)).length<4){
h.hand.push(draw(s,h))
}
result.used=c
let hit=0,def=0,evade=false,pierce=false,f=h.fruit
if(a.action==='Strike'){hit=b[2]+attackBoost(h)+(h.atk||0)+(s.story?.smith||s.expedition?.smith||0)+(s.gearRules?weaponAttack(h):h.weapon===h.id?2:weaponBonus(h.id,h.weapon))+(c===20?3:0);if(f===9)heal(h,1);if(f===14)shield(h,1)}
if(a.action==='Guard'){def=b[3]+guardBoost(h)+(h.def||0)+shieldBonus(h)+(s.story?.frost||s.expedition?.frost?1:0)+(f===15?2:0);hit=1+(f===11?2:0)+(c===23?3:0);log.push('block '+def)}
if(dodge){evade=roll+(f===16?1:0)>=b[4]||c===22;log.push('rolled '+roll+(evade?' • evaded':' • missed'));hit=evade?3:1
result.outcome=(c===22?'Quickstep':roll+(f===16?' + 1':'')+' vs '+b[4]+'+')+(evade?' · Evaded':' · Missed')
}
let prior=ally.hp+ally.shield,wasMarked=e.mark
let boost=skill?combo(s,h):0
if(boost){
add(s.party[s.chain].name+' + '+h.name+(boost===3?' · Linked combo':' · Combo')+' +'+boost+(!power(h.id,link,e.mark,cast).hit?' shield':' damage'))
h.plans++;s.party[s.chain].plans++
}
s.chain=skill?h.slot:null
h.resting=skill?cast:null
if(skill){h.cd=Number(cast===h.active)
let p=heroPower(s,h,ally,e.mark,cast)
hit=p.hit+(p.hit?boost:0);def=p.block;pierce=p.pierce
heal(ally,p.hp);shield(ally,p.shield+(p.hit?0:boost));shield(h,p.self)
if(p.mark)e.mark=true
if(p.spend)e.mark=false
if(f===8)heal(h,1);if(f===12)heal(ally,1);if(f===13&&hit)hit++
log.push(result.action+(link?' • linked':''))}else h.cd=0
let extra=link?2:1
let trigger=[a.action==='Guard',dodge,a.action==='Strike'&&e.mark,a.action==='Guard',skill,dodge&&evade,skill,a.action==='Strike'&&e.hp*2<=e.max][h.id]
if(trigger){
if(h.id===0||h.id===6)heal(h,extra)
else if(h.id===1||h.id===4)shield(h,extra)
else if(h.id===3)def+=extra
else hit+=extra
add(h.name+' · '+passives[h.id]+' +'+extra)
}
if(skill&&ally!==h)h.help+=Math.max(0,ally.hp+ally.shield-prior)
if(!dodge&&!tame){
let before=h.shield
if(roll===6)shield(h,1)
result.outcome=roll===6?(before<8?'+1 shield':'Shields full'):''
}
for(let x of s.party){
let [hp,sh,temp]=initial[x.slot],effects=[]
if(x.hp>hp)effects.push('+'+(x.hp-hp)+' HP')
if(x.shield>sh)effects.push('+'+(x.shield-sh)+' shield')
if(x.bonus>temp)effects.push('+'+(x.bonus-temp)+' bonus hearts')
if(effects.length&&(x!==h||x.hp>hp||skill||[17,18,19].includes(c))){
result.frames.push({source:actorInfo(h),dest:{...actorInfo(x),hp},after:x.hp,fx:'heal',label:c>=17&&c<=19?cards[c][0]:result.action,amount:effects.join(' · ')})
}
if(effects.length)add(h.name+' → '+x.name+' · '+effects.join(' · '))
else if(skill&&x===ally&&power(h.id,link,wasMarked,cast).hp)add(x.name+' · Health full')
}
// A capped heal or shield still needs a visible cast on its intended recipient.
if(skill&&!hit&&!result.frames.some(f=>f.dest.hero&&f.dest.id===ally.id)){
 result.frames.push({source:actorInfo(h),dest:actorInfo(ally),after:ally.hp,fx:"heal",label:result.action,amount:result.action})
}
if(e.mark&&(!wasMarked||c===21))add(h.name+' marked '+e.name)
if(wasMarked&&!e.mark)add(h.name+' used the mark · +3 damage')
if(skill&&wasMarked&&!e.mark)h.plans+=2
if(h.meal&&--h.meal.turns<=0)delete h.meal
if(h.petCooldown>0)h.petCooldown--;s.turn++;s.step++;h.spent=true
if(united&&a.action==='Guard')hit+=2
let counter=!s.duel&&e.braced&&a.action==='Strike'&&!e.open&&!e.mark
if(counter){hit=Math.max(1,hit-3);add('Enemy guard · Strike reduced')}
if(!s.duel&&hit&&e.open){hit+=3;e.open=false;add('Opening · +3 damage')}
if(e.mark&&a.action==='Strike'){hit+=2;e.mark=false;h.plans++;add('Marked strike · +2 damage')}
if(s.duel){if(e.block&&hit&&hit<=e.block)e.plans++;h.block=evade?99:def;hit=Math.max(0,hit-e.block-(e.fruit===10?1:0));e.block=0}
if(a.action==='Strike'&&weaponAttack(h))add(weapons(h).filter(i=>i>=0).map(i=>cards[i][0]).join(' + ')+' · Strike +'+weaponAttack(h))
let loss=tame||skill&&!hit?0:damage(h.name,e,hit,pierce,result.action);h.damage+=loss;scoreBoss(s,h,loss);log.push(e.name+' −'+loss)
if(!s.duel&&e.hp>0){
let incoming=evade?0:Math.max(0,e.power+(counter?2:0)-def-(f===10?1:0)-(united?3:0))
if(evade||def>=e.power)h.plans++
if(s.mode!=='Learn'&&(evade||(a.action==='Guard'&&(incoming===0||e.braced)))){
e.open=true;add('Opening · next hit +3')
}
if(united&&!evade)h.help+=Math.min(3,Math.max(0,e.power-def-(f===10?1:0)))
if(counter)add(e.name+' countered · +2')
if(evade)result.frames.push({source:actorInfo(e),dest:actorInfo(h),after:h.hp,fx:'evade',label:e.move,amount:'Evaded!'})
if(evade)add(h.name+' dodged '+e.name+' · 0 damage')
else if(incoming<e.power)add(h.name+' blocked '+(e.power-incoming)+' of '+e.power)
let harm=evade?0:damage(e.name,h,incoming,e.pierce,e.move);log.push(e.move+' → '+h.name+' −'+harm)
if(e.armor)shield(e,e.armor)
if(e.splash&&!evade){const spread=Math.max(0,(e.area||1)-(s.isBoss&&!s.legacy?((a.action==='Guard'?1:0)+(united?3:0)):0))
if(spread)for(let x of s.party)if(x!==h&&x.hp)damage(e.name,x,spread,false,"Splash")
log.push(spread?'others −'+spread:'Party protected')}
}
result.boost=boost;result.united=united;result.enemyRoll=e.roll;result.out=evade
if(c>=0)result.card=cards[c][0]
record(s,result);h.last=result
note(s,h.name+' · '+result.action+' · rolled '+roll+' · '+result.outcome+(result.card?' · '+result.card:'')+' / '+result.lines.join(' / '))
if(s.duel){if(s.turn>=20&&s.turn%2===0){s.party.forEach(x=>{let loss=Math.min(2,x.hp);x.hp-=loss;add('Sudden death → '+x.name+' · '+loss+' HP lost')});note(s,'Sudden death • both lose 2 HP')}
let live=s.party.filter(x=>x.hp);if(live.length<2)s.end=live.length?live[0].name+' wins':'Draw';else advance(s);return true}
if(!s.party.some(x=>x.hp)){s.end='Party defeated';return true}
advance(s)
return tame?finishCapture(s):finishKill(s,h)}
function resolveFoe(s,e){
if(!e.hp&&s.flank?.length){
 note(s,e.name+' cleared · '+s.flank.length+' remaining')
 s.foe=s.flank.shift();intent(s);return true
}
if(!e.hp){
if(!s.story&&s.isBoss&&!e.offered&&e.leader!=null){
s.bossOffer={next:s.seat,damage:e.damage[e.leader]};s.seat=e.leader
return true
}
if(!e.asked&&['Campaign','Survival','Challenge'].includes(s.mode)){
e.asked=true
let n=s.questions||0
s.questions=n+1;s.afterQuiz=s.seat
s.quizResults=[];s.questionsBySeat=Array.from({length:s.people},(_,i)=>victoryQuestion(n,i,(key,size)=>shuffled(s,(s.quizKey||'')+key,size),s.people))
s.seat=0;s.quiz=s.questionsBySeat[0]
return true
}
if(s.isBoss)bossReward(s,e)
s.kills++;s.total++;findGear(s)

if(s.kills<s.count){
 if(s.story){
  s.step=0
  for(const hero of s.party)if(hero.hp)heal(hero,s.story.difficulty==='Easy'?4:2)
 }
 spawn(s)
}
else {s.cleared=s.w;s.kills=0;note(s,(s.story?'Stage ':'Wave ')+s.w+' cleared')
if(s.story){camp(s);return true}
if(s.mode!=='Survival'){s.end='Victory';return true}
if(s.isBoss){s.seat=0;prizes(s)}
else if(s.w%5===4)council(s)
else{s.w++;wave(s)}}}else intent(s)
return true}
function prizes(s){s.reward=shuffled(s,'prize'+s.w+'-'+s.seat,24).filter(c=>!offering(c)).slice(0,3)}

export function awards(g){
return [['MVP','impact',h=>h.damage+2*h.help+3*h.plans],['Strongest','damage',h=>h.damage],['Most Strategic','tactics',h=>h.plans],['Best Support','aid',h=>h.help]].map(([name,unit,score])=>{
let best=Math.max(...g.party.map(score))
return {name,unit,best,winners:best?g.party.filter(h=>score(h)===best):[]}
})}
export const sceneMs=11500
export function petLessons(mode){return ['Survival','Campaign','Learn'].includes(mode)?[
['Tame a pet',13,14,'Tame instead of attacking. Roll even with an empty bag. Any meals and items are spent. Half HP lowers the target by 1, quarter HP by 2. Miss and the enemy hits back.'],
['Keep one pet',15,13,'Top boss damage earns one roll after victory. Bosses start at 5+. Taming lowers this to 4+ at level 1 and 3+ at level 4. Catch a second pet and release one. Pets act before you, then rest two owner turns after a special.']]:[]}
export function lessons(mode){
if(mode==='Auto Chess')return [
['Build a team',0,4,'Recruit with gold. Collect three copies for two stars, then nine for three stars. Everyone draws from a shared pool. Selling returns your copies. Your chosen hero leads and keeps your selected skill.'],
['Form up',2,1,'Tap a hero, then a space to move or swap. Front units gain shields. Choose Bulwark for +3 front shields, Focus for +1 middle energy, or Volley for +1 back attack. Raise your level to deploy up to ten. Reserves wait on the bench.'],
['Find partners',4,5,'A living partner adds one to strikes and boosts skills. Units attack, block or dodge automatically and use skills at four energy. The dominant affinity sets the terrain bonus for both sides. Match classes at 2, 4, 6 and 9. Equip class stones to fill gaps.'],
['First Light forge',3,2,'Merge two components in your bag or equip both on one ally. Fossils make class stones. Each ally holds three items. Remove a stone to change its class for two gold.'],
['Life skills',4,7,'Earn one gold per completed activity. Only online matches with multiple active players have a deployment timer. Wisdom is a fruit puzzle.'],
['Guild treasury',3,6,'Each round pays five gold plus one per ten saved, up to five extra. Rival win and loss streaks pay more. Equip gear from your pack.'],
['Twelve rounds',8,12,'Solo has no timer. Online with other players, deploy in 60 seconds or lock early. Battles play automatically. Every third round is a boss. A win earns three points and a draw one. Most points wins.']]
const rules=[
['Your company',0,3,'Choose one hero. Computer allies fill parties to four. Up to eight people can team up. Choose one of four skills for the run. Your living partner boosts both your skill and passive.'],
['Take turns',1,2,'Each living hero acts once per round. Computer allies take their own turns. Follow seat order. Knocked-out heroes wait.'],
['Your die',2,6,'Every action rolls a gold die. On Strike, Guard or Skill, a six grants one shield. Dodge uses the roll to evade instead. Read the arrows from attacker to target.'],
['Your hand',4,5,'Start with two regular cards. At the start of your turn, get one random meal or item. Use or give as many as you like. After acting, draw a regular card if you have fewer than four.'],
['Equip your hero',1,0,'Equip gear before acting. Matching weapons add 3 to Strike, others add 1. Waiz and Levi wield two weapons. Sarko and Levi can also equip a shield for Guard.'],
['Time your cards',6,7,'Items and skill cards work once. Pair a skill card with its listed action. Meals give temporary hearts for this wave. Shields absorb damage first, up to eight.'],
['Read the enemy',14,4,'The game rolls a six-sided die for the enemy. Check the incoming move and damage before acting. Expand the die table for all three outcomes.'],
['Strike or Guard',2,14,'Strike deals your attack plus bonuses. Guard blocks your defense and counters for 1. Defeat the enemy to cancel its attack. Otherwise it hits the acting hero.'],
['Dodge',1,5,'Roll at least your Dodge number to avoid the hit and deal 3. A miss deals 1 and takes the hit. Waiz succeeds on 3 or more.'],
['Use a skill',1,2,'Skills rest for your next turn. Pick a living target for support. Waiz can mark a foe and linked Diago can spend that mark to hit for 10.'],
['Stand together',0,3,'With two living teammates in co-op, United Stand blocks 3 extra damage and adds 2 to a Guard counter. Share one use per wave.'],
['Enemy tricks',3,6,'Check warnings for shield piercing, splash damage to others or armor. Bosses hit harder at half health. Dragging out a battle raises incoming damage.'],
['Hearts and honors',0,6,'Gold hearts count as five. At zero health a hero falls. A party wipe ends the run. Damage, tactical plays and ally aid earn awards and contribute to MVP.']]
if(mode!=='Duel'&&mode!=='Learn')rules.push(['Break their guard',3,2,'Guard against a braced enemy or block a whole attack. Your next hit gets three extra damage. A successful Dodge also creates an opening.'])
if(['Campaign','Survival','Challenge'].includes(mode))rules.push(['Bible bonus',0,1,'Easy and Medium draw from 120 questions. Hard draws from 80 separate questions with four closely related choices. Choose an extra stat for a correct answer. Skip without penalty.'])
rules.push(['Life skills',4,7,'Pick a skill and difficulty for each of three attempts. Each win gives one shield to every standing hero, or just you in Duel. Wisdom needs three fruits in a line. Skip keeps earned shields.'])
const extra={
Campaign:[['The Dragon King',16,11,'Follow the book’s 17 chapters through ten encounters. Malachar and Rex cannot be tamed in the campaign. Kill a monster to improve Strike, Guard or maximum health for this run. Only boss victories revive fallen heroes. Gear and cards carry forward.'],['Choose together',3,2,'At two crossroads, vote in turn. Majority wins, with the first voter breaking ties. The road changes your enemy and grants a lasting team bonus. Finish in one sitting.']],
Survival:[['Survive the waves',13,15,'Four regular waves, then a boss on every fifth wave. Vote for 1×, 2× or 3× boss health and team rewards. Health carries over. Every two waiting monsters add 1 damage, up to 3.'],['Climb the ladder',12,4,'Boss wins revive and restore half health. Pick a card each. Only a boss win revives fallen heroes. Rank by waves cleared, then extra kills, against the same player count.']],
Challenge:[['Defeat the guardian',10,12,'Take down your chosen boss before the whole party falls. One guardian, one battle.']],
Learn:[['Your first fight',1,2,'Follow the hints. Start with Waiz, equip Twin blades and use Radiant Mark. Defeat the wolf together.']],
Duel:[['Face your rival',2,4,'One hero each. Player two starts with two shields. Guard or Dodge defends against the next move. Last survivor wins. From turn 20 both lose 2 health every two turns.']]}
rules.push(['Healing items',0,3,'Balm restores 4 HP. Stew gives 2 HP and 3 temporary hearts. Pick a portrait.'],['Battle controls',1,2,'Pick one of four skills per hero. Choose Strike, Guard, Dodge or your skill each turn. Use item applies it now. Give item puts it in a teammate’s hand.'])
if(mode!=='Duel')rules.push(['Linked skills',1,2,'Use skills back to back. Partners gain +3 damage or shield instead of +1.'])
return [...rules.filter((_,i)=>mode!=='Duel'||![0,5,9,10].includes(i)),...extra[mode]]
}
export function computerMove(s){
let seat=s.seat,h=s.party[seat]
if(s.end||!h?.cpu)return null
let move=(action,card=-1,ally=seat)=>({seat,action,card,ally})
if(s.trip)return move('Gather',fruitBot(s.trip))
if(s.quiz)return move('Bible',-1)
if(s.story?.vote)return move('Route',0)
if(s.ballot)return move('Vote',0)
if(!s.growth&&!s.release&&!s.bossOffer&&!s.reward&&!s.story?.vote&&h.hp&&learned(h).length<skillLimit(s))return move('LearnSkill',[0,1,2,3].find(i=>!learned(h).includes(i)))
if(s.growth)return move('Grow',h.max<15?2:(h.atk||0)<2?0:1)
if(s.release)return move('Release',1)
if(s.bossOffer)return move('Tame',1)
if(s.reward)return move('Reward',Math.max(0,s.reward.indexOf(h.id)))
if(h.pet&&h.petTurn!==s.turn)return move(h.petCooldown?'Pet':'PetSkill')
let e=s.foe,p=power(h.id,canLink(s,h),e.mark,h.active)
let friend=s.party.filter(x=>x.hp).sort((a,b)=>a.hp/a.max-b.hp/b.max)[0]
let wounded=friend.max-friend.hp>=3
let heal=wounded?h.hand.indexOf(18):-1
if(!h.cd&&p.hp&&wounded)return move('Skill',-1,friend.slot)
if(e.power>=h.hp+h.shield&&h.hand.includes(22))return move('Dodge',h.hand.indexOf(22))
if(h.cd&&h.extraSkills?.length){
 const cast=h.extraSkills.find(id=>power(h.id,canLink(s,h),e.mark,id).hit)
 if(cast!=null)return {...move('Skill'),cast}
}
let action=!h.cd&&p.hit?'Skill':e.braced&&!e.open||e.power>=h.hp?'Guard':'Strike'
if(heal>=0)return move(action,heal,friend.slot)
if(action==='Strike')return move(action,h.hand.indexOf(h.id))
return move(action,action==='Guard'?h.hand.indexOf(23):-1)
}

export function restoreBible(s,seat,tiered=false){(tiered?restoreTieredQuiz:restoreLegacyQuiz)(s,seat,(key,size)=>shuffled(s,key,size))}

