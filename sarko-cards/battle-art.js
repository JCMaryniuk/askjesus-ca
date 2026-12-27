import {THREE as T} from './rigs/engine.js'

function parts(a){
 return (parent,geo,color,x,y,z,metal=.2)=>{
  const mat=new T.MeshStandardMaterial({color,roughness:.45,metalness:metal})
  a.ownedMaterials.push(mat)
  ;(a.ownedGeometries??=[]).push(geo)
  const item=new T.Mesh(geo,mat)
  item.position.set(x,y,z);parent.add(item)
  return item
 }
}
// Rest-pose landmarks in units of the model's standing height. The
// imported quadrupeds use numbered joints, with different names on each rig.
const profiles={
 CorruptedWolf:['chest',.14,.79,.20,.84,.40,.83],Thornback:['chest',.16,.78,.08,.85,.28,.83],
 Shadowthorn:['chest',.16,.77,.29,.95,.43,.9],BriarClawBear:['Bone_004',.2,.76,.16,.84,.33,.8],
 AshhornStag:['Bone_005',.12,.65,.15,.72,.5,.67],BrightCap:['Bone_002',.19,.67,.06,.69,.23,.78],
 CrystalBackTortoise:['Bone_005',.34,.67,.07,.84,.3,.71],HollowWretch:['Bone_003',.19,.69,-.04,.88,.21,.79],
 StonehideRhino:['Bone_017',.2,.71,.14,.86,.37,.86],VineboundGuardian:['Bone_009',.21,.73,.07,.84,.36,.76],
 Serpent:['joint6',.045,.66,.045,.62,.09,.79],Gorilla:['body',.19,.65,-.07,.87,.17,.76],
 Rockshade:['Spine2',.125,.66,-.12,.77,.07,.71], 'Frostveil-Warden':['Spine2',.12,.53,-.12,.75,.04,.63],
 'Thunderstone-Colossus':['Spine2',.16,.75,-.14,.91,-.03,.79], 'Stoneheart-Warden':['Spine2',.14,.62,-.095,.82,.02,.7],
 'Tidebound-Oracle':['Spine2',.1,.65,-.14,.74,-.06,.72],Malachar:['Spine2',.10,.723,-.082,.78,.02,.79],
 Sarko:['Spine2',.115,.75,-.02,.8,.085,.79]
}
const fileKey=a=>a.entry.file?.split('/').pop().replace('.glb','')||a.entry.name
const V=(...v)=>new T.Vector3(...v)
function bone(a,name){
 let found
 a.root.traverse(o=>{if(o.isBone&&o.name.replace(/^(mixamorig|smartrig)/i,'')===name)found=o})
 return found
}
export function ornament(a){
 const mesh=parts(a),h=a.entry.height,key=fileKey(a)
 const pivot=new T.Group()
 pivot.scale.setScalar(h);a.visual.add(pivot)
 const wide=['Shadowthorn','CorruptedWolf','Thornback','DreadwingVulture-animated','StonehideRhino','VineboundGuardian','AshhornStag','BriarClawBear','CrystalBackTortoise','BrightCap','Dawn-Guardian'].includes(key)
 a.span=key==='DreadwingVulture-animated'?2.85:key==='Shadowthorn'?2.24:wide?1.87:key==='HollowWretch'?1.65:1
 const shadow=mesh(pivot,new T.CircleGeometry(wide?.5:.32,36),0x090514,0,.01,0)
 shadow.scale.y=wide?.16:.19
 shadow.material.transparent=true;shadow.material.opacity=.39;shadow.material.depthWrite=false
 a.shadow=shadow
 a.visual.updateMatrixWorld(true)
 const p=profiles[key]||['Spine2',.1,.75,-.09,.77,.03,.79]
 const socket=bone(a,p[0])||bone(a,'chest')||bone(a,'Head')||a.root
 const crown=bone(a,'Head')||bone(a,'joint9')||key==='Dawn-Guardian'&&bone(a,'Bone_029')||socket
 const inverse=new T.Matrix4()
 function tracker(joint){
  const bind=joint.matrixWorld.clone().invert().multiply(a.visual.matrixWorld)
  const current=new T.Matrix4()
  return ()=>current.copy(inverse).multiply(joint.matrixWorld).multiply(bind)
 }
 const torso=tracker(socket),head=tracker(crown),center=V(0,p[6]*h,p[5]*h)
 a.hitPoint=V();a.socket=socket
 if(a.entry.pet){
  const gain=key==='DreadwingVulture-animated'?.84:1
  const halo=mesh(pivot,new T.TorusGeometry(.148*gain,.007,6,44),0xffdb70,0,1.07,0,.65)
  halo.material.emissive.set(0xffb438);halo.rotation.x=1.36
  a.halo=halo
  // Preserve the native silhouette and its authored wing beats.
  for(const mat of a.ownedMaterials)if(mat!==shadow.material&&mat!==halo.material&&mat.emissive&&!mat.vertexColors){
   mat.emissive.set(0x846132);mat.emissiveIntensity=.32
  }
 }
 const crownAt=V(0,1.067*h,(key==='Dawn-Guardian'?.51:key==='DreadwingVulture-animated'?.34:p[5])*h)
 a.follow=(t,phase=-1,react=0,still=false)=>{
  inverse.copy(a.visual.matrixWorld).invert()
  const frame=torso()
  a.hitPoint.copy(center).applyMatrix4(frame).applyMatrix4(a.visual.matrixWorld)
  shadow.rotation.y=-a.visual.rotation.y
  shadow.material.opacity=.39-.13*Math.max(0,Math.sin(phase*Math.PI))
  if(!a.halo)return
  const breath=still?0:Math.sin(t*.0031+a.entry.id*.82)
  const beat=still||phase<0?0:Math.sin(phase*Math.PI)**2
  const halo=a.halo
  halo.position.copy(crownAt).applyMatrix4(head()).divideScalar(h)
  halo.position.y+=.013*breath+.032*beat
  halo.material.emissiveIntensity=.72+.13*breath+beat
  halo.scale.setScalar(1+.14*beat)
  halo.rotation.z=.04*breath+.09*react
 }
}
// A chain of parented vertebrae lets the cobra uncoil into the strike.
export function serpent(entry){
 const root=new T.Group(),visual=new T.Group(),mixer=new T.AnimationMixer(root)
 visual.add(root);entry.height=2;entry.actions={idle:'idle',attack:'bite',hit:'hit',defeat:'defeat',walk:'walk'}
 const a={visual,root,mixer,entry,ownedMaterials:[],clips:new Map()}
 const mesh=parts(a),dark=entry.pet?0xead884:0x124650,light=entry.pet?0xffffec:0x5ec8a2
 for(let i=0;i<3;i++){
  const coil=mesh(root,new T.TorusGeometry(.7-i*.11,.162,10,34),i===1?light:dark,0,.155+i*.19,-.17)
  coil.rotation.x=1.57;coil.scale.y=.78
 }
 let parent=root
 const bones=[]
 for(let j=0;j<10;j++){
  const joint=new T.Bone();joint.name='joint'+j;parent.add(joint);bones.push(joint)
  joint.position.set(0,j?.149:.44,j?0:.14)
  const scale=1-j*.038
  const part=mesh(joint,new T.SphereGeometry(.19,12,8),dark,0,0,0)
  part.scale.set(scale,1,scale)
  mesh(joint,new T.SphereGeometry(.144,10,6),light,0,0,.07*scale).scale.set(scale,.8,scale)
  parent=joint
 }
 for(const side of [-1,1]){
  const hood=mesh(parent,new T.SphereGeometry(1,14,12),dark,.19*side,-.22,-.075)
  hood.scale.set(.22,.38,.09);hood.rotation.z=-side*.4
  const eye=mesh(parent,new T.SphereGeometry(.055,12,8),0xffcc44,side*.146,.07,.165)
  eye.material.emissive.set(0xff7b19)
  mesh(parent,new T.ConeGeometry(.036,.14,10),0xffedd3,side*.088,-.081,.27).rotation.x=Math.PI
 }
 mesh(parent,new T.SphereGeometry(.21,18,12),dark,0,.03,.115).scale.set(1,.62,1.32)
 const jaw=new T.Bone();jaw.name='jaw';parent.add(jaw)
 mesh(jaw,new T.SphereGeometry(.19,16,8),light,0,-.08,.117).scale.set(1,.39,1.35)
 const tail=new T.Bone();tail.name='tail';root.add(tail);tail.position.set(.47,.155,-.51)
 mesh(tail,new T.ConeGeometry(.14,1.08,12),dark,0,0,-.45).rotation.x=-1.57
 for(const move of ['idle','walk','bite','sweep','venom','hit','defeat']){
  const tracks=[],duration=move==='idle'?2.5:1
  for(const [j,bone] of [...bones,jaw,tail].entries()){
   const times=[],values=[]
   for(let f=0;f<=24;f++){
    const u=f/24,angle=u*Math.PI*2,pulse=Math.sin(Math.PI*u)**4
    const strike=move==='bite'?pulse*.135:move==='venom'?-.06*pulse:move==='hit'?-.105*pulse:move==='defeat'?.21*u:0
    const q=new T.Quaternion().setFromEuler(new T.Euler(
     j===10?pulse*.86:j===11?0:Math.sin(j*.81-.8)*.095+strike,
     j===11?Math.sin(angle)*(move==='sweep'?1.5:.26):0,
     j<10?Math.sin(angle-j*.27)*(move==='sweep'?.115:.019):0))
    times.push(u*duration);values.push(...q.toArray())
   }
   tracks.push(new T.QuaternionKeyframeTrack(bone.name+'.quaternion',times,values))
  }
  a.clips.set(move,new T.AnimationClip(move,duration,tracks))
 }
 return a
}

// The trail follows a moving weapon or attacking joint in world space.
export function ribbon(scene){
 const geom=new T.BufferGeometry(),count=14
 const position=new T.BufferAttribute(new Float32Array(count*6),3)
 geom.setAttribute('position',position)
 const indices=[]
 for(let i=2;i<count*2;i++)indices.push(i-2,i-1,i)
 geom.setIndex(indices)
 const mat=new T.MeshBasicMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
 const strip=new T.Mesh(geom,mat);strip.frustumCulled=false;strip.visible=false;scene.add(strip)
 return {
  update(a,color,alpha,reset){
   if(!alpha){strip.visible=false;return}
   if(!a.tip){
    let item,hand
    a.root.traverse(o=>{
     if(o.isMesh&&o.visible&&/sword|hammer|spear|blade|katana|bow|weapon/i.test(o.name+' '+o.parent.name))item=o
     if(o.isBone&&/RightHand$|RightPaw$|jaw$|Head$/i.test(o.name)&&(!hand||/RightHand$|RightPaw$/i.test(o.name)))hand=o
    })
    if(a.gripFix)item=a.gripFix.model
    if(!item&&!hand)hand=bone(a,"head")||a.socket
    if(!item&&!hand)return
    a.tip=item||hand
    a.point=new T.Vector3()
    if(item){
     const p=item.geometry.attributes.position,v=new T.Vector3(),grip=item.worldToLocal((hand||item.parent).getWorldPosition(V()))
     for(let i=0;i<p.count;i+=3)if(v.fromBufferAttribute(p,i).distanceToSquared(grip)>a.point.distanceToSquared(grip))a.point.copy(v)
    }
   }
   const tip=a.tip.localToWorld(a.point.clone()),base=tip.clone().lerp(a.hitPoint||a.visual.position,.26)
   const arr=position.array
   arr.copyWithin(6,0,arr.length-6);tip.toArray(arr,0);base.toArray(arr,3)
   if(reset||!strip.visible)for(let i=6;i<arr.length;i+=6)arr.copyWithin(i,0,6)
   position.needsUpdate=true;mat.color.set(color);mat.opacity=alpha;strip.visible=true
  },
  dispose(){geom.dispose();mat.dispose();scene.remove(strip)}
 }
}

// The garden gorilla needs knuckle-supported poses, distinct from the bear.
export function gorilla(entry){
 const root=new T.Group(),visual=new T.Group(),mixer=new T.AnimationMixer(root)
 visual.add(root);entry.height=2
 entry.actions={idle:'idle',walk:'walk',hit:'hit',defeat:'defeat',attack:'hook'}
 const a={entry,root,visual,mixer,ownedMaterials:[],clips:new Map()}
 const mesh=parts(a),fur=entry.pet?0xe8d3a3:0x302945,skin=entry.pet?0x96704e:0x625470
 const trim=entry.pet?0xffdb69:0xbb8141,eye=entry.pet?0x3deaff:0xff7326
 const bones=[]
 function bone(parent,name,x,y,z){
  const b=new T.Bone();parent.add(b);b.name=name;b.position.set(x,y,z);bones.push(b);return b
 }
 function oval(parent,col,x,y,z,sx,sy,sz){
  const o=mesh(parent,new T.SphereGeometry(1,14,10),col,x,y,z)
  o.scale.set(sx,sy,sz);return o
 }
 const hips=bone(root,'hips',0,.7,-.16),body=bone(hips,'body',0,.04,0)
 oval(body,fur,0,.38,0,.56,.61,.43)
 oval(body,skin,0,.43,.19,.5,.44,.34)
 const head=bone(body,'Head',0,.83,.34)
 oval(head,fur,0,.04,0,.34,.37,.35)
 oval(head,skin,0,-.055,.23,.26,.26,.19)
 oval(head,0x1a1620,0,-.035,.4,.128,.067,.063)
 oval(head,0x190e1d,0,-.154,.405,.135,.041,.02)
 for(const s of [-1,1]){
  oval(head,eye,s*.109,.064,.344,.05,.037,.043).material.emissive.set(eye)
  oval(head,fur,s*.129,.124,.326,.15,.055,.085).rotation.z=s*.29
  oval(head,fur,s*.3,.017,0,.087,.108,.078)
  mesh(head,new T.ConeGeometry(.025,.095,8),0xffebce,s*.1,-.148,.419)
  const leg=bone(hips,'leg'+s,s*.29,-.051,0)
  oval(leg,fur,0,-.24,0,.213,.39,.23)
  oval(leg,skin,0,-.534,.1,.198,.116,.266)
  const arm=bone(body,'arm'+s,s*.56,.577,.017)
  oval(arm,fur,s*.086,-.154,0,.301,.415,.341)
  oval(arm,skin,s*.086,.059,0,.32,.208,.331)
  const elbow=bone(arm,'elbow'+s,s*.175,-.547,0)
  oval(elbow,fur,0,-.26,.08,.235,.405,.277)
  mesh(elbow,new T.CylinderGeometry(.241,.24,.112,18),trim,0,-.375,.107,.74)
  const fist=bone(elbow,s===1?'RightHand':'LeftHand',0,-.534,.17)
  oval(fist,skin,0,0,.014,.23,.2,.23)
  for(let k=-1;k<=1;k++)oval(fist,skin,k*.116,-.11,.139,.079,.114,.109)
 }
 for(const move of ['idle','walk','hook','guard','slam','hit','defeat']){
  const duration=move==='idle'?2.6:1,tracks=[]
  for(const b of bones){
   const times=[],values=[]
   for(let j=0;j<=30;j++){
    const u=j/30,pulse=Math.sin(Math.PI*u)**4,wave=Math.sin(2*Math.PI*u),s=b.name.endsWith('-1')?-1:1
    const swing=move==='slam'?1.4*(1-Math.cos(2*Math.PI*Math.min(1,u*1.52))):move==='hook'&&s===1?1.65*pulse:move==='guard'?.92*pulse:0
    let x=0,y=0,z=0
    if(b.name==='body'){x=.155+wave*.045+(move==='hit'?-.45*pulse:move==='defeat'?1.18*u:move==='slam'?-.19*wave:0);y=move==='hook'?.58*wave:0}
    if(b.name==='Head')x=-.13+wave*.058
    if(b.name.startsWith('arm')){x=-swing+(move==='walk'?.46*s*wave:0);z=(move==='guard'?-.73*pulse:.054)*s}
    if(b.name.startsWith('elbow'))x=-.28-(move==='guard'?1.24*pulse:0)
    if(b.name.startsWith('leg'))x=move==='walk'?-.43*s*wave:0
    times.push(duration*u);values.push(...new T.Quaternion().setFromEuler(new T.Euler(x,y,z)).toArray())
   }
   tracks.push(new T.QuaternionKeyframeTrack(b.name+'.quaternion',times,values))
  }
  a.clips.set(move,new T.AnimationClip(move,duration,tracks))
 }
 return a
}

// One instanced draw for the impact fragments, including the rising motes
// on a heal and the outward fan of sparks for a weapon hit.
export function impact(scene){
 const geometry=new T.OctahedronGeometry(1)
 const material=new T.MeshBasicMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false})
 const sparks=new T.InstancedMesh(geometry,material,28)
 sparks.frustumCulled=false;sparks.visible=false
 const point=new T.Object3D(),light=new T.PointLight(0xffffff,0)
 scene.add(sparks,light)
 let event
 return {
  fire(target,color,support,direction,now){
   event={target,color,support,direction,now}
  },
  tick(now){
   if(!event)return
   const {target:r,color,support,direction}=event,u=(now-event.now)/(support?625:385)
   if(u>=1||!r.height||r.removed){
    light.intensity=0;sparks.visible=false;event=null;return
   }
   const h=r.height,progress=1-(1-u)**3
   const x=r.a?.hitPoint?.x??r.x,y=r.a?.hitPoint?.y??r.y+h*.49
   light.position.set(x-direction*h*.32,y,h*.62)
   light.color.set(color);light.distance=h*2.6;light.intensity=h*h*2.7*(1-u)**4
   sparks.visible=true
   material.color.set(color).lerp(new T.Color(0xffffff),.34)
   material.opacity=.93*(1-u)
   for(let i=0;i<sparks.count;i++){
    const a=i*2.39996+(support?u*2:0),range=h*(.25+(i%7)*.069)
    const px=support?Math.cos(a)*range*.6:progress*range*(Math.cos(a)+.27*direction)
    const py=support?h*(u*1.1-.56+(i%5)*.076):Math.sin(a)*progress*range+h*(.17*u-.42*u*u)
    point.position.set(x+px,y+py,240+Math.sin(a)*h*.22)
    point.rotation.z=support?Math.PI/2:a
    const size=h*(1-u)*(.007+(i%3)*.003)
    point.scale.set(size*(support?2.5:5),size,size)
    point.updateMatrix();sparks.setMatrixAt(i,point.matrix)
   }
   sparks.instanceMatrix.needsUpdate=true
  },
  dispose(){sparks.dispose();geometry.dispose();material.dispose();scene.remove(sparks,light)}
 }
}
