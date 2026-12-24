export const heroes=[
['Sarko',15,3,3,5,3,'Miraculous Heal','Heal 5 and block 3. Isaac adds 2 shields.','Sword & shield'],
['Waiz',12,3,2,3,2,'Radiant Mark','Hit 5 and mark. Hit 6 with Diago.','Twin blades'],
['Diago',18,4,3,5,1,'Resolute Strike','Hit 7. With Waiz, spend a mark for +3.','Greatsword'],
['Isaac',20,3,4,6,0,'Stand Firm','Hit 3 and give 4 shields. Sarko adds 2 HP.','Warhammer'],
['Levi',14,4,2,4,5,'Hold Formation','Hit 6 and gain 2 shields. Gain 4 with Amaya.','Longsword'],
['Amaya',13,4,2,4,4,'Precision','Hit 7. With Levi, hit 8 through shields.','Spear'],
['Naomi',12,3,2,4,7,'Guiding Light','Hit 3, heal 4 and block 2. Hailey adds a mark.','Crossbow'],
['Hailey',11,4,1,3,6,'Starfall','Hit 4. With Naomi, spend a mark for +2.','Bow']]
export const bosses=['Corrupted Wolf','Floodfang','Stoneheart Warden','Tidebound Oracle','Frostveil Warden','Stormwing Herald','Icewing','Cinder Crown','Thunderstone Colossus','Ashhorn Inferno','Dawn Guardian','Rex Draconum','Malachar']
export const monsters=['Shadow Wolf','Ashhorn Stag','Dreadwing Vulture']
export const fruit=['Love','Joy','Peace','Patience','Kindness','Goodness','Faithfulness','Gentleness','Self-Control']
export const cards=[...heroes.map((h,i)=>[h[8],'Weapon','Strike +1. '+h[0]+' gains +2 instead.']),...fruit.map((f,i)=>[f,'Fruit of the Spirit',['Heal 1 after a skill','Heal 1 after a strike','Block 1 incoming damage','Counter +2 on guard','Skill heals ally 1 extra','Skills deal +1 if attacking','Gain 1 shield on strike','Guard blocks 2 more','Dodge roll +1'][i]]),['Restoration stew','Meal','Ally or self • +2 HP and 3 temporary hearts.'],['Healing balm','Item','Ally or self • +4 HP.'],['Golden buckler','Item','Ally or self • +3 shields.'],['Power swing','Skill','Strike deals +3 this turn.'],['Guiding star','Skill','Mark the enemy before acting.'],['Quickstep','Skill','Dodge succeeds this turn.'],['Parry','Skill','Guard counters for +3 this turn.']]
export const moves=[['Bite','Shadow Pounce','Ravenous Lunge'],['Tusk Jab','Undertow','Boar Charge'],['Horn Jab','Stone Guard','Quaking Fist'],['Tidal Strike','Reef Guard','Crashing Wave'],['Ice Lance','Frost Guard','Whiteout Charge'],['Wing Rake','Thunderstrike','Tempest Burst'],['Beak Strike','Ice Lance','Whiteout Charge'],['Hooking Claw','Ember Guard','Molten Slam'],['Stone Fist','Stone Guard','Thunderstrike'],['Antler Jab','Antler Sweep','Cinder Breath'],['Branch Strike','Radiant Ward','Dawn Lance'],['Dragon Bite','Tail Sweep','Dragon Breath'],['Raking Swipe','Shadow Ward','Corruption Wave'],['Snap','Rake','Lunge'],['Jab','Antler Sweep','Charge'],['Peck','Wing Rake','Dive']]
export function rand(s,k){let x=2166136261;for(let c of s.seed+':'+k)x=Math.imul(x^c.charCodeAt(0),16777619);x=Math.imul(x^(x>>>16),0x7feb352d);x=Math.imul(x^(x>>>15),0x846ca68b);return ((x^(x>>>16))>>>0)/4294967296}
function shuffled(s,k,n){let a=Array.from({length:n},(_,i)=>i);for(let i=n-1;i;i--){let j=Math.floor(rand(s,k+'.'+i)*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
export function boss(s,w){let n=w/4-1;return n===4?12:n<4?3*n+Math.floor(rand(s,'boss'+n)*3):shuffled(s,'cycle'+Math.floor((n-5)/13),13)[(n-5)%13]}
function draw(s,h){if(!h.deck.length)h.deck=shuffled(s,'draw'+h.slot+'-'+h.pack++,24);return h.deck.pop()}
function note(s,msg){s.log.unshift(msg);s.log.length=Math.min(s.log.length,12)}
function heal(h,n){if(h.hp)h.hp=Math.min(h.max,h.hp+n)}
function shield(h,n){h.shield=Math.min(8,h.shield+n)}
function hurt(h,n,pierce=false){let absorb=pierce?0:Math.min(h.shield,n);h.shield-=absorb;n-=absorb;let t=Math.min(h.bonus||0,n);if(t)h.bonus-=t;n-=t;h.hp=Math.max(0,h.hp-n);return n}
const paths=[
[['River of Glass',3,'Free the ferryman from the Tidebound Oracle.','Every hero gains 2 shields each chapter.'],['Stoneheart Pass',2,'Rescue the smith trapped beneath the mountain.','Every hero gains +1 Strike damage.']],
[['Frostveil',4,'Carry the lantern through the frozen grove.','Every hero gains +1 Guard defense.'],['Cinder Peak',7,'Save the healer from the burning watchtower.','Restore 2 extra hearts after battles, including this one.']]]
function chapter(s){
let c=s.story,i=s.w-1
let [name,id,text]=i===0?['First Light',13,'The beacon has gone dark. Drive the wolf from the bridge and follow the last spark.']:
i===2?['The broken canyon',14,'Guard the caravan against the stag and the vulture. Keep the spark alive.']:
i===4?['Heaven City',12,'Malachar stands between you and the beacon. Bring the light home.']:paths[(i-1)/2][c.route.at(-1)]
c.name=name;c.text=text;c.foes=i===2?[14,15]:[id]
s.isBoss=id<13;s.count=c.foes.length;s.seat=i%s.people
for(let h of s.party){h.bonus=0;h.spent=false;h.cd=0;if(c.river)shield(h,2)}
note(s,'Chapter '+s.w+' • '+name);spawn(s)
}
function camp(s){
let c=s.story
if(s.w===5){s.end='First Light restored';return}
for(let h of s.party)h.hp=Math.min(h.max,h.hp+Math.ceil(h.max/2)+(c.heal?2:0))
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
export function start(ids,mode,people,seed,pick=0,difficulty="Medium"){
let s={mode,people,seed,pick,w:1,step:0,turn:0,seat:0,kills:0,total:0,cleared:0,duel:mode==='Duel',log:[],party:ids.map((id,slot)=>({id,slot,name:heroes[id][0],max:heroes[id][1],hp:heroes[id][1],shield:0,bonus:0,weapon:-1,fruit:-1,deck:[],pack:0,hand:[],damage:0,help:0,plans:0,mark:false,cd:0,block:0}))}
for(let h of s.party){h.hand=[draw(s,h),draw(s,h),draw(s,h)];if(mode==='Learn')h.hand=[h.id,10,18]
else if(!h.hand.includes(18)){h.deck[h.deck.indexOf(18)]=h.hand[2];h.hand[2]=18}}
if(mode==='Campaign')s.story={difficulty,route:[],boons:[]}
if(s.duel){s.party[1].shield=2;note(s,'Player 2 starts with 2 shields.')}else wave(s)
return s}
function wave(s){s.chain=null;s.kills=0;s.step=0;s.united=s.people>1;if(s.story)return chapter(s);s.isBoss=s.mode==='Challenge'||s.w%4===0;s.count=s.isBoss?1:s.w-Math.floor(s.w/4);for(let h of s.party)h.bonus=0;spawn(s)}
function spawn(s){let id=s.story?s.story.foes[s.kills]:s.mode==='Learn'?13:s.mode==='Challenge'?s.pick:s.isBoss?boss(s,s.w):13+Math.floor(rand(s,'mob'+s.w+'-'+s.kills)*3)
let tier=s.mode==='Challenge'?[0,1,2,3,4].indexOf(Math.floor(id/3)):Math.floor((s.w-1)/4)
let hp=s.isBoss?Math.round((30+7*tier)*(.5+.125*s.party.length)):s.mode==='Learn'?22:Math.ceil((7+(id===14?2:0)+tier)*(.6+.1*s.party.length))
if(s.story)hp=Math.round([10,21,10,26,34][s.w-1]*(.5+.125*s.people)*({Easy:.8,Medium:1,Hard:1.25}[s.story.difficulty]))
s.foe={name:(s.isBoss?bosses[id]:monsters[id-13]),id,hp,max:hp,shield:0,mark:false,tier}
intent(s)}
function intent(s){let e=s.foe,d=s.mode==='Learn'?[2,4,6][s.step%3]:1+Math.floor(rand(s,'hit'+s.w+'-'+s.step)*6),k=Math.floor((d-1)/2)
let dmg=(s.isBoss?[3,5,7]:[2,3,5])[k]+Math.floor(e.tier/2)+Math.min(3,Math.floor((s.count-s.kills-1)/2))
if(s.isBoss&&e.hp<=e.max/2)dmg++
e.braced=s.mode!=='Learn'&&s.step%3===1
if(s.step>=12+s.count*4)dmg+=Math.floor((s.step-12-s.count*4)/3)+1
if(s.story)dmg=Math.max(1,dmg+({Easy:-1,Medium:0,Hard:1}[s.story.difficulty]))
let move=moves[e.id][k];e.roll=d;e.power=dmg;e.move=move;e.armor=/Guard|Ward/.test(move)?2:0;e.splash=/Wave|Breath|Sweep|Burst|Quaking/.test(move);e.pierce=/Lance|Dive|Thunderstrike|Pounce/.test(move)}
export function actor(s){return s.party[s.seat]}
export function target(s){return s.duel?s.party[1-s.seat]:s.foe}
export function canLink(s,h){return !s.duel&&s.party.some(x=>x.hp&&x.id===heroes[h.id][5])}
export function legal(s){return s.duel||s.people>1?[s.seat]:s.party.filter(h=>h.hp&&(!h.spent||s.reward)).map(h=>h.slot)}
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
export function power(id,link,marked){
let spend=(id===2||id===7)&&link&&marked
return {hit:[0,link?6:5,7,3,6,link?8:7,3,7][id]+(spend?3:0),
hp:[5,0,0,link?2:0,0,0,4,0][id],shield:id===3?4:id===0&&link?2:0,
self:id===4?(link?4:2):0,block:id===0?3:id===6?2:0,mark:id===1||id===6&&link,
pierce:id===5&&link,spend}
}
export function requiredAction(c){return ({20:'Strike',22:'Dodge',23:'Guard'})[c]}
export const petSkills=[
['Moon bite',3,0,0,'mark'],['River rush',3,2,0],['Stone wall',1,0,5],['Tidal spring',2,4,0],['Frost armor',2,0,4],['Thunder dive',5,0,0,'pierce'],['Ice veil',3,0,4],['Ember fang',4,3,0],['Quake',5,0,0,'open'],['Inferno',6,0,0,'mark'],['Dawn song',2,5,3],['Dragon roar',7,0,0,'pierce'],['Eclipse',8,3,0,'pierce'],['Pack bite',2,0,0,'mark'],['Antler guard',1,0,3],['Sky dive',3,0,0,'pierce']]
export const petName=id=>bosses[id]||monsters[id-13]
export const odds=id=>id>=13?id-11:id<3?4:id<8?5:6
export const offering=c=>c>=17&&c<=19
export function petPower(id,level){
let [name,hit,hp,armor,effect]=petSkills[id]
return {name,hit:hit+level-1,hp:hp?hp+level-1:0,armor:armor?armor+level-1:0,effect}
}
function companion(s,a){
if(!['Campaign','Survival'].includes(s.mode)||!legal(s).includes(a.seat))return false
let h=s.party[a.seat],e=s.foe,p=h.pet
if(a.action==='Tame'){
let id=h.offer
if(!Number.isInteger(id)||!h.hand.some(offering)||![0,1].includes(a.card))return false
let roll=1+Math.floor(rand(s,'pet-'+s.total+'-'+h.slot)*6),won=roll>=odds(id)
h.hand=h.hand.filter(c=>!offering(c));delete h.offer
if(won)h.pet={id:p&&a.card===0?p.id:id,level:(p?.level||0)+1}
let msg=won?petName(h.pet.id)+' • Level '+h.pet.level:'Escaped • '+petName(id)
s.petResult={roll,msg,owner:h.name};note(s,h.name+' rolled '+roll+' • '+msg);return true
}
if(!p||h.petTurn===s.turn||a.action==='PetSkill'&&h.petWave===s.w)return false
let special=a.action==='PetSkill',q=special?petPower(p.id,p.level):{name:'Bite',hit:1,hp:0,armor:0}
h.petTurn=s.turn;if(special)h.petWave=s.w
let before=e.hp,aid=h.hp+h.shield
heal(h,q.hp);shield(h,q.armor);hurt(e,q.hit,q.effect==='pierce')
if(q.effect==='mark')e.mark=true
if(q.effect==='open')e.open=true
let msg=petName(p.id)+' • '+q.name+' → '+e.name+' −'+(before-e.hp)+' HP'
h.damage+=before-e.hp
if(h.hp+h.shield>aid)msg+=' • +'+(h.hp+h.shield-aid)+' aid'
s.petResult={msg,owner:h.name};note(s,msg)
if(!e.hp)return resolveFoe(s,e)
return true
}
export function act(s,a){
if(s.end||!a||!Number.isInteger(a.seat)||!Number.isInteger(a.card))return false
if(s.story?.vote)return vote(s,a)
if(s.reward){if(a.seat!==s.seat||a.card<0||a.card>=3)return false
let h=actor(s);h.hand.push(s.reward[a.card]);note(s,h.name+' kept '+cards[s.reward[a.card]][0]);s.seat++
if(s.seat===s.party.length){s.seat=0;s.reward=null;s.w++;wave(s)}else prizes(s);return true}
if(['Pet','PetSkill','Tame'].includes(a.action))return companion(s,a)
if(!legal(s).includes(a.seat)||!['Strike','Guard','Dodge','Skill'].includes(a.action))return false
let h=s.party[a.seat],b=heroes[h.id],ally=s.party[a.ally],skill=a.action==='Skill'
if(!Number.isInteger(a.ally)||!ally||!ally.hp||(s.duel&&ally!==h)||skill&&h.cd||a.card< -1||a.card>=h.hand.length)return false
let item=h.hand[a.card]
if(item===18&&ally.hp>=ally.max||item===19&&ally.shield>=8)return false
let required=requiredAction(item)
if(required&&required!==a.action)return false
s.petResult=null;s.seat=a.seat;let e=target(s),link=canLink(s,h),c=h.hand[a.card]??-1,log=[],united=!!(s.united&&a.united&&s.party.filter(x=>x.hp).length>1)
let dodge=a.action==='Dodge',roll=1+Math.floor(rand(s,(dodge?'dodge':'hero')+s.turn)*6)
let result={name:h.name,seat:h.slot,turn:s.turn+1,roll,action:skill?b[6]:a.action,lines:[]}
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
if(c>=0){h.hand.splice(a.card,1);log.push(cards[c][0])
if(c<8)h.weapon=c;else if(c<17)h.fruit=c;else if(c===17){heal(ally,2);ally.bonus+=3}else if(c===18)heal(ally,4);else if(c===19)shield(ally,3);else if(c===21)e.mark=true}
if(ally!==h&&c>=17&&c<=19){
let [hp,sh,temp]=initial[ally.slot]
h.help+=ally.hp-hp+ally.shield-sh+ally.bonus-temp
}
if(h.hand.length<4)h.hand.push(draw(s,h))
let hit=0,def=0,evade=false,pierce=false,f=h.fruit
if(a.action==='Strike'){hit=b[2]+(s.story?.smith||0)+(h.weapon===h.id?2:h.weapon>=0?1:0)+(c===20?3:0);if(f===9)heal(h,1);if(f===14)shield(h,1)}
if(a.action==='Guard'){def=b[3]+(s.story?.frost?1:0)+(f===15?2:0);hit=1+(f===11?2:0)+(c===23?3:0);log.push('block '+def)}
if(dodge){evade=roll+(f===16?1:0)>=b[4]||c===22;log.push('rolled '+roll+(evade?' • evaded':' • missed'));hit=evade?3:1
result.outcome=(c===22?'Quickstep':roll+(f===16?' + 1':'')+' vs '+b[4]+'+')+(evade?' · Evaded':' · Missed')
}
let prior=ally.hp+ally.shield,wasMarked=e.mark
let boost=skill?combo(s,h):0
if(boost){
add(s.party[s.chain].name+' + '+h.name+(boost===3?' · Linked combo':' · Combo')+' +'+boost+(h.id===0?' shield':' damage'))
h.plans++;s.party[s.chain].plans++
}
s.chain=skill?h.slot:null
if(skill){h.cd=1
let p=power(h.id,link,e.mark)
hit=p.hit+(p.hit?boost:0);def=p.block;pierce=p.pierce
heal(ally,p.hp);shield(ally,p.shield+(p.hit?0:boost));shield(h,p.self)
if(p.mark)e.mark=true
if(p.spend)e.mark=false
if(f===8)heal(h,1);if(f===12)heal(ally,1);if(f===13&&hit)hit++
log.push(b[6]+(link?' • linked':''))}else h.cd=0
if(skill&&ally!==h)h.help+=Math.max(0,ally.hp+ally.shield-prior)
if(!dodge){
let before=h.shield
if(roll===6)shield(h,1)
result.outcome=roll===6?(before<8?'+1 shield':'Shields full'):''
}
for(let x of s.party){
let [hp,sh,temp]=initial[x.slot],effects=[]
if(x.hp>hp)effects.push('+'+(x.hp-hp)+' HP')
if(x.shield>sh)effects.push('+'+(x.shield-sh)+' shield')
if(x.bonus>temp)effects.push('+'+(x.bonus-temp)+' bonus hearts')
if(effects.length&&(x!==h||x.hp>hp||skill&&[0,3].includes(h.id)||[17,18,19].includes(c))){
result.frames.push({source:actorInfo(h),dest:{...actorInfo(x),hp},after:x.hp,fx:'heal',label:c>=17&&c<=19?cards[c][0]:result.action,amount:effects.join(' · ')})
}
if(effects.length)add(h.name+' → '+x.name+' · '+effects.join(' · '))
else if(skill&&x===ally&&[0,3,6].includes(h.id))add(x.name+(h.id===3?' · Shields full':' · Health full'))
}
if(e.mark&&(!wasMarked||c===21))add(h.name+' marked '+e.name)
if(wasMarked&&!e.mark)add(h.name+' used the mark · +3 damage')
if(skill&&wasMarked&&!e.mark)h.plans+=2
s.turn++;s.step++;h.spent=true
if(united&&a.action==='Guard')hit+=2
let counter=!s.duel&&e.braced&&a.action==='Strike'&&!e.open&&!e.mark
if(counter){hit=Math.max(1,hit-3);add('Enemy guard · Strike reduced')}
if(!s.duel&&hit&&e.open){hit+=3;e.open=false;add('Opening · +3 damage')}
if(e.mark&&a.action==='Strike'){hit+=2;e.mark=false;h.plans++;add('Marked strike · +2 damage')}
if(s.duel){if(e.block&&hit&&hit<=e.block)e.plans++;h.block=evade?99:def;hit=Math.max(0,hit-e.block-(e.fruit===10?1:0));e.block=0}
let loss=skill&&!hit&&[0,3,6].includes(h.id)?0:damage(h.name,e,hit,pierce,result.action);h.damage+=loss;log.push(e.name+' −'+loss)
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
if(e.splash&&!evade){for(let x of s.party)if(x!==h&&x.hp)damage(e.name,x,1,false,"Splash");log.push('others −1')}
}
result.boost=boost;result.united=united;result.enemyRoll=e.roll;result.out=evade
if(c>=0)result.card=cards[c][0]
s.last=result;h.last=result
s.recent??=[];s.recent.push(result);if(s.recent.length>12)s.recent.shift()
note(s,h.name+' · '+result.action+' · rolled '+roll+' · '+result.outcome+(result.card?' · '+result.card:'')+' / '+result.lines.join(' / '))
if(s.duel){if(s.turn>=20&&s.turn%2===0){s.party.forEach(x=>{let loss=Math.min(2,x.hp);x.hp-=loss;add('Sudden death → '+x.name+' · '+loss+' HP lost')});note(s,'Sudden death • both lose 2 HP')}
let live=s.party.filter(x=>x.hp);if(live.length<2)s.end=live.length?live[0].name+' wins':'Draw';else advance(s);return true}
if(!s.party.some(x=>x.hp)){s.end='Party defeated';return true}
advance(s)
return resolveFoe(s,e)}
function resolveFoe(s,e){
if(!e.hp){s.kills++;s.total++
if(s.story||s.mode==='Survival')for(let hero of s.party)hero.offer=e.id
if(s.kills<s.count)spawn(s)
else {s.cleared=s.w;s.kills=0;note(s,'Wave '+s.w+' cleared')
if(s.story){camp(s);return true}
if(s.mode!=='Survival'){s.end='Victory';return true}
if(s.isBoss){for(let x of s.party){x.hp=Math.min(x.max,x.hp+Math.ceil(x.max/2));x.spent=false} s.seat=0;prizes(s)}
else{s.w++;wave(s)}}}else intent(s)
return true}
function prizes(s){s.reward=shuffled(s,'prize'+s.w+'-'+s.seat,24).slice(0,3)}

export function awards(g){
return [['MVP','impact',h=>h.damage+2*h.help+3*h.plans],['Strongest','damage',h=>h.damage],['Most Strategic','tactics',h=>h.plans],['Best Support','aid',h=>h.help]].map(([name,unit,score])=>{
let best=Math.max(...g.party.map(score))
return {name,unit,best,winners:best?g.party.filter(h=>score(h)===best):[]}
})}
export const sceneMs=11500
export function petLessons(mode){return ['Survival','Campaign','Learn'].includes(mode)?[
['Tame a pet',13,14,'Offer all meals and items after a win. Roll the target or higher. A miss costs the cards.'],
['Command and merge',15,13,'Move your pet before your hero. One special per wave. Merge to level up the pet you keep.']]:[]}
export function lessons(mode){
const rules=[
['Your company',0,3,'Solo controls four chosen heroes. With friends, take one each. A living partner unlocks the link on your card.'],
['Take turns',1,2,'Each living hero acts once per round. Solo can choose any ready hero. Online, follow seat order. Knocked-out heroes wait.'],
['Your die',2,6,'Every action rolls a gold die. On Strike, Guard or Skill, a six grants one shield. Dodge uses the roll to evade instead. Read the arrows from attacker to target.'],
['Your hand',4,5,'Start with three cards from your own deck of 24. Play up to one before acting. Draw one afterward up to four. Empty decks reshuffle.'],
['Equip your hero',1,0,'Keep one weapon and one Fruit of the Spirit. New gear replaces old gear. Fruit grants its printed bonus. A weapon adds 1 to Strike, or 2 if matched.'],
['Time your cards',6,7,'Items and skill cards work once. Pair a skill card with its listed action. Meals give temporary hearts for this wave. Shields absorb damage first, up to eight.'],
['Read the enemy',14,4,'The game rolls a six-sided die for the enemy. Check the incoming move and damage before acting. Expand the die table for all three outcomes.'],
['Strike or Guard',2,14,'Strike deals your attack plus bonuses. Guard blocks your defense and counters for 1. Defeat the enemy to cancel its attack. Otherwise it hits the acting hero.'],
['Dodge',1,5,'Roll at least your Dodge number to avoid the hit and deal 3. A miss deals 1 and takes the hit. Waiz succeeds on 3 or more.'],
['Use a skill',1,2,'Skills rest for your next turn. Pick a living target for support. Waiz can mark a foe and linked Diago can spend that mark to hit for 10.'],
['Stand together',0,3,'With two living teammates in co-op, United Stand blocks 3 extra damage and adds 2 to a Guard counter. Share one use per wave.'],
['Enemy tricks',3,6,'Check warnings for shield piercing, splash damage to others or armor. Bosses hit harder at half health. Dragging out a battle raises incoming damage.'],
['Hearts and honors',0,6,'Gold hearts count as five. At zero health a hero falls. A party wipe ends the run. Damage, tactical plays and ally aid earn awards and contribute to MVP.']]
if(mode!=='Duel'&&mode!=='Learn')rules.push(['Break their guard',3,2,'Guard against a braced enemy or block a whole attack. Your next hit gets three extra damage. A successful Dodge also creates an opening.'])
const extra={
Campaign:[['The lost beacon',13,12,'Clear five chapters to rekindle the beacon. After each victory, revive fallen heroes and restore half maximum health. Gear and cards carry forward.'],['Choose together',3,2,'At two crossroads, vote in turn. Majority wins, with the first voter breaking ties. The road changes your enemy and grants a lasting team bonus. Finish in one sitting.']],
Survival:[['Survive the waves',13,15,'Fight 1, 2, then 3 monsters, then a boss. Next come 4, 5, 6 and a boss. Health carries over. Every two waiting monsters add 1 damage, up to 3.'],['Climb the ladder',12,4,'Boss wins revive and restore half health. Pick a card each. Face Malachar on wave 20. Rank by waves cleared, then extra kills, against the same player count.']],
Challenge:[['Defeat the guardian',10,12,'Take down your chosen boss before the whole party falls. One guardian, one battle.']],
Learn:[['Your first fight',1,2,'Follow the hints. Start with Waiz, equip Twin blades and use Radiant Mark. Defeat the wolf together.']],
Duel:[['Face your rival',2,4,'One hero each. Player two starts with two shields. Guard or Dodge defends against the next move. Last survivor wins. From turn 20 both lose 2 health every two turns.']]}
rules.push(['Healing items',0,3,'Balm restores 4 HP. Stew gives 2 HP and 3 temporary hearts. Pick a portrait.'],['Turn replay',1,2,'Gold is your roll. Blue is the enemy. Replay or skip a turn animation.'])
if(mode!=='Duel')rules.push(['Linked skills',1,2,'Use skills back to back. Partners gain +3 damage or shield instead of +1.'])
return [...rules.filter((_,i)=>mode!=='Duel'||![0,5,9,10].includes(i)),...extra[mode]]
}