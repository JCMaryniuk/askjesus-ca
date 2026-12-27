import {walkable,pending} from './journey.js'

// Ground, pavement, cut stone, heraldry, illuminated trim.
const palette={
 meadow:[0x80aa50,0xddbd87,0x807765,0x33776a,0xffd475],
 forest:[0x3a764c,0xb69161,0x556455,0x286866,0xbaffaf],
 cave:[0x25283c,0x79718c,0x454563,0x42397c,0x70e8ff],
 water:[0x218595,0xe5cf9a,0x547693,0x154b71,0x7dfeee],
 winter:[0xa8d4e3,0xe6f8ff,0x6793ba,0x245286,0x76edff],
 garden:[0x427764,0xdfb8ac,0x937d92,0x8b3862,0xffafdc],
 canyon:[0xa25632,0xe6a669,0xb85d37,0x92283f,0x8dfbff],
 valley:[0x629971,0xe7d896,0x868996,0x367297,0xffef86],
 cove:[0x1c8b96,0x80b165,0x477876,0x0d5759,0xfbdb57],
 city:[0xb5e1e6,0xfff1cc,0xffeac1,0x1d6583,0xffbe3b],
 light:[0x353747,0xdcc496,0x94836e,0x193e72,0xffdf72],
 fire:[0x9d3720,0x84514a,0x413443,0xbb3037,0xff9838],
 jungle:[0x1a5147,0x91a75f,0x4b6951,0x0c4548,0xade54d],
 desert:[0xe3974a,0xf2cb85,0xca8139,0x0f6476,0x74f4ff],
 fall:[0x7c4d33,0xd8a067,0x804d40,0x932842,0xffcb55]
}
export function landscape(t,battle,kit){
 const {box,ball,cyl,post,put,tree,flowers,rand,ring,anim,T,root,owned,shapes}=kit
 const theme=t.theme,[ground,floor,stone,banner,shine]=palette[theme]
 const gold=0xf9bd50,oak=0x6f3923,white=0xffefcc,water=['water','cove'].includes(theme)
 const depth=battle?0:t.end.z,building=t.vault||theme==='city',lava=theme==='fire'
 const rocky=['cave','canyon','desert','fire'].includes(theme)
 const check=(x,z)=>battle?Math.hypot(x,z)<9.6:walkable(t,{x,z})
 box(ground,0,-.34,depth/2,128,.6,106-depth)
 const glow=new T.MeshBasicMaterial({color:shine})
 owned.push(glow)
 function spark(x,y,z,k=1){
  const s=new T.Mesh(shapes.ball,glow)
  s.scale.set(.12*k,.27*k,.12*k);s.position.set(x,y,z)
  root.add(s);anim.push(time=>{s.scale.y=k*(.26+.062*Math.sin(time*4+x+z))})
 }
 function tower(x,z,h=2.25){
  box(stone,x,h/2,z,.74,h,.74)
  for(const y of [.22,h-.34,h])box(y===h?gold:floor,x,y,z,.96,.17,.96)
  box(banner,x,h*.63,z+.39,.49,h*.6,.05)
  box(gold,x,h*.63,z+.43,.26,.26,.05,.785)
  spark(x,h+.34,z)
 }
 function gem(x,z,k){
  for(let j=-1;j<=1;j++)put('cone',j?banner:shine,x+j*.32*k,.58*k,z,.33*k,(j?1.48:2.26)*k,.36*k,-j*.39)
 }
 function terrain(x,z,k,i){
  if(rocky||i%6===2){
   if(theme==='canyon'||theme==='desert'){
    for(let j=0;j<4;j++)post([stone,0x91452d,stone,0xe69559][j],x,k*(j*.54+.2),z,k*(1.48-j*.14),.57*k,k*(1.3-j*.1))
   }else put('leaf',stone,x,.51*k,z,1.35*k,1.47*k,1.34*k,0,rand()*6)
   if(i%2===0&&theme!=='desert')gem(x-.41*k,z+.78*k,k)
  }else if(theme==='winter'){
   post(oak,x,.67*k,z,.16*k,1.42*k,.16*k)
   for(let j=0;j<3;j++)for(let a=0;a<2;a++){
    const r=k*(1.2-j*.25-a*.1)
    put('cone',a?0xf5ffff:0x237273,x,k*(1.31+j*.8+a*.24),z,r,1.92*k,r)
   }
  }else if(theme==='city'){
   tower(x,z,k*3.1);put('cone',gold,x,k*3.1+.85,z,.92,1.72,.92)
  }else tree(x,z,k,theme==='fall'?1:theme==='garden'||theme==='meadow'&&i%2?2:theme==='jungle'?3:0)
 }
 if(water||lava){
  for(let j=0;j<440;j++){
   const x=rand()*60-30,z=depth-17+rand()*(34-depth)
   box(j%3?lava?0xf65917:0x36adb3:shine,x,-.023,z,.28+rand()*1.25,.014,.045+rand()*.08,0,rand()*.22)
  }
 }
 if(battle){
  cyl(floor,0,.003,0,9.85,.098,9.85)
  for(const r of [8.8,8.22,3.65])put('ring',r===8.8?stone:banner,0,.061,0,r,r,.18,0,0,Math.PI/2)
  for(let i=0;i<32;i++){
   const a=i*Math.PI/16,x=Math.sin(a),z=Math.cos(a)
   box(i%2?stone:banner,x*5.4,.075,z*5.4,.12,.012,i%2?2.65:3.4,0,a)
   box(shine,x*7.64,.071,z*7.64,.31,.014,.31,0,a+.785)
   if(z>0)continue
   if(i%4===0)tower(x*10.3,z*10.3,3)
   else terrain(x*12.8,z*12.8,1.28,i)
  }
  return
 }

 const bridge=theme==='water'&&!building
 for(const [a,b] of t.edges){
  const dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz),yaw=Math.atan2(dx,dz)
  const count=Math.ceil(len/(bridge?.49:1.35)),w=t.width
  for(let i=0;i<count;i++){
   const q=(i+.5)/count,x=a.x+q*dx,z=a.z+q*dz
   box(bridge?i%3?0xba8041:0x985937:floor,x,.002,z,w*2,.094,len/count-.014,0,yaw)
   for(const side of [-1,1]){
    const X=x+side*(w-.087)*dz/len,Z=z-side*(w-.087)*dx/len
    box(building?gold:bridge?oak:stone,X,.041,Z,.13,.046,len/count+.01,0,yaw)
    if(q<.29||q>.71)continue
    if(bridge&&i%3===0)post(oak,X,.42,Z,.13,.96,.13)
    if(building){
     box(stone,X,.38,Z,.42,.74,len/count-.06,0,yaw)
     box(floor,X,.78,Z,.52,.09,len/count-.06,0,yaw)
    }else if(!bridge&&i%2===0)put('leaf',stone,X,.1,Z,.21,.21,.21)
   }
  }
 }
 for(const n of t.nodes){
  const {x,z,r,type}=n
  cyl(stone,x,-.05,z,r+.18,.19,r+.18)
  cyl(floor,x,.022,z,r,.086,r)
  put('ring',building?gold:stone,x,.066,z,r-.23,r-.23,.17,0,0,Math.PI/2)
  const live=pending(t,n)
  if(type==='fight'){
   if(live)ring(x,.084,z,1.16,0xff5039)
   for(const side of [1,-1]){
    if(building)tower(x+side*3.53,z-1.34)
    else if(!water&&!rocky)flowers(x+side*3.49,z-.29,11)
   }
  }
  if(type==='chest'){
   box(oak,x,.48,z,1.56,.78,1)
   box(live?0xce752d:0x605247,x,live?.98:1.17,live?z:z-.53,1.56,.34,1,0,0,live?0:-1.44)
   for(const s of [-1,1])box(gold,x+s*.57,.62,z,.12,1.08,1.04)
   box(gold,x,.67,z+.54,.36,.36,.09,.785)
   if(live)spark(x,1.47,z)
  }
  if(type==='seal'){
   cyl(stone,x,.6,z,.65,1.12,.65)
   ring(x,1.18,z,.61,gold);spark(x,1.65,z,live?.65:2.1)
   ring(x,.1,z,1.62,live?0x44cbff:gold)
  }
  if(type==='view'){
   if(theme==='cove')tree(x,z-3.62,1.69,1)
   else for(let side of [-1,1])tower(x+side*3.3,z,4)
  }
  if(type==='exit'){
   for(let side of [-1,1])tower(x+side*1.91,z-1,3.9)
   box(stone,x,3.8,z-1,4.21,.54,1)
   box(gold,x,4.1,z-1,4.46,.14,1.18)
   box(banner,x,3.84,z-.41,.92,.92,.17,.785)
   box(shine,x,3.84,z-.28,.54,.54,.17,.785)
   ring(x,.1,z,1.41,gold)
  }
 }
 // Avoid hiding the walking surface under tall foreground scenery.
 for(let i=0;i<240;i++){
  const x=rand()*42-21,z=depth-14+rand()*(25-depth),k=.55+rand()*.85
  if(check(x,z)||check(x-1,z)||check(x+1,z))continue
  if([0,-1.7,1.7].some(dx=>[1,3,5,7].some(dz=>check(x+dx,z-dz))))continue
  if(water&&!building&&Math.abs(x)<7)continue
  if(building&&i%3===0)tower(x,z,k*2.6)
  else terrain(x,z,k,i)
 }
 for(let i=0;i<240;i++){
  const x=rand()*34-17,z=depth-5+rand()*(12-depth)
  if(check(x,z))continue
  if(water||rocky||building)put('leaf',stone,x,0,z,.41,.29,.37,0,rand()*4)
  else if(i%4===0)flowers(x,z,4)
  else put('cone',i%2?0x6d943e:0x90ba5b,x,.14,z,.17,.43,.18)
 }
 // Lightweight local flurries, petals, embers or motes.
 const points=new T.BufferGeometry(),coords=new Float32Array(1080)
 for(let i=0;i<coords.length;i+=3){coords[i]=rand()*34-17;coords[i+1]=rand()*5;coords[i+2]=depth-6+rand()*(10-depth)}
 const attr=new T.BufferAttribute(coords,3);points.setAttribute('position',attr)
 const pm=new T.PointsMaterial({color:theme==='winter'?0xffffff:shine,size:theme==='winter'?.115:.078,opacity:.8,transparent:true,depthWrite:false})
 const drift=new T.Points(points,pm);root.add(drift);owned.push(points,pm)
 const original=coords.slice()
 anim.push(time=>{
  for(let i=0;i<coords.length;i+=3){
   coords[i]=original[i]+.48*Math.sin(time+i)
   coords[i+1]=(original[i+1]+time*.74)%5
   if(['winter','garden','fall'].includes(theme))coords[i+1]=5-coords[i+1]
  }
  attr.needsUpdate=true
 })
}
