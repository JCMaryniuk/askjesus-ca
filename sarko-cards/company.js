import {THREE as T,ModelLibrary} from './rigs/engine.js'
import {resolve} from './battle-cast.js'
import {gorilla,serpent,ribbon} from './battle-art.js'
import {pose,dispose,prepareCompanion,effects} from './adventure.js?v=fields1'
import {scenery,paint,signals} from './wild-art.js'
import {roster} from './field-combat.js'
import {play} from './effects.js?v=town3'
import {hike,inside as walkable,project,trigger,finishNode,nextStep,distance as length,patrol,stalk} from './wild.js'
import {lightNames} from './tactics.js'
import {petName} from './game.js'
import {actions as moveset,blockRate,dodgeNeed,title,bookKey,roads,unique,full,newBook,loadBook,fromTable,chapter,trailFor,live,fightFor,cue,plan,contact,aim,settle,recordWin,advanceBook} from './company-rules.js?v=actions1'

import {connect,sharedBook,readSaved} from './company-link.js'
import {haven,blessings,openChest,switchTrail,defense} from './company-rules.js?v=actions1'
const $=(el,sel)=>el.querySelector(sel)
const button=(id,label,cls='',off=false)=>'<button data-party="'+id+'" class="'+cls+'" '+(off?'disabled':'')+'>'+label+'</button>'
const V=(...v)=>new T.Vector3(...v)
const still=matchMedia('(prefers-reduced-motion:reduce)')
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
const names=ids=>ids.map(title).join(' · ')
const direction=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z)
export function company(host,api){
 const root=document.createElement('section')
 root.className='cp';root.setAttribute('aria-label','Four-hero campaign')
 host.replaceChildren(root)
 const ctrl=new AbortController(),on=(el,k,fn)=>el.addEventListener(k,fn,{signal:ctrl.signal})
 const observer=new MutationObserver(()=>{if(!root.isConnected)shutdown()})
 observer.observe(host,{childList:true})
 let saved=loadBook(),ids=[0,4,5,7],difficulty='Easy',s=null,t,b,phase='setup',version=0,closed=false
 let stage,field,tools,hint,cover,top,rosterEl,actions,strip,sky,scene,camera,renderer,lib,fx,trail,zone,sun,cast,resize,raf,last=0,time=0
 let player,party=[],foes=[],pet=null,path=[],keys=new Set(),line=[],order=null,focusRing,targetRing,notice=0
 let ground,props,groundId,pins,alarm=false,dash=0,drag=null
 const actors=new Map(),pointer=new T.Raycaster(),floor=new T.Plane(V(0,1,0),0)
 const squad=()=>s.ids.map((id,i)=>({id,i,hero:true,name:title(id),hp:s.hp[i],max:full(s,id)}))
 let link=null,net=null,localSeat=0,netSeq=-1,netArea=-1,netView='',booting=false,loadingField=false,playing=false
 let steering='',sentAt=0,gateNotice=false
 const mine=()=>link?.local?localSeat:net?.me??0
 const send=(op,data)=>link?.send(op,data,mine())
 const info=()=>blessings(s).length?'<p>Fruit of the Spirit<br>'+blessings(s).join('<br>')+'</p>':''
 function together(){
  const prev=readSaved(),book=readSaved(sharedBook)
  root.innerHTML='<section class="cpSetup cpSocial"><header>'+button('back','‹ Party')+'<strong>Explore together</strong></header>'+
    '<h2>One company, four heroes</h2><p>Roam on your own. When one hero meets an enemy or reaches a main quest, everyone joins in.</p>'+
    '<div class="cpPick">'+ids.map(id=>button('back',api.face(id)+title(id))).join('')+'</div>'+
    '<p>'+difficulty+' · Change your four heroes on the party screen.</p>'+
    (prev?.id?button('reconnect','Rejoin '+prev.id,'cpStart gold'):'')+
    button('host','Host online','cpStart gold')+
    '<div class="cpJoin"><input aria-label="Company code" maxlength="8" placeholder="Company code" autocomplete="off" autocapitalize="characters">'+button('join','Join')+'</div>'+
    '<p>Share one device by tapping a portrait to switch explorers. Each hero keeps their own position. Pass controls for battle orders.</p>'+
    button('local','Play on one device','cpStart')+
    (book&&!book.finished?button('restore','Continue together here · '+chapter(book).name,'cpStart'):'')+
    '<small>Separate from your solo save. Online rooms stay open for one hour of inactivity.</small></section>'
 }
 function connectParty(options){
  root.innerHTML='<section class="cpSetup"><p>Finding the company…</p>'+button('home','Back to lobby')+'</section>'
  link=connect(options,api,syncParty,message=>{
   if(closed)return
   if(!booting){link=null;together();api.toast(message)}
   else modal('Connection closed','<p>'+message+'</p>',[['home','Leave']])
  })
 }
 function lobby(data){
  const mark=JSON.stringify([data.members,data.me,data.host])
  if(mark===netView)return
  netView=mark
  root.innerHTML='<section class="cpSetup cpSocial"><header>'+button('leave','‹ Leave')+'<strong>Online company</strong></header>'+
   '<small>Share this company code</small><h2 class="cpCode">'+data.id+'</h2>'+button('copy','Copy code')+
   '<p>Friends can join from Play Campaign → Explore together. Choose an open hero below.</p>'+
   '<div class="cpPick">'+s.ids.map((id,i)=>button('swap'+i,api.face(id)+title(id)+'<small>'+(i===data.me?'You':data.members.includes(i)?'Joined':'Open')+'</small>',i===data.me?'chosen':'',data.members.includes(i))).join('')+'</div>'+
   '<p>'+data.members.length+' / 4 online · '+s.difficulty+'<br>Heroes without a player will follow and fight automatically.</p>'+
   (data.host?button('startRoom','Start exploring','cpStart gold'):'<small>Waiting for the host to begin</small>')+'</section>'
 }
 function syncParty(data){
  if(closed)return
  net=data
  if(data.mode==='lobby'){s=data.s;lobby(data);return}
  if(!booting){booting=true;launch(data.s).catch(error);return}
  if(!cast||loadingField||playing)return
  applyParty()
 }
 async function changeField(){
  loadingField=true;netArea=net.area;netSeq=-1
  try{await enter()}catch(e){error(e);return}
  loadingField=false
  if(!closed)applyParty()
 }
 function applyParty(){
  const d=net,mode=d.mode
  if(mode!=='road'&&mode!=='end'&&netArea!==d.area){s=d.s;changeField();return}
  const fresh=netSeq!==d.seq
  s=d.s;s.lead=mine()
  if(fresh){
   api.closeReader();stop();hide();netSeq=d.seq;netView='';steering='';gateNotice=false
   if(mode==='road'){
    phase='result'
    modal('Choose a road','<p>The first choice takes the whole party down that road.</p>',roads[s.step].map(([name,desc],i)=>['road'+i,name+' · '+desc]));return
   }
   if(mode==='end'){phase='result';modal('First Light restored','<p>17 chapters complete · '+names(s.ids)+'</p>',[['ending','Read the ending'],['home','Lobby']]);return}
   if(mode==='fight'||mode==='replay'){
    const state=structuredClone(mode==='fight'?d.b:d.round.before)
    startBattle(state.focus,state)
    if(mode==='replay'){
     const unit=i=>i==null?null:i<4?party[i]:foes[i-4]
     playing=true
     order={active:[],delay:0,events:d.round.queue.map(e=>({...e,source:unit(e.source),target:unit(e.target)})),united:d.round.united,label:'Company defense'}
     for(const el of actions.querySelectorAll('button'))el.disabled=true
     tell(order.united?'United strike':'The company acts together')
     return
    }
   }
   if(mode==='walk'){t=trailFor(s);walk();snapPositions();gateNotice=!!t.gate&&length(player,t.gate)<1.8;routeControls()}
   if(mode==='story'){phase='waiting';api.read(s.step);return}
  }
  if(mode==='walk'){
   if(d.members.join()!==netView){netView=d.members.join();drawParty()}
   return
  }
  if(['road','end','replay'].includes(mode))return
  if(mode==='story'&&document.querySelector('dialog[open]'))return
  const mark=JSON.stringify([d.ready,d.picked,d.members,d.seconds])
  if(mark===netView)return
  netView=mark
  if(mode==='fight'){
   if(link.local){
    const j=party.findIndex(h=>h.hp&&!d.picked[h.i])
    if(j>=0)localSeat=j
   }
   b.lead=mine()
   if(cover.hidden)commands()
   return
  }
  phase='waiting'
  const ready=d.ready.includes(mine())
  const [heading,body,action]={
   story:['Ready to explore?',chapter(s).label,'Ready'],
   gather:['Regroup',t.name,'Explore'],
   gate:[haven(s).name,d.message,'Enter together'],
   exit:[s.den?'Back to the trail':t.end.name,d.message,s.den?'Return together':s.step===10?'Finish together':'Next chapter'],
   view:['Main quest',d.message,'Continue'],
   chest:['Fruit of the Spirit',d.message+'<br>'+d.chest,'Collect together'],
   won:[s.den?'Elite tamed':'Victory',d.message+(s.den?' · '+lightNames[s.partner]:''),'Continue together'],
   lost:['Regroup','The party can try again from the trail.','Regroup']
  }[mode]||[]
  if(!heading)return
  const count=d.members.filter(i=>d.ready.includes(i)).length
  modal(heading,'<p>'+body+'</p>'+(link.local?'':'<small>'+count+' / '+d.members.length+' ready'+(ready?' · Waiting for friends':'')+'</small>'),
   [...(ready?[]:[['ready',action]]),['home','Leave']])
 }
 function snapPositions(){
  if(!net||!player)return
  for(const [i,h] of party.entries())Object.assign(h,net.actors[i])
  for(const [i,m] of foes.entries())Object.assign(m,net.mobs[i])
  Object.assign(player,net.actors[mine()])
 }
 function sharedWalk(dt){
  if(net.mode!=='walk')return
  let x=Number(keys.has('d')||keys.has('arrowright'))-Number(keys.has('a')||keys.has('arrowleft'))
  let z=Number(keys.has('s')||keys.has('arrowdown'))-Number(keys.has('w')||keys.has('arrowup'))
  if(drag?.joy){x=drag.joy.x;z=drag.joy.z}
  if(x||z){
   const d=Math.hypot(x,z),now=performance.now()
   if(!steering||now-sentAt>155){send('steer',{x:x/d*5,z:z/d*5});steering='yes';sentAt=now}
  }else if(steering){send('stop');steering=''}
  function follow(h,p){
   if(!p)return
   const d=length(h,p),f=d>5?1:1-Math.exp(-dt*(link.local?26:13))
   h.x+=(p.x-h.x)*f;h.z+=(p.z-h.z)*f
   h.yaw=p.yaw;h.run=d>.08||p.run;h.modeAI=p.modeAI;h.strolling=p.strolling
  }
  party.forEach((h,i)=>follow(h,net.actors[i]))
  foes.forEach((m,i)=>follow(m,net.mobs[i]))
  const me=party[mine()]
  Object.assign(player,{x:me.x,z:me.z,yaw:me.yaw})
  if(pet)follow(pet,{x:me.x+.88,z:me.z+1.5,yaw:me.yaw,run:me.run})
  if(path.length&&length(player,path[0])<.45)path=[]
  const danger=foes.some(m=>m.modeAI!=='patrol')
  if(alarm!==danger){alarm=danger;hint.classList.toggle('danger',alarm);tell(prompt())}
  if(notice>0&&(notice-=dt)<=0)tell(prompt())
  gateCheck()
 }
 function gateCheck(){
  if(!t.gate)return
  const near=length(player,t.gate)<1.8
  if(!near){gateNotice=false;return}
  if(gateNotice)return
  gateNotice=true
  if(link)send('stop')
  const h=haven(s),ok=link?net.keeper!=null:api.levels()[h.skill]>=h.need
  const detail=ok?(link?title(s.ids[net.keeper])+' can open this path.':'The way is open.'):'Train in Life skills from the lobby. Any party member can unlock the path.'
  modal(h.name,'<p>'+h.requirement+' · '+detail+'</p><p>Two Fruits of the Spirit'+(h.elite!=null?' · Defeat the elite '+petName(h.elite)+' to tame it.':'')+'</p>',[...(ok?[['unlock','Enter hidden area']]:[]),['stay','Back']])
 }
 function secrets(){
  const h=haven(s)
  modal(s.den?h.name:'Hidden path · '+h.name,'<p>'+h.requirement+' · '+(h.elite==null?'Fruit chest':'Fruit chest and elite '+petName(h.elite))+'</p>'+info(),
    s.den?[['return','Return to trail'],['stay','Keep exploring']]:[['seek','Walk to the entrance'],['stay','Back']])
 }
 function save(){
  if(!s||link)return
  if(t&&player&&phase==='walk'){t.pos={x:player.x,z:player.z};s.trail={open:1,pos:t.pos,done:[...t.done]}}
  try{localStorage.setItem(bookKey,JSON.stringify(s));saved=s}
  catch{api.toast('Device storage is unavailable. Keep this tab open to continue.')}
 }
 function shutdown(){
  if(closed)return
  save();link?.close();closed=true;version++;ctrl.abort();observer.disconnect();cancelAnimationFrame(raf)
  resize?.disconnect()
  for(const model of actors.values())dispose(model)
  actors.clear();zone?.dispose();lib?.dispose();trail?.dispose();fx?.dispose();sun?.shadow.dispose()
  for(const obj of [focusRing,targetRing])if(obj){obj.geometry.dispose();obj.material.dispose()}
  ground?.dispose();props?.dispose();renderer?.dispose()
 }
 function setup(){
  const pick=Array.from({length:8},(_,i)=>button('member'+i,api.face(i)+'<span>'+title(i)+'</span><i>'+(ids.includes(i)?'✓':'')+'</i>',ids.includes(i)?'chosen':'',i===0)).join('')
  const old=api.legacy?'<div class="cpOld"><b>Saved card battle · '+chapter(fromTable(api.legacy.state)).name+'</b><small>Bring your party to the start of this encounter. Cards and equipment stay at the table.</small>'+button('import','Continue in 3D','gold')+button('legacy','Resume card table')+'</div>':''
  root.innerHTML='<section class="cpSetup"><header>'+button('home','‹ Lobby')+'<b>Journey Toward the Light</b></header>'+
   button('together','Explore together · Local or online','cpStart cpTogether',!unique(ids))+
   (saved?button('resume','<strong>'+(saved.finished?'Revisit the City of Light':'Continue · '+chapter(saved).name)+'</strong><small>'+names(saved.ids)+'</small>','cpContinue gold'):'')+old+
   '<div class="cpPickHeading"><h2>'+(saved?'New campaign':'Choose your company')+'</h2><b>'+ids.length+' / 4</b></div>'+
   '<p>Sarko leads the journey. Tap a companion to swap them out.</p><div class="cpPick">'+pick+'</div>'+
   '<div class="cpLevels">'+['Easy','Medium','Hard'].map(x=>button(x,x,x===difficulty?'chosen':'')).join('')+'</div>'+
   button('begin',ids.length===4?(saved?'Start new campaign':'Begin campaign'):'Choose '+(4-ids.length)+' more','cpStart gold',!unique(ids))+
   '<small>17 chapters · Four heroes · Saved on this device</small></section>'
 }
 function tell(msg,seconds=0){
  if(hint.textContent!==msg)hint.textContent=msg
  notice=seconds
 }
 function stop(){keys.clear();path=[];drag=null;dash=0}
 function modal(label,body,buttons){
  stop();cover.hidden=false
  cover.innerHTML='<div><h2>'+label+'</h2>'+body+'<footer>'+buttons.map(([a,v],i)=>button(a,v,i===0?'gold':'')).join('')+'</footer></div>'
 }
 function hide(){cover.hidden=true;last=performance.now()}
 function showBook(){
  stop();hide();api.read(s.step)
  s.read=s.step;save()
 }
 function error(e){
  if(closed)return
  console.warn('Company scene',e.message)
  modal('The company could not load','<p>Check your connection and WebGL support. Your checkpoint is saved.</p>',[['home','Back to lobby']])
 }
 async function launch(state){
  if(!link&&saved&&state!==saved&&!confirm('Replace the current four-hero campaign on this device?'))return
  s=state;phase='loading';save()
  root.innerHTML='<header>'+button('home','‹ Lobby')+'<strong></strong>'+button('menu','Menu')+'</header>'+
   '<section class="cpView"><div class="cpEnemies"></div><div class="cpHint" role="status">Gathering four heroes…</div><div class="cpCover" hidden></div></section>'+
   '<footer class="cpTools"><div class="cpParty"></div><div class="cpActions"></div><small></small></footer>'
  field=$(root,'.cpView');hint=$(root,'.cpHint');cover=$(root,'.cpCover');top=$(root,'header strong')
  rosterEl=$(root,'.cpParty');tools=$(root,'.cpTools small');actions=$(root,'.cpActions');strip=$(root,'.cpEnemies')
  renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'})
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
  field.prepend(renderer.domElement);pins=signals(field)
  scene=new T.Scene();scene.background=new T.Color(0x17233a)
  camera=new T.OrthographicCamera(-10,10,8,-8,.1,120)
  lib=new ModelLibrary();trail=ribbon(scene);fx=effects(scene)
  sun=new T.DirectionalLight(0xffefd3,2.36)
  sun.castShadow=true;sun.shadow.mapSize.set(1024,1024)
  Object.assign(sun.shadow.camera,{left:-18,right:18,bottom:-18,top:18,far:70})
  sun.shadow.bias=-.0007;sun.shadow.normalBias=.035
  scene.add(sun,sun.target,new T.HemisphereLight(0xfffcf5,0xc1cee7,1.82))
  function ring(color){
   const o=new T.Mesh(new T.RingGeometry(.73,.82,44),new T.MeshBasicMaterial({color,side:T.DoubleSide}))
   o.rotation.x=-Math.PI/2;scene.add(o);return o
  }
  focusRing=ring(0xffe36e);targetRing=ring(0xff5332)
  resize=new ResizeObserver(layout);resize.observe(field)
  on(renderer.domElement,'pointerdown',e=>{
   if(!cover.hidden||phase==='loading'||order)return
   if(b){tap(e);return}
   renderer.domElement.setPointerCapture(e.pointerId)
   drag={x:e.clientX,y:e.clientY,id:e.pointerId}
   tap(e)
  })
  on(renderer.domElement,'pointermove',e=>{
   if(drag?.id!==e.pointerId||phase!=='walk')return
   const x=e.clientX-drag.x,z=(e.clientY-drag.y)/.75
   if(drag.joy||Math.hypot(x,z)>12){path=[];drag.joy={x,z}}
  })
  for(const event of ['pointerup','pointercancel','lostpointercapture'])on(renderer.domElement,event,e=>{if(e.pointerId===drag?.id)drag=null})
  on(renderer.domElement,'webglcontextlost',()=>error(Error('WebGL lost')))
  const res=await fetch('rigs/cast.json');if(!res.ok)throw Error('Model manifest unavailable')
  cast=await res.json()
  if(closed)return
  if(link)applyParty()
  else await enter()
  if(!closed)raf=requestAnimationFrame(tick)
 }
 async function actor(key){
  if(actors.has(key))return actors.get(key)
  const e=resolve(cast,key)
  for(const k of ['file','motionFile'])if(e[k])e[k]='rigs/'+e[k]
  const a=e.name==='Serpent'?serpent(e):e.name==='Gorilla'?gorilla(e):await lib.actor(e)
  if(closed){dispose(a);return}
  a.hitPoint=V()
  if(e.pet)prepareCompanion(a)
  a.visual.visible=false;actors.set(key,a);scene.add(a.visual)
  return a
 }
 async function models(pack){
  const keys=[...s.ids.map(id=>'h'+id),...pack.map(id=>'m'+id),...(s.partner==null?[]:['p'+s.partner])]
  for(const [k,a] of actors)if(!keys.includes(k)){dispose(a);actors.delete(k)}
  const files=new Set(keys.map(k=>resolve(cast,k).file).filter(Boolean).map(v=>'rigs/'+v))
  if(lib.files.size>9){
   const retired=new ModelLibrary()
   for(const [k,v] of lib.files)if(!files.has(k)){retired.files.set(k,v);lib.files.delete(k)}
   retired.dispose()
  }
  await Promise.all(keys.map(actor))
 }
 function place(u,x,z,yaw,k){
  const a=actors.get((u.pet?'p':u.hero?'h':'m')+u.id)
  Object.assign(u,{x,z,yaw,home:{x,z},model:a,mode:'idle',flash:0,run:false})
  a.state=null;a.visual.visible=true;a.visual.rotation.set(0,yaw,0);a.visual.scale.setScalar(k/a.entry.height)
  pose(a,u,.12,u.hero)
 }
 function decorate(battle){
  if(zone){scene.remove(zone.root);zone.dispose()}
  zone=scenery(t,battle,ground,props);scene.add(zone.root)
  pins(camera,null);alarm=false;hint.classList.remove('danger')
  for(const m of actors.values())m.visual.visible=false
  trail.update({},0,0,true);targetRing.visible=false
  if(s.partner!=null){
   pet={id:s.partner,hp:1,pet:true}
   place(pet,battle?-4.15:player.x,battle?3.5:player.z+3.6,1.5,1.26)
  }else pet=null
  phase=battle?'fight':'walk';layout()
 }
 function layout(){
  const w=field.clientWidth,h=field.clientHeight
  if(!w||!h)return
  const aspect=w/h
  const v=b?Math.max(10.4,12.5/aspect):Math.min(35.98,35.98/aspect,Math.max(19.2,16.6/aspect))
  zone?.size(aspect*v,v)
  Object.assign(camera,{left:-aspect*v/2,right:aspect*v/2,top:v/2,bottom:-v/2});camera.updateProjectionMatrix()
  renderer.setPixelRatio(Math.min(2,devicePixelRatio,1900/Math.max(w,h)))
  renderer.setSize(w,h,false)
 }
 function prompt(){
  if(link&&!alarm)return title(s.ids[mine()])+' · '+(link.local?'Tap a portrait to switch':net.members.length+' online · '+net.id)
  const n=nextStep(t)
  if(n.type==='fight')return alarm?'Spotted! Run or turn to fight':'Tap to move · Drag to steer'
  return 'Explore or head to '+n.name
 }
 function routeControls(){
  const n=nextStep(t)
  top.textContent=t.name;strip.replaceChildren()
  actions.innerHTML=button('story','Story')+button('map','Map')+button('secrets',s.den?'Return':'Hidden path')+
   (n.type==='fight'?button('dash','Sprint','gold'):button('forward',n.name,'gold'))
  tools.textContent=chapter(s).label+' · '+s.difficulty
  tell(prompt());drawParty()
 }
 function mapPanel(){
  const n=nextStep(t)
  const pin=(p,label,cls)=>'<span class="'+cls+'" style="left:'+(50+100*p.x/36)+'%;top:'+(50+100*p.z/48)+'%">'+label+'</span>'
  const objective=n.type==='fight'?t.objective:'Walk to '+n.name+'.'
  modal(t.name,'<p>'+objective+'</p><button class="cpChart" aria-label="Choose a destination on the map" style="background-image:url(realm-'+t.art+'.png)">'+
   (t.gate?pin(t.gate,'✦','prize'):'')+(link?party.map(h=>pin(h,h.name[0],h.i===mine()?'you':'friend')).join(''):pin(player,'✦','you'))+foes.map(f=>pin(f,'◆','enemy')).join('')+
   (!t.done.has(1)?pin(t.chest,'✧','prize'):'')+
   (n.type!=='fight'?pin(n,'➤','way'):'')+'</button><p>Tap anywhere to walk there.<br>'+(link?'Initials · Heroes':'✦ Party')+' · <b style="color:#ff9185">◆ Enemies</b> · ✧ Chest</p>',[['stay','Back']])
 }
 function drawParty(){
  rosterEl.innerHTML=party.map((h,i)=>button('lead'+i,api.face(h.id)+'<span>'+h.name+'</span><small>'+(link&&net.mode==='fight'&&net.picked[i]?'✓ ':'')+(h.hp?h.hp+'/'+h.max+(h.shield?' +'+h.shield:''):'KO')+'</small><i style="width:'+100*h.hp/h.max+'%"></i>',(b?b.lead:s.lead)===i?'chosen':'',!h.hp||!!order)).join('')
 }
 function drawFoes(){
  strip.innerHTML=foes.map((e,i)=>button('target'+i,'<span>'+e.name+'</span><small>'+e.hp+' / '+e.max+'</small><i style="width:'+e.hp/e.max*100+'%"></i>',i===b.focus?'chosen':'',!!order||!e.hp)).join('')
 }
 function commands(){
  drawParty();drawFoes()
  const lead=b.team[b.lead],c=cue(b)
  top.textContent='Round '+(b.turn+1)+' · '+lead.name
  const special=roster[lead.id][1]
  const details=[b.bond===4?'United strike':'Bond '+b.bond+'/4',defense(s,lead.id)+'% less',dodgeNeed(lead.id)+'+ on d6',lead.cd?'Ready in '+lead.cd:special]
  actions.innerHTML=moveset.map((name,i)=>button('attack'+i,name+'<small>'+details[i]+'</small>',i===3?'cpSkill':i===0&&b.bond===4?'gold':'style'+i,i===3&&!!lead.cd)).join('')
  tools.textContent=b.bond===4?'Attack unleashes a United strike':'Block reduces damage · Dodge risks a hit to evade'
  if(link){
   const waiting=net.mode!=='fight'||!lead.hp||net.picked[mine()]
   for(const el of actions.querySelectorAll('button'))if(waiting)el.disabled=true
   const required=net.members.filter(i=>party[i].hp)
   const count=required.filter(i=>net.picked[i]).length
   tools.textContent=link.local?'Pass to '+lead.name+' · choose an action':(waiting?'Orders sent':'Choose your action')+' · '+count+'/'+required.length+(net.seconds?' · '+net.seconds+'s':'')
   if(!lead.hp)tools.textContent='Knocked out · your allies are fighting'
  }
  tell(c.e.name+' · '+c.name+' → '+(c.wave?'All heroes':c.target.name))
 }
 function walk(){
  b=null;order=null;stop();hide();player={...t.pos,yaw:Math.PI}
  decorate(false);party=squad()
  for(const h of party){
   const rank=(h.i-s.lead+4)%4
   place(h,player.x+[0,-1.27,1.27,0][rank],player.z+[0,1.36,1.36,2.62][rank],Math.PI,2.36)
  }
  line=[{x:player.x,z:player.z}]
  const n=t.fight&&!t.packGone
  foes=n?chapter(s).pack.map((id,i)=>{
   const m={id,i,hp:1,...patrol(t,i),height:t.pack.length===1?3.4:i?2.06:2.55}
   place(m,m.x,m.z,0,m.height);return m
  }):[]
  routeControls();save()
 }
 async function enter(){
  phase='loading';stop();hide();order=null;b=null
  const serial=++version
  t=trailFor(s);top.textContent=t.name;tell('Gathering the company…')
  strip.replaceChildren();actions.replaceChildren();rosterEl.replaceChildren();tools.textContent=''
  if(!link&&roads[s.step]&&s.choices[s.step]==null){
   modal('Choose a road','<p>Your choice changes the encounter and grants a party bonus.</p>',roads[s.step].map(([name,desc],i)=>['road'+i,name+' · '+desc]))
   return
  }
  await Promise.all([models(t.packGone?[]:t.pack),...(!props?[paint(11).then(a=>{if(closed)a.dispose();else props=a})]:[]),
   ...(groundId!==t.art?[paint(t.art).then(a=>{
    if(closed||version!==serial){a.dispose();return}
    ground?.dispose();ground=a;groundId=t.art
   })]:[])])
  if(closed||version!==serial)return
  walk();gateNotice=!!t.gate&&length(player,t.gate)<1.8
  if(link){snapPositions();frame(.01)}
  if(!link&&s.read!==s.step&&!s.den)showBook()
 }
 function startBattle(focus=0,state=null){
  hide();stop();order=null
  b=state||fightFor(s);b.focus=focus;decorate(true);party=b.team;foes=b.enemies
  const posts=[[-2,-1.45],[-2,1.65],[-4,-2.7],[-4,.48]]
  for(const h of party)place(h,...posts[h.i],1.53,2.12)
  const spots=foes.length===1?[[2.6,.1]]:foes.length===2?[[2.41,1.48],[3.38,-1.78]]:[[1.96,.28],[3.91,-2.78],[4.03,2.88]]
  for(const e of foes)place(e,...spots[e.i],-1.57,foes.length===1?3.36:e.i?1.84:2.19)
  commands()
 }
 function finishBattle(won){
  phase='result';order=null
  if(!won){
   modal('Regroup','<p>The company can retry from the last checkpoint.</p>',[['retry','Try again'],...(s.den?[['return','Return to trail']]:[]),['home','Save & leave']]);return
  }
  const joined=recordWin(s,b)
  const n=t.nodes.find(n=>n.type==='fight')
  finishNode(t,n);s.trail={open:1,done:[...t.done],pos:{x:player.x,z:player.z}};t.pos=s.trail.pos
  save()
  modal(s.den?'Elite tamed':s.step===9?'The Dragon King falls':'Victory','<p>'+foes.map(e=>e.name).join(' · ')+'</p>'+
   (joined!=null?'<p>'+lightNames[joined]+' joined as a Pet of the Light.</p>':'')+
   '<p>The company rests and recovers health.</p>',[['continue','Continue together'],['home','Save & leave']])
 }
 function nextArea(){
  stop();advanceBook(s);phase='loading';save()
  if(s.finished){
   phase='result'
   modal('First Light restored','<p>17 chapters complete</p><p>'+names(s.ids)+'</p><p>Their journey toward the City was over. But their purpose had only just begun.</p>',[['home','Lobby'],['ending','Read the ending']])
  }else enter().catch(error)
 }
 function visit(n){
  stop()
  if(n.locked){tell(n.locked.type==='fight'?t.objective:'Visit '+n.locked.name+' first.',2.6);return}
  if(n.type==='exit'){
   save()
   if(s.den){modal('Journey back','<p>Your rewards travel with the company.</p>',[['return','Return to trail'],['stay','Stay here']]);return}
   modal(s.step===10?'Heavenly City':t.end.name,'<p>'+chapter(s).label+'</p>',[['next',s.step===10?'Complete campaign':'Next chapter'],['stay','Stay here']])
   return
  }
  finishNode(t,n)
  let loot
  if(n.type==='chest'){
   loot=openChest(s);play('heal')
  }
  save()
  if(n.type==='chest'){
   for(const h of party){h.hp=s.hp[h.i];h.max=full(s,h.id)}
   scene.remove(zone.root);zone.dispose();zone=scenery(t,false,ground,props);scene.add(zone.root)
  }
  routeControls()
  if(loot)modal('Fruit of the Spirit','<p>'+loot+'</p>',[['stay','Collect for the party']])
  else tell(n.name,2.3)
 }
 function guide(goal){
  if(!goal||phase!=='walk')return
  if(link){steering='';send('go',{x:goal.x,z:goal.z});path=[goal]}
  else path=hike(t,player,goal)
  if(!alarm)tell(goal.name?'Heading to '+goal.name:'Tap to move · Drag to steer',2.1)
 }
 function march(dt){
  if(link){sharedWalk(dt);return}
  let dx=+(keys.has('d')||keys.has('arrowright'))-+(keys.has('a')||keys.has('arrowleft'))
  let dz=+(keys.has('s')||keys.has('arrowdown'))-+(keys.has('w')||keys.has('arrowup'))
  if(drag?.joy){dx=drag.joy.x;dz=drag.joy.z}
  if(dx||dz)path=[]
  dash=Math.max(0,dash-dt)
  const goal=path[0]||(dx||dz?{x:player.x+dx,z:player.z+dz}:null)
  player.run=false
  if(goal){
   const d=length(goal,player),step=Math.min(d,dt*(keys.has('shift')||dash>0?7.9:4.95))
   if(d>.005){
    const x=player.x+step*(goal.x-player.x)/d,z=player.z+step*(goal.z-player.z)/d
    player.yaw=direction(player,goal)
    if(walkable(t,{x,z})){player.x=x;player.z=z;player.run=true}
    else if(walkable(t,{x,z:player.z})){player.x=x;player.run=true}
    else if(walkable(t,{x:player.x,z})){player.z=z;player.run=true}
    else path=[]
   }
   if(path.length&&length(goal,player)<.09)path.shift()
   if(length(line[0],player)>.1){line.unshift({x:player.x,z:player.z});line.length=Math.min(60,line.length)}
   gateCheck()
   if(!cover.hidden)return
   const n=trigger(t,player)
   if(n){visit(n);return}
  }
  const leader=party[s.lead]
  Object.assign(leader,{x:player.x,z:player.z,yaw:player.yaw,run:player.run})
  for(const h of [...party,...(pet?[pet]:[])]){
   if(h===leader)continue
   const r=h.pet?4:(h.i-s.lead+4)%4,back=[0,1.43,1.43,2.94,4.36][r],side=[0,-1.15,1.15,0,0][r]
   let index=0,gap=0
   while(index+1<line.length&&gap<back){gap+=length(line[index],line[index+1]);index++}
   const point=line[index],yaw=index?direction(point,line[index-1]):Math.PI
   const dest=project(t,{x:point.x-side*Math.cos(yaw),z:point.z+side*Math.sin(yaw)+Math.max(0,back-gap)})
   const d=length(dest,h),q=Math.min(1,dt*6.25/Math.max(.01,d))
   h.run=d>.08;h.yaw=h.run?direction(h,dest):player.yaw
   Object.assign(h,project(t,{x:h.x+(dest.x-h.x)*q,z:h.z+(dest.z-h.z)*q}))
  }
  let danger=false
  for(const m of foes){
   const state=stalk(t,m,party,dt)
   if(state==='touch'){save();startBattle(m.i);return}
   if(state!=='patrol')danger=true
  }
  if(alarm!==danger){
   alarm=danger;hint.classList.toggle('danger',alarm)
   if(alarm)tell(prompt())
   else tell('You lost them',1.5)
  }
  if(notice>0&&(notice-=dt)<=0)tell(prompt())
 }
 function issue(cmd){
  if(phase!=='fight'||order||!cover.hidden)return
  if(link){send('move',{cmd,target:b.focus});return}
  const q=plan(b,cmd)
  if(!q)return
  order={...q,active:[],delay:0}
  drawParty();drawFoes()
  for(const el of actions.querySelectorAll('button'))el.disabled=true
  tell(q.label+(q.petHelp?' · '+lightNames[b.pet]:''))
 }
 function float(u,label,color){
  const screen=V(u.x,2,u.z).project(camera)
  const span=document.createElement('b')
  span.className='cpNumber';span.textContent=label
  span.style.cssText='left:'+clamp(screen.x*50+50,9,91)+'%;top:'+clamp(50-screen.y*50,24,87)+'%;color:'+color
  field.append(span);setTimeout(()=>span.remove(),850)
 }
 function hit(type,a,amount){
  if(type==='dodge'||type==='block'){
   float(a,type==='dodge'?'Evaded':amount?'Block −'+amount:'Blocked','#a7ecff')
   fx.fire(a.x,a.z,0x6bceff)
   return
  }
  a.flash=.24
  const heal=type==='heal',color=heal?0x86ffce:a.hero?0xff7134:0xffc256
  float(a,amount?(heal?'+':'−')+amount:'Guard',heal?'#99ffcc':a.hero?'#ffb69a':'#ffe291')
  fx.fire(a.x,a.z,color)
  play(heal?'heal':a.hero?'quake':'blade')
 }
 function fight(dt){
  for(const h of [...party,...foes])h.flash=Math.max(0,h.flash-dt)
  if(!order)return
  order.delay-=dt
  while(order.delay<=0&&order.events.length){
   const ev=order.events[0],isEnemy=ev.source&&!ev.source.hero
   if(order.active.some(q=>!!isEnemy!==(!q.u.hero&&!q.u.pet)||q.defenders.length))break
   order.events.shift()
   if(!aim(b,ev))continue
   const u=ev.source||pet,target=ev.target
   const ranged=ev.kind==='heal'||u.hero&&u.id>=6
   const duration=order.united ? .88 : .78
   const action={key:ev.key,age:0,duration}
   if(u.hero)u.action=action
   else {u.mode='strike';u.attack={name:ev.key}}
   u.yaw=direction(u,target)
   const defenders=ev.defense?(ev.kind==='wave'?party.filter(live):[target]):[]
   for(const h of defenders){
    if(ev.defense==='dodge')h.action={key:'dodge',duration,age:0}
    else h.guard=true
   }
   const q={ev,u,target,ranged,action,defenders,age:0,duration}
   order.active.push(q)
   order.delay=ev.defense?duration:order.united ? .23 : .53
   tell(isEnemy&&(order.block||order.dodge)?order.label+' · '+ev.key:(u.pet?lightNames[u.id]:u.name)+' · '+(u.hero?(ev.key.startsWith('attack-')?(order.block||order.dodge?'Counter':'Attack'):roster[u.id][1]):ev.key))
  }
  for(const q of order.active){
   const {u,target,ranged,ev,action,duration}=q
   q.age+=dt;action.age=q.age
   const v=clamp(q.age/duration,0,1),arc=Math.sin(v*Math.PI)
   if(ev.defense==='dodge')for(const h of q.defenders){
    h.action.age=q.age
    h.x=h.home.x-.85*arc;h.z=h.home.z+(h.i%2?1:-1)*.64*arc
   }
   if(!ranged){
    const travel=arc*arc*Math.max(0,1-(u.hero?1.8:2.1)/Math.max(.1,length(u.home,target.home)))
    u.x=u.home.x+(target.home.x-u.home.x)*travel
    u.z=u.home.z+(target.home.z-u.home.z)*travel
   }
   if(!q.fired&&ranged&&v>=.27&&ev.kind!=='heal'){
    q.fired=true;fx.fire(target.x,target.z,roster[u.id][3],{x:u.x,z:u.z});play('bow')
   }
   if(!q.landed&&v>=.51){
    q.landed=true
    if(aim(b,ev)){contact(b,ev,hit);drawParty();drawFoes()}
   }
   if(v===1){
    for(const h of q.defenders)Object.assign(h,h.home,{guard:false,action:null})
    Object.assign(u,u.home,{mode:'idle',action:null,yaw:u.hero||u.pet?1.54:-1.54})
   }
  }
  order.active=order.active.filter(q=>q.age<q.duration)
  if(!order.active.length&&!order.events.length){
   order=null
   if(link){
    playing=false;phase='waiting';tell('Regrouping…')
    if(net.mode==='replay'&&net.seq===netSeq)send('ready')
    else applyParty()
    return
   }
   const state=settle(b)
   if(state!=='next'){finishBattle(state==='won');return}
   commands()
  }
 }
 function frame(dt){
  const boundX=Math.max(0,18-camera.right),boundZ=Math.max(0,24-camera.top/.75)
  const at=b?V(0,1.04,0):V(clamp(player.x,-boundX,boundX),0,clamp(player.z-Math.min(3.85,camera.top*.29),-boundZ,boundZ))
  camera.position.set(at.x,b?15:22.678,at.z+20);camera.lookAt(at);camera.updateMatrixWorld()
  sun.target.position.copy(at);sun.target.updateMatrixWorld();sun.position.set(at.x-12,24,at.z+9)
  if(!still.matches)zone.animate(time)
  zone.update([...party,...foes,...(pet?[pet]:[])])
  pins(camera,b?null:t,foes)
  for(const h of [...party,...foes,...(pet?[pet]:[])]){
   pose(h.model,h,dt,h.hero)
   if(h.pet)h.model.follow(time*1000,-1,0,still.matches)
  }
  const lead=party[b?b.lead:s.lead]
  focusRing.visible=!!lead&&!!lead.hp;targetRing.visible=!!b&&!!foes[b.focus]?.hp
  if(lead)focusRing.position.set(lead.x,.13,lead.z)
  if(targetRing.visible){const e=foes[b.focus];targetRing.position.set(e.x,.136,e.z);targetRing.scale.setScalar(1.32)}
  const q=order?.active.find(q=>q.u.hero&&!q.ranged)
  if(q&&!still.matches)trail.update(q.u.model,roster[q.u.id][3],Math.sin(Math.PI*q.age/q.duration)*.79,q.age<=dt)
  else trail.update({},0,0,true)
  fx.tick(dt,lead||party[0],null,b?null:path.at(-1))
  renderer.render(scene,camera)
 }
 function tick(now){
  if(closed)return
  raf=requestAnimationFrame(tick)
  const delta=Math.min(b ? .22 : path.length ? .52 : .18,Math.max(0,(now-last)/1000));last=now
  if(phase==='loading'||document.hidden||document.querySelector('dialog[open]')||!zone)return
  if(!cover.hidden)return
  time+=delta
  for(let left=delta;left>1e-6;left-=.035){
   const dt=Math.min(.035,left)
   if(phase==='walk')march(dt)
   else if(phase==='fight')fight(dt)
   if(phase==='loading'||!cover.hidden)return
  }
  frame(delta)
 }
 function tap(e){
  if(!cover.hidden||phase==='loading'||order)return
  const rect=renderer.domElement.getBoundingClientRect()
  pointer.setFromCamera({x:2*(e.clientX-rect.left)/rect.width-1,y:1-2*(e.clientY-rect.top)/rect.height},camera)
  const point=pointer.ray.intersectPlane(floor,V())
  if(!point)return
  if(b){
   const h=[...foes,...party].filter(live).map(h=>[h,V(h.x,1,h.z).project(camera)]).map(([h,v])=>[h,Math.hypot((v.x+1)*rect.width/2+rect.left-e.clientX,(1-v.y)*rect.height/2+rect.top-e.clientY)]).sort((a,b)=>a[1]-b[1])[0]
   if(h&&h[1]<Math.max(28,rect.width/(camera.right*2)*1.35))act((h[0].hero?'lead':'target')+h[0].i)
  }else{
   const goal=t.nodes.find(n=>length(n,point)<2.05&&!['start','fight'].includes(n.type)&&!t.done.has(n.index))
   const target=foes.find(m=>length(m,{x:point.x,z:point.z+1})<1.5)
   guide(t.gate&&length(t.gate,point)<2?t.gate:goal||target||point)
  }
 }
 function menu(){
  if(!cover.hidden||!['walk','fight'].includes(phase))return
  save()
  const petOptions=!b&&s.pets.length?'<label>Travelling companion<select aria-label="Travelling companion"><option value="">None</option>'+s.pets.map(id=>'<option value="'+id+'" '+(id===s.partner?'selected':'')+'>'+lightNames[id]+' · '+moveset[id%3]+'</option>').join('')+'</select></label>':''
  modal(t.name,info()+'<p>'+chapter(s).label+' · '+s.difficulty+'</p><p>'+(b&&link?'Choose your target, then Attack, Block, Dodge or use your skill. The whole round plays once your team has chosen.':b?'Choose a hero and target. Your other heroes attack with you. Block reduces hits to the party and counters. Dodge rolls one die for the team against the leader’s target number. A miss takes full damage. At full bond, Attack unleashes a United strike. Skill uses the selected hero’s ability.':''+t.objective+' Tap the ground or drag to steer. Sprint for three seconds to escape. Cover breaks line of sight. When a monster touches a hero, the pack joins the fight.')+'</p>'+petOptions,
   [['stay','Resume'],...(!b?[['story','Story']]:[]),...(link&&!link.local?[['copy','Copy '+net.id],['leave','Release my hero']]:[]),['home',link?'Save & leave':'Save & leave']])
 }
 function act(key){
  if(key==='leave'){link?.close(true);shutdown();api.exit();return}
  if(key==='copy'){navigator.clipboard.writeText(net.id).then(()=>api.toast('Code copied'),()=>api.toast(net.id));return}
  if(key==='home'){shutdown();api.exit();return}
  if(phase==='setup'&&!link){
   if(key==='back'){setup();return}
   if(key==='together'){together();return}
   if(key==='local'||key==='restore'){connectParty({op:'local',s:key==='local'?newBook(ids,difficulty):readSaved(sharedBook)});return}
   if(key==='host'){connectParty({op:'create',ids,difficulty});return}
   if(key==='join'||key==='reconnect'){
    const id=key==='join'?$(root,'input').value.trim().toUpperCase():readSaved()?.id
    if(!/^[A-F0-9]{8}$/.test(id)){api.toast('Enter the 8-character company code.');return}
    connectParty({op:key==='join'?'join':'poll',id});return
   }
   if(['Easy','Medium','Hard'].includes(key)){difficulty=key;setup()}
   if(key.startsWith('member')){
    const id=+key.slice(6)
    if(id===0)return
    if(ids.includes(id))ids=ids.filter(i=>i!==id)
    else if(ids.length<4)ids.push(id)
    else {api.toast('Tap a selected hero first to make room.');return}
    setup()
   }
   if(key==='begin'&&unique(ids))launch(newBook(ids,difficulty)).catch(error)
   if(key==='resume'&&saved)launch(saved).catch(error)
   if(key==='import')launch(fromTable(api.legacy.state)).catch(error)
   if(key==='legacy'){shutdown();api.resumeTable()}
   return
  }
  if(link){
   if(key==='startRoom'){send('start');return}
   if(key.startsWith('swap')){send('swap',{n:+key.slice(4)});return}
   if(key==='ready'){send('ready');return}
   if(key.startsWith('road')){send('road',{n:+key.slice(4)});return}
   if(key==='dash'){send('dash');tell('Sprinting',2);return}
   if(key.startsWith('lead')){
    if(link.local&&phase==='walk'){
     send('stop');stop();localSeat=+key.slice(4);s.lead=localSeat;snapPositions();routeControls()
    }else if(phase==='walk')api.toast('You control '+title(s.ids[mine()]))
    return
   }
  }
  if(key==='secrets'&&phase==='walk'){secrets();return}
  if(key==='seek'){hide();gateNotice=false;guide(t.gate);gateCheck();return}
  if(key==='unlock'||key==='return'){
   if(link){send(key==='unlock'?'gate':'return');return}
   save();switchTrail(s,key==='unlock');phase='loading';save();enter().catch(error);return
  }
  if(key.startsWith('road')){
   s.choices[s.step]=+key.slice(4);save();enter().catch(error);return
  }
  if(key==='next'){nextArea();return}
  if(key==='continue'){enter().catch(error);return}
  if(key==='retry'){startBattle();return}
  if(key==='story'&&phase==='walk'){showBook();return}
  if(key==='ending'){api.read(10);return}
  if(key==='menu'){menu();return}
  if(key==='stay'){hide();if(link&&b)commands();return}
  if(!cover.hidden||order||phase==='loading'||phase==='result')return
  if(!b&&key==='map'){mapPanel();return}
  if(!b&&key==='dash'){dash=3;tell('Sprinting · 3 seconds',3);return}
  if(key.startsWith('lead')){
   const i=+key.slice(4)
   if(!party[i].hp)return
   if(b){b.lead=i;commands()}
   else {s.lead=i;save();drawParty()}
  }
  if(b){
   if(key.startsWith('target')){b.focus=+key.slice(6);commands()}
   if(key.startsWith('attack'))issue(+key.slice(6))
  }else if(key==='forward')guide(nextStep(t))

 }
 on(root,'click',e=>{
  const chart=e.target.closest('.cpChart')
  if(chart){
   const box=chart.getBoundingClientRect()
   hide()
   guide({x:((e.clientX-box.left)/box.width-.5)*36,z:((e.clientY-box.top)/box.height-.5)*48})
   return
  }
  const item=e.target.closest('[data-party]');if(item&&!item.disabled)act(item.dataset.party)})
 on(root,'change',e=>{
  if(!e.target.matches('select')||b)return
  if(link){send('pet',{n:e.target.value===''?null:Number(e.target.value)});return}
  s.partner=e.target.value===''?null:Number(e.target.value);save();enter().catch(error)
 })
 on(document.querySelector('#panel'),'close',()=>{
  if(link&&net?.mode==='story'&&!document.querySelector('dialog[open]'))send('ready')
 })
 on(window,'keydown',e=>{
  if(!s||!cover||document.querySelector('dialog[open]')||e.ctrlKey||e.altKey||e.metaKey||e.target.tagName==='SELECT')return
  const k=e.key.toLowerCase()
  if(k==='escape'&&cover.hidden){menu();return}
  if(!cover.hidden)return
  if(phase==='walk'&&['w','a','s','d','arrowleft','arrowright','arrowup','arrowdown','shift'].includes(k)){
   e.preventDefault();keys.add(k)
  }
  if(phase==='fight'&&!e.repeat&&/^[1-4]$/.test(k))issue(Number(k)-1)
 })
 on(window,'keyup',e=>keys.delete(e.key.toLowerCase()))
 on(window,'blur',()=>{drag=null;keys.clear();save()});on(window,'pagehide',save)
 on(document,'visibilitychange',()=>{keys.clear();last=performance.now();if(document.hidden)save()})
 setup()
}
