// Shared timing and feedback from SARKO life-skills-core.mjs. Card tables supply ingredients.
import {fruitMove} from './fruit.js'
export const SKILLS=['Fishing','Cooking','Woodcutting','Mining','Forging','Wisdom','Beast Taming'];

export const tiers=['Easy','Medium','Hard']
export const xpReward=[100,200,300],required=[0,3,6]
export const threshold=lv=>lv<=3?100*lv:lv<=6?300+200*(lv-3):900+300*(lv-6)
export const level=xp=>xp<300?Math.floor(xp/100):xp<900?3+Math.floor((xp-300)/200):6+Math.floor((xp-900)/300)
export const earned=(xp,d)=>level(xp)>=required[d+1]?0:xpReward[d]
export const unlocked=(xp,d)=>level(xp)>=required[d]
export function timedRound(t){
 const skill=t.skill,tier=t.difficulty
 const random=()=>((t.tiles[2]*7+t.tiles[8]*3+t.step)%23)/23
 return {skill,tier,phase:skill===0?'cast':'active',time:0,wait:2.5+random()*2.5,tension:.4,progress:0,overload:0,reel:false,step:0,hits:0,misses:0,perfect:0,claimed:false,heat:0,trust:0,settle:1.2+tier*.4,feedback:'',feedbackKind:''};
}
const clamp=n=>Math.max(0,Math.min(1,n));
export function timingWindow(a){if(a.skill===0)return {center:.49,width:.62-a.tier*.09};if(a.skill===2)return {center:[.36,.65,.46][a.step%3],width:.44-a.tier*.07};if(a.skill===3)return {center:[.63,.42,.71][a.step%3],width:.36-a.tier*.06};if(a.skill===4&&a.step===0)return {center:.57,width:.36-a.tier*.04};if(a.skill===4&&a.step===4)return {center:.48,width:.6-a.tier*.08};if(a.skill===6)return {center:.55,width:.42-a.tier*.07};return {center:.5,width:Math.max(.25,.48-a.tier*.025)};}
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
 else if(a.phase==='reel'){a.tension=Math.max(0,Math.min(1,a.tension+dt*((a.reel?.16+a.tier*.005:-.2)+Math.sin(a.time*1.3)*.03)));const safe=Math.abs(a.tension-.49)<=timingWindow(a).width/2;a.progress=Math.max(0,Math.min(1,a.progress+dt*(a.reel&&safe?.14:a.tension<.18?-.025:0)));a.overload=a.tension>.93?a.overload+dt:Math.max(0,a.overload-dt*2);if(a.overload>2||a.time>90)a.phase='lost';else if(a.progress>=1)a.phase='won';}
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


// Fixed time steps let the server replay taps without using network arrival time.
export function finished(a){return a.phase==='won'||a.phase==='lost'}
export function stepTimer(a){
 tickActivity(a,[.04,.05,.06][a.tier])
 a.ticks=(a.ticks||0)+1
 if(!finished(a)&&a.ticks>=2400){a.phase='lost';a.feedback='Time ran out.'}
}
export function replay(t,trace){
 if(!Array.isArray(trace)||!trace.length||trace.length>161)return null
 const a=timedRound(t)
 for(let i=0;i<trace.length;i++){
  const until=trace[i]
  if(!Number.isInteger(until)||until<(a.ticks||0)||until>2400)return null
  while((a.ticks||0)<until&&!finished(a))stepTimer(a)
  if(i<trace.length-1){
   if(finished(a))return null
   actActivity(a)
  }
 }
 return finished(a)?a:null
}
export function skillMove(t,code,shuffle,trace){
 if(code===-1)return 'done'
 if(!Number.isInteger(code))return false
 if(t.skill==null){
  if(code<300||code>=321)return false
  t.skill=Math.floor((code-300)/3);t.difficulty=code%3
  t.moves=4-t.difficulty
  return 'start'
 }
 if(t.result){
  if(code!==6)return false
  const result=fruitMove(t,6,shuffle)
  if(result==='next'){delete t.skill;delete t.result}
  return result
 }
 if(t.skill===5){
  if(code<16||!fruitMove(t,code,shuffle))return false
  if(t.win||!t.moves)t.result=t.win?'won':'lost'
 }else{
  if(code!==7)return false
  const a=replay(t,trace)
  if(!a)return false
  t.result=a.phase;t.moves=0
  if(t.result==='won')t.score++
 }
 return 'swap'
}
