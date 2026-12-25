import {heroes,bosses,trips} from './game.js'
import {siege,order,tick,training,opponent} from './chess.js'
import {roster,rates,classes,equipment,field,counts,linked,rarity,describe} from './roster.js'
let chosen=-1,showing=null,seen=0,clock,gameId,current,timer,study=-1
export function drawBoard(g,seat,ui){
const {view,who,tag,btn,pic,beast,quizView,box,line,itemPic}=ui
const h=g.party[seat],r=h.replay
const art=(id,rank=1)=>(id<8?pic(id):beast(id-8)).replace('.webp',(rank===2?'':rank)+'.webp')
if(gameId!==g.seed){chosen=study=-1;seen=0;showing=null;gameId=g.seed;clearTimeout(clock)}
if(g.remaining!=null){g.serverClock=true;g.deadline=Date.now()+g.remaining;delete g.remaining}
if(!g.deadline)g.deadline=Date.now()+60000
clearInterval(timer)
function countdown(){
let el=view.querySelector('#deployment')
if(!el){if(!view.querySelector('.ac.replay'))clearInterval(timer);return}
let sec=Math.max(0,Math.ceil((g.deadline-Date.now())/1000))
el.textContent=sec+'s';el.style.color=sec<=10?'#ff9670':'#ffda87'
if(!sec&&!g.serverClock&&tick(g))drawBoard(g,seat,ui)
}
if(!g.end)timer=setInterval(countdown,250)
let head=line(tag('Auto Chess · '+g.round+' / 12')+(g.end?'':'<strong id="deployment">…</strong>'),btn('home',g.end?'Guild Hall':'Leave'))
const rank=[...g.party].sort((a,b)=>b.points-a.points)
const ladder='<div class="ac-ranks">'+rank.map(x=>'<span class="'+(x===h?'mine':'')+'">'+who(x.slot)+' · '+x.points+(x.ready&&!g.end?' ✓':'')+'</span>').join('')+'</div>'

function paint(n){
let f=r.frames[n],other=r.boss!=null?bosses[r.boss]:who(r.rival)
if(!n)view.innerHTML='<section class="ac replay">'+line(tag('Round '+r.round+' · '+other),btn('closeFight','Skip ▸'))+'<div class="ac-field">'+r.pieces.map(p=>'<div class="pawn team'+p.side+(p.raid?' giant':'')+'">'+art(p.id,p.rank)+'<b></b><meter max="'+p.max+'"></meter><i></i><em></em></div>').join('')+'</div><div class="ac-action"></div></section>'
view.querySelectorAll('.pawn').forEach((el,i)=>{
let [x,y,hp,shield,mana,flash,cast]=f.state[i]
el.style.left=x*100/6+'%';el.style.top=y*100/6+'%';el.style.opacity=hp?1:0
el.querySelector('meter').value=hp
el.querySelector('b').textContent='♥ '+hp+(shield?' ⛨'+shield:'')
el.querySelector('i').style.width=mana*20+'%'
el.querySelector('em').textContent=cast||flash
el.classList.toggle('casting',!!cast)
if((cast||flash)&&!matchMedia('(prefers-reduced-motion:reduce)').matches)el.querySelector('.sprite').animate([{transform:'translateY(0)'},{transform:cast?'translateY(-14%) scale(1.18)':'translateX(7%)'},{transform:'none'}],380)
})
let fieldEl=view.querySelector('.ac-field')
fieldEl.querySelector('svg')?.remove()
let arcs=f.shots.map(([a,b,cast])=>{
let [x,y]=f.state[a],[tx,ty]=f.state[b]
return '<line x1="'+(x*100+50)+'" y1="'+(y*100+50)+'" x2="'+(tx*100+50)+'" y2="'+(ty*100+50)+'" stroke="'+(cast?'#ffe28b':r.pieces[a].side?'#ff7569':'#69fff0')+'" stroke-width="'+(cast?5:2)+'"/>'
})
fieldEl.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" viewBox="0 0 600 600" preserveAspectRatio="none">'+arcs.join('')+'</svg>')
view.querySelector('.ac-action').textContent=f.label
clock=setTimeout(()=>{if(!view.querySelector('.ac.replay'))return
if(n+1<r.frames.length)paint(n+1)
else {showing=null;drawBoard(current.g,seat,current.ui)}},n+1===r.frames.length?800:550)
}
current={g,ui}
if(r&&seen<r.round){
seen=r.round;showing=r.round;chosen=study=-1;clearTimeout(clock);window.scrollTo(0,0);paint(0);return
}
if(showing)return;queueMicrotask(countdown)
let recap=r?line('<strong>Round '+r.round+' · '+['Loss','Draw','','Win'][r.points]+' · +'+r.points+' points</strong>',btn('again','▷ Replay')):''
if(g.end){
view.innerHTML=head+box(tag('Final standings')+'<h2>'+rank.filter(x=>x.points===rank[0].points).map(x=>who(x.slot)).join(' & ')+' win!</h2>'+ladder+recap+btn('home','Back to the Guild Hall','gold'));return
}
if(h.quiz){view.innerHTML=head+ladder+quizView(h.quiz,h.name,true,'bonus');return}
if(h.trip){
let t=h.trip,icons=trips[t.kind]
view.innerHTML=head+box('<div class="outing">'+tag('Life skills · '+h.gold+' gold')+'<h2>'+icons[0]+' · Match for +1 gold</h2><div class="find">'+icons[t.order[t.step]+1]+'</div><div class="tiles">'+t.tiles.map(i=>btn('match:'+i,icons[i+1])).join('')+'</div>'+btn('match:-1','Skip')+'</div>');return
}

let u=h.board[chosen],boss=siege(g.round),group=field(h),totals=counts(h)
let rosterName=x=>roster[x.id].name
let next=boss==null?'Rival · '+who(opponent(g,seat)):'Boss · '+bosses[boss]
function row(start,end){
return '<div class="ac-grid '+(start?'reserve':'')+'">'+h.board.slice(start,end).map((x,i)=>btn('place:'+(i+start),x?art(x.id,x.rank)+'<small>'+(x.id===h.id?'♛':'')+'★'.repeat(x.rank)+(start===0&&linked(x,group)?' ✦':'')+(x.gear!=null?' ◆':'')+'</small>':'＋',i+start===chosen?'picked':'',h.ready)).join('')+'</div>'
}
let shop=h.shop.map((v,i)=>{
if(!v)return '<div class="sold">Recruited</div>'
let own=h.board.find(x=>x?.id===v.id),p=roster[v.id]
return '<div class="offer t'+p.tier+'">'+btn('study:'+v.id,art(v.id,Math.min(3,(own?.rank||0)+1))+'<b>'+p.name+'</b><small>'+rarity[p.tier]+' · ✦ '+heroes[p.partner][0]+'</small>')+btn('buy:'+i,(own?'★ Upgrade':'Recruit')+' · '+v.cost,'',h.gold<v.cost||own?.rank===3||!own&&group.length>=h.level&&h.board.slice(18).every(Boolean)||h.ready)+'</div>'
}).join('')
let focus=u|| (study>=0?{id:study,rank:1}:null)
function profile(x){
let p=roster[x.id]
return '<div class="evolve">'+[1,2,3].map(k=>art(p.id,k)).join('')+'</div><strong>'+p.name+' · '+(p.hero?'Hero':p.boss?'Boss':'Monster')+' · ✦ '+heroes[p.partner][0]+'</strong><p>'+p.traits.concat(x.badge??[]).map(t=>classes[t][0]).join(' / ')+' · ♥ '+(p.hp+6*(x.rank-1))+' · Strike '+(p.atk+x.rank-1)+' · Range '+p.reach+'</p><small>'+describe(x)+'</small>'
}
let gear=(id,i)=>btn('gear:'+i,itemPic(equipment[id][2])+equipment[id][0]+' · '+((i<0?'Remove · ':'')+equipment[id][1]),'',h.ready)
let tools=u?'<div class="ac-tools">'+(u.rank<3?btn('train:'+chosen,'Train · '+training(u),'',h.ready||h.gold<training(u)):'')+(u.id===h.id?'':btn('sell:'+chosen,'Sell +'+u.rank*roster[u.id].cost,'',h.ready))+
'<select aria-label="Choose class" id="badge">'+classes.map(([name],i)=>roster[u.id].traits.includes(i)||i===u.badge?'':'<option value="'+i+'">'+name+' · '+totals[i]+'</option>').join('')+'</select>'+btn('badge:'+chosen,(u.badge==null?'Add':'Replace')+' badge · 1','',h.ready||!h.gold)+(u.gear!=null?gear(u.gear,-1):'')+h.bag.map(gear).join('')+'</div>':''
let info=focus?profile(focus)+tools:'Tap a unit to equip, train or move it. Tap a recruit’s picture to preview all three stages.'
let perks=classes.map(([name,desc],i)=>'<div class="'+(totals[i]>=2?'bond':'')+'">'+name+' '+totals[i]+' · '+desc+'</div>').join('')
let active=classes.map(([name],i)=>totals[i]>=2?name+' '+totals[i]:'').filter(Boolean).join(' · ')
let pay=h.pay?'<p>+'+h.pay.total+' gold · Base 5 + Win '+h.pay.win+' + Interest '+h.pay.interest+' + Streak '+h.pay.streak+'</p>':''
view.innerHTML='<section class="ac">'+head+ladder+recap+'<div class="ac-columns">'+box(line(tag(next),btn('lock:0',h.ready?'Locked ✓':'Lock in & battle','gold',h.ready))+
line('<b>Level '+h.level+' · '+group.length+'/'+h.level+' deployed</b>',btn('acLevel:0',h.level===10?'Max level':'Level up · 4','',h.ready||h.gold<4||h.level===10))+
row(0,18)+'<small>Bench · Reserves do not fight</small>'+row(18,23)+'<div class="bond">'+active+'</div><div class="ac-info">'+info+'</div>')+
box(line(tag('Guild shop · '+h.gold+' gold'),btn('freeze:0',h.frozen?'Frozen ✓':'Freeze',h.frozen?'picked':'',h.ready)+btn('reroll:0','Refresh · 2','',h.ready||h.gold<2))+
'<div class="odds">'+rates[h.level-3].map((v,i)=>'<span class="t'+i+'">'+rarity[i]+' '+v+'%</span>').join('')+'</div><div class="ac-shop">'+shop+'</div>'+pay+
'<details><summary>Classes · 2 / 4 / 6 / 9</summary><p>Two matching units unlock the effect. At 4, 6 and 9 each member also gains +1, +2 or +4 attack and +3, +6 or +12 HP in total. A badge adds one class.</p>'+perks+'</details><details><summary>How to play</summary><p>Front row gains shields. Back row strikes for +1. A living partner ✦ adds +1 strike and boosts skills. Gain 2 energy on strikes and 1 when hit. Cast at 4.</p><p>Buy duplicates or train to rank up. Gain a level every even round. Freeze saves the remaining offers for one round. Level changes affect the next refresh.</p><p>Save 10 gold for +1 interest, up to 5. Consecutive rival wins or losses earn 1–5 extra from the second result. Boss fights pause streaks. Win 3 points, draw 1. Highest score wins after 12 rounds.</p></details>')+'</div></section>'
view.querySelectorAll('.ac-grid button').forEach(el=>{
let idx=+el.dataset.do.split(':')[1]
el.draggable=!!h.board[idx]&&!h.ready
el.ondragstart=e=>e.dataTransfer.setData('text/plain',idx)
el.ondragover=e=>e.preventDefault()
el.ondrop=e=>{e.preventDefault();let n=parseInt(e.dataTransfer.getData('text/plain'));if(h.board[n]&&idx!==n){chosen=n;el.click()}}
})
}
export async function input(cmd,i,seat,send){
let {g,ui}=current,h=g.party[seat]
if(cmd==='again'){seen=0;drawBoard(g,seat,ui);return}
if(cmd==='closeFight'){clearTimeout(clock);showing=null;drawBoard(g,seat,ui);return}
if(cmd==='study'){chosen=-1;study=study===i?-1:i;drawBoard(g,seat,ui);return}
study=-1
let j=i
if(cmd==='gear')i=chosen
if(cmd==='badge')j=+ui.view.querySelector('#badge').value
if(cmd==='place'){
if(chosen===-1||chosen===i){chosen=chosen===i||!h.board[i]?-1:i;drawBoard(g,seat,ui);return}
cmd='swap';i=chosen
}
if(!['gear','train','badge'].includes(cmd))chosen=-1
let action={cmd,i,j,round:g.round}
if(send)await send('chess',{action})
else if(order(g,seat,action)){tick(g);drawBoard(g,seat,ui)}
}