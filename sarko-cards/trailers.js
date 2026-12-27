import {perform,prepareMotion} from './effects.js'

import {lessons} from './lesson.js'

// Recording IDs follow the order used by cast-recordings.mjs.
const lines=Object.values(lessons).flat()
const chessShots=[0,0,0,0,1,1,2,2,2,1,3,4,4,2]
const chessLabels=['','','','Captain + skill','Find Hailey','Rank up ★','Back row','Volley or Bulwark','Focus · Forge','Freeze · Interest','Scout · Battle / Ready','Boss every 3 rounds','12 rounds','Back row!']

// Five beats per short. These are isolated demonstrations, never game actions.
export const films={
 'First battle':[
 ['Rescue','The wolf is coming','Tap Play solo. Choose a hero and a skill if asked. Tap Start battle.','Play solo','pick'],
 ['Light','Follow the gold ring','When it’s your turn, tap Strike to take hearts from the wolf.','Strike','strike'],
 ['Shadow','Watch the red number','A big hit is coming! Tap Guard to block damage.','Guard','guard'],
 ['Water','Help a friend','Tap Use item, choose a meal or balm, then pick a hero. Give item saves it for their turn.','Use item','heal'],
 ['Light','Finish the fight','Bring the enemy to zero hearts before it can hit back.','Strike','finish']],
 'Auto Chess':[
 ['Hall','Build your squad','Choose Auto Chess, a captain and a skill. Tap Start battle.','Auto Chess','captain'],
 ['Earth','Spend your gold','Tap Hire under a fighter. A second copy raises their rank.','Hire · 1','hire'],
 ['Earth','Protect your archer','Tap Hailey, then a glowing back tile. Keep Isaac in front.','Back row','place'],
 ['Earth','Let them fight','Tap Ready when sharing, or Battle online. Your squad fights automatically.','Battle','volley'],
 ['Fire','Win the tournament','Win rounds for points. The highest score after 12 rounds wins.','Win   +3 points','boss']],
 'Play together':[
 ['Hall','Gather your friends','Choose Local to pass one device. On separate devices, choose Online → Host a game → Open a table.','Open a table','host'],
 ['Hall','Take a seat','Online, tap Join on an open chair. Locally, select the number of players.','＋ Join','join'],
 ['Light','Choose your hero','Choose heroes in player order on one device. Online, pick a hero and tap Ready.','Ready','pair'],
 ['Hall','Start together','Tap Start battle locally. Online, the host taps Start game once everyone is ready.','Start game','ready'],
 ['Light','Take turns','Pass to the player shown. Tap I’m ready to reveal your move.','Pass the phone','cheer']],
 Survival:[
 ['Rescue','Survive the waves','Choose Local or Online, then Survival. Keep your team standing.','Survival','pick'],
 ['Light','Save your hearts','Health carries over. Heal a hurt friend when you can.','Use item','heal'],
 ['Thunder','Vote for a boss','Every fifth wave brings a boss. Pick one together.','1×     2×     3×','vote'],
 ['Fire','Risk or reward?','Twice the boss health means twice the team bonus. Start with 1×.','2× health · 2× bonus','boss'],
 ['Light','Back on your feet','Beat the boss to bring fallen friends back. Pick a reward and keep going.','Pick a reward','pair']],
 Campaign:[
 ['Hall','The Dragon King','Choose Campaign and a difficulty. Finish the story in one sitting.','Easy','captain'],
 ['Shadow','Follow the story','Tap Story to reread a scene. Take turns across ten encounters, from training to the Dragon King.','Story','strike'],
 ['Earth','Grow stronger','After a win, choose a bonus for the rest of your journey.','More health','pair'],
 ['Snow','Choose a road','Vote at camp. Your route changes who you fight and the bonus you earn.','Vote','path'],
 ['Fire','Face the king','Defeat Malachar and Rex Draconum to restore First Light.','Chapter 5','king']],
 Challenge:[
 ['Thunder','One boss. One battle.','Choose Challenge, then pick the guardian you want to face.','Challenge','vote'],
 ['Earth','Read the warning','Watch the enemy move below the boss. A team hit hurts your friends too.','Hits team','boss'],
 ['Water','Make an opening','Block the entire attack or dodge it to create an opening.','Guard','guard'],
 ['Fire','Strike now','When you see Opening, your next damaging hit gets three extra damage.','Opening +3','boss'],
 ['Light','Keep everyone safe','Defeat the guardian before your last hero falls.','Victory','finish']],
 Duel:[
 ['Hall','Face a friend','Choose Duel. Each player picks one hero.','Duel','pair'],
 ['Water','Take turns','Player two starts with two shields. Break through to take hearts.','Strike','duel'],
 ['Snow','Read their defense','Guard reduces the next hit. A successful dodge avoids it.','Guard','duelGuard'],
 ['Thunder','Fight to the finish','From turn 20, both heroes lose two hearts every two turns.','Sudden death','duel'],
 ['Light','Last hero standing','Win by bringing your rival to zero hearts while you stay up.','Victory','duelWin']]
}
export function showFilm({pic,beast,speakerArt,mode,sound,onSound,onDone}){
 const dialog=document.createElement('dialog')
 dialog.className='cinema';dialog.setAttribute('aria-label','How to play')
 const modes=Object.keys(films)
 let title=films[mode]?mode:modes[0],index=0,paused=false,done=false,timer,elapsed=0,stamp=0,cued=false
 const score=new Audio('guide-score.mp3'),voice=new Audio()
 score.loop=true
 score.volume=.13
 let fallback=false, readingTime, endedAt, generation=0
 const count=()=>lessons[title].length

 dialog.innerHTML='<div class="filmHead"><select aria-label="Choose a movie">'+modes.map(m=>'<option>'+m+'</option>').join('')+'</select><button data-f="sound"></button><button data-f="exit">Skip</button></div><div class="filmStage" aria-hidden="true"></div><div class="filmCopy" aria-live="polite"></div><div class="filmProgress"></div><div class="filmFoot"><button data-f="back">Back</button><button data-f="pause">Pause</button><button data-f="next">Next</button></div>'
 const $=s=>dialog.querySelector(s),stage=$('.filmStage'),select=$('select')
 document.body.append(dialog);dialog.showModal();select.value=title
 const control=k=>$('[data-f="'+k+'"]')
 function audio(){
  control('sound').textContent=sound?'Mute':'Unmute'
  voice.muted=!sound
  if(paused||done){score.pause();voice.pause();return}
  if(sound)score.play().catch(()=>{})
  else score.pause()
  if(!voice.ended&&voice.paused){
   const id=generation
   voice.play().then(()=>{if(id===generation)fallback=false})
    .catch(()=>{if(id===generation&&!paused)fallback=true})
  }
 }
 function scene(){
  const line=lessons[title][index], [speaker,caption]=line
  const chess=title==='Auto Chess'
  const [map,,,prompt,kind]=films[title][chess?chessShots[index]:index]
  const label=chess?chessLabels[index]:prompt
  voice.src='voice/lesson-'+lines.indexOf(line)+'.mp3'
  readingTime=Math.max(4000,caption.split(/\s+/).length*390)
  fallback=false;endedAt=null
  const right={strike:13,guard:13,heal:1,finish:13,volley:13,boss:8,king:11,duel:1,duelGuard:1,duelWin:1,cheer:13}[kind]
  const rival=kind.startsWith('duel')||kind==='heal',left={finish:2,volley:7,boss:3,king:4,cheer:1}[kind]??0
  const shot=(id,cls)=>'<div class="filmActor '+cls+'">'+pic(id)+'</div>'
  prepareMotion(left)
  let art=''
  if(right!=null){
   art=shot(left,'lead')+'<div class="filmActor foeSide '+(rival?'human':'')+'">'+(rival?pic(right):beast(right))+'</div>'
   if(kind==='guard')art+='<b class="warningCue">Lunge · 5 damage</b>'
   if(kind==='volley')art+=shot(0,'tank')
  }else if(kind==='place'||kind==='hire'){
   art='<div class="filmGrid">'+Array.from({length:18},(_,j)=>'<div class="'+(j>=12?'goodTile':'')+'">'+(j===2?pic(0):j===8?pic(7):'')+'</div>').join('')+'</div>'
  }else if(['host','join','ready'].includes(kind)){
   art='<div class="filmSeats">'+pic(0)+(kind==='host'?'<b>Open</b>':pic(1))+'<b>Open</b><b>Open</b></div>'
  }else if(kind==='vote')art='<div class="filmSeats">'+[0,8,11].map(i=>beast(i)).join('')+'</div>'
  else if(kind==='pair')art=shot(0,'lead')+shot(1,'foeSide')
  else if(kind==='path')art=shot(6,'lead')+shot(3,'foeSide')
  else if(kind==='captain')art=shot(0,'lead')
  stage.className='filmStage shot-'+kind+(paused?' stillShot':'')
  if(!label||index===0)stage.innerHTML='<div class="filmSky" style="background-image:url(training.webp)"></div>'
  else stage.innerHTML='<div class="filmSky" style="background-image:url(firstlight-'+map+'.webp?v=book)"></div>'+art+'<strong class="filmTap">'+label+'</strong>'
  const upcoming=films[title][chess?chessShots[index+1]:index+1]
  if(upcoming){const preload=new Image();preload.src='firstlight-'+upcoming[0]+'.webp?v=book'}
  $('.filmCopy').innerHTML='<small>'+title+' · '+(index+1)+' / '+count()+'</small><h2>'+speakerArt(speaker)+speaker+'</h2><p>'+caption+'</p>'
  control('back').disabled=index===0
  control('next').textContent=index===count()-1?'Done':'Next'
  control('pause').textContent=paused?'Play':'Pause'
  cued=false
  if(right!=null&&label&&index!==0)stage.cue=()=>{
   const a=$('.lead'),b=$('.foeSide'),guard=kind==='guard'||kind==='duelGuard'
   if(kind==='cheer'){a.classList.add('filmCheer');return}
   const action={heal:'Heal',volley:'Arrow rain',boss:'Earthquake',king:'Twin',finish:'Resolute Strike'}[kind]||'Strike'
   perform(stage,guard?b:a,guard?a:b,guard?'Shield':action,{hero:guard?null:left,impact(){
    if(!a.isConnected||!dialog.open)return
    const badge=document.createElement('b')
    badge.className='filmHit'
    badge.textContent=guard?'Blocked':kind==='heal'?'+5 ♥':kind==='finish'||kind==='duelWin'?'Victory!':'−3 ♥'
    ;(guard?a:b).append(badge)
    if(kind==='finish'||kind==='duelWin')b.classList.add('vanquished')
   }})

  }
  else stage.cue=null
 }
 function tick(){
  if(paused||done||!dialog.open)return
  elapsed=performance.now()-stamp
  if(voice.ended&&endedAt===null)endedAt=elapsed
  const silent=fallback||voice.error||elapsed>readingTime+15000
  if(endedAt!==null?elapsed-endedAt>=350:silent&&elapsed>=readingTime){jump(index+1);return}
  const fraction=silent?elapsed/readingTime:voice.currentTime/(voice.duration||readingTime/1000)
  if(!cued&&elapsed>=1450){cued=true;stage.cue?.()}
  $('.filmProgress').style.setProperty('--pct',((index+Math.min(1,fraction))*100/count())+'%')
  timer=requestAnimationFrame(tick)
 }
 function jump(n){
  generation++
  cancelAnimationFrame(timer);voice.pause()
  if(n>=count()){
   done=true;audio();$('.filmProgress').style.setProperty('--pct','100%')
   control('next').textContent='Done';control('pause').textContent='Replay';return
  }
  done=false;index=Math.max(0,n);elapsed=0;stamp=performance.now()
  if(!index)score.currentTime=0
  $('.filmProgress').style.setProperty('--pct',(index*100/count())+'%')
  scene();audio();tick()
 }
 function hold(){
  paused=!paused;control('pause').textContent=paused?'Play':'Pause'
  dialog.classList.toggle('held',paused)
  if(paused&&elapsed<1150)stage.classList.add('stillShot')
  if(!paused)stage.classList.remove('stillShot')
  if(paused)voice.pause()
  cancelAnimationFrame(timer);stamp=performance.now()-elapsed;audio();tick()
 }
 const visibility=()=>{if(document.hidden&&!paused&&!done)hold()}
 document.addEventListener('visibilitychange',visibility)
 dialog.onclose=()=>{
  generation++;cancelAnimationFrame(timer);score.pause();voice.pause();dialog.remove()
  document.removeEventListener('visibilitychange',visibility);onDone()
 }
 select.onchange=()=>{title=select.value;paused=false;dialog.classList.remove('held');jump(0)}
 dialog.onclick=e=>{
  switch(e.target.dataset.f){
   case 'exit':dialog.close();break
   case 'next':if(index===count()-1)dialog.close();else jump(index+1);break
   case 'back':jump(index-1);break
   case 'pause':if(done)jump(0);else hold();break
   case 'sound':sound=!sound;onSound(sound);audio();break
  }
 }
 jump(0)
}

