import {THREE as T,ModelLibrary,RPGStage} from './rigs/engine.js'
import {city,stops} from './first-light.js'
import {motion} from './battle-cast.js'
import {ribbon} from './battle-art.js'
import {heroes,petName} from './game.js'
import {roster,foes,dist,pathTo,travel,fighter,encounter,command,advance} from './field-combat.js'
import {play} from './effects.js?v=town3'

const $=(parent,sel)=>parent.querySelector(sel)
const V=(...v)=>new T.Vector3(...v)
const text=(node,s)=>{if(node.textContent!==s)node.textContent=s}
const reduced=matchMedia('(prefers-reduced-motion:reduce)')
const homeKey='sarko:first-light:v1'
function load(){
 try{return JSON.parse(localStorage.getItem(homeKey))||{}}catch{return {}}
}
function save(data){try{localStorage.setItem(homeKey,JSON.stringify(data))}catch{}}
function dispose(a){
 if(!a)return
 a.mixer.stopAllAction();a.mixer.uncacheRoot(a.root)
 for(const m of [...a.ownedMaterials,...a.ownedGeometries||[]])m.dispose()
 a.root.traverse(o=>o.skeleton?.dispose());a.visual.removeFromParent()
}
function animate(a,state,key,duration){
 if(a.state===state)return
 const c=a.clips.get(a.entry.actions[key]||key)||a.clips.get(a.entry.actions.idle)
 if(!c)return
 const action=a.mixer.clipAction(c)
 if(action!==a.current){a.current?.fadeOut(.11);action.reset().fadeIn(.09)}
 else action.reset()
 action.clampWhenFinished=!!duration
 action.setLoop(duration?T.LoopOnce:T.LoopRepeat,duration?1:Infinity)
 action.setEffectiveTimeScale(duration?c.duration/duration:1).play()
 a.current=action;a.state=state
}
function pose(a,s,dt,hero){
 if(!a)return
 if(a.gripFix)RPGStage.prototype.restoreSwordPose(a)
 let state='idle',key='idle',duration=0
 if(!s.hp){key=state='defeat';duration=1.1}
 else if(hero&&s.action){key=s.action.key;state=s.action;duration=s.action.duration}
 else if(!hero&&s.mode==='strike'){
  key=motion(a.entry,s.attack.name);state=s.attack;duration=.59
 }else if(s.flash>.04&&!s.guard&&s.mode!=='windup'){state=key='hit';duration=.29}
 else if(s.guard){state='guard';key=motion(a.entry,'Guard');duration=.73}
 else if(s.run){key=state=a.entry.actions.run?'run':'walk'}
 animate(a,state,key,duration)
 const turn=s.yaw-a.visual.rotation.y
 a.visual.rotation.y+=Math.atan2(Math.sin(turn),Math.cos(turn))*Math.min(1,dt*19)
 const u=s.mode==='windup'?s.age/s.attack.wind:0
 a.visual.rotation.x=-.17*u
 a.visual.position.set(s.x,.095,s.z);a.mixer.update(dt)
 if(a.gripFix)RPGStage.prototype.poseIdleSword(a)
 a.visual.updateMatrixWorld(true)
 a.hitPoint.set(s.x,a.entry.height*.57,s.z)
}
function effects(scene){
 const plane=new T.MeshBasicMaterial({color:0xff522b,transparent:true,opacity:.4,side:T.DoubleSide,depthWrite:false})
 const circle=new T.Mesh(new T.CircleGeometry(1,60),plane),lane=new T.Mesh(new T.PlaneGeometry(1,1),plane)
 const marker=new T.Mesh(new T.RingGeometry(.82,.96,44),new T.MeshBasicMaterial({color:0xffe795,side:T.DoubleSide}))
 const glow=new T.Mesh(new T.RingGeometry(.84,1,48),new T.MeshBasicMaterial({transparent:true,depthWrite:false,side:T.DoubleSide}))
 const orb=new T.Mesh(new T.OctahedronGeometry(.17),new T.MeshBasicMaterial({color:0xffef9e}))
 const light=new T.PointLight(0xffd68e,0,6),items=[circle,lane,marker,glow,orb]
 for(const o of items){o.rotation.x=-Math.PI/2;o.visible=false;scene.add(o)}
 scene.add(light)
 let pulse
 return {fire(x,z,color,start=null){
  pulse={x,z,color,start,age:0}
 },tick(dt,p,f,dest){
  circle.visible=lane.visible=false
  if(f&&f.hp&&p.hp&&f.mode==='windup'){
   const q=f.attack,m=q.lane?lane:circle
   m.visible=true
   plane.opacity=.27+.47*f.age/q.wind
   if(q.lane){
    m.position.set(q.x+q.dx*q.length/2,.125,q.z+q.dz*q.length/2)
    m.rotation.order='YXZ';m.rotation.y=q.yaw
    m.scale.set(q.radius*2,q.length,1)
   }else{m.position.set(q.x,.13,q.z);m.scale.setScalar(q.radius)}
  }
  marker.visible=!!dest||p.guard
  if(marker.visible){
   const at=p.guard?p:dest
   marker.position.set(at.x,.17,at.z);marker.scale.setScalar(p.guard?1.03:.43)
   marker.material.color.set(p.guard?0x84e5ff:0xffe795)
  }
  if(pulse){
   const q=pulse,u=Math.min(1,(q.age+=dt)/.53)
   light.color.set(q.color);light.position.set(q.x,1.65,q.z);light.intensity=reduced.matches?0:19*(1-u)**3
   glow.visible=true;glow.position.set(q.x,.15,q.z);glow.scale.setScalar(.36+u*2.35)
   glow.material.color.set(q.color);glow.material.opacity=1-u
   orb.visible=!!q.start&&u<.27
   if(orb.visible){
    orb.position.set(q.start.x+(q.x-q.start.x)*u/.27,1.34,q.start.z+(q.z-q.start.z)*u/.27)
    orb.material.color.set(q.color)
   }
   if(u>=1){pulse=null;glow.visible=false}
  }
 },dispose(){for(const o of items){o.geometry.dispose();o.material.dispose()}scene.remove(...items,light)}}
}

export async function explore(host,back,use){
 const data=load(),wins=new Set(data.wins||[])
 const id=heroes[data.hero]?Number(data.hero):0
 host.innerHTML=`<section class="fl" aria-label="First Light adventure">
  <div class="flMap"><div class="flPins"></div><div class="flPrompt" role="status">Opening First Light…</div>
   <div class="flMeters" hidden><label><b></b><progress></progress></label><label><b></b><progress></progress></label></div>
   <div class="flResult" hidden></div>
  </div>
  <div class="flTop"><button data-c="back">‹ Lobby</button><strong>First Light</strong>
   <select aria-label="Choose hero">${heroes.map(([n],i)=>'<option value="'+i+'">'+n+'</option>').join('')}</select>
   <button data-c="pause" hidden>Pause</button></div>
  <div class="flTools"><div class="flTown">
   <button data-c="campaign">Guild Hall</button><button data-c="life">Market</button>
   <button data-c="guide">Archives</button><button data-c="practice">Training</button>
   <button class="gold" data-c="fight">Lion Gate</button>
  </div><div class="flBattle" hidden>
   <button class="gold" data-c="strike">Attack</button><button data-c="guard">Guard</button>
   <button data-c="dodge">Dodge</button><button data-c="skill"></button>
   <button data-c="town">Town</button>
  </div><small></small></div></section>`
 const pane=$(host,'.fl'),map=$(pane,'.flMap'),pins=$(pane,'.flPins'),hint=$(pane,'.flPrompt'),result=$(pane,'.flResult'),bar=$(pane,'.flMeters')
 const labels=bar.querySelectorAll('b'),meters=bar.querySelectorAll('progress')
 const ui=id=>$(pane,'[data-c="'+id+'"]'),choice=$(pane,'select'),keys=new Set()
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-10,10,8,-8,.1,160)
 scene.background=new T.Color(0x9cd4ed);scene.fog=new T.Fog(0xd6e4cc,42,74)
 scene.add(new T.HemisphereLight(0xfff8eb,0xc1cadd,1.6))
 const sun=new T.DirectionalLight(0xffecc3,2.21)
 sun.position.set(-14,25,12);sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-23,right:23,bottom:-22,top:22,far:70})
 sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.0008;sun.shadow.normalBias=.035
 scene.add(sun)
 const library=new ModelLibrary(),trail=ribbon(scene),fx=effects(scene)
 let renderer,cast,zone,p,f,actor,enemy,session=0,ready=false,closed=false,suspended=false,over=false,raf,prev=0,elapsed=0
 let route=[],destination=null,selected=0,auto=false,pressGuard=false,hitStop=0,activeName=''
 const input=new AbortController(),on=(el,ev,fn)=>el.addEventListener(ev,fn,{signal:input.signal})
 const follow=V(0,0,1),ray=new T.Raycaster(),floor=new T.Plane(V(0,1,0),0)
 const clean=()=>{
  if(closed)return
  closed=true;session++;observer.disconnect();input.abort();cancelAnimationFrame(raf)
  dispose(actor);dispose(enemy);zone?.dispose();trail.dispose();fx.dispose();sun.shadow.dispose()
  library.dispose();renderer?.dispose();renderer?.domElement.remove()
 }
 const observer=new MutationObserver(()=>{if(!pane.isConnected)clean()})
 observer.observe(host,{childList:true})
 function finish(to){clean();back(to)}
 function resetInput(){keys.clear();auto=false;pressGuard=false;if(p)p.guard=false;route=[];destination=null}
 function dialog(title,body,buttons){
  showStatus('');hint.hidden=true
  resetInput();suspended=true;result.hidden=false;ui('pause').hidden=true
  result.innerHTML='<h2>'+title+'</h2>'+body+'<div>'+buttons.map(([key,label],i)=>'<button data-c="'+key+'" class="'+(i?'':'gold')+'">'+label+'</button>').join('')+'</div>'
 }
 function resume(){
  if(!f)showStatus('Explore First Light')
  suspended=false;result.hidden=true;hint.hidden=!hint.textContent;ui('pause').hidden=!f;prev=performance.now()
 }
 function problem(){
  ready=false
  dialog('First Light could not load','<p>Check your connection and WebGL support. Card battles are still available from the lobby.</p>',[['back','Return to lobby']])
 }
 function pause(){
  if(!ready||over||suspended)return
  dialog('Paused','<p>Red marks the enemy’s reach. Dodge out, then attack when the opening appears.</p>',[['resume','Resume'],['town','Return to town']])
 }
 function chooseFight(){
  dialog('Lion Gate','<p>Choose your opponent. Wins are saved on this device.</p><select aria-label="Choose opponent">'+foes.map(i=>'<option '+(i===selected?'selected':'')+' value="'+i+'">'+(wins.has(i)?'✓ ':'')+petName(i)+'</option>').join('')+'</select>',[['start','Enter battle'],['resume','Stay in town']])
 }
 function showStatus(s){hint.hidden=!s;text(hint,s)}
 function visit(id){
  if(id==='fight')return chooseFight()
  if(id==='practice'){start(0,true);return}
  if(id==='guide'){showStatus('Explore First Light');use('guide');return}
  finish(id)
 }
 function go(id){
  if(!ready||f||suspended)return
  const stop=stops.find(s=>s.id===id);if(!stop)return
  destination=stop;route=pathTo(p,stop)
  showStatus('Walking to '+stop.name)
  if(!route.length){destination=null;visit(id)}
 }
 function steer(){
  const dx=Number(keys.has('d')||keys.has('arrowright'))-Number(keys.has('a')||keys.has('arrowleft'))
  const dz=Number(keys.has('s')||keys.has('arrowdown'))-Number(keys.has('w')||keys.has('arrowup'))
  return {x:dx,z:dz}
 }
 function act(key){
  if(!ready||!f||suspended||over)return
  if(key==='guard'){pressGuard=!pressGuard;return}
  const dir=steer()
  if(!dir.x&&!dir.z&&route.length){dir.x=route[0].x-p.x;dir.z=route[0].z-p.z}
  if(key==='strike'&&dist(p,f)>(p.id>=6?17:p.id===5?4:3.05)){auto=true;route=[];pressGuard=false;return}
  if(key!=='guard'){pressGuard=false;p.guard=false}
  if(command(p,f,key,dir)){route=[];auto=false}
 }
 function action(id){
  if(id==='back'){finish();return}
  if(id==='resume'){resume();return}
  if(id==='pause'){pause();return}
  if(id==='town'){start(null);return}
  if(id==='start'){start(+$(result,'select').value);return}
  if(id==='next'){start(foes[(foes.indexOf(f.id)+1)%foes.length]);return}
  if(id==='retry'){start(f.id,f.practice);return}
  if(!ready||suspended)return
  if(f)act(id);else go(id)
 }
 on(pane,'click',e=>{const b=e.target.closest('[data-c]');if(b)action(b.dataset.c)})
 on(window,'keydown',e=>{
  if(!ready||document.querySelector('dialog[open]')||e.target.tagName==='SELECT'||e.ctrlKey||e.metaKey||e.altKey)return
  const k=e.key.toLowerCase()
  if(k==='escape'&&f&&!over){suspended?resume():pause();return}
  if(suspended||over||!['w','a','s','d','arrowup','arrowleft','arrowdown','arrowright',' ','j','k','l','shift'].includes(k))return
  if(k===' '&&e.target.tagName==='BUTTON'&&e.target.matches(':focus-visible'))return
  e.preventDefault();keys.add(k)
  if(!e.repeat&&f){if(k===' ')act('dodge');if(k==='j')act('strike');if(k==='l')act('skill')}
 })
 on(window,'keyup',e=>keys.delete(e.key.toLowerCase()))
 on(window,'blur',()=>{resetInput();if(f)pause()})
 on(document,'visibilitychange',()=>{if(document.hidden&&f)pause()})
 on(choice,'change',()=>start(null))
 choice.value=String(id)
 async function loadActor(entry){
  const clone={...entry}
  for(const k of ['file','motionFile'])if(clone[k])clone[k]='rigs/'+clone[k]
  const a=await library.actor(clone)
  a.hitPoint=V()
  const shadow=new T.Mesh(new T.CircleGeometry(.77,26),new T.MeshBasicMaterial({color:0x170e09,opacity:.31,transparent:true,depthWrite:false}))
  shadow.rotation.x=-Math.PI/2;shadow.position.y=.038;shadow.scale.y=.67
  a.visual.add(shadow);a.ownedMaterials.push(shadow.material);(a.ownedGeometries??=[]).push(shadow.geometry)
  return a
 }
 function layout(){
  if(!renderer)return
  const w=map.clientWidth,h=map.clientHeight,aspect=w/Math.max(1,h)
  if(!w||!h)return
  const v=f?Math.max(9,14/aspect):Math.max(15,15.7/aspect)
  Object.assign(camera,{left:-aspect*v/2,right:aspect*v/2,top:v/2,bottom:-v/2});camera.updateProjectionMatrix()
  renderer.setPixelRatio(Math.min(1.65,devicePixelRatio,1700/Math.max(w,h)));renderer.setSize(w,h,false)
 }
 const resize=new ResizeObserver(layout);resize.observe(map)
 input.signal.addEventListener('abort',()=>resize.disconnect())
 async function start(foe=null,training=false){
  const n=++session
  hitStop=0
  for(const label of map.querySelectorAll('.flFloat'))label.remove()
  ui('skill').textContent=roster[+choice.value][1]
  resetInput();ready=false;over=false;suspended=false;result.hidden=true
  choice.disabled=true;ui('pause').hidden=true;bar.hidden=true
  showStatus(foe==null?'Opening First Light…':'Preparing '+petName(foe)+'…')
  const hero=+choice.value
  p=fighter(cast,hero);f=foe==null?null:encounter(cast,foe,training)
  if(f){
   p.x=-4;p.z=.55;f.x=4;f.z=-.55
   p.yaw=Math.atan2(8,-1.1);f.yaw=p.yaw-Math.PI;selected=foe
  }
  data.hero=hero;save(data)
  const wanted=f?'arena':'town'
  if(activeName!==wanted){
   if(zone){scene.remove(zone.root);zone.dispose()}
   zone=city(!!f);scene.add(zone.root);activeName=wanted
  }
  dispose(enemy);enemy=null
  if(actor?.entry.id!==hero){dispose(actor);actor=null}
  pins.replaceChildren()
  if(!f)for(const place of stops){
   const b=document.createElement('button');b.dataset.c=place.id;b.textContent=place.name;pins.append(b)
  }
  $(pane,'.flTown').hidden=!!f;$(pane,'.flBattle').hidden=!f
  text($(pane,'.flTop strong'),f?training?'Training yard':'First Light • Wilds':'First Light')
  text($(pane,'.flTools small'),f?'Tap the ground to move  ·  J attack  ·  K guard  ·  Space dodge  ·  L skill':'Tap a path or landmark to walk  ·  WASD or arrow keys  ·  Shift to run')
  layout();follow.set(0,f?1.24:0,f?0:2);trail.update({},0,0,true)
  try{
   if(!actor){const next=await loadActor(p.entry);if(n!==session){dispose(next);return}actor=next;scene.add(actor.visual)}
   if(f){const next=await loadActor(f.entry);if(n!==session){dispose(next);return}enemy=next;enemy.visual.scale.setScalar(({0:.82,1:.87,5:.86,6:.86,18:.93})[foe]||1);scene.add(enemy.visual)}
   actor.visual.rotation.y=p.yaw
   choice.disabled=!!f;choice.hidden=!!f;bar.hidden=!f;ui('pause').hidden=!f
   if(f){meters[0].max=p.max;meters[1].max=f.max;enemy.visual.rotation.y=f.yaw}
   showStatus(f?'Approach or attack · watch for red':'Explore First Light')
   ready=true;prev=performance.now()
  }catch(err){if(n===session){console.warn('Adventure model',err.message);problem()}}
 }
 function tap(e){
  if(suspended||!ready||over)return
  const b=renderer.domElement.getBoundingClientRect()
  ray.setFromCamera({x:2*(e.clientX-b.left)/b.width-1,y:1-2*(e.clientY-b.top)/b.height},camera)
  const hit=ray.ray.intersectPlane(floor,V());if(!hit)return
  if(f&&dist(f,hit)<1.42){act('strike');return}
  auto=false;pressGuard=false;destination=null
  if(f){
   const k=Math.max(1,Math.hypot(hit.x,hit.z)/8.12)
   route=[{x:hit.x/k,z:hit.z/k}]
  }else{
   const place=stops.find(item=>dist(item,hit)<1.6)
   if(place)return go(place.id)
   route=pathTo(p,hit);showStatus('Explore First Light')
  }
 }
 const vec=V()
 function project(pos,h){
  vec.set(pos.x,h,pos.z).project(camera)
  return [(vec.x+1)*map.clientWidth/2,(1-vec.y)*map.clientHeight/2]
 }
 function combatEvent(kind,target,amount,color){
  const label=document.createElement('b')
  label.className='flFloat'
  const [left,top]=project(target,2.34)
  label.style.cssText='left:'+left+'px;top:'+top+'px;color:'+(kind==='hurt'?'#ffb49b':kind==='heal'?'#94ffda':'#fff3a5')
  label.textContent=kind==='miss'?'Out of reach':kind==='evade'?'Clear':kind==='guard'?'Blocked · −'+amount:(kind==='heal'?'+':'−')+amount
  map.append(label);setTimeout(()=>label.remove(),760)
  if(kind==='miss'||kind==='evade')return
  play(({guard:'ward',arrow:'bow',heal:'heal',hurt:'quake'})[kind]||'blade')
  fx.fire(target.x,target.z,color,kind==='arrow'?{x:p.x,z:p.z}:null)
  if(!reduced.matches)hitStop=.046
 }
 function endRound(){
  over=true;resetInput();ui('pause').hidden=true
  if(f.hp<=0&&!f.practice){wins.add(f.id);data.wins=[...wins];save(data)}
  showStatus(f.hp?'Return to First Light':f.name+' defeated')
  const n=session
  setTimeout(()=>{
   if(n!==session||closed)return
   const won=f.hp<=0
   dialog(won?'Victory':'Party defeated','<p>'+p.name+' · '+f.name+'</p><p>'+(f.practice?'Training encounter':wins.size+' of '+foes.length+' opponents defeated')+'</p>',
    [...(won?[['next','Next fight']]:[]),['retry','Fight again'],['town','First Light']])
  },1100)
 }
 function controls(dt){
  if(!ready||over||suspended)return
  const dir=steer(),manual=dir.x||dir.z
  if(manual){route=[];auto=false;destination=null}
  if(f){
   p.guard=(keys.has('k')||pressGuard)&&!p.action
   if(keys.has('j')&&!p.action&&!p.guard)act('strike')
   if(auto&&dist(p,f)<(p.id===5?3.82:2.83)){auto=false;act('strike')}
  }
  let target=auto?f:route[0]
  const speed=f?5.26:keys.has('shift')?7.55:5.45
  p.run=false
  if(!p.action&&!p.guard&&(manual||target)){
   const dx=manual?dir.x:target.x-p.x,dz=manual?dir.z:target.z-p.z,d=Math.hypot(dx,dz)
   if(d>.03){
    const step=Math.min(d,speed*dt)
    travel(p,step*dx/d,step*dz/d,!!f);p.yaw=Math.atan2(dx,dz);p.run=true
   }
   if(target&&!auto&&dist(p,target)<.12){
    route.shift()
    if(!route.length&&destination){
     const stop=destination;destination=null
     if(dist(p,stop)<1.15){visit(stop.id);return}
    }
   }
  }
  if(f){
   if(!p.run&&!p.action)p.yaw=Math.atan2(f.x-p.x,f.z-p.z)
   advance(p,f,dt,combatEvent)
   if(!p.hp||!f.hp)endRound()
   else{
    let status=f.mode==='windup'?f.attack.name+' · '+(f.attack.lane?'Leave the lane':'Dodge or guard'):f.mode==='recover'?'Opening · +45% damage':p.guard?'Guarding · tap to release':p.action?.special?p.action.label:'Watch your opponent'
    showStatus(status)
   }
   for(const [i,o] of [p,f].entries()){
    meters[i].value=o.hp;text(labels[i],o.name+' · '+o.hp+'/'+o.max)
   }
   ui('guard').setAttribute('aria-pressed',String(p.guard))
   for(const [k,caption,time] of [['dodge','Dodge',p.evade],['skill',roster[p.id][1],p.skill]]){
    const el=ui(k);el.disabled=time>0;text(el,caption+(time>0?' · '+Math.ceil(time):''))
   }
  }
 }
 function tick(now){
  if(closed)return
  raf=requestAnimationFrame(tick)
  let dt=Math.min(.06,Math.max(0,(now-prev)/1000));prev=now
  if(suspended||document.hidden||document.querySelector('dialog[open]'))return
  if(hitStop>0){hitStop-=dt;return}
  elapsed+=dt
  controls(dt)
  if(closed||!zone)return
  if(!reduced.matches)zone.animate(elapsed)
  if(ready){
   pose(actor,p,dt,true);if(f)pose(enemy,f,dt,false)
   const u=p.action?p.action.age/p.action.duration:0
   const line=!!f&&p.action?.damage&&!p.action.ranged&&!reduced.matches
   trail.update(actor,p.action?.color,line?Math.sin(Math.PI*u)*.81:0,false)
   fx.tick(dt,p,f,route.at(-1))
  }
  if(f){
   // Preserve screen-relative movement. Fit both fighters, including windups and lunges.
   const aspect=camera.right/camera.top
   const goal=Math.max(8.35,(Math.abs(p.x-f.x)+6)/aspect,10/aspect,Math.abs(p.z-f.z)*.78+5.35)
   const v=2*camera.top+(goal-2*camera.top)*(1-Math.exp(-dt*(goal>2*camera.top?13:3.8)))
   Object.assign(camera,{left:-aspect*v/2,right:aspect*v/2,top:v/2,bottom:-v/2});camera.updateProjectionMatrix()
   follow.lerp(V((p.x+f.x)/2,1.24,(p.z+f.z)/2),1-Math.exp(-dt*10))
  }else follow.lerp(V(p.x*.73,0,p.z*.73-1.85),1-Math.exp(-dt*5))
  camera.position.set(follow.x,f?14.3:18,follow.z+20);camera.lookAt(follow)
  camera.updateMatrixWorld()
  if(!f)for(let i=0;i<stops.length;i++){
   const pos=stops[i],pin=pins.children[i]
   if(!pin)continue
   const [x,y]=project(pos,2.32)
   pin.hidden=x<36||x>map.clientWidth-36||y<48||y>map.clientHeight-30
   pin.style.left=x+'px';pin.style.top=y+'px'
  }
  renderer.render(scene,camera)
 }
 try{
  renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'})
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
  map.prepend(renderer.domElement);on(renderer.domElement,'pointerdown',tap)
  on(renderer.domElement,'webglcontextlost',()=>{cancelAnimationFrame(raf);problem()})
  cast=await fetch('rigs/cast.json').then(r=>r.json())
  if(closed)return
  layout();raf=requestAnimationFrame(tick);await start(null)
 }catch(err){console.warn('First Light scene',err.message);if(!closed)problem()}
}
