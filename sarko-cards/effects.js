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
function effect(host,x,y,X,Y,kind,color,size){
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
  const t=(now-start)/850,p=Math.min(1,t*3),q=Math.max(0,(t-.29)/.71)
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
    const a=k*r*.28,b=Math.min(0,(t-.32-.06*Math.abs(k))*h*3)
    const ray=kind==='rays'
    line([[a+(ray?0:r*.6),ray?-h:b-r],[a,b]],ray?6:3)
    star(a,b,r*(.12+.08*Math.cos(14*t+k)))
   }
  }
  if(q>0){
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
export function perform(host,from,to,name,opts={}){
 if(!host||!from||!to)return
 const [,kind,color,sample]=findTheme(name)
 const [x,y]=point(host,from),[X,Y]=point(host,to)
 const actor=from.querySelector('.sprite'),target=to.querySelector('.sprite')
 const id=opts.hero
 const ranged=[6,7].includes(id)||['rain','arrow','rays','wave','heal','shield','spark','fire'].includes(kind)
 const dir=Math.sign(X-x)||1
 const reach=ranged?0:Math.min(Math.abs(X-x)*.53,host.clientWidth*.26)
 const dx=dir*reach,dy=reach?(Y-y)*.45:0
 const travel=opts.chess?0:reach?310:100
 const wait=still.matches?0:travel
 if(!still.matches&&actor){
  from.classList.add('performing')
  if(id!=null)cycle(actor,id,reach?'both':'attack',dir)
  const path=(u,v)=>'translate('+u+'px,'+v+'px)'
  actor.animate([{transform:path(0,0)},{transform:path(dx,dy),offset:.35},{transform:path(dx+dir*7,dy-3),offset:.52},{transform:path(dx,dy),offset:.65},{transform:path(0,0)}],{duration:opts.chess?460:900,easing:'ease-in-out'}).onfinish=()=>from.classList.remove('performing')
 }
 setTimeout(()=>{
  if(!host.isConnected)return
  play(sample)
  effect(host,x+dx,y+dy,X,Y,kind,color,to.offsetWidth)
  if(opts.shield&&kind!=='shield')effect(host,x,y,X,Y,'shield','#9eeaff',to.offsetWidth)
  if(opts.blockSelf)effect(host,x,y,x,y,'shield','#9eeaff',from.offsetWidth)
 },wait)
 setTimeout(()=>{
  if(!host.isConnected)return
  if(!still.matches&&target&&from!==to&&kind!=='heal')target.animate([{translate:'0'},{translate:dir*6+'px'},{translate:'0'}],{duration:210})
  opts.impact?.(color)
 },wait+(still.matches?0:245))
}
const sheets=new Map()
export function prepareMotion(id){
 if(id==null||sheets.has(id)||still.matches)return
 const img=new Image();img.src='stride-'+id+'.webp';sheets.set(id,img)
}
export function cycle(actor,id,mode,dir=1){
 if(still.matches||!actor||id==null)return
 prepareMotion(id)
 const img=sheets.get(id)
 if(!img.naturalWidth)return
 actor.querySelector('.pose')?.remove()
 const pose=document.createElement('i')
 pose.className='pose';pose.style.backgroundImage='url("'+img.src+'")';pose.style.transform='scaleX('+dir+')'
 actor.append(pose);actor.classList.add('inMotion')
 const frames=mode==='walk'?[0,1,2,3,0,1]:mode==='both'?[0,1,2,3,4,5,6,7,3,2,1,0]:[4,5,6,7]
 const duration=mode==='both'?900:420,start=performance.now()
 function step(now){
  if(!pose.isConnected)return
  const frame=frames[Math.floor((now-start)/duration*frames.length)]
  if(frame==null){pose.remove();actor.classList.remove('inMotion');return}
  pose.style.backgroundPosition=frame%4*100/3+'% '+(frame>=4?100:0)+'%'
  requestAnimationFrame(step)
 }
 step(start)
}
