import {campaignPages,chapters,chapterLabel} from './campaign.js'
import {thumbnail} from './life-view.js'
import {observeTable} from './watch.js'
import {startDraft,pickTrade,nextSeat,available as availableTrades,trades,specialtyText} from './specialties.js'
import {rand} from './game.js'
import {activeCamp,rankOf,leader,cache,catchTier,fish,grades,recipe,attackBoost,guardBoost,fruitRank,setTraining} from './camp.js'
import {canon,antagonists} from './canon.js'
import {signatures,dungeons,survivalCycle,heroPower,healAmount,weaponAttack,weapons,shieldBonus,cookingBonus,tameNeed,learned,skillLimit,canClimb} from './game.js'
import {lifePanel,progress,resetLife,selectSkill,allowed} from './life-view.js'
import {skillMove,level,tiers,SKILLS} from './life.js'
import {newTrip} from './fruit.js'
import {skillVoices,storyArt,encounters} from './story.js'
import {showFilm,films} from './trailers.js?v=cast46'
import {itemMotion,perform,prepareMotion,soundEnabled,duck} from './effects.js?v=town3'
import {drawBoard,resetBoard,input as formationInput} from './formation.js?v=together1'
import {adjacent} from './fruit.js'
import {continueRun,restoreHeroNames,upgradeTrip,skills,passives,blessing,computerMove,wild,weaponBonus,petPower,petName,odds,offering,combo,power,requiredAction,lessons,awards,heroes,bosses,monsters,fruit,cards,moves,start,act,legal,canLink,boss} from './game.js'
const $=q=>document.querySelector(q),view=$('#view'),panel=$('#panel')
const get=k=>{try{return localStorage.getItem('sarkoCCG.'+k)}catch{}}
const put=(k,v)=>{try{localStorage.setItem('sarkoCCG.'+k,v)}catch{}}
let nickname=''
const heroName=i=>heroes[i][0]
const face=i=>'<span role="img" aria-label="'+heroName(i)+'" class="face" style="--col:'+(i%4*100/3)+'%;--row:'+(i<4?0:100)+'%"></span>'
const avatar=i=>i==null?'':`<span class="avatar">${face(i)}</span>`
const who=i=>g?.party[i]?.cpu?'CPU '+g.party[i].name:room?.p[i]?.nickname||(online&&i===0?nickname:'')||'Player '+(i+1)
let difficulty='Easy',mode='Survival',size=1,pick=0,ids=[],room=null,g=null,page='',busy=false,index=0,ally=0,card=-1,united=false,msg,filter=1,online=false,serial=0,loading=false
const btn=(action,text,cls='',off=false)=>'<button data-do="'+action+'" class="'+cls+'" '+(off?'disabled':'')+'>'+text+'</button>'
const tag=t=>'<div class="tag">'+t+'</div>', box=t=>'<section class="box">'+t+'</section>', line=(a,b)=>'<div class="line">'+a+b+'</div>'
function pic(i,extra='',rank=2){
 return '<div role="img" aria-label="'+heroName(i)+'" class="portrait sprite hero'+i+' rank'+rank+'" style="--sheet:url(stride-'+i+'.webp?v=book);--x:0%;--y:0%;'+extra+'"></div>'
}
// Keep horns, crowns and wings within the uneven hand-painted atlas rows.
const beastRow=i=>i<12?[0,47.25,95.8][Math.floor(i/4)]:i>=24?[0,49.25,99][Math.floor(i%12/4)]:Math.floor(i%12/4)*50
const beast=(i,rank=2)=>'<div role="img" aria-label="'+petName(i)+'" class="foe sprite rank'+rank+'" style="--sheet:url(firstlight-'+['guardians','wilds','garden'][Math.floor(i/12)]+'.webp?v=book);--x:'+i%4*100/3+'%;--y:'+beastRow(i)+'%"></div>'
// The atlas mask follows the exact silhouette, including transparent wing and horn gaps.
const habitats=[
 ['canopy','#bafa67','#056957','leaf'],['hollow','#d4a2ff','#552291','moon'],
 ['quarry','#a0edff','#5852ce','bolt'],['briar','#fbd26e','#427335','thorn'],
 ['tide','#82faff','#006baf','wave'],['cinder','#ffc45a','#c03214','flame'],
 ['trial','#fff6bb','#b28a42','star'],['canyon','#ffb079','#9b3522','peak'],
 ['garden','#ffbcf3','#624597','bloom'],['frost','#e4fdff','#399dd2','ice'],
 ['cavern','#9affe4','#005268','gem'],['sanctuary','#fff1a3','#9b6a35','arch']
]
const crests={
 leaf:'M0 0Q-13-7 -1-17Q10-6 0 0L0-12Z',
 moon:'M4-16A8 8 0 1 0 6-3Q-5-6 4-16Z',
 bolt:'M2-19L-7-7H-1L-4 1L7-11H1Z',
 thorn:'M0 0L-10-9L-3-7L0-17L3-7L10-9Z',
 wave:'M-10-2Q-4-18 8-10Q0-10 3-5Q6-2 10-6Q6 3-10-2Z',
 flame:'M0 0Q-10-3-4-13L-2-7Q2-12 0-19Q13-4 0 0Z',
 star:'M0-19L2-11L9-9L2-7L0 0L-2-7L-9-9L-2-11Z',
 peak:'M-11 0L-3-14L1-7L5-12L12 0Z',
 bloom:'M0 0Q-14-2-9-10L-3-6L0-16L3-6L9-10Q14-2 0 0Z',
 ice:'M0 0L-5-11L0-19L5-11Z',gem:'M0 0L-6-6L-4-15L1-18L6-12L5-4Z',
 arch:'M-6 0V-10Q-5-14 0-17Q5-14 6-10V0H3V-10L0-13L-3-10V0Z'
}
function habitat(area,id){
 if(area)return Math.max(0,dungeons.findIndex(row=>row[0]===area.name))
 return [1,4,10,4,9,2,9,5,2,5,11,7,8][id]??-1
}
// Cell numbers across five 4x3 transparent sprite sheets, in dungeon pool order.
const packCells=[[0,1,2,3,4],[5,6,7,8,9],[10,11,12,13],[14,15,16,17,18],
 [19,20,21,22],[23,24,25,26],[42,43,44,45,46],[47,48,49,50],[51,52,53,54],
 [27,28,29,30,31],[32,33,34,35,36],[37,38,39,40,41]]
function regalia(id,zone,rank=2){
 if(!habitats[zone])return beast(id,rank)
 const [key,glow,shade,mark]=habitats[zone]
 const cell=packCells[zone][dungeons[zone][2].indexOf(id)]??(zone===0?({30:56,31:17})[id]:zone===7?({17:59,23:58})[id]:undefined)
 if(cell!=null){
  const gait=[15,22,29,31].includes(id)?'soar':[13,16,25,26,27,30,32].includes(id)?'prowl':[20,34,35].includes(id)?'hover':'stomp'
  return '<div role="img" aria-label="'+petName(id)+'" class="foe sprite nativePack '+gait+' '+key+' rank'+rank+'" style="--edge:'+glow+';--sheet:url(pack-'+Math.floor(cell/12)+'.webp);--x:'+cell%4*100/3+'%;--y:'+Math.floor(cell%12/4)*50+'%"></div>'
 }
 const sigil=crests[mark]
 const ring=[-62,-32,0,32,62].map((a,i)=>'<path d="'+sigil+'" transform="rotate('+a+' 50 54) translate(50 94) scale('+(i===2?.8:.54)+')"/>').join('')
 return beast(id,rank).replace('foe sprite','foe sprite attired '+key).replace('style="','style="--edge:'+glow+';--ink:'+shade+';').replace('</div>','<svg aria-hidden="true" viewBox="0 0 100 100" class="crest"><path d="M9 62Q50 119 91 62Q50 111 9 62Z"/>'+ring+'</svg></div>')
}
function scenery(zone){
 if(!habitats[zone])return ''
 const [key,glow,shade,mark]=habitats[zone]
 const hanging=[0,3,8].includes(zone)
 let border=''
 for(let i=0;i<23;i++){
  const x=4+i*18,depth=8+(i*17+zone*13)%33
  if(hanging)border+='<path d="M'+x+' -4q-9 12 0 '+depth+'" fill="none" stroke-width="1.4"/>'
  border+='<path d="'+crests[mark]+'" transform="translate('+x+' '+(hanging?depth-6:0)+') rotate('+(165+i*23%34)+') scale('+(hanging?.8:depth/19)+')"/>'
 }
 if([6,11].includes(zone))border='<path fill-rule="evenodd" d="M0 0H400V200H376V48Q200-26 24 48V200H0ZM5 170H18V55H5ZM382 170H395V55H382Z"/>'
 return '<svg aria-hidden="true" class="vault '+key+'" style="--edge:'+glow+';--ink:'+shade+'" viewBox="0 0 400 200" preserveAspectRatio="none">'+border+'</svg>'
}
function dungeonGuide(){
 return '<details><summary>Dungeon atlas · 9 Survival · 3 Campaign</summary><div class="biomeList">'+[...survivalCycle,6,7,8].map(zone=>{
  const [name,land,pool]=dungeons[zone]
  return '<section style="background-image:linear-gradient(#07111e45,#041122ef),url(firstlight-'+land+'.webp)">'+scenery(zone)+'<h3>'+name+'</h3><small>'+(survivalCycle.includes(zone)?'Survival':'Campaign')+' · '+signatures[zone]+'</small><div>'+pool.map(id=>'<div>'+regalia(id,zone)+'<small>'+petName(id)+'</small></div>').join('')+'</div></section>'
 }).join('')+'</div></details>'
}
const lightNames=['Dawn Wolf','River King','Stoneheart','Pearl Oracle','Snowguard','Sky Herald','Icewing','Sunmane','Golden Colossus','Suncrest Stag','Dawn Guardian','Crowned Tiger & Dragon','Royal Panther','Silver Wolf','Blossom Stag','Cloudwing','Golden Stalker','Rockwarden','Brighttusk','Honeyclaw','Brightcap','Jewelback','Spirit of Hope','Stonehide','Evergreen Guardian','Wolf of Grace','Radiant Alpha','Faithful Wolf','Golden Sentinel','Garden Dragon','Restored Lion','Silent Watcher','Golden Serpent','Canopy Guardian','Living Stone','Root of Life']
function lightPet(i){
 return beast(i).replace('foe sprite','foe sprite lightPet').replace('aria-label="'+petName(i)+'"','aria-label="'+lightNames[i]+' · Pet of the Light"')
}
let revealed=0,showingRoll=false,storyKey=''
function revealPet(x){
 const id=x.tame.foe
 showingRoll=true
 const result=tag(x.name+' · Tame '+petName(id))+'<div class="row" style="justify-content:center">'+die(x.roll)+'<b>Rolled '+x.roll+' · Needed '+x.tame.need+'+</b></div>'
 view.innerHTML='<section class="handoff redeemed">'+result+
 (x.tame.won?'<h2>Success · Pet of the Light</h2><div class="changePet">'+beast(id)+lightPet(id)+'</div><h2>'+lightNames[id]+'</h2><strong>'+petPower(id,1).name+'</strong><p>'+petDetail(id)+'</p>':
 '<h2>Missed</h2>'+beast(id)+'<p>'+(id<13?'The boss escaped.':'The creature resisted.')+(x.tame.spent?' Your offerings were spent.':'')+'</p>')+btn('acceptPet','Continue','gold')+'</section>'
 scrollTo(0,0)
}
function die(n){return '<span class="die" aria-label="Rolled '+n+'">'+Array.from({length:9},(_,i)=>'<i class="'+(['','4','08','048','0268','02468','023568'][n].includes(i)?'pip':'')+'"></i>').join('')+'</span>'}
function toast(t){clearTimeout(msg);$('#notice').textContent=t;msg=setTimeout(()=>$('#notice').textContent='',4500)}
function show(t){panel.innerHTML=t;if(!panel.open)panel.showModal()}

const track=$('#track')
const voice=new Audio()
const callout=new Audio()
const battleLines=['Let the light heal ya!','Marked! Take the shot!','Stand back! My turn!','Behind my shield!','Hold the line!','One shot. Right on target.','Light, guide us home.','Stars, rain down!']
let spoken=-1,voiceOn=false,lineIndex=0,voiceEpoch=0
const sound=document.createElement('button')
sound.id='sound';sound.textContent='Sound off';$('header').insertBefore(sound,$('.options'))
sound.onclick=toggleSound
function speakerArt(name){
 const id=heroes.findIndex(h=>h[0]===name)
 if(id>=0)return avatar(id)
 if(name==='Rex'||name==='Malachar')return '<span class="avatar">'+beast(name==='Rex'?11:12)+'</span>'
 return ''
}
function caption(speaker='',words=''){
 const sub=$('#caption')
 if(!sub)return
 sub.replaceChildren()
 if(words){
  sub.innerHTML=speakerArt(speaker)
  const text=document.createElement('span')
  text.textContent=speaker+' · '+words
  sub.append(text)
 }
 duck(!!words)
 track.volume=words?.06:.22
}
function syncSound(){
 sound.textContent=voiceOn?'Mute':'Sound off'
 sound.setAttribute('aria-pressed',String(voiceOn))
 document.querySelectorAll('[data-do="voice"]').forEach(el=>el.textContent=voiceOn?'Mute':'Listen')
 track.muted=!voiceOn
 soundEnabled(voiceOn)
 if(!voiceOn){voiceEpoch++;voice.pause();callout.pause();caption()}
}
function toggleSound(){
 voiceOn=!voiceOn;syncSound()
 if(voiceOn&&spoken>=0){lineIndex=0;readLine()}
}
function stopVoice(){
 voiceEpoch++;spoken=-1;lineIndex=0
 voice.onended=voice.onplaying=voice.onerror=null
 voice.pause();callout.pause();caption()
}
function say(id){
 if(spoken===id)return
 stopVoice();spoken=id
 if(voiceOn)readLine()
}
function readLine(){
 const lines=spoken===31?[['page-rest','Narrator','The lantern dims, but hope remains. Rest, heroes. The road will be here when you return.']]:[]
 if(!voiceOn||!lines?.[lineIndex])return
 const [file,speaker,words]=lines[lineIndex],epoch=++voiceEpoch
 voice.onplaying=()=>{if(voiceEpoch===epoch)caption(speaker,words)}
 voice.onwaiting=()=>{if(voiceEpoch===epoch)caption()}
 voice.onended=()=>{if(voiceEpoch===epoch){caption();lineIndex++;readLine()}}
 const unavailable=()=>{if(voiceEpoch===epoch){caption();toast('Voice unavailable. Read the dialogue in Battle details.');voiceEpoch++}}
 voice.onerror=unavailable
 voice.src='voice/'+file+'.mp3'
 voice.play().catch(unavailable)
}
function battleVoice(id){
 if(!voiceOn||drawer==='story'||!skillVoices[id])return
 stopVoice()
 const epoch=voiceEpoch
 callout.onplaying=()=>{if(epoch===voiceEpoch&&voice.paused)caption(heroes[id][0],skillVoices[id][1])}
 callout.onended=callout.onerror=()=>{if(epoch===voiceEpoch&&voice.paused)caption()}
 callout.src='voice/'+skillVoices[id][0]
 callout.play().catch(()=>{})
}
films.Campaign[0]=['Hall','The Dragon King','This is a guide. Close it and tap Play Campaign to choose a difficulty.','Easy · Medium · Hard','captain']
films['First battle'][0][2]='Close this guide and tap Solo Survival. Pick a hero and one of four skills. Tap Start battle.'
films['First battle'][0][3]='Solo Survival'
function movie(feature){
 if(panel.open)panel.close()
 const musicPlaying=!track.paused
 if(musicPlaying)track.pause()
 const narration=!voice.paused
 if(narration)voice.pause()
 callout.pause()
 showFilm({pic,beast,speakerArt,mode:feature||((page==='home'||mode==='Learn')?'First battle':mode),
  sound:voiceOn,onSound:soundEnabled,onDone(){
   soundEnabled(voiceOn)
   if(musicPlaying)track.play().catch(()=>{})
   if(narration&&voiceOn&&g?.story)voice.play().catch(()=>{})
  }})
}
function help(){if(g?.chess)return show(line(tag('Auto Chess'),btn('close','Close ×'))+lessons('Auto Chess').map(x=>'<h3>'+x[0]+'</h3><p>'+x[3]+'</p>').join(''));show(line(tag('Field guide'),btn('close','Close ×'))+'<h2>Use items, then act.</h2><p>Bosses get tougher as you advance. The team still earns the listed bonus. After each monster victory, everyone can answer a different Bible question for a personal stat. Choose a life skill at each stop. In Wisdom, swap fruit to make a line of three.</p><p>Start with two regular cards. When your turn starts you get exactly one random meal or item. Use or give as many items as you own. Gear starts on Auto. Tap Gear to change weapons, a shield or a Fruit. Waiz and Levi can carry two weapons. Sarko and Levi can carry a shield. Meals last one wave. Items and skill cards resolve once. Choose the matching action for a skill card. After each hero action, draw a regular card if below four regular cards. Give for later transfers the selected item to your teammate’s hand with the Give button. Monster kills let the finisher improve Strike, Guard or max HP for this run. Capturing does not earn that bonus. Empty decks reshuffle.</p><p>Choose one hero. Computer heroes fill groups of fewer than four in cooperative play. Once every living hero acts, everyone readies. A skill rests for the hero’s next turn. Damaging skills add your extra Attack, including weapons. Every 5 maximum HP above 10 adds 1 healing for the healer and the recipient. Self-heals count once. Living partners activate the bonus printed on the card. Use skills back to back with different heroes in one wave for +1 damage, or +3 with linked partners. Sarko grants shields instead. Choose a living portrait for support. Stew, balm and shield tonic go to that target before your action. Sarko and Naomi also block with their defense while healing. Shields absorb damage before bonus hearts and health. You can hold 8 shields.</p><p>Every action rolls a die. A six grants one shield on Strike, Guard or Skill. Dodge uses the roll to evade instead. Arrows point from attacker to target. A selected card highlights its required move. Green dice evade. A braced enemy reduces ordinary Strikes by 3, to a minimum of 1, and counters them for 2 extra damage. Guard against a brace, fully block or dodge to earn +3 on the next hit in Campaign, Challenge or Survival. A Strike spends a mark for +2 and bypasses a brace.</p><p><b>Strike</b> uses ATK plus weapon mastery. <b>Guard</b> blocks DEF and deals 1. <b>Dodge</b> rolls a die against your threshold. Success deals 3 and avoids the attack, failure deals 1. Defeating an enemy cancels its move. United Stand blocks 3 extra and adds 2 to a Guard counter once a wave with two living teammates.</p><p><b>Survival</b> carries health forward. Four regular waves, then a boss every fifth wave. Vote for a boss to win its team bonus. The front enemy attacks, gaining 1 damage per two waiting monsters up to 3. Bosses gain 1 damage at half health. Stalling increases damage. Boss victories revive and heal half maximum health, rounded up, and give each hero a reward. When the team can safely win with normal strikes, Challenge skips ten floors without rewards and ends ranked scoring.</p><p><b>Pets</b> Tame instead of attacking in Survival and Campaign. Roll with an empty bag or spend all remaining meals and items. At half health the target drops by one, at a quarter by two (minimum 2). A failed roll triggers the monster’s attack. Only the highest damage dealer can roll after a boss falls, starting at 5+. Beast Taming lowers the roll at levels 1 and 4. Cooking adds one temporary heart per level to stew up to six extra. First to reach tied damage wins. Catch a second pet and release one. Pets act before you. Specials rest for two of your own turns.</p><p><b>Campaign</b> is an online adventure for 1–8. Clear five chapters together. Learn a second active skill in the Hidden Garden and a third during Grace. Carry the whole team into Survival. Only a boss victory revives fallen heroes. Vote twice to choose your route. The first voter breaks ties. Only a full party knockout loses the fight. Finish in one session. Leaving closes the table.</p><p><b>Duel</b> pits two chosen heroes against each other. Guard or Dodge protects against the next turn. Player two starts with 2 shields. From turn 20, both lose 2 HP every two turns. Last standing wins.</p>'+btn('movie','Learn to play','gold'))}
async function api(op,data={}){
let r=await fetch('api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op,nickname,localSeat:room?.seat,id:room?.id,token:room?.token,...data}),signal:AbortSignal.timeout(9000)})
let result=await r.json();if(!r.ok)throw Object.assign(new Error(result.error),{status:r.status});return result}
async function resume(seat){
let {id,token,checkpoint}=seat
try{return await api('poll',{id,token})}
catch(e){
if(e.status!==404||!checkpoint)throw e
let recovered
try{recovered=await api('recover',{id,token,checkpoint})}catch(err){if(err.status===400)throw e;throw err}
toast('Survival restored • unranked')
return recovered
}}
// Keep one durable local tournament, separate from campaign and online seats.
function chessSave(){
 try{
  const s=JSON.parse(get('chessSave'))
  if(s?.chess&&!s.end&&s.mode==='Auto Chess'&&Number.isInteger(s.round)&&s.round>=1&&s.round<=12&&
    Array.isArray(s.party)&&s.party[s.seat]&&!s.party[s.seat].cpu&&s.party.every(h=>h.board?.length===23&&h.shop?.length===6))return s
 }catch{}
}
function saveChess(state){
 try{
  if(state.end){
   if(chessSave()?.seed===state.seed)localStorage.removeItem('sarkoCCG.chessSave')
   sessionStorage.removeItem('chessActive')
   return true
  }
  const data=JSON.stringify(state,(key,v)=>key==='deadline'||key==='remaining'||key==='serverClock'?undefined:v)
  localStorage.setItem('sarkoCCG.chessSave',data)
  sessionStorage.setItem('chessActive',state.seed)
  return true
 }catch{toast('Could not save Auto Chess. Check browser storage.');return false}
}
function restoreChess(s){
 resetBoard();holder=-1;online=false;room=null;size=s.people;mode=s.mode;tableType='local'
 s.timed=false;delete s.deadline;delete s.remaining;delete s.serverClock
 update(s);scrollTo(0,0);toast('Auto Chess resumed · Round '+s.round)
}
function chessSeat(){
 try{
  const seat=JSON.parse(get('chessSeat'))
  if(seat?.id&&seat.token&&seat.until>Date.now())return seat
 }catch{}
}
function saveLocal(state){
 if(state?.chess){saveChess(state);return}
 try{
  if(!state||state.end||state.chess)sessionStorage.removeItem('sarkoLocal')
  else sessionStorage.setItem('sarkoLocal',JSON.stringify({state,size}))
 }catch{}
}
function saveRoom(){try{
 if(room?.g?.chess){
  if(room.g.end)forgetChessSeat(room.id)
  else put('chessSeat',JSON.stringify({id:room.id,token:room.token,until:Date.now()+3600000}))
 }
 sessionStorage.setItem('sarkoSeat',room?JSON.stringify({id:room.id,token:room.token,checkpoint:room.checkpoint}):'')}catch{}}
function forgetChessSeat(id){
 if(chessSeat()?.id===id)put('chessSeat','')
}
function guildTable(t,inside=false){
 const name=t.title+' · '+t.mode+(t.mode==='Campaign'?' · '+t.difficulty:'')
 const seats=Array.from({length:t.size},(_,i)=>{
  const p=t.p[i]
  if(!p&&!inside)return btn('join:'+t.id,'<span aria-hidden="true">＋</span>Join','openSeat')
  if(!p)return '<div class="waitingSeat">Open</div>'
  const id=p.hero??p.ids?.[0]??(inside&&t.seat===i?ids[0]:p.preview)
  return '<div class="guest">'+(id!=null?avatar(id):'<span>♛</span>')+'<b>'+(i===0?'♛ ':'')+p.nickname+'</b>'+(inside?'<small>'+(p.ids.length?'✓ Ready':'Picking')+'</small>':'')+'</div>'
 }).join('')
 return '<section class="tableCard"><div class="line"><strong>'+name+'</strong><span>'+t.p.length+'/'+t.size+'</span></div><div class="chairs" style="--seats:'+Math.min(t.size,4)+'">'+seats+'</div></section>'
}
const sharing=()=>online&&room?.locals?.length>1
let localCount=1,hosting=false,tableType='',holder=-1
function setup(local){
 const modes=['Survival','Campaign','Challenge','Duel','Auto Chess']
 const options=modes.map((m,i)=>btn('mode:'+m,gem([1,3,0,2,3][i])+(m==='Campaign'?'Card campaign':m),mode===m?'picked':'')).join('')
 const seats=mode==='Duel'?'<b>2 players</b>':'<label>Players <select id="players">'+Array.from({length:local?8:7},(_,i)=>i+(local?1:2)).map(n=>'<option value="'+n+'" '+(size===n?'selected':'')+'>'+(n===1?'Solo':n)+'</option>').join('')+'</select></label>'
 const count=Math.min(localCount,Math.max(1,size-1))
 const mixed=local||mode==='Duel'?'':'<div class="line"><label>On this device <select id="localCount">'+Array.from({length:size-1},(_,i)=>'<option '+(count===i+1?'selected':'')+'>'+(i+1)+'</option>').join('')+'</select></label>'+tag((size-count)+' online seat'+(size-count===1?'':'s'))+'</div>'
 const campaign=mode==='Campaign'?tag('Campaign difficulty')+'<div class="group">'+['Easy','Medium','Hard'].map(d=>btn('difficulty:'+d,d,d===difficulty?'gold':'')).join(''):''
 const boss=mode==='Challenge'?'<select aria-label="Choose boss" id="pick">'+bosses.map((m,i)=>'<option value="'+i+'" '+(pick===i?'selected':'')+'>'+m+'</option>').join('')+'</select>':''
 return '<section class="tableSetup"><div class="choices">'+options+'</div>'+campaign+boss+
 '<div class="line">'+seats+btn('movie:'+mode,'▶ Watch '+mode,'bare')+'</div>'+mixed+
 (local?btn('local',size===1?'Choose hero':'Choose heroes','gold wide'):'<div class="hallActions">'+btn('open','Open a table','gold')+btn('create','Private room')+'</div>')+'</section>'
}
function menu(){
 resetBoard();previousGear=null
 try{sessionStorage.removeItem('chessActive')}catch{}
 const saved=chessSave()
 stopScene();resetLife();if(drawer){drawer='';panel.close()}revealed=0;showingRoll=false;storyKey='';holder=-1;clearTimeout(cpuTimer);loadout={};document.body.style.removeProperty('--place');watchedTurn=0;callout.pause();stopVoice();if(mode==='Learn')mode='Survival';
saveLocal(null);page='home';g=null;room=null;saveRoom();serial++;ids=[];online=false
view.innerHTML='<div class="guildHome '+(tableType?'configured':'')+'"><section class="welcome">'+tag('SARKO')+'<h1>First Light</h1>'+btn('movie','▶ Watch guide','bare')+'</section>'+
 '<div class="hallBody">'+
 (!tableType&&saved?btn('resumeChess','Resume Auto Chess · Round '+saved.round,'gold wide'):'')+
 (!tableType&&chessSeat()?btn('resumeSeat','Reconnect to Auto Chess','wide'):'')+
 '<div class="hallActions devices">'+
 btn('type:local','Local<small>Pass one device</small>',tableType==='local'?'gold':'host')+
 btn('type:online','Online<small>Host or join · shared seats</small>',tableType==='online'?'gold':'host')+'</div>'+
 (tableType?btn('campaign','Play Campaign <small>Explore together · 1–4 heroes</small>','flEnter'):'')+
 (tableType==='local'?setup(true):tableType==='online'?
 '<label class="alias">Player name<input id="nickname" maxlength="14" placeholder="Guest" value="'+nickname+'"></label>'+
 '<div class="roomTabs">'+btn('lobby:join','Join a game',hosting?'':'picked')+btn('lobby:host','Host a game',hosting?'picked':'')+'</div>'+
 (hosting?setup(false):'<div class="line"><h2>Join a table</h2>'+btn('refresh','Refresh','bare')+'</div><div id="tables" aria-live="polite">Looking for chairs…</div>'+
 '<details id="invite"><summary>Private invite</summary><div class="row"><input id="code" maxlength="8" placeholder="Room code" aria-label="Room code">'+btn('join','Join','gold')+'</div></details>'+
 '')+'<details><summary>Top runs</summary><section id="records"></section></details>':
 btn('explore','Explore First Light <small>Town & live battles</small>','flEnter')+'<div class="hallActions">'+btn('campaign','Play Campaign<small>Free roam · Solo or co-op</small>','gold')+btn('quickSolo','Solo Survival','host')+'</div>'+(!saved?btn('autochess','Auto Chess <small>Build a squad · 12 rounds</small>','flEnter acEnter'):''))+('<div class="pocketTools">'+btn('lifeHome',thumbnail(0,0)+'Life skills','lifeLink')+btn('library','Field guide','bare')+'</div>')+'</div></div>'
refresh()}
async function refresh(){if(loading||!$('#records'))return;loading=true;try{let {tables,scores,records}=await api('list');if(page!=='home'||!$('#records'))return;
let leaders=scores.filter(r=>r.size===size).slice(0,3),best=records?.[size]||{}
$('#records').innerHTML=line(tag('♛ Top runs • '+(size===1?'Solo':size+' players')),btn('scores','All ranks','bare'))+
(leaders.map(r=>line('<b>#'+(1+leaders.findIndex(v=>r.waves===v.waves&&r.kills===v.kills))+' '+r.title+'</b>',r.waves+' waves + '+r.kills)).join('')||'<small>Clear an enemy in Survival to set the first record.</small>')+
'<div class="podium">'+['damage','help','plans'].map((k,i)=>'<div>'+tag(['Damage','Aid','Tactics'][i])+'<b>'+(best[k]?.value??'—')+'</b><small>'+(best[k]?.hero||'Open')+'</small></div>').join('')+'</div><small>Server session · Your device best '+Math.floor((+get('best'+size)||0)/100000)+' waves</small>'
let avail=tables.sort((a,b)=>Number(b.mode===mode&&b.size===size)-Number(a.mode===mode&&a.size===size))
const tablesView=$('#tables')
if(!tablesView)return
const html=avail.map(t=>guildTable(t)).join('')||'<p class="emptyTable">No open chairs yet. Open a public table for friends to join.</p>'
if(tablesView.innerHTML!==html)tablesView.innerHTML=html}
catch{if($('#tables'))$('#tables').textContent='Lobby offline. Local play still works.'}finally{loading=false}}
let loadout={}
function showDraft(){
 const d=g.draft,seat=nextSeat(g),h=g.party[seat],mine=!online||seat===room.seat
 const options=availableTrades(g)
 const order=d.order.map((id,n)=>{
  const p=g.party[id],rolls=d.rolls[id]
  return '<div class="draftSeat '+(id===seat?'nextPick':'')+'">'+face(p.id)+'<div><b>'+p.name+'</b><small>'+(id>=g.people?'CPU':who(id))+'</small></div>'+
   (rolls.length?'<span title="Highest roll goes first">'+rolls.join(' → ')+'</span>':'')+
   '<strong>'+(p.trade!=null?SKILLS[p.trade]:id===seat?'Picking':id>=g.people?'Last':'#'+(n+1))+'</strong></div>'
 }).join('')
 const choices=SKILLS.map((name,k)=>{
  const owner=g.party.find(x=>x.trade===k),locked=!options.includes(k)
  return btn('specialty:'+k,thumbnail(h.id,k)+'<b>'+name+'</b><span>'+(locked?owner.name:'Lv '+rankOf(h,k)+' → '+(rankOf(h,k)+3))+'</span><strong>'+trades[k][0]+'</strong><small>'+specialtyText(k,g.chess)+'</small>','',!mine||locked)
 }).join('')
 view.innerHTML='<section class="draftPanel">'+line(tag('Life skills · '+(d.pick+1)+' / '+g.people),btn('home','Leave','bare'))+
 '<h2>'+(mine?h.name+' · Choose your specialty':'Waiting for '+who(seat)+' · '+h.name)+'</h2><p>+3 levels and a passive for this run. Your earned XP stays separate.</p>'+
 '<div class="draftBody"><aside>'+order+'<p>'+(g.people>1?'Highest roll picks first. Ties reroll. ':'')+(g.chess?'Rival squads can choose the same skill.':'One of each per team.'+(g.people>7?' Pick freely after all seven are taken.':''))+' CPUs pick last.</p></aside><div class="draftSkills">'+choices+'</div></div></section>'
}
function training(id,locked){
let hero=heroes[id],buddy=heroName(hero[5]),choice=loadout[id]
const intro=mode==='Auto Chess'
 ?tag(hero[0]+' • Captain')+'<p>Gain 2 energy per strike and 1 when hit. Cast automatically at 4 energy.</p>'
 :tag(heroName(id)+' • Passive')+'<p>'+passives[id]+' +1 · +2 with '+buddy+' standing</p>'
return box(intro+'<h3 id="powers-'+id+'">'+(locked?(choice==null?'Active skills':'Locked · '+skills[id][choice][0]):'Choose '+heroName(id)+'’s active skill')+'</h3><small>Pick 1 of 4 · '+(mode==='Auto Chess'?'':'One turn cooldown · ')+'Partner bonus with '+buddy+'</small>'+'<div class="powers">'+skills[id].map(([name,desc],j)=>btn('ability:'+id+'-'+j,heroSkill(id,j)+'<b>'+(j===choice?'✓ ':'')+name+'</b><small>'+desc+'</small>',j===choice?'picked':'',!!locked)).join('')+'</div>')
}
function choose(){
if(page!=='pick')scrollTo(0,0)
page='pick';let need=mode==='Learn'?4:online?1:size,other=room?.p.flatMap((p,i)=>i===room.seat?[]:p.ids)||[],locked=room?.p[room.seat].ids.length
const groupSkills=ids.length>1
view.innerHTML=line(tag(mode+(mode==='Campaign'?' • '+(room?.difficulty||difficulty):'')+' • '+(online?room.title:'Local table')),btn('home','Leave'))+
(online&&size>1?box(line('<div>'+tag(room.open?'Public table':'Invite code')+'<b class="big">'+room.id+'</b></div>',btn('copy','Copy invite'))+guildTable(room,true)+(room.seat===0&&mode!=='Duel'?'<details><summary>Change table size</summary><div class="group">'+[2,3,4,5,6,7,8].map(n=>btn('resize:'+n,n,n===size?'picked':'',n<room.p.length)).join('')+'</div></details>':'')+line(locked?btn('unready','Change hero'):'',room.seat===0?btn('begin','Start game','gold',(room.open?room.p.length<2:room.p.length!==size)||room.p.some(x=>!x.ids.length)):'Waiting for host to start')):'')+
(sharing()?tag('On this device · '+room.p[room.seat].nickname+' · Profile '+(room.seat+1))+(locked?room.locals.slice(1).map(i=>btn('repick:'+i,'Change Player '+(i+1),'bare')).join(''):''):'')+
'<h2>'+(locked?'Waiting for the party':need===1?'Choose your hero':ids.length===need?'Your team':'Player '+(ids.length+1)+' · Choose your hero')+'</h2><p>'+(locked?'You’re ready. '+(room.open?'The host can start with two or more ready players.':'The host starts when everyone is ready.')+'':online&&size>1?'Each player chooses one unique hero.':'Tap a card to add or remove it. '+(size>1?'Select in player order.':mode==='Learn'?'Choose partners to activate their bonuses.':mode==='Auto Chess'?'Choose your captain, then a life skill.':'Pick one hero. Three computer heroes will join.'))+'</p>'+
'<div class="grid heroPick">'+heroes.map((h,i)=>btn('hero:'+i,face(i)+'<strong>'+(groupSkills&&ids.includes(i)?(ids.indexOf(i)+1)+' · ':'')+heroName(i)+'</strong><small>'+'Partner · '+heroName(h[5])+' · '+h[1]+' HP</small><small>'+(other.includes(i)?'Taken':ids.includes(i)?'✓ '+(ids.indexOf(i)+1)+' • ':'')+h[8]+'</small>','card '+(ids.includes(i)?'picked':''),other.includes(i)||locked)).join('')+'</div>'+ids.map(i=>loadout[i]==null?training(i,locked):btn('reselect:'+i,heroes[i][0]+' · '+skills[i][loadout[i]][0]+(locked?'':' · Change'),'wide',locked)).join('')+'<div class="line gap"><div>'+tag('Selected • '+ids.length+' / '+need)+'<p class="teamNames">'+ids.map((x,j)=>(!online&&size>1?'P'+(j+1)+' · ':'')+heroes[x][0]+(ids.concat(other).includes(heroes[x][5])?' ✦':'')).join(' · ')+'</p></div>'+btn('go',online&&size>1?'Ready':'Start battle','gold',ids.length!==need||locked||mode!=='Learn'&&ids.some(x=>loadout[x]==null))+'</div>'}
function tokens(h){return '<div class="tokens">'+Array.from({length:Math.floor(h.hp/5)},()=>'<span class="heart five">♥<i>5</i></span>').join('')+'<span class="heart">♥</span>'.repeat(h.hp%5)+(h.bonus?'<span class="heart green">♥<i>'+h.bonus+'</i></span>':'')+'<b>'+h.hp+'/'+h.max+'</b> <span class="blue">'+(h.shield?'⛨ '+h.shield:'')+'</span></div>'}
function gem(i){return '<span class="gem" style="--gx:'+i%4*100/3+'%;--gy:'+(i<4?0:100)+'%"></span>'}
function icon(k){
const shapes={
Strike:'M5 4l7 3 21 21-5 5L7 12z M21 36l15-15 M31 31l10 10 M38 44l6-6',
Guard:'M24 3Q14 10 6 9v12q0 14 18 23 18-9 18-23V9Q34 10 24 3z M24 11v24 M14 20h20',
Dodge:'M4 19l10-11h15L18 19h10L10 39l5-14H4 M31 13h12M32 22h7M25 31h12',
Skill:'M24 2l5 15 15 7-15 5-5 17-5-17-15-5 15-7z M8 8l4 4m24 24 4 4M8 40l4-4m24-24 4-4',
Fruit:'M24 42C5 28 3 8 24 15 45 8 43 28 24 42z M24 15Q24 3 38 4Q34 14 24 15z',
Item:'M17 5h14v7h-3v6c19 12 10 25-4 25S1 30 20 18v-6h-3z M17 31h14m-7-7v14',
Meal:'M4 22h40Q41 41 24 41T4 22z M14 15q6-4 0-10m10 10q6-4 0-10m10 10q6-4 0-10'}
return '<svg aria-hidden="true" class="glyph" viewBox="0 0 48 48"><path d="'+shapes[k]+'"/></svg>'
}
function damageSummary(x){
return x.frames.filter(f=>['enemy','Strike','Guard','Dodge','skill','evade'].includes(f.fx)).map(f=>'<span class="'+(f.fx==='enemy'||f.fx==='evade'?'received':'dealt')+'">'+f.source.name+' → '+f.dest.name+' · '+Math.max(0,f.dest.hp-f.after)+' damage</span>').join('')
}
function report(x){
return '<div class="receipt" role="status">'+(x.supply?itemPic(x.used):x.pet!=null?lightPet(x.pet):x.tame?.won?lightPet(x.tame.foe):die(x.roll))+'<div>'+tag((size>1?who(x.seat)+' · ':'')+x.name+' • '+x.action+(x.supply?'':x.pet!=null?' • '+lightNames[x.pet]:' • Rolled '+x.roll))+damageSummary(x)+'<b>'+x.outcome+'</b>'+(x.card?' · '+x.card:'')+x.lines.map(l=>'<div>'+l+'</div>').join('')+'</div></div>'
}
const compact=matchMedia('(max-width:760px), (max-height:500px)')
let giving=false
const options=$('.options')
document.addEventListener('click',ev=>{
 if(!ev.target.closest('.options summary'))options.open=false
})
const symbols=[4,2,27,61,10,51,45,50,64,17,9,57,68,33,41,49,44,46,66,31,5,6,7,69,65,1,26,12,13,14,15,70,60,38,62,47,63,36,55,37,58,18,34,19,25,59,35,39,22,21,43,30,11,67,42,53,29,23,54,20,52,3]
const skillArt=i=>'<img alt="" class="sigil" src="Skill-'+(i>>3)+'-'+i%8+'.png">'
const heroSkill=(id,j=0)=>skillArt(symbols[id+j*8])
const petSkill=id=>skillArt(symbols[26+id])
const supplies=['<path fill="#cc7534" d="M7 31h50Q53 54 32 54T7 31"/><ellipse fill="#f5b947" cx="32" cy="31" rx="25" ry="7"/><path stroke="#fff3b9" fill="none" d="M18 23q-6-4 0-12M32 21q-5-5 0-14M45 22q-6-5 0-11"/><path stroke="#529a43" d="M23 30l7 3m8-4l6 2"/>','<path fill="#f8d797" d="M23 8h18v9H23z"/><path fill="#b53251" d="M25 17h14v8q14 6 11 22c-3 14-33 14-36 0q-3-16 11-22z"/><path fill="ivory" stroke="none" d="M29 29h6v7h7v6h-7v7h-6v-7h-7v-6h7z"/>']
const itemPic=id=>supplies[id-17]?'<svg class="sigil" viewBox="0 0 64 64" stroke="#ffda83" stroke-width="3">'+supplies[id-17]+'</svg>':skillArt([64,17,9,57,68,33,41,49,44,46,66,31,5,6,7,69,65,null,null,1,27,2,12,14][id]??(id===17?31:5))
const lands=['Earth','Snow','Water','Shadow','Light','Fire','Thunder']
const realm=id=>lands[[3,2,0,2,1,6,1,5,6,5,4,5,3,3,0,6,3,0,0,5,4,2,3,0,4,3,6,1,6,5,4,3,2,0,6,0][id]??0]
const land=id=>'url(firstlight-'+realm(id)+'.webp)'
function supplyList(h,render){
return h.hand.map((v,i)=>offering(v)&&h.hand.indexOf(v)!==i?'':render(v,i,h.hand.filter(x=>x===v).length)).join('')
}
function tile(i,j,reward=false,count=1){let c=cards[i],own=g?.party[index]?.id===i;return btn((reward?'prize:':'card:')+j,itemPic(i)+tag(own?'Matched +3':requiredAction(i)||c[1])+'<div>'+c[0]+(offering(i)&&count>1?' ×'+count:'')+'</div><small>'+(own?'Strike +3 for '+heroes[i][0]:detail(i))+'</small>',(i>=8&&i<17?'fruit ':i>=20?'skill ':'')+(card===j&&!reward?'picked':''))}
let watchedTurn=0

let cpuTimer,previousGear
function showGearChanges(state){
 const before=previousGear
 const slots=state.party.map(h=>[h.weapon,h.offhand,h.guardItem,h.fruit])
 previousGear={seed:state.seed,slots}
 if(before?.seed!==state.seed||!before||state.chess)return
 for(const [seat,gear] of slots.entries()){
  const id=gear.find((item,j)=>item>=0&&item!==before.slots[seat]?.[j])
  if(id==null)continue
  const hero=state.party[seat]
  requestAnimationFrame(()=>{
   if(g!==state||page!=='fight')return
   const row=drawer==='equipment'&&index===seat&&panel.querySelector('[data-worn="'+id+'"]')
   const target=row||view.querySelector('.field [data-unit="h'+hero.id+'"] .sprite')
   if(row)row.scrollIntoView({block:'nearest'})
   if(target)itemMotion(target,target,itemPic(id),id)
  })
 }
}
function update(newGame){
restoreHeroNames(newGame)
showGearChanges(newGame)
if(drawer==='story'&&currentScene?.boss!=null&&(newGame.end||!newGame.isBoss||newGame.foe?.id!==currentScene.boss||newGame.bossOffer||newGame.quiz)){stopScene();drawer='';panel.close()}
if(drawer&&drawer!=='story'){drawer='';panel.close()}
clearTimeout(cpuTimer)
if(!online)saveLocal(newGame)
if(newGame.draft&&!newGame.end){
 g=newGame;page='draft';index=nextSeat(g);showDraft();return
}
if(page==='draft')scrollTo(0,0)
if(!newGame.story&&newGame.last?.skill&&newGame.seq>watchedTurn)battleVoice(newGame.last.actor)
if(newGame.chess){stopVoice();g=newGame;page='fight';battle();return}
if(!online&&!newGame.end&&newGame.party[newGame.seat].cpu){
cpuTimer=setTimeout(function playCPU(){
 if(page!=='fight'||g!==newGame||online)return
 if(showingRoll||drawer==='story'&&panel.open){cpuTimer=setTimeout(playCPU,600);return}
 if(act(g,computerMove(g)))update(g)
},2300)
}if(!newGame.story&&spoken>=0)stopVoice();
g=newGame;index=g.seat;ally=index;giving=false;card=-1;united=false;page='fight'
if([0,6].includes(g.party[index].id)&&!g.duel)ally=g.party.filter(x=>x.hp).sort((x,y)=>(y.max-y.hp)-(x.max-x.hp))[0]?.slot??index
if(g.mode==='Survival'&&!g.expedition&&!g.unranked){let prev=Number(get('best'+size)||0),score=g.cleared*100000+g.kills;if(score>prev)put('best'+size,score)}
if(g.mode!=='Learn'&&g.last&&!g.last.tame&&g.seq>watchedTurn&&!reduced.matches&&$('.field')&&
  (passing()||g.end||g.growth||g.quiz||g.bossOffer||g.release||g.ballot||g.reward)&&(passing()||g.last.frames.some(f=>f.after===0))){
 const current=g,seq=g.seq
 watchedTurn=seq
 if(passing())view.querySelectorAll('#playDeck,details').forEach(el=>el.remove())
 view.querySelectorAll('button:not([data-do="home"])').forEach(b=>b.disabled=true)
 animateTurn(g.last)
 const count=Math.max(1,g.last.frames.length)
 setTimeout(()=>{if(page==='fight'&&g===current&&g.seq===seq)battle()},940+Math.min(820,1700/count)*(count-1))
 return
}
battle()
if(!showingRoll&&g.last&&g.seq>watchedTurn)animateTurn(g.last)
watchedTurn=g.seq||0
}
function dodgePreview(limit,guaranteed){
return '<div class="odds">'+[1,2,3,4,5,6].map(n=>'<span class="'+(guaranteed||n>=limit?'win':'miss')+'">'+die(n)+'</span>').join('')+'</div><small>'+(guaranteed?'Guaranteed':limit+'+')+' • Evade + hit 3<br>Miss • hit 1</small>'
}
function skillPreview(h,e,f){
let x=g.party[ally],link=canLink(g,h),marked=e.mark||h.hand[card]===21
let p=heroPower(g,h,x,marked,h.active,h.hand[card]),attack=p.hit,hp=p.hp+Number(f===12),sh=p.shield
let boost=combo(g,h)
if(attack)attack+=boost;else sh+=boost
let bits=[]
if(attack)bits.push('Hit '+(attack+Number(f===13)+(e.open?3:0)))
let roomHP=Math.max(0,x.max-x.hp-healAmount(h,x,h.hand[card]===18?4:h.hand[card]===17?2:0))
if(hp)bits.push(!roomHP?'Full HP':'+'+Math.min(hp,roomHP)+' ♥ '+x.name)
if(p.block)bits.push('Block '+p.block)
if(sh)bits.push('+'+Math.min(sh,8-x.shield)+' shield '+x.name)
if(p.self)bits.push('+'+p.self+' shield')
if(p.pierce)bits.push('Pierce')
if(p.mark)bits.push('Mark')
if(f===8)bits.push('Self heal 1')
return bits.join(' • ')
}
const collapsed=new Set(['enemy','log','extras','chapter','items'])
document.addEventListener('toggle',ev=>{
let el=ev.target,key=el.dataset?.panel
if(key&&el.isConnected){if(el.open)collapsed.delete(key);else collapsed.add(key)}
},true)
function fold(key,title){return '<details data-panel="'+key+'" '+(collapsed.has(key)?'':'open')+'><summary>'+title+'</summary>'}
function petDetail(id){
let q=petPower(id,1)
return q.hit+' damage'+(q.hp?' · heal '+q.hp:'')+(q.armor?' · +'+q.armor+' shields':'')+(q.effect?' · '+q.effect:'')+' · rests 2 turns'
}
function pets(h){
if(!g.story&&g.mode!=='Survival')return ''
let out='',p=h.pet,id=g.isBoss?null:g.foe.id,items=h.hand.filter(offering)
function info(id,lv){
let q=petPower(id,lv)
return petSkill(id)+'<b>'+q.name+'</b> · '+petDetail(id)
}
if(p)out+='<section class="pet">'+lightPet(p.id)+'<div>'+tag(lightNames[p.id]+' · Pet of the Light')+info(p.id,p.level)+'<div class="row">'+btn('pet:Pet','Bite 1','',h.petTurn===g.turn)+btn('pet:PetSkill',petSkill(p.id)+(h.petCooldown?'Rest · '+(h.petTurn===g.turn?h.petCooldown-1:h.petCooldown):petPower(p.id,1).name),'gold',h.petTurn===g.turn||h.petCooldown>0)+'</div></div></section>'
if(Number.isInteger(id)){
let lv=1
out+='<section class="pet">'+regalia(id,habitat(g.dungeon,id))+'<div>'+tag('Tame '+petName(id)+' • '+tameNeed(id,g.foe.hp,g.foe.max,ranks().taming)+'+ · instead of attacking')+info(id,lv)+'<small>'+(items.length?'Spend all, even on a miss • '+items.length+(items.length===1?' card':' cards')+' · miss and they attack':'No food needed. If you miss, they attack.')+'</small><div class="row">'+btn('tame:1','🎲 Tame','gold')+'</div></div></section>'
}
return out}
function turnBanner(){
if(g.end)return ''
let mine=!g.party[g.seat].cpu&&(!online||room.seat===g.seat)
let h=g.party[g.seat],lead=g.trip?'Life skill':g.quiz?'Bible bonus':g.ballot?'Boss vote':g.growth?'Power up':g.release?'Keep one pet':g.bossOffer?'Boss capture':g.story?.vote?'Vote':g.reward?'Pick a reward':'Turn '+(g.turn+1)
return '<div class="turnBanner '+(mine?'active':'')+'" role="status">'+avatar(h.id)+'<div>'+tag(lead)+'<strong>'+(mine?'Your move':who(g.seat)+'’s move')+' · '+h.name+'</strong></div><div class="order">'+g.party.map((x,i)=>'<span class="'+(i===g.seat?'current':'')+'">'+(i===g.seat?'▶ ':'')+(size===1?x.name:who(i))+(x.hp?'':' · KO')+'</span>').join('')+'</div></div>'
}
const fruitIcons=['🍎','🍇','🍋','🍓','🥝','🍊']
const fruitNames=['Apple','Grapes','Lemon','Strawberry','Kiwi','Orange']
let lifeHero=Number(get('lifeHero'))||0
if(!heroes[lifeHero])lifeHero=0
let slotChoice=Math.min(8,Math.max(1,Number(get('lifeSlot'))||1)),freeTrip=null
function lifeSlot(){return sharing()&&page!=='life'?room.seat+1:page==='life'||online||size===1?slotChoice:g.seat+1}
function currentTrip(){return page==='life'?freeTrip:g?.chess?g.party[room?.seat??g.seat].trip:g?.trip}
function lifeView(t,mine,name,reward){
 const id=[page==='life'?freeTrip.key:g.quizKey||g.seed,t.key,t.step,lifeSlot()].join('/')
 const heroId=page==='life'?lifeHero:g.party[online&&g.chess?room.seat:g.seat].id
 const selector=page==='life'?'<select id="lifeHero" aria-label="Choose hero">'+heroes.map(([hero],k)=>'<option value="'+k+'" '+(k===heroId?'selected':'')+'>'+hero+'</option>').join('')+'</select>':''
 return lifePanel(t,{mine,name,reward,trade:page==='life'?undefined:g.party[g.chess?room?.seat??g.seat:index]?.trade,slot:lifeSlot(),id,fruitView,heroId,heroName:page==='life'?heroes[heroId][0]:heroName(heroId),selector})
}
function mixFruit(_,n){
 const a=Array.from({length:n},(_,i)=>i)
 for(let k=n-1;k>0;k--){let i=Math.floor(Math.random()*(k+1));[a[k],a[i]]=[a[i],a[k]]}
 return a
}
function openLife(again=false){
 const prior=freeTrip
 page='life';resetLife()
 freeTrip=newTrip(mixFruit,'life-'+Date.now()+'-'+Math.random())
 if(again&&prior?.skill!=null)skillMove(freeTrip,300+3*prior.skill+prior.difficulty,mixFruit)
 showLife();scrollTo(0,0)
}
function showLife(){
 if(page!=='life'){battle();return}
 const select=freeTrip.skill==null?'<select id="lifeSlot" aria-label="Player profile">'+Array.from({length:8},(_,i)=>'<option value="'+(i+1)+'" '+(slotChoice===i+1?'selected':'')+'>Player '+(i+1)+'</option>').join('')+'</select>':''
 view.innerHTML=line(tag('Life skills'),select+btn('home','Home'))+box(lifeView(freeTrip,true,'',''))
}
async function sendLife(code,trace){
 const t=currentTrip()
 if(busy||!t)return
 if(code>=300&&!allowed(lifeSlot(),code,page==='life'?undefined:g.party[g.chess?room?.seat??g.seat:index]?.trade))return
 const camp=t.camp
 if(page==='life'){
  if(code===-1)return openLife()
  if(skillMove(t,code,mixFruit,trace))showLife()
 }else if(g.chess)await formationInput('match',code,room?.seat??g.seat,online?transact:null,trace)
 else{
  const action={action:'Gather',seat:index,ally:index,card:code,trace}
  if(online)await transact('play',{rev:room.rev,action})
  else if(act(g,action))update(g)
  if(camp&&code===6&&!g.trip&&g.seat===index&&!g.end)teamCamp()
 }
}
document.addEventListener('lifeSubmit',e=>sendLife(7,e.detail))
document.addEventListener('change',e=>{if(e.target.id==='lifeHero'){lifeHero=+e.target.value;put('lifeHero',lifeHero);openLife()}if(e.target.id==='lifeSlot'){slotChoice=Number(e.target.value);put('lifeSlot',slotChoice);openLife()}})
function fruitView(t){
 const done=!!t.result
 const cells=t.tiles.map((v,i)=>'<button class="fruitCell '+(t.win?.includes(i)?'lined':t.last.includes(i)?'swapped':'')+'" data-do="fruit:'+i+'" aria-label="'+fruitNames[v]+', row '+(1+(i>>2))+', column '+(i%4+1)+'" aria-pressed="false" '+(done?'disabled':'')+'>'+fruitIcons[v]+'</button>').join('')
 const status=t.win?'Three in a row!':done?'Out of swaps · No match':'Tap two neighbors to swap. Line up three across or down.'
 return '<section class="orchard"><div class="fruitStats"><b>Wisdom · '+tiers[t.difficulty]+'</b><span>'+t.moves+' swap'+(t.moves===1?'':'s')+' left</span></div><p role="status" id="fruitStatus">'+status+'</p><div class="fruitGrid">'+cells+'</div></section>'
}
function pickFruit(el,i,t){
 const grid=el.parentElement,first=grid.querySelector('[aria-pressed="true"]')
 const j=first?Number(first.dataset.do.split(':')[1]):-1
 const status=$('#fruitStatus')
 if(first)first.setAttribute('aria-pressed','false')
 for(const cell of grid.children)cell.classList.remove('neighbor')
 if(j===i){status.textContent='Choose a fruit to move.';return null}
 if(adjacent(j,i)&&t.tiles[j]!==t.tiles[i])return 16+j*16+i
 el.setAttribute('aria-pressed','true')
 Array.from(grid.children).forEach((cell,k)=>{if(adjacent(k,i)&&t.tiles[k]!==t.tiles[i])cell.classList.add('neighbor')})
 status.textContent=j<0?'Now tap a highlighted neighbor.':t.tiles[j]===t.tiles[i]?'Same fruit. Pick a different neighbor.':'Selection moved. Tap a highlighted neighbor.'
 return null
}
function quizView(q,name,mine,op){
const player=g.party.find(p=>p.name===name)
const heading='<div class="questionHero">'+avatar(player?.id)+tag('Bible bonus · '+name)+'</div>'
const levels=['Easy','Medium','Hard']
if(q.levels)return box('<div class="outing wisdom">'+heading+'<h2>Choose a difficulty</h2><p>Get it right to earn a bonus for this game.</p><div class="growth">'+levels.map((label,i)=>btn(op+':'+(i+3),label+'<small>'+(i===2?'Bible details · 4':i+2)+' choices</small><strong>+'+(i+1)+'</strong>','tierChoice',!mine)).join('')+'</div>'+btn(op+':-1','Skip','bare',!mine)+'</div>')
let answered=q.chosen!=null,right=q.chosen===q.correct
const n=q.level||1
let labels=answered?['⚔ +'+n+' Attack','🛡 +'+n+' Defense','♥ +'+(q.legacy?3:n)+' Max Health']:q.answers
return box('<div class="outing quizCard">'+heading+'<h2>'+q.prompt+'</h2>'+
(answered?'<p>'+(right?'✓ Correct! Choose your bonus.':'Correct answer — '+q.answers[q.correct])+'</p><b>'+q.verse+'</b>':'<p>'+levels[n-1]+' · Bonus +'+n+'</p>')+
(!answered||right?'<div class="growth" style="display:grid;grid-template-columns:repeat('+(labels.length===4?2:labels.length)+',minmax(0,1fr))">'+labels.map((v,i)=>btn(op+':'+i,v,'',!mine)).join('')+'</div>':'')+
btn(op+':-1',answered?(right?'Skip bonus':'Continue'):'Skip question','bare',!mine)+'</div>')
}
let drawer='',drawerContent={}
// Only submit after a specific item and recipient (or a skill) are confirmed.
function ranks(){
 const xp=progress(lifeSlot()).xp
 return {taming:Math.min(6,Math.max(level(xp[6]),g&&activeCamp(g)?rankOf(leader(g,6),6):0)),cooking:Math.min(6,level(xp[1])+(g?.party[index]?.trade===1?3:0))}
}
const detail=v=>v===17?'Base heal 2 · +'+(3+cookingBonus(ranks().cooking))+' temporary hearts':cards[v][2]
function cacheScene(c,canOpen){
 const barrier=c.skill===2?
  '<path fill="#4a2c1a" stroke="#28180e" stroke-width="3" d="M15 82L46 68L73 30L83 36L70 60L169 24L180 50L91 78L129 89L119 100L68 90L25 107Z"/><path d="M29 86L161 38M76 79L166 48M48 84L109 63" stroke="#ae6d39" stroke-width="4"/><ellipse cx="174" cy="37" rx="11" ry="15" transform="rotate(-22 174 37)" fill="#e2ae6e" stroke="#66381d" stroke-width="4"/><path d="M18 89L63 69L78 43M110 49L154 34" stroke="#84ac40" stroke-width="6"/><path d="M58 62Q27 60 29 36Q54 31 58 62M71 54Q71 25 103 28Q96 52 71 54" fill="#7dc959"/>':
  '<path fill="#364764" stroke="#192342" stroke-width="3" d="M19 96L29 64L60 56L78 30L123 24L149 63L168 61L189 91L148 103L92 95Z"/><path fill="#8496a8" d="M60 56L78 30L123 24L103 49ZM29 64L60 56L74 70L49 76ZM135 73L168 61L189 91L160 83Z"/><path fill="#526587" d="M60 56L103 49L89 95L74 70ZM123 24L149 63L128 76L103 49ZM19 96L29 64L49 76L60 94Z"/><path d="M93 28L109 41L101 49L119 61L103 76M36 65L58 61" fill="none" stroke="#e2ebff" stroke-width="2"/>'
 return '<svg class="cacheScene" viewBox="0 0 200 110" aria-hidden="true"><ellipse cx="100" cy="92" rx="78" ry="11" fill="#02081599"/><g fill="#87421c" stroke="#ffc55d" stroke-width="4"><rect x="54" y="52" rx="5" width="92" height="39"/><path d="M53 53V41Q53 24 70 24H130Q147 24 147 41V53Z" transform="translate(0 '+(c.open?-17:0)+')"/><path d="M69 25V90M131 25V90M55 60H145"/><rect x="93" y="49" width="14" height="18" fill="#392415" rx="3"/></g>'+
 (c.open||canOpen?'<g fill="#fff9a0"><path d="M100 12L104 26L117 31L104 35L100 50L96 35L83 31L96 26ZM38 42L41 50L48 52L41 55L38 62L35 55L28 52L35 50ZM155 24L158 33L166 36L158 38L155 48L152 38L144 36L152 33Z"/></g>':barrier)+'</svg>'
}
function teamCamp(){
 const h=g.party[index],chest=cache(g),chef=leader(g,1),tier=catchTier(h)
 const action=(code,seat,label,style='',disabled=false)=>btn('campDo:'+code+'-'+seat,label,style,disabled)
 const roster=g.party
 const trained=rankOf(chest.helper,chest.skill)>=chest.need
 const obstacle=chest.skill===2?'Fallen cedar':'Rockslide'
 const partners=SKILLS.map((name,i)=>{
  const lead=leader(g,i)
  const best=rankOf(lead,i)
  const help=['Better fish at 3, 6 and 9','Stronger meals at 3, 6 and 9','Clear fallen trees','Break rock barriers','Upgrade chest loot at 3','More fruit choices at 3 and 6','Improve team taming at 1 and 4'][i]
  const skilled=roster.filter(x=>x.trade===i).map(x=>x.name).join(' & ')
  return '<div><b>'+name+'</b><small>'+(best?lead.name+' · Lv '+best:'Beginner')+'</small><small>'+help+'</small>'+(skilled?'<small>✦ '+skilled+' · '+trades[i][1]+'</small>':'')+'</div>'
 }).join('')
 const recipients=(code,meal)=>'<div class="campChoices">'+g.party.map(x=>{
  const old=meal?x.meal?'Replaces meal':'':x.fruit>=0?'Replaces '+fruit[x.fruit-8]:'Empty slot'
  return action(code,x.slot,(meal?'Serve ':'Equip ')+x.name+'<small>'+x.hp+'/'+x.max+' HP · '+(old||'No meal')+'</small>','',!x.hp)
 }).join('')+'</div>'
 const treasure=chest.options.map(id=>{
  const title=grades[chest.quality]+' '+fruit[id-8]
  return '<div class="campLoot">'+itemPic(id)+'<b>'+title+'</b><small>'+cards[id][2]+' · +'+chest.quality+' attack while equipped</small></div>'+recipients(id,false)
 }).join('')
 const barrier='<section class="cache '+(chest.skill===2?'wood':'stone')+'">'+cacheScene(chest,trained)+'<h3>'+obstacle+' · Secret chest</h3><p>'+SKILLS[chest.skill]+' '+chest.need+' required · '+chest.helper.name+' Lv '+rankOf(chest.helper,chest.skill)+'</p>'+
 (chest.open?'<b>Chest opened this wave</b>':trained?'<p>'+chest.helper.name+' can clear the way. Choose one fruit and its wearer. Old gear stays in the bag.</p>'+treasure:'<b>Blocked · Train '+SKILLS[chest.skill]+' or return to battle.</b>')+'</section>'
 const basket=(g.basket||[]).map(({tier,owner},i)=>{
  const holder=g.party[owner],need=tier*3,ready=rankOf(holder,1)>=need,plain=rankOf(chef,1)<need
  const meal=recipe(plain?0:tier,plain?null:holder)
  const better=rankOf(chef,1)>rankOf(holder,1)
  const send=!plain&&better?action(100+i,chef.slot,'Give to '+chef.name+' · Best cook Lv '+rankOf(chef,1),'gold'):''
  const others=roster.filter(x=>x.slot!==owner&&x.hp&&rankOf(x,1)>=need&&(!better||x!==chef)).map(x=>action(100+i,x.slot,'Give to '+x.name+' · Lv '+rankOf(x,1))).join('')
  return '<section><h3>'+fish[tier]+' · '+holder.name+'</h3><p>Cooking '+need+' required · '+holder.name+' Lv '+rankOf(holder,1)+'</p>'+send+others+
   (ready||plain?'<p>'+(plain?'No trained cook yet. Grill a simple portion':'Cook and serve')+' · Heal '+meal.hp+' HP · +'+meal.atk+' ATK · +'+meal.def+' DEF for '+meal.turns+' actions.</p>'+recipients((plain?300:200)+i,true):'')+'</section>'
 }).join('')
 const practice=[0,1,2,3].map(k=>action(k,index,(k===0?'Catch '+fish[tier]:'Train '+SKILLS[k])+'<small>Lv '+rankOf(h,k)+(h.practiced?.[k]===g.w?' · Done':'')+'</small>','',h.practiced?.[k]===g.w||k===0&&g.basket?.length>=16)).join('')
 show('<section class="pocketSheet camp">'+line(tag('Team camp · '+h.name),btn('close','Battle ×'))+
 (g.campNote?'<p role="status">'+g.campNote+'</p>':'')+
 '<small>Optional · Your turn stays open. Train each camp skill once per wave. Your best specialist helps the whole party.</small>'+
 '<div class="campChoices">'+practice+'</div><details><summary>Team specialists</summary><div class="campChoices">'+partners+'</div></details>'+
 (basket?'<h3>Shared catch · '+g.basket.length+'</h3><small>Pass fish to a cook or serve anyone. A new meal replaces the previous bonus.</small>'+basket:'<p>Fish here or at a life skill stop. Anyone can use the shared catch.</p>')+barrier+'</section>')
 drawer='camp'
 panel.scrollTop=0
}
function equipment(){
 const h=g.party[index],c=canon[h.id],bag=[...(h.packGear||[]),...h.hand.filter(v=>v<17)]
 const row=(name,v)=>'<p data-worn="'+v+'">'+name+' · '+(v>=0?cards[v][0]+(fruitRank(h,v)?' · '+grades[fruitRank(h,v)]+' +'+fruitRank(h,v)+' ATK':'')+'<small>'+detail(v)+'</small>':'Empty')+'</p>'
 const swap=(v,slot,name)=>btn('equip:'+(slot*32+v),name)
 drawer='equipment'
 show('<section class="pocketSheet">'+line(tag(h.name+' · Gear'),btn('close','Done'))+
 '<div class="row">'+btn('equip:129','Auto',!h.manual?'gold':'')+btn('equip:128','Manual',h.manual?'gold':'')+'</div>'+
 '<small>Auto equips stronger finds and fills an empty Fruit slot. Swapping switches to Manual. Your old gear stays in the bag.</small>'+
 tag('Strike +'+weaponAttack(h)+' · Guard +'+shieldBonus(h))+
 weapons(h).map((v,i)=>row(i?'Second weapon':'Weapon',v)).join('')+(c.shield?row('Shield',h.guardItem):'')+row('Fruit of the Spirit',h.fruit)+
 (h.found?.length?tag('Last find · '+h.found.map(v=>cards[v][0]).join(' · ')):'')+
 '<h3>Bag & hand</h3>'+([...new Set(bag)].map(v=>'<div class="gearRow">'+itemPic(v)+'<b>'+cards[v][0]+(fruitRank(h,v)?' · '+grades[fruitRank(h,v)]+' +'+fruitRank(h,v)+' ATK':'')+' ×'+bag.filter(n=>n===v).length+'<small>'+detail(v)+'</small></b>'+
 (v<8?swap(v,0,c.slots===2?'Main':'Equip')+(c.slots===2?swap(v,1,'2nd'):''):swap(v,v>=24?2:3,'Equip'))+'</div>').join('')||'<p>Find gear after battle.</p>')+
 '<details><summary>All nine Fruits of the Spirit</summary>'+fruit.map((_,i)=>row(i+1,i+8)).join('')+'</details></section>')
}
function chooseGift(){
 const h=g.party[index],ids=learned(h)
 drawer='gift'
 show(line(tag((ids.length===1?'Hidden Garden':'Grace')+' · '+h.name),btn('close','Later'))+
 '<h2>Choose active skill '+(ids.length+1)+'</h2><p>Keep your existing skills. Each rests separately for one turn.</p>'+
 skills[h.id].map(([name,desc],j)=>ids.includes(j)?'':btn('learn:'+j,heroSkill(h.id,j)+name+'<small>'+desc+'</small>','wide')).join(''))
}
function quickChoice(kind,j=-1){
 const cast=kind==='extra'?j:g.party[index].active
 if(kind==='extra')kind='skill'
 const h=g.party[index],skill=kind==='skill',give=kind==='give'
 const title=skill?skills[h.id][cast??0][0]:give?'Give item':'Use item'
 let body=''
 const friends=g.party.filter(x=>x.hp&&(!give||x!==h)&&(!g.duel||x===h))
 if(skill){
  const enemy=g.duel?g.party[1-index]:g.foe
  const p=heroPower(g,h,h,enemy.mark,cast)
  const healLine=x=>{
   const amount=heroPower(g,h,x,enemy.mark,cast).hp+Number(h.fruit===12)
   return amount?' · Heal '+Math.min(amount,x.max-x.hp)+' HP':''
  }
  body='<p>'+[p.hit&&'Hit '+(p.hit+combo(g,h)+Number(h.fruit===13)+(enemy.open?3:0)),p.hp&&'Heal '+p.hp+' on self',p.shield&&'Shield '+p.shield,p.self&&'Self shield '+p.self,p.block&&'Block '+p.block,p.mark&&'Mark',p.pierce&&'Pierce'].filter(Boolean).join(' · ')+'</p><small>Cooldown after use · 1 turn</small>'
  body+=!g.duel&&(p.hp||p.shield||h.fruit===12)?tag('Choose a target')+friends.map(x=>btn('cast:'+x.slot+'-'+cast,(x===h?'Self · ':'')+x.name+' ♥ '+x.hp+'/'+x.max+' · Shield '+x.shield+healLine(x),'wide')).join(''):btn('cast:'+index+'-'+cast,'Use '+title,'gold wide')
 }else if(!friends.length)body='<p>No standing teammate to receive an item.</p>'
 else if(j<0){
  body=supplyList(h,(v,i,n)=>offering(v)?btn('supplyPick:'+kind+'-'+i,itemPic(v)+cards[v][0]+' ×'+n+'<small>'+detail(v)+'</small>','wide'):'')
  body=body?'<p>'+(give?'Give a teammate an item for later.':'Use an item now.')+' This keeps your turn.</p>'+body:'<p>No items left. Draw another at the start of your next turn.</p>'
 }else{
  const v=h.hand[j]
  if(!offering(v))return
  body=tag(cards[v][0])+friends.map(x=>{
   const full=!give&&(v===18&&x.hp>=x.max||v===19&&x.shield>=8)
   return btn('sendItem:'+kind+'-'+j+'-'+x.slot,(give?'Give to ':'Use on ')+x.name+' ♥ '+x.hp+'/'+x.max+' · Shield '+x.shield+(!give&&v!==19?' · Heal '+Math.min(x.max-x.hp,healAmount(h,x,v===17?2:4)):'')+(full?' · Full':''),'wide',full)
  }).join('')+btn('quick:'+kind,'Back','bare')
 }
 drawer='quick'
 show('<section class="pocketSheet">'+line(tag(title),btn('close','Cancel'))+body+'</section>')
 panel.scrollTop=0
}
function openDrawer(key){
 drawer=key
 const title={hand:'Cards & targets',pets:'Pets of the Light',info:'Battle details'}[key]
 show('<section class="pocketSheet">'+line(tag(title),btn('close','Done','gold'))+drawerContent[key]+'</section>')
}
panel.addEventListener('close',()=>{if(!panel.open){const reading=drawer==='story';stopScene();currentScene=null;drawer='';if(reading&&page==='fight'&&g?.story)battle()}})
const passSeat=()=>sharing()?room.seat:g.seat
function passing(){
 if(sharing())return !g.end&&holder!==room.seat&&(g.chess?!g.party[room.seat].ready:g.seat===room.seat)
 return !online&&size>1&&!g.end&&!g.party[g.seat].cpu&&holder!==g.seat
}
const dialogue=new Audio()
let sceneEpoch=0,sceneTimer,currentScene=null
let narratorName=get('narratorName')==='off'?'off':''
function refreshVoices(){
 const select=document.getElementById('storyNarrator')
 if(!select)return
 select.replaceChildren(new Option('Recorded voices',''),new Option('Characters only','off'))
 select.value=narratorName
}
document.addEventListener('change',e=>{
 if(e.target.id!=='storyNarrator')return
 narratorName=e.target.value;put('narratorName',narratorName)
 replayScene()
})
function stopScene(){
 sceneEpoch++;clearTimeout(sceneTimer)
 if(drawer==='story'){duck(false);track.volume=.22}
 dialogue.pause();dialogue.onended=dialogue.onerror=null
}
function replayScene(){
 if(!currentScene||drawer!=='story')return
 voiceOn=true;syncSound()
 presentScene(currentScene)
}
function playScene(scene){
 stopScene()
 duck(true);track.volume=.06
 const token=sceneEpoch
 const valid=()=>token===sceneEpoch&&panel.open&&drawer==='story'
 const later=(cb,ms)=>{sceneTimer=setTimeout(()=>{if(valid())cb()},ms)}
 const label=t=>{if(valid())panel.querySelector('[data-do="listenPage"]')?.replaceChildren(t)}
 const finish=()=>{
  if(!valid())return
  label('Replay');duck(false);track.volume=.22
  if(scene.next!=null)later(()=>readPage(scene.next),1000)
 }
 const unavailable=()=>{
  label('Retry audio');duck(false);track.volume=.22
  toast('Recording unavailable. Tap Retry audio to try again.')
 }
 function recorded(file,next,missing){
  if(!valid())return
  let done=false
  const once=fn=>()=>{if(!done&&valid()){done=true;fn()}}
  dialogue.onended=once(()=>later(next,280))
  dialogue.onerror=once(missing)
  dialogue.src='voice/'+file+'?v=isaac1'
  dialogue.play().catch(err=>{
   if(err.name==='NotAllowedError'){
    once(()=>{label('Tap to play');duck(false);track.volume=.22})()
   }else once(missing)()
  })
 }
 const part=i=>{
  if(!valid())return
  if(i===scene.lines.length){
   if(scene.epilogue&&narratorName!=='off'){
    panel.querySelectorAll('.castLine.now').forEach(el=>el.classList.remove('now'))
    label('Narrating…')
    recorded('page-epilogue.mp3',finish,unavailable)
   }else finish()
   return
  }
  const [name,text,file]=scene.lines[i]
  label('Speaking…')
  panel.querySelectorAll('.castLine').forEach((el,k)=>{
   el.classList.toggle('now',i===k)
   if(i===k)el.scrollIntoView({block:'nearest'})
  })
  const next=()=>part(i+1)
  recorded(file,next,unavailable)
 }
 const start=()=>part(0)
 if(narratorName==='off'){
  if(scene.lines.length)start()
  else {label('Reading…');later(start,Math.max(2000,scene.words.length*42))}
  return
 }
 label('Narrating…')
 recorded(scene.track,start,unavailable)
}
let readingStep=0
async function playCompany(legacy){
 mode='Campaign';size=1;online=false;page='company'
 view.innerHTML='<p role="status">Gathering the company…</p>'
 try{
  const {company}=await import('./company.js?v=together1')
  if(page!=='company')return
  company(view,{face,toast,legacy,levels:(slot=slotChoice)=>progress(slot).xp.map(level),closeReader(){if(drawer==='story'){stopScene();drawer='';panel.close()}},read(step){readingStep=step;readPage(0)},
   cards(){size=1;tableType='local';menu()},
   resumeTable(){size=legacy.size;watchedTurn=legacy.state.seq||0;upgradeTrip(legacy.state);update(legacy.state)},
   exit(){tableType='';menu();scrollTo(0,0)}})
 }catch(err){console.warn('Campaign',err.message);menu();toast('Could not load the campaign. Please refresh.')}
}
function presentScene(scene){
 stopVoice();stopScene()
 currentScene=scene;drawer='story'
 const {title,words,lines,frame,boss,heading,back,next}=scene
 const art=frame===28||frame===29?
  '<div class="closingArt"><img alt="" src="firstlight-'+(frame===28?'Hall':'Light')+'.webp"><h2>'+title+'</h2></div>':scene.closing?
  '<div class="closingArt"><img alt="" src="ending-'+frame+'.webp">'+
  (frame===7?'<div class="reunion">'+canon.map((_,i)=>face(i)).join('')+'</div>':'')+
  '<h2>'+title+'</h2></div>':boss!=null?'<div class="bossTale" style="--realm:'+land(boss)+'">'+beast(boss)+'<h2>'+title+'</h2></div>':
 '<div class="storyPlate sceneCard'+(frame<2||frame===27?' stormOrigin':'')+'"><i class="plate" style="--plate:url('+storyArt(frame)+'?v=canon);--col:'+frame%3*50+'%;--row:'+Math.floor(frame%9/3)*50+'%"></i><h2>'+title+'</h2></div>'
 show('<section class="pocketSheet storyReader">'+line(tag(heading),btn('close',page==='company'?'Skip story':scene.chapter?(scene.closing?'Skip to results':'Skip to battle'):'Skip'))+art+
 '<p>'+words+'</p>'+lines.map(([speaker,text])=>'<div class="castLine">'+(scene.closing||speaker!=='Sarko'?speakerArt(speaker):frame===0?'<span class="stormFace" role="img" aria-label="Sarko"></span>':frame===1?'<span class="morningFace" role="img" aria-label="Sarko"></span>':speakerArt(speaker))+ '<div>'+tag(speaker)+'<br>“'+text+'”</div></div>').join('')+
 (scene.epilogue?'<p><em>'+scene.epilogue+'</em></p>':'')+'<div class="row">'+btn('listenPage',scene.track||lines.length?'▶ Listen':'▶ Auto-read')+(voiceOn?btn('quiet','Mute'):'')+'<label>Narrator <select id="storyNarrator" aria-label="Narrator"></select></label></div>'+
 '<div class="line">'+(back==null?'':btn('read:'+back,'Back'))+(next!=null?btn('read:'+next,scene.cue==='Listen'?'Hear the calling':scene.cue||'Next','gold'):btn('close',page==='company'?(readingStep===10?'Enter the city':'Walk together'):g?.end?'Results':'To battle','gold'))+'</div></section>')
 refreshVoices();panel.scrollTop=0
 if(voiceOn)playScene(scene)
}
// Freeze the current encounter while another device is still reading it.
function readPage(n){
 const book=page==='company'?{story:true,total:readingStep,end:readingStep===10?'First Light restored':null}:g
 if(!book?.story)return
 const total=book.end==='First Light restored'?10:Math.max(0,Math.min(9,book.total))
 const list=drawer==='story'&&currentScene?.sequence||campaignPages(book).map((p,i)=>({...p,track:p.track||'page-book-'+total+'-'+i+'.mp3'}))
 const p=list[n]
 if(!p)return
 presentScene({...p,sequence:list,heading:'Ch. '+p.chapter+' · '+chapters[p.chapter-1]+' · '+(n+1)+'/'+list.length,
  back:n?n-1:null,next:n+1<list.length?n+1:null})
}
function readBoss(id){
 const [title,words,...lines]=encounters[id]
 presentScene({heading:'Boss story',title,words,boss:id,track:'boss-'+id+'.mp3',lines})
}
function battle(){
 if(g.draft&&!g.end)return showDraft()
 if(g.last?.tame&&g.last.seq>revealed)return revealPet(g.last)
 if(passing()){
  const h=g.party[passSeat()]
  view.innerHTML='<section class="handoff">'+tag((online?'Online':'Local')+' · '+g.mode)+face(h.id)+'<h1>Pass to '+who(passSeat())+'</h1><h2>'+h.name+'</h2>'+
   btn('take','I’m ready','gold')+btn('home','Leave','bare')+'</section>'
  scrollTo(0,0)
  return
 }
 if(!g.chess)for(const h of g.party)prepareMotion(h.id)
if(g.chess){drawBoard(g,room?.seat??g.seat,{online,shared:sharing(),save:()=>saveChess(g),pass:!online&&size>1,advance:()=>update(g),view,who,tag,btn,pic,face,beast,lifeView,quizView,box,line,land});return}
if(!g.duel)document.body.style.setProperty('--place',g.mode==='Learn'?'url(firstlight-Light.webp)':g.dungeon?'url(firstlight-'+g.dungeon.land+'.webp)':land(g.foe.id))
else document.body.style.setProperty('--place','url(firstlight-Light.webp)')
let h=g.party[index],b=heroes[h.id],e=g.duel?g.party[1-index]:g.foe
let mine=!g.party[g.seat].cpu&&(!online||room.seat===g.seat),seat=size===1?h.name:who(index)+' • '+h.name
let top=line(tag(g.mode+'   /   '+(g.duel?'Turn '+(g.turn+1):'Wave '+g.w+' • '+(g.isBoss?'Boss':(g.kills+1)+' of '+g.count))+(room?'   /   '+room.title:'')),btn('home',g.end?'Lobby':'Leave'))
if(g.unranked&&!g.expedition)top+=tag('Floor challenge · unranked')
if(g.expedition)top+=tag('Campaign party · unranked · '+g.expedition.boons.join(' · '))
if(g.defeated?.length)top+='<details><summary>Team bonuses · '+g.defeated.length+'</summary>'+g.defeated.map((id,i)=>blessing(id,g.bonusScales?.[i])).join(' · ')+'</details>'
if(room?.restored)top+=tag('Restored Survival • unranked')
let recent=g.last?'<details><summary>Last turn · '+g.last.name+' · '+g.last.action+'</summary>'+report(g.last)+'</details>':''
let own=online&&size>1?g.party[room.seat]?.last:null
if(own&&own.seq!==g.last?.seq)recent+='<details><summary>Your last roll • '+own.roll+'</summary>'+report(own)+'</details>'
if(g.story&&!g.trip&&!g.quiz){
 const key=g.seed+'-'+g.total+'-'+(g.end||'')
 if(!g.story.vote&&!g.growth&&!g.release&&!g.bossOffer&&(!g.end||g.end==='First Light restored')&&storyKey!==key&&!panel.open){
  storyKey=key
  readPage(0)
 }

if(g.end==='Party defeated'){
 say(31)
 recent='<div class="row">'+btn('voice',voiceOn?'Mute':'Listen')+'</div>'+recent
}else if(spoken>=0)stopVoice()
}
if(!g.end&&g.trip){
view.innerHTML=top+box(lifeView(g.trip,mine,h.name,g.duel?'shield':'team shield'))+log()
return
}
if(!g.end&&g.quiz){
view.innerHTML=top+(g.quiz.waiting?box(tag('Victory · Bible bonus')+'<h2>Waiting for '+g.waitingFor.map(who).join(', ')+'</h2>'):quizView(g.quiz,h.name,mine,'bible'))+log();return
}
if(!g.end&&g.ballot){
let v=g.ballot
view.innerHTML=top+turnBanner()+box(tag('Survival • Wave '+(g.w+1)+' • '+v.votes.length+'/'+g.people+' votes')+'<h2>Choose your boss</h2><p>Win to earn the bonus for every hero for this run. First vote breaks ties.</p><div class="ballots">'+v.options.map((id,i)=>btn('vote:'+i,'<strong>'+['Normal','Hard','Heroic'][i]+'</strong>'+beast(id)+'<b>'+petName(id)+'</b><div>'+(i+1)+'× HP</div><small>'+blessing(id,i+1)+' for everyone</small>','',!mine)).join('')+'</div>')+recent+log();return
}
if(!g.end&&(g.growth||g.release||g.bossOffer)){
let options
if(g.growth)options='<h2>'+h.name+' · Choose a bonus for this run</h2><div class="growth">'+['+1 Attack · Strike','+1 Defense · Guard','+3 Health'].map((label,i)=>btn('grow:'+i,gem([0,1,4][i])+label,'',!mine)).join('')+'</div>'
else if(g.release)options='<h2>Keep one pet</h2><p>The other pet will be released.</p><div class="columns">'+[h.pet.id,g.release.id].map((id,i)=>btn('release:'+i,lightPet(id)+'Keep '+lightNames[id]+' · '+petPower(id,1).name,'petChoice',!mine)).join('')+'</div>'
else {const rollNeed=tameNeed(e.id,e.hp,e.max,ranks().taming);options='<div class="bossRoll">'+beast(e.id)+'<div>'+tag('Top damage · '+seat+' · '+g.bossOffer.damage)+'<h2>Tame '+e.name+'?</h2>'+Array.from({length:7-rollNeed},(_,i)=>die(rollNeed+i)).join('')+'<p>Roll '+(rollNeed===5?'5 or 6':rollNeed+'+')+' to tame · '+(7-rollNeed)+' in 6 chance.</p>'+(mine?tag(h.hand.some(offering)?'Uses all meals and items, even on a miss.':'No food needed. One free attempt.'):'')+btn('tame:1','🎲 Roll for boss','gold',!mine)+btn('tame:-1','Pass','',!mine)+'</div></div>'}
view.innerHTML=top+turnBanner()+box(options)+recent+log();return
}
if(g.story&&!g.end){
let c=g.story,v=c.vote
top=line(tag(c.difficulty+' · '+(v?'Camp':(g.total+1)+' / 10')),(!v?btn('read:0','Story'):'')+btn('home','Leave'))+
fold('chapter',v?'Choose a road':chapterLabel(g))+'<div class="story">'+tag('Stage '+g.w+' / 5 • '+c.name)+' '+(v?'Camp':campaignPages(g).at(-1).title+' · '+e.name)+'<br><small>'+c.boons.join(' • ')+'</small></div></details>'
if(v){
view.innerHTML=top+turnBanner()+box(tag('Camp • '+v.votes.length+' / '+size+' votes')+'<h2>Which road will you take?</h2><p>Living heroes recover half health. Only a boss win revives fallen heroes. Majority wins. P'+(v.leader+1)+' breaks a tie with their vote.</p><h3>'+(mine?'Choose your route':'Waiting for '+seat)+'</h3><div class="columns">'+v.options.map(([name,id,text,bonus],i)=>btn('route:'+i,'<div class="routeArt" style="--route:'+land(id)+'">'+beast(id)+'</div>'+'<h3>'+name+'</h3>'+text+'<p>'+bonus+'</p>','',!mine)).join('')+'</div>');return}
}
if(!g.story&&g.isBoss&&!g.end&&!g.reward&&e.hp>0&&encounters[e.id]){
 const key=[g.seed,g.mode,g.w,e.id].join('/')
 top+=btn('bossTale:'+e.id,'▶ Boss story · '+e.name,'taleButton')
 if(!g.story&&storyKey!==key&&!panel.open&&mine){
  storyKey=key;readBoss(e.id)
 }
}
const heading=compact.matches?top:top+turnBanner()
top=heading
if(g.end&&g.story){
let won=g.end==='First Light restored'
let route=g.story.journey
let decision=won&&!room?btn('continue:yes','Continue into Survival','gold'):won&&room?box('<h2>Continue into Survival?</h2><p>Keep your heroes, pets, equipment and bonuses. Unranked. Everyone must agree.</p>'+room.p.map((p,i)=>'<span>'+who(i)+' · '+(p.choice||'waiting')+'</span>').join(' / ')+'<div class="row">'+btn('continue:yes','Continue','gold')+btn('continue:no','Finish here')+'</div>'):''
view.innerHTML=line(tag('Journey Toward the Light • '+g.story.difficulty),(won?btn('read:0','Ending'):'')+btn('home','Lobby'))+
'<section class="finale '+(won?'dawn':'')+'">'+tag(won?'✦ Victory • Rex Draconum defeated ✦':'Campaign results')+'<h1>'+g.end+'</h1><p>'+(won?'Their journey to the City was over. Their purpose had only just begun.':route.at(-1)+' • '+g.cleared+' stages cleared')+'</p><b>'+g.cleared+'/5 stages · '+g.total+' encounters · '+g.turn+' turns</b><small>'+route.join(' → ')+'</small></section>'+
decision+'<h2>Party results</h2><div class="results">'+g.party.map((x,i)=>'<div class="box">'+avatar(x.id)+tag(who(i))+'<h3>'+x.name+'</h3><b>'+x.damage+' damage</b><div>'+x.help+' aid · '+x.plans+' tactics</div>'+tokens(x)+'</div>').join('')+'</div>'+honors()+recent+log()+btn('home','Return to lobby','gold')
return}
if(g.end){
 const victors=g.duel?g.party.filter(p=>p.hp):g.party
 const portraits=victors.map(p=>avatar(p.id)).join('')
 view.innerHTML=top+box('<div class="center ending '+(g.end==='Victory'||g.end.endsWith(' wins')?'won':'')+'"><div class="honorRow">'+portraits+'</div><h1>'+g.end+'</h1><p>'+g.cleared+(g.story?' chapters':' waves')+' cleared • '+g.total+' enemies defeated • '+g.turn+' turns</p>'+btn('home','Return to lobby','gold')+' '+btn('scores','Leaderboard')+'</div>')+honors()+log();return}
if(g.reward){view.innerHTML=top+box('<h2>Victory • '+seat+'</h2><p>Half health restored. '+(mine?'Choose one reward.':'Waiting for the next reward choice.')+'</p>'+(mine?'<div class="deck">'+g.reward.map((i,j)=>tile(i,j,true)).join('')+'</div>':''));return}
let warning=g.duel?'<p>Opponent defense • '+(e.block===99?'Evade':e.block)+'</p>':'<div class="row gap">'+die(e.roll)+'<div>'+tag('Enemy roll '+e.roll+' • Incoming → '+h.name)+'<h3>'+e.move+' · '+e.power+'</h3></div></div><p>'+(e.splash?'Also hits each other hero for '+(e.area||1)+'. '+(g.isBoss?'Guard reduces this by 1. A successful dodge protects everyone. ':''):'')+(e.armor?'Gains 2 shields after attacking. ':e.pierce?'Bypasses shields. ':'')+'</p>'+fold('enemy','Enemy die table')+moves[e.id].map((m,i)=>'<div class="diePair '+(Math.ceil(e.roll/2)===i+1?'current':'')+'">'+die(i*2+1)+die(i*2+2)+'<span>'+m+'</span></div>').join('')+'</details>'
let enemy='<section class="box encounter"><div class="enemy">'+(g.duel?pic(e.id):regalia(e.id,habitat(g.dungeon,e.id)))+'<div>'+tag(g.duel?'Opponent':g.isBoss?'Guardian':'Monster')+'<h3>'+e.name+'</h3><div class="bar"><div style="width:'+100*e.hp/e.max+'%"></div></div><b>♥ '+e.hp+' / '+e.max+'</b> '+(e.shield?'⛨ '+e.shield:'')+(e.mark?' ✦ Marked':'')+'</div></div>'+(e.open?'<b class="goldtxt">✦ Opening • next hit +3</b>':e.braced?'<b class="goldtxt">⛨ Braced • Guard for +3 next hit</b>':'')+warning+(g.isBoss?'<p class="goldtxt">Victory · '+blessing(e.id,e.scale)+' for everyone</p>':g.mode==='Survival'&&g.w%5===4?'<p>Vote for the next boss after this wave</p>':'')+'</section>'
let hint=mine&&g.supplyId!=null?tag('Drew '+cards[g.supplyId][0]+(g.duel?'':' · Use or give')):''
let selected=h.hand[card],need=requiredAction(selected),fruitId=selected>=8&&selected<17?selected:h.fruit
let strike=b[2]+attackBoost(h,fruitId)+(h.atk||0)+(g.story?.smith||g.expedition?.smith||0)+weaponAttack(h,selected)+(selected===20?3:0)
let mark=e.mark||selected===21
if(h.id===2&&mark||h.id===7&&e.hp*2<=e.max)strike+=canLink(g,h)?2:1
strike=Math.max(1,strike-(e.braced&&!e.open&&!mark?3:0))+(e.open?3:0)+(mark?2:0)
if(g.duel)strike=Math.max(0,strike-(e.block||0)-(e.fruit===10?1:0))
let aid=selected>=17&&selected<=19,recipient=g.party[ally]
let ineffective=giving?ally===index:selected===18&&recipient.hp===recipient.max||selected===19&&recipient.shield===8
let chain=combo(g,h)
let share=aid&&!g.duel&&g.party.some((x,i)=>i!==index&&x.hp)?'<div class="row">'+btn('share:0','Use now',giving?'':'picked')+btn('share:1','⇄ Give for later',giving?'picked':'')+'</div>':''
const pocket=compact.matches&&mine
let choices=mine?tag(selected==null?'Optional card':cards[selected][0]+' selected · tap again to remove')+'<div class="deck">'+supplyList(h,(v,j,n)=>tile(v,j,false,n))+'</div>'+share+tag(need?'Use '+need:'Choose your move')+(chain?'<div class="goldtxt">✦ '+g.party[g.chain].name+' + '+h.name+' • Skill +'+chain+(!power(h.id,canLink(g,h),mark,h.active).hit?' shield':' damage')+'</div>':'')+
(((power(h.id,canLink(g,h),mark,h.active).hp||power(h.id,canLink(g,h),mark,h.active).shield)||fruitId===12||aid)&&!g.duel?'<div class="aim">'+tag((aid?giving?'Give to ':'Use on ':'Skill target • ')+recipient.name)+g.party.map((x,i)=>btn('aim:'+i,avatar(x.id)+x.name+' ♥ '+x.hp+'/'+x.max+(x.shield?' ⛨ '+x.shield:''),ally===i?'picked':'',!x.hp||giving&&i===index)).join('')+'</div>':'')+
(aid?btn('supply',itemPic(selected)+(giving?' ⇄ Give to ':' Use on ')+recipient.name,'gold',ineffective):'')+
(g.united&&g.party.filter(x=>x.hp).length>1?'<p><label><input style="width:auto" type="checkbox" id="united" '+(united?'checked':'')+'> United Stand • block 3 more, Guard +2 damage, once this wave</label></p>':'')+
(ineffective?'<p class="goldtxt">'+recipient.name+' is full. Change target or tap the card to deselect.</p>':''):''
const movesBar=mine?'<div class="actions">'+['Strike','Guard','Dodge','Skill'].map((a,i)=>btn(i===3&&card<0&&!united?'quick:skill':'action:'+a,(i===3?heroSkill(h.id,h.active):gem(i))+(i===3?'Skill · '+skills[h.id][h.active??0][0]:a)+'<small>'+['Hit '+strike+(e.braced&&!mark&&!e.open?' • Counter +2':''),'Block '+(b[3]+guardBoost(h)+(h.def||0)+shieldBonus(h)+(h.id===3?(canLink(g,h)?2:1):0)+(g.story?.frost||g.expedition?.frost?1:0)+(fruitId===15?2:0)),dodgePreview(b[4]-(fruitId===16?1:0),selected===22),h.cd?'Cooldown · 1 turn':skillPreview(h,e,fruitId)][i]+'</small>',(need?need===a:i===0)?'gold':'',ineffective||i===3&&h.cd||need&&a!==need)).join('')+'</div>':'' 
const petMenu=mine?pets(h):''
const count=h.hand.filter(offering).length
const shortcuts=mine?'<div class="pocketTools">'+(g.gearRules&&g.mode!=='Learn'?btn('equipment','Gear · '+(h.manual?'Manual':'Auto')+'<small>+'+weaponAttack(h)+' ATK · +'+shieldBonus(h)+' DEF</small>'):'')+btn('quick:use','Use item · '+count,'',!count)+
 (!g.duel?btn('quick:give','Give item','',!count):'')+'</div>':''
let controls=shortcuts+choices+movesBar
if(pocket){
 const tools=btn('drawer:hand',selected!=null?cards[selected][0]:'Cards & targets')+
  (petMenu?btn('drawer:pets',h.pet?'Pets & tame':'Tame · '+tameNeed(e.id,e.hp,e.max,ranks().taming)+'+'):'')+
  btn('drawer:info','Details')
 controls=movesBar+shortcuts+'<div class="pocketTools">'+tools+'</div>'
}else controls+=petMenu
if(mine){
 const ids=learned(h)
 const gift=ids.length<skillLimit(g)?btn('gift',(ids.length===1?'Hidden Garden':'Grace')+' · Choose skill '+(ids.length+1),'gold'):''
 const jump=canClimb(g)?btn('climb:10','Challenge +10 · Floor '+(g.w+10)):''
 const extras=ids.slice(1).map(j=>btn('extra:'+j,heroSkill(h.id,j)+skills[h.id][j][0]+'<small>'+(h.resting===j?'Cooldown · 1 turn':'Ready')+'</small>','',h.resting===j)).join('')
 if(gift||jump||extras)controls='<div class="pocketTools">'+gift+jump+extras+'</div>'+controls
}
if(mine&&activeCamp(g)){
 const c=cache(g)
 const text=(g.basket?.length?g.basket.length+' fish · ':'')+(c.open?'Chest opened':rankOf(c.helper,c.skill)>=c.need?'✦ Secret chest':SKILLS[c.skill]+' '+c.need)
 controls='<div class="campBar">'+btn('camp','Team camp · '+text,'bare')+(h.meal?'<small>Meal +'+h.meal.atk+' ATK / +'+h.meal.def+' DEF · '+h.meal.turns+' left</small>':'')+'</div>'+controls
}
let board=arena(h,e,mine,seat)
let info=fold('extras','Battle details')+enemy+recent+log(false)+'</details>'
let items=!mine?'':fold('items',h.name+' · Cards and skills')+btn('inspect:'+h.id,skills[h.id][h.active??0][0],'bare')+
 '<p>'+passives[h.id]+' +'+(canLink(g,h)?2:1)+' · ATK '+(b[2]+attackBoost(h)+(h.atk||0))+' · DEF '+(b[3]+guardBoost(h)+(h.def||0)+shieldBonus(h))+'</p>'+
 weapons(h).filter(v=>v>=0).map(v=>cards[v][0]+' +'+weaponBonus(h.id,v)+' · ').join('')+(h.fruit>=0?'Fruit · '+cards[h.fruit][0]:'')+
 h.hand.map(id=>cards[id][0]).join(' · ')+'</details>'
view.innerHTML='<div class="warRoom">'+top+board+hint+'<div id="playDeck">'+(mine?controls:'')+'</div>'+(pocket?'':items+info)+'</div>'
 stageRigs(view.querySelector('.field'))
 if(pocket){
  drawerContent={hand:choices,pets:petMenu,info:items+info+turnBanner()+tag('Dodge odds')+dodgePreview(b[4]-(h.fruit===16?1:0),selected===22)}
  if(drawerContent[drawer]&&panel.open)openDrawer(drawer)
 }
}
function honors(){
return '<section class="gap">'+tag('First Light • Honors')+'<div class="grid gap">'+awards(g).map((a,i)=>box('<div class="center"><span class="big goldtxt">'+['♛','⚔','✦','♥'][i]+'</span><h3>'+a.name+'</h3><b>'+(a.winners.map(x=>x.name+(size>1?' · '+who(x.slot):'')).join(' & ')||'Unclaimed')+'</b><small>'+a.best+' '+a.unit+'</small></div>')).join('')+'</div><p>Damage counts health removed. A full defense earns 1 tactic and a mark combo earns 2. Aid counts ally health restored, shields and temporary hearts given and United Stand prevention. Impact = damage + 2 × aid + 3 × tactics. Tied heroes share honors.</p></section>'}
function log(heading=true){if(heading)return fold('log','Battle log')+log(false)+'</details>';return box((heading?tag('Battle log'):'')+'<div class="history">'+(g.log.map(l=>'<div class="log"><small>'+l+'</small></div>').join('')||'Waiting for the first move.')+'</div>')}
function receive(r){if(room?.id===r.id&&room.rev>r.rev&&!r.restored)return;let switched=r.seat!==room?.seat;if(switched&&r.locals?.length>1){holder=-1;scrollTo(0,0)}let pending=!switched&&room?.id===r.id&&!room.p[room.seat].ids.length?ids:[];let changed=switched||room?.rev!==r.rev||room?.id!==r.id;room=r;online=true;size=r.size;mode=r.mode;pick=r.pick;saveRoom()
if(!changed&&r.g)return;if(!changed&&page==='pick')return
if(r.g){if(page==='pick'||r.g.end&&!g?.end||r.g.quiz&&!g?.quiz||r.g.trip&&!g?.trip||r.g.ballot||r.g.growth||r.g.release||r.g.bossOffer||r.g.story?.vote)scrollTo(0,0);update(r.g)}else{if(r.p[r.seat].ids.length)loadout[r.p[r.seat].ids[0]]=r.p[r.seat].active??0;ids=r.p[r.seat].ids.length?r.p[r.seat].ids.slice():pending.filter(i=>!r.p.some(p=>p.ids.includes(i)));choose()}}
async function transact(op,params={}){if(busy)return;busy=true;serial++
try{receive(await api(op,params))}
catch(e){if(op==='create'&&size===1&&mode!=='Campaign'){toast('Playing offline • local score only');online=false;choose()}else if(room&&[403,404].includes(e.status))disconnected();else toast(e.message)}finally{busy=false}}
let polling=false
function disconnected(){
 if(drawer==='reconnect'&&panel.open)return
 drawer='reconnect'
 show(box(tag('Connection lost')+'<p>The server could not find your seat. Try reconnecting. A closed table may no longer be available.</p>'+btn('reconnect','Reconnect','gold')+btn('home','Leave table')))
}
async function poll(){
if(busy||document.hidden||showingRoll)return
if(page==='home'){refresh();return}
if(!room||g?.end&&g.end!=='First Light restored')return
if(loading||polling||drawer==='reconnect'&&panel.open)return;let lock=serial;polling=true
try{let r=await resume(room);if(lock===serial)receive(r)}catch(e){if(lock!==serial)return;if(e.status===403||e.status===404){disconnected()}else toast('Reconnecting…')}finally{polling=false}}
async function scores(){show(line(tag('Survival • Session scores'),btn('close','Close ×'))+'<h2>Leaderboard</h2><div class="group">'+[1,2,3,4,5,6,7,8].map(i=>btn('filter:'+i,i===1?'Solo':i+' players',i===filter?'picked':'')).join('')+'</div><div id="ranks">Checking records…</div><p>Ranked by waves cleared, then enemies defeated in the unfinished wave. Equal results tie. Online records reset with the server.</p>')
let f=filter,rec=+get('best'+f)||0
try{let {scores}=await api('list');if(!$('#ranks')||filter!==f)return
let rows=scores.filter(r=>r.size===f)
$('#ranks').innerHTML='<p>Device best • '+Math.floor(rec/100000)+' waves + '+rec%100000+' enemies</p>'+(rows.map((r,i)=>line('<span><b>#'+(1+rows.findIndex(x=>x.waves===r.waves&&x.kills===r.kills))+' '+r.title+'</b><small>'+r.heroes.join(' · ')+' / '+r.date+'</small></span>',r.waves+' waves + '+r.kills)).join('')||'No scores yet. Defeat one enemy online to place.')}
catch{if($('#ranks'))$('#ranks').textContent='Offline • device best '+Math.floor(rec/100000)+' waves'}}
const orbit='<label class="orbit">Angle <input data-angle aria-label="Rotate fighters" type="range" min="-180" max="180" value="0" step="5"></label>'
async function stageRigs(host){
 try{if(host)await (await import('./battle-rigs.js?v=light2')).mount(host)}
 catch(error){console.warn('Battle art fallback',error.message)}
}
function skillShowcase(){
 panel.scrollTop=0
 const cast=[...heroes.map(h=>h[0]),...bosses,...monsters]
 show(line(tag('Skill showcase'),btn('close','Close ×'))+
  '<div class="previewSelectors"><select id="castList" aria-label="Character">'+cast.map((n,i)=>'<option value="'+i+'">'+n+'</option>').join('')+
  '</select><select id="castMove" aria-label="Move"></select></div><div class="filmStage previewStage"></div><div class="line"><strong id="castName"></strong>'+orbit+btn('demonstrate','▶ Show move','gold')+'</div><p id="castInfo"></p>')
 const who=$('#castList'),move=$('#castMove'),stage=$('.previewStage')
 function preview(){
  const id=+who.value,j=+move.value,hero=id<8
  const skill=hero?power(id,false,false,j):null
  const pet=!hero&&j===3,ally=hero&&!skill.hit
  const name=move.selectedOptions[0].textContent.replace('Pet of the Light · ','')
  const base=hero?id===7?4:id: id-8
  const zone=hero||pet?-1:habitat(null,base)
  if(hero)prepareMotion(id)
  stage.innerHTML='<div class="filmSky" style="background-image:'+land(base)+'"></div>'+scenery(zone)+
    '<div class="filmActor lead">'+(hero?pic(id):pet?lightPet(id-8):pic(0))+'</div><div class="filmActor foeSide">'+(pet?beast(13):hero?(ally?pic(id===1?0:1):beast(13)):regalia(id-8,zone))+'</div>'
  $('#castName').textContent=name
  $('#castInfo').textContent=hero?skills[id][j][1]:j===3?lightNames[id-8]+' · Pet of the Light · '+petDetail(id-8):'Enemy move · '+cast[id]
  const from=stage.querySelector(hero||pet?'.lead':'.foeSide'),to=stage.querySelector(hero||pet?'.foeSide':'.lead')
  const demo=()=>{if(!from.isConnected||!panel.open)return
   perform(stage,from,to,name,{special:true,light:pet,hero:hero?id:null,support:ally,healed:ally&&!!skill.hp,shield:ally&&!!skill.shield,impact(color){
    if(!to.isConnected)return
    const hit=document.createElement('b');hit.className='filmHit';hit.textContent=ally?'Aid':'Hit';hit.style.color=color
    to.append(hit);setTimeout(()=>hit.remove(),700)
   }})
  }
  stage.querySelector('.lead').dataset.rig=hero?'h'+id:pet?'p'+base:'h0'
  stage.querySelector('.foeSide').dataset.rig=pet?'m13':hero?(ally?'h'+(id===1?0:1):'m13'):'m'+base
  Promise.race([stageRigs(stage),new Promise(resolve=>setTimeout(resolve,3500))]).then(()=>setTimeout(demo,230))
 }
 function change(){
  const id=+who.value,names=id<8?skills[id].map(s=>s[0]):[...moves[id-8],petPower(id-8,1).name]
  move.innerHTML=names.map((n,j)=>'<option value="'+j+'">'+(id>=8&&j===3?'Pet of the Light · ':'')+n+'</option>').join('')
  preview()
 }
 who.onchange=change;move.onchange=preview;change()
}

function library(){show(line(tag('Field guide • 8 heroes / 36 foes / 26 items & abilities'),btn('close','Close ×'))+btn('showcase','▶ Skill showcase','gold')+dungeonGuide()+'<details><summary>Pets of the Light · 36</summary><div class="grid">'+lightNames.map((n,i)=>'<div>'+lightPet(i)+'<b>'+n+'</b><small>From '+petName(i)+'</small></div>').join('')+'</div></details><h2>Hero canon</h2><div class="grid">' +heroes.map((h,i)=>btn('inspect:'+i,face(i)+h[0]+'<small>'+h[6]+'</small>','card')).join('')+'</div><h2>Enemies</h2><p>Malachar · ' +antagonists.Malachar+' '+antagonists.Rex+'</p><div class="grid">'+bosses.concat(monsters).map((n,i)=>'<div>'+beast(i)+'<b>'+n+'</b>'+petSkill(i)+'<small>'+petPower(i,1).name+' · '+petDetail(i)+'</small></div>').join('')+'</div><h2>Items, equipment and abilities</h2>'+cards.map((c,i)=>'<p>'+itemPic(i)+' <b>'+c[0]+'</b> • '+c[1]+'<br>'+c[2]+'</p>').join(''))}
document.addEventListener('change',e=>{if(e.target.id==='localCount'){localCount=+e.target.value;menu()}if(e.target.id==='players'){size=+e.target.value;menu()}if(e.target.id==='pick')pick=+e.target.value;if(e.target.id==='ally')ally=+e.target.value;if(e.target.id==='united')united=e.target.checked})
document.addEventListener('click',async e=>{
let el=e.target.closest('[data-do]');if(!el||busy&&!(page==='pick'&&['go','ability'].includes(el.dataset.do.split(':')[0])))return
let [op,arg]=el.dataset.do.split(':'),i=+arg
if(op==='lifeHome')return openLife()
if(op==='lifeAgain')return openLife(true)
if(op==='lifePick'){selectSkill(i);showLife();return}
if(op==='lifeMove')return sendLife(i)
if(op==='fruit'){
 const t=currentTrip()
 if(!t||el.disabled)return
 i=pickFruit(el,i,t)
 if(i==null)return
 return sendLife(i)
}
if(['solo','quickSolo','open','create','join'].includes(op)&&!/[a-z0-9]/i.test(nickname)){
 nickname='Guest '+Math.floor(100+Math.random()*900)
 if($('#nickname'))$('#nickname').value=nickname
}
switch(op){
case 'saveChess':if(!online&&g?.chess&&saveChess(g)){tableType='';menu();scrollTo(0,0)}break
case 'resumeChess':{const saved=chessSave();if(saved)restoreChess(saved);else menu();break}
case 'resumeSeat':{
 const seat=chessSeat();if(!seat){menu();break}
 busy=true
 try{receive(await resume(seat))}
 catch(e){if([403,404].includes(e.status)){forgetChessSeat(seat.id);menu();toast('This online table has expired.')}else toast('Connection lost. Try again.')}
 finally{busy=false}
 break}
case 'movie':return movie(arg||(g?.chess?'Auto Chess':undefined))
case 'cheer':cheer();break
case 'priority':case 'tribute':case 'claim':case 'tactic':case 'acLevel':case 'train':case 'scout':case 'forge':case 'attune':case 'gear':case 'freeze':case 'study':case 'match':case 'bonus':case 'reroll':case 'closeFight':case 'lock':case 'place':case 'buy':case 'sell':if(g?.chess)await formationInput(op,i,room?.seat??g.seat,online?transact:null);break
case 'voice':toggleSound();break
case 'listenPage':replayScene();break
case 'quiet':voiceOn=false;syncSound();presentScene(currentScene);break
case 'bossTale':readBoss(i);break
case 'specialty':{
 if(!g?.draft||g.end)break
 if(online)await transact('specialty',{rev:room.rev,trade:i})
 else if(pickTrade(g,nextSeat(g),i))update(g)
 break}
case 'camp':teamCamp();break
case 'campDo':{
 const [code,recipient]=arg.split('-').map(Number)
 const action={action:'Camp',card:code,seat:index,ally:recipient}
 const prior=g.campNote
 if(online)await transact('play',{rev:room.rev,action})
 else if(act(g,action))update(g)
 if(g.trip){scrollTo(0,0);break}
 if(code>=100&&code<116)teamCamp()
 else if(g.campNote&&g.campNote!==prior)toast(g.campNote)
 break}
case 'equipment':equipment();break
case 'gift':chooseGift();break
case 'extra':quickChoice('extra',i);break
case 'learn':case 'equip':case 'climb':{
 if(op==='climb'&&!confirm('Challenge floor '+(g.w+10)+'? Skip rewards and continue unranked.'))break
 const seat=index,action={seat,ally:seat,card:i,action:op==='learn'?'LearnSkill':op==='equip'?'Equip':'Climb'}
 if(online)await transact('play',{rev:room.rev,action});else if(act(g,action))update(g)
 if(op==='equip'&&g?.seat===seat)equipment()
 break}
case 'read':readPage(i);break
case 'quick':quickChoice(arg);break
case 'supplyPick':{const [kind,j]=arg.split('-');quickChoice(kind,+j);break}
case 'cast':case 'sendItem':{
 const [kind,j,target]=arg.split('-')
 const action={...ranks(),cast:op==='cast'&&j!=null?+j:undefined,seat:index,ally:op==='cast'?+kind:+target,card:op==='cast'?-1:+j,action:op==='cast'?'Skill':kind==='give'?'Give':'Use'}
 if(online)await transact('play',{rev:room.rev,action})
 else if(act(g,action))update(g)
 break}
case 'drawer':openDrawer(arg);break
case 'close':{const story=drawer==='story';if(story)stopScene();drawer='';panel.close();if(story&&g&&page==='fight')battle();break}
case 'lobby':hosting=arg==='host';menu();break
case 'type':hosting=false;tableType=arg;mode='Survival';size=arg==='local'?2:4;menu();break
case 'help':help();break
case 'explore':{
 if(page!=='home')break
 page='explore'
 view.innerHTML='<p role="status">Opening First Light…</p>'
 try{
  const {explore}=await import('./adventure.js?v=party1')
  if(page!=='explore')break
  await explore(view,where=>{
   if(where==='life')return openLife()
   if(where==='campaign')return playCompany()
   tableType=''
   menu();scrollTo(0,0)
  },()=>library())
 }catch(e){console.warn(e.message);menu();toast('First Light could not open. Refresh and try again.')}
 break
}
case 'library':library();break
case 'showcase':skillShowcase();break
case 'demonstrate':$('#castMove').onchange();break
case 'inspect':drawer='';show(line(tag('Hero • '+heroes[i][8]),btn('close','Close ×'))+'<div class="zoom heroArt">'+face(i)+'</div><h2>'+heroName(i)+'</h2><p>'+canon[i].role+' · '+canon[i].look+'</p>'+tag(canon[i].slots+' × '+canon[i].weapon+(canon[i].shield?' · '+canon[i].shield:''))+training(i,true)+'<p>HP '+heroes[i][1]+' · Attack '+heroes[i][2]+' · Defense '+heroes[i][3]+'</p>'+btn('library','Field guide'));break
case 'scores':filter=size;scores();break
case 'filter':filter=i;scores();break
case 'theme':{
let song=['Main-Theme','Journey-Toward-the-Light','City-of-Light'][i]
if(track.src.startsWith('blob:'))URL.revokeObjectURL(track.src)
track.src='/sarko-cards/'+song+'.mp3';track.loop=true;playMusic();panel.close();break}
case 'pickSong':file.click();break
case 'song':if(track.paused)playMusic();else track.pause();panel.close();break
case 'reconnect':{
 busy=true;serial++
 try{const r=await resume(room);drawer='';panel.close();receive(r);toast('Reconnected')}
 catch{panel.querySelector('p').textContent='Still disconnected. Try again or leave this table.'}
 finally{busy=false}
 break}
case 'retry':location.reload();break
case 'home':if(g?.chess&&!online&&!g.end){
 if(!saveChess(g))return
 if(panel.open)panel.close()
 tableType='';menu();scrollTo(0,0);break
}
if(g&&mode!=='Learn'&&!g.end&&!confirm('Leave this table? An active match will end for everyone.'))return
if(panel.open)panel.close();if(room?.g?.chess)forgetChessSeat(room.id);if(room)api('leave').then(()=>{if(page==='home')refresh()}).catch(()=>{});tableType='';menu();scrollTo(0,0);break
case 'acceptPet':revealed=g.last.seq;showingRoll=false;battle();break
case 'take':holder=passSeat();battle();scrollTo(0,0);break
case 'difficulty':difficulty=arg;menu();break
case 'quickSolo':size=1;mode='Survival';await transact('create',{size,mode,pick,difficulty,open:false});break
case 'mode':mode=arg;if(mode==='Duel')size=2;menu();break
case 'campaign':await playCompany();break
case 'autochess':hosting=false;tableType='local';size=1;online=false;mode='Auto Chess';choose();break
case 'local':online=false;choose();break
case 'refresh':refresh();break
case 'solo':case 'create':case 'open':await transact('create',{size,mode,pick,difficulty,localCount:mode==='Duel'?1:Math.min(localCount,Math.max(1,size-1)),open:op==='open'});break
case 'join':await transact('join',{id:arg||$('#code').value.trim().toUpperCase()});break
case 'copy':try{await navigator.clipboard.writeText(location.origin+'/sarko-cards/?join='+room.id);toast('Invite link copied.')}catch{toast('Share code '+room.id)}break
case 'resize':await transact('resize',{size:i});break
case 'reselect':delete loadout[i];choose();document.getElementById('powers-'+i)?.parentElement.scrollIntoView({block:'center'});break
case 'ability':{let [id,n]=arg.split('-').map(Number);loadout[id]=n;choose();let ready=view.querySelector('[data-do="go"]');if(!ready.disabled)ready.scrollIntoView({block:'nearest'});else view.querySelector('.heroPick')?.scrollIntoView({block:'nearest'});break}
case 'hero':delete loadout[i];if(ids.includes(i))ids=ids.filter(v=>v!==i);else if(ids.length<(mode==='Learn'?4:online?1:size))ids.push(i);else if(online)ids=[i];else toast('Remove a selected hero first.');choose();if(ids.includes(i))document.getElementById('powers-'+i)?.parentElement.scrollIntoView({block:'start'});if(online&&size>1&&ids.length)await transact('preview',{hero:i});break
case 'continue':if(!online){if(continueRun(g)){mode=g.mode;update(g)}break}await transact('continue',{choice:arg});break
case 'repick':await transact('unready',{localSeat:Number(arg)});break
case 'begin':case 'unready':await transact(op,{rev:room.rev});break
case 'go':if(busy){while(busy)await new Promise(done=>setTimeout(done,40));if(page!=='pick'||!ids.length)break}if(mode!=='Learn'&&ids.some(x=>loadout[x]==null))break;scrollTo(0,0);if(online)await transact('choose',{hero:ids,specialties:true,training:progress(lifeSlot()).xp,active:loadout[ids[0]]??0});else {if(mode==='Auto Chess'&&chessSave()&&!confirm('Start a new tournament and replace your saved Auto Chess game?'))break
const fresh=start(ids,mode,size,mode==='Survival'?new Date().toISOString().slice(0,10):String(Date.now()),pick,difficulty,true,ids.map(id=>loadout[id]??0));setTraining(fresh,ids.map((_,k)=>progress(size===1?slotChoice:k+1).xp));fresh.quizKey=String(Date.now());if(fresh.chess)fresh.timed=false;startDraft(fresh,k=>rand(fresh,fresh.quizKey+k));update(fresh)}
scrollTo(0,0);break
case 'aim':ally=i;battle();if(drawer&&!giving&&![17,18,19].includes(g.party[index].hand[card]))panel.close();break
case 'seat':giving=false;index=i;ally=i;card=-1;battle();break
case 'supply':{
let action={...ranks(),seat:index,ally,card,action:giving?'Give':'Use'}
if(online)await transact('play',{rev:room.rev,action});else if(act(g,action))update(g)
break}
case 'share':giving=!!i;if(giving&&ally===index)ally=g.party.find(x=>x.hp&&x.slot!==index).slot;battle();break
case 'card':giving=false;card=card===i?-1:i
if(!g.duel&&[17,18].includes(g.party[index].hand[card])&&g.party[ally].hp===g.party[ally].max)ally=g.party.filter(x=>x.hp).sort((x,y)=>(y.max-y.hp)-(x.max-x.hp))[0].slot
battle();break
case 'target':case 'bible':case 'gather':case 'vote':case 'grow':case 'release':case 'pet':case 'tame':{
if(op==='tame'&&i!==-1&&g.party[index].hand.some(offering)&&!confirm('Spend every meal and item in hand, even on a failed roll?'))break
let action={...ranks(),number:g.quiz?.number,answered:g.quiz?.chosen!=null,seat:index,ally:index,card:op==='pet'?-1:i,action:op==='target'?'Target':op==='bible'?'Bible':op==='gather'?'Gather':op==='tame'?'Tame':op==='vote'?'Vote':op==='grow'?'Grow':op==='release'?'Release':arg}
if(online)await transact('play',{rev:room.rev,action});else if(act(g,action))update(g)
scrollTo(0,0);break}
case 'route':{let action={seat:index,ally:index,card:i,action:'Route'};if(online)await transact('play',{rev:room.rev,action});else if(act(g,action))update(g)}scrollTo(0,0);break
case 'prize':case 'action':{
let action={...ranks(),seat:index,card:op==='prize'?i:card,action:op==='prize'?'Reward':arg,ally,united,give:giving&&op==='action'}
if(online)await transact('play',{rev:room.rev,action});else if(act(g,action))update(g)
scrollTo(0,0);break}
}
})
async function boot(){
let join=new URLSearchParams(location.search).get('join'),old
try{old=JSON.parse(sessionStorage.getItem('sarkoSeat'))}catch{}
if(old?.id&&(!join||join===old.id)){try{receive(await resume(old));return}catch(e){view.innerHTML=box('<h2>Connection lost</h2><p>Unable to reconnect. Try again or leave this table.</p>'+btn('retry','Reconnect','gold')+btn('home','Leave'));return}}
if(!join&&!old?.id){
 try{
  const saved=chessSave()
  if(saved&&sessionStorage.getItem('chessActive')===saved.seed){restoreChess(saved);return}
  const local=JSON.parse(sessionStorage.getItem('sarkoLocal'))
  if(local?.state?.party?.length&&!local.state.end&&!local.state.chess){
   if(local.state.story&&local.size===1&&local.state.mode==='Campaign')return playCompany(local)
   size=local.size;mode=local.state.mode;watchedTurn=local.state.seq||0
   local.state.gearRules??=true;upgradeTrip(local.state)
   if(local.state.questionsBySeat)local.state.quiz=local.state.questionsBySeat[local.state.seat]
   update(local.state);toast('Local game resumed');return
  }
 }catch{saveLocal(null)}
}
if(join&&/^[0-9a-f]{8}$/i.test(join)){hosting=false;tableType='online';size=4}
menu()
if(join&&/^[0-9a-f]{8}$/i.test(join)){$('#invite').open=true;$('#code').value=join.toUpperCase();toast('Invite loaded. Select Join to take a seat.')}

}

function arena(h,e,mine,seat){
 const zone=g.duel||g.mode==='Learn'?-1:habitat(g.dungeon,e.id)
 const ready=legal(g)
 function unit(x,foe){
  const hero=x.slot!=null,selected=!foe&&x===h
  const art=hero?pic(x.id):regalia(x.id,zone)
  const health=x.hp?'♥ '+x.hp+'/'+x.max+(x.shield?' ⛨'+x.shield:'')+(x.bonus?' +'+x.bonus:''):'KO'
  const content=art+(hero&&x.pet?'<div class="companion" data-pet="'+x.id+'" data-rig="p'+x.pet.id+'">'+lightPet(x.pet.id)+'</div>':'')+'<b>'+x.name+'</b><span>'+health+'</span><div class="bar"><div style="width:'+100*x.hp/x.max+'%"></div></div>'
  const cls='unit '+(x.hp&&x.hp*4<=x.max?'critical ':'')+(selected?'acting ':'')+(!x.hp?'down ':'')+(foe?'opponent':'')
  const key=' data-unit="'+(hero?'h':'m')+x.id+'" data-rig="'+(hero?'h':'m')+x.id+'"'
  if(g.mode!=='Learn'&&!foe&&mine&&ready.length>1&&ready.includes(x.slot))return '<button class="'+cls+'"'+key+' data-do="seat:'+x.slot+'">'+content+'</button>'
  return '<div class="'+cls+'"'+key+'>'+content+'</div>'
 }
 const party=g.duel?[h]:g.party
 const incoming=g.duel?(e.block===99?'Evade ready':'Blocks '+(e.block||0)+(e.fruit===10?' +1':'')+' damage'):
  e.move+' · '+e.power+' damage'+(e.splash?' · Others −'+(e.area||1):'')+(e.pierce?' · Ignores shields':e.armor?' · +2 shields':'')
 const risk=!g.duel&&(e.power>=h.hp+(h.bonus||0)+(e.pierce?0:h.shield||0)||e.splash)
 const threat=g.duel?'duel':e.open?'opening':risk?'danger':''
 const status=(e.scale>1?e.scale+'× HP · ':'')+(e.mark?'Marked · ':'')+(e.open?'Opening +3 · ':e.braced?'Braced · ':'')
 return '<section class="arena"><div class="turn" role="status">'+(g.dungeon?g.dungeon.name+' · ':'')+(mine?'Your turn · '+seat:seat+'’s turn')+orbit+'</div>'+
 '<div class="field '+(g.duel||g.mode==='Learn'?'Light':g.dungeon?.name==='Hidden Jungle'?'Earth jungle':g.dungeon?.land||realm(e.id))+'">'+scenery(zone)+'<div class="glints" aria-hidden="true">'+Array.from({length:18},(_,k)=>'<i style="left:'+(k*37%99)+'%;top:'+(k*17%94)+'%;animation-duration:'+(3+k%5*.72)+'s;animation-delay:-'+k*.47+'s"></i>').join('')+'</div><div class="team '+(party.length>4?'large':'')+'">'+party.map(x=>unit(x,false)).join('')+'</div>'+
 '<div class="rival">'+unit(e,true)+'<small class="threat '+threat+'">'+(risk?'⚠ ':'')+status+incoming+'</small></div></div>'+
 (g.flank?.length?'<div class="targetRow" aria-label="Choose a target">'+[e,...g.flank].sort((a,b)=>a.place-b.place).map(x=>btn('target:'+x.id,regalia(x.id,zone)+'<span><b>'+x.name+'</b><small>'+(x===e?'✓ ':'')+'♥ '+x.hp+' · Hit '+x.power+'</small></span>',x===e?'aimed':'',!mine||x===e)).join('')+'</div>':'')+
 '<div class="ticker" aria-live="polite">'+(g.last?g.last.name+' · '+g.last.action+' · '+g.last.frames.map(f=>f.dest.name+' '+f.amount).join(' / '):'The golden ring shows whose turn it is.')+'</div></section>'+
 (!mine&&!g.duel?btn('cheer','✦ Cheer for '+h.name,'cheer'):'')
}
const reduced=matchMedia('(prefers-reduced-motion:reduce)')
function burst(node,color){
 for(let i=0;i<12;i++){
  const a=i*Math.PI/6,r=24+i%3*10
  const dot=document.createElement('i')
  dot.className='spark';dot.style.color=color;node.append(dot)
  dot.animate([{opacity:1,transform:'scale(1)'},{opacity:0,transform:'translate('+Math.cos(a)*r+'px,'+Math.sin(a)*r+'px) scale(.25)'}],{duration:480,easing:'ease-out'}).onfinish=()=>dot.remove()
 }
}
function cheer(){
 const hero=$('.acting'),label=$('.ticker')
 if(!hero||!label)return
 label.textContent='✦ Go, '+g.party[index].name+'!'
 if(!reduced.matches&&!hero.querySelector('.spark'))burst(hero,'#ffe584')
}
function animateTurn(x){
 const field=$('.field')
 if(!field||!x.frames.length)return

 const find=v=>field.querySelector('[data-unit="'+(v.hero?'h':'m')+v.id+'"]')
 const step=Math.min(820,1700/x.frames.length)
 x.frames.forEach((f,i)=>setTimeout(()=>{
  if(!field.isConnected)return
  const from=f.source.pet?field.querySelector('[data-pet="'+x.actor+'"]'):find(f.source),to=find(f.dest)
  if(!from||!to)return
  if(x.supply){
   itemMotion(from.querySelector('.sprite')||from,to.querySelector('.sprite')||to,itemPic(x.used),x.used,x.action==='Give')
   if(x.action==='Give'){
    const note=document.createElement('strong')
    note.className='impactText';note.textContent='Received '+cards[x.used][0];to.append(note)
    setTimeout(()=>note.remove(),1100);return
   }
  }
  const healed=f.after>f.dest.hp,shield=f.fx==='heal'&&f.amount.includes('shield')
  const name=x.skill&&f.source.hero?x.action:f.fx==='heal'?(healed?'Heal':shield?'Shield':f.label):f.fx==='evade'?'Wind veil':f.label
  const blocked=f.fx==='enemy'&&f.after===f.dest.hp
  const bar=to.querySelector('.bar'),before=100*f.dest.hp/f.dest.max,after=100*f.after/f.dest.max
  if(bar&&!reduced.matches&&before!==after)bar.firstElementChild.style.width=before+'%'
  perform(field,from,to,f.fx==='Strike'&&!x.skill?'Strike':name,{
   evade:f.fx==='evade',rigMove:f.source.hero?x.action:f.label,special:!x.supply&&(x.skill&&f.source.hero||f.source.pet||f.fx==='enemy'),light:!!f.source.pet,hero:f.source.hero?f.source.id:null,support:f.fx==='heal',healed,shield:shield||blocked,blockSelf:x.action==='Guard'&&f.source.hero,
   impact(color){
    if(bar&&before!==after){
     bar.firstElementChild.style.width=after+'%'
     if(!reduced.matches&&before>after){
      const loss=document.createElement('i')
      loss.className='loss';loss.style.left=after+'%';loss.style.width=(before-after)+'%';bar.append(loss)
      loss.animate([{scale:'1 1'},{scale:'0 1'}],{duration:390,easing:'ease-out'}).onfinish=()=>loss.remove()
     }
    }
    const hit=document.createElement('strong')
    hit.className='impactText';hit.textContent=f.amount;hit.style.color=color;to.append(hit)
    if(reduced.matches){setTimeout(()=>hit.remove(),650);return}
    hit.animate([{transform:'translateY(0)'},{transform:'translateY(-30px)',opacity:0}],{duration:800,easing:'ease-out'}).onfinish=()=>hit.remove()
   }
  })
 },i*step))
}
observeTable({api,view,avatar,who,state:()=>({room,g,page,online})})
boot();setInterval(()=>{if(room)poll()},2300);setInterval(()=>{if(page==='home'&&!document.hidden)refresh()},5000)
document.addEventListener('input',e=>{if(e.target.id==='nickname')nickname=e.target.value.replace(/[^a-zA-Z0-9 _-]/g,'').slice(0,14)})
const music=$('#music'),file=$('#file');music.textContent='♫ Music'
track.volume=.22
music.onclick=()=>show(line(tag('Background music'),btn('close','Close ×'))+'<h2>Sarko soundtrack</h2><div class="growth">'+['Main Theme','Journey Toward the Light','City of Light'].map((name,i)=>btn('theme:'+i,'♫ '+name)).join('')+'</div><p>Tap a track to play it on repeat, or choose a private song from your device.</p><div class="row">'+btn('pickSong','Choose music','gold')+btn('song',track.paused?'Play':'Pause','',!track.src)+'</div><p><label>Volume <input id="volume" type="range" min="0" max="100" value="'+Math.round(track.volume*100)+'"></label></p>')
function playMusic(){voiceOn=true;syncSound();track.play().catch(()=>{track.removeAttribute('src');toast('Choose a playable music file.')})}
file.onchange=()=>{if(file.files[0]){panel.close();if(track.src.startsWith('blob:'))URL.revokeObjectURL(track.src);track.src=URL.createObjectURL(file.files[0]);playMusic()}}
document.addEventListener('input',e=>{if(e.target.id==='volume')track.volume=Number(e.target.value)/100})
track.onplay=()=>music.textContent='♫ Music'
track.onpause=()=>music.textContent='♫ Music'

