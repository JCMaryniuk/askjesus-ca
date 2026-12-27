import {SKILLS,tiers,threshold,earned,required,level,unlocked,timedRound,stepTimer,actActivity,finished,timingWindow,meter} from './life.js'
// Each atlas holds nine full-colour illustrations. A shared close-up never swaps in a different hero.
const close=n=>['closeArt',n]
export function frame(hero,i,a={}){
 const {phase,step=0}=a,won=phase==='won',paused=a.feedbackKind==='miss'&&a.time<1
 const own=n=>['hero'+hero,n]
 if(i===6){
  if(!hero)return ['wildArt',won?5:paused||phase==='lost'?3:step===2&&a.time>=a.settle?4:Math.min(2,step)]
  return own(won?8:paused||phase==='lost'?6:step?7:6)
 }
 if(i===0){
  if(phase==='waiting')return close(0)
  if(phase==='bite'||phase==='reel'&&!a.reel)return close(1)
  return hero?(won?close(2):own(0)):['wildArt',won?8:phase==='reel'?7:6]
 }
 if(i===1){
  if(!hero)return ['feastArt',won?5:Math.min(step,4)]
  return won||step===4?close(5):step===2?close(4):phase==='active'&&step===0?close(3):own(1)
 }
 if(i===5)return hero?own(5):['feastArt',won?8:6]
 if(won)return close(i+4)
 if(hero)return own(i)
 return ['craftArt',i===4?(step===0?6:step===4?8:7):(i-2)*3+Math.min(2,step)]
}
function coords([atlas,n]){
 return '--plate:url('+atlas+'.webp?v=canon);--col:'+n%3*50+'%;--row:'+Math.floor(n/3)*50+'%'
}
export function picture(hero,i,phase){
 return '<i class="plate" aria-hidden="true" style="'+coords(frame(hero,i,{phase}))+'"></i>'
}
function renderAction(session,stage,good,text){
 const {a,hero,running}=session,i=a.skill
 const ready=running&&!finished(a)&&(i===0?a.phase==='bite':good)
 const plate=stage.querySelector('.plate'),pos=coords(frame(hero,i,a))
 if(plate.dataset.pos!==pos){plate.style.cssText=pos;plate.dataset.pos=pos}
 const effect=['water','fire','wood','ore','fire','','leaf'][i]
 if(stage.dataset.effect!==effect)stage.dataset.effect=effect
 const aim=i===2?[[80,48],[74,58],[81,65]][a.step] : i===3?[[74,51],[67,66],[81,58]][a.step] : i===6?[[74,42],[55,56],[68,39]][a.step] : i===1?[[48,59],[62,53],[50,49],[62,48],[53,56]][a.step] : null
 if(aim&&stage.dataset.step!==String(a.step)){
  stage.style.setProperty('--tx',aim[0]+'%');stage.style.setProperty('--ty',aim[1]+'%')
  stage.dataset.step=String(a.step)
 }
 const focus=stage.querySelector('.focusSpot')
 if(i!==0)focus.style.setProperty('--radius',Math.round(37+Math.abs(meter(a)-timingWindow(a).center)*54)+'px')
 stage.classList.toggle('finished',finished(a))
 if(i===4)stage.style.setProperty('--heat',a.step===0?a.heat:a.step===4?0:.65)
 if(i===0&&a.phase==='reel')stage.style.setProperty('--tension',Math.round(100*a.tension)+'%')
 stage.classList.toggle('reeling',a.phase==='reel')
 stage.classList.toggle('ready',ready)
 stage.classList.toggle('waiting',i===0&&a.phase==='waiting')
 stage.classList.toggle('cool',i===4&&a.step===4)
 const trust=i===6
 const p=trust?Math.min(3,a.step):a.step
 const status=finished(a)?a.phase==='won'?(trust?'Trust earned':'Success'):'Try again':!running?text:trust?['Approach','Offer food','Reassure'][p]+' · '+('♥'.repeat(p)+'♡'.repeat(3-p)):text
 const cue=stage.querySelector('.cue')
 if(cue.textContent!==status)cue.textContent=status
 if(stage.getAttribute('aria-label')!==text+' in scene')stage.setAttribute('aria-label',text+' in scene')
 if(a.feedbackSerial&&session.flash!==a.feedbackSerial){
  session.flash=a.feedbackSerial
  const bad=a.feedbackKind==='miss',serial=a.feedbackSerial
  stage.classList.toggle('missed',bad)
  const spray=stage.querySelector('.spray')
  spray.replaceChildren()
  for(let n=0;n<10;n++){
   const el=document.createElement('i')
   el.style.cssText='--dx:'+Math.round(Math.cos(n*2.4)*(34+n*6))+'px;--dy:'+(-20-n*7)+'px;--delay:'+n*11+'ms'
   if(trust)el.textContent=bad?'!':'♥'
   spray.append(el)
  }
  setTimeout(()=>{if(session.flash===serial)stage.classList.remove('missed')},650)
 }
}
const lessons=[
 'Cast, wait for a bite and hook the fish. Alternate reeling and resting to keep tension green.',
 'Chop, add, wait for the pan, flip and serve. Follow each step in the green zone.',
 'Chop three times in the moving sweet spot. Watch for the new target after each strike.',
 'Strike the vein when pressure reaches green. Three clean hits release the ore.',
 'Heat the iron, hammer three times and quench before it cools. Aim for green.',
 'Swap neighboring fruit to make three in a row across or down. Setup swaps are allowed.',
 'Approach, offer food and reassure the stag. Wait until it is calm each time.'
]
const steps=[[],['Chop','Add ingredients','Check pan','Flip','Serve'],['Chop','Chop','Chop'],['Strike ore','Strike ore','Strike ore'],['Heat iron','Hammer','Hammer','Hammer','Quench'],[],['Approach','Offer food','Reassure']]
const memory=new Map()
export function progress(slot){
 const key='sarkoCCG.life.v1.'+slot
 try{const p=JSON.parse(localStorage.getItem(key));if(p?.xp?.length===7&&Array.isArray(p.recent))return p}catch{}
 return memory.get(key)||{xp:Array(7).fill(0),recent:[]}
}
export function credit(slot,t,id,trade){
 const key='sarkoCCG.life.v1.'+slot,p=progress(slot)
 if(t.result!=='won'||p.recent.includes(id)||level(p.xp[t.skill])+(trade===t.skill?3:0)<required[t.difficulty])return false
 p.points??=Array(7).fill(0)
 p.points[t.skill]+=t.difficulty+1
 const gain=earned(p.xp[t.skill],Math.min(t.difficulty,Math.floor(level(p.xp[t.skill])/3)))
 p.xp[t.skill]+=gain
 p.lastGain=gain
 p.recent=[id,...p.recent].slice(0,80)
 memory.set(key,p)
 try{localStorage.setItem(key,JSON.stringify(p))}catch{return 'temporary'}
 return true
}
const button=(action,text,css='',disabled=false)=>'<button data-do="'+action+'" class="'+css+'" '+(disabled?'disabled':'')+'>'+text+'</button>'
const label=(i,xp)=>'<b>'+SKILLS[i]+'</b><small>Level '+level(xp)+' · '+xp+' XP</small>'
function bar(xp){
 const lv=level(xp),target=lv<3?3:lv<6?6:Math.floor(lv/5)*5+5
 return '<div class="xpTrack"><progress max="'+threshold(target)+'" value="'+xp+'"></progress><small>'+xp+' / '+threshold(target)+' XP · '+(lv<3?'Medium':lv<6?'Hard':'Level '+target)+'</small></div>'
}
let pick=-1,key='',timer=null
export function selectSkill(i){pick=i}
export function resetLife(){key='';timer=null;pick=-1}
export function allowed(slot,code,trade){const i=Math.floor((code-300)/3);return code>=300&&code<=320&&level(progress(slot).xp[i])+(i===trade?3:0)>=required[code%3]}
export function lifePanel(t,{slot,id,mine,name,reward,fruitView,heroId=0,heroName="",selector="",trade=-1}){
 const free=!reward
 if(key!==id){pick=-1;key=id;timer=null}
 const i=t.skill??pick,heading=t.camp?name+' · Team camp':free?'Player '+slot:name+' · '+(t.step+1)+' / 3 · '+t.score+' '+reward
 const skip=free?button('lifeHome','All skills','bare'):button('lifeMove:-1',t.camp?'Back to battle':'Skip stop · keep rewards','bare')
 if(!mine)return '<div class="lifePane"><h2>'+name+' · Life skills</h2><div id="liveTrip">'+watchTrip(heroId,t)+'</div></div>'
 const saved=credit(slot,t,id,trade),p=progress(slot),xp=p.xp[i]
 const top='<div class="tag">'+heading+(free?' · '+heroName:'')+'</div>'
 if(i<0){
  return '<section class="lifePane">'+top+selector+'<h2>Choose a life skill</h2><div class="lifeGrid">'+SKILLS.map((s,k)=>button('lifePick:'+k,picture(heroId,k)+'<div>'+label(k,p.xp[k])+(trade===k?'<small>+3 specialty</small>':'')+(k===5?'<small>Fruit puzzle</small>':'')+'</div>')).join('')+'</div>'+
   (free?'<small>Progress saves on this device. Local games use each player’s number.</small>':skip)+'</section>'
 }
 const hero='<div class="lifeArt sceneCard">'+picture(heroId,i,t.result)+'<div>'+label(i,xp)+(trade===i?'<small>+3 specialty · Level '+(level(xp)+3)+'</small>':'')+'<small>'+(p.points?.[i]||0)+' skill points</small></div></div>'
 if(t.skill==null){
  const tiersUI=tiers.map((title,d)=>{
   const locked=level(xp)+(trade===i?3:0)<required[d],gain=earned(xp,Math.min(d,Math.floor(level(xp)/3)))
   return button('lifeMove:'+(300+3*i+d),title+'<small>'+(locked?'🔒 Level '+required[d]:'+'+(d+1)+' skill'+(gain?' · '+gain+' XP':'')+(i===5?' · '+(4-d)+' swaps':''))+'</small>',locked?'':'lifeOpen',locked)
  }).join('')
  return '<section class="lifePane">'+top+hero+bar(xp)+'<p>'+lessons[i]+'</p><div class="levels">'+tiersUI+'</div>'+button('lifePick:-1','Change skill','bare')+(free?'':skip)+'</section>'
 }
 if(t.result){
  timer=null
  const amount=p.lastGain||0,before=level(xp-amount),lv=level(xp)
  const unlock=before<3&&lv>=3?'Medium unlocked!':before<6&&lv>=6?'Hard unlocked!':''
  const result=t.result==='won'?'<h2>'+(amount?'Level up! · +'+amount+' XP':'Success!')+'</h2><p>+'+(t.difficulty+1)+' '+SKILLS[i]+' · Level '+(amount?before+' → ':'')+lv+(t.camp?'':free?'':' · +1 '+reward)+(t.prize?' · '+t.prize:'')+'</p>'+bar(xp)+'<strong>'+unlock+'</strong>':'<h2>Good try</h2><p>'+SKILLS[i]+' · No XP this time.</p>'
  return '<section class="lifePane">'+(i===5?'<div class="wisdomArt">'+hero+'</div>'+fruitView(t):top+hero)+result+(saved==='temporary'?'<p>Storage unavailable. Progress lasts for this visit.</p>':'')+'<div class="levels">'+(free?button('lifeAgain','Play again','gold')+button('lifeHome','All skills'):button('lifeMove:6',t.camp?'Back to camp':t.step===2?'Finish':'Next activity','gold'))+'</div></section>'
 }
 if(i===5)return '<section class="lifePane">'+top+'<div class="wisdomArt">'+hero+'</div>'+fruitView(t)+skip+'</section>'
 if(!timer)timer={hero:heroId,a:timedRound(t),trace:[],running:false}
 const current=timer
 if(typeof requestAnimationFrame==='function')requestAnimationFrame(()=>bindTimer(current))
 return '<section class="lifePane">'+top+'<div id="roundTimer"><strong>'+SKILLS[i]+' · '+tiers[t.difficulty]+' · <span id="lifeStep"></span></strong>'+
 '<button type="button" class="sceneCard actionScene" id="actionScene">'+picture(heroId,i)+'<i class="focusSpot"></i><span class="spray"></span><span class="cue"></span></button>'+
 '<div class="lifeMeter"><i id="lifeBand"></i><b id="lifeNeedle"></b></div><progress id="lifeCompletion" max="1" value="0"></progress>'+
 '<p id="lifeHint" role="status">'+lessons[i]+'</p><button id="lifeTap" class="gold wide">Start</button></div>'+skip+'</section>'
}
function bindTimer(session){
 const root=document.querySelector('#roundTimer')
 if(!root||timer!==session||root.dataset.bound)return
 root.dataset.bound='yes'
 const $=q=>root.querySelector(q),{a,trace}=session
 const tap=$('#lifeTap'),hint=$('#lifeHint'),step=$('#lifeStep'),bar=$('#lifeCompletion'),needle=$('#lifeNeedle'),band=$('#lifeBand')
 const fishing=a.skill===0,stage=$('#actionScene')
 function paint(){
  const pan=a.skill===1&&a.step===2
  const win=pan?{center:.63,width:.58}:timingWindow(a)
  const position=fishing?a.tension:pan?Math.min(a.time/(6+a.tier*.45),1):meter(a)
  const good=Math.abs(position-win.center)<=win.width/2
  band.style.left=(win.center-win.width/2)*100+'%'
  band.style.width=win.width*100+'%'
  needle.style.left=position*100+'%'
  tap.classList.toggle('onTarget',good&&session.running)
  const list=steps[a.skill]
  bar.value=fishing?a.progress:a.step/list.length
  const state=fishing?'Catch '+Math.floor(a.progress*100)+'%':Math.min(a.step+1,list.length)+' / '+list.length+' · '+a.misses+' / 3 misses'
  if(step.textContent!==state)step.textContent=state
  let text=fishing?({cast:'Cast line',waiting:'Wait for a bite…',bite:'Hook now!',reel:a.reel?'Rest':'Reel'})[a.phase]:list[a.step]
  let msg=a.feedback||lessons[a.skill]
  if(!session.running){text=fishing?'Cast line':'Start';msg=lessons[a.skill]}
  else if(fishing&&a.phase==='reel')msg=(a.reel?'Reeling · ':'Resting · ')+(position>win.center+win.width/2?'Rest to lower tension.':position<win.center-win.width/2?'Reel to raise tension.':'Keep tension in green.')
  else if(fishing&&a.phase==='waiting')msg='Wait until the fish bites before tapping again.'
  else if(pan)msg=good?'The pan is ready!':'Wait for the pan to heat.'
  else if(a.skill===6&&a.time<a.settle)msg='Give the stag time to settle.'
  if(finished(a)){
   text='Show result'
   msg=a.phase==='won'?['Fish caught!','Meal served!','Timber gathered!','Ore gathered!','Ingot forged!','','Trust earned!'][a.skill]:a.feedbackKind==='miss'?a.feedback:'This attempt is over.'
   if(a.phase==='won')bar.value=1
  }
  if(a.skill===6&&session.running&&!finished(a)&&good)msg=['The stag is calm. Step closer.','Hold out the apple now.','Gently stroke its forehead.'][a.step]
  if(session.running&&!finished(a)&&!fishing&&!pan&&a.skill!==6&&a.feedbackKind!=='miss'){
   msg=good?'Tap now to '+text.toLowerCase()+'.':a.skill===4&&a.step===4?'Quench in the green zone before the blade cools.':'Wait for the ring to turn green.'
  }
  if(!session.running&&!fishing)msg='Tap to start. Tap the scene when the ring turns green.'
  if(session.running&&(!session.sent||performance.now()-session.sent>500||finished(a))){
   session.sent=performance.now()
   document.dispatchEvent(new CustomEvent('lifeSample',{detail:{skill:a.skill,stage:a.step,phase:a.phase,progress:100*bar.value,meter:100*position,misses:a.misses,reel:a.reel}}))
  }
  renderAction(session,stage,good,text)
  if(tap.textContent!==text)tap.textContent=text
  if(hint.textContent!==msg)hint.textContent=msg
 }
 let last=performance.now(),debt=0
 function frame(now){
  if(!root.isConnected||session!==timer)return
  if(session.running&&!document.hidden){
   debt+=Math.min(150,now-last)
   while(debt>=50&&!finished(a)){stepTimer(a);debt-=50}
   paint()
  }
  last=now
  if(!finished(a))requestAnimationFrame(frame)
 }
 stage.onclick=tap.onclick=()=>{
  if(finished(a)){root.dispatchEvent(new CustomEvent('lifeSubmit',{bubbles:true,detail:[...trace,a.ticks||0]}));return}
  if(!session.running){session.running=true;if(!fishing){paint();return}}
  if(trace.length>=160)return
  trace.push(a.ticks||0);actActivity(a);paint()
 }
 paint();requestAnimationFrame(frame)
}

export function thumbnail(hero,i){
 const [sheet,n]=frame(hero,i)
 return '<i aria-hidden="true" class="tradePic" style="background-image:url('+sheet+'.webp?v=canon);background-position:'+n%3*50+'% '+Math.floor(n/3)*50+'%"></i>'
}
export function watchTrip(hero,t,a={}){
 if(t.skill==null)return '<div class="watchChoices">'+SKILLS.map((name,i)=>'<div>'+thumbnail(hero,i)+name+'</div>').join('')+'</div><p>Choosing an activity…</p>'
 const i=t.skill
 const title='<b>'+SKILLS[i]+' · '+tiers[t.difficulty]+'</b>'
 if(i===5)return title+'<div class="watchFruit">'+t.tiles.map((v,k)=>'<span class="'+(t.win?.includes(k)?'matched':t.last?.includes(k)?'swapped':'')+'">'+['🍎','🍇','🍋','🍓','🥝','🍊'][v]+'</span>').join('')+'</div>'+(t.result||t.moves+' swaps left')
 const phase=t.result||a.phase
 const stage={phase,step:a.stage||0,reel:a.reel,time:0,settle:1}
 const status=phase==='won'?'Success!':phase==='lost'?'Try again':!phase?'Getting ready':i===0?({waiting:'Waiting for a bite',bite:'Bite!',cast:'Casting',reel:a.reel?'Reeling':'Resting'})[phase]:steps[i]?.[stage.step]
 return title+'<div class="lifeArt sceneCard"><i class="plate" style="'+coords(frame(hero,i,stage))+'"></i><b>'+(status||'Playing')+'</b></div>'+(a.meter!=null&&!t.result?'<div class="peerMeter"><i style="left:'+a.meter+'%"></i></div>':'')+'<progress max="100" value="'+(phase==='won'?100:a.progress||0)+'"></progress> '+(phase==='won'?100:a.progress||0)+'%'+(a.misses?' · Misses '+a.misses+'/3':'')
}
