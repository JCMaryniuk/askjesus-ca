import {expedition,advance,command,snapshot} from './expedition.js'
const storage='sarko:shared-seat:1'
export const sharedBook='sarko:shared-book:1'
export function readSaved(key=storage){
 try{return JSON.parse((key===storage&&sessionStorage.getItem(key))||localStorage.getItem(key))}catch{return null}
}
export function connect(options,api,receive,fail){
 let room,credentials={},timer,busy=false,closed=false,latest=null,backlog=[],lastSave='',warned=false
 const local=options.op==='local'
 const current=readSaved()
 function clearSeat(){
  for(const box of [sessionStorage,localStorage])try{if(JSON.parse(box.getItem(storage))?.token===credentials.token)box.removeItem(storage)}catch{}
 }
 if(local){
  room=expedition(options.s,true)
  room.people.forEach(p=>p.levels=api.levels(p.i+1))
  room.now=performance.now()
  command(room,0,{op:'start',seq:room.seq})
 }else if(options.op==='poll'&&current?.id===options.id)credentials=current
 function notify(data){
  latest=data
  if(local)data=structuredClone(data)
  if(data.s&&data.mode!=='lobby'){
   const mark=data.seq+'-'+data.area+'-'+Math.floor(Date.now()/2500)
   if(mark!==lastSave){
    lastSave=mark
    const s={...data.s}
    if(data.mode==='walk')s.trail={...s.trail,spots:data.actors.map(({x,z})=>({x,z})),pos:{x:data.actors[0].x,z:data.actors[0].z}}
    try{localStorage.setItem(sharedBook,JSON.stringify(s))}catch{}
   }
  }
  receive(data)
 }
 async function poll(){
  if(closed||busy)return
  clearTimeout(timer);busy=true
  const q=backlog.shift()||{op:'poll'}
  try{
   const resp=await fetch('company-api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...credentials,...q,levels:api.levels()}),signal:AbortSignal.timeout(6500)})
   if(closed)return
   const data=await resp.json()
   if(!resp.ok){
    if([403,404].includes(resp.status))clearSeat()
    if(resp.status===429&&latest)throw Error(data.error)
    closed=true;fail(data.error);return
   }
   if(!credentials.token||credentials.id!==data.id){
    credentials={id:data.id,token:data.token}
    try{sessionStorage.setItem(storage,JSON.stringify(credentials));localStorage.setItem(storage,JSON.stringify(credentials))}catch{}
   }
   if(warned){warned=false;api.toast('Reconnected')}
   notify(data)
  }catch(e){
   if(closed)return
   if(!latest){closed=true;fail('Could not reach the company. Please try again.');return}
   if(!warned){warned=true;api.toast('Connection interrupted. Reconnecting…')}
   if(!['poll','steer','go'].includes(q.op))backlog.unshift(q)
  }finally{
   busy=false
   if(!closed)timer=setTimeout(poll,warned?1500:backlog.length?0:latest?.mode==='walk'?130:latest?.mode==='lobby'?850:420)
  }
 }
 if(!local){backlog.push(options);poll()}
 else timer=setInterval(()=>{if(!closed&&!document.hidden){advance(room,performance.now());notify(snapshot(room,0))}},65)
 return {local,
  send(op,data={},seat=0){
   if(closed||!latest)return
   const q={op,...data,seq:latest.seq}
   if(local){command(room,seat,q);return}
   if(['steer','go','stop'].includes(op))backlog=backlog.filter(v=>!['steer','go','stop'].includes(v.op))
   else if(backlog.some(v=>v.op===op&&v.seq===q.seq))return
   backlog.push(q);poll()
  },
  close(leave=false){
   closed=true;clearTimeout(timer);clearInterval(timer)
   if(leave&&credentials.token){
    fetch('company-api',{method:'POST',headers:{'Content-Type':'application/json'},keepalive:true,body:JSON.stringify({...credentials,op:'leave'})}).catch(()=>{})
    clearSeat()
   }
  }
 }
}
