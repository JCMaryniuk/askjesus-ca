const SETTINGS = [
  {place:'First Light docks', target:'Fishing spot', x:56, y:54, action:'Cast', choose:'Choose a catch'},
  {place:'First Light kitchen', target:'Cooking pan', x:86, y:59, action:'Cook', choose:'Choose a recipe'},
  {place:'First Light woodlot', target:'Timber stack', x:78, y:62, action:'Chop', choose:'Choose timber'},
  {place:'First Light mine', target:'Ore vein', x:50, y:44, action:'Mine', choose:'Choose a vein'},
  {place:'First Light forge', target:'Anvil', x:50, y:42, action:'Forge', choose:'Choose an ingot'},
  {place:'Church of First Light', target:'Reading desk', x:50, y:43, action:'Study', choose:'Choose a lesson'},
];

const COOKING = ['Chop', 'Add ingredients', 'Wait', 'Flip', 'Serve'];
const FORGING = ['Heat', 'Hammer', 'Hammer', 'Hammer', 'Quench'];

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
  return SETTINGS[round.skill].action;
}

function hudState(round, marker, status) {
  if (round.skill === 5) return {status};
  const fishing = round.skill === 0;
  const cookingWait = round.skill === 1 && round.step === 2;
  const disabled = round.phase === 'waiting' || cookingWait && round.time < 2;
  const progress = fishing ? round.progress : round.hits / (round.skill === 4 ? 5 : round.skill === 1 ? 4 : 3);
  let hint = 'Time your action in the green band.';
  if (fishing) {
    hint = round.phase === 'reel' ? `Tension ${Math.round(round.tension * 100)}% · Catch ${Math.round(round.progress * 100)}%` :
      round.phase === 'bite' ? 'Tap the fishing spot now.' : round.phase === 'cast' ? 'Cast into the water to begin.' : 'Watch for a bite.';
  } else if (cookingWait) {
    hint = round.time < 2 ? `Ready in ${Math.ceil(2 - round.time)}s` : 'The pan is ready for the next step.';
  }
  return {status, disabled, progress, hint, action:actionLabel(round), marker:fishing ? round.tension : marker, urgent:round.phase === 'bite', meterVisible:round.phase === 'reel' || !fishing && !cookingWait};
}

export function updateLifeSceneHud({round, marker, status, feedback = ''}) {
  const scene = document.querySelector('.lifePicture[data-mode="activity"]');
  if (!scene || !round) return;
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
  setText('#lifeAction .lifeTargetLabel', hud.action);
  setText('#lifeHint', hud.hint);
  scene.querySelector('#lifeMarker').style.left = `${hud.marker * 100}%`;
  scene.querySelector('#lifeProgress').value = hud.progress;
  scene.querySelector('.lifeTiming').hidden = !hud.meterVisible;
}

function workbench({round, marker, status, feedback, question, button, escape}) {
  const hud = hudState(round, marker, status);
  if (round.skill === 5) return `<div class="lifeDock lifeStudy">
    <h3>${escape(question.prompt)}</h3><p class="lifeCitation">${escape(question.citation)}</p>
    <div class="lifeAnswers">${question.answers.map(({id, label}) => button('lifeAnswer', escape(label), `data-index="${id}"`)).join('')}</div>
  </div>`;
  const place = SETTINGS[round.skill].target;
  return `<button type="button" class="button lifeTarget" id="lifeAction" data-action="lifeAct"
      aria-disabled="${hud.disabled}" data-urgent="${hud.urgent}">
      <span class="lifeTargetPlace">${place}</span><span class="lifeTargetLabel">${escape(hud.action)}</span>
    </button>
    <div class="lifeDock lifeWorkbench">
      <div class="lifeWorkHeader"><h3 id="lifeStatus">${escape(hud.status)}</h3>
        <p id="lifeFeedback" role="status">${escape(feedback)}</p></div>
      <div class="lifeTiming" ${hud.meterVisible ? '' : 'hidden'}>
        <div class="lifeMeter" aria-hidden="true"><span class="lifeSafe"></span><i id="lifeMarker" style="left:${hud.marker * 100}%"></i></div>
        <progress id="lifeProgress" max="1" value="${hud.progress}" aria-label="Activity progress"></progress>
      </div>
      <p id="lifeHint">${escape(hud.hint)}</p>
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
      <p>${escape(lesson)}</p>${button('lifeLessonDone', 'Let’s begin')}</div><div data-dialogue-audio="life-${tab}"></div></div>`;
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
  return `<div class="overlay lifePictureOverlay" id="overlay"><section class="modal lifePicture" data-screen="life" data-mode="${mode}" data-skill="${tab}"
      role="dialog" aria-modal="true" aria-labelledby="lifeTitle" style="--life-x:${setting.x}%;--life-y:${setting.y}%">
    <img class="lifePictureArt" src="${escape(art)}" alt="">
    <header class="lifePictureHeader"><div class="lifeTitle"><span class="eyebrow">${setting.place}</span>
      <h2 id="lifeTitle">${escape(skill)}</h2><span>Level ${level} · ${xp} XP</span></div>${back}</header>
    ${content}
  </section></div>`;
}
