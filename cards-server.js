import {randomBytes} from 'node:crypto'
import {lessons,sceneMs,start,act,heroes,bosses} from './sarko-cards/game.js'
export function cardRoutes(app,root,express){
const rooms=new Map(),scores=[],limits=new Map()
const key=n=>randomBytes(n).toString('hex').toUpperCase()
const code=()=>key(4)
const title=()=>['Dawn','Amber','Cedar','Silver','Golden','Sapphire','Jade','Olive'][Math.floor(Math.random()*8)]+' '+['Watch','Keep','Vale','Gate','Light','Guard','Star','Grove'][Math.floor(Math.random()*8)]+' '+key(2)
const recent=p=>Date.now()-p.seen<90000
function tidy(){
for(let [k,r] of rooms){
if(!r.g){let n=r.p.length;r.p=r.p.filter(recent);if(n!==r.p.length)r.rev++}
if(!r.p.length||Date.now()-r.time>3600000)rooms.delete(k)}
for(let [k,v] of limits)if(v.until<Date.now())limits.delete(k)
}
setInterval(tidy,30000).unref()
app.get(['/','/sarko-cards'],(req,res)=>res.sendFile('sarko-cards/index.html',{root,headers:{'Cache-Control':'no-cache'}}))
app.use('/sarko-cards/voice',express.static(root+'/sarko-cards/voice',{index:false,maxAge:'1d'}))
for(let file of ['game.js','app.js','style.css','night.png','light.png','dawn.png','bosses.png'])app.get('/sarko-cards/'+file,(req,res)=>res.sendFile('sarko-cards/'+file,{root,headers:{'Cache-Control':file.endsWith('png')?'public, max-age=86400':'no-cache'}}))
app.post('/sarko-cards/api',express.json({limit:'2kb'}),(req,res)=>{
res.set('Cache-Control','no-store')
const fail=(e,status=400)=>res.status(status).json({error:e})
if(!req.is('application/json')||!req.body||typeof req.body!=='object')return fail('Invalid request')
let {difficulty="Medium",op,token,id,size,mode,hero,rev,action,pick}=req.body
const now=Date.now(),ip=req.ip
if(!limits.has(ip)||limits.get(ip).until<now)limits.set(ip,{until:now+60000,n:0})
if(++limits.get(ip).n>900)return fail('Too many requests. Try again shortly.',429)
if(op==='list')return res.json({tables:[...rooms.values()].filter(r=>r.open&&!r.g&&r.p.some(recent)&&r.p.length<r.size).map(r=>({id:r.id,size:r.size,count:r.p.length,mode:r.mode,title:r.title,pick:r.pick,difficulty:r.difficulty})),scores})
let r=rooms.get(id)
if(op==='create'){
if(![1,2,3,4].includes(size)||!['Duel','Survival','Challenge','Campaign'].includes(mode)||mode==='Campaign'&&size<2||mode==='Duel'&&size!==2||!Number.isInteger(pick)||!bosses[pick])return fail('Choose a valid table.')
if(mode==='Campaign'&&!['Easy','Medium','Hard'].includes(difficulty))return fail('Choose a difficulty.')
if(rooms.size>=200)return fail('Tables full. Try later.')
id=code();while(rooms.has(id))id=code()
r={id,size,mode,difficulty:mode==="Campaign"?difficulty:"Medium",pick,rev:0,p:[],time:now,title:title(),open:size>1&&req.body.open===true}
rooms.set(id,r)
}
if(!r)return fail('Room no longer available.',404)
if(op==='create'||op==='join'){
if(r.g||r.p.length>=r.size)return fail('Table full or already playing.')
token=key(24);r.p.push({nickname:typeof req.body.nickname==='string'?req.body.nickname.replace(/[^a-zA-Z0-9 _-]/g,'').trim().slice(0,14):'',token,seen:now,ids:[]});r.rev++
}
let seat=r.p.findIndex(x=>x.token===token)
if(seat<0)return fail('Seat expired.',403)
let p=r.p[seat];p.seen=now
if(op==='leave'){
if(r.g?.end){p.left=true;if(r.p.every(x=>x.left))rooms.delete(id)}
else if(!r.g){r.p.splice(seat,1);if(!r.p.length)rooms.delete(id)}
else {r.g.end='Table closed • player left';r.time=now}
r.rev++;return res.json({left:true})}
if(op==='choose'){
if(r.g||!Array.isArray(hero)||hero.length!==(r.size===1?4:1)||new Set(hero).size!==hero.length||hero.some(i=>!Number.isInteger(i)||!heroes[i]||r.p.some(x=>x!==p&&x.ids.includes(i))))return fail('Choose an available hero.')
p.ids=hero;r.rev++;r.time=now
if(r.size===1)r.g=start(r.p.flatMap(x=>x.ids),r.mode,r.size,r.mode==='Survival'?new Date().toISOString().slice(0,10):key(8),r.pick)
}
if(op==='unready'&&!r.g){p.ids=[];r.rev++}
if(op==='begin'){
if(r.g||seat!==0||r.rev!==rev||r.p.length!==r.size||!r.p.every(x=>x.ids.length&&recent(x)))return fail('Only the host can start once everyone is ready.',409)
r.g=start(r.p.flatMap(x=>x.ids),r.mode,r.size,r.mode==='Survival'?new Date().toISOString().slice(0,10):key(8),r.pick,r.difficulty)
r.rev++;r.time=now
}
if(r.g&&!r.intro)r.intro={until:now+sceneMs*lessons(r.mode).length,votes:[]}
let intro=r.intro
if(intro&&!intro.done){
if(op==='skip'&&!intro.votes.includes(seat)){intro.votes.push(seat);r.rev++}
if(r.g.end||intro.until<=now||intro.votes.length===r.size){intro.done=true;r.rev++}
}
if(op==='play'){
if(!intro?.done)return fail('Wait for the tutorial or a unanimous skip.',409)
if(!r.g||r.rev!==rev||r.size>1&&seat!==r.g.seat||!Number.isInteger(action?.ally)||!act(r.g,action))return fail('Turn changed. Refreshing the table.',409)
r.rev++;r.time=now
if(r.mode==='Survival'&&r.g.total){
let row=scores.find(x=>x.title===r.title)
if(!row){row={title:r.title,size:r.size,date:r.g.seed,heroes:r.g.party.map(x=>x.name)};scores.push(row)}
row.waves=r.g.cleared;row.kills=r.g.kills;scores.sort((a,b)=>b.waves-a.waves||b.kills-a.kills)
let seen={};for(let i=0;i<scores.length;){let k=scores[i].size;seen[k]=(seen[k]||0)+1;if(seen[k]>20)scores.splice(i,1);else i++}
}}
let g=r.g?{...r.g,party:r.g.party.map((h,i)=>({...h,deck:undefined,hand:r.size===1||i===seat?h.hand:[]}))}:null
res.json({tutorial:intro&&!intro.done?{left:intro.until-now,votes:intro.votes}:null,id:r.id,difficulty:r.difficulty,token,seat,size:r.size,mode:r.mode,pick:r.pick,rev:r.rev,title:r.title,open:r.open,p:r.p.map(x=>({nickname:x.nickname,ids:x.ids,here:recent(x)})),g})
})
}