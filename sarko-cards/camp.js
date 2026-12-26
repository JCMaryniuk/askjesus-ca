// Cooperative expeditions only. The server and checkpoint replay run the same rules.
import {bonus,hasTrade} from './specialties.js'
import {SKILLS,level,earned,required} from './life.js'
import {newTrip} from './fruit.js'
export const fish=['Brook trout','Silver salmon','Golden char','Dawn sturgeon']
export const grades=['','Rare','Epic','Relic']
export const activeCamp=s=>!s.legacy&&['Campaign','Survival','Challenge'].includes(s.mode)
export const trainingXP=v=>Array.from({length:7},(_,i)=>Number.isSafeInteger(v?.[i])?Math.max(0,Math.min(300000,v[i])):0)
export function setTraining(s,profiles){
 if(!activeCamp(s)&&!s.chess)return
 for(const h of s.party.slice(0,s.people))h.training=trainingXP(profiles[h.slot])
}
export const rankOf=(h,k)=>level(h?.training?.[k]||0)+bonus(h,k)
export const leader=(s,k)=>s.party.reduce((best,h)=>rankOf(h,k)>rankOf(best,k)||rankOf(h,k)===rankOf(best,k)&&h.trade===k?h:best)
export const catchTier=h=>Math.min(3,Math.floor(rankOf(h,0)/3))
export const fruitRank=(h,id=h.fruit)=>h.blessed?.[id]||0
export const attackBoost=(h,id=h.fruit)=>fruitRank(h,id)+(h.meal?.atk||0)
export const guardBoost=h=>h.meal?.def||0
export function recipe(tier,cook){
 const rank=rankOf(cook,1),bonus=Math.min(3,Math.floor(rank/3)),chef=cook?.trade===1
 return {need:tier*3,hp:3+tier*2+bonus+(chef?2:0),atk:1+Math.floor((tier+bonus)/3),def:bonus,turns:2+Math.min(2,bonus)+Number(chef)}
}
export function cache(s){
 const skill=s.w%2?2:3
 const helper=leader(s,skill),smith=leader(s,4),guide=leader(s,5)
 const need=[1,1,3,3,6,6,3,3][(s.w-1)%8]
 const quality=Math.min(3,1+Math.floor(need/3)+Number(rankOf(smith,4)>=3))
 const start=(s.w*5+(s.seed.charCodeAt(0)||0))%9
 const options=Array.from({length:1+Math.min(2,Math.floor(rankOf(guide,5)/3))+Number(hasTrade(s,5))},(_,j)=>8+(start+4*j)%9)
 return {helper,skill,need,quality,options,smith,guide,open:s.opened===s.w}
}
export function catchFish(s,h,tier){
 if((s.basket?.length||0)>=16)return 'Basket full'
 ;(s.basket??=[]).push({tier,owner:h.slot})
 const extra=h.trade===0&&s.basket.length<16
 if(extra)s.basket.push({tier,owner:h.slot})
 return h.name+' caught '+fish[tier]+(extra?' ×2':'')
}
export function finishCraft(s,h,t){
 const i=t.skill
 if(!activeCamp(s)||h.slot>=s.people||t.result!=='won')return
 h.training??=trainingXP()
 if(rankOf(h,i)<required[t.difficulty])return
 const tier=catchTier(h)
 h.training[i]=Math.min(300000,h.training[i]+earned(h.training[i],Math.min(t.difficulty,Math.floor(level(h.training[i])/3))))
 if(t.camp)(h.practiced??={})[i]=s.w
 if(i===0)t.prize=catchFish(s,h,tier)
 else if(t.camp)t.prize=SKILLS[i]+' · Level '+rankOf(h,i)
}
export function campAction(s,a,{mix,wear,fruit,note,record}){
 const h=s.party[a.seat],x=s.party[a.ally],code=a.card
 if(!activeCamp(s)||s.seat!==a.seat||!h?.hp||h.slot>=s.people||!Number.isInteger(a.ally)||!x?.hp)return false
 if(code>=0&&code<4){
  if(h.practiced?.[code]===s.w||code===0&&s.basket?.length>=16)return false
  const key='camp-'+s.w+'-'+h.slot+'-'+code
  s.trip={...newTrip(mix,key),camp:true,skill:code,difficulty:Math.min(2,Math.floor(level(h.training?.[code]||0)/3)),next:h.slot}
  return true
 }
 if(code>=8&&code<17){
  const {helper,skill,need,quality,options,open}=cache(s)
  if(open||!options.includes(code)||rankOf(helper,skill)<need)return false
  s.opened=s.w
  if(hasTrade(s,skill))for(const ally of s.party)if(ally.hp){
   if(skill===2)ally.shield=Math.min(8,ally.shield+2)
   else ally.bonus=(ally.bonus||0)+2
  }
  x.blessed??={}
  x.blessed[code]=Math.max(quality,fruitRank(x,code))
  if(x.fruit!==code){
   const j=x.packGear?.indexOf(code)??-1
   if(j>=0)x.packGear.splice(j,1)
   wear(x,code,3)
  }
  s.campNote=helper.name+' cleared the '+(skill===2?'tree':'rocks')+'. '+x.name+' equipped '+grades[fruitRank(x)]+' '+fruit[code-8]+'.'
 }else{
  const plain=code>=300&&code<316,pass=code>=100&&code<116,slot=code-(pass?100:plain?300:200)
  const item=s.basket?.[slot]
  if(!item)return false
  if(pass){
   if(item.owner===x.slot||rankOf(x,1)<item.tier*3)return false
   item.owner=x.slot
   s.campNote=fish[item.tier]+' passed to '+x.name+'.'
  }else{
   const cook=plain?h:s.party[item.owner],meal=recipe(plain?0:item.tier,plain?null:cook)
   if(rankOf(cook,1)<meal.need||plain&&rankOf(leader(s,1),1)>=item.tier*3)return false
   s.basket.splice(slot,1)
   const hp=x.hp
   x.hp=Math.min(x.max,x.hp+meal.hp)
   x.meal={atk:meal.atk,def:meal.def,turns:meal.turns}
   s.campNote=cook.name+(plain?' grilled ':' served ')+fish[item.tier]+' to '+x.name+' · +'+(x.hp-hp)+' HP · +'+meal.atk+' ATK · +'+meal.def+' DEF for '+meal.turns+' actions'
   const who=v=>({hero:true,name:v.name,id:v.id,hp:v.hp,max:v.max})
   record(s,{turn:s.turn+1,seat:h.slot,actor:cook.id,name:cook.name,used:17,supply:true,action:'Serve',outcome:s.campNote,lines:[s.campNote],frames:[{source:who(cook),dest:{...who(x),hp},after:x.hp,fx:'heal',label:'Meal',amount:'+'+(x.hp-hp)+' HP · +'+meal.atk+' ATK'}]})
  }
 }
 note(s,s.campNote)
 return true
}
