import {areas,gates,regions,makeTrip,unlock,slot,offset,bonus,pending,finishNode,trigger,hike,nextStep,walkable,checkpoint} from './journey.js'
import {styles,lightNames,intent,turnStart,turnTick} from './tactics.js'
import {resolve} from './battle-cast.js'
import {THREE as T,ModelLibrary,RPGStage} from './rigs/engine.js'
import {city,stops} from './first-light.js?v=journey1'
import {motion} from './battle-cast.js'
import {ribbon,serpent,gorilla,ornament} from './battle-art.js'
import {heroes,petName,moves} from './game.js'
import {roster,foes,dist,pathTo,travel,fighter,encounter,command,advance} from './field-combat.js?v=journey1'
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
// Some native rigs apply their authored scale on the first frame of idle.
export function prepareCompanion(a){
 animate(a,'idle','idle',0)
 a.mixer.update(.12)
 ornament(a)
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
 else if(s.run){key=state=s.strolling&&a.entry.actions.walk?'walk':a.entry.actions.run?'run':'walk'}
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
  <div class="flMap"><div class="flPins"></div><svg class="flChart" hidden aria-label="Trail map"></svg><button class="flAtlas" data-c="atlas" hidden>Journey map</button><button data-c="pair" hidden></button><div class="flPrompt" role="status">Opening First Light…</div>
   <div class="flMeters" hidden><label><b></b><progress></progress></label><label><b></b><progress></progress></label></div>
   <div class="flResult" hidden></div>
  </div>
  <div class="flTop"><button data-c="back">‹ Lobby</button><strong>First Light</strong>
   <select aria-label="Choose hero">${heroes.map(([n],i)=>'<option value="'+i+'">'+n+'</option>').join('')}</select>
   <button data-c="pause" hidden>Pause</button></div>
  <div class="flTools">
  <div class="flRoute" hidden><button data-c="atlas">Map</button><button data-c="treasure">Chests</button><button data-c="forward" class="gold">Follow trail</button><button data-c="town">Town</button></div>
  <div class="flTurn" hidden><button data-c="pick0">Rush</button><button data-c="pick1">Brace</button><button data-c="pick2">Feint</button><button data-c="town">Town</button></div>
  <div class="flTown">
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
 const journal=$(pane,'.flAtlas'),trailBar=$(pane,'.flRoute'),chart=$(pane,'.flChart')
 let trip=null,meeting=null,fieldActors=[],companion=null,ally=null,paired=0,bond=0,turn=false,round=null,section=0
 data.clears??={};data.trips??={}
 data.pets=Array.isArray(data.pets)?data.pets.filter(i=>lightNames[i]):[]
 const pet=()=>data.pets.includes(data.partner)?data.partner:null
 function stash(){
  if(trip&&!f&&ready){trip.pos={x:p.x,z:p.z};checkpoint(trip,data,p);save(data)}
 }
 function storeTrail(){
  checkpoint(trip,data,trip.pos);save(data)
 }
 function walkHint(){
  if(!trip)return 'Explore First Light'
  const n=nextStep(trip)
  return n.type==='fight'?'Approach '+n.name+' to battle':n.type==='exit'?'Trail clear · Walk to the waystone':n.name
 }
 function atlas(tab=trip?.vault?1:0){
  if(f||!ready)return
  section=tab;stash()
  const hero=+choice.value,number=Array.from({length:12},(_,i)=>i+1).filter(i=>wins.has(i)).length
  const items=tab?gates:regions
  const rows=items.map(([name,theme,foes],i)=>{
   const id=i+(tab?offset:0),key=slot(id,hero),complete=data.clears[key],open=unlock(id,hero,data)
   const status=complete?'✓ Cleared':!open?(tab?'Clear '+items[i-1][0]+' first':'Clear canyon + 12 bosses ('+number+'/12)'):data.trips[key]?.done?.length?'Continue':(foes.length?foes.length+' battles':'Peaceful')
   return '<button data-c="area'+id+'" class="flPlace '+theme+'" '+(open?'':'disabled')+'><b>'+(tab?(i+1)+' · ':'')+name+'</b><small>'+status+'</small></button>'
  }).join('')
  const options=data.pets.map(i=>'<option value="'+i+'" '+(pet()===i?'selected':'')+'>'+lightNames[i]+' · '+styles[i%3]+'</option>').join('')
  dialog('Journey map','<nav><button data-c="world" aria-pressed="'+!tab+'">Wilds</button><button data-c="vaults" aria-pressed="'+!!tab+'">Sanctuaries</button></nav>'+
   '<p>'+(tab?heroes[hero][0]+' · Light the beacon and defeat each guardian.':'Walk near a creature to start a fight.')+'</p><section class="flRoutes">'+rows+'</section>'+
   '<section class="flPrefs"><label>Combat<select aria-label="Battle style" data-pref="style"><option value="live">Real time</option><option value="turn" '+(data.turn?'selected':'')+'>Turn based</option></select></label>'+
   '<label>Pet of the Light<select aria-label="Travelling companion" data-pref="pet"><option value="">'+(options?'Travel alone':'Win a trail fight')+'</option>'+options+'</select></label></section>',
   [...(trip?[['town','First Light']]:[]),['resume','Close']])
  result.classList.add('flJournal')
  result.scrollTop=0
 }
 on(result,'change',e=>{
  const el=e.target
  if(el.dataset.pref==='style')data.turn=el.value==='turn'
  else if(el.dataset.pref==='pet'){
   data.partner=el.value===''?null:+el.value
   if(trip){save(data);start();return}
  }else return
  save(data)
 })
 function depart(id,replay=false){
  const hero=+choice.value
  if(!unlock(id,hero,data))return
  const key=slot(id,hero)
  if(!replay&&data.clears[key]){
   dialog(areas[id][0],'<p>This route is clear. Replay resets encounters and chests for this visit. Your unlocks stay saved.</p>',[['again'+id,'Replay'],['visit'+id,'Explore'],['world','Map']])
   return
  }
  openRoute(id,replay)
 }
 function openRoute(id,replay){
  const hero=+choice.value,key=slot(id,hero)
  if(replay)delete data.trips[key]
  trip=makeTrip(id,hero,data.trips[key])
  meeting=null;start()
 }
 function chartTrip(){
  if(!trip||f)return
  const z=n=>n.z-trip.end.z+4
  chart.setAttribute('viewBox','-18 0 36 '+(8-trip.end.z))
  chart.innerHTML=trip.edges.map(([a,b])=>'<line stroke="#ab9771" stroke-width="1.7" x1="'+a.x+'" y1="'+z(a)+'" x2="'+b.x+'" y2="'+z(b)+'"/>').join('')+
   trip.nodes.map(n=>'<circle cx="'+n.x+'" cy="'+z(n)+'" r="1.93" fill="'+(!pending(trip,n)?'#668682':n.type==='fight'?'#ff7868':n.type==='seal'?'#5bdfff':'#ffcf63')+'"/>').join('')+
   '<circle fill="white" stroke="#153852" stroke-width=".6" r="1.74"/>'
  const found=bonus(trip)/5
  text(ui('treasure'),'Chests '+found+'/'+trip.chests)
  ui('treasure').disabled=found===trip.chests
  text(ui('forward'),nextStep(trip)===trip.end?'Waystone':'Follow trail')
 }
 function travelTo(n){
  if(!n)return
  route=hike(trip,p,n)
  showStatus('Walking to '+n.name)
 }
 function clearParty(){
  for(const a of fieldActors)dispose(a.model)
  fieldActors=[];dispose(companion);companion=null;ally=null
 }
 async function showCreature(n,version){
  let model
  try{model=await loadActor(resolve(cast,'m'+n.foe))}catch{return}
  if(version!==session){dispose(model);return}
  model.visual.scale.setScalar(1.64/model.entry.height)
  model.visual.position.set(n.x,.1,n.z)
  scene.add(model.visual);fieldActors.push({model,n})
 }
 function fieldPins(){
  pins.replaceChildren()
  for(const n of trip.nodes){
   if(!pending(trip,n))continue
   const b=document.createElement('button')
   b.dataset.c='walk'+n.index;b.dataset.kind=n.type
   b.textContent=n.name;pins.append(b)
  }
  chartTrip()
 }
 function fieldTick(dt){
  const dot=chart.lastElementChild
  dot.setAttribute('cx',p.x);dot.setAttribute('cy',p.z-trip.end.z+4)
  for(const {model,n} of fieldActors){
   model.visual.visible=dist(n,p)<22
   if(!model.visual.visible)continue
   pose(model,{...n,hp:1,yaw:Math.atan2(p.x-n.x,p.z-n.z)},dt,false)
  }
  for(const pin of pins.children){
   const n=trip.nodes[+pin.dataset.c.slice(4)]
   const [x,y]=project(n,n.type==='exit'?4.6:2.45)
   pin.hidden=x<27||x>map.clientWidth-27||y<40||y>map.clientHeight-54
   pin.style.left=Math.max(72,Math.min(map.clientWidth-72,x))+'px';pin.style.top=y+'px'
  }
 }
 function exploreMove(dx,dz){
  const q={x:p.x+dx,z:p.z+dz}
  if(walkable(trip,q)){p.x=q.x;p.z=q.z}
  else if(walkable(trip,{x:q.x,z:p.z}))p.x=q.x
  else if(walkable(trip,{x:p.x,z:q.z}))p.z=q.z
  else if(route.length)route=[]
 }
 function checkStep(){
  const n=trigger(trip,p)
  if(!n)return
  if(n.locked){
   if(nextStep(trip)===route.at(-1))return
   showStatus('First · '+n.locked.name);return
  }
  resetInput()
  if(n.type==='fight'){
   meeting=n;trip.pos={x:p.x,z:p.z};storeTrail()
   start(n.foe);return
  }
  if(n.type==='exit'){
   stash()
   const id=trip.id+1,go=id!==offset&&unlock(id,trip.hero,data)
   dialog(trip.name,'<p>Route complete · '+bonus(trip)/5+' of '+trip.chests+' chests</p>',
    [...(go?[['area'+id,'Travel to '+areas[id][0]]]:[]),['atlas','Journey map'],['resume','Stay']])
   return
  }
  finishNode(trip,n);trip.pos={x:p.x,z:p.z};storeTrail()
  flashText=n.type==='chest'?'Dove chest · +5 max HP here':n.type==='seal'?'Beacon lit · Guardian ready':n.name
  play('heal');start()
 }
 let flashText=''
 function restorePet(){
  if(!trip||f.hp>0||data.pets.includes(f.id))return ''
  data.pets.push(f.id)
  if(data.pets.length===1)data.partner=f.id
  return '<p>Pet of the Light · '+lightNames[f.id]+' joined you.</p>'
 }
 function boost(value){
  if(!companion)return
  bond=Math.min(3,bond+value)
  text(ui('pair'),bond===3?'United strike':(turn?styles[pet()%3]+' · ':'')+'Bond '+bond+'/3')
  ui('pair').disabled=bond<3
 }
 function combined(){
  if(!companion||bond<3||p.action||paired>0||!f||!f.hp||over||suspended)return
  paired=.87;bond=0;boost(0)
  p.yaw=Math.atan2(f.x-p.x,f.z-p.z)
  p.action={key:'attack-2',duration:.87,age:0,damage:46,color:0xffdb65,contact:.43,reach:18,ranged:true,hit:false}
  if(turn)round={hit:46,cost:0,paid:true}
  showStatus('United strike · '+lightNames[pet()])
 }
 function partnerTick(dt){
  if(!companion||!ready)return
  paired=Math.max(0,paired-dt)
  const striking=paired>0||turn&&p.action&&round?.linked
  const x=striking?f.x-1.15:p.x+(f?Math.sign(p.x-f.x||-1)*1.26:-1.06),z=striking?f.z-1.3:p.z+(f?-1.65:1.08)
  const speed=Math.min(1,dt*(striking?13:7))
  ally.x+=(x-ally.x)*speed;ally.z+=(z-ally.z)*speed
  ally.yaw=f?Math.atan2(f.x-ally.x,f.z-ally.z):p.yaw
  ally.run=p.run&&!f
  ally.mode=striking?'strike':'idle'
  pose(companion,ally,dt,false);companion.follow(elapsed*1000,-1,0,reduced.matches)
 }
 function turnPick(i){
  if(!turn||!f||p.action||over||suspended||!ready)return
  round=turnStart(p,f,i,pet())
  boost(round.charge)
  showStatus((round.win?'Counter':round.tie?'Clash':'Outplayed')+(round.linked?' · Pet assist':''))
 }
 function turnControls(dt){
  if(p.action)turnTick(p,f,round,dt,combatEvent)
  if(!p.action&&p.hp&&f.hp){
   const i=intent(f)
   showStatus(moves[f.id][i]+' · '+styles[i])
  }
  for(let j=0;j<3;j++)ui('pick'+j).disabled=!!p.action
 }
 const follow=V(0,0,1),ray=new T.Raycaster(),floor=new T.Plane(V(0,1,0),0)
 const clean=()=>{
  if(closed)return
  stash();clearParty();closed=true;session++;observer.disconnect();input.abort();cancelAnimationFrame(raf)
  dispose(actor);dispose(enemy);zone?.dispose();trail.dispose();fx.dispose();sun.shadow.dispose()
  library.dispose();renderer?.dispose();renderer?.domElement.remove()
 }
 const observer=new MutationObserver(()=>{if(!pane.isConnected)clean()})
 observer.observe(host,{childList:true})
 function finish(to){clean();back(to)}
 function resetInput(){keys.clear();auto=false;pressGuard=false;if(p)p.guard=false;route=[];destination=null}
 function dialog(title,body,buttons){
  result.classList.remove('flJournal')
  showStatus('');hint.hidden=true
  resetInput();suspended=true;result.hidden=false;ui('pause').hidden=true
  result.innerHTML='<h2>'+title+'</h2>'+body+'<div>'+buttons.map(([key,label],i)=>'<button data-c="'+key+'" class="'+(i?'':'gold')+'">'+label+'</button>').join('')+'</div>'
 }
 function resume(){
  if(!f)showStatus(walkHint())
  suspended=false;result.hidden=true;hint.hidden=!hint.textContent;ui('pause').hidden=!f;prev=performance.now()
 }
 function problem(){
  ready=false
  dialog('First Light could not load','<p>Check your connection and WebGL support. Card battles are still available from the lobby.</p>',[['back','Return to lobby']])
 }
 function pause(){
  if(!ready||over||suspended)return
  dialog('Paused',turn?'<p>Brace counters Rush. Feint counters Brace. Rush counters Feint. Match your pet’s move to attack together.</p>':'<p>Red marks the enemy’s reach. Dodge out, then attack when the opening appears.</p>',[['resume','Resume'],['town','Return to town']])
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
  if(!ready)return
  if(id==='resume'){resume();return}
  if(id==='pause'){pause();return}
  if(id==='town'){stash();trip=null;meeting=null;start();return}
  if(id==='atlas'){atlas();return}
  if(id==='world'||id==='vaults'){atlas(id==='world'?0:1);return}
  if(id.startsWith('area')){depart(+id.slice(4));return}
  if(id.startsWith('again')){depart(+id.slice(5),true);return}
  if(id.startsWith('visit')){openRoute(+id.slice(5),false);return}
  if(id==='return'){meeting=null;start();return}
  if(id==='start'){start(+$(result,'select').value);return}
  if(id==='next'){start(foes[(foes.indexOf(f.id)+1)%foes.length]);return}
  if(id==='retry'){start(f.id,f.practice);return}
  if(!ready||suspended)return
  if(f&&id==='pair')combined()
  else if(f&&id.startsWith('pick'))turnPick(+id.slice(4))
  else if(f&&!turn)act(id)
  else if(trip&&!f){
   if(id==='forward')travelTo(nextStep(trip))
   if(id==='treasure')travelTo(trip.nodes.filter(n=>n.type==='chest'&&pending(trip,n)).sort((a,b)=>dist(a,p)-dist(b,p))[0])
   if(id.startsWith('walk'))travelTo(trip.nodes[+id.slice(4)])
  }else if(!f)go(id)
 }
 on(pane,'click',e=>{const b=e.target.closest('[data-c]');if(b)action(b.dataset.c)})
 on(window,'keydown',e=>{
  if(!ready||document.querySelector('dialog[open]')||e.target.tagName==='SELECT'||e.ctrlKey||e.metaKey||e.altKey)return
  const k=e.key.toLowerCase()
  if(k==='escape'&&f&&!over){suspended?resume():pause();return}
  if(turn&&f){if(!e.repeat&&['1','2','3'].includes(k))turnPick(+k-1);return}
  if(suspended||over||!['w','a','s','d','arrowup','arrowleft','arrowdown','arrowright',' ','j','k','l','shift'].includes(k))return
  if(k===' '&&e.target.tagName==='BUTTON'&&e.target.matches(':focus-visible'))return
  e.preventDefault();keys.add(k)
  if(!e.repeat&&f){if(k===' ')act('dodge');if(k==='j')act('strike');if(k==='l')act('skill')}
 })
 on(window,'keyup',e=>keys.delete(e.key.toLowerCase()))
 on(window,'pagehide',stash)
 on(window,'blur',()=>{stash();resetInput();if(f)pause()})
 on(document,'visibilitychange',()=>{prev=performance.now();if(document.hidden){stash();if(f)pause()}})
 on(choice,'change',()=>start(null))
 choice.value=String(id)
 async function loadActor(entry){
  const clone={...entry}
  for(const k of ['file','motionFile'])if(clone[k])clone[k]='rigs/'+clone[k]
  const a=entry.name==='Serpent'?serpent(clone):entry.name==='Gorilla'?gorilla(clone):await library.actor(clone)
  if(entry.pet){prepareCompanion(a);return a}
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
  result.classList.remove('flJournal')
  clearParty()
  // Retain active models and a small cache while travelling across biomes.
  if(library.files.size>9){
   const retired=new ModelLibrary()
   for(const [file,entry] of library.files){
    if(file===actor?.entry.file||file===enemy?.entry.file)continue
    retired.files.set(file,entry);library.files.delete(file)
   }
   retired.dispose();library.motionFiles.clear()
  }
  paired=0;bond=0;round=null;turn=!!(trip&&data.turn&&foe!=null)
  ui('pair').hidden=true;journal.hidden=true;chart.style.display='none'
  hitStop=0
  for(const label of map.querySelectorAll('.flFloat'))label.remove()
  ui('skill').textContent=roster[+choice.value][1]
  resetInput();ready=false;over=false;suspended=false;result.hidden=true
  choice.disabled=true;ui('pause').hidden=true;bar.hidden=true
  showStatus(foe==null?'Opening '+(trip?.name||'First Light')+'…':'Preparing '+petName(foe)+'…')
  const hero=+choice.value
  p=fighter(cast,hero);f=foe==null?null:encounter(cast,foe,training)
  if(trip){
   p.hp=p.max=100+bonus(trip)
   if(!f){p.x=trip.pos.x;p.z=trip.pos.z}
  }
  if(f){
   p.x=-4;p.z=.55;f.x=4;f.z=-.55
   p.yaw=Math.atan2(8,-1.1);f.yaw=p.yaw-Math.PI;if(!trip)selected=foe
   if(turn){p.x=-1.54;f.x=1.54;f.mode='idle'}
  }
  data.hero=hero;save(data)
  const wanted=trip?trip.key+'-'+n:f?'arena':'town'
  if(activeName!==wanted){
   if(zone){scene.remove(zone.root);zone.dispose()}
   zone=city(!!f,trip);scene.add(zone.root);activeName=wanted
  }
  dispose(enemy);enemy=null
  if(actor?.entry.id!==hero){dispose(actor);actor=null}
  pins.replaceChildren()
  if(trip&&!f)fieldPins()
  if(!trip&&!f)for(const place of stops){
   const b=document.createElement('button');b.dataset.c=place.id;b.textContent=place.name;pins.append(b)
  }
  $(pane,'.flTown').hidden=!!f||!!trip;$(pane,'.flBattle').hidden=!f||turn
  $(pane,'.flTurn').hidden=!turn;trailBar.hidden=!trip||!!f
  text($(pane,'.flTop strong'),trip?trip.name:f?training?'Training yard':'First Light • Wilds':'First Light')
  text($(pane,'.flTools small'),turn?'Brace beats Rush · Feint beats Brace · Rush beats Feint':trip&&!f?'Walk near enemies to battle · Each chest gives +5 HP on this route':f?'Tap the ground to move  ·  J attack  ·  K guard  ·  Space dodge  ·  L skill':'Tap a path or landmark to walk  ·  WASD or arrow keys  ·  Shift to run')
  layout();follow.set(!f&&trip?p.x:0,f?1.24:0,f?0:trip?p.z-3:2);trail.update({},0,0,true)
  try{
   if(!actor){const next=await loadActor(p.entry);if(n!==session){dispose(next);return}actor=next;scene.add(actor.visual)}
   if(f){const next=await loadActor(f.entry);if(n!==session){dispose(next);return}enemy=next;enemy.visual.scale.setScalar(({0:.82,1:.87,5:.86,6:.86,18:.93})[foe]||1);scene.add(enemy.visual)}
   actor.visual.rotation.y=p.yaw
   choice.disabled=!!f||!!trip;choice.hidden=!!f||!!trip;bar.hidden=!f;ui('pause').hidden=!f
   if(trip&&pet()!=null){
    const next=await loadActor(resolve(cast,'p'+pet()))
    if(n!==session){dispose(next);return}
    companion=next;companion.visual.scale.setScalar(1.28/next.entry.height)
    scene.add(next.visual)
    ui('pair').title=lightNames[pet()]+' · '+styles[pet()%3]
    ally={x:p.x-1,z:p.z-1,hp:1,attack:{name:moves[pet()][0]}}
    if(f){ui('pair').hidden=false;boost(0)}
   }
   if(!f&&trip){
    chart.style.display='block';chart.removeAttribute('hidden')
    for(const point of trip.nodes)if(point.type==='fight'&&pending(trip,point))showCreature(point,n)
   }
   journal.hidden=!!f||!!trip
   if(f){meters[0].max=p.max;meters[1].max=f.max;enemy.visual.rotation.y=f.yaw}
   showStatus(f?'Approach or attack · watch for red':flashText||walkHint());flashText=''
   if(f){text(labels[0],p.name+' · '+p.hp+'/'+p.max);text(labels[1],f.name+' · '+f.hp+'/'+f.max);meters[0].value=p.hp;meters[1].value=f.hp}
   if(turn)turnControls(0)
   ready=true;prev=performance.now()
  }catch(err){if(n===session){console.warn('Adventure model',err.message);problem()}}
 }
 function tap(e){
  if(suspended||!ready||over||turn)return
  const b=renderer.domElement.getBoundingClientRect()
  ray.setFromCamera({x:2*(e.clientX-b.left)/b.width-1,y:1-2*(e.clientY-b.top)/b.height},camera)
  const hit=ray.ray.intersectPlane(floor,V());if(!hit)return
  if(f&&dist(f,hit)<1.42){act('strike');return}
  auto=false;pressGuard=false;destination=null
  if(f){
   const k=Math.max(1,Math.hypot(hit.x,hit.z)/8.12)
   route=[{x:hit.x/k,z:hit.z/k}]
  }else{
   if(trip){route=hike(trip,p,hit);showStatus(walkHint());return}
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
  if(!turn&&['guard','evade','hit','arrow'].includes(kind)&&!paired)boost(1)
  if(kind==='miss'||kind==='evade')return
  play(({guard:'ward',arrow:'bow',heal:'heal',hurt:'quake'})[kind]||'blade')
  fx.fire(target.x,target.z,color,kind==='arrow'?{x:p.x,z:p.z}:null)
  if(!reduced.matches&&!turn)hitStop=.046
 }
 function endRound(){
  over=true;resetInput();ui('pause').hidden=true
  if(f.hp<=0&&!f.practice&&foes.includes(f.id)){wins.add(f.id);data.wins=[...wins];save(data)}
  let welcome=''
  if(trip&&f.hp<=0){
   finishNode(trip,meeting);trip.pos={x:meeting.x,z:meeting.z}
   welcome=restorePet();storeTrail()
  }
  showStatus(f.hp?'Return to First Light':f.name+' defeated')
  const n=session
  setTimeout(()=>{
   if(n!==session||closed)return
   const won=f.hp<=0
   if(trip){
    dialog(won?'Victory':'Defeated','<p>'+p.name+' · '+f.name+'</p>'+welcome+
     (won&&nextStep(trip)===trip.end?'<p>'+trip.name+' cleared · Waystone unlocked</p>':''),
     [...(won?[['return','Continue trail']]:[['retry','Try again']]),['town','First Light']])
    return
   }
   dialog(won?'Victory':'Party defeated','<p>'+p.name+' · '+f.name+'</p><p>'+(f.practice?'Training encounter':wins.size+' of '+foes.length+' opponents defeated')+'</p>',
    [...(won?[['next','Next fight']]:[]),['retry','Fight again'],['town','First Light']])
  },1100)
 }
 function controls(dt){
  if(!ready||over||suspended)return
  const dir=steer(),manual=dir.x||dir.z
  if(manual){route=[];auto=false;destination=null}
  if(f&&!turn){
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
    if(trip&&!f)exploreMove(step*dx/d,step*dz/d)
    else travel(p,step*dx/d,step*dz/d,!!f)
    p.yaw=Math.atan2(dx,dz);p.run=true
   }
   if(target&&!auto&&dist(p,target)<.12){
    route.shift()
    if(!route.length&&destination){
     const stop=destination;destination=null
     if(dist(p,stop)<1.15){visit(stop.id);return}
    }
   }
  }
  if(trip&&!f&&p.run){checkStep();return}
  if(f){
   if(!p.run&&!p.action)p.yaw=Math.atan2(f.x-p.x,f.z-p.z)
   if(turn)turnControls(dt)
   else advance(p,f,dt,combatEvent)
   if(!p.hp||!f.hp)endRound()
   else if(!turn){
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
  const delta=Math.max(0,(now-prev)/1000);prev=now
  if(suspended||document.hidden||document.querySelector('dialog[open]'))return
  // Short simulation steps preserve proximity triggers even when frames are far apart.
  // Limit catch-up on live attacks so a player can still react to a warning.
  const frame=Math.min(turn ? .45 : f ? .14 : route.length ? .56 : .19,delta)
  const dt=Math.max(0,frame-hitStop)
  hitStop=Math.max(0,hitStop-frame)
  if(!dt)return
  elapsed+=dt
  const version=session
  for(let left=dt;left>1e-6;left-=.04){
   controls(Math.min(.04,left))
   if(closed||suspended||session!==version)return
   if(over)break
  }
  if(!zone)return
  if(!reduced.matches)zone.animate(elapsed)
  if(ready){
   partnerTick(dt)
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
  }else if(trip)follow.lerp(V(p.x,0,p.z-3),1-Math.exp(-dt*7))
  else follow.lerp(V(p.x*.73,0,p.z*.73-1.85),1-Math.exp(-dt*5))
  camera.position.set(follow.x,f?14.3:18,follow.z+20);camera.lookAt(follow)
  camera.updateMatrixWorld()
  if(trip&&!f&&ready)fieldTick(dt)
  if(!trip&&!f)for(let i=0;i<stops.length;i++){
   const pos=stops[i],pin=pins.children[i]
   if(!pin)continue
   const [x,y]=project(pos,2.32)
   pin.hidden=x<36||x>map.clientWidth-36||y<48||y>map.clientHeight-30
   pin.style.left=x+'px';pin.style.top=y+'px'
  }
  if(trip&&!f){
   sun.position.set(follow.x-14,25,follow.z+12);sun.target.position.copy(follow);sun.target.updateMatrixWorld()
  }else if(sun.target.position.lengthSq()){
   sun.position.set(-14,25,12);sun.target.position.set(0,0,0);sun.target.updateMatrixWorld()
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

export {pose,dispose,effects}
