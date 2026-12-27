import {landscape} from './landscape.js'
import {THREE as T} from './rigs/engine.js'

// Web scenery built from the First Light town and gate references.
// Repeated architectural details share geometry and draw calls.
export const stops=[
 {x:-7,z:-6,name:'Guild Hall',id:'campaign'},
 {x:7,z:-5,name:'Market',id:'life'},
 {x:-9,z:3,name:'Archives',id:'guide'},
 {x:0,z:-12,name:'Lion Gate',id:'fight'},
 {x:9,z:4,name:'Training',id:'practice'}
]
export const townBlocks=[[0,0,2.5],[-7,-9,3.05],[7,-8,3.05],[-12,3,3],[12,4,2.9],[-12,-4,2.65],[12,-3,2.6],[-7,11,3],[7,11,3]]
export function city(battle=false,trip=null){
 const root=new T.Group(),batches=new Map(),anim=[],owned=[],mat=new T.MeshStandardMaterial({roughness:.91,flatShading:true})
 let seed=battle?49:7
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const shapes={cube:new T.BoxGeometry(),ball:new T.IcosahedronGeometry(1,1),leaf:new T.DodecahedronGeometry(),round:new T.CylinderGeometry(1,1,1,32),post:new T.CylinderGeometry(1,1,1,9),cone:new T.ConeGeometry(1,1,8),ring:new T.TorusGeometry(1,.038,5,40)}
 const proto=new T.Object3D()
 function put(type,color,x,y,z,w,h,d,rz=0,ry=0,rx=0){
  proto.position.set(x,y,z);proto.scale.set(w,h,d);proto.rotation.set(rx,ry,rz,'YXZ');proto.updateMatrix()
  if(!batches.has(type))batches.set(type,[])
  batches.get(type).push([proto.matrix.clone(),color])
 }
 const box=(...v)=>put('cube',...v),ball=(...v)=>put('ball',...v),cyl=(...v)=>put('round',...v),post=(...v)=>put('post',...v)
 const wood=0x603527,oak=0x985933,gold=0xe7aa4c,ivory=0xffe3b4,stone=0xcfac83,slate=0x354e70,night=0x243245
 const grass=battle?0x637e45:0x86a64e
 function ring(x,y,z,r,col){put('ring',col,x,y,z,r,r,r,0,0,Math.PI/2)}
 function shadow(x,z,w,d){cyl(battle?0x485934:0x607b38,x,.013,z,w,.012,d)}
 function tree(x,z,k=1,season=0){
  const palettes=[[0x315c42,0x548440,0x77a44b],[0x902e18,0xd75a20,0xfca437],[0xa65462,0xef8e8e,0xffbc9e],[0x224941,0x327260,0x5f9659]]
  const colors=palettes[season%4]
  shadow(x,z,1.52*k,1.2*k);post(wood,x,1.38*k,z,.21*k,k*2.8,.21*k)
  for(let side of [-1,1])post(wood,x+side*.39*k,2*k,z,.115*k,1.45*k,.12*k,-side*.69)
  for(let j=0;j<11;j++){
   const a=j*2.4,r=j<8?1:.4
   put('leaf',colors[j<4?0:j<8?1:2],x+Math.sin(a)*r*k,(2.65+j*.14)*k,z+Math.cos(a)*r*k,k*(.85+.42*rand()),k*(.91+.31*rand()),1.1*k,a)
  }
 }
 function flowers(x,z,n){
  for(let i=0;i<n;i++){
   const dx=x+(rand()-.5)*1.9,dz=z+(rand()-.5)*.83
   put('leaf',i%2?0x578045:0x45672d,dx,.17,dz,.26,.27,.24)
   put('leaf',[0xffbd36,0xe9544a,0xfdf0cb,0xcda6ff][i%4],dx,.39+rand()*.13,dz,.085,.092,.086)
  }
 }
 function house(cx,cz,roof,turn=0,hall=false){
  const C=Math.cos(turn),S=Math.sin(turn)
  const b=(c,x,y,z,w,h,d,r=0)=>box(c,cx+C*x+S*z,y,cz-S*x+C*z,w,h,d,r,turn)
  const H=hall?5.5:4.35
  shadow(cx,cz,3.55,3.2)
  b(stone,0,1.09,0,5,2.18,4.5)
  b(ivory,0,H/2+1.05,0,5,H-2.08,4.5)
  for(let layer of [.16,2.12,H-.12])b(wood,0,layer,0,5.21,.19,4.67)
  for(let x of [-2.46,-1.02,0,1.02,2.46]){
   b(wood,x,H*.5,0,.145,H,4.65)
   if(x!==0)b(wood,x>0?2.51:-2.51,H*.5,x*.8,.11,H,.16)
  }
  for(let l=0;l<5;l++)for(let t=0;t<8;t++)b(l%2?0xb69778:0xd6bb94,-2.18+t*.62,l*.377+.32,2.25,.592,.346,.045)
  for(let x of [-1.66,1.66])for(let y of [1.25,H-1.04]){
   b(wood,x,y,2.35,.91,1.16,.11);b(night,x,y,2.419,.72,.98,.04)
   for(let j of [-1,1])for(let k of [-1,1])b(y<2?0xe8a856:0xffd780,x+j*.171,y+k*.218,2.45,.271,.367,.05)
   b(oak,x,y-.62,2.48,1.1,.13,.32)
   if(y>2)for(let j of [-1,0,1])b(j?0x617942:0xfcb34d,x+j*.27,y-.44,2.56,.23,.22,.23)
  }
  b(wood,0,1.09,2.34,1.45,2.17,.14)
  for(let j=-2;j<=2;j++)b(oak,j*.239,.97,2.43,.218,1.88,.12)
  for(let y of [.4,1.45])b(wood,0,y,2.54,1.17,.102,.07)
  b(gold,.39,1,2.63,.13,.13,.112);b(stone,0,.115,2.62,1.75,.23,.66)
  for(let j=0;j<13;j++)b(ivory,0,H+j*.143,0,5-j*.385,.15,4.48)
  for(const side of [-1,1]){
   b(roof,side*1.41,H+.87,0,3.65,.21,5.44,-side*.64)
   for(let j=0;j<9;j++)b(j%2?roof:new T.Color(roof).multiplyScalar(.84),side*(.16+j*.328),H+1.96-j*.246,0,.46,.105,5.45,-side*.64)
   b(wood,side*1.4,H+.86,2.74,3.75,.23,.18,-side*.64)
   b(wood,side*.83,H+.57,2.30,2.04,.125,.11,side*.61)
   b(wood,side*2.84,H-.05,0,.19,.24,5.55)
  }
  b(wood,0,H+.85,2.29,.155,1.9,.12);b(gold,0,H+2.09,0,.21,.17,5.7)
  b(stone,1.86,H+1.13,-1.3,.76,2.7,.69);b(wood,1.86,H+2.53,-1.3,.96,.22,.92)
  if(hall){
   b(slate,0,H-.87,2.45,1.11,1.94,.13)
   for(let s of [-1,1])for(let j=0;j<3;j++)b(0xffe6a2,s*(.16+j*.092),H-.77+j*.07,2.58,.112,.49-j*.065,.09,-s*.88)
   b(0xffe6a2,0,H-.92,2.6,.19,.67,.11,-.23)
  }
 }
 function lamp(x,z){
  post(wood,x,1.1,z,.085,2.2,.085);post(gold,x,.16,z,.17,.3,.17)
  box(0xffd884,x,2.24,z,.31,.45,.31)
  for(const y of [2,2.49])box(wood,x,y,z,.43,.1,.43)
  put('cone',slate,x,2.69,z,.39,.36,.39)
 }
 function gate(z){
  for(let s of [-1,1]){
   box(stone,s*9.8,1.7,z,14.7,3.42,1);box(0xad8661,s*9.8,3.39,z,15,.22,1.16)
   for(let j=0;j<12;j++)box(stone,s*(2.8+j*1.22),3.77,z,.65,.7,.94)
   cyl(stone,s*3.35,2.58,z,1.22,5.16,1.22);cyl(oak,s*3.35,4.93,z,1.36,.34,1.36)
   put('cone',slate,s*3.35,6.29,z,1.68,2.6,1.68);ball(gold,s*3.35,7.68,z,.17,.23,.17)
   box(0x264888,s*3.35,3.65,z+1.25,.94,1.94,.074);box(gold,s*3.35,3.74,z+1.32,.46,.46,.08,.785)
   lamp(s*2.39,z+1.4)
  }
  for(let i=0;i<=14;i++){
   const a=i*Math.PI/14;box(i===7?gold:0xd5b685,2.36*Math.cos(a),2.4+2.36*Math.sin(a),z,.71,.535,1.28,a)
  }
  ball(gold,0,4.78,z+.73,.51,.53,.18)
 }
 function fountain(){
  cyl(0xdabba0,0,.043,0,4.62,.08,4.62)
  ring(0,.097,0,4.36,0x8b6842);ring(0,.115,0,3.15,0x235d60)
  for(let j=0;j<44;j++){const a=j*Math.PI/22;box(j%2?0xf3d9af:0xe0c599,3.76*Math.sin(a),.107,3.76*Math.cos(a),.506,.06,1,0,a)}
  cyl(stone,0,.38,0,2.46,.75,2.46);ring(0,.76,0,2.42,gold)
  cyl(0x2ba6a8,0,.773,0,2.29,.06,2.29)
  for(let j=0;j<10;j++){
   const a=j*Math.PI/5,c=Math.cos(a),s=Math.sin(a),path=[]
   for(let k=0;k<=10;k++){
    const u=k/10,r=1.04+u*.93
    path.push(new T.Vector3(r*s,2.48+.22*u-1.92*u*u,r*c))
   }
   const geo=new T.TubeGeometry(new T.CatmullRomCurve3(path),14,.024,5,false)
   const water=new T.MeshBasicMaterial({color:0xb9f9ff,transparent:true,opacity:.65})
   root.add(new T.Mesh(geo,water));owned.push(geo,water)
   const ripple=new T.Mesh(shapes.ring,water)
   ripple.rotation.x=Math.PI/2;ripple.position.set(1.95*s,.817,1.95*c);root.add(ripple)
   anim.push(t=>{const u=(t*1.33+j*.32)%1;ripple.scale.setScalar(.08+.23*u);water.opacity=.87-.37*u})
  }
  cyl(stone,0,1.6,0,.45,1.7,.45);cyl(gold,0,2.45,0,1.1,.16,1.1);cyl(0x67dada,0,2.56,0,.99,.085,.99)
  ball(gold,0,2.79,0,.27,.32,.43)
  for(let s of [-1,1])for(let j=0;j<5;j++)ball(gold,s*(.29+j*.118),3.13+j*.099,-.09-j*.07,.12,.48-j*.04,.16,-s*.7)
 }
 if(trip)landscape(trip,battle,{box,ball,cyl,post,put,tree,flowers,rand,ring,anim,T,root,owned,shapes})
 else {
 box(grass,0,-.32,0,95,.63,95)
 for(let i=0;i<65;i++){
  const x=rand()*78-39,z=-27-rand()*15
  put('cone',i%2?0x638270:0x879b86,x,1,z,5+rand()*6,10+rand()*22,8,0,rand()*4)
 }
 for(let j=0;j<60;j++){
  const a=j*2.4,r=19+rand()*5
  if(!battle||Math.cos(a)<0||Math.abs(Math.sin(a)*r)>14)tree(Math.sin(a)*r,Math.cos(a)*r,1+rand()*.8,j%4)
 }
 if(!battle){
  for(let j=-15;j<15;j++)for(let k=-2;k<2;k++){
   const c=(k+j)%3===0?0xd4b28b:0xdcc7a7
   box(c,k+.5,.035,j+.5,.97,.07,.97)
   if(Math.abs(j+.5)>2)box(c,j+.5,.035,k+.5,.97,.07,.97)
  }
  house(-7,-9,slate,0,true);house(-12,3,0x2c6473,Math.PI/2);house(12,4,0x974731,-Math.PI/2)
  house(-12,-4,0xbb5940,Math.PI/2);house(12,-3,slate,-Math.PI/2)
  house(-7,11,0x89442f,Math.PI);house(7,11,slate,Math.PI)
  for(let x of [5.53,8.51]){
   box(oak,x,.55,-7.4,2.86,1.07,1.65)
   for(let s of [-1,1])post(wood,x+s*1.31,1.4,-7.1,.08,2.8,.08)
   for(let j=-3;j<=3;j++)box(j%2?ivory:x<6?0xb04338:0x36579c,x+j*.428,2.72,-7.33,.43,.13,2.6,0,0,.21)
   for(let j=0;j<25;j++)ball([0xcb3922,0xf6ab21,0x9db943][Math.floor(j/9)],x-1.16+j%9*.28,1.17,-7.85+Math.floor(j/9)*.37,.133,.136,.133)
  }
  gate(-14.2);fountain()
  for(let x of [-1,1])for(let z of [-1,1]){
   tree(6.2*x,4.8*z,z>0?1.05:.89,x<0?2:1);flowers(4.4*x,3.35*z,16);lamp(3.32*x,3.43*z)
   flowers(8.2*x,5.43*z,14)
  }
 }else{
  cyl(0xab936b,0,.035,0,9.6,.06,9.6);ring(0,.076,0,8.75,0x806844);ring(0,.08,0,8.29,0xd6b57b)
  // Sunburst paving, flush with the sand so warning areas stay visible.
  for(let j=0;j<24;j++){
   const a=j*Math.PI/12,x=Math.sin(a),z=Math.cos(a)
   const light=j%2?0xc7a876:0xd1b27a
   box(light,x*6.78,.069,z*6.78,.08,.007,j%2?1.26:2.26,0,a)
   box(light,x*5.39,.069,z*5.39,.27,.007,.27,0,a+.7854)
  }
  cyl(0xc7a876,0,.068,0,3.91,.005,3.91);cyl(0xb69a71,0,.073,0,3.8,.004,3.8)
  for(let j=0;j<16;j++){
   const a=j*Math.PI/8,x=Math.sin(a),z=Math.cos(a)
   box(0xceb181,x*2.25,.078,z*2.25,.11,.004,j%2?1.12:2.35,0,a)
  }
  cyl(0xd8bd86,0,.079,0,1.26,.006,1.26);cyl(0xb59a70,0,.086,0,1.12,.004,1.12)
  for(let j=0;j<32;j++){
   const a=j*Math.PI/16,x=Math.sin(a),z=Math.cos(a)
   put('leaf',j%2?0x7f8274:0x92978e,x*10.7,.12,z*10.7,1.32,z>.1?.36:.74+rand(),1.15)
   if(j%2===0&&z<.1)tree(x*13,z*13,1.3+rand(),j%3)
   if(j%4===0&&z<.1)lamp(x*9.75,z*9.75)
   flowers(x*10,z*10,8)
  }
 }
 for(let j=0;j<200;j++){
  const x=rand()*32-16,z=rand()*32-16
  if(battle?Math.hypot(x,z)<10:Math.min(Math.abs(x),Math.abs(z))<2.25||Math.hypot(x,z)<4.8)continue
  put('cone',j%3?0x75933c:0xa7be57,x,.11,z,.08,.26,.09,rand()*.5)
 }
 }
 for(const [kind,items] of batches){
  const obj=new T.InstancedMesh(shapes[kind],mat,items.length)
  items.forEach(([m,c],i)=>{obj.setMatrixAt(i,m);obj.setColorAt(i,new T.Color(c))})
  obj.receiveShadow=true;obj.castShadow=true;root.add(obj)
 }
 return {root,animate:t=>anim.forEach(fn=>fn(t)),dispose(){for(const b of root.children)b.isInstancedMesh&&b.dispose()
  for(const item of [mat,...Object.values(shapes),...owned])item.dispose()}}
}
