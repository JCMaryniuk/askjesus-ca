import {SKILLS} from './life.js'
export const trades=[
 ['Full nets','Every catch adds a second fish to the shared basket.','Your captain starts with +1 range.'],
 ['Hearty portions','Your meals heal 2 more HP and last one extra action.','Your captain has 5 extra HP.'],
 ['Timber wall','Clearing a tree gives each standing ally 2 shields.','Front fighters start with 1 extra shield.'],
 ['Iron resolve','Breaking rocks grants each standing ally 2 temporary hearts.','Start with 2 extra gold.'],
 ['Keen edge','Your equipped weapon adds 1 more attack.','Your captain has +1 attack.'],
 ['Discernment','Each chest offers an extra Fruit of the Spirit.','Your captain starts with +1 energy.'],
 ['Pack bond','All allied pet attacks deal 1 extra damage.','Recruited monsters have 2 more HP.']
]
export const specialtyText=(k,chess)=>trades[k]?.[chess?2:1]||''
export const bonus=(h,k)=>h?.trade===k?3:0
export const hasTrade=(s,k)=>s.party.some(h=>h.trade===k)

// Rolls are stored with the game so refreshing never rerolls a seat.
export function startDraft(s,random){
 if(!['Campaign','Survival','Challenge','Auto Chess'].includes(s.mode))return
 const order=s.party.map(h=>h.slot),rolls=order.map(()=>[])
 const roll=(ids,round=0)=>{
  if(!ids.length||round>10)return
  const groups=new Map()
  for(const id of ids){
   const n=1+Math.floor(random('profession/'+id+'/'+round)*6)
   rolls[id].push(n)
   if(!groups.has(n))groups.set(n,[])
   groups.get(n).push(id)
  }
  for(const group of groups.values())if(group.length>1)roll(group,round+1)
 }
 if(s.people>1)roll(order.slice(0,s.people))
 order.sort((a,b)=>{
  if(a>=s.people||b>=s.people)return a-b
  for(let i=0;i<rolls[a].length;i++)if(rolls[a][i]!==rolls[b][i])return rolls[b][i]-rolls[a][i]
  return a-b
 })
 s.draft={order,rolls,pick:0}
 s.picks=[]
}
export function available(s){
 const open=SKILLS.map((_,i)=>i).filter(k=>!s.party.some(h=>h.trade===k))
 return s.chess||!open.length?SKILLS.map((_,i)=>i):open
}
export const nextSeat=s=>s.draft?.order[s.draft.pick]
export function pickTrade(s,seat,k){
 const d=s.draft
 if(!d||seat!==nextSeat(s)||!available(s).includes(k))return false
 function assign(id,skill){
  const h=s.party[id]
  h.trade=skill
  if(s.chess&&skill===3)h.gold+=2
  d.pick++
 }
 s.picks.push(k)
 assign(seat,k)
 if(d.pick===s.people){
  while(d.pick<s.party.length){
   const id=nextSeat(s),options=available(s)
   const priorities=s.chess?[5,3,1,4,6,2,0]:[1,2,3,4,5,6,0]
   const best=s.chess?priorities[id%7]:priorities.find(i=>options.includes(i))
   assign(id,best)
  }
  delete s.draft
 }
 return true
}
