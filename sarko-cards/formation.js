import {itemMotion,cycle,perform,prepareMotion} from './effects.js'
import {squad,forecast} from './arena.js'
import {heroes,bosses} from './game.js'
import {siege,order,tick,training,opponent,stock,copies,threshold,resale} from './chess.js'
import {traits,merge,equipPlan,roster,rates,classes,equipment,field,counts,linked,rarity,describe} from './roster.js'
let stage
function theatre(){
 return stage??=import('./chess-stage.js').catch(()=>null)
}
export function resetBoard(){
 clearTimeout(clock);clearInterval(timer)
 gameId=current=showing=null;seen=0;chosen=study=-1;scouting=false
}
let chosen=-1,showing=null,seen=0,clock,gameId,current,timer,study=-1,scouting=false
const glyphs=[
'M13 51L45 12L54 9L53 19L18 54ZM9 36L30 54M13 51L8 57',
'M32 8L52 15V30Q52 46 32 56Q12 46 12 30V15ZM32 9V55M12 25H52',
'M17 9L32 24L47 9M32 24Q8 48 32 55Q56 48 32 24ZM26 43Q26 48 31 49',
'M12 10Q53 11 52 52L12 10ZM9 55L53 11M42 12L53 11L52 22',
'M22 21A17 17 0 1 0 42 21M32 7L43 17L32 28L21 17ZM26 17H38',
'M12 53L36 28M39 10L31 16L33 29L46 32L55 21L43 23L39 10ZM15 43L22 50',
'M22 12L10 21L16 28L18 51L32 55L46 51L48 28L54 21L42 12L32 21ZM32 21V55M18 30L32 40L46 30',
'M14 11H37L33 34L52 42V52H12L17 33ZM15 19H35M16 29H34M13 46H51',
'M29 53C-1 38 13 7 36 11C63 15 58 47 37 46C21 45 21 23 33 23C44 22 47 34 37 36L33 33M17 18L27 27M32 11L33 23M48 16L41 26M53 33L43 32M46 44L42 36M28 43L21 48',
'M14 9H51V42L33 54L14 42ZM33 15L36 25L46 28L36 31L33 41L30 31L20 28L30 25Z']
function emblem(id){
let [,,,parts,t]=equipment[id],color=t!=null?t*47%360:(parts?.[0]??id)*41
let gem=t!=null?'<path d="M32 6L55 25L32 58L9 25ZM9 25H55M32 6L21 25L32 58L43 25Z"/>':
'<path d="'+glyphs[parts?.[1]??id]+'"/>'+(parts?'<g transform="translate(1 32) scale(.5)"><circle cx="32" cy="32" r="30" fill="#102438"/><path d="'+glyphs[parts[0]]+'"/></g>':'')
return '<svg class="relic" viewBox="0 0 64 64" stroke="#ffdf94" fill="none" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><rect x="2" y="2" width="60" height="60" rx="13" stroke="#b98740" fill="hsl('+color+' 54% 23%)"/>'+gem+'</svg>'
}
export function drawBoard(g,seat,ui){
const {land,view,who,tag,btn,pic,beast,quizView,box,line}=ui
const h=g.party[seat],r=h.replay
const art=(id,rank=1)=>id<8?pic(id,'',rank):beast(id-8,rank)
const arenaMap=sky=>'url("realm-'+(sky?.art??0)+'.png")'
const key=ui.pass||ui.shared?g.seed+'-'+seat:g.seed
if(gameId!==key){chosen=study=-1;scouting=false;seen=h.viewedRound||0;showing=null;gameId=key;clearTimeout(clock)}
if(g.remaining!=null){g.serverClock=true;g.deadline=Date.now()+g.remaining;delete g.remaining}
const timed=!!g.deadline&&!!ui.online&&g.timed!==false
if(!timed)delete g.deadline
clearInterval(timer)
function countdown(){
let el=view.querySelector('#deployment')
if(!el){if(!view.querySelector('.ac.replay'))clearInterval(timer);return}
let sec=Math.max(0,Math.ceil((g.deadline-Date.now())/1000))
el.textContent=sec+'s';el.style.color=sec<=10?'#ff9670':'#ffda87'

}
if(!g.end&&timed)timer=setInterval(countdown,250)
let head=line(tag('Auto Chess · '+g.round+' / 12')+(g.end?'':ui.pass?who(seat)+' · '+h.name:timed?'<strong id="deployment">…</strong>':' · Untimed'),btn(!g.end&&!ui.online?'saveChess':'home',g.end?'Guild Hall':ui.online?'Leave':'Save & exit'))
const rank=[...g.party].sort((a,b)=>b.points-a.points)
const ladder='<div class="ac-ranks">'+rank.map(x=>'<span class="'+(x===h?'mine':'')+'">'+who(x.slot)+' · '+x.points+(x.ready&&!g.end?' ✓':'')+'</span>').join('')+'</div>'

function paint(n){
let f=r.frames[n],other=r.boss!=null?bosses[r.boss]:who(r.rival)
if(!n)view.innerHTML='<section class="ac replay">'+line(tag('Round '+r.round+' · '+other+(r.sky?' · '+r.sky.name:'')),btn('closeFight','Skip ▸'))+'<div class="ac-field">'+r.pieces.map(p=>'<div class="pawn team'+p.side+(p.raid?' giant':'')+'">'+art(p.id,p.rank)+'<b></b><meter max="'+p.max+'"></meter><i></i><em></em></div>').join('')+'</div><div class="ac-action"></div></section>'
if(!n)for(const p of r.pieces)if(p.id<8)prepareMotion(p.id)
const board=view.querySelector('.ac-field')
board.dataset.beat=n
if(!n){
 board.style.setProperty('--scene',arenaMap(r.sky))
 theatre().then(m=>{if(board.isConnected)m?.show(board,r)})
}
view.querySelectorAll('.pawn').forEach((el,i)=>{
let [x,y,hp,shield,mana,flash,cast,reaction,move]=f.state[i]
el.style.left=x*100/6+'%';el.style.top=y*100/6+'%';el.style.opacity=hp?1:0
el.querySelector('meter').value=hp
el.querySelector('b').textContent='♥ '+hp+(shield?' ⛨'+shield:'')
el.querySelector(':scope > i').style.width=Math.min(100,mana*25)+'%'
el.querySelector('em').textContent=reaction||cast||flash
el.classList.toggle('defends',reaction==='Block')
el.classList.toggle('evades',reaction==='Dodge')
el.classList.toggle('casting',!!cast)
const prev=r.frames[n-1]?.state[i],id=r.pieces[i].id
if(prev&&hp&&(prev[0]!==x||prev[1]!==y)&&id<8)cycle(el.querySelector('.sprite'),id,'walk',x<prev[0]?-1:1)
})
const fieldEl=view.querySelector('.ac-field'),pawns=fieldEl.querySelectorAll('.pawn')
for(const [a,b,cast,support] of f.shots){
 const actor=r.pieces[a].id
 perform(fieldEl,pawns[a],pawns[b],cast?f.state[a][6]:'Strike',{chess:true,special:!!cast,support,hero:actor<8?actor:null})
}
for(const [i,row] of f.state.entries())if(row[6]&&!f.shots.some(([a])=>a===i)){
 perform(fieldEl,pawns[i],pawns[i],row[6],{chess:true,special:true,hero:r.pieces[i].id<8?r.pieces[i].id:null})
}
const alive=side=>r.pieces.filter((p,i)=>p.side===side&&f.state[i][2]>0).length
view.querySelector('.ac-action').textContent='Allies '+alive(0)+' · Rivals '+alive(1)+'  |  '+f.label
clock=setTimeout(()=>{if(!view.querySelector('.ac.replay'))return
if(n+1<r.frames.length)paint(n+1)
else {showing=null;if(!ui.online){h.viewedRound=r.round;ui.save()}drawBoard(current.g,seat,current.ui)}},n+1===r.frames.length?800:550)
}
current={g,ui}
if(r&&seen<r.round){
seen=r.round;showing=r.round;chosen=study=-1;scouting=false;clearTimeout(clock);window.scrollTo(0,0);paint(0);return
}
if(showing)return;if(timed)queueMicrotask(countdown)
let recap=r?line('<strong>Round '+r.round+' · '+['Loss','Draw','','Win'][r.points]+' · +'+r.points+' points</strong>',''):''
if(g.end){
view.innerHTML=head+box('<div class="honorRow">'+rank.filter(x=>x.points===rank[0].points).map(x=>ui.face(x.id)).join('')+'</div>'+tag('Final standings')+'<h2>'+rank.filter(x=>x.points===rank[0].points).map(x=>who(x.slot)).join(' & ')+' win!</h2>'+ladder+recap+btn('home','Back to the Guild Hall','gold'));return
}
if(h.quiz){view.innerHTML=head+ladder+quizView(h.quiz,h.name,true,'bonus');return}
if(h.trip){
view.innerHTML=head+box(ui.lifeView(h.trip,true,h.name,'gold'));return
}

let u=h.board[chosen],boss=siege(g.round),group=field(h),totals=counts(h)
for(const unit of group)if(unit.id<8)prepareMotion(unit.id)

let next=boss==null?'Rival · '+who(opponent(g,seat)):'Boss · '+bosses[boss]
let rival=g.party[opponent(g,seat)]
const sky=forecast(h,boss==null?rival:null,boss)
if(group.length)theatre().then(m=>m?.warm([...group,...(boss==null?field(rival):[{id:8+boss}])].map(u=>u.id)))
const fits=x=>traits(x).some(t=>sky.group.includes(t))
const weather='<details class="sky"><summary>'+sky.name+' · '+sky.bonus+' · '+group.filter(fits).length+' boosted</summary><p>Both teams shape the field. The most common affinity wins with at least two units. Ties give clear skies. The forecast changes as squads deploy.</p>'+(sky.group.length?'<p>'+sky.group.map(t=>classes[t][0]).join(' · ')+'</p>':'')+'<p>Boosted allies · '+(group.filter(fits).map(u=>roster[u.id].name).join(', ')||'None')+'</p></details>'
const gift=h.blessing?'<div class="acGift">✦ Boss rewards × '+h.blessing+' · Select a unit for a free copy or take '+btn('tribute:0','4 gold','',h.ready)+btn('tribute:1','Fossil','',h.ready)+'</div>':''
const tactics=['Bulwark','Focus','Volley']
const boosts=['Front +3 shield','Middle +1 energy','Back +1 attack']
const formation='<div role="group" aria-label="Formation" style="display:flex;gap:4px;margin:4px 0">'+tactics.map((name,i)=>
 btn('tactic:'+i,name+'<br><small>'+boosts[i]+'</small>',i===(h.tactic??0)?'picked':'',h.ready)
 .replace('<button ','<button style="flex:1;padding:5px 2px;line-height:1.2" aria-pressed="'+(i===(h.tactic??0))+'" ')).join('')+'</div>'
function scout(){
if(!scouting||boss!=null)return ''
let slots=Array.from({length:18},(_,i)=>rival.board[12-6*Math.floor(i/6)+i%6])
let formations=counts(rival).map((n,i)=>n>=2?classes[i][0]+' '+n:'').filter(Boolean)
return '<section class="scout">'+tag('Watchtower · '+who(rival.slot)+' · '+tactics[rival.tactic??0])+'<div class="ac-grid">'+slots.map(x=>x?'<div title="'+roster[x.id].name+'">'+art(x.id,x.rank)+'<small>'+'★'.repeat(x.rank)+'</small></div>':'<div></div>').join('')+'</div><small>'+formations.join(' · ')+'</small></section>'
}
const ranged=u&&roster[u.id].reach>1
const recommended=i=>u&&!h.ready&&!h.board[i]&&i<18&&(chosen<18||group.length<h.level)&&(ranged?i>=12:i<6)
const tip=u&&!h.ready?(chosen>=18&&group.length>=h.level?'Field full · Tap a fighter to swap':ranged?'✦ Back row · Protect ranged allies':'✦ Front row · Start with shields'):''
function row(start,end){
return '<div class="ac-grid '+(start?'reserve':'')+'">'+h.board.slice(start,end).map((x,i)=>btn('place:'+(i+start),x?art(x.id,x.rank)+'<small>'+(x.id===h.id?'♛':'')+'★'.repeat(x.rank)+(start===0&&linked(x,group)?' ✦':'')+(x.items?.length?' ◆':'')+'</small>':recommended(i+start)?'✦':'＋',i+start===chosen?'picked':recommended(i+start)?'suggested':'',h.ready).replace('<button ','<button aria-label="'+(x?roster[x.id].name+' rank '+x.rank:recommended(i+start)?'Recommended':'Empty')+' '+(start?'bench':'field')+' slot '+(i+1)+'" ')).join('')+'</div>'
}
let shop=h.shop.map((v,i)=>{
if(!v)return '<div class="sold">✓ Joined</div>'
let own=h.board.find(x=>x?.id===v.id),p=roster[v.id]
const matches=p.traits.filter(t=>[1,3,5,8].includes(totals[t])).map(t=>classes[t][0])
const full=group.length>=h.level
const available=stock(g,v.id),upgrade=own&&own.rank<3&&copies(own)+1===threshold(own)
const hint=own?own.rank===3?'★★★':copies(own)+'/'+threshold(own)+' ★':matches.length?'✦ '+matches[0]:p.reach>1?'Back':'Front'
const label=upgrade?'Evolve':own?'Merge':full?'Bench':'Hire'
const preview=(v.id<8?ui.face(v.id):art(v.id,(own?.rank||1)+Number(!!upgrade)))+'<b>'+p.name+'</b><small>'+hint+'</small>'
return '<div class="offer t'+p.tier+(own||matches.length?' match':'')+'">'+btn('study:'+v.id,preview,study===v.id?'picked':'')+btn('buy:'+i,!available?'Sold out':label+' · '+v.cost,upgrade?'gold':'',!available||h.gold<v.cost||own?.rank===3||!own&&full&&h.board.slice(18).every(Boolean)||h.ready)+'</div>'
}).join('')
let focus=u|| (study>=0?{id:study,rank:1}:null)
function profile(x){
let p=roster[x.id],stats=u&&squad(h,0).find(v=>v.id===x.id)
return '<div class="evolve">'+[1,2,3].map(k=>art(p.id,k)).join('')+'</div><strong>'+p.name+' · '+(p.hero?'Hero':p.boss?'Boss':'Monster')+' · ✦ '+heroes[p.partner][0]+'</strong><div class="copyBar">'+(u?'★'.repeat(u.rank)+' · '+copies(u)+'/'+(u.rank===3?9:threshold(u))+' copies · ':'')+stock(g,x.id)+' left in pool'+(fits(x)?' · '+sky.bonus:'')+'</div><p>'+traits(x).map(t=>classes[t][0]).join(' / ')+' · ♥ '+(stats?.max??p.hp+6*(x.rank-1))+' · Strike '+(stats?.atk??p.atk+x.rank-1)+' · Range '+(stats?.range??p.reach)+(stats?' · Shield '+stats.shield+' · Energy '+stats.mana+'/4':'')+'</p><small>'+describe(x)+'</small>'
}
let worn=u?.items||[]
function icon(id){
let [name,desc,,,t]=equipment[id]
return emblem(id)+'<span><b>'+(t!=null?'◆ ':'')+name+'</b><small>'+desc+'</small></span>'
}
function pack(id,i){
let plan=u&&equipPlan(u,id),fused=plan?.at>=0
let action=fused?'Merge → '+equipment[plan.result][0]+' · '+equipment[plan.result][1]+(plan.conflict?' (bag)':''):plan?.conflict?'Already has class or item':plan?.allowed?'Equip':'Full'
return '<div>'+icon(id)+(u?btn('gear:'+i,action,'',!plan.allowed||h.ready):'')+(equipment[id][4]!=null?btn('attune:'+i,'Retune · 2 gold','',h.ready||h.gold<2):'')+'</div>'
}
let recipes=[]
for(let i=0;i<h.bag.length;i++)for(let j=i+1;j<h.bag.length;j++){
let a=h.bag[i],b=h.bag[j],id=merge(a,b)
if(id==null||recipes.some(x=>x.id===id))continue
recipes.push({id,button:btn('forge:'+(i*100+j),'<small>'+equipment[a][0]+' + '+equipment[b][0]+'</small>'+icon(id),'',h.ready)})
}
let tuning=h.bag.some(id=>equipment[id][4]!=null)?'<label>Stone class <select id="attune">'+classes.map(([name],i)=>'<option value="'+i+'">'+name+' · '+totals[i]+'</option>').join('')+'</select></label>':''
let forge='<section class="forge">'+tag('First Light forge · '+h.bag.length+' in bag')+'<p>Tap a recipe to merge, or equip two parts on one unit. A fossil makes a class stone. Equip it to gain the class. Remove it to retune.</p><div class="smith">'+recipes.map(x=>x.button).join('')+'</div>'+tuning+'<div class="smith">'+h.bag.map(pack).join('')+'</div></section>'
let tools=u?'<div class="ac-tools">'+(h.blessing&&u.rank<3?btn('claim:'+chosen,'Free copy','gold',h.ready||!stock(g,u.id)):'')+(u.rank<3?btn('train:'+chosen,'Copy · '+training(u),'',h.ready||h.gold<training(u)||!stock(g,u.id)):'')+(u.id===h.id?'':btn('sell:'+chosen,'Sell +'+resale(u),'',h.ready))+'</div>'+tag('Equipped · '+worn.length+' / 3')+'<div class="smith">'+worn.map((id,i)=>btn('gear:'+(-1-i),icon(id)+'Remove','',h.ready)).join('')+'</div>':''
if(u)tools='<div class="ac-priority"><small>Target in range</small>'+['Nearest','Lowest % HP','Back row'].map((label,i)=>btn('priority:'+i,label,i===(u.priority||0)?'picked':'',h.ready)).join('')+'</div>'+tools
let info=focus?profile(focus)+tools:'Tap a unit to equip, train or move it. Tap a recruit’s picture to preview all three stages.'
let perks=classes.map(([name,desc],i)=>'<div class="'+(totals[i]>=2?'bond':'')+'">'+name+' '+totals[i]+' · '+desc+'</div>').join('')
const milestones=[2,4,6,9]
const bonds=totals.map((n,i)=>({n,i})).filter(t=>t.n).sort((a,b)=>b.n-a.n)
const active=bonds.map(({n,i})=>'<span class="'+(n>=2?'live':'')+'">'+classes[i][0]+' '+n+'/'+(milestones.find(m=>m>n)||9)+'</span>').join('')
const path=Array.from({length:12},(_,i)=>'<span class="'+(i+1===g.round?'now':i+1<g.round?'done':'')+'" title="'+(siege(i+1)==null?'Rival':bosses[siege(i+1)])+'">'+(siege(i+1)==null?i+1:'♛')+'</span>').join('')
const guide='<details><summary>Forge recipes</summary>'+equipment.slice(0,10).map(([name],i)=>'<details><summary>'+name+'</summary>'+equipment.slice(0,10).map(([other],j)=>{const [result,description]=equipment[merge(i,j)];return '<p>+ '+other+' → <b>'+result+'</b><br>'+description+'</p>'}).join('')+'</details>').join('')+'</details>'
const stash=view.querySelector('.stash')?.open
let pay=h.pay?'<p>+'+h.pay.total+' gold · Base 5 + Win '+h.pay.win+' + Interest '+h.pay.interest+' + Streak '+h.pay.streak+'</p>':''
view.innerHTML='<section class="ac tactics" style="--scene:url(realm-'+sky.art+'.png)">'+head+'<div class="roundPath">'+path+'</div>'+
 '<div class="ac-columns"><div class="deploy">'+line('<strong>'+next+'</strong>',btn('lock:0',h.ready?'Ready ✓':ui.pass?'Ready':'Battle','gold',h.ready))+
 weather+gift+formation+scout()+'<div class="links">'+active+'</div>'+(tip?'<div role="status" class="rowHint">'+tip+'</div>':'')+row(0,18)+'<div class="benchLine">Bench · '+group.length+'/'+h.level+' fighting</div>'+row(18,23)+
 (u?'<div class="ac-info">'+info+'</div>':'')+'</div>'+
 '<div class="market"><div class="economy"><strong>'+h.gold+' gold<small> +'+Math.min(5,Math.floor(h.gold/10))+' interest</small></strong>'+btn('acLevel:0',h.level===10?'Max level':'Level ↑ 4','',h.ready||h.gold<4||h.level===10)+
 btn('freeze:0',h.frozen?'Frozen ✓':'Freeze',h.frozen?'picked':'',h.ready)+btn('reroll:0','Roll · 2','',h.ready||h.gold<2)+'</div>'+
 '<div class="ac-shop">'+shop+'</div>'+(study>=0?'<div class="ac-info">'+info+'</div>':'')+'</div></div>'+
 '<div class="chessTools">'+(boss==null?btn('scout:0',scouting?'Hide rival':'Scout rival'):'')+
 '<details class="stash" '+(stash?'open':'')+'><summary>Forge ('+h.bag.length+')</summary>'+forge+guide+'</details>'+
 '<details><summary>Standings</summary>'+ladder+recap+pay+
 '<div class="odds">'+rates[h.level-3].map((v,i)=>'<span class="t'+i+'">'+rarity[i]+' '+v+'%</span>').join('')+'</div></details>'+
'<details><summary>Classes</summary><p>Two matching units unlock the effect. At 4, 6 and 9 each member also gains +1, +2 or +4 attack and +3, +6 or +12 HP in total. Each equipped stone adds its class.</p>'+tag('Bonuses at 2 / 4 / 6 / 9')+perks+'</details><details><summary>How to play</summary><p>Tap a portrait in the shop to inspect skills. Hire sends a recruit to the board or a full team’s bench. Tap a unit and then a tile to move. ✦ shows a class threshold the recruit can reach on the field. Front row gains shields. Choose one formation before battle. Bulwark adds 3 front shields, Focus adds 1 starting energy in the middle, and Volley adds 1 back-row attack. Melee fighters have extra strength and health. Protect your ranged allies behind them. A living partner ✦ adds +1 strike and boosts skills. Gain 2 energy on strikes and 1 when hit. Cast at 4.</p><p>Recruit 3 copies for two stars and 9 for three stars. Copies merge in place and keep equipment. Buying and training take copies from the shared pool. Selling returns them. Freeze holds offers, not stock. After each of the first three boss rounds, choose a free copy, 4 gold or a fossil. Select a deployed unit to set its preferred target in reach. Some skills override targeting.</p><p>Units attack and use skills at full energy. Defenders can react once every three beats. Sturdy units block damage. Agile units risk a dodge to avoid the entire hit. Gain a level every even round. Freeze saves the remaining offers for one round. Level changes affect the next refresh.</p><p>Save 10 gold for +1 interest, up to 5. Consecutive rival wins or losses earn 1–5 extra from the second result. Boss fights pause streaks. Win 3 points, draw 1. Highest score wins after 12 rounds.</p></details></div></section>'
view.querySelectorAll('.ac-grid button').forEach(el=>{
let idx=+el.dataset.do.split(':')[1]
el.draggable=!!h.board[idx]&&!h.ready
el.ondragstart=e=>e.dataTransfer.setData('text/plain',idx)
el.ondragover=e=>e.preventDefault()
el.ondrop=e=>{e.preventDefault();let n=parseInt(e.dataTransfer.getData('text/plain'));if(h.board[n]&&idx!==n){chosen=n;el.click()}}
})
}
export async function input(cmd,i,seat,send,trace){
let {g,ui}=current,h=g.party[seat]

if(cmd==='closeFight'){clearTimeout(clock);showing=null;if(!ui.online){h.viewedRound=h.replay.round;ui.save()}drawBoard(g,seat,ui);return}
if(cmd==='scout'){scouting=!scouting;drawBoard(g,seat,ui);window.scrollTo(0,0);return}

if(cmd==='study'){chosen=-1;study=study===i?-1:i;drawBoard(g,seat,ui);ui.view.querySelector('.ac-info')?.scrollIntoView({block:'nearest'});return}
study=-1
let j=i
if(cmd==='gear'||cmd==='priority')i=chosen
if(cmd==='attune')j=+ui.view.querySelector('#attune').value
if(cmd==='forge'){j=i%100;i=Math.floor(i/100)}
if(cmd==='place'){
if(chosen===-1||chosen===i){chosen=chosen===i||!h.board[i]?-1:i;drawBoard(g,seat,ui);return}
cmd='swap';i=chosen
}
if(!['priority','tactic','gear','train','claim','attune','forge'].includes(cmd))chosen=-1
const unit=cmd==='gear'&&j>=0?h.board[i]:null
const prior=unit?.items?.slice()||[]
let action={cmd,i,j,round:g.round,trace}
if(send)await send('chess',{action})
else if(order(g,seat,action)){
 tick(g)
 if(ui.pass&&cmd==='lock'){
  delete g.deadline
  if(!g.end)g.seat=g.party.findIndex(p=>!p.cpu&&!p.ready)
  ui.advance()
 }else {ui.save();drawBoard(g,seat,ui)}
}
if(unit&&current?.g.round===action.round){
 const ids=current.g.party[seat].board[i]?.items||[]
 const found=ids.find(id=>!prior.includes(id))
 const target=ui.view.querySelector('[data-do="place:'+i+'"]')
 if(found!=null&&target)itemMotion(target,target,emblem(found),found)
}
}

