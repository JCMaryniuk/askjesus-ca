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
 const assets=files.filter(n=>/firstlight-|stride-|fx-|effects.js/.test(n))
 assert.equal(assets.length,34)
 for(const n of assets)assert(existsSync(new URL('..'+n,import.meta.url)),n)
})

import {poseBox} from './effects.js'
test('Walk and attack crops preserve scale, include protruding weapons and isolate neighbors',()=>{
 // Extents of the four attack silhouettes on each sheet at 800px width.
 const spans=[
  [[12,177],[213,377],[404,618],[617,776]],
  [[12,173],[210,374],[409,608],[629,776]],
  [[16,189],[197,377],[398,607],[617,790]],
  [[9,172],null,[404,582],[621,763]],
  [[12,174],[210,361],[392,603],[613,781]],
  [[15,180],[198,364],[378,601],[613,786]],
  [[25,170],[226,376],[427,581],[628,768]],
  [[19,181],[210,373],[406,601],[613,757]]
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
   files.push(img.src)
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
