import {watchTrip} from './life-view.js'
import {publicQuiz} from './bonus.js'

function quizCard(q){
 if(q.levels)return '<small>Choosing a Bible question…</small>'
 const done=q.chosen!=null
 return '<strong>'+q.prompt+'</strong><div class="peerAnswers">'+q.answers.map((x,k)=>{
  const chosen=done&&k===q.chosen,correct=done&&k===q.correct
  return '<span class="'+(correct?'right':chosen?'wrong':'')+'">'+(chosen?'Picked · ':'')+x+(correct?' ✓':'')+'</span>'
 }).join('')+'</div>'+(done?'<small>'+q.verse+(q.claimed?' · +'+q.level+' '+['Attack','Defense','Health'][q.bonus]:'')+'</small>':'')
}
export function observeTable({api,view,avatar,who,state}){
 let sending=false,reading=false,stamp='',last=0
 document.addEventListener('lifeSample',({detail})=>{
  const {room,g,page,online}=state()
  if(!room||!online||page!=='fight'||sending||room.size<2)return
  const t=g.chess?g.party[room.seat].trip:g.seat===room.seat?g.trip:null
  if(!t||t.skill!==detail.skill)return
  sending=true
  api('activity',{sample:{...detail,key:t.key,step:t.step}}).catch(()=>{}).finally(()=>sending=false)
 })
 async function refresh(){
  if(reading||document.hidden)return
  const {room,g,page,online}=state()
  if(page!=='fight'||!g||g.end||g.draft||g.people<2||!view.children.length){view.querySelector('#peerPanel')?.remove();return}
  const seat=online?room?.seat:g.seat
  const trip=view.querySelector('#liveTrip')
  const active=g.quiz||g.trip||g.chess&&[2,5,3,6,9,12].includes(g.round)
  const key=(room?.id||g.seed)+'/'+seat+'/'+(g.round||g.total)
  let list=[]
  if(online&&room){
   if(!active){
    if(!view.querySelector("#peerPanel")&&!g.chess&&g.quizResults?.length)list=g.quizResults.map((q,i)=>q&&i!==seat?{seat:i,quiz:q}:null).filter(Boolean)
    else return
   }else{
    if(Date.now()-last<(trip?780:1200)&&stamp===key)return
    reading=true;last=Date.now()
    try{
     const r=await api('watch')
     if(state().g!==g||state().page!==page||r.seat!==seat||r.rev<room.rev)return
     list=Array.isArray(r.watching)?r.watching:[]
    }catch{return}finally{reading=false}
   }
  }else{
   list=g.party.flatMap((h,i)=>{
    if(i===seat||h.cpu)return []
    const q=g.chess?h.quiz||h.quizResult:g.questionsBySeat?.[i]||g.quizResults?.[i]
    return q?[{seat:i,quiz:publicQuiz(q)}]:[]
   })
  }
  stamp=key
  let html=''
  for(const row of list){
   const h=g.party[row.seat]
   if(!h)continue
   const body=row.trip?watchTrip(h.id,row.trip,row.sample||{}):quizCard(row.quiz)
   if(row.trip&&trip&&g.seat===row.seat){
    if(trip.dataset.content!==body){trip.innerHTML=body;trip.dataset.content=body}
    continue
   }
   html+='<article><div class="peerTitle">'+avatar(h.id)+who(row.seat)+' · '+h.name+'</div>'+body+'</article>'
  }
  let box=view.querySelector('#peerPanel')
  if(!html){box?.remove();return}
  if(!box){
   box=document.createElement('details');box.id='peerPanel'
   box.open=!!g.quiz||!!list.some(x=>x.trip)
   box.innerHTML='<summary>At your table</summary><div></div>'
   view.append(box)
  }
  const content=box.lastElementChild
  if(content.dataset.render!==html){content.innerHTML=html;content.dataset.render=html}
 }
 setInterval(refresh,400)
}
