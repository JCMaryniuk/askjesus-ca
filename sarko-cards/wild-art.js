import {THREE as T} from './rigs/engine.js'
import {nextStep} from './wild.js'
const loader=new T.TextureLoader()
export async function paint(id){
 const map=await loader.loadAsync('realm-'+id+'.png')
 map.colorSpace=T.SRGBColorSpace
 map.anisotropy=4
 return map
}
export function scenery(t,battle,art,atlas){
 const root=new T.Group(),owned=[],sprites=[]
 const own=x=>{owned.push(x);return x}
 function plane(material,w,h,x,y,z){
  const mesh=new T.Mesh(own(new T.PlaneGeometry(w,h)),own(material))
  mesh.rotation.x=-Math.PI/2;mesh.position.set(x,y,z);root.add(mesh);return mesh
 }
 const shade=({5:0xb4a6dc,6:0xffeacf,7:0xdecbed,8:0xddeeff})[t.id]||0xffffff
 const ground=plane(new T.MeshBasicMaterial({map:art,color:shade}),36,48,0,0,0)
 const shadow=plane(new T.ShadowMaterial({opacity:.34,depthWrite:false}),46,64,0,.014,0)
 shadow.receiveShadow=true
 function glow(size){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=size
  const c=canvas.getContext('2d'),g=c.createRadialGradient(size/2,size/2,1,size/2,size/2,size/2)
  g.addColorStop(0,'white');g.addColorStop(.52,'rgba(255,255,255,.53)');g.addColorStop(1,'rgba(255,255,255,0)')
  c.fillStyle=g;c.fillRect(0,0,size,size)
  return own(new T.CanvasTexture(canvas))
 }
 const blur=glow(64)
 function contact(x,z,w,h){
  return plane(new T.MeshBasicMaterial({map:blur,color:0x200f09,transparent:true,depthWrite:false,opacity:.58}),w,h,x,.035,z)
 }
 const shadows=Array.from({length:8},()=>contact(0,0,2.1,1.39))
 if(!battle){
  for(const o of [...t.walls,...(t.done.has(1)?[]:[{...t.chest,kind:1,r:1.25}])]){
   const tile=own(atlas.clone())
   tile.repeat.set(.495,.495);tile.offset.set(.0025+.5*(o.kind%2),.0025+(o.kind<2 ? .5 : 0));tile.needsUpdate=true
   const h=o.r*2.26
   const mesh=plane(new T.MeshBasicMaterial({map:tile,transparent:true,alphaTest:.18,color:shade}),h,h,o.x,h*.27,o.z)
   mesh.rotation.x=-Math.asin(.75)
   contact(o.x,o.z,h*1.14,h*.75)
   sprites.push({o,mesh})
  }
 }
 const count=84,coords=new Float32Array(count*3),data=own(new T.BufferGeometry())
 data.setAttribute('position',new T.BufferAttribute(coords,3))
 const mote=own(new T.PointsMaterial({map:blur,color:t.id===8?0x83eeff:t.id===9?0xff7932:0xffe692,transparent:true,blending:T.AdditiveBlending,opacity:.82,depthWrite:false,sizeAttenuation:false,size:6}))
 const motes=new T.Points(data,mote);motes.frustumCulled=false;root.add(motes)
 return {root,
  size(w,h){
   if(!battle)return
   const side=Math.max(w,h)*1.025
   ground.scale.set(side/36,side/(48*.60),1)
   ground.position.z=-1.4
  },
  animate(time){
   for(let i=0;i<count;i++){
    const q=i*3,scale=battle ? .56 : 1
    coords[q]=scale*(14*Math.sin(46.15*i)+.65*Math.sin(i+time*.66))
    coords[q+1]=.3+3*(.5+.5*Math.sin(54*i+.65*time))
    coords[q+2]=scale*(18*Math.sin(49.51*i)+Math.cos(.55*time+i))
   }
   data.attributes.position.needsUpdate=true
  },
  update(units){
   for(const [i,v] of shadows.entries()){
    const u=units[i];v.visible=!!u
    if(u){v.position.set(u.x,.032,u.z);v.scale.setScalar(u.pet ? .72 : u.hero?1:1.38)}
   }
   for(const {o,mesh} of sprites){
    mesh.material.opacity=units.some(u=>u.z<o.z&&o.z-u.z<4.2&&Math.abs(o.x-u.x)<o.r) ? .51 : 1
   }
  },
  dispose(){for(const obj of owned)obj.dispose()}
 }
}
// Screen-space labels are anchored to live actors and story locations.
export function signals(field){
 const layer=document.createElement('div');layer.className='cpSignals';field.append(layer)
 const pins=[],pos=new T.Vector3()
 function pin(i,u,y,text,style){
  let el=pins[i]
  if(!el){el=pins[i]=document.createElement('span');layer.append(el)}
  if(!u){el.hidden=true;return}
  pos.set(u.x,y,u.z).project(cam)
  el.hidden=Math.abs(pos.x)>1.04||Math.abs(pos.y)>1
  el.style.left=(50+pos.x*50)+'%';el.style.top=(50-pos.y*50)+'%'
  if(el.textContent!==text)el.textContent=text
  if(el.className!==style)el.className=style
 }
 let cam
 return function update(camera,t,foes){
  layer.hidden=!t
  if(!t)return
  cam=camera
  const active=nextStep(t)
  pin(0,active.type!=='fight'?active:null,1.3,'◆ '+active.name,'destination')
  pin(5,t.gate,1.35,t.gate?'✦ '+t.gate.requirement:'','gate')
  pin(1,t.done.has(1)?null:t.chest,2.7,'✦','loot')
  for(let i=0;i<3;i++){
   const m=foes[i],danger=m&&m.modeAI!=='patrol'
   pin(i+2,m,m?.height+.66,danger?'!':'◆',danger?'alert':'wild')
  }
 }
}
