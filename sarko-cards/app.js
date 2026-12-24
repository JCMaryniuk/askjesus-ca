import {petLessons,petPower,petName,odds,offering,combo,power,requiredAction,lessons,sceneMs,awards,heroes,bosses,monsters,fruit,cards,moves,start,act,legal,canLink,boss} from './game.js'
const $=q=>document.querySelector(q),view=$('#view'),panel=$('#panel')
const get=k=>{try{return localStorage.getItem('sarkoCCG.'+k)}catch{}}
const put=(k,v)=>{try{localStorage.setItem('sarkoCCG.'+k,v)}catch{}}
let nickname=''
const avatar=i=>i==null?'':`<span class="avatar">${pic(i)}</span>`
const who=i=>room?.p[i]?.nickname||(i===0?nickname:'')||'Player '+(i+1)
let difficulty='Easy',mode='Survival',size=1,pick=0,ids=[],room=null,g=null,page='',busy=false,index=0,ally=0,card=-1,united=false,clock,msg,filter=1,online=false,serial=0,loading=false
const btn=(action,text,cls='',off=false)=>'<button data-do="'+action+'" class="'+cls+'" '+(off?'disabled':'')+'>'+text+'</button>'
const tag=t=>'<div class="tag">'+t+'</div>', box=t=>'<section class="box">'+t+'</section>', line=(a,b)=>'<div class="line">'+a+b+'</div>'
const pic=(i,extra='')=>'<div role="img" aria-label="'+heroes[i][0]+' hero card" class="portrait" style="background-image:url('+(i<4?'dawn':'light')+'.png);--x:'+i%4*100/3+'%;'+extra+'"><span class="ability"><strong>'+heroes[i][6]+'</strong>'+heroes[i][7]+'</span></div>'
const beast=i=>'<div role="img" aria-label="'+(bosses[i]||monsters[i-13])+'" class="foe" style="background-image:url('+(i>=12?'night':'bosses')+'.png);background-size:400% '+(i>=12?'100':'300')+'%;background-position:'+(i===12?100:i>=13?(i-13)*100/3:i%4*100/3)+'% '+(i>=12?50:Math.floor(i/4)*50)+'%;aspect-ratio:'+(i>=12?'2/3':'1')+'"></div>'
function die(n){return '<span class="die" aria-label="Rolled '+n+'">'+Array.from({length:9},(_,i)=>'<i class="'+(['','4','08','048','0268','02468','023568'][n].includes(i)?'pip':'')+'"></i>').join('')+'</span>'}
function toast(t){clearTimeout(msg);$('#notice').textContent=t;msg=setTimeout(()=>$('#notice').textContent='',4500)}
function show(t){panel.innerHTML=t;if(!panel.open)panel.showModal()}
let intro=null,timer
const voice=new Audio(),titles=["Your company","Take turns","Your die","Your hand","Equip your hero","Time your cards","Read the enemy","Strike or Guard","Dodge","Use a skill","Stand together","Enemy tricks","Hearts and honors","Break their guard","The lost beacon","Choose together","Survive the waves","Climb the ladder","Defeat the guardian","Your first fight","Face your rival"]
let spoken=-1,voiceOn=false
const sound=document.createElement('button')
sound.id='sound';sound.textContent='Sound off';$('nav').prepend(sound)
sound.onclick=toggleSound
function syncSound(){
 sound.textContent=voiceOn?'Mute':'Sound off'
 sound.setAttribute('aria-pressed',String(voiceOn))
 document.querySelectorAll('[data-do="voice"]').forEach(el=>el.textContent=voiceOn?'Voice on • Mute':'▶ Listen')
 track.muted=!voiceOn
 if(!voiceOn){voice.pause();callout.pause()}
}
function toggleSound(){voiceOn=!voiceOn;syncSound()
 if(voiceOn&&spoken>=0){let id=spoken;stopVoice();say(id)}
}
function stopVoice(){voice.pause();spoken=-1}
function say(id){
if(spoken===id)return
stopVoice();spoken=id
if(!voiceOn||id<0)return
voice.src='voice/'+id+'.mp3'
voice.play().catch(()=>{if(spoken===id&&voiceOn){voiceOn=false;syncSound();document.querySelectorAll('[data-do="voice"]').forEach(x=>x.textContent='▶ Listen')}})
}
function scene(list,n){
let [title,left,right,copy]=list[n]
let art=i=>i>=8?beast(i):pic(i)
let id=({'Tame a pet':40,'Command and merge':41,'Healing items':42,'Linked skills':43,'Turn replay':44,'Break their guard':45})[title]??titles.indexOf(title)
say(id)
let short=["Choose linked heroes","One turn each","6 = +1 shield • except Dodge","One card + one action","Match weapon • +2 Strike","Follow the highlighted action","Blue die = enemy attack","Strike hits • Guard counters","Green = evade • gray = hit taken","Tap a target, then Skill","Once per wave • block 3 more","Watch for splash and piercing","Gold heart = 5 HP","Open their guard • +3 damage","5 chapters • heal after each","Vote for your route","1 → 2 → 3 → Boss","More waves = higher rank","Defeat one boss together","Waiz marks → Diago strikes","Last hero standing wins" ][id]||copy
return '<div class="center"><h2>'+title+'</h2><div class="scene">'+art(left)+(title==='Dodge'?'<div>'+dodgePreview(3,false)+'</div>':title==='Read the enemy'?die(right):art(right))+'</div><p>'+short+'</p>'+btn('voice',voiceOn?'Voice on • Mute':'▶ Listen','gold')+'<details><summary>Full rules</summary>'+copy+'</details></div><div class="progress" style="animation-duration:'+sceneMs+'ms"></div>'
}
function movie(n=0){
clearTimeout(clock)
let list=lessons(mode).concat(petLessons(mode)),last=n===list.length-1
show(line(tag('First Light • '+(n+1)+' / '+list.length),btn('close','Close ×','bare'))+scene(list,n)+'<div class="line gap">'+btn('prev:'+Math.max(0,n-1),'Back','',n===0)+btn('pause:'+n,'Pause')+btn(last?'close':'next:'+(n+1),last?'Finish':'Next →','gold')+'</div>')
clock=setTimeout(()=>last?panel.close():movie(n+1),sceneMs)}
let petIntro=false
function finishLesson(){
if(!petIntro&&petLessons(mode).length){
petIntro=true;intro.votes=[];let delay=petLessons(mode).length*sceneMs;intro.until=Date.now()+delay;lesson(delay,[])
}else update(intro.game)}
function lesson(left,votes){
clearTimeout(timer)
let list=petIntro?petLessons(mode):lessons(mode),n=Math.max(0,list.length-Math.ceil(left/sceneMs))
let voted=online&&votes.includes(room.seat)
view.innerHTML=box(line(tag((petIntro?'Pet tutorial':mode)+' • '+(n+1)+' / '+list.length),btn('home','Leave'))+scene(list,n)+line(tag('Skip votes • '+votes.length+' / '+size),btn('skip',voted?'Vote recorded':online?'Vote to skip':'P'+(votes.length+1)+' • Skip','gold',voted)))
let delay=left-(list.length-n-1)*sceneMs
timer=setTimeout(()=>{if(page!=='intro')return
if(n+1<list.length)lesson(left-delay,votes)
else if(online)poll()
else finishLesson()},delay)
}
panel.onclose=()=>{clearTimeout(clock);if(panel.querySelector('.scene')){stopVoice();if(g?.story&&page==='fight')battle()}}
function help(){show(line(tag('Field guide'),btn('close','Close ×'))+'<h2>One card. One action.</h2><p>Each hero starts with Healing Balm and two other cards from a personal 24-card deck. Choose up to one before acting. Gear replaces the previous card of its type. Meals last one wave. Items and skill cards resolve once. Choose the matching action for a skill card. Draw one after acting, up to four. Empty decks reshuffle.</p><p>Solo players choose a ready hero. In a group, seats take turns. Once every living hero acts, everyone readies. A skill rests for the hero’s next turn. Living partners activate the bonus printed on the card. Use skills back to back with different heroes in one wave for +1 damage, or +3 with linked partners. Sarko grants shields instead. Choose a living portrait for support. Stew, balm and buckler go to that target before your action. Sarko and Naomi also block with their defense while healing. Shields absorb damage before bonus hearts and health. You can hold 8 shields.</p><p>Every action rolls a die. A six grants one shield on Strike, Guard or Skill. Dodge uses the roll to evade instead. Arrows point from attacker to target. A selected card highlights its required move. Green dice evade. A braced enemy reduces ordinary Strikes by 3, to a minimum of 1, and counters them for 2 extra damage. Guard against a brace, fully block or dodge to earn +3 on the next hit in Campaign, Challenge or Survival. A Strike spends a mark for +2 and bypasses a brace.</p><p><b>Strike</b> uses ATK plus weapon mastery. <b>Guard</b> blocks DEF and deals 1. <b>Dodge</b> rolls a die against your threshold. Success deals 3 and avoids the attack, failure deals 1. Defeating an enemy cancels its move. United Stand blocks 3 extra and adds 2 to a Guard counter once a wave with two living teammates.</p><p><b>Survival</b> carries health forward. Fight 1, 2, 3 monsters, then a boss, then 4, 5, 6 and another boss. The front enemy attacks, gaining 1 damage per two waiting monsters up to 3. Bosses gain 1 damage at half health. Stalling increases damage. Boss victories revive and heal half maximum health, rounded up, and give each hero a reward. Malachar guards wave 20. Daily UTC encounter order is shared.</p><p><b>Pets</b> In Survival and Campaign the most recently defeated creature is available to each hero. Offer every item and meal in hand once. Hit its target on a six-sided die to tame it. Keep or replace on a merge to level up that creature’s power. Choose one free pet move before acting. Special is once per wave. Pets last for this run.</p><p><b>Campaign</b> is an online adventure for 2–4. Clear five chapters together. After each victory, keep gear, cards and bonuses, revive fallen heroes and restore half health. Vote twice to choose your route. The first voter breaks ties. Only a full party knockout loses the fight. Finish in one session. Leaving closes the table.</p><p><b>Duel</b> pits two chosen heroes against each other. Guard or Dodge protects against the next turn. Player two starts with 2 shields. From turn 20, both lose 2 HP every two turns. Last standing wins.</p>'+btn('movie','Replay tutorial','gold'))}
async function api(op,data={}){
let r=await fetch('api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op,nickname,id:room?.id,token:room?.token,...data}),signal:AbortSignal.timeout(9000)})
let result=await r.json();if(!r.ok)throw Object.assign(new Error(result.error),{status:r.status});return result}
async function resume(seat){
let {id,token,checkpoint}=seat
try{return await api('poll',{id,token})}
catch(e){
if(e.status!==404||!checkpoint)throw e
let recovered=await api('recover',{id,token,checkpoint})
toast('Survival restored • unranked')
return recovered
}}
function saveRoom(){try{sessionStorage.setItem('sarkoSeat',room?JSON.stringify({id:room.id,token:room.token,checkpoint:room.checkpoint}):'')}catch{}}
function menu(){queue.length=0;watchedTurn=0;endReel();stopVoice();clearTimeout(timer);intro=null;if(mode==='Learn')mode='Survival';
page='home';g=null;room=null;saveRoom();serial++;ids=[];online=false
view.innerHTML='<section class="splash"><div>'+tag('Sarko • The card game')+'<h1>First Light</h1><p>Gather your heroes in the Guild Hall.</p><div class="row">'+btn('learn','Guided battle','gold')+btn('library','View cards')+'</div></div><div class="spread">'+[0,1,2,3].map((i)=>pic(i,'--a:'+(i-1.5)*7+'deg;--y:'+(i===0||i===3?13:-6)+'px')).join('')+'</div></section><div class="columns">'+box('<label>Player name • required <input required id="nickname" maxlength="14" placeholder="Player" value="'+nickname+'"></label><p class="rotate">Try turning your phone sideways for the battle.</p>'+tag('01   /   Choose a battle')+'<div class="choices">'+['Survival','Campaign','Challenge','Duel'].map((m,i)=>btn('mode:'+m,gem([1,3,0,2][i])+m+'<small>'+['Endless waves','Online story','One boss','Head to head'][i]+'</small>',mode===m?'picked':'')).join('')+'</div>'+tag('02   /   Players')+'<div class="group">'+[1,2,3,4].map(n=>btn('size:'+n,n===1?'Solo':n+' players',size===n?'picked':'',mode==='Duel'&&n!==2||mode==='Campaign'&&n===1)).join('')+'</div>'+(mode==='Campaign'?'<h3>The lost beacon</h3><p>Five chapters • Vote on paths, rescue allies and face Malachar together. Allow one sitting.</p><div class="group">'+['Easy','Medium','Hard'].map(d=>btn('difficulty:'+d,d,d===difficulty?'picked':'')).join('')+'</div><small>'+({Easy:'Family • enemies have 20% fewer hearts and hit for 1 less.',Medium:'Standard hearts and damage.',Hard:'Enemies have 25% more hearts and hit for 1 more.'}[difficulty])+'</small>':'')+(mode==='Challenge'?'<select aria-label="Choose boss" id="pick">'+bosses.map((m,i)=>'<option value="'+i+'" '+(pick===i?'selected':'')+'>'+m+'</option>').join('')+'</select>':'')+'<p>'+(size===1?'Choose four heroes. Control each hero in turn.':mode==='Duel'?'One hero each. Two rival players.':'One hero each. United Stand unlocked.')+'</p><div class="row">'+(size===1?btn('solo','Choose heroes →','gold'):btn('create','Private room','gold')+btn('open','Public table')+(mode==='Campaign'?'':btn('local','Pass & play')))+'</div>')+box('<div class="hall">'+tag('✦   FIRST LIGHT   ✦')+'<h2>Guild Hall</h2><small>Join an open table or enter a private code</small></div><div class="row"><input id="code" maxlength="8" placeholder="Room code" aria-label="Room code">'+btn('join','Join')+btn('refresh','Refresh','bare')+'</div><div id="tables" class="gap"></div><section id="records"></section><small class="gap">Private rooms use an invite code. Public tables are visible to everyone. No account or chat required.</small>')+'</div><p class="center">Playtest edition  •  Shared scores last for this server session. Your personal best stays on this device.</p>'
refresh()}
async function refresh(){if(loading)return;loading=true;try{let {tables,scores,records}=await api('list');if(page!=='home')return;
let leaders=scores.filter(r=>r.size===size).slice(0,3),best=records?.[size]||{}
$('#records').innerHTML=line(tag('♛ Top runs • '+(size===1?'Solo':size+' players')),btn('scores','All ranks','bare'))+
(leaders.map(r=>line('<b>#'+(1+leaders.findIndex(v=>r.waves===v.waves&&r.kills===v.kills))+' '+r.title+'</b>',r.waves+' waves + '+r.kills)).join('')||'<small>Clear an enemy in Survival to set the first record.</small>')+
'<div class="podium">'+['damage','help','plans'].map((k,i)=>'<div>'+tag(['Damage','Aid','Tactics'][i])+'<b>'+(best[k]?.value??'—')+'</b><small>'+(best[k]?.hero||'Open')+'</small></div>').join('')+'</div><small>Server session · Your device best '+Math.floor((+get('best'+size)||0)/100000)+' waves</small>'
let avail=tables.sort((a,b)=>Number(b.mode===mode&&b.size===size)-Number(a.mode===mode&&a.size===size))
$('#tables').innerHTML=avail.map(t=>'<div class="tableRow"><div class="round">'+Array.from({length:t.size},(_,i)=>'<i class="'+(i<t.count?'taken':'')+'" style="--r:'+(360*i/t.size)+'deg"></i>').join('')+'✦</div>'+line('<span>'+t.title+'<small>'+t.mode+(t.mode==='Campaign'?' • '+t.difficulty:'')+' • '+t.count+'/'+t.size+' seats</small></span>',btn('join:'+t.id,'Join table','gold'))+'</div>').join('')||'<div class="tableRow"><div class="round">✦</div><p>No open tables yet. Choose 2–4 players and open a public table.</p></div>'}
catch{if($('#tables'))$('#tables').textContent='Lobby offline. Guided battle and pass & play still work.'}finally{loading=false}}
function choose(){
page='pick';let need=size===1?4:online?1:size,other=room?.p.flatMap((p,i)=>i===room.seat?[]:p.ids)||[],locked=room?.p[room.seat].ids.length
view.innerHTML=line(tag(mode+(mode==='Campaign'?' • '+room.difficulty:'')+' • '+(online?room.title:'Local table')),btn('home','Leave'))+
(online&&size>1?box(line('<div>'+tag(room.open?'Public table':'Invite code')+'<b class="big">'+room.id+'</b></div>',btn('copy','Copy invite'))+'<p>'+Array.from({length:size},(_,i)=>'<div class="member">'+avatar(room.p[i]?.ids[0]??(i===room.seat?ids[0]:null))+who(i)+(i===0?' Host':'')+(i===room.seat?' (you)':'')+' • '+(room.p[i]?room.p[i].ids.length?heroes[room.p[i].ids[0]][0]+' ✓ Ready':'Choosing':'Open')+'</div>').join('')+'</p>'+line(locked?btn('unready','Change hero'):'',room.seat===0?btn('begin','Start game','gold',room.p.length!==size||room.p.some(x=>!x.ids.length)):'Waiting for host to start')):'')+
'<h2>'+(locked?'Waiting for the party':need===1?'Choose your hero':'Choose '+need+' heroes')+'</h2><p>'+(locked?'You’re ready. The host starts after everyone clicks Ready.':online&&size>1?'Each player chooses one unique hero.':'Tap a card to add or remove it. '+(size>1?'Select in player order.':'Choose partners to activate their bonuses.'))+'</p>'+
'<div class="grid">'+heroes.map((h,i)=>btn('hero:'+i,pic(i)+'<small>'+(other.includes(i)?'Taken':ids.includes(i)?'✓ '+(ids.indexOf(i)+1)+' • ':'')+h[8]+'</small>','card '+(ids.includes(i)?'picked':''),other.includes(i)||locked)).join('')+'</div><div class="line gap"><div>'+tag('Selected • '+ids.length+' / '+need)+'<p>'+ids.map(x=>heroes[x][0]+(ids.concat(other).includes(heroes[x][5])?' ✦':'')).join(' · ')+'</p></div>'+btn('go',online&&size>1?'Ready':'Start battle','gold',ids.length!==need||locked)+'</div>'}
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
function report(x){
return '<div class="receipt" role="status">'+die(x.roll)+'<div>'+tag((size>1?who(x.seat)+' · ':'')+x.name+' • '+x.action+' • Rolled '+x.roll)+'<b>'+x.outcome+'</b>'+(x.card?' · '+x.card:'')+x.lines.map(l=>'<div>'+l+'</div>').join('')+'</div></div>'
}
let autoMode=false
const autoSwitch=document.createElement('button')
autoSwitch.dataset.do='auto'
function showMode(){
autoSwitch.textContent='Auto Mode '+(autoMode?'✓ On':'Off')
autoSwitch.setAttribute('aria-pressed',String(autoMode))
}
showMode()
$('nav').prepend(autoSwitch)
function assist(s,seat,intent){
let h=s.party[seat],enemy=s.duel?s.party[1-seat]:s.foe
if(s.end||s.reward||s.story?.vote||!legal(s).includes(seat)||!h?.hp)return null
let skill=power(h.id,canLink(s,h),enemy.mark)
function move(action,id,target=seat){
return {seat,action,ally:target,card:id==null?-1:h.hand.indexOf(id),united:false}
}
let has=id=>h.hand.includes(id)
if(intent==='attack'){
if(!h.cd&&skill.hit+combo(s,h)>heroes[h.id][2]+(h.weapon===h.id?2:h.weapon>=0?1:0))
return move('Skill',!enemy.mark&&has(21)&&!skill.mark?21:h.fruit<0&&has(13)?13:null)
return move('Strike',[20,h.id,21,9,14,...h.hand.filter(id=>id<8)].find(id=>has(id)&&(id!==21||!enemy.mark)&&(id>=8||h.weapon!==h.id)&&(id!==9&&id!==14||h.fruit<0)))
}
if(intent==='defend'){
if(has(22)&&(enemy.pierce||enemy.power>heroes[h.id][3]))return move('Dodge',22)
return move('Guard',[19,15,10,23,11].find(id=>has(id)&&(id!==19||h.shield<8)&&(id>=17||h.fruit<0)))
}
let target=Number(intent),x=s.party[target]
if(!Number.isInteger(target)||!x?.hp||x.hp>=x.max||s.duel&&target!==seat)return null
if(!h.cd&&(skill.hp||h.fruit===12||has(12)))return move('Skill',h.fruit!==12&&has(12)?12:null,target)
if(has(18)||has(17))return move('Guard',has(18)?18:17,target)
if(target===seat){
if(h.fruit===9||has(9))return move('Strike',h.fruit===9?null:9)
if(!h.cd&&(h.fruit===8||has(8)))return move('Skill',h.fruit===8?null:8)
}
return null
}

const itemIcons=['🗡️','⚔️','🗡️','🔨','⚔️','🔱','🏹','🏹','❤️','☀️','🕊️','⌛','🤲','✨','⭐','🪶','🎯','🍲','🧴','🛡️','⚔️','🌟','💨','🛡️']
function itemPic(id){return '<span class="itemPic" aria-hidden="true">'+itemIcons[id]+'</span>'}
function focusEasy(){
if(autoMode&&matchMedia('(max-width:760px),(max-height:600px)').matches)
$('.easyDeck')?.parentElement.scrollIntoView({block:'center'})
}
function easyDeck(h){
let heal=g.party.map((x,j)=>g.duel&&j!==index?'':btn('assist:'+j,avatar(x.id)+'<span>♥</span><b>'+(index===j?'Heal me':size===1?x.name:who(j))+'</b><small>'+x.hp+' / '+x.max+'</small>','helpHero',!assist(g,index,j))).join('')
return '<div class="easyDeck">'+btn('assist:attack',gem(0)+'Attack','rush')+btn('assist:defend',gem(1)+'Defend','protect')+'</div><div class="easyHeals">'+heal+'</div><div class="kit">'+h.hand.map(id=>'<span title="'+cards[id][0]+'">'+itemPic(id)+'<small>'+cards[id][0]+'</small></span>').join('')+'</div>'
}
function tile(i,j,reward=false){let c=cards[i];return btn((reward?'prize:':'card:')+j,itemPic(i)+tag(requiredAction(i)||c[1])+'<div>'+c[0]+'</div><small>'+c[2]+'</small>',(i>=8&&i<17?'fruit ':i>=20?'skill ':'')+(card===j&&!reward?'picked':''))}
let watchedTurn=0
const queue=[]
function update(newGame){if(!newGame.story)stopVoice();
clearTimeout(timer);intro=null;g=newGame;index=g.seat;ally=index;card=-1;united=false;page='fight'
if([0,6].includes(g.party[index].id)&&!g.duel)ally=g.party.filter(x=>x.hp).sort((x,y)=>(y.max-y.hp)-(x.max-x.hp))[0]?.slot??index
if(g.mode==='Survival'){let prev=Number(get('best'+size)||0),score=g.cleared*100000+g.kills;if(score>prev)put('best'+size,score)}
battle()
if(g.last&&g.turn>watchedTurn&&get('clips')!=='off'&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
let events=watchedTurn||g.turn<=size?(g.recent||[g.last]).filter(x=>x.turn>watchedTurn):[g.last]
queue.push(...events)
if(!$('#reel'))nextReel()
}
watchedTurn=g.turn
if(autoMode)requestAnimationFrame(focusEasy)
}
function dodgePreview(limit,guaranteed){
return '<div class="odds">'+[1,2,3,4,5,6].map(n=>'<span class="'+(guaranteed||n>=limit?'win':'miss')+'">'+die(n)+'</span>').join('')+'</div><small>'+(guaranteed?'Guaranteed':limit+'+')+' • Evade + hit 3<br>Miss • hit 1</small>'
}
function skillPreview(h,e,f){
let x=g.party[ally],link=canLink(g,h),marked=e.mark||h.hand[card]===21
let p=power(h.id,link,marked),attack=p.hit,hp=p.hp+Number(f===12),sh=p.shield
let boost=combo(g,h)
if(attack)attack+=boost;else sh+=boost
let bits=[]
if(attack)bits.push('Hit '+(attack+Number(f===13)+(e.open?3:0)))
let roomHP=Math.max(0,x.max-x.hp-(h.hand[card]===18?4:h.hand[card]===17?2:0))
if(hp)bits.push(!roomHP?'Full HP':'+'+Math.min(hp,roomHP)+' ♥ '+x.name)
if(p.block)bits.push('Block '+p.block)
if(sh)bits.push('+'+Math.min(sh,8-x.shield)+' shield '+x.name)
if(p.self)bits.push('+'+p.self+' shield')
if(p.pierce)bits.push('Pierce')
if(p.mark)bits.push('Mark')
if(f===8)bits.push('Self heal 1')
return bits.join(' • ')
}
const collapsed=new Set()
document.addEventListener('toggle',ev=>{
let el=ev.target,key=el.dataset?.panel
if(key&&el.isConnected){if(el.open)collapsed.delete(key);else collapsed.add(key)}
},true)
function fold(key,title){return '<details data-panel="'+key+'" '+(collapsed.has(key)?'':'open')+'><summary>'+title+'</summary>'}
function pets(h){
if(!g.story&&g.mode!=='Survival')return ''
let out='',p=h.pet,id=h.offer,items=h.hand.filter(offering)
function info(id,lv){
let q=petPower(id,lv)
return '<b>'+q.name+'</b> · '+q.hit+' hit'+(q.hp?' · +'+q.hp+' HP':'')+(q.armor?' · +'+q.armor+' shield':'')+(q.effect?' · '+q.effect:'')
}
if(p)out+='<section class="pet">'+beast(p.id)+'<div>'+tag(petName(p.id)+' • Lv '+p.level)+info(p.id,p.level)+'<div class="row">'+btn('pet:Pet','Bite 1','',h.petTurn===g.turn)+btn('pet:PetSkill','Special','gold',h.petTurn===g.turn||h.petWave===g.w)+'</div></div></section>'
if(Number.isInteger(id)){
let lv=(p?.level||0)+1
out+='<section class="pet">'+beast(id)+'<div>'+tag('Tame '+petName(id)+' • '+odds(id)+'+ on D6')+info(id,lv)+'<small>'+(items.length?'Spend all, even on a miss • '+items.map(c=>cards[c][0]).join(', '):'Need an item or meal')+'</small><div class="row">'+(p?btn('tame:0','Merge • keep '+petName(p.id),'',!items.length):'')+btn('tame:1',p?'Merge • replace':'Roll to tame','gold',!items.length)+'</div></div></section>'
}
return out}
function turnBanner(){
if(g.end)return ''
let mine=!online||size===1||room.seat===g.seat
let h=g.party[g.seat],lead=g.story?.vote?'Vote':g.reward?'Pick a reward':'Turn '+(g.turn+1)
return '<div class="turnBanner '+(mine?'active':'')+'" role="status">'+avatar(h.id)+'<div>'+tag(lead)+'<strong>'+(mine?'Your move':who(g.seat)+'’s move')+' · '+h.name+'</strong></div><div class="order">'+g.party.map((x,i)=>'<span class="'+(i===g.seat?'current':'')+'">'+(i===g.seat?'▶ ':'')+(size===1?x.name:who(i))+(x.hp?'':' · KO')+'</span>').join('')+'</div></div>'
}
function recaps(){
return '<div class="recaps">'+(g.recent||[]).slice(-Math.max(3,size)).map(x=>btn('watch:'+x.turn,avatar(x.actor)+'<span>'+tag('#'+x.turn+' · '+(size===1?x.name:who(x.seat)))+'<strong>'+x.action+'</strong></span><span>▷</span>','rewind')).join('')+'</div>'
}
function battle(){
let h=g.party[index],b=heroes[h.id],e=g.duel?g.party[1-index]:g.foe
let mine=!online||size===1||room.seat===g.seat,seat=size===1?h.name:who(index)+' • '+h.name
let top=line(tag(g.mode+'   /   '+(g.duel?'Turn '+(g.turn+1):'Wave '+g.w+' • '+(g.isBoss?'Boss':(g.kills+1)+' of '+g.count))+(room?'   /   '+room.title:'')),btn('home',g.end?'Lobby':'Leave'))
if(room?.restored)top+=tag('Restored Survival • unranked')
let recent=g.last?'<div class="playline">'+btn('replay','▷ Replay turn','gold')+btn('clips',get('clips')==='off'?'Auto replay off':'Auto replay on','bare')+'</div>'+report(g.last):''
if(g.petResult)recent='<div class="story">'+(g.petResult.roll?die(g.petResult.roll):'')+' '+g.petResult.owner+' • '+g.petResult.msg+'</div>'+recent
let own=online&&size>1?g.party[room.seat]?.last:null
if(own&&own.turn!==g.last?.turn)recent+='<details><summary>Your last roll • '+own.roll+'</summary>'+report(own)+'</details>'
if(g.story){
let storyId=g.end==='First Light restored'?30:g.end==='Party defeated'?31:g.end?-1:g.story.vote?(g.w===1?28:29):21+['First Light','River of Glass','Stoneheart Pass','The broken canyon','Frostveil','Cinder Peak','Heaven City'].indexOf(g.story.name)
if(storyId>=0){
say(storyId)
recent='<div class="row">'+btn('voice',voiceOn?'Voice on • Mute':'▶ Listen')+btn('replayStory','↻ Replay story','bare')+'</div>'+recent
}else stopVoice()
}
if(g.story&&!g.end){
let c=g.story,v=c.vote
top=line(tag('The lost beacon • '+c.difficulty+' • '+room.title),btn('home','Leave'))+
'<div class="story">'+tag('Chapter '+g.w+' / 5 • '+c.name)+' '+c.text+'<br><small>'+c.boons.join(' • ')+'</small></div>'
if(v){
view.innerHTML=top+turnBanner()+recent+recaps()+box(tag('Camp • '+v.votes.length+' / '+size+' votes')+'<h2>Which road will you take?</h2><p>Everyone recovered half health. Fallen heroes are back. Majority wins. P'+(v.leader+1)+' breaks a tie with their vote.</p><h3>'+(mine?'Choose your route':'Waiting for '+seat)+'</h3><div class="columns">'+v.options.map(([name,id,text,bonus],i)=>btn('route:'+i,beast(id)+'<h3>'+name+'</h3>'+text+'<p>'+bonus+'</p>','',!mine)).join('')+'</div>');return}
}
const heading=top+turnBanner()
top=heading+recent+recaps()
if(g.end&&g.story){
let won=g.end==='First Light restored'
let route=['First Light',g.story.route[0]?'Stoneheart Pass':'River of Glass','Broken Canyon',g.story.route[1]?'Cinder Peak':'Frostveil','Heaven City'].slice(0,g.w)
view.innerHTML=line(tag('The lost beacon • '+g.story.difficulty),btn('home','Lobby'))+
'<section class="finale '+(won?'dawn':'')+'">'+tag(won?'✦ Victory • Malachar defeated ✦':'Campaign results')+'<h1>'+g.end+'</h1><p>'+(won?'The beacon shines again. Bells ring across Heaven City as your party returns home.':route.at(-1)+' • '+g.cleared+' chapters cleared')+'</p><b>'+g.cleared+'/5 chapters · '+g.total+' foes · '+g.turn+' turns</b><small>'+route.join(' → ')+'</small></section>'+
'<h2>Party results</h2><div class="results">'+g.party.map((x,i)=>'<div class="box">'+avatar(x.id)+tag(who(i))+'<h3>'+x.name+'</h3><b>'+x.damage+' damage</b><div>'+x.help+' aid · '+x.plans+' tactics</div>'+tokens(x)+'</div>').join('')+'</div>'+honors()+recent+log()+btn('home','Return to lobby','gold')
return}
if(g.end){view.innerHTML=top+box('<div class="center"><h1>'+g.end+'</h1><p>'+g.cleared+(g.story?' chapters':' waves')+' cleared • '+g.total+' enemies defeated • '+g.turn+' turns</p>'+btn('home','Return to lobby','gold')+' '+btn('scores','Leaderboard')+'</div>')+honors()+log();return}
if(g.reward){view.innerHTML=top+box('<h2>Victory • '+seat+'</h2><p>Half health restored. '+(mine?'Choose one reward.':'Waiting for the next reward choice.')+'</p>'+(mine?'<div class="deck">'+g.reward.map((i,j)=>tile(i,j,true)).join('')+'</div>':''));return}
let warning=g.duel?'<p>Opponent defense • '+(e.block===99?'Evade':e.block)+'</p>':'<div class="row gap">'+die(e.roll)+'<div>'+tag('Enemy roll '+e.roll+' • Incoming → '+h.name)+'<h3>'+e.move+' · '+e.power+'</h3></div></div><p>'+(e.splash?'Also hits each other hero for 1. ':e.armor?'Gains 2 shields after attacking. ':e.pierce?'Bypasses shields. ':'')+'</p>'+fold('enemy','Enemy die table')+moves[e.id].map((m,i)=>'<div class="diePair '+(Math.ceil(e.roll/2)===i+1?'current':'')+'">'+die(i*2+1)+die(i*2+2)+'<span>'+m+'</span></div>').join('')+'</details>'
let enemy='<section class="box encounter"><div class="enemy">'+(g.duel?pic(e.id):beast(e.id))+'<div>'+tag(g.duel?'Opponent':g.isBoss?'Guardian':'Monster')+'<h3>'+e.name+'</h3><div class="bar"><div style="width:'+100*e.hp/e.max+'%"></div></div><b>♥ '+e.hp+' / '+e.max+'</b> '+(e.shield?'⛨ '+e.shield:'')+(e.mark?' ✦ Marked':'')+'</div></div>'+(e.open?'<b class="goldtxt">✦ Opening • next hit +3</b>':e.braced?'<b class="goldtxt">⛨ Braced • Guard for +3 next hit</b>':'')+warning+(g.mode==='Survival'&&g.w%4===3?'<p>Next boss • '+bosses[boss(g,g.w+1)]+'</p>':'')+'</section>'
let hint=g.mode==='Learn'&&!autoMode?'<div class="story">'+(['Choose Waiz below. Select Twin blades, then use Radiant Mark. The mark stays on the wolf.','Pick Diago. Use Resolute Strike to spend Waiz’s mark for extra damage.','Try Guard to block with DEF, or Dodge to roll. The acting hero takes the hit.'][g.turn]||'Choose a ready hero. Finish the wolf with Strike. Hearts worth 5 are gold.')+'</div>':''
let squad='<div class="party">'+g.party.map((x,i)=>btn('seat:'+i,avatar(x.id)+(online&&size>1?'<span class="commander">'+who(i)+'</span>':'')+x.name+'<span class="pool" style="display:block">'+(x.hp?'♥ '+x.hp+(x.shield?' ⛨'+x.shield:''):'KO')+'</span>',i===index?'picked':'',!mine||!legal(g).includes(i))).join('')+'</div>'
let selected=h.hand[card],need=requiredAction(selected),fruitId=selected>=8&&selected<17?selected:h.fruit
let strike=b[2]+(g.story?.smith||0)+((selected<8?selected:h.weapon)===h.id?2:(selected<8||h.weapon>=0)?1:0)+(selected===20?3:0)
let mark=e.mark||selected===21
strike=Math.max(1,strike-(e.braced&&!e.open&&!mark?3:0))+(e.open?3:0)+(mark?2:0)
let aid=selected>=17&&selected<=19,recipient=g.party[ally]
let ineffective=selected===18&&recipient.hp===recipient.max||selected===19&&recipient.shield===8
let chain=combo(g,h)
let controls=mine?autoMode?easyDeck(h):pets(h)+tag(selected==null?'Optional card':cards[selected][0]+' selected · tap again to remove')+'<div class="deck">'+h.hand.map((v,j)=>tile(v,j)).join('')+'</div>'+tag(need?'Use '+need:'Choose your move')+(chain?'<div class="goldtxt">✦ '+g.party[g.chain].name+' + '+h.name+' • Skill +'+chain+(h.id===0?' shield':' damage')+'</div>':'')+
(([0,3,6].includes(h.id)||fruitId===12||aid)&&!g.duel?'<div class="aim">'+tag((aid?'Give to ':'Skill target • ')+recipient.name)+g.party.map((x,i)=>btn('aim:'+i,avatar(x.id)+x.name+' ♥ '+x.hp+'/'+x.max+(x.shield?' ⛨ '+x.shield:''),ally===i?'picked':'',!x.hp)).join('')+'</div>':'')+
(g.united&&g.party.filter(x=>x.hp).length>1?'<p><label><input style="width:auto" type="checkbox" id="united" '+(united?'checked':'')+'> United Stand • block 3 more, Guard +2 damage, once this wave</label></p>':'')+
(ineffective?'<p class="goldtxt">'+recipient.name+' is full. Change target or tap the card to deselect.</p>':'')+'<div class="actions">'+['Strike','Guard','Dodge','Skill'].map((a,i)=>btn('action:'+a,gem(i)+(i===3?b[6]:a)+'<small>'+['Hit '+strike+(e.braced&&!mark&&!e.open?' • Counter +2':''),'Block '+(b[3]+(g.story?.frost?1:0)+(fruitId===15?2:0)),dodgePreview(b[4]-(fruitId===16?1:0),selected===22),h.cd?'Skill rests this turn':skillPreview(h,e,fruitId)][i]+'</small>',(need?need===a:i===0)?'gold':'',ineffective||i===3&&h.cd||need&&a!==need)).join('')+'</div>':'<div class="story">Waiting for '+seat+' to act. You are P'+(room.seat+1)+'.</div>'
let jump=mine?btn('jump',autoMode?'⚔️ 🛡️ ❤️ ↓':'Choose move ↓','toMoves'):''
let ribbon=g.last?'<div class="lastMove">'+die(g.last.roll)+'<div>'+tag('Last move · '+(size===1?g.last.name:who(g.last.seat))+' · '+g.last.action)+'<strong>'+(g.last.frames?.map(f=>f.dest.name+' '+f.amount).join(' · ')||g.last.outcome||g.last.action)+'</strong></div>'+btn('replay','▷ Replay','bare')+'</div>':''
view.innerHTML='<div class="warRoom">'+heading+hint+'<div class="quick">'+ribbon+jump+'</div><div class="stage"><div>'+enemy+fold('log','Battle log')+log(false)+'</details></div><div class="box command">'+tag(size===1?'Your party • choose a ready hero':'Party • '+(online?'you are P'+(room.seat+1):'pass & play'))+squad+'<div class="enemy">'+btn('inspect:'+h.id,pic(h.id),'bare zoomBtn')+'<div>'+tag(seat)+'<h3>'+b[6]+'</h3>'+tokens(h)+'<b>'+(canLink(g,h)?'✦ Linked with '+heroes[b[5]][0]:'')+'</b></div></div><div class="gear"><small>Weapon • '+(cards[h.weapon]?.[0]||'Empty')+'</small><small>Fruit • '+(cards[h.fruit]?.[0]||'Empty')+'</small></div>'+'<div id="playDeck">'+controls+'</div></div></div>'+recaps()+recent+'</div>'
}
function honors(){
return '<section class="gap">'+tag('First Light • Honors')+'<div class="grid gap">'+awards(g).map((a,i)=>box('<div class="center"><span class="big goldtxt">'+['♛','⚔','✦','♥'][i]+'</span><h3>'+a.name+'</h3><b>'+(a.winners.map(x=>x.name+(size>1?' · '+who(x.slot):'')).join(' & ')||'Unclaimed')+'</b><small>'+a.best+' '+a.unit+'</small></div>')).join('')+'</div><p>Damage counts health removed. A full defense earns 1 tactic and a mark combo earns 2. Aid counts ally health restored, shields and temporary hearts given and United Stand prevention. Impact = damage + 2 × aid + 3 × tactics. Tied heroes share honors.</p></section>'}
function log(heading=true){return box((heading?tag('Battle log'):'')+'<div class="history">'+(g.log.map(l=>'<div class="log"><small>'+l+'</small></div>').join('')||'Waiting for the first move.')+'</div>')}
function receive(r){if(room?.id===r.id&&room.rev>r.rev&&!r.restored)return;let pending=room?.id===r.id&&!room.p[room.seat].ids.length?ids:[];let changed=room?.rev!==r.rev||room?.id!==r.id;room=r;online=true;size=r.size;mode=r.mode;pick=r.pick;saveRoom()
if(!changed&&r.g)return;if(!changed&&page==='pick')return
if(r.tutorial){if(page!=='intro')scrollTo(0,0);page='intro';petIntro=!!r.tutorial.pet;lesson(r.tutorial.left,r.tutorial.votes);return}
if(r.g){if(page==='intro'||page==='pick'||r.g.end||r.g.story?.vote)scrollTo(0,0);update(r.g)}else{ids=r.p[r.seat].ids.length?r.p[r.seat].ids.slice():pending.filter(i=>!r.p.some(p=>p.ids.includes(i)));choose()}}
async function transact(op,params={}){if(busy)return;busy=true;serial++
try{receive(await api(op,params))}
catch(e){if(op==='create'&&size===1){toast('Playing offline • local score only');online=false;choose()}else toast(e.message)}finally{busy=false}}
async function poll(){
if(busy||document.hidden)return
if(page==='home'){refresh();return}
if(!room||g?.end)return
if(loading)return;let lock=serial
try{let r=await resume(room);if(lock===serial)receive(r)}catch(e){if(lock!==serial)return;if(e.status===403||e.status===404){menu();toast('Table closed or server restarted.')}else toast('Reconnecting…')}}
async function scores(){show(line(tag('Survival • Session scores'),btn('close','Close ×'))+'<h2>Leaderboard</h2><div class="group">'+[1,2,3,4].map(i=>btn('filter:'+i,i===1?'Solo':i+' players',i===filter?'picked':'')).join('')+'</div><div id="ranks">Checking records…</div><p>Ranked by waves cleared, then enemies defeated in the unfinished wave. Equal results tie. Online records reset with the server.</p>')
let f=filter,rec=+get('best'+f)||0
try{let {scores}=await api('list');if(!$('#ranks')||filter!==f)return
let rows=scores.filter(r=>r.size===f)
$('#ranks').innerHTML='<p>Device best • '+Math.floor(rec/100000)+' waves + '+rec%100000+' enemies</p>'+(rows.map((r,i)=>line('<span><b>#'+(1+rows.findIndex(x=>x.waves===r.waves&&x.kills===r.kills))+' '+r.title+'</b><small>'+r.heroes.join(' · ')+' / '+r.date+'</small></span>',r.waves+' waves + '+r.kills)).join('')||'No scores yet. Defeat one enemy online to place.')}
catch{if($('#ranks'))$('#ranks').textContent='Offline • device best '+Math.floor(rec/100000)+' waves'}}
function library(){show(line(tag('Collection • 8 heroes / 16 foes / 24 cards'),btn('close','Close ×'))+'<h2>Heroes</h2><div class="grid">'+heroes.map((h,i)=>btn('inspect:'+i,pic(i),'card')).join('')+'</div><h2>Enemies</h2><div class="grid">'+bosses.concat(monsters).map((n,i)=>'<div>'+beast(i)+'<small>'+n+'</small></div>').join('')+'</div><h2>Draw deck</h2>'+cards.map(c=>'<p><b>'+c[0]+'</b> • '+c[1]+'<br>'+c[2]+'</p>').join(''))}
document.addEventListener('change',e=>{if(e.target.id==='pick')pick=+e.target.value;if(e.target.id==='ally')ally=+e.target.value;if(e.target.id==='united')united=e.target.checked})
document.addEventListener('click',async e=>{
let el=e.target.closest('[data-do]');if(!el||busy)return
let [op,arg]=el.dataset.do.split(':'),i=+arg
if(['learn','local','solo','open','create','join'].includes(op)&&!nickname.trim()){
let field=$('#nickname');field?.scrollIntoView({block:'center'});field?.focus();toast('Enter a player name to continue.');return}
switch(op){
case 'replayStory':{let id=spoken;stopVoice();voiceOn=true;syncSound();say(id);$('[data-do="voice"]').textContent='Voice on • Mute';break}
case 'voice':toggleSound();break
case 'clips':put('clips',get('clips')==='off'?'on':'off');battle();break
case 'watch':playTurn(g.recent.find(x=>x.turn===i));break
case 'auto':
autoMode=!autoMode;showMode()
if(page==='fight'&&g){card=-1;united=false;ally=index;battle();focusEasy()}
break
case 'assist':{
if(!autoMode||page!=='fight'||!g||online&&size>1&&room.seat!==g.seat)break
let action=assist(g,index,arg)
if(!action)break
if(online)await transact('play',{rev:room.rev,action});else if(act(g,action))update(g)
scrollTo(0,0);break}
case 'jump':$('#playDeck').scrollIntoView({block:'start'});break
case 'replay':playTurn(g.last);break
case 'movie':if(page==='intro'){toast('Tutorial already playing');break}movie();break
case 'close':panel.close();break
case 'pause':stopVoice();clearTimeout(clock);$('.progress').style.animationPlayState='paused';el.textContent='Replay step';el.dataset.do='next:'+i;break
case 'prev':case 'next':movie(i);break
case 'help':help();break
case 'library':library();break
case 'inspect':show(line(tag('Hero • '+heroes[i][8]),btn('close','Close ×'))+'<div class="zoom">'+pic(i)+'</div>'+btn('library','View all cards'));break
case 'scores':filter=size;scores();break
case 'filter':filter=i;scores();break
case 'pickSong':file.click();break
case 'song':if(track.paused)playMusic();else track.pause();panel.close();break
case 'retry':location.reload();break
case 'home':if((room||g)&&!g?.end&&!confirm('Leave this table? An active match will end for everyone.'))return
if(room)api('leave').catch(()=>{});menu();break
case 'size':size=i;menu();break
case 'difficulty':difficulty=arg;menu();break
case 'mode':mode=arg;if(mode==='Campaign'&&size===1)size=2;if(mode==='Duel')size=2;menu();break
case 'learn':size=1;mode='Learn';ids=[0,1,2,3];online=false;choose();break
case 'local':online=false;choose();break
case 'refresh':refresh();break
case 'solo':case 'create':case 'open':await transact('create',{size,mode,pick,difficulty,open:op==='open'});break
case 'join':await transact('join',{id:arg||$('#code').value.trim().toUpperCase()});break
case 'copy':try{await navigator.clipboard.writeText(location.origin+'/sarko-cards/?join='+room.id);toast('Invite link copied.')}catch{toast('Share code '+room.id)}break
case 'hero':if(ids.includes(i))ids=ids.filter(v=>v!==i);else if(ids.length<(size===1?4:online?1:size))ids.push(i);else if(online&&size>1)ids=[i];else toast('Remove a selected hero first.');choose();break
case 'begin':case 'unready':await transact(op,{rev:room.rev});break
case 'skip':if(online)await transact('skip',{pet:petIntro});else if(intro){intro.votes.push(intro.votes.length);if(intro.votes.length===size)finishLesson();else lesson(Math.max(1,intro.until-Date.now()),intro.votes)}break
case 'go':scrollTo(0,0);if(online)await transact('choose',{hero:ids});else {page='intro';petIntro=false;let left=lessons(mode).length*sceneMs;intro={until:Date.now()+left,votes:[],game:start(ids,mode,size,mode==='Survival'?new Date().toISOString().slice(0,10):String(Date.now()),pick)};lesson(left,[])}scrollTo(0,0);break
case 'aim':ally=i;battle();break
case 'seat':index=i;ally=i;card=-1;battle();break
case 'card':card=card===i?-1:i
if(!g.duel&&[17,18].includes(g.party[index].hand[card])&&g.party[ally].hp===g.party[ally].max)ally=g.party.filter(x=>x.hp).sort((x,y)=>(y.max-y.hp)-(x.max-x.hp))[0].slot
battle();break
case 'pet':case 'tame':{
if(op==='tame'&&!confirm('Spend every meal and item in hand, even on a failed roll?'))break
let action={seat:index,ally:index,card:op==='tame'?i:-1,action:op==='tame'?'Tame':arg}
if(online)await transact('play',{rev:room.rev,action});else if(act(g,action))update(g)
scrollTo(0,0);break}
case 'route':await transact('play',{rev:room.rev,action:{seat:index,ally:index,card:i,action:'Route'}});scrollTo(0,0);break
case 'prize':case 'action':{
let action={seat:index,card:op==='prize'?i:card,action:arg,ally,united}
if(online)await transact('play',{rev:room.rev,action});else if(act(g,action))update(g)
scrollTo(0,0);break}
}
})
async function boot(){
let join=new URLSearchParams(location.search).get('join'),old
try{old=JSON.parse(sessionStorage.getItem('sarkoSeat'))}catch{}
if(old?.id&&(!join||join===old.id)){try{receive(await resume(old));return}catch(e){if(old.checkpoint){view.innerHTML=box('<h2>Survival saved</h2><p>Unable to reconnect. Try again or leave this run.</p>'+btn('retry','Reconnect','gold')+btn('home','Leave'));return}}}
menu()
if(join&&/^[0-9a-f]{8}$/i.test(join)){$('#code').value=join.toUpperCase();toast('Invite loaded. Select Join to take a seat.')}

}
let reelTimer
const callout=new Audio(),cries=['Let the light heal you!','Marked! Take the shot!','Stand back! My turn!','Behind my shield!','Hold the line!','One shot. Right on target!','Light, guide us home!','Stars, rain down!']
function endReel(){clearTimeout(reelTimer);$('#reel')?.remove();$('#handoff')?.remove();callout.pause()}
function nextReel(){
endReel()
if(queue.length){playTurn(queue.shift());return}
if(!g||g.end||page!=='fight')return
focusEasy()
let next=document.createElement('aside');next.id='handoff'
next.innerHTML=turnBanner()
next.onclick=()=>next.remove()
document.body.append(next);setTimeout(()=>next.remove(),1600)
}
function playTurn(x){
if(!x?.frames?.length){if(queue.length)nextReel();return}
endReel()
let host=document.createElement('aside');host.id='reel';host.setAttribute('aria-live','polite')
document.body.append(host);host.onclick=event=>{if(event.target.closest('button'))nextReel()}
if(x.skill&&voiceOn&&voice.paused){callout.src='voice/'+(32+x.actor)+'.mp3';callout.play().catch(()=>{})}
let i=0
function step(){
let f=x.frames[i],enemy=f.fx==='enemy'||f.fx==='evade',aid=f.fx==='heal'
let actor=(v,target)=>'<div class="fighter '+(target?'victim':'source')+'"><div class="art">'+(v.hero?pic(v.id):beast(v.id))+'</div><strong>'+v.name+'</strong><div class="life"><i style="--from:'+100*v.hp/v.max+'%;--to:'+100*(target?f.after:v.hp)/v.max+'%"></i></div><span>♥ '+v.hp+(target&&v.hp!==f.after?' → '+f.after:'')+'</span></div>'
host.className='effect '+f.fx+' hero'+x.actor
host.innerHTML='<section class="screen"><div class="reelhead">'+tag('Turn '+x.turn+' • '+(size>1?who(x.seat)+' · ':'')+x.name+' • '+(i+1)+'/'+x.frames.length)+'<button>Skip ×</button></div><div class="duet">'+actor(f.source,false)+'<div class="impact">'+(enemy?tag(f.label==='Splash'?'Splash':'Enemy response')+die(x.enemyRoll):die(x.roll))+'<h2>'+f.label+'</h2><div class="trail"></div><p>'+(enemy?(f.fx==='evade'?'Dodged!':f.after===0?'Knocked out':f.after===f.dest.hp?'No HP lost':''):x.skill?'“'+cries[x.actor]+'”':x.outcome)+'</p></div>'+actor(f.dest,true)+'</div><div class="flare">'+Array.from({length:18},(_,n)=>'<i style="--angle:'+n*20+'deg;--dist:'+(55+(n%5)*14)+'px"></i>').join('')+'</div><div class="float">'+f.amount+'</div><div class="caption">'+(x.boost&&!enemy?'✦ Combo +'+x.boost+' · ':'')+f.source.name+' → '+f.dest.name+(f.after===0?' · KO':'')+'</div><div class="stepMeter" style="--pace:'+(enemy?1600:aid?1700:2000)+'ms"></div></section>'
i++;reelTimer=setTimeout(i<x.frames.length?step:nextReel,enemy?1600:aid?1700:2000)
}
step()
}
boot();setInterval(()=>{if(room)poll()},2300);setInterval(()=>{if(page==='home'&&!document.hidden)refresh()},12000)
document.addEventListener('input',e=>{if(e.target.id==='nickname')nickname=e.target.value.replace(/[^a-zA-Z0-9 _-]/g,'').slice(0,14)})
const music=$('#music'),track=$('#track'),file=$('#file');music.textContent='♫ Music'
track.volume=.22
music.onclick=()=>show(line(tag('Background music'),btn('close','Close ×'))+'<h2>Music on this device</h2><p>Choose a song from your files. It loops here and stays private.</p><div class="row">'+btn('pickSong','Choose music','gold')+btn('song',track.paused?'Play':'Pause','',!track.src)+'</div><p><label>Volume <input id="volume" type="range" min="0" max="100" value="'+Math.round(track.volume*100)+'"></label></p>')
function playMusic(){voiceOn=true;syncSound();track.play().catch(()=>{track.removeAttribute('src');toast('Choose a playable music file.')})}
file.onchange=()=>{if(file.files[0]){panel.close();if(track.src)URL.revokeObjectURL(track.src);track.src=URL.createObjectURL(file.files[0]);playMusic()}}
document.addEventListener('input',e=>{if(e.target.id==='volume')track.volume=Number(e.target.value)/100})
track.onplay=()=>music.textContent='♫ Music'
track.onpause=()=>music.textContent='♫ Music'
