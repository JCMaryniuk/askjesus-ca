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
 assert.equal(assets.length,32)
 for(const n of assets)assert(existsSync(new URL('..'+n,import.meta.url)),n)
})
