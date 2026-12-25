import {start} from './game.js'
import {tick} from './chess.js'
import {roster,classes,field,counts} from './roster.js'
import {fight} from './arena.js'
import assert from 'node:assert/strict'
import fs from 'node:fs'
let seed=347117
const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)}
let sample=Number(process.argv[2]||150),games=Number(process.argv[3]||100)
let total=0,raids=[0,0,0,0],captains=roster.slice(0,8).map(p=>({name:p.name,points:0,games:0}))
for(let n=0;n<games;n++){
let s=start(Array.from({length:8},(_,i)=>(i+n)%8),'Auto Chess',8,'balance'+n,0,'Medium',true,Array.from({length:8},()=>rand(4)))
for(let h of s.party)h.cpu=true
while(!s.end){
assert(tick(s))
for(let h of s.party){
let r=h.replay
if(r.boss!=null)raids[r.round/3-1]+=+(r.points===3)
for(let x of field(h))assert((x.items?.length||0)<=3)
}
}
for(let h of s.party){let t=captains[h.id];t.games++;t.points+=h.points}
}
seed=347117
let report={games,raids:raids.map(n=>n/(8*games)),captains:captains.map(x=>[x.name,x.points/x.games]),units:[],classes:[]}
function team(ids,rank){
let board=Array(18).fill(null)
ids.forEach((id,i)=>{let row=roster[id].reach>1?12:0;board[row+i]={id,rank,active:0}})
return {board,id:-1}
}
function match(a,b,round){
let r=fight(a,b,null,round),state=r.frames.at(-1).state
total++
let hp=state.reduce((n,x,i)=>n+x[2]*(r.pieces[i].side?-1:1),0)
assert(Number.isFinite(hp))
return [Math.sign(hp)*50+50,hp]
}
function draw(exclude,n){
let ids=[]
while(ids.length<n){let k=rand(44);if(!ids.includes(k)&&!exclude.includes(k))ids.push(k)}
return ids
}
function test(list,fn){
return list.map((name,id)=>{
let win=0,diff=0
for(let i=0;i<sample;i++){
let [a,b]=fn(id,i%3+1),[w,d]=match(a,b,1+i%2),[v,e]=match(b,a,1+i%2)
win+=w+100-v;diff+=d-e
}
return [name,+(win/(2*sample)).toFixed(1),+(diff/(2*sample)).toFixed(2)]
}).sort((a,b)=>a[2]-b[2])
}
report.units=test(roster.map(x=>x.name),(id,rank)=>{
let pool=roster.filter(p=>p.tier===roster[id].tier&&p.id!==id)
let other=pool[rand(pool.length)].id,rest=draw([id,other],3)
return [team([...rest,id],rank),team([...rest,other],rank)]
})
// Remove inherent affiliations only for the isolated two-member class trial.
let saved=roster.map(x=>x.traits)
try{
for(let x of roster)x.traits=[]
report.classes=test(classes.map(x=>x[0]),(id,rank)=>{
let ids=draw([],4),a=team(ids,rank),b=team(ids,rank)
for(let u of field(a).slice(0,2))u.items=[10+id]
assert.equal(counts(a)[id],2)
return [a,b]
})
}finally{roster.forEach((x,i)=>x.traits=saved[i])}
report.controlledFights=total
if(process.argv[4])fs.writeFileSync(process.argv[4],JSON.stringify(report,null,2))
console.log(JSON.stringify(report))