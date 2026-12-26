import {SKILLS,tiers,threshold,earned,required,level,unlocked,timedRound,stepTimer,actActivity,finished,timingWindow,meter} from './life.js'
const symbols=['🎣','🍳','🪓','⛏️','⚒️','🍇','🦌']
const art=['Water','Hall','Earth','Thunder','Fire','Light','Earth']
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
export function credit(slot,t,id){
 const key='sarkoCCG.life.v1.'+slot,p=progress(slot)
 if(t.result!=='won'||p.recent.includes(id)||!unlocked(p.xp[t.skill],t.difficulty))return false
 p.points??=Array(7).fill(0)
 p.points[t.skill]+=t.difficulty+1
 const gain=earned(p.xp[t.skill],t.difficulty)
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
export function allowed(slot,code){return code>=300&&code<=320&&unlocked(progress(slot).xp[Math.floor((code-300)/3)],code%3)}
export function lifePanel(t,{slot,id,mine,name,reward,fruitView}){
 const free=!reward
 if(key!==id){pick=-1;key=id;timer=null}
 const i=t.skill??pick,heading=free?'Player '+slot:name+' · '+(t.step+1)+' / 3 · '+t.score+' '+reward
 const skip=free?button('lifeHome','All skills','bare'):button('lifeMove:-1','Skip stop · keep rewards','bare')
 if(!mine)return '<div class="lifePane"><h2>'+name+' · '+(t.skill==null?'Choosing a life skill':SKILLS[t.skill])+'</h2><p>Waiting for '+name+' to finish.</p></div>'
 const saved=credit(slot,t,id),p=progress(slot),xp=p.xp[i]
 const top='<div class="tag">'+heading+'</div>'
 if(i<0){
  return '<section class="lifePane">'+top+'<h2>Choose a life skill</h2><div class="lifeGrid">'+SKILLS.map((s,k)=>button('lifePick:'+k,'<span>'+symbols[k]+'</span><div>'+label(k,p.xp[k])+(k===5?'<small>Fruit puzzle</small>':'')+'</div>')).join('')+'</div>'+
   (free?'<small>Progress saves on this device. Local games use each player’s number.</small>':skip)+'</section>'
 }
 const hero='<div class="lifeArt" style="--life:url(firstlight-'+art[i]+'.webp)"><span>'+symbols[i]+'</span><div>'+label(i,xp)+'<small>'+(p.points?.[i]||0)+' skill points</small></div></div>'
 if(t.skill==null){
  const tiersUI=tiers.map((title,d)=>{
   const locked=!unlocked(xp,d)
   return button('lifeMove:'+(300+3*i+d),title+'<small>'+(locked?'🔒 Level '+required[d]:'+'+(d+1)+' skill'+(earned(xp,d)?' · '+earned(xp,d)+' XP':'')+(i===5?' · '+(4-d)+' swaps':''))+'</small>',locked?'':'lifeOpen',locked)
  }).join('')
  return '<section class="lifePane">'+top+hero+bar(xp)+'<p>'+lessons[i]+'</p><div class="levels">'+tiersUI+'</div>'+button('lifePick:-1','Change skill','bare')+(free?'':skip)+'</section>'
 }
 if(t.result){
  timer=null
  const amount=p.lastGain||0,before=level(xp-amount),lv=level(xp)
  const unlock=before<3&&lv>=3?'Medium unlocked!':before<6&&lv>=6?'Hard unlocked!':''
  const result=t.result==='won'?'<h2>'+(amount?'Level up! · +'+amount+' XP':'Success!')+'</h2><p>+'+(t.difficulty+1)+' '+SKILLS[i]+' · Level '+(amount?before+' → ':'')+lv+(free?'':' · +1 '+reward)+'</p>'+bar(xp)+'<strong>'+unlock+'</strong>':'<h2>Good try</h2><p>'+SKILLS[i]+' · No XP this time.</p>'
  return '<section class="lifePane">'+(i===5?fruitView(t):top+hero)+result+(saved==='temporary'?'<p>Storage unavailable. Progress lasts for this visit.</p>':'')+'<div class="levels">'+(free?button('lifeAgain','Play again','gold')+button('lifeHome','All skills'):button('lifeMove:6',t.step===2?'Finish':'Next activity','gold'))+'</div></section>'
 }
 if(i===5)return '<section class="lifePane">'+top+fruitView(t)+skip+'</section>'
 if(!timer)timer={a:timedRound(t),trace:[],running:false}
 const current=timer
 if(typeof requestAnimationFrame==='function')requestAnimationFrame(()=>bindTimer(current))
 return '<section class="lifePane">'+top+hero+'<div id="roundTimer"><strong>'+tiers[t.difficulty]+' · <span id="lifeStep"></span></strong>'+
 '<div class="lifeMeter"><i id="lifeBand"></i><b id="lifeNeedle"></b></div><progress id="lifeCompletion" max="1" value="0"></progress>'+
 '<p id="lifeHint" role="status">'+lessons[i]+'</p><button id="lifeTap" class="gold wide">Start</button></div>'+skip+'</section>'
}
function bindTimer(session){
 const root=document.querySelector('#roundTimer')
 if(!root||timer!==session)return
 const $=q=>root.querySelector(q),{a,trace}=session
 const tap=$('#lifeTap'),hint=$('#lifeHint'),step=$('#lifeStep'),bar=$('#lifeCompletion'),needle=$('#lifeNeedle'),band=$('#lifeBand')
 const fishing=a.skill===0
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
 tap.onclick=()=>{
  if(finished(a)){root.dispatchEvent(new CustomEvent('lifeSubmit',{bubbles:true,detail:[...trace,a.ticks||0]}));return}
  if(!session.running){session.running=true;if(!fishing){paint();return}}
  if(trace.length>=160)return
  trace.push(a.ticks||0);actActivity(a);paint()
 }
 paint();requestAnimationFrame(frame)
}
