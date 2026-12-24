export const heroes=[
['Sarko',15,3,3,5,3,'Miraculous Heal','Heal 3. With Isaac, add 1 shield.','Sword & shield'],
['Waiz',12,3,2,3,2,'Radiant Mark','Hit 2 and mark. With Diago, hit 3.','Twin blades'],
['Diago',18,4,3,5,1,'Resolute Strike','Hit 4. With Waiz, spend a mark for +2.','Greatsword'],
['Isaac',20,3,4,6,0,'Stand Firm','Give 2 shields. With Sarko, also heal 1.','Warhammer'],
['Levi',14,4,2,4,5,'Hold Formation','Hit 3 and gain 1 shield. With Amaya, gain 2.','Longsword'],
['Amaya',13,4,2,4,4,'Precision','Hit 4. With Levi, bypass shields.','Spear'],
['Naomi',12,3,2,4,7,'Guiding Light','Heal 2. With Hailey, also mark.','Crossbow'],
['Hailey',11,4,1,3,6,'Starfall','Hit 4. With Naomi, spend a mark for +2.','Bow']]
export const bosses=['Corrupted Wolf','Floodfang','Stoneheart Warden','Tidebound Oracle','Frostveil Warden','Stormwing Herald','Icewing','Cinder Crown','Thunderstone Colossus','Ashhorn Inferno','Dawn Guardian','Rex Draconum','Malachar']
export const monsters=['Shadow Wolf','Ashhorn Stag','Dreadwing Vulture']
export const fruit=['Love','Joy','Peace','Patience','Kindness','Goodness','Faithfulness','Gentleness','Self-Control']
export const cards=[...heroes.map((h,i)=>[h[8],'Weapon','Strike +1. '+h[0]+' gains +2 instead.']),...fruit.map((f,i)=>[f,'Fruit of the Spirit',['Heal 1 after a skill','Heal 1 after a strike','Block 1 incoming damage','Counter +2 on guard','Skill heals ally 1 extra','Skills deal +1 if attacking','Gain 1 shield on strike','Guard blocks 2 more','Dodge roll +1'][i]]),['Stir-fry','Meal','Gain 3 bonus hearts for this wave.'],['Healing balm','Item','Restore 4 health.'],['Golden buckler','Item','Gain 3 shields.'],['Power swing','Skill','Strike deals +3 this turn.'],['Guiding star','Skill','Mark the enemy before acting.'],['Quickstep','Skill','Dodge succeeds this turn.'],['Parry','Skill','Guard counters for +3 this turn.']]
export const moves=[['Bite','Shadow Pounce','Ravenous Lunge'],['Tusk Jab','Undertow','Boar Charge'],['Horn Jab','Stone Guard','Quaking Fist'],['Tidal Strike','Reef Guard','Crashing Wave'],['Ice Lance','Frost Guard','Whiteout Charge'],['Wing Rake','Thunderstrike','Tempest Burst'],['Beak Strike','Ice Lance','Whiteout Charge'],['Hooking Claw','Ember Guard','Molten Slam'],['Stone Fist','Stone Guard','Thunderstrike'],['Antler Jab','Antler Sweep','Cinder Breath'],['Branch Strike','Radiant Ward','Dawn Lance'],['Dragon Bite','Tail Sweep','Dragon Breath'],['Raking Swipe','Shadow Ward','Corruption Wave'],['Snap','Rake','Lunge'],['Jab','Antler Sweep','Charge'],['Peck','Wing Rake','Dive']]
export function rand(s,k){let x=2166136261;for(let c of s.seed+':'+k)x=Math.imul(x^c.charCodeAt(0),16777619);x=Math.imul(x^(x>>>16),0x7feb352d);x=Math.imul(x^(x>>>15),0x846ca68b);return ((x^(x>>>16))>>>0)/4294967296}
function shuffled(s,k,n){let a=Array.from({length:n},(_,i)=>i);for(let i=n-1;i;i--){let j=Math.floor(rand(s,k+'.'+i)*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
export function boss(s,w){let n=w/4-1;return n===4?12:n<4?3*n+Math.floor(rand(s,'boss'+n)*3):shuffled(s,'cycle'+Math.floor((n-5)/13),13)[(n-5)%13]}
function draw(s,h){if(!h.deck.length)h.deck=shuffled(s,'draw'+h.slot+'-'+h.pack++,24);return h.deck.pop()}
function note(s,msg){s.log.unshift(msg);s.log.length=Math.min(s.log.length,12)}
function heal(h,n){if(h.hp)h.hp=Math.min(h.max,h.hp+n)}
function shield(h,n){h.shield=Math.min(8,h.shield+n)}
function hurt(h,n,pierce=false){let absorb=pierce?0:Math.min(h.shield,n);h.shield-=absorb;n-=absorb;let t=Math.min(h.bonus||0,n);if(t)h.bonus-=t;n-=t;h.hp=Math.max(0,h.hp-n);return n}
export function start(ids,mode,people,seed,pick=0){
let s={mode,people,seed,pick,w:1,step:0,turn:0,seat:0,kills:0,total:0,cleared:0,duel:mode==='Duel',log:[],party:ids.map((id,slot)=>({id,slot,name:heroes[id][0],max:heroes[id][1],hp:heroes[id][1],shield:0,bonus:0,weapon:-1,fruit:-1,deck:[],pack:0,hand:[],damage:0,help:0,plans:0,mark:false,cd:0,block:0}))}
for(let h of s.party){h.hand=[draw(s,h),draw(s,h),draw(s,h)];if(mode==='Learn')h.hand=[h.id,10,18]}
if(s.duel){s.party[1].shield=2;note(s,'Player 2 starts with 2 shields.')}else wave(s)
return s}
function wave(s){s.kills=0;s.step=0;s.united=s.people>1;s.isBoss=s.mode==='Challenge'||s.w%4===0;s.count=s.isBoss?1:s.w-Math.floor(s.w/4);for(let h of s.party)h.bonus=0;spawn(s)}
function spawn(s){let id=s.mode==='Learn'?13:s.mode==='Challenge'?s.pick:s.isBoss?boss(s,s.w):13+Math.floor(rand(s,'mob'+s.w+'-'+s.kills)*3)
let tier=s.mode==='Challenge'?[0,1,2,3,4].indexOf(Math.floor(id/3)):Math.floor((s.w-1)/4)
let hp=s.isBoss?Math.round((30+7*tier)*(.5+.125*s.party.length)):s.mode==='Learn'?12:Math.ceil((7+(id===14?2:0)+tier)*(.6+.1*s.party.length))
s.foe={name:(s.isBoss?bosses[id]:monsters[id-13]),id,hp,max:hp,shield:0,mark:false,tier}
intent(s)}
function intent(s){let e=s.foe,d=s.mode==='Learn'?[2,4,6][s.step%3]:1+Math.floor(rand(s,'hit'+s.w+'-'+s.step)*6),k=Math.floor((d-1)/2)
let dmg=(s.isBoss?[3,5,7]:[2,3,5])[k]+Math.floor(e.tier/2)+Math.min(3,Math.floor((s.count-s.kills-1)/2))
if(s.isBoss&&e.hp<=e.max/2)dmg++
if(s.step>=12+s.count*4)dmg+=Math.floor((s.step-12-s.count*4)/3)+1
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
export function act(s,a){
if(s.end||!a||!Number.isInteger(a.seat)||!Number.isInteger(a.card))return false
if(s.reward){if(a.seat!==s.seat||a.card<0||a.card>=3)return false
let h=actor(s);h.hand.push(s.reward[a.card]);note(s,h.name+' kept '+cards[s.reward[a.card]][0]);s.seat++
if(s.seat===s.party.length){s.seat=0;s.reward=null;s.w++;wave(s)}else prizes(s);return true}
if(!legal(s).includes(a.seat)||!['Strike','Guard','Dodge','Skill'].includes(a.action))return false
let h=s.party[a.seat],b=heroes[h.id],ally=s.party[a.ally],skill=a.action==='Skill'
if(!Number.isInteger(a.ally)||!ally||!ally.hp||(s.duel&&ally!==h)||skill&&h.cd||a.card< -1||a.card>=h.hand.length)return false
s.seat=a.seat;let e=target(s),link=canLink(s,h),c=h.hand[a.card]??-1,log=[],united=!!(s.united&&a.united&&s.party.filter(x=>x.hp).length>1)
if(united){s.united=false;log.push('United Stand')}
if(c>=0){h.hand.splice(a.card,1);log.push(cards[c][0])
if(c<8)h.weapon=c;else if(c<17)h.fruit=c;else if(c===17)h.bonus+=3;else if(c===18)heal(h,4);else if(c===19)shield(h,3);else if(c===21)e.mark=true}
if(h.hand.length<4)h.hand.push(draw(s,h))
let hit=0,def=0,evade=false,pierce=false,f=h.fruit
if(a.action==='Strike'){hit=b[2]+(h.weapon===h.id?2:h.weapon>=0?1:0)+(c===20?3:0);if(f===9)heal(h,1);if(f===14)shield(h,1)}
if(a.action==='Guard'){def=b[3]+(f===15?2:0);hit=1+(f===11?2:0)+(c===23?3:0);log.push('block '+def)}
if(a.action==='Dodge'){let roll=1+Math.floor(rand(s,'dodge'+s.turn)*6);evade=roll+(f===16?1:0)>=b[4]||c===22;log.push('rolled '+roll+(evade?' • evaded':' • missed'));hit=evade?3:1}
let prior=ally.hp+ally.shield,wasMarked=e.mark
if(skill){h.cd=1
switch(h.id){
case 0:heal(ally,3);if(link)shield(ally,1);break
case 1:hit=link?3:2;e.mark=true;break
case 2:case 7:hit=4;if(link&&e.mark){hit+=2;e.mark=false}break
case 3:shield(ally,2);if(link)heal(ally,1);break
case 4:hit=3;shield(h,link?2:1);break
case 5:hit=4;pierce=link;break
case 6:heal(ally,2);if(link)e.mark=true;break}
if(f===8)heal(h,1);if(f===12)heal(ally,1);if(f===13&&hit)hit++
log.push(b[6]+(link?' • linked':''))}else h.cd=0
if(skill&&ally!==h)h.help+=Math.max(0,ally.hp+ally.shield-prior)
if(skill&&wasMarked&&!e.mark)h.plans+=2
s.turn++;s.step++;h.spent=true
if(united&&a.action==='Guard')hit+=2
if(s.duel){if(e.block&&hit&&hit<=e.block)e.plans++;h.block=evade?99:def;hit=Math.max(0,hit-e.block-(e.fruit===10?1:0));e.block=0}
let priorHP=e.hp;hurt(e,hit,pierce);let loss=priorHP-e.hp;h.damage+=loss;log.push(e.name+' −'+loss)
if(!s.duel&&e.hp>0){
let incoming=evade?0:Math.max(0,e.power-def-(f===10?1:0)-(united?3:0))
if(evade||def>=e.power)h.plans++
if(united&&!evade)h.help+=Math.min(3,Math.max(0,e.power-def-(f===10?1:0)))
let harm=hurt(h,incoming,e.pierce);log.push(e.move+' → '+h.name+' −'+harm)
if(e.armor)shield(e,e.armor)
if(e.splash&&!evade){for(let x of s.party)if(x!==h&&x.hp)hurt(x,1);log.push('others −1')}
}
note(s,h.name+' · '+a.action+' / '+log.join(' / '))
if(s.duel){if(s.turn>=20&&s.turn%2===0){s.party.forEach(x=>x.hp=Math.max(0,x.hp-2));note(s,'Sudden death • both lose 2 HP')}
let live=s.party.filter(x=>x.hp);if(live.length<2)s.end=live.length?live[0].name+' wins':'Draw';else advance(s);return true}
if(!s.party.some(x=>x.hp)){s.end='Party defeated';return true}
advance(s)
if(!e.hp){s.kills++;s.total++
if(s.kills<s.count)spawn(s)
else {s.cleared=s.w;s.kills=0;note(s,'Wave '+s.w+' cleared')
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