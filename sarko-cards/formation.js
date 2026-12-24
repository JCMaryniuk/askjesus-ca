import {heroes,bosses,skills,trips} from './game.js'
import {siege,order,tick} from './chess.js'
let chosen=-1,showing=null,seen=0,clock,gameId
export function drawBoard(g,seat,ui){
const {view,who,tag,btn,pic,beast,quizView,box,line}=ui
const h=g.party[seat],r=h.replay
if(gameId!==g.seed){chosen=-1;seen=0;showing=null;gameId=g.seed}
let head=line(tag('First Light · Auto Chess · Round '+g.round+' / 7'),btn('home',g.end?'Guild Hall':'Leave'))
const rank=[...g.party].sort((a,b)=>b.points-a.points)
const ladder='<div class="ac-ranks">'+rank.map(x=>'<span class="'+(x===h?'mine':'')+'">'+who(x.slot)+' · '+x.points+(x.ready&&!g.end?' ✓':'')+'</span>').join('')+'</div>'
function paint(n){
let f=r.frames[n],other=r.boss!=null?bosses[r.boss]:who(r.rival)
function row(offset){
return '<div class="ac-grid">'+[0,1,2].map(j=>{
let i=offset+j,p=r.pieces[i],state=f.state[i]
if(!p)return '<div></div>'
return '<div class="'+(!state[0]?'out':i===f.src?'swing':i===f.target?'hit':'')+'">'+(p.boss?beast(p.id):pic(p.id))+'<b>'+(p.boss?'Boss':heroes[p.id][0])+'</b><small>♥ '+state[0]+' · ⛨ '+state[1]+'</small><meter max="'+p.max+'" value="'+state[0]+'"></meter></div>'
}).join('')+'</div>'
}
view.innerHTML='<section class="ac replay">'+line(tag('Round '+r.round+' · '+other),btn('closeFight','Skip ▸'))+row(9)+row(6)+'<div class="ac-action">'+f.label+'</div>'+row(0)+row(3)+'<p>'+who(seat)+' · '+(n+1)+' / '+r.frames.length+'</p></section>'
clock=setTimeout(()=>{if(!view.querySelector('.ac.replay'))return
if(n+1<r.frames.length)paint(n+1)
else {showing=null;drawBoard(current.g,seat,current.ui)}},n+1===r.frames.length?800:420)
}
current={g,ui}
if(r&&seen<r.round){
seen=r.round;showing=r.round;chosen=-1;clearTimeout(clock);window.scrollTo(0,0);paint(0);return
}
if(showing)return
let recap=r?line('<strong>Round '+r.round+' · '+['Loss','Draw','','Win'][r.points]+' · +'+r.points+' points</strong>',btn('again','▷ Replay')):''
if(g.end){
view.innerHTML=head+box(tag('Final standings')+'<h2>'+rank.filter(x=>x.points===rank[0].points).map(x=>who(x.slot)).join(' & ')+' win!</h2>'+ladder+recap+btn('home','Back to the Guild Hall','gold'));return
}
if(h.quiz){view.innerHTML=head+ladder+quizView(h.quiz,h.name,true,'bonus');return}
if(h.trip){
let t=h.trip,icons=trips[t.kind]
view.innerHTML=head+box('<div class="outing">'+tag('Life skills · '+h.gold+' gold')+'<h2>'+icons[0]+' · Match for +1 gold</h2><div class="find">'+icons[t.order[t.step]+1]+'</div><div class="tiles">'+t.tiles.map(i=>btn('match:'+i,icons[i+1])).join('')+'</div>'+btn('match:-1','Skip')+'</div>');return
}
let u=h.board[chosen],boss=siege(g.round)
function token(x){
let id=x.id,linked=h.board.some(y=>y?.id===heroes[id][5])
return pic(id)+'<strong>'+heroes[id][0]+'</strong><small>'+(id===h.id?'♛ ':'')+'★'.repeat(x.rank)+(linked?' ✦':'')+'</small>'
}
let board='<div class="ac-grid">'+h.board.map((x,i)=>btn('place:'+i,x?token(x):'<span>＋</span>',i===chosen?'picked':'',h.ready)).join('')+'</div>'
let shop=h.shop.map((v,i)=>{
if(!v)return '<div class="sold">Recruited</div>'
let own=h.board.find(x=>x?.id===v.id)
return btn('buy:'+i,pic(v.id)+'<b>'+heroes[v.id][0]+'</b><small>'+(own?'★ Rank up':'Recruit')+' · '+v.cost+' gold</small><small>✦ '+heroes[heroes[v.id][5]][0]+'</small>','',h.gold<v.cost||own?.rank===3||!own&&h.board.every(Boolean)||h.ready)
}).join('')
let next=boss==null?'Rival · '+who((seat+1+[1,2,4,5,7].indexOf(g.round)%(g.party.length-1))%g.party.length):'Boss · '+bosses[boss]
let desc=u?heroes[u.id][0]+' · '+skills[u.id][u.active][0]+' · Partner '+heroes[heroes[u.id][5]][0]+' · Tap a space to swap.':'Tap a hero, then another space to move.'
view.innerHTML='<section class="ac">'+head+ladder+recap+'<div class="ac-columns">'+box(tag(next)+'<h2>Formation</h2><small>Front · starts with defense as shields</small>'+board+'<small>Back · +1 Strike</small><p>'+desc+'</p>'+(u&&u.id!==h.id?btn('sell:'+chosen,'Sell for '+u.rank+' gold','',h.ready):'')+btn('lock:0',h.ready?'Waiting for rivals…':'Lock in & battle','gold',h.ready))+
box(tag('Recruitment · '+h.gold+' gold')+'<h2>Guild recruits</h2><div class="ac-shop">'+shop+'</div>'+btn('reroll:0','Refresh · 2 gold','',h.ready||h.gold<2)+'<p>Duplicates upgrade to ★★★. ✦ Partners add +1 Strike and boost every third action. Save 5 or 10 gold to earn 1 or 2 interest.</p><small>Win +3 points, draw +1. Everyone earns 4 gold plus 1 for a win or 2 otherwise. Highest score after seven rounds wins.</small>')+'</div></section>'
}
let current
export async function input(cmd,i,seat,send){
let {g,ui}=current,h=g.party[seat]
if(cmd==='again'){seen=0;drawBoard(g,seat,ui);return}
if(cmd==='closeFight'){clearTimeout(clock);showing=null;drawBoard(g,seat,ui);return}
let j=i
if(cmd==='place'){
if(chosen===-1||chosen===i){chosen=chosen===i||!h.board[i]?-1:i;drawBoard(g,seat,ui);return}
cmd='swap';i=chosen
}
chosen=-1
let action={cmd,i,j,round:g.round}
if(send)await send('chess',{action})
else if(order(g,seat,action)){tick(g);drawBoard(g,seat,ui)}
}