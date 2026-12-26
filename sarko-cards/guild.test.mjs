import test from 'node:test'
import assert from 'node:assert/strict'
import {cardRoutes} from '../cards-server.js'
import {act,start} from './game.js'
import {existsSync} from 'node:fs'
function harness(){
 let post
 const files=[]
 cardRoutes({get(path){if(typeof path==='string')files.push(path)},use(){},post(path,body,handle){post=handle}},'.',{static(){},json(){}})
 return {files,api(body,status=200){
  let result,code=200
  post({body,is:()=>true,ip:'local'},{set(){},json(data){result=structuredClone(data)},status(n){code=n;return this}})
  assert.equal(code,status,JSON.stringify(result?.error));return result
 }}
}
test('One chair joins a public table, two players can start, and invite rooms remain private',()=>{
 const {api}=harness()
 const create={op:'create',size:4,mode:'Survival',nickname:'Joe',open:true,pick:0}
 const {id,token}=api(create)
 const closed=api({...create,open:false})
 assert.deepEqual(api({op:'list'}).tables.map(t=>t.id),[id])
 const guest=api({op:'join',id,nickname:'Guest'})
 const host=api({op:'choose',id,token,hero:[1]})
 api({op:'begin',id,token,rev:host.rev},409)
 const ready=api({op:'choose',id,token:guest.token,hero:[0]})
 api({op:'begin',id,token,rev:host.rev},409)
 const run=api({op:'begin',id,token,rev:ready.rev})
 assert.equal(run.g.people,2)
 assert.equal(run.g.party.filter(x=>x.cpu).length,2)
 assert(!run.tutorial)
 assert(!api({op:'list'}).tables.length)
 api({op:'join',id,nickname:'Late'},400)
 const move=api({op:'play',id,token,rev:run.rev,action:{seat:0,ally:0,action:'Strike',card:-1}})
 assert.equal(move.g.turn,1)
 assert.equal(api({op:'poll',id,token:guest.token}).g.turn,1)
 api({op:'begin',id:closed.id,token:closed.token,rev:closed.rev},409)
})
test('Solo and Auto Chess have no mandatory tutorial or skip vote',()=>{
 for(const mode of ['Survival','Campaign','Challenge','Auto Chess']){
  const {api}=harness()
  const {id,token}=api({op:'create',size:1,mode,nickname:'Joe',pick:0})
  const run=api({op:'choose',id,token,hero:[0]})
  assert(run.g&&!run.tutorial)
  if(mode==='Auto Chess'){
   assert(run.g.remaining>0)
   assert(api({op:'chess',id,token,action:{round:1,cmd:'buy',i:0}}).g.party[0].shop[0]===null)
  }
 }
})
test('Three practice moves win without a detour',()=>{
 const s=start([0,1,2,3],'Learn',1,'FirstLight')
 s.foe.max=s.foe.hp=13
 for(const [seat,action] of ['Strike','Guard','Skill'].entries()){
  assert(act(s,{seat,ally:seat,action,card:seat?-1:0}))
  assert(!s.trip)
 }
 assert.equal(s.end,'Victory')
})
test('Every new game asset is served and present',()=>{
 const {files}=harness()
 const assets=files.filter(n=>/firstlight-|stride-|fx-|effects.js|trailers.js|guide-score.mp3/.test(n))
 assert.equal(assets.length,44)
 for(const family of ["guardians","garden","wilds"])assert(assets.includes("/sarko-cards/firstlight-light-"+family+".webp"))
 for(const n of assets)assert(existsSync(new URL('..'+n,import.meta.url)),n)
})

import {poseBox} from './effects.js'
test('Walk and attack crops preserve scale, include protruding weapons and isolate neighbors',()=>{
 // Extents of the four attack silhouettes on each sheet at 800px width.
 const spans=[
  [[11,172],[211,376],[404,618],[616,777]],
  [[9,171],[205,379],[403,612],[613,781]],
  [[5,188],[201,386],[393,601],[605,785]],
  [[7,175],null,[389,599],[614,772]],
  [[10,178],[205,375],[403,605],[611,781]],
  [[12,189],[204,392],[390,598],[611,790]],
  [[17,164],[216,364],[407,582],[616,760]],
  [[17,174],[218,379],[415,622],[617,763]]
 ]
 for(let id=0;id<8;id++)for(let frame=0;frame<8;frame++){
  const box=poseBox(id,frame)
  if(id===3&&frame===5){assert(box.lift);continue}
  assert(box.x>=0&&box.y>=0&&box.x+box.w<=250)
  if(frame<4){assert.equal(box.left,frame*200);continue}
  const [min,max]=spans[id][frame-4]
  assert(box.left<=min&&box.left+box.w>=max)
  assert(max-box.left+box.x<=250)
 }
 assert(poseBox(4,5).top<=198)
})

test('Both facings finish walk, attack, lunge and chess sequences with uniform scale',async t=>{
 const {cycle}=await import('./effects.js?playback')
 const files=[],queue=[],scales=[]
 let pose
 const ctx={
  scale:(x,y)=>scales.push([x,y]),translate(){},clearRect(){},
  drawImage(img,...args){
   files.push(img.src.split('?')[0])
   const [,,w,h,,,dw,dh]=args
   if(args.length===8)assert(Math.abs(w/dw-h/dh)<1e-8)
   else assert.equal(w,h)
  }
 }
 for(const [key,value] of Object.entries({
  Image:class {naturalWidth=1774},
  document:{createElement:()=>({getContext:()=>ctx,setAttribute(){},remove(){this.isConnected=false}})},
  requestAnimationFrame:fn=>queue.push(fn)
 })){
  const old=globalThis[key]
  globalThis[key]=value
  t.after(()=>{if(old===undefined)delete globalThis[key];else globalThis[key]=old})
 }
 const actor={classList:{add(){},remove(){}},querySelector:()=>pose,append(p){pose=p;p.isConnected=true}}
 for(let id=0;id<8;id++)for(const dir of [-1,1])for(const mode of ['walk','attack','both','advance']){
  files.length=scales.length=0
  cycle(actor,id,mode,dir)
  const start=performance.now()
  for(let ms=0;queue.length&&ms<=1000;ms+=16)queue.shift()(start+ms)
  assert(!pose.isConnected)
  assert(files.includes('stride-'+id+'.webp'))
  assert.equal(files.includes('stride-lift.webp'),id===3&&mode!=='walk')
  assert(scales.every(([x,y])=>Math.abs(x)===Math.abs(y)))
  assert.equal(scales.some(([x])=>x<0),dir===-1)
 }
})

import {victoryQuestion,publicQuiz,answer} from './bonus.js'
import {skills,moves,petPower} from './game.js'
import {roster} from './roster.js'
import {findTheme} from './effects.js'
import {films} from './trailers.js'
import {order,tick} from './chess.js'

const shuffle=(_,len)=>Array.from({length:len},(_,i)=>len-1-i)
test('Bible tiers lock before the question and pay only the selected personal stat once',()=>{
 for(let level=1;level<=3;level++)for(let i=0;i<3;i++){
  const q=victoryQuestion(1,0,shuffle),h={name:'Sarko',atk:0,def:0,max:15,hp:10}
  assert.deepEqual(publicQuiz(q),{levels:true,number:1})
  assert.equal(answer(q,h,0,()=>{}),false)
  assert.equal(answer(q,h,level+2,()=>{}),'show')
  assert.equal(answer(q,h,5,()=>{}),false)
  assert.equal(publicQuiz(q).correct,undefined)
  assert.equal(answer(q,h,q.correct,()=>{}),'show')
  assert.equal(answer(q,h,i,()=>{}),'done')
  assert.equal(answer(q,h,i,()=>{}),false)
  assert.deepEqual([h.atk,h.def,h.max-15,h.hp-10],[0,1,2,2].map(j=>j===i?level:0))
 }
})
test('Different prompts per seat, tier-specific choices, wrong answer and skip leave stats alone',()=>{
 for(let level=0;level<3;level++)for(let n=0;n<100;n++){
  const seen=new Set()
  for(let seat=0;seat<8;seat++){
   const q=victoryQuestion(n,seat,shuffle),h={}
   answer(q,h,level+3,()=>{});seen.add(q.prompt)
   assert.equal(q.answers.length,level+2);assert(q.answers.every(Boolean))
   answer(q,h,(q.correct+1)%q.answers.length,()=>{})
   assert.equal(answer(q,h,0,()=>{}),false)
   assert.equal(answer(q,h,-1,()=>{}),'done');assert.deepEqual(h,{})
  }
  assert.equal(seen.size,8)
 }
})
test('A real victory and a chess boss round both grant +3 defense on Hard',()=>{
 const s=start([0],'Survival',1,'wisdom')
 s.flank=[];s.foe.hp=1;s.foe.shield=0
 const play=(action,card)=>act(s,{seat:0,ally:0,action,card})
 assert(play('Strike',-1));assert(play('Grow',0));assert(s.quiz?.levels)
 const def=s.party[0].def||0
 assert(play('Bible',5));assert(play('Bible',s.quiz.correct));assert(play('Bible',1))
 assert.equal(s.party[0].def,def+3)
 const t=start([0],'Auto Chess',1,'wisdom')
 for(let round=1;round<3;round++){
  if(t.party[0].trip)assert(order(t,0,{round,cmd:'match',i:-1}))
  assert(order(t,0,{round,cmd:'lock',i:0}));tick(t)
 }
 const h=t.party[0],base=h.def||0
 assert(h.quiz?.levels)
 for(const i of [5,()=>h.quiz.correct,1])assert(order(t,0,{round:3,cmd:'bonus',i:typeof i==='function'?i():i}))
 assert.equal(h.def,base+3);assert(!h.quiz)
})
test('Every skill, enemy move, pet and chess ability has an effect and a sound',()=>{
 const names=[...skills.flat().map(x=>x[0]),...moves.flat(),...roster.slice(8).map(x=>x.skill.name),...Array.from({length:36},(_,i)=>petPower(i,1).name)]
 for(const name of names){
  const [rule,kind,color,sound]=findTheme(name)
  assert(rule&&kind&&color&&sound,name)
  assert(existsSync(new URL('./fx-'+sound+'.mp3',import.meta.url)))
 }
})
test('All seven movie guides have five scenes with artwork and instructions',()=>{
 assert.equal(Object.keys(films).length,7)
 for(const scenes of Object.values(films)){
  assert.equal(scenes.length,5)
  for(const [world,title,copy,tap] of scenes){
   assert(title&&copy&&tap)
   assert(existsSync(new URL('./firstlight-'+world+'.webp',import.meta.url)))
  }
 }
})


test('The entire table draws without replacement across victories, regardless of tier',()=>{
 for(let people=1;people<=8;people++){
  const seen=new Set()
  for(let draw=0;draw<120;draw++){
   const q=victoryQuestion(Math.floor(draw/people),draw%people,shuffle,people)
   for(const [idx,tier] of q.levels.entries()){
    assert.equal(new Set(tier.answers).size,idx+2)
    assert(tier.answers.every(Boolean))
    assert.equal(tier.answers[tier.correct],q.levels[0].answers[q.levels[0].correct])
   }
   answer(q,{},3+draw%3,()=>{})
   assert(!seen.has(q.prompt))
   seen.add(q.prompt)
  }
 }
})
