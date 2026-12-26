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
// Motion language shared by the party, enemy turns, companions and chess.
const themes=[
 [/starfall|arrow rain/i,'rain','#fbcaff','stars'],
 [/radiant mark/i,'mark','#ffcf69','stars'],
 [/eclipse|corruption|shadow|hollow|dusk/i,'eclipse','#cd93ff','roar'],
 [/viper|serpent|venom|coil/i,'venom','#c4ff65','fire'],
 [/vine|root|tangle|thorn|briar|branch|sap/i,'vine','#98ef85','ward'],
 [/spore|glow bloom|bloom of/i,'bloom','#ffda84','heal'],
 [/ice |frost|whiteout|crystal|shard/i,'ice','#97eeff','stars'],
 [/forge fire|inferno|flame|burn|ember|molten|cinder|fire|breath/i,'fire','#ff8647','fire'],
 [/thunder|storm|spark|tempest|shock/i,'spark','#b6abff','stars'],
 [/guiding|beacon|light bolt|song|dawn lance|radiant ward/i,'rays','#fff09c','stars'],
 [/water|river|reef|tidal|undertow|crashing wave|splash/i,'tide','#6ceaff','heal'],
 [/shelter|watch|firm|refuge|formation|guard|wall|veil|armor|heart|shield|ward|rampart|covenant|oath/i,'shield','#9bdcff','ward'],
 [/heal|medicine|aid|remedy|sanctuary|honey|embrace|rally/i,'heal','#6affbf','heal'],
 [/roar|howl|call|echo|wailing/i,'wave','#ffbdea','roar'],
 [/earth|quake|quaking|mountain|smash|tempered|resolute|stone|rock|slam|fist|fault|bash/i,'crack','#ffb353','quake'],
 [/arrow|precision|dive/i,'arrow','#ffe39a','bow'],
 [/spear|lance|jab|stab|drive|tusk|gore|lunge|charge|peck|beak/i,'pierce','#ffe097','blade'],
 [/bite|fang|snap|nip|maul|hunt/i,'fang','#ff9e84','blade'],
 [/twin|claw|ambush|hidden|slash|rake|raking|sweep|scratch|crosscut|hook|pounce|rush/i,'twin','#ffbf87','blade'],
 [/strike|guard|dodge|tame/i,'slash','#ffe0a2','blade']
]
export const findTheme=name=>themes.find(([r])=>r.test(name))||[null,'slash','#ffe0a2','blade']
const point=(host,element)=>{
 const a=host.getBoundingClientRect(),b=element.getBoundingClientRect()
 return [b.left-a.left+b.width/2,b.top-a.top+b.height*.42]
}
const tau=2*Math.PI
function effect(host,x,y,X,Y,kind,color,size,flight){
 if(still.matches||!host.isConnected)return
 if(host.querySelectorAll('.spell').length>=8){
  const flash=document.createElement('i')
  flash.className='overflowHit'
  flash.style.cssText='left:'+X+'px;top:'+Y+'px;color:'+color
  host.append(flash)
  flash.animate([{scale:.3,opacity:1},{scale:2,opacity:0}],{delay:flight,duration:350,fill:'both'}).onfinish=()=>flash.remove()
  return
 }
 const el=document.createElement('canvas'),d=Math.min(devicePixelRatio||1,host.classList.contains('ac-field')?1:2)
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
  const t=Math.max(0,(now-start)/850),p=Math.min(1,850*t/flight),q=Math.max(0,(now-start-flight)/(850-flight))
  c.clearRect(0,0,w,h);c.save()
  c.lineCap='round';c.lineJoin='round';c.shadowBlur=9;c.shadowColor=color;c.fillStyle='white'
  c.globalAlpha=Math.min(1,t*14,(1-t)*3)
  // A short, tapered afterimage follows the projectile. Keep the board clear
  // when several Auto Chess units are casting at the same time.
  if(p<1&&!host.classList.contains('ac-field')&&kind!=='rain'&&kind!=='rays'){
   c.save()
   c.shadowBlur=0
   const dx=X-x,dy=Y-y,angle=Math.atan2(dy,dx)
   c.translate(x,y);c.rotate(angle)
   const distance=Math.hypot(dx,dy)
   for(const side of [-1,1]){
    const path=[]
    for(let i=0;i<=14;i++){
     const u=Math.max(0,p-.45+i*.45/14)
     path.push([u*distance,side*r*.14*Math.sin(u*tau*1.6)*Math.sin(i*Math.PI/14)])
    }
    line(path,1.7,color+'b0')
   }
   c.restore()
  }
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
   const grow=Math.min(1,q*4),radius=r*(.34+.55*grow)
   if(q<.64){
    c.save()
    c.shadowBlur=0
    const reach=r*(.53+1.1*Math.sqrt(q))
    const light=c.createRadialGradient(0,0,0,0,0,reach)
    light.addColorStop(0,'#ffffffc0')
    light.addColorStop(.36,color+'88')
    light.addColorStop(1,color+'00')
    c.globalAlpha*=1-q/.64
    c.fillStyle=light
    c.fillRect(-reach,-reach,2*reach,2*reach)
    if(['crack','slash','pierce','twin','arrow','spark'].includes(kind)){
     for(let k=0;k<9;k++){
      c.rotate(tau/9)
      const end=reach*(k%2?1:.72)
      line([[0,end*.4],[0,end]],k%2?2:1,'#fff9d4')
     }
    }
    c.restore()
   }
   if(kind==='mark'||kind==='eclipse'){
    c.save();c.rotate(q*1.4)
    c.strokeStyle=color;c.lineWidth=3;c.beginPath();c.arc(0,0,radius*.74,0,tau);c.stroke()
    if(kind==='eclipse'){c.fillStyle='#200d3bcc';c.fill();c.fillStyle='#ffe3ff';star(radius*.74,0,9)}
    else for(let i=0;i<4;i++){c.rotate(tau/4);line([[0,-radius],[0,-radius*.45]],4,'white')}
    c.restore()
   }
   if(kind==='fang'){
    for(const sign of [-1,1])for(let i=-2;i<=2;i++){
     const a=i*r*.23,b=sign*r*(1.1-.68*grow)
     c.fillStyle=i%2?'#fff9df':color
     line([[a-r*.085,b],[a+r*.085,b],[a+r*.03,b-sign*r*(i%2?.55:.32)],[a-r*.085,b]],1)
     c.fill()
    }
   }
   if(kind==='vine'||kind==='venom'){
    for(const side of [-1,1]){
     const pts=[]
     for(let j=0;j<=grow*28;j++){
      const a=side*r*(.36+.22*Math.sin(.45*j+q*3)),b=r*(.72-j*.055)
      pts.push([a,b])
      if(j%5===0)line([[a,b],[a+side*r*.17,b-r*.13],[a,b-r*.055]],2)
     }
     line(pts,4)
    }
   }
   if(kind==='ice'||kind==='fire'){
    for(let i=-3;i<=3;i++){
     const u=i*r*.21,v=r*.61,z=r*(1.5-Math.abs(i)*.22)*grow
     const drift=kind==='ice'?i*r*.1:r*.15*Math.sin(i+q*14)
     c.fillStyle=kind==='ice'?'#a8f4ff99':'#ff713fbb'
     line([[u-r*.13,v],[u-r*.1,v-z*.55],[u+drift,v-z],[u+r*.15,v],[u-r*.13,v]],2)
     c.fill();line([[u,v],[u+drift*.7,v-z*.77]],1.4,'white')
    }
   }
   if(kind==='tide'||kind==='bloom'){
    for(let i=0;i<8;i++){
     c.save();c.rotate(i*tau/8+q)
     c.beginPath();c.strokeStyle=color;c.lineWidth=2
     c.ellipse(0,-radius*.65,radius*.18,radius*.56,kind==='tide'?.68:0,0,tau)
     c.fillStyle=color+'55';c.fill();c.stroke();c.restore()
    }
   }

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
 [0,191,390,620,800],[0,190,390,612,800],
 [0,194,389,603,800],[0,188,384,606,800],
 [0,191,388,608,800],[0,196,396,605,800],
 [0,200,390,600,800],[0,196,396,625,800]
]
export function poseBox(id,frame){
 if(id===3&&frame===5)return {lift:true}
 const col=frame%4,attack=frame>=4
 const edges=attack?attackEdges[id]:[0,200,400,600,800]
 const left=frame===7&&(id===0||id===7)?610:id===5&&frame===6?384:edges[col],right=edges[col+1]
 const split=col===1&&(id===4||id===0)?193:200
 const top=attack?split:0,bottom=attack?400:split
 // The spear thrust extends behind Amaya. Recenter the whole pose.
 const origin=col*200-(id===5&&frame===6?10:0)
 return {left,top,w:right-left,h:bottom-top,x:left-origin+25,y:top-(attack?200:0)+(frame===5&&(id===0||id===4)?7:0)}
}
const sheets=new Map()
export function prepareMotion(id){
 if(id==null||still.matches)return
 for(const key of id===3?[3,'lift']:[id]){
  if(sheets.has(key))continue
  const img=new Image();img.src='stride-'+key+'.webp?v=book';sheets.set(key,img)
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
    // Amaya's spearhead extends over the adjacent tail. Hailey's
    // arrow crosses the next cell above her cape.
    if(id===5&&frame===5)ctx.clearRect(208,60,42,140)
    if(id===5&&frame===6)ctx.clearRect(0,0,35,60)
    if(id===7&&frame===6)ctx.clearRect(232,87,18,113)
    if(id===7&&frame===7)ctx.clearRect(0,0,50,87)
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
// Cast motion is applied to the full sprite, keeping the weapon rigid.
function castArc(kind,dir,dx,dy,unit){
 const sweep=['twin','pierce','fang','slash','arrow'].includes(kind)
 const heavy=kind==='crack'
 const rise=['rain','rays','spark','fire','ice','wave','eclipse'].includes(kind)
 const lift=heavy?1.1:sweep?.36:rise?.78:.5
 const reach=dir*unit*(sweep?.52:.23)
 function pose(x,y,deg,offset){
  return {transform:'translate('+x+'px,'+y+'px) rotate('+(dir*deg)+'deg)',offset}
 }
 return [pose(0,0,0,0),pose(-reach,unit*.12,-6,.17),
  pose(dx*.48-reach,dy*.48-unit*lift,-9,.36),
  pose(dx+reach,dy+(heavy?unit*.18:rise?-unit*.66:0),heavy?13:sweep?8:2,.54),
  pose(dx,dy-(rise?unit*.5:0),4,.67),pose(0,0,0,1)]
}
function castingLight(host,x,y,r,kind,color,ms,light){
 const halo=document.createElement('i')
 halo.className='castHalo'
 halo.setAttribute('aria-hidden','true')
 halo.style.cssText='left:'+x+'px;top:'+y+'px;width:'+r+'px;color:'+color
 const rays=light||['heal','rays','shield','bloom'].includes(kind)
 const points=rays?10:['crack','ice','spark'].includes(kind)?6:4
 for(let i=0;i<points;i++){
  const mote=document.createElement('i')
  mote.style.transform='rotate('+360*i/points+'deg) translateY(-48%)'
  if(rays)mote.style.borderRadius='100% 0'
  halo.append(mote)
 }
 host.append(halo)
 halo.animate([{scale:.3,opacity:0,rotate:'-50deg'},{scale:1,opacity:.96,offset:.54,rotate:'0deg'},{scale:1.4,opacity:0,rotate:'30deg'}],{duration:ms*.86}).onfinish=()=>halo.remove()
}

export function perform(host,from,to,name,opts={}){
 if(!host||!from||!to)return
 const id=opts.hero,fast=!!opts.chess
 let [kind,color,sample]=strikes[id]&&/^(attack|strike|basic attack)$/i.test(name)?strikes[id]:findTheme(name).slice(1)
 if(opts.light){
  if(['eclipse','venom'].includes(kind))kind='rays'
  color='#ffe197'
 }
 const actor=from.querySelector('.sprite'),target=to.querySelector('.sprite')
 const [x,y]=point(host,actor||from),[X,Y]=point(host,target||to)
 const ranged=opts.support||[6,7].includes(id)||['rain','arrow','rays','wave','heal','shield','spark','fire','ice','mark','tide','vine','bloom','venom','eclipse'].includes(kind)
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
  if(opts.special)castingLight(host,x,y,Math.min(fast?58:144,Math.max(28,actor.offsetHeight*.88)),kind,color,duration,opts.light)
  const arc=opts.special?castArc(kind,opts.light?-dir:dir,opts.light?-dx:dx,dy,Math.min(fast?10:32,actor.offsetHeight*.23)):[path(0,0,0),path(-push,2,.09),path(dx*.8,dy*.8-4,.33),path(dx-push,dy,.44),
   path(dx+push,dy-2,.54),path(dx+push,dy-2,.62),path(dx*.65,dy*.65-4,.78),path(0,0,1)]
  actor.animate(arc,
   {duration,easing:'linear'}).onfinish=()=>{if(!actor.querySelector('.pose'))from.classList.remove('performing')
    else requestAnimationFrame(()=>from.classList.remove('performing'))}
 }
 setTimeout(()=>{
  if(!host.isConnected)return
  if(sample==='bow')play(sample)
  const muzzle=id==null||from===to?0:dir*(actor?.offsetHeight||0)*.31
  effect(host,x+dx+muzzle,y+dy,X,Y,kind,color,to.offsetWidth,flight)
  if(opts.healed&&kind!=='heal')effect(host,x,y,X,Y,'heal','#6affbf',to.offsetWidth,flight)
  if(opts.shield&&kind!=='shield')effect(host,x,y,X,Y,'shield','#9eeaff',to.offsetWidth,flight)
  if(opts.blockSelf)effect(host,x,y,x,y,'shield','#9eeaff',from.offsetWidth,flight)
 },Math.max(0,contact-flight))
 setTimeout(()=>{
  if(!host.isConnected)return
  if(sample!=='bow')play(sample)
  if(!opts.support&&!still.matches&&target&&from!==to&&kind!=='heal'&&kind!=='shield'){
   const force=fast?3:kind==='crack'?10:6
   target.animate([{translate:'0 0'},{translate:dir*force+'px -3px',offset:.22},{translate:'0 0'}],{duration:240})
  }
  opts.impact?.(color)
 },contact)
}
