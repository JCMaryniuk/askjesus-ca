import {companyRooms} from './company-server.js'
import {campaignFiles} from './sarko-cards/campaign.js'
import {startDraft,pickTrade,nextSeat,available} from './sarko-cards/specialties.js'
import {rand} from './sarko-cards/game.js'
import {setTraining,trainingXP} from './sarko-cards/camp.js'
import {existsSync,readFileSync} from 'node:fs'
import {ending,closingVoices} from './sarko-cards/finale.js'
import {storyFiles,voiceScript} from './sarko-cards/story.js'
import {publicQuiz} from './sarko-cards/bonus.js'
import {restoreBible} from './sarko-cards/game.js'
import {randomBytes,createHash} from 'node:crypto'
import {order,tick} from './sarko-cards/chess.js'
import {continueRun,start,act,heroes,bosses,wild,computerMove} from './sarko-cards/game.js'
export function cardRoutes(app,root,express){
companyRooms(app,express)
// Expose only the model and motion files used on the Card Arena battlefield.
const source=JSON.parse(readFileSync(root+'/assets-3d.json','utf8'))
const cast={heroes:{},enemies:source.enemies}
for(const [name] of heroes)cast.heroes[name]=source.heroes[name]
const publicRigs=new Set()
for(const entry of [...Object.values(cast.heroes),...Object.values(cast.enemies)]){
 for(const file of [entry?.file,entry?.motionFile]){
  if(file && /^assets\/(?:heroes|monsters|bosses|motions)\/[\w-]+\.(?:glb|json)$/.test(file))publicRigs.add(file)
 }
}
const battlePath='/sarko-cards/rigs/'
app.get(battlePath+'cast.json',(req,res)=>res.json(cast))
for(const file of publicRigs)app.get(battlePath+file,(req,res)=>res.sendFile(file,{root,maxAge:'1d'}))
app.get(battlePath+'engine.js',(req,res)=>res.sendFile('rpg3d.bundle.js',{root,maxAge:'1d'}))
for(const id of [0,1,2,3,4,7,9,10,11])app.get('/sarko-cards/realm-'+id+'.png',(req,res)=>res.sendFile('sarko-cards/realm-'+id+'.png',{root,headers:{'Cache-Control':'public, max-age=604800'}}))
for(const file of ['chess-stage.js','hero-skills.js','expedition.js','company-link.js','battle-rigs.js','battle-cast.js','battle-art.js','adventure.js','first-light.js','field-combat.js','journey.js','landscape.js','tactics.js','journey.css','company.js','company-rules.js','company.css','wild.js','wild-art.js'])app.get('/sarko-cards/'+file,(req,res)=>res.sendFile('sarko-cards/'+file,{root}))
const rooms=new Map(),scores=[],records={},limits=new Map()
const key=n=>randomBytes(n).toString('hex').toUpperCase()
const seatKey=t=>createHash('sha256').update(t).digest('hex')
const rank=n=>Number.isInteger(n)?Math.max(0,Math.min(6,n)):0
const moves=['Strike','Guard','Dodge','Skill','Reward','Tame','Pet','PetSkill','Release','Grow','Use','Give','Vote','Gather','Bible','Target','Equip','LearnSkill','Climb','Camp']
function rebuild(id,token,c){
if(!c||typeof id!=='string'||!/^[A-F0-9]{8}$/.test(id)||typeof token!=='string'||!/^[A-F0-9]{48}$/.test(token)||rooms.size>=200)return
let {players,history,seed,title:name,rev}=c
if(!Array.isArray(players)||players.length<1||players.length>8||!Array.isArray(history)||history.length>4096||!Number.isSafeInteger(rev)||rev<history.length||rev>100000||typeof seed!=='string'||!/^\d{4}-\d\d-\d\d$/.test(seed)||typeof name!=='string'||!/^([A-Za-z]+ ){2}[A-F0-9]{4}$/.test(name)||name.length>40)return
if(!players.every(p=>p&&[0,1,2,3].includes(p.active??0)&&typeof p.key==='string'&&/^[a-f0-9]{64}$/.test(p.key)&&typeof p.nickname==='string'&&/^[a-zA-Z0-9 _-]{0,14}$/.test(p.nickname)&&Array.isArray(p.ids)&&p.ids.length===1&&p.ids.every(n=>Number.isInteger(n)&&heroes[n]))||!players.some(p=>p.key===seatKey(token)))return
let ids=players.flatMap(p=>p.ids)
if(new Set(ids).size!==ids.length)return
let g=start(ids,'Survival',players.length,seed,0,'Medium',true,players.map(p=>p.active??0),!c.packs)
setTraining(g,players.map(p=>p.training))
g.gearRules=!!c.gearRules;g.biomes=!!c.biomes
g.quizKey=id
if(c.picks){
 if(!Array.isArray(c.picks)||c.picks.length>g.people)return
 startDraft(g,k=>rand(g,id+k))
 for(const choice of c.picks)if(!pickTrade(g,nextSeat(g),choice))return
 if(g.draft&&history.length)return
}
for(let row of history){
if(!Array.isArray(row)||![5,6].includes(row.length)||!row.slice(0,5).every(Number.isInteger))return
let [seat,ally,card,i,u,trace]=row
// Votes saved before tiered bosses were introduced always selected normal health.
if(g.ballot&&moves[i]==='Vote')g.ballot.legacy=!(u&4)
if(moves[i]==='Bible'&&card>=0&&!(u&16))restoreBible(g,seat,!!(u&8))
if(moves[i]==='Gather'&&card>=0&&card<6)g.replayPictures=true
if(!moves[i]||!act(g,{seat,ally,card,trace,cast:(u>>11)?(u>>11)-1:undefined,cooking:(u>>5)&7,taming:(u>>8)&7,action:g.reward&&i===0?'Reward':moves[i],united:!!(u&1),give:!!(u&2)}))return
delete g.replayPictures
}
return {id,mode:'Survival',difficulty:'Medium',size:players.length,pick:0,rev:rev+1,time:Date.now(),title:name,open:false,p:players.map(({key,nickname,ids,active,training})=>({key,nickname,ids,active,training:trainingXP(training),seen:0})),g,history,restored:true}
}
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
const ready=[...voiceScript().keys(),...closingVoices.keys()].filter(f=>existsSync(root+'/sarko-cards/voice/'+f))
app.get('/sarko-cards/recordings.json',(req,res)=>res.json(ready))
const returning=ending.flatMap(s=>s.lines.map(line=>line[2])).filter(f=>f.startsWith('opening-'))
for(const file of new Set([...storyFiles,...returning,...campaignFiles]))app.get('/sarko-cards/voice/'+file,(req,res)=>res.sendFile('assets/dialogue/'+file,{root,headers:{'Cache-Control':'public, max-age=86400'}}))
app.use('/sarko-cards/voice',express.static(root+'/sarko-cards/voice',{index:false,maxAge:'1d'}))
const cues=['blade','heal','stars','fire','roar','ward','quake','bow']
for(const file of ['campaign.js','watch.js','finale.js',...new Set(ending.map(s=>'ending-'+s.frame+'.webp')),'specialties.js','camp.js','canon.js','wildArt.webp','craftArt.webp','feastArt.webp','closeArt.webp','unmarked.webp','morning.webp','armour.webp','sarko-origin.webp','chapter1.webp','chapter2.webp','chapter3.webp',...Array.from({length:7},(_,i)=>'hero'+(i+1)+'.webp'),'effects.js','fruit.js','life.js','life-view.js','story.js','trailers.js','lesson.js','training.webp','guide-score.mp3','stride-lift.webp',...cues.map(n=>'fx-'+n+'.mp3'),...heroes.map((_,i)=>'stride-'+i+'.webp')]){
 app.get('/sarko-cards/'+file,(req,res)=>res.sendFile('sarko-cards/'+file,{root,headers:{'Cache-Control':file.endsWith('.js')?'no-cache':'public, max-age=86400'}}))
}
const artwork=['arms','Guild','Hall','Rescue','Earth','Snow','Water','Light','Shadow','Fire','Thunder','party','party1','party3','guardians','wilds','garden','light-guardians','light-wilds','light-garden','faces','painted-heroes','court','treasures','homecoming']
for(const name of artwork){
 const file='firstlight-'+name+'.webp'
 app.get('/sarko-cards/'+file,(req,res)=>res.sendFile('sarko-cards/'+file,{root,headers:{'Cache-Control':'public, max-age=86400'}}))
}
for(let file of [...Array.from({length:5},(_,i)=>'pack-'+i+'.webp'),'vista.png','hall.png','powers.png','game.js','bonus.js','chess.js','formation.js','roster.js','arena.js','party1.webp','party3.webp','guardians1.webp','guardians3.webp','wilds1.webp','wilds3.webp','garden1.webp','garden3.webp','app.js','Main-Theme.mp3','Journey-Toward-the-Light.mp3','City-of-Light.mp3','style.css','night.png','light.png','dawn.png','bosses.png',...["Skill-0-4.png","Skill-0-2.png","Skill-3-3.png","Skill-7-5.png","Skill-1-2.png","Skill-6-3.png","Skill-5-5.png","Skill-6-2.png","Skill-8-0.png","Skill-2-1.png","Skill-1-1.png","Skill-7-1.png","Skill-8-4.png","Skill-4-1.png","Skill-5-1.png","Skill-6-1.png","Skill-5-4.png","Skill-5-6.png","Skill-8-2.png","Skill-3-7.png","Skill-0-5.png","Skill-0-6.png","Skill-0-7.png","Skill-8-5.png","Skill-8-1.png","Skill-0-1.png","Skill-3-2.png","Skill-1-4.png","Skill-1-5.png","Skill-1-6.png","Skill-1-7.png","Skill-8-6.png","Skill-7-4.png","Skill-4-6.png","Skill-7-6.png","Skill-5-7.png","Skill-7-7.png","Skill-4-4.png","Skill-6-7.png","Skill-4-5.png","Skill-7-2.png","Skill-2-2.png","Skill-4-2.png","Skill-2-3.png","Skill-3-1.png","Skill-7-3.png","Skill-4-3.png","Skill-4-7.png","Skill-2-6.png","Skill-2-5.png","Skill-5-3.png","Skill-3-6.png","Skill-1-3.png","Skill-8-3.png","Skill-5-2.png","Skill-6-5.png","Skill-3-5.png","Skill-2-7.png","Skill-6-6.png","Skill-2-4.png","Skill-6-4.png","Skill-0-3.png","World-Earth.jpg","World-Snow.jpg","World-Water.jpg","World-Shadow.jpg","World-Light.jpg","World-Fire.jpg","World-Thunder.jpg"],...'party guardians wilds garden'.split(' ').map(x=>x+'.webp'),...wild.map(x=>x[1]+'.webp')])app.get('/sarko-cards/'+file,(req,res)=>res.sendFile('sarko-cards/'+file,{root,headers:{'Cache-Control':/\.(png|jpg|webp)$/.test(file)?'public, max-age=86400':'no-cache'}}))
app.post('/sarko-cards/api',express.json({limit:'96kb'}),(req,res)=>{
res.set('Cache-Control','no-store')
const fail=(e,status=400)=>res.status(status).json({error:e})
if(!req.is('application/json')||!req.body||typeof req.body!=='object')return fail('Invalid request')
let {difficulty="Medium",op,token,id,size,mode,hero,rev,action,pick}=req.body
const now=Date.now(),ip=req.ip
if(!limits.has(ip)||limits.get(ip).until<now)limits.set(ip,{until:now+60000,n:0})
if(++limits.get(ip).n>900)return fail('Too many requests. Try again shortly.',429)
if(op==='list')return res.json({tables:[...rooms.values()].filter(r=>r.open&&!r.g&&r.p.some(recent)&&r.p.length<r.size).map(r=>({id:r.id,size:r.size,count:r.p.length,p:r.p.map(x=>({nickname:x.nickname,hero:x.ids[0]??x.preview})),mode:r.mode,title:r.title,pick:r.pick,difficulty:r.difficulty})),scores,records})
if((op==='create'||op==='join')&&(typeof req.body.nickname!=='string'||!/[A-Za-z0-9]/.test(req.body.nickname.slice(0,14))))return fail('Enter a player name.')
let r=rooms.get(id)
const localCount=op==='create'?req.body.localCount??1:1
if(op==='create'){
if(!Number.isInteger(localCount)||localCount<1||localCount>Math.max(1,size-1))return fail('Reserve a seat for an online player.')
if(![1,2,3,4,5,6,7,8].includes(size)||!['Duel','Survival','Challenge','Campaign','Auto Chess'].includes(mode)||mode==='Duel'&&size!==2||!Number.isInteger(pick)||!bosses[pick])return fail('Choose a valid table.')
if(mode==='Campaign'&&!['Easy','Medium','Hard'].includes(difficulty))return fail('Choose a difficulty.')
if(rooms.size>=200)return fail('Tables full. Try later.')
id=code();while(rooms.has(id))id=code()
r={id,size,mode,difficulty:mode==="Campaign"?difficulty:"Medium",pick,rev:0,p:[],time:now,title:title(),open:size>1&&req.body.open===true}
rooms.set(id,r)
}
if(!r&&op==='recover'){
r=rebuild(id,token,req.body.checkpoint)
if(!r)return fail('Unable to restore this checkpoint.',400)
rooms.set(id,r)
}
if(!r)return fail('Room no longer available.',404)
if(op==='create'||op==='join'){
if(r.g||r.p.length>=r.size)return fail('Table full or already playing.')
token=key(24);r.p.push({nickname:typeof req.body.nickname==='string'?req.body.nickname.replace(/[^a-zA-Z0-9 _-]/g,'').trim().slice(0,14):'',token,seen:now,ids:[]})
for(let i=1;i<localCount;i++)r.p.push({nickname:'Player '+(i+1),token,seen:now,ids:[]})
r.rev++
}
const locals=typeof token==='string'?r.p.flatMap((x,i)=>(x.key?x.key===seatKey(token):x.token===token)?[i]:[]):[]
if(!locals.length)return fail('Seat expired.',403)
function focus(){
 const g=r.g
 if(!g)return locals.find(i=>!r.p[i].ids.length)??locals[0]
 const turn=g.draft?nextSeat(g):g.questionsBySeat?locals.find(i=>g.questionsBySeat[i]):g.chess?locals.find(i=>!g.party[i].ready):g.seat
 return locals.includes(turn)?turn:locals[0]
}
let seat=focus()
if(op==='unready'&&!r.g&&locals.includes(req.body.localSeat))seat=req.body.localSeat
if(['choose','preview','specialty','chess','unready','play'].includes(op)&&req.body.localSeat!=null&&req.body.localSeat!==seat)return fail('Player changed. Refreshing.',409)
for(const i of locals)r.p[i].seen=now
let p=r.p[seat];if(r.g&&!r.g.end)r.time=now
// Observers get a read-only summary. A timing sample never counts as a game action.
if(op==='activity'){
 const t=r.g?.chess?r.g.party[seat]?.trip:r.g?.seat===seat?r.g.trip:null
 const a=req.body.sample
 if(!t||t.result||r.g.end||!a||req.body.localSeat!==seat||a.key!==t.key||a.step!==t.step||a.skill!==t.skill||!Number.isInteger(t.skill))return res.json({ok:false})
 const pct=n=>Number.isFinite(n)?Math.max(0,Math.min(100,Math.round(n))):0
 const phase=['active','cast','waiting','bite','reel','won','lost'].includes(a.phase)?a.phase:'active'
 p.sample={key:t.key,step:t.step,skill:t.skill,phase,stage:Math.min(5,pct(a.stage)),progress:pct(a.progress),meter:pct(a.meter),misses:Math.min(3,pct(a.misses)),reel:!!a.reel,time:now}
 return res.json({ok:true})
}
if(op==='watch'){
 const watching=[]
 if(r.g&&!r.g.end)for(const [i,h] of r.g.party.entries()){
  if(i===seat||h.cpu)continue
  const t=r.g.chess?h.trip:r.g.seat===i?r.g.trip:null
  const q=r.g.chess?h.quiz||h.quizResult:r.g.questionsBySeat?.[i]||r.g.quizResults?.[i]
  const a=r.p[i]?.sample
  if(t){
   const sample=a&&a.key===t.key&&a.step===t.step&&a.skill===t.skill&&!t.result&&now-a.time<6000?a:null
   watching.push({seat:i,trip:{skill:t.skill,difficulty:t.difficulty,step:t.step,result:t.result,score:t.score,...(t.skill===5?{tiles:t.tiles,moves:t.moves,last:t.last,win:t.win}:{})},sample})
  }else if(q)watching.push({seat:i,quiz:publicQuiz(q)})
 }
 return res.json({watching,rev:r.rev,seat})
}
if(op==='leave'){
if(r.g?.end){for(const i of locals)r.p[i].left=true;if(r.p.every(x=>x.left))rooms.delete(id)}
else if(!r.g){r.p=r.p.filter((_,i)=>!locals.includes(i));if(!r.p.length)rooms.delete(id)}
else {r.g.end='Table closed • player left';r.time=now}
r.rev++;return res.json({left:true})}
if(op==='resize'){
if(r.g||seat!==0||r.mode==='Duel'||!Number.isInteger(size)||size<Math.max(2,r.p.length)||size>8)return fail('Keep enough seats for everyone at the table.')
r.size=size;r.rev++
}
if(op==='preview'&&!r.g&&!p.ids.length&&Number.isInteger(hero)&&heroes[hero]){p.preview=hero;r.rev++}
if(op==='continue'){
if(r.g?.end!=='First Light restored'||r.mode!=='Campaign'||!['yes','no'].includes(req.body.choice))return fail('Vote after campaign victory.',409)
for(const i of locals)r.p[i].choice=req.body.choice;r.rev++
if(r.p.every(x=>x.choice==='yes'&&!x.left)&&continueRun(r.g)){
r.mode='Survival';r.time=now;r.history=[]
}
}
if(op==='choose'){
if(r.g||!Array.isArray(hero)||hero.length!==1||new Set(hero).size!==hero.length||hero.some(i=>!Number.isInteger(i)||!heroes[i]||r.p.some(x=>x!==p&&x.ids.includes(i))))return fail('Choose an available hero.')
let active=req.body.active??0;if(![0,1,2,3].includes(active))return fail('Choose one active skill.')
p.draft=req.body.specialties===true;p.training=trainingXP(req.body.training);p.active=active;p.ids=hero;r.rev++;r.time=now
if(r.size===1)r.g=start(r.p.flatMap(x=>x.ids),r.mode,r.size,r.mode==='Survival'?new Date().toISOString().slice(0,10):key(8),r.pick,r.difficulty,true,r.p.map(x=>x.active??0))
}
if(op==='unready'&&!r.g){p.ids=[];r.rev++}
if(op==='begin'){
// A public host can start with the ready players. Never drop a seated guest.
const enough=r.open?r.p.length>=2:r.p.length===r.size
if(r.g||seat!==0||r.rev!==rev||!enough||!r.p.every(x=>x.ids.length&&recent(x)))return fail('Only the host can start once everyone is ready.',409)
r.size=r.p.length
r.g=start(r.p.flatMap(x=>x.ids),r.mode,r.size,r.mode==='Survival'?new Date().toISOString().slice(0,10):key(8),r.pick,r.difficulty,true,r.p.map(x=>x.active??0))
r.rev++;r.time=now
}
if(r.g&&!r.g.party[0].training){
 setTraining(r.g,r.p.map(x=>x.training))
 if(r.p.every(x=>x.draft))startDraft(r.g,k=>rand(r.g,id+k))
}
if(r.g)r.g.quizKey=id
if(r.g&&!r.g.end&&r.mode!=='Duel'){
for(let i=0;i<r.p.length;i++){
let h=r.g.party[i],away=now-r.p[i].seen>30000
if(away!==h.cpu){h.cpu=away;r.rev++;r.nextCPU=now+1000}
}
}
if(op==='specialty'){
 if(!r.g?.draft||r.g.end||rev!==r.rev||!pickTrade(r.g,seat,req.body.trade))return fail('That choice is no longer available.',409)
 r.rev++
}
if(r.g?.draft&&!r.g.end){
 if(op==='play'||op==='chess')return fail('Finish choosing life skills first.',409)
 // A disconnected player has a grace period before the team can continue.
 while(r.g.draft&&now-r.p[nextSeat(r.g)].seen>90000){
  pickTrade(r.g,nextSeat(r.g),available(r.g)[0]);r.rev++
 }
}
if(r.g?.chess&&!r.g.end&&!r.g.draft){
 const devices=r.p.filter((_,i)=>!r.g.party[i].cpu).map(x=>x.token)
 const timed=new Set(devices).size>1
 r.g.deploySeconds=60*Math.max(1,...devices.map(t=>devices.filter(x=>x===t).length))
 if(!timed)delete r.g.deadline
 else if(!r.g.deadline)r.g.deadline=now+1000*r.g.deploySeconds
 if(r.g.timed!==timed){r.g.timed=timed;r.rev++}
}
if(op==='chess'){
if(!r.g?.chess||!order(r.g,seat,action))return fail('That move is unavailable. Check your gold and formation.',409)
r.rev++
}
if(r.g?.chess&&!r.g.draft&&tick(r.g))r.rev++
if(r.g?.chess&&op==='play')return fail('Use formation controls.')
let cpu=!r.g?.draft&&!r.g?.chess&&op==='poll'&&r.g&&!r.g.end&&r.g.party[r.g.seat].cpu&&now>=(r.nextCPU||0)
if(cpu){action=computerMove(r.g);rev=r.rev}
if(op==='play'||cpu){
if(!r.g)return fail('Start the battle first.',409)
let q=r.g?.questionsBySeat?.[seat]
let parallel=q&&action?.action==='Bible'&&action.number===q.number&&action.answered===(q.chosen!=null)
if(!r.g||!cpu&&(q?!parallel:r.rev!==rev)||!cpu&&(!parallel&&seat!==r.g.seat||action?.seat!==seat)||!Number.isInteger(action?.ally)||!act(r.g,action))return fail('Turn changed. Refreshing the table.',409)
r.rev++;r.time=now;r.nextCPU=now+2100
if(r.mode==='Survival'){
r.history??=[]
r.history.push([action.seat,action.ally,action.card,Math.max(0,moves.indexOf(action.action)),(action.united?1:0)+(action.give===true?2:0)+(action.action==='Vote'?4:0)+(action.action==='Bible'?24:0)+(rank(action.cooking)<<5)+(rank(action.taming)<<8)+(action.action==='Skill'&&action.cast!=null?(action.cast+1)<<11:0),...(action.action==='Gather'&&action.card===7?[action.trace]:[])])
}
if(!r.restored&&!r.g.unranked&&!r.g.expedition&&r.mode==='Survival'&&r.g.total){
let row=scores.find(x=>x.title===r.title)
if(!row){row={title:r.title,size:r.size,date:r.g.seed,heroes:r.g.party.map(x=>x.name)};scores.push(row)}
let board=records[r.size]??={}
for(let stat of ['damage','help','plans'])for(let h of r.g.party)if(h[stat]>(board[stat]?.value||0))board[stat]={value:h[stat],hero:h.name,team:r.title}
row.waves=r.g.cleared;row.kills=r.g.kills;scores.sort((a,b)=>b.waves-a.waves||b.kills-a.kills)
let seen={};for(let i=0;i<scores.length;){let k=scores[i].size;seen[k]=(seen[k]||0)+1;if(seen[k]>20)scores.splice(i,1);else i++}
}}
seat=focus()
let g=r.g?{...r.g,party:r.g.party.map((h,i)=>({...h,deck:undefined,hand:i===seat?h.hand:[]}))}:null
if(g?.questionsBySeat){
let q=g.questionsBySeat[seat]
g.waitingFor=g.questionsBySeat.map((v,i)=>v?i:-1).filter(i=>i>=0)
g.quiz=q?publicQuiz(q):{waiting:true}
if(q?.chosen==null)delete g.quiz.correct
if(q)g.seat=seat
delete g.questionsBySeat
}
if(g?.chess){if(g.deadline)g.remaining=g.deadline-now;g.party[seat].quiz=publicQuiz(g.party[seat].quiz)}
if(g?.chess)for(let [i,h] of g.party.entries())if(i!==seat){delete h.replay;delete h.shop;delete h.trip;delete h.quiz}
let checkpoint=r.mode==='Survival'&&r.g&&!r.g.expedition&&!r.g.end&&(r.history?.length||0)<=4096?{picks:r.g.picks,biomes:!!r.g.biomes,gearRules:!!r.g.gearRules,packs:!r.g.legacy,players:r.p.map(x=>({training:x.training,ids:x.ids,active:x.active,nickname:x.nickname,key:x.key||seatKey(x.token)})),history:r.history||[],title:r.title,seed:r.g.seed,rev:r.rev}:null
res.json({locals,checkpoint,restored:r.restored,id:r.id,difficulty:r.difficulty,token,seat,size:r.size,mode:r.mode,pick:r.pick,rev:r.rev,title:r.title,open:r.open,p:r.p.map(x=>({nickname:x.nickname,choice:x.left?'no':x.choice,preview:x.preview,active:x.active,ids:x.ids,here:recent(x)})),g})
})
}
