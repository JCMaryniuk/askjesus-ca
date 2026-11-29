import {appPreferences} from './app-quality.mjs';
import {timingWindow} from './life-skills-core.mjs';
export const LIFE_SETTINGS = [
  {place:'First Light docks', target:'Fishing spot', x:56, y:65, action:'Cast', choose:'Choose a catch'},
  {place:'First Light kitchen', target:'Cooking hearth', x:50, y:44, action:'Cook', choose:'Choose a recipe'},
  {place:'First Light woodlot', target:'Oak trunk', x:46, y:44, action:'Chop', choose:'Choose timber'},
  {place:'First Light mine', target:'Ore vein', x:50, y:44, action:'Mine', choose:'Choose a vein'},
  {place:'First Light forge', target:'Hot ingot', x:45, y:51, action:'Forge', choose:'Choose an ingot'},
  {place:'Church of First Light', target:'Reading desk', x:50, y:43, action:'Study', choose:'Choose a lesson'},
  {place:'First Light animal sanctuary', target:'Meadow stag', x:50, y:47, action:'Befriend', choose:'Choose an animal to care for'},
];
const SETTINGS=LIFE_SETTINGS;

const COOKING = ['Chop', 'Add ingredients', 'Wait', 'Flip', 'Serve'];
const FORGING = ['Heat', 'Hammer', 'Hammer', 'Hammer', 'Quench'];
// Resource bounds in the original illustration, not percentages of the viewport.
export const LIFE_RESOURCES = [[40,49,25,14],[25,32,44,33],[19,2,25,77],[14,18,33,56],[35,47,19,10],[18,29,59,45],[25,12,34,69]];
const RESOURCES=LIFE_RESOURCES;
const RESOURCE_FOCUS = [50,50,32,34,50,50,50];

export function lifeResourceRect(tab,{width,height,naturalWidth,naturalHeight}){
  const resource=RESOURCES[tab];if(!resource||!naturalWidth||!naturalHeight||!width||!height)return null;
  const [x,y,rw,rh]=resource,scale=Math.max(width/naturalWidth,height/naturalHeight),w=naturalWidth*scale,h=naturalHeight*scale;
  const left=(width-w)*RESOURCE_FOCUS[tab]/100+w*x/100,top=(height-h)/2+h*y/100;
  return {left:Math.max(0,left),top:Math.max(0,top),width:Math.max(0,Math.min(width,left+w*rw/100)-Math.max(0,left)),height:Math.max(0,Math.min(height,top+h*rh/100)-Math.max(0,top))};
}

export function alignLifeResource(scene=document.querySelector('.lifePicture[data-mode="activity"]')) {
  const art=scene?.querySelector('.lifePictureArt'),target=scene?.querySelector('#lifeAction');
  if(!art?.naturalWidth||!target)return;
  const rect=lifeResourceRect(Number(scene.dataset.skill),{width:scene.clientWidth,height:scene.clientHeight,naturalWidth:art.naturalWidth,naturalHeight:art.naturalHeight});if(!rect)return;
  Object.assign(target.style,Object.fromEntries(Object.entries(rect).map(([key,value])=>[key,`${value}px`])));
}

function actionLabel(round) {
  if (round.skill === 0) {
    if (round.phase === 'reel') return round.reel ? 'Rest the line' : 'Reel in';
    return {cast:'Cast line', waiting:'Waiting for a bite', bite:'Hook now'}[round.phase];
  }
  if (round.skill === 1) {
    if (round.step === 2) return round.time < 2 ? 'Let it cook' : 'Continue';
    return COOKING[round.step];
  }
  if (round.skill === 4) return FORGING[round.step];
  if (round.skill === 6) return ['Approach calmly','Offer food','Reassure'][round.step]||'Trust earned';
  return SETTINGS[round.skill].action;
}

export function lifeHudState(round, marker, status) {
  if (round.skill === 5) return {status};
  const fishing = round.skill === 0;
  const cookingWait = round.skill === 1 && round.step === 2;
  const disabled = round.phase === 'waiting' || cookingWait && round.time < 2;
  const progress = fishing ? round.progress : round.skill===6 ? round.trust : round.hits / (round.skill === 4 ? 5 : round.skill === 1 ? 4 : 3);
  let hint = 'Time your action in the green band.';
  if (fishing) {
    hint = round.phase === 'reel' ? `Tension ${Math.round(round.tension * 100)}% · Catch ${Math.round(round.progress * 100)}%` :
      round.phase === 'bite' ? 'Tap the fishing spot now.' : round.phase === 'cast' ? 'Cast into the water to begin.' : 'Watch for a bite.';
  } else if (cookingWait) {
    hint = round.time < 2+round.tier*.15 ? `Ready in ${Math.ceil(2+round.tier*.15 - round.time)}s` : 'The pan is ready. Do not let it burn.';
  } else if(round.skill===2){hint='Find the sound section of the trunk. Its green band changes after each strike.';
  } else if(round.skill===3){hint='Pressure rises from left to right. Release it in the green band.';
  } else if(round.skill===4){hint=round.step===0?'Heat the metal into the green band.':round.step===4?'Quench while the shaped metal is still warm.':'Three steady strokes shape the metal.';
  } else if(round.skill===6){hint=round.time<round.settle?'Wait for the stag to settle.':'Select the stag in the green calm band. Kindness cannot be rushed.';
  }
  return {status:round.skill===6?`${actionLabel(round)} · Trust ${Math.round(round.trust*100)}%`:status, disabled, progress, hint, action:actionLabel(round), marker:fishing ? round.tension : marker, urgent:round.phase === 'bite', meterVisible:round.phase === 'reel' || !fishing && !cookingWait,window:timingWindow(round)};
}
const hudState=lifeHudState;
let effectAudio;
function lifeFeedbackSound(round){
  if(!['good','miss'].includes(round.feedbackKind)||!globalThis.navigator?.userActivation?.hasBeenActive)return;
  try{
    if(localStorage.getItem('sarko-effects')==='off')return;
    if(appPreferences.get('effects')<=0)return;const Audio=globalThis.AudioContext||globalThis.webkitAudioContext;if(!Audio)return;
    effectAudio??=new Audio();if(effectAudio.state==='suspended')effectAudio.resume().catch(()=>{});
    const now=effectAudio.currentTime,notes=round.feedbackKind==='miss'?[180]:round.skill===6?[392,494,587]:round.skill===3?[660,880]:[440,660];
    notes.forEach((frequency,i)=>{const oscillator=effectAudio.createOscillator(),gain=effectAudio.createGain();oscillator.type=round.skill===3?'triangle':'sine';oscillator.frequency.value=frequency;gain.gain.setValueAtTime(0,now+i*.07);gain.gain.linearRampToValueAtTime(.025*appPreferences.get('effects'),now+i*.07+.012);gain.gain.exponentialRampToValueAtTime(.001,now+i*.07+.18);oscillator.connect(gain);gain.connect(effectAudio.destination);oscillator.start(now+i*.07);oscillator.stop(now+i*.07+.2);});
  }catch{/* Effects must never interrupt resource input. */}
}

export function updateLifeSceneHud({round, marker, status, feedback = ''}) {
  const scene = document.querySelector('.lifePicture[data-mode="activity"]');
  if (!scene || !round) return;
  alignLifeResource(scene);
  const hud = hudState(round, marker, status);
  const setText = (selector, value) => {
    const element = scene.querySelector(selector);
    if (element && element.textContent !== value) element.textContent = value;
  };
  setText('#lifeStatus', hud.status);
  setText('#lifeFeedback', feedback);
  if (round.skill === 5) return;
  const button = scene.querySelector('#lifeAction');
  button.setAttribute('aria-disabled', String(hud.disabled));
  button.dataset.urgent = String(hud.urgent);
  button.setAttribute('aria-label', `${hud.action} · ${SETTINGS[round.skill].target}`);
  setText('#lifeActionLabel', hud.action);
  setText('#lifeHint', hud.hint);
  scene.querySelector('#lifeMarker').style.left = `${hud.marker * 100}%`;
  const safe=scene.querySelector('.lifeSafe');safe.style.left=`${(hud.window.center-hud.window.width/2)*100}%`;safe.style.width=`${hud.window.width*100}%`;
  scene.querySelector('#lifeProgress').value = hud.progress;
  scene.querySelector('.lifeTiming').hidden = !hud.meterVisible;
  scene.dataset.step=String(round.step);scene.dataset.feedback=round.feedbackKind||'';
  const serial=String(round.feedbackSerial||0);
  if(scene.dataset.feedbackSerial!==serial){scene.dataset.feedbackSerial=serial;scene.querySelector('.lifeFeedbackBurst')?.remove();if(round.feedbackKind==='good'){const burst=document.createElement('span');burst.className='lifeFeedbackBurst';burst.setAttribute('aria-hidden','true');burst.textContent=round.skill===6?'♥':round.skill===0?'≈':round.skill===3?'✦':'✧';button.append(burst);}if(serial!=='0')lifeFeedbackSound(round);}
}

function workbench({round, marker, status, feedback, question, button, escape}) {
  const hud = hudState(round, marker, status);
  if (round.skill === 5) return round.reading ? `<div class="lifeDock lifeStudy">
    <h3>${escape(question.prompt)}</h3><p class="lifeCitation">${escape(question.citation)}</p>
    <div class="lifeAnswers">${question.answers.map(({id, label}) => button('lifeAnswer', escape(label), `data-index="${id}"`)).join('')}</div>
  </div>` : `<button type="button" class="lifeTarget" id="lifeAction" data-action="lifeRead" aria-label="Read the open book"></button><div class="lifeDock"><h3>Read the book</h3><p>Select the open book to begin your lesson.</p></div>`;
  const place = round.skill===2 ? ['Oak trunk','Ash trunk','Radiant Cedar trunk'][round.tier] : SETTINGS[round.skill].target;
  return `<button type="button" class="lifeTarget" id="lifeAction" data-action="lifeAct"
      aria-label="${escape(hud.action)} · ${place}" aria-disabled="${hud.disabled}" data-urgent="${hud.urgent}"></button>
    <div class="lifeDock lifeWorkbench">
      <div class="lifeWorkHeader"><h3 id="lifeStatus">${escape(hud.status)}</h3>
        <p id="lifeFeedback" role="status">${escape(feedback)}</p></div>
      <div class="lifeTiming" ${hud.meterVisible ? '' : 'hidden'}>
        <div class="lifeMeter" aria-hidden="true"><span class="lifeSafe" style="left:${(hud.window.center-hud.window.width/2)*100}%;width:${hud.window.width*100}%"></span><i id="lifeMarker" style="left:${hud.marker * 100}%"></i></div>
        <progress id="lifeProgress" max="1" value="${hud.progress}" aria-label="Activity progress"></progress>
      </div>
      <p class="lifeResourceInstruction">Select ${place.toLowerCase()} · <strong id="lifeActionLabel">${escape(hud.action)}</strong></p><p id="lifeHint">${escape(hud.hint)}</p>
    </div>`;
}

export function renderLifeScene({tab, skill, art, level, xp, locked, lesson, portrait, round, marker, status, feedback, question, choices, result, supplies, button, escape}) {
  const setting = SETTINGS[tab];
  const mode = locked ? 'locked' : lesson ? 'lesson' : round ? 'activity' : supplies ? 'supplies' : 'choose';
  const back = mode === 'activity' ? button('lifeCancel', 'Leave attempt', `aria-label="${tab === 1 || tab === 4 ? 'Leave attempt and forfeit ingredients' : 'Leave attempt'}"`) :
    mode === 'supplies' ? button('lifeSupplies', 'Back to activity') : button('town', 'First Light');
  let content;
  if (mode === 'locked') {
    content = `<div class="lifeDock"><h3>Locked</h3><p>${escape(locked)}</p></div>`;
  } else if (mode === 'lesson') {
    content = `<div class="lifeDock lifeMentor"><img src="${escape(portrait)}" alt=""><div><span class="eyebrow">Diago</span>
      <p>${escape(lesson)}</p>${button('lifeLessonDone', 'Let’s begin')}</div>${tab===6?'':`<div data-dialogue-audio="life-${tab}"></div>`}</div>`;
  } else if (mode === 'activity') {
    content = workbench({round, marker, status, feedback, question, button, escape});
  } else if (mode === 'supplies') {
    content = `<div class="lifeDock lifeChoose"><h3>Meals & supplies</h3><div class="lifeChoices">${supplies}</div></div>`;
  } else {
    content = `<div class="lifeDock lifeChoose">
      <div class="lifeChooseHeader"><h3>${setting.choose}</h3>${button('lifeTutorial', 'Lesson')}${button('lifeSupplies', 'Supplies')}</div>
      ${tab === 1 || tab === 4 ? '<p class="lifeIngredients">Starting uses the listed ingredients.</p>' : ''}
      ${result ? `<p class="lifeSceneResult" role="status">${escape(result)}</p>` : ''}
      <div class="lifeChoices" aria-label="${setting.choose}">${choices.map(choice => `<article class="lifeChoice">
        <div><strong>${escape(choice.name)}</strong>${choice.requirements ? `<small>${escape(choice.requirements)}</small>` : ''}</div>
        ${button('lifeStart', choice.locked ? `Level ${choice.level}` : choice.missing ? 'Missing supplies' : setting.action,
          `data-index="${choice.id}" aria-label="${escape(`${setting.action} ${choice.name}`)}"`, choice.locked || choice.missing)}
      </article>`).join('')}</div>
    </div>`;
  }
  return `<div class="overlay lifePictureOverlay" id="overlay"><section class="modal lifePicture" data-screen="life" data-mode="${mode}" data-skill="${tab}" data-step="${round?.step||0}" data-feedback="${round?.feedbackKind||''}"
      role="dialog" aria-modal="true" aria-labelledby="lifeTitle" style="--life-x:${setting.x}%;--life-y:${setting.y}%;--resource-focus:${RESOURCE_FOCUS[tab]}%">
    <img class="lifePictureArt" src="${escape(art)}" alt="">
    <header class="lifePictureHeader"><div class="lifeTitle"><span class="eyebrow">${setting.place}</span>
      <h2 id="lifeTitle">${escape(skill)}</h2><span>Level ${level} · ${xp} XP</span></div>${back}</header>
    ${content}
  </section></div>`;
}
