// Animation is cosmetic. The game engine owns targets, damage and timing.
const still=globalThis.matchMedia?.('(prefers-reduced-motion:reduce)')??{matches:false}
const clips=['blade','ward','heal','quake','bow','stars','fire','roar']
const bank=new Map()
let ctx,mix,enabled=false,quiet=false,last=-Infinity
export function soundEnabled(on){
 enabled=on
 if(!on){if(ctx)ctx.suspend().catch(()=>{});return}
 const AudioAPI=window.AudioContext||window.webkitAudioContext
 if(!AudioAPI)return
 if(!ctx){
  ctx=new AudioAPI()
  mix=ctx.createGain();mix.connect(ctx.destination)
  for(const key of clips)fetch('fx-'+key+'.mp3').then(r=>r.arrayBuffer()).then(b=>ctx.decodeAudioData(b)).then(b=>bank.set(key,b)).catch(()=>{})
 }
 duck(quiet)
 ctx.resume().catch(()=>{})
}
export function duck(value){
 quiet=value
 if(mix)mix.gain.setTargetAtTime(value?.12:.55,ctx.currentTime,.035)
}
function play(key){
 if(!enabled||!bank.has(key)||performance.now()-last<135)return
 last=performance.now()
 const src=ctx.createBufferSource()
 src.buffer=bank.get(key);src.connect(mix);src.start()
}
const themes=[
 [/starfall|arrow rain/i,'rain','#f7d2ff','stars'],
 [/heal|medicine|aid|remedy|spring|sanctuary|honey|bloom|embrace|rally/i,'heal','#6affbf','heal'],
 [/twin|bite|fang|claw|ambush|hunt|hidden|slash/i,'twin','#ffb383','blade'],
 [/guiding|beacon|mark|light bolt|song|silver/i,'rays','#fff09c','stars'],
 [/earth|quake|mountain|smash|tempered|resolute|stone charge/i,'crack','#ffb353','quake'],
 [/arrow|spear|precision|dive/i,'arrow','#ffe39a','bow'],
 [/fire|inferno|flame|burn|ember/i,'fire','#ff8543','fire'],
 [/roar|howl|call|echo|eclipse/i,'wave','#f9aeff','roar'],
 [/shelter|watch|firm|refuge|formation|guard|wall|veil|armor|heart|shield|ward/i,'shield','#94e8ff','ward'],
 [/thunder|storm|spark|bolt/i,'spark','#b3abff','stars'],
 [/water|rush|river|ice|frost/i,'wave','#73deff','heal']
]
const findTheme=name=>themes.find(([r])=>r.test(name))||[null,'slash','#ffe0a2','blade']
const point=(host,element)=>{
 const a=host.getBoundingClientRect(),b=element.getBoundingClientRect()
 return [b.left-a.left+b.width/2,b.top-a.top+b.height*.42]
}
const tau=2*Math.PI
function effect(host,x,y,X,Y,kind,color,size,flight){
 if(still.matches||!host.isConnected||host.querySelectorAll('.spell').length>=5)return
 const el=document.createElement('canvas'),d=Math.min(devicePixelRatio||1,2)
 el.className='spell';el.setAttribute('aria-hidden','true')
 const w=host.clientWidth,h=host.clientHeight
 el.width=w*d;el.height=h*d
 host.append(el)
 const c=el.getContext('2d')
 if(!c){el.remove();return}
 c.scale(d,d)
 const start=performance.now(),r=Math.max(25,Math.min(size*.7,105))
 const line=(pts,width=2,ink=color)=>{
  c.strokeStyle=ink;c.lineWidth=width;c.beginPath()
  for(const [u,v] of pts)c.lineTo(u,v)
  c.stroke()
 }
 function star(a,b,z){
  c.beginPath()
  for(let j=0;j<8;j++){
   let rad=j%2?z*.24:z
   c.lineTo(a+rad*Math.cos(j*tau/8),b+rad*Math.sin(j*tau/8))
  }
  c.closePath();c.fill()
 }
 function draw(now){
  if(!el.isConnected||now-start>=850){el.remove();return}
  const t=(now-start)/850,p=Math.min(1,(now-start)/flight),q=Math.max(0,(now-start-flight)/(850-flight))
  c.clearRect(0,0,w,h);c.save()
  c.lineCap='round';c.lineJoin='round';c.shadowBlur=9;c.shadowColor=color;c.fillStyle='white'
  c.globalAlpha=Math.min(1,t*14,(1-t)*3)
  if(p<1&&kind!=='rain'&&kind!=='rays'){
   const a=x+p*(X-x),b=y+p*(Y-y),z=Math.max(0,p-.38)
   line([[x+z*(X-x),y+z*(Y-y)],[a,b]],5)
   line([[x+z*(X-x),y+z*(Y-y)],[a,b]],1.8,'white')
   if(kind==='arrow'){c.save();c.translate(a,b);c.rotate(Math.atan2(Y-y,X-x));line([[-14,-6],[0,0],[-14,6]],3,'white');c.restore()}
   else star(a,b,r*(kind==='fire'?.33:.15))
  }
  c.translate(X,Y)
  if(kind==='rain'||kind==='rays'){
   for(let k=-2;k<=2;k++){
    const a=k*r*.28,b=Math.min(0,((now-start)/flight-1-.12*Math.abs(k))*h)
    const ray=kind==='rays'
    line([[a+(ray?0:r*.6),ray?-h:b-r],[a,b]],ray?6:3)
    star(a,b,r*(.12+.08*Math.cos(14*t+k)))
   }
  }
  if(q>0){
   if(kind==='pierce'){
    c.save();c.rotate(Math.atan2(Y-y,X-x))
    for(const j of [-1,0,1])line([[-r,j*r*.19],[r*.65,0]],j?2:5,j?color:'white')
    c.restore()
   }
   if(kind==='crack'){
    c.beginPath();c.strokeStyle=color;c.lineWidth=5*(1-q)
    c.ellipse(0,r*.5,r*1.4*Math.sqrt(q),r*.35*Math.sqrt(q),0,0,tau);c.stroke()
   }
   if(kind==='shield'){
    c.scale(.65+.35*Math.min(1,q*4),1)
    const shield=[[0,-.86],[.64,-.57],[.54,.25],[0,.85],[-.54,.25],[-.64,-.57],[0,-.86]].map(([a,b])=>[r*a,r*b])
    line(shield,4);c.fillStyle=color+'44';c.fill()
    line([[0,-r*.52],[0,r*.45]],3,'white');line([[-r*.32,-r*.15],[r*.32,-r*.15]],3,'white')
   }
   if(kind==='slash'||kind==='twin'||kind==='arrow'){
    for(let i=0;i<(kind==='twin'?2:1);i++){
     c.save();c.rotate(i?-1:1);c.beginPath()
     c.moveTo(-r,0);c.quadraticCurveTo(0,-r*.63,r,0);c.quadraticCurveTo(0,-r*.39,-r,0);c.fill();c.restore()
    }
   }
   if(kind==='heal'||kind==='wave'||kind==='fire'){
    for(let i=0;i<3;i++){
     c.beginPath();c.strokeStyle=color;c.lineWidth=3
     c.ellipse(0,kind==='heal'?r*(.6-q-i*.21):0,r*(q+.2*i),r*(q+.2*i)*(kind==='heal'?.25:1),0,0,tau);c.stroke()
    }
   }
   if(kind==='crack'||kind==='spark'){
    for(let i=0;i<7;i++){
     c.save()
     if(kind==='crack'){c.translate(0,r*.54);c.scale(1,.55);c.rotate(i*tau/7)}
     else c.rotate((i-3)*.15)
     let l=r*Math.min(1,q*4)
     line([[0,0],[-.12*l,-.47*l],[.09*l,-.42*l],[0,-l*1.4]],3)
     c.restore()
    }
   }
   for(let i=0;i<14;i++){
    const a=i*2.4,L=r*Math.sqrt(q)*(.48+(i%5)*.17)
    const u=Math.cos(a)*L,v=kind==='heal'?r*(.5-q*1.55)+Math.sin(a)*r*.38:Math.sin(a)*L
    c.fillStyle=i%2?'white':color
    if(kind==='heal'){line([[u-4,v],[u+4,v]],2);line([[u,v-4],[u,v+4]],2)}
    else star(u,v,(1-q)*r*.12)
   }
  }
  c.restore();requestAnimationFrame(draw)
 }
 requestAnimationFrame(draw)
}
// All coordinates are in an 800 x 400 reference sheet. Bounds include the
// weapon tips that extend beyond a nominal 200-unit tile. Never stretch a
// pose to fit its bounds, even when mirrored on a narrow board.
const attackEdges=[
 [0,200,390,620,800],[0,200,390,617,800],
 [0,193,388,612,800],[0,200,390,600,800],
 [0,193,378,608,800],[0,189,371,607,800],
 [0,200,400,600,800],[0,200,390,606,800]
]
export function poseBox(id,frame){
 if(id===3&&frame===5)return {lift:true}
 const col=frame%4,attack=frame>=4
 const edges=attack?attackEdges[id]:[0,200,400,600,800]
 const left=id===0&&frame===7?610:edges[col],right=edges[col+1]
 const split=id===4&&col===1?193:200
 const top=attack?split:0,bottom=attack?400:split
 // The spear thrust extends behind Amaya. Recenter the whole pose.
 const origin=col*200-(id===5&&frame===6?10:0)
 return {left,top,w:right-left,h:bottom-top,x:left-origin+25,y:top-(attack?200:0)+(id===4&&frame===5?7:0)}
}
const sheets=new Map()
export function prepareMotion(id){
 if(id==null||still.matches)return
 for(const key of id===3?[3,'lift']:[id]){
  if(sheets.has(key))continue
  const img=new Image();img.src='stride-'+key+'.webp';sheets.set(key,img)
 }
}
const sequences={
 walk:[0,1,2,3,0,1],both:[0,1,2,3,4,5,5,6,6,7,3,2,1,0],
 attack:[4,5,5,6,6,7],advance:[0,2,4,5,6,6,7,3]
}
export function cycle(actor,id,mode,dir=1,duration=mode==='both'?900:460){
 if(still.matches||!actor||id==null)return
 prepareMotion(id)
 const img=sheets.get(id)
 if(!img.naturalWidth)return
 const pose=document.createElement('canvas')
 pose.width=500;pose.height=400;pose.className='pose';pose.setAttribute('aria-hidden','true')
 const ctx=pose.getContext('2d')
 if(!ctx)return
 ctx.scale(2,2)
 if(dir<0){ctx.translate(250,0);ctx.scale(-1,1)}
 actor.querySelector('.pose')?.remove()
 actor.append(pose);actor.classList.add('inMotion')
 const frames=sequences[mode],start=performance.now()
 let prev=-1
 function step(now){
  if(!pose.isConnected)return
  const frame=frames[Math.max(0,Math.floor((now-start)/duration*frames.length))]
  if(frame==null){pose.remove();actor.classList.remove('inMotion');return}
  if(frame!==prev){
   prev=frame
   ctx.clearRect(0,0,250,200)
   let box=poseBox(id,frame)
   if(box.lift){
    const lift=sheets.get('lift')
    if(lift?.naturalWidth)ctx.drawImage(lift,25,0,200,200)
    else box=poseBox(id,4) // Never show the discarded bent handle.
   }
   if(!box.lift){
    const {left,top,w,h,x,y}=box,s=img.naturalWidth/800
    ctx.drawImage(img,left*s,top*s,w*s,h*s,x,y,w,h)
    // Sarko's sword passes over the next pose's cape in the same column.
    if(id===0&&frame===6)ctx.clearRect(235,90,15,110)
    if(id===0&&frame===7)ctx.clearRect(0,0,45,90)
   }
  }
  requestAnimationFrame(step)
 }
 step(start)
}
const strikes=[
 ['slash','#fff2a1','blade'],['twin','#93ffd3','blade'],['crack','#ffbe68','quake'],
 ['crack','#ffc65a','quake'],['slash','#b0edff','blade'],['pierce','#ffd079','blade'],
 ['arrow','#92fff1','bow'],['arrow','#ffb5dd','bow']
]
export function perform(host,from,to,name,opts={}){
 if(!host||!from||!to)return
 const id=opts.hero,fast=!!opts.chess
 const [kind,color,sample]=strikes[id]&&/^(attack|strike|basic attack)$/i.test(name)?strikes[id]:findTheme(name).slice(1)
 const actor=from.querySelector('.sprite'),target=to.querySelector('.sprite')
 const [x,y]=point(host,actor||from),[X,Y]=point(host,target||to)
 const ranged=[6,7].includes(id)||['rain','arrow','rays','wave','heal','shield','spark','fire'].includes(kind)
 const dir=Math.sign(X-x)||(from.classList.contains('team1')?-1:1)
 const distance=Math.hypot(X-x,Y-y)
 const reach=ranged||!distance?0:Math.max(0,Math.min(fast?.38:.78,1-((actor?.offsetHeight||0)*.38+(target?.offsetWidth||0)*.24)/distance))
 const dx=(X-x)*reach,dy=(Y-y)*reach
 const duration=fast?460:900,contact=still.matches?0:duration*.54
 const flight=fast?132:ranged?265:155
 if(!still.matches&&actor){
  from.classList.add('performing')
  if(id!=null)cycle(actor,id,reach?(fast?'advance':'both'):'attack',dir,duration)
  const path=(u,v,offset)=>({transform:'translate('+u+'px,'+v+'px)',offset})
  const push=dir*(fast?3:7)
  actor.animate([path(0,0,0),path(-push,2,.09),path(dx*.8,dy*.8-4,.33),path(dx-push,dy,.44),
   path(dx+push,dy-2,.54),path(dx+push,dy-2,.62),path(dx*.65,dy*.65-4,.78),path(0,0,1)],
   {duration,easing:'linear'}).onfinish=()=>{if(!actor.querySelector('.pose'))from.classList.remove('performing')
    else requestAnimationFrame(()=>from.classList.remove('performing'))}
 }
 setTimeout(()=>{
  if(!host.isConnected)return
  if(sample==='bow')play(sample)
  const muzzle=id==null||from===to?0:dir*(actor?.offsetHeight||0)*.31
  effect(host,x+dx+muzzle,y+dy,X,Y,kind,color,to.offsetWidth,flight)
  if(opts.shield&&kind!=='shield')effect(host,x,y,X,Y,'shield','#9eeaff',to.offsetWidth,flight)
  if(opts.blockSelf)effect(host,x,y,x,y,'shield','#9eeaff',from.offsetWidth,flight)
 },Math.max(0,contact-flight))
 setTimeout(()=>{
  if(!host.isConnected)return
  if(sample!=='bow')play(sample)
  if(!still.matches&&target&&from!==to&&kind!=='heal'&&kind!=='shield'){
   const force=fast?3:kind==='crack'?10:6
   target.animate([{translate:'0 0'},{translate:dir*force+'px -3px',offset:.22},{translate:'0 0'}],{duration:240})
  }
  opts.impact?.(color)
 },contact)
}
