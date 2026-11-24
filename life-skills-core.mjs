// Browser adaptation of Sarko's FishingRound and RecipeActivity rules.
export const SKILLS=['Fishing','Cooking','Woodcutting','Mining','Forging','Wisdom','Beast Taming'];
export const BEASTS=['Meadow Stag','Woodland Stag','Highland Stag'];
export const FISH=['Brook Minnow','River Perch','Bluefin Dace','Reed Carp','Silver Trout','Amber Bass','Moon Bream','Crystal Pike','Golden Char'];
export const MEALS=['Crispy Brook Minnow','Herb-roasted River Perch','Pan-seared Bluefin Dace','Roasted Reed Carp','Herb-seared Silver Trout','Skillet Amber Bass','Moon Bream Supper','Crystal Pike Steak','Golden Char Feast'];
export const BONUSES=['Gathering','Health','Attack','Defense','Health','Gathering','Healing','Critical','Defense'];
export const LESSONS=[
 'Let us learn to provide for our company. Cast your line, then wait for the bite before you hook the fish. During the reel, tap to switch between reeling and resting. Keep tension inside the green band. Too much tension breaks the line. Successful catches earn experience. Higher fishing levels unlock better fish. Keep fish for cooking, or sell your spare catch at the merchant.',
 'A meal can prepare us for the road ahead. Select a recipe and bring its required fish, plus grain or herbs from the merchant. Chop, add, wait, flip, then remove the meal. Follow each instruction and time your actions in the green zone. Meals restore health and grant a bonus for the next three victories. One meal bonus per hero: a new meal replaces the old one. Higher cooking levels unlock stronger recipes.',
 'Diago: Good wood rewards a steady hand. Select the pictured tree when the marker enters the green band. Find a new sound section of the trunk after each strike: the band changes position. Land three clean strikes before three misses. Better timing gives extra timber. Higher-tier trees require more precision. Keep your wood for neighbours and forging.',
 'Diago: Read the stone before you strike. Watch pressure build from left to right, then select the pictured ore when the marker reaches the green band. The weak point changes after each strike. Three controlled strikes release the vein; three poor strikes end the attempt. Excellent timing uncovers extra ore.',
 'Diago: Bring matching wood and ore. Select the pictured metal once it heats into the green band. Then land three steady hammer strokes. Finally quench in the green band before the metal cools. Success creates a useful trade ingot. Higher-tier metal heats faster and needs greater care. Ingredients are used when you begin.',
 'Wisdom grows when we listen and put truth into practice. Read the passage, then choose the answer that completes it. Correct answers earn wisdom experience and a study token you can sell at the merchant. As your wisdom grows, more questions become available. You may read the lesson again whenever you need it.',
 'Diago: Care earns trust. Select the pictured stag only when it is calm: approach, offer food, then reassure it. Pause between steps so it can settle. Rushing frightens it. Successful care earns a Beast Taming token for helping neighbours; no animal is trapped or harmed.'
];
export function freshLife(){return {version:2,malachar:false,worlds:0,bosses:0,xp:Array(7).fill(0),seen:[],bag:{},buffs:{}};}
export function migrateLife(life){const l=life&&typeof life==='object'?life:freshLife();l.version=2;l.xp=Array.from({length:7},(_,i)=>Math.max(0,Number(l.xp?.[i])||0));l.seen=Array.isArray(l.seen)?[...new Set(l.seen.filter(i=>Number.isInteger(i)&&i>=0&&i<7))]:[];l.bag=l.bag&&typeof l.bag==='object'?l.bag:{};l.buffs=l.buffs&&typeof l.buffs==='object'?l.buffs:{};l.worlds=Math.max(0,Number(l.worlds)||0);l.bosses=Math.max(0,Number(l.bosses)||0);return l;}
export function level(xp){let n=1;while(n<10&&xp>=n*(n+1)*20)n++;return n;}
export function unlocked(life,i){return Number.isInteger(i)&&i>=0&&i<7;}
export function item(id){if(typeof id!=='string')return null;if(id==='tame-token')return {name:'Beast Taming care token',sell:16};const [kind,n]=id.split('-'),i=Number(n)||0;if(['fish','meal','wood','ore','ingot'].includes(kind)&&(!/^\d+$/.test(n)||!Number.isInteger(i)||i<0||i>(['fish','meal'].includes(kind)?8:2)))return null;if(kind==='fish')return {name:FISH[i],sell:8+i*5};if(kind==='meal')return {name:MEALS[i],sell:22+i*9,heal:20+i*8,bonus:BONUSES[i],power:.03+i*.012};if(kind==='wood')return {name:['Oak','Ash','Radiant Cedar'][i]+' timber',sell:12+i*16};if(kind==='ore')return {name:['Iron','Silver','Sunstone'][i]+' ore',sell:16+i*19};if(kind==='ingot')return {name:['Iron','Silver','Sunstone'][i]+' trade ingot',sell:85+i*85};if(id==='grain'||id==='herbs')return {name:id,sell:2,buy:10};if(id==='token')return {name:'Wisdom study token',sell:12};return null;}
export function ingredients(skill,tier){return skill===1?{['fish-'+tier]:2,[tier%3===0?'grain':'herbs']:2}:skill===4?{['wood-'+tier]:4,['ore-'+tier]:4}:{};}
export function requiredLevel(skill,tier){return skill<2?tier+1:skill===5?1:1+tier*3;}
export function canCraft(life,skill,tier){return Object.entries(ingredients(skill,tier)).every(([id,n])=>(life.bag[id]||0)>=n);}
export function startActivity(life,skill,tier=0,random=Math.random){
 migrateLife(life);
 if(!Number.isInteger(skill)||skill<0||skill>6||!Number.isInteger(tier)||tier<0||tier>(skill<2?8:skill===5?0:2)||!unlocked(life,skill)||level(life.xp[skill])<requiredLevel(skill,tier))return null;
 if((skill===1||skill===4)&&!canCraft(life,skill,tier))return null;
 for(const [id,n]of Object.entries(ingredients(skill,tier)))life.bag[id]-=n;
 return {skill,tier,phase:skill===0?'cast':'active',time:0,wait:2.5+random()*2.5,tension:.4,progress:0,overload:0,reel:false,step:0,hits:0,misses:0,perfect:0,claimed:false,heat:0,trust:0,settle:1.2+tier*.4,feedback:'',feedbackKind:''};
}
const clamp=n=>Math.max(0,Math.min(1,n));
export function timingWindow(a){if(a.skill===0)return {center:.49,width:.62};if(a.skill===2)return {center:[.36,.65,.46][a.step%3],width:.44-a.tier*.07};if(a.skill===3)return {center:[.63,.42,.71][a.step%3],width:.36-a.tier*.06};if(a.skill===4&&a.step===0)return {center:.57,width:.36-a.tier*.04};if(a.skill===4&&a.step===4)return {center:.48,width:.6-a.tier*.08};if(a.skill===6)return {center:.55,width:.42-a.tier*.07};return {center:.5,width:Math.max(.25,.48-a.tier*.025)};}
export function meter(a){if(a.skill===6)return clamp((a.time-a.settle)/3.2);if(a.skill===3)return (a.time*(.42+a.tier*.10))%1;if(a.skill===4&&a.step===0)return a.heat;if(a.skill===4&&a.step===4)return clamp(a.time/2.6);return (Math.sin(a.time*(1.8+a.tier*.3)+a.step*.93)+1)/2;}
function feedback(a,message,kind='good'){a.feedback=message;a.feedbackKind=kind;a.feedbackSerial=(a.feedbackSerial||0)+1;}
function miss(a,message){a.misses++;feedback(a,message,'miss');if(a.misses>=3)a.phase='lost';}
export function tickActivity(a,dt){if(!a||['won','lost'].includes(a.phase))return;dt=Math.max(0,Math.min(.1,dt));a.time+=dt;
 if(a.skill===1&&a.step===2&&a.time>7-a.tier*.25){miss(a,'The pan is too hot. Watch it closely.');a.time=2;return;}
 if(a.skill===4&&a.step===0){a.heat=clamp(a.heat+dt*(.12+a.tier*.025));if(a.heat>=1){miss(a,'The metal is too hot. Let it cool before reheating.');a.heat=.12;a.time=0;}return;}
 if(a.skill===4&&a.step===4&&a.time>2.8){miss(a,'The metal cooled before quenching. Warm it carefully again.');a.step=0;a.time=0;a.heat=.1;return;}
 if(a.skill===6&&a.time>a.settle+3.2){a.time=0;feedback(a,'The stag looks away. Wait for it to settle again.','wait');return;}
 if(a.skill!==0)return;
 if(a.phase==='waiting'&&a.time>=a.wait){a.phase='bite';a.time=0;feedback(a,'A bite! Select the fishing spot.');}
 else if(a.phase==='bite'&&a.time>Math.max(1.35,2.5-a.tier*.12)){a.phase='lost';feedback(a,'The fish slipped away. Cast again.','miss');}
 else if(a.phase==='reel'){a.tension=Math.max(0,Math.min(1,a.tension+dt*((a.reel?.16+a.tier*.005:-.2)+Math.sin(a.time*1.3)*.03)));const safe=a.tension>=.18&&a.tension<=.8;a.progress=Math.max(0,Math.min(1,a.progress+dt*(a.reel&&safe?.095:a.tension<.18?-.025:0)));a.overload=a.tension>.93?a.overload+dt:Math.max(0,a.overload-dt*2);if(a.overload>2||a.time>90)a.phase='lost';else if(a.progress>=1)a.phase='won';}
}
export function actActivity(a){if(!a||['won','lost'].includes(a.phase))return;
 if(a.skill===0){if(a.phase==='cast'){a.phase='waiting';a.time=0;}else if(a.phase==='waiting')a.phase='lost';else if(a.phase==='bite'){a.phase='reel';a.time=0;a.reel=true;}else if(a.phase==='reel')a.reel=!a.reel;return;}
 if(a.skill===5)return;
 if(a.skill===1&&a.step===2){if(a.time<2+a.tier*.15){feedback(a,'Give the pan a little more time.','wait');return;}a.step++;a.time=0;feedback(a,'The pan is ready. Turn the food in the green band.');return;}
 const window=timingWindow(a),distance=Math.abs(meter(a)-window.center),good=distance<=window.width/2;
 if(a.skill===6){if(!good){miss(a,'The stag is uneasy. Pause and let it settle.');a.time=0;return;}a.hits++;a.step++;a.trust=a.step/3;feedback(a,['You approach calmly. Give the stag time.','It accepts your care. Wait, then reassure it.','Trust earned through patience and kindness.'][a.step-1]);a.time=0;if(a.step===3)a.phase='won';return;}
 if(!good){miss(a,a.skill===3?'Too much or too little pressure. Watch the green band.':a.skill===4?'Wait for the correct heat or rhythm.':'Aim for the green band.');a.time=0;return;}
 a.hits++;a.step++;if(distance<window.width*.2)a.perfect++;a.time=0;
 feedback(a,a.skill===3?'The vein loosens. Build pressure for the next strike.':a.skill===2?'A clean strike. Find the next sound section of the trunk.':a.skill===4?(a.step===1?'Ready to shape. Land three steady strokes.':a.step===4?'The metal is shaped. Quench it in the green band.':'A well-placed stroke.'):'Good work. Follow the next cooking step.');
 if(a.step>=(a.skill===1?5:a.skill===4?5:3)){a.phase='won';feedback(a,a.skill===1?'A nourishing meal is ready.':a.skill===4?'A sound ingot, ready for your neighbours.':'Supplies gathered.');}
}
export const QUESTIONS=[['The fruit of the Spirit includes love, joy and…','Peace','Pride','Envy','Galatians 5:22–23'],['Be quick to listen and slow to…','Speak','Care','Forgive','James 1:19'],['Love is patient, love is…','Kind','Boastful','Envious','1 Corinthians 13:4'],['Walk by faith, not by…','Sight','Love','Hope','2 Corinthians 5:7'],['A gentle answer turns away…','Wrath','Kindness','Truth','Proverbs 15:1'],['Blessed are the…','Peacemakers','Proud','Cruel','Matthew 5:9']];
export function claimActivity(life,a,random=Math.random){if(!a||a.claimed||a.phase!=='won')return null;migrateLife(life);a.claimed=true;const id=a.skill===0?'fish-'+a.tier:a.skill===1?'meal-'+a.tier:a.skill===2?'wood-'+a.tier:a.skill===3?'ore-'+a.tier:a.skill===4?'ingot-'+a.tier:a.skill===6?'tame-token':'token';let count=(a.skill===2||a.skill===3)&&a.perfect>=2?2:1;const gathering=Math.max(0,...Object.values(life.buffs).filter(b=>b.kind==='Gathering'&&b.victories>0).map(b=>b.power));if([0,2,3].includes(a.skill)&&random()<gathering)count++;life.bag[id]=(life.bag[id]||0)+count;const xp=14+a.tier*5+(a.perfect||0)*2;life.xp[a.skill]+=xp;return {id,count,xp};}
export function sellItem(life,id,gold){const info=item(id);if(!info||!(life.bag[id]>0))return gold;life.bag[id]--;return gold+info.sell;}
export function buyIngredient(life,id,gold){const info=item(id);if(!info?.buy||gold<info.buy)return gold;life.bag[id]=(life.bag[id]||0)+1;return gold-info.buy;}
export function eatMeal(life,id,hero,hp,max){const info=item(id);if(!id.startsWith('meal-')||!info||!(life.bag[id]>0)||hp<=0)return null;life.bag[id]--;life.buffs[hero]={kind:info.bonus,power:info.power,victories:3};return {hp:Math.min(max,hp+info.heal),healed:Math.min(max-hp,info.heal)};}
export function expireMeals(life){for(const [id,buff]of Object.entries(life.buffs))if(--buff.victories<=0)delete life.buffs[id];}
