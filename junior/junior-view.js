import {RPGStage,THREE} from '../rpg3d.bundle.js';
export const WORLD_TINTS={Earth:'#77a95b',Water:'#35b9d3',Snow:'#e4f4ff',Thunder:'#839bff',Fire:'#ef5731',Shadow:'#a768d3',Light:'#ffe9a9'};
export function battleFormation(heroes){
 const ranged=heroes.filter(h=>['Naomi','Hailey'].includes(h.name));
 const melee=heroes.filter(h=>!ranged.includes(h));
 const positions=new Map();
 // Every melee hero has a clear forward lane. Only bow/crossbow users stand back.
 for(const [group,x,spacing] of [[melee,-2.5,heroes.length>4?1.35:1.65],[ranged,-4.7,1.9]])
  group.forEach((h,i)=>{const lane=i-(group.length-1)/2;positions.set(h.id,[x+lane*(heroes.length>4?.6:1.2),0,-lane*spacing]);});
 return heroes.map(h=>positions.get(h.id));
}
export function actionPresentation(action=''){
 const name=action.toLowerCase();
 if(/thunder|lightning|tempest/.test(name))return {effectKind:'lightning',color:'#a6caff'};
 if(/ice|frost|whiteout/.test(name))return {effectKind:'ice',color:'#b8f2ff',projectile:/lance/.test(name)?'ice':undefined};
 if(/fire|cinder|ember|molten|dragon breath/.test(name))return {effectKind:'fire',color:'#ff8a3d',projectile:/breath/.test(name)?'fire':undefined};
 if(/boulder/.test(name))return {effectKind:'stone',color:'#cfaf72',projectile:'boulder'};
 if(/quak|slam/.test(name))return {effectKind:'stone',color:'#cfaf72'};
 if(/shadow|dread|thorn|corruption/.test(name))return {effectKind:'shadow',color:'#c28aff'};
 if(/tidal|undertow|crashing wave|water/.test(name))return {effectKind:'water',color:'#69dcff'};
 if(/radiant|dawn|grace|light|sanctuary|great_commission/.test(name))return {effectKind:'holy',color:'#fff0b1'};
 if(/root|vine|spore/.test(name))return {effectKind:'nature',color:'#a1e69c'};
 return {};
}

// Presentation only: combat results, inventory and progression remain owned by
// the existing game engine, so switching views never starts a different run.
export class Game3DView {
  constructor(host,manifest,{allowUnreviewed=false,onSelect=()=>{},onError=()=>{}}={}){
    this.host=host;this.manifest=manifest;this.allowUnreviewed=allowUnreviewed;
    this.stage=new RPGStage(host,{onSelect,onError});this.baseFrameActors=this.stage.frameActors.bind(this.stage);this.battleKey=null;this.version=0;
    this.enemyHealth=document.createElement('div');this.enemyHealth.className='monsterHealth3D';this.enemyHealth.hidden=true;
    this.enemyHealth.setAttribute('role','progressbar');this.enemyHealthFill=document.createElement('span');this.enemyHealth.append(this.enemyHealthFill);host.append(this.enemyHealth);
    const renderFrame=this.stage.renderer.render.bind(this.stage.renderer);
    this.stage.renderer.render=(...args)=>{this.juniorLook();renderFrame(...args);this.positionEnemyHealth();};
  }
  juniorLook(){
    // Preserve rigging and animation; soften materials only in this edition.
    for(const actor of this.stage.actors.values())actor.visual.traverse(node=>{
      if(!node.isMesh||node.userData.juniorLook)return;node.userData.juniorLook=true;
      const materials=(Array.isArray(node.material)?node.material:[node.material]).map(m=>{
        const color=m.color?m.color.clone().lerp(new THREE.Color('#ffe6b8'),.25):new THREE.Color('#ffe6b8');
        const soft=new THREE.MeshToonMaterial({color,map:m.map,transparent:m.transparent,opacity:m.opacity,alphaTest:m.alphaTest,side:m.side});
        soft.emissive.set('#645044');soft.emissiveIntensity=.18;
        actor.ownedMaterials?.push(soft);return soft;
      });node.material=Array.isArray(node.material)?materials:materials[0];
    });
  }
  setEnemyHealth(hp,max,name='Monster'){
    const maximum=Math.max(1,Math.round(Number(max)||1)),current=Math.max(0,Math.min(maximum,Math.round(Number(hp)||0)));
    this.enemyHealth.hidden=current===0;
    this.enemyHealth.setAttribute('aria-label',name+' health');
    this.enemyHealth.setAttribute('aria-valuemin','0');this.enemyHealth.setAttribute('aria-valuemax',String(maximum));this.enemyHealth.setAttribute('aria-valuenow',String(current));
    this.enemyHealthFill.style.width=`${100*current/maximum}%`;
  }
  positionEnemyHealth(){
    if(this.enemyHealth.hidden)return;
    const actor=this.stage.actors.get('enemy');if(!actor)return;
    const point=actor.visual.position.clone();point.y+=(actor.entry.height||2.2)+.25;point.project(this.stage.camera);
    const width=this.host.clientWidth,height=this.host.clientHeight,half=this.enemyHealth.offsetWidth/2;
    const x=Math.max(half+8,Math.min(width-half-8,(point.x+1)*width/2)),y=Math.max(18,Math.min(height-12,(1-point.y)*height/2));
    const position=`${Math.round(x)},${Math.round(y)}`;
    if(this.healthPosition!==position){this.enemyHealth.style.left=`${x}px`;this.enemyHealth.style.top=`${y}px`;this.healthPosition=position;}
  }
  entry(group,name){
    const entry=this.manifest[group]?.[name];
    if(!entry?.file||(!entry.reviewed&&!this.allowUnreviewed))throw Error(`${name} is still being prepared for 3D.`);
    return entry;
  }
  async setBattle({key,heroes,enemy,enemyDefeated=false,world,chapterStage,secondStage=chapterStage>10,storyBattle=false,enemySize=1,backdrop=null}){
    if(this.battleKey===key)return;
    const version=++this.version;
    const baseWorld=this.entry('worlds',`${world}-${secondStage?2:1}`);
    const worldEntry={...baseWorld,battleBackdrop:storyBattle?'assets/book/guild-arena.jpg':backdrop||baseWorld.battleBackdrop};
    const places=battleFormation(heroes);
    const actors=heroes.map((hero,i)=>({key:`hero-${hero.id}`,entry:this.entry('heroes',hero.name),position:places[i],facing:Math.PI/2,defeated:hero.defeated}));
    const monster=this.entry('enemies',enemy);
    actors.push({key:'enemy',entry:{...monster,height:(monster.height||2)*enemySize,worldTint:WORLD_TINTS[world],tintStrength:world==='Snow'?.85:.55,tintFloor:world==='Snow'?.5:.08},position:[3+Math.max(0,enemySize-1)*1.4,0,0],facing:-Math.PI/2,defeated:enemyDefeated});
    if(world==='Earth'&&!storyBattle)worldEntry.battleBackdrop='assets/illustrations/sarko-junior-meadow.png';await this.stage.setEnvironment(worldEntry);
    if(version!==this.version)return;
    if(!await this.stage.setActors(actors))throw Error('The 3D battle could not finish loading.');
    if(version!==this.version)return;
    this.stage.camera.position.set(0,5.5,16);this.stage.camera.lookAt(0,2.3,0);
    this.stage.frameActors=()=>{this.baseFrameActors();const narrow=this.stage.camera.aspect<1.3;this.stage.camera.zoom*=heroes.length>4?1.15:enemySize>1.5?(narrow?1.13:1.35):narrow?1.25:storyBattle?1.55:1.45;this.stage.camera.updateProjectionMatrix();};this.stage.frameActors();
    this.battleKey=key;
  }
  async present(events){
    const version=this.version;
    for(const event of events){
      if(version!==this.version)return false;
      const actor=event.enemy?'enemy':`hero-${event.hero}`;
      const action=event.skillId||'attack';
      const visual=actionPresentation(action);
      const targets=(event.targets||[]).map(t=>({
        key:t.enemy?'enemy':`hero-${t.hero}`,
        kind:t.kind,critical:!!t.critical,amount:t.kind==='damage'?-Math.abs(t.amount):t.amount,
        defeated:!!t.defeated,color:t.color||event.color
      }));
      if(!await this.stage.enqueue({actor,action,targets,participants:event.participants?.map(p=>({actor:`hero-${p.hero}`,action:p.action})),effectOnly:event.effectOnly,projectile:event.projectile||visual.projectile,effectKind:visual.effectKind,effectColor:visual.color,color:event.color,impactAt:event.impactAt,minimumDuration:1.25,advance:visual.projectile?0:event.advance||0}))
        throw Error('An animation required for this move is unavailable.');
    }
    return true;
  }
  setPaused(value){this.stage.setPaused(value);}
  async dispose(){++this.version;this.battleKey=null;this.enemyHealth.remove();await this.stage.dispose();}
}

