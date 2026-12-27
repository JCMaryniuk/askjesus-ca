import {randomBytes} from 'node:crypto'
import {newBook,unique} from './sarko-cards/company-rules.js'
import {expedition,advance,command,snapshot,present} from './sarko-cards/expedition.js'
const random=n=>randomBytes(n).toString('hex').toUpperCase()
export function companyRooms(app,express){
 const rooms=new Map(),limits=new Map()
 const sweep=()=>{for(const [id,r] of rooms)if(Date.now()-r.last>3600000)rooms.delete(id)
  for(const [ip,v] of limits)if(v.end<Date.now())limits.delete(ip)}
 setInterval(sweep,60000).unref()
 app.post('/sarko-cards/company-api',express.json({limit:'4kb'}),(req,res)=>{
  res.set('Cache-Control','no-store')
  const q=req.body,now=Date.now()
  const fail=(error,status=400)=>res.status(status).json({error})
  if(!req.is('application/json')||!q||typeof q.op!=='string')return fail('Invalid request')
  const v=limits.get(req.ip)
  if(!v||now>=v.end)limits.set(req.ip,{n:1,end:now+60000})
  else if(++v.n>3200)return fail('Too many requests',429)
  const create=q.op==='create',join=create||q.op==='join'
  let id=q.id,r=rooms.get(id)
  if(create){
   if(!unique(q.ids)||!['Easy','Medium','Hard'].includes(q.difficulty))return fail('Choose four heroes and a difficulty.')
   if(rooms.size>=150)return fail('All camps are full.')
   do{id=random(4)}while(rooms.has(id))
   r=expedition(newBook(q.ids,q.difficulty))
   rooms.set(id,r)
  }
  if(!r)return fail('Company not found or expired. Host a new journey.',404)
  let p=r.people.find(p=>p.key===q.token)
  if(join&&!p){
   if(r.people.length===4)r.people=r.people.filter(x=>now-x.seen<90000)
   const free=[0,1,2,3].find(i=>!r.people.some(p=>p.i===i))
   if(free==null)return fail('Four heroes are already assigned.')
   p={key:random(24),i:free,seen:now,levels:[]}
   r.people.push(p)
  }
  if(!p)return fail('Rejoin using the party code.',403)
  advance(r,now)
  r.last=p.seen=now
  if(Array.isArray(q.levels))p.levels=Array.from({length:7},(_,i)=>Number.isInteger(q.levels[i])?Math.min(6,Math.max(0,q.levels[i])):0)
  if(q.op==='swap'&&r.mode==='lobby'&&[0,1,2,3].includes(q.n)&&!r.people.some(x=>x.i===q.n))p.i=q.n
  if(q.op==='leave'){
   r.people=r.people.filter(x=>x!==p)
   if(r.actors[p.i]){r.actors[p.i].path=[];r.actors[p.i].steer=null}
   return res.json({left:true})
  }
  command(r,p.i,q)
  res.json({...snapshot(r,p.i),id,token:p.key,host:present(r)[0]===p.i})
 })
}
