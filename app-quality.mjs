// Device preferences and delegated skill inspection. No account data is stored here.
export const APP_PREFERENCES_KEY='sarko-app-preferences-v1';
export const DEFAULT_APP_PREFERENCES=Object.freeze({largeText:false,reducedMotion:false,highContrast:false,safeGraphics:'auto',music:1,voice:1,effects:1});
const booleanKeys=new Set(['largeText','reducedMotion','highContrast']);
const volumeKeys=new Set(['music','voice','effects']);
const known=key=>Object.hasOwn(DEFAULT_APP_PREFERENCES,key);
const readStorage=()=>{try{return globalThis.localStorage||null;}catch{return null;}};
function validValue(key,value){
 if(booleanKeys.has(key))return typeof value==='boolean'?value:undefined;
 if(volumeKeys.has(key))return typeof value==='number'&&Number.isFinite(value)?Math.round(Math.max(0,Math.min(1,value))*100)/100:undefined;
 if(key==='safeGraphics')return value==='auto'||value==='safe'?value:undefined;
}
export class AppPreferences{
 constructor(storage=undefined){
  this.storage=storage===undefined?readStorage():storage;this.values={...DEFAULT_APP_PREFERENCES};this.listeners=new Set();this.persisted=!!this.storage;
  try{const saved=JSON.parse(this.storage?.getItem(APP_PREFERENCES_KEY)||'null');if(saved&&typeof saved==='object'&&!Array.isArray(saved))for(const key of Object.keys(DEFAULT_APP_PREFERENCES)){const value=validValue(key,saved[key]);if(value!==undefined)this.values[key]=value;}}catch{this.persisted=false;}
 }
 get(key){return known(key)?this.values[key]:undefined;}
 snapshot(){return {...this.values};}
 set(key,value){
  if(!known(key))return false;const next=validValue(key,value);if(next===undefined)return false;if(this.values[key]===next)return true;
  this.values[key]=next;this.save();this.notify(key);return true;
 }
 save(){try{if(!this.storage){this.persisted=false;return;}this.storage.setItem(APP_PREFERENCES_KEY,JSON.stringify({version:1,...this.values}));this.persisted=true;}catch{this.persisted=false;}}
 reset(){this.values={...DEFAULT_APP_PREFERENCES};this.save();this.notify(null);return this.snapshot();}
 subscribe(listener){if(typeof listener!=='function')return ()=>{};this.listeners.add(listener);return ()=>this.listeners.delete(listener);}
 notify(key){const values=this.snapshot();for(const listener of this.listeners)listener({...values},key);}
}
export const appPreferences=new AppPreferences();

export function applyPreferences(doc=globalThis.document,prefs=appPreferences){
 const root=doc?.documentElement;if(!root)return prefs.snapshot();
 for(const [key,name]of [['largeText','appLargeText'],['reducedMotion','appReducedMotion'],['highContrast','appHighContrast']])root.classList.toggle(name,prefs.get(key));
 root.classList.toggle('appSafeGraphics',prefs.get('safeGraphics')==='safe');root.setAttribute('data-app-graphics',prefs.get('safeGraphics'));
 for(const key of volumeKeys)root.style.setProperty('--app-'+key+'-level',String(prefs.get(key)));
 return prefs.snapshot();
}

export function renderPreferences(button,esc,prefs=appPreferences){
 const check=(key,label,hint)=>`<label class="appPreferenceToggle" for="app-pref-${key}"><span><strong>${esc(label)}</strong><small>${esc(hint)}</small></span><input id="app-pref-${key}" data-app-preference="${key}" type="checkbox" ${prefs.get(key)===true||key==='safeGraphics'&&prefs.get(key)==='safe'?'checked':''}></label>`;
 const slider=(key,label)=>`<div class="appPreferenceSlider"><label for="app-pref-${key}">${esc(label)}<output id="app-output-${key}" data-app-output="${key}" for="app-pref-${key}">${Math.round(prefs.get(key)*100)}%</output></label><input id="app-pref-${key}" data-app-preference="${key}" type="range" min="0" max="1" step="0.05" value="${prefs.get(key)}" aria-valuetext="${Math.round(prefs.get(key)*100)} percent"></div>`;
 return `<section class="appPreferences" aria-label="Accessibility and sound"><fieldset><legend>Reading & display</legend>${check('largeText','Larger text','Increase text and control labels.')}${check('reducedMotion','Reduce interface motion','Reduce interface animations and animated scrolling.')}${check('highContrast','Higher contrast','Make interface text, panels and focus outlines clearer.')}${check('safeGraphics','Compatibility graphics (2D)','Use the same battles and skills with lighter graphics.')}</fieldset><fieldset><legend>Sound levels</legend>${slider('music','Music')}${slider('voice','Dialogue voices')}${slider('effects','Sound effects')}<p class="appPreferenceHint">Set any channel to 0% to silence it.</p></fieldset><div class="appPreferenceFooter">${button('appPreferencesReset','RESTORE DEFAULTS','data-app-preferences-reset="true"')}<p class="appPreferenceHint" data-app-preference-status aria-live="polite">${prefs.persisted?'Settings are kept on this device.':'Settings apply to this visit.'}</p></div></section>`;
}

export function handlePreferenceInput(event,prefs=appPreferences){
 const target=event?.target,doc=target?.ownerDocument||globalThis.document;
 const reset=target?.closest?.('[data-app-preferences-reset]');
 if(reset){if(event.type!=='click')return false;prefs.reset();applyPreferences(doc,prefs);syncPreferenceControls(doc,prefs);return true;}
 if(!['input','change'].includes(event?.type)||!target?.matches?.('input[data-app-preference]'))return false;
 const key=target.dataset.appPreference;if(!known(key))return false;
 const value=key==='safeGraphics'?(target.checked?'safe':'auto'):booleanKeys.has(key)?target.checked:Number(target.value);
 if(!prefs.set(key,value))return true;applyPreferences(doc,prefs);syncPreferenceControls(doc,prefs);return true;
}
function syncPreferenceControls(doc,prefs){
 if(!doc)return;for(const input of doc.querySelectorAll('input[data-app-preference]')){
  const key=input.dataset.appPreference;if(!known(key))continue;
  if(input.type==='checkbox')input.checked=key==='safeGraphics'?prefs.get(key)==='safe':prefs.get(key);
  else{const percentage=Math.round(prefs.get(key)*100);input.value=String(prefs.get(key));input.setAttribute('aria-valuetext',percentage+' percent');for(const output of doc.querySelectorAll('[data-app-output="'+key+'"]'))output.textContent=percentage+'%';}
 }
 for(const output of doc.querySelectorAll('[data-app-preference-status]'))output.textContent=prefs.persisted?'Settings saved on this device.':'Settings apply to this visit.';
}

export function installSkillInspection({onInspect,root=globalThis.document,holdMs=500}={}){
 if(!root?.addEventListener||typeof onInspect!=='function')return ()=>{};
 const selector='.skillIcon[data-id][data-index]',view=root.defaultView||root.ownerDocument?.defaultView||globalThis;
 const duration=Number.isFinite(holdMs)?Math.max(250,Math.min(2000,holdMs)):500;
 let press=null,suppressed=null,recentContext=null;
 const clock=()=>view.performance?.now?.()??Date.now();
 const find=target=>target?.closest?.(selector)||null;
 const values=button=>{const id=Number(button?.dataset.id),index=Number(button?.dataset.index);return Number.isSafeInteger(id)&&id>=0&&id<64&&Number.isSafeInteger(index)&&index>=-1&&index<64?{id,index}:null;};
 const disabled=button=>!button||button.disabled||button.getAttribute('aria-disabled')==='true'||!values(button);
 const same=(a,b)=>a===b||!!(a&&b&&a.dataset.id===b.dataset.id&&a.dataset.index===b.dataset.index);
 const cancel=()=>{if(press){view.clearTimeout(press.timer);press.button.classList.remove('appSkillInspectHeld');press=null;}};
 const abort=()=>{if(press)suppressed={button:press.button,pointerId:press.pointerId,x:press.x,y:press.y,until:clock()+1000};cancel();};
 const inspect=button=>{if(disabled(button)||!button.isConnected)return;const {id,index}=values(button);onInspect(id,index,button);};
 const down=event=>{
  if(event.isPrimary===false)return;cancel();suppressed=null;recentContext=null;
  if(event.button!==0)return;const button=find(event.target);if(disabled(button))return;
  const active={button,pointerId:event.pointerId,x:event.clientX,y:event.clientY,started:clock(),qualified:false,timer:null};
  active.timer=view.setTimeout(()=>{if(press!==active)return;active.qualified=true;if(active.button.isConnected&&!disabled(active.button))active.button.classList.add('appSkillInspectHeld');},duration);press=active;
 };
 const move=event=>{if(press&&event.pointerId===press.pointerId&&Math.hypot(event.clientX-press.x,event.clientY-press.y)>10)abort();};
 const up=event=>{
  if(!press||event.pointerId!==press.pointerId)return;const active=press,qualified=active.qualified||clock()-active.started>=duration;
  let button=active.button;if(!button.isConnected){const replacement=find(event.target);if(same(button,replacement))button=replacement;}
  cancel();if(!qualified)return;
  suppressed={button,pointerId:event.pointerId,x:event.clientX,y:event.clientY,until:clock()+1000};event.preventDefault();event.stopImmediatePropagation();
  inspect(button);
 };
 const click=event=>{
  const activeButton=find(event.target);if(press&&same(press.button,activeButton)&&(press.qualified||clock()-press.started>=duration)){event.preventDefault();event.stopImmediatePropagation();return;}
  if(!suppressed)return;if(clock()>suppressed.until){suppressed=null;return;}
  const button=find(event.target);if(!button||!same(button,suppressed.button))return;
  event.preventDefault();event.stopImmediatePropagation();suppressed=null;
 };
 const context=event=>{
  const button=find(event.target);if(disabled(button))return;event.preventDefault();event.stopImmediatePropagation();
  if(press&&same(press.button,button)){press.qualified=true;return;}
  if(recentContext&&same(recentContext.button,button)&&clock()<recentContext.until)return;
  cancel();recentContext={button,until:clock()+450};inspect(button);
 };
 const key=event=>{
  if(!((event.shiftKey&&event.key==='F10')||event.key==='ContextMenu')||event.repeat)return;
  const button=find(event.target);if(disabled(button))return;event.preventDefault();event.stopImmediatePropagation();cancel();recentContext={button,until:clock()+450};inspect(button);
 };
 const listeners=[['pointerdown',down],['pointermove',move],['pointerup',up],['pointercancel',abort],['click',click],['contextmenu',context],['keydown',key],['scroll',abort]];
 for(const [type,listener]of listeners)root.addEventListener(type,listener,true);view.addEventListener?.('blur',abort);
 return ()=>{cancel();suppressed=null;recentContext=null;for(const [type,listener]of listeners)root.removeEventListener(type,listener,true);view.removeEventListener?.('blur',abort);};
}
