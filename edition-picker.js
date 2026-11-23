(() => {
  let panel = null;
  let previousIntroFlag = false;
  let previousFocus = null;
  let previousButtons = [];
  let nextMove = 0;
  let releasingPad = false;
  const buttons = () => [...(panel?.querySelectorAll('button') || [])];
  const getPad = () => [...(navigator.getGamepads?.() || [])].find(Boolean);
  function choose(edition) {
    if (!panel) return;
    panel.remove();
    panel = null;
    const app = document.querySelector('#app');
    if (app) { app.inert = false; app.removeAttribute('aria-hidden'); }
    document.body.classList.remove('choosingEdition');
    globalThis.sarkoIntroPlaying = previousIntroFlag;
    globalThis.sarkoEditionPickerOpen = false;
    if (edition === 'junior') { location.assign('junior/'); return; }
    // Consume the complete A press so the game's controller cannot select
    // Continue/New Game with the same press that chose Classic.
    releasingPad = !!getPad()?.buttons[0]?.pressed;
    if (releasingPad) globalThis.sarkoIntroPlaying = true;
    document.dispatchEvent(new CustomEvent('sarko-edition-chosen', { detail: { edition } }));
    const first = document.querySelector('.titleRail button:not(:disabled)');
    (first || previousFocus)?.focus({ preventScroll: true });
  }
  function show() {
    if (panel || document.querySelector('#studioIntro')) return;
    previousFocus = document.activeElement;
    previousIntroFlag = !!globalThis.sarkoIntroPlaying;
    globalThis.sarkoIntroPlaying = true;
    globalThis.sarkoEditionPickerOpen = true;
    previousButtons = [...(getPad()?.buttons || [])].map(button => button.pressed);
    nextMove = performance.now() + 300;
    panel = document.createElement('section');
    panel.id = 'editionPicker';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
    panel.setAttribute('aria-labelledby', 'editionHeading');
    panel.innerHTML = `<div class="editionContent"><img class="editionCrest" src="icon-180.png" alt=""><p class="editionEyebrow">One world. Two adventures.</p><h1 id="editionHeading">Choose your adventure</h1><div class="editionChoices"><button class="editionCard editionClassic" type="button" data-edition="classic"><img src="assets/Sarko-Menu-Background.jpg" alt="Sarko’s fantasy kingdom"><span class="editionCardCopy"><strong>Sarko Classic</strong><span>The full adventure</span><small>Explore, train, and build your team.</small><b>PLAY CLASSIC <span aria-hidden="true">→</span></b></span></button><button class="editionCard editionJunior" type="button" data-edition="junior"><img src="assets/illustrations/sarko-junior-welcome.png" alt="Friendly lion Sarko and his friends welcome you to a bright fantasy village"><span class="editionCardCopy"><strong>Sarko Junior</strong><span>Ages 4–12</span><small>Easy play. Big pictures. Little reading.</small><b>PLAY JUNIOR <span aria-hidden="true">→</span></b></span></button></div><p class="editionFootnote">Each adventure has its own saves.</p></div>`;
    panel.addEventListener('click', event => {
      const button = event.target.closest('[data-edition]');
      if (button) choose(button.dataset.edition);
    });
    document.body.append(panel);
    document.body.classList.add('choosingEdition');
    const app = document.querySelector('#app');
    if (app) { app.inert = true; app.setAttribute('aria-hidden', 'true'); }
    buttons()[0]?.focus({ preventScroll: true });
  }
  document.addEventListener('keydown', event => {
    if (!panel) return;
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Tab'].includes(event.key)) {
      event.preventDefault(); event.stopImmediatePropagation();
      const all = buttons(), current = all.indexOf(document.activeElement);
      const direction = event.shiftKey || ['ArrowLeft', 'ArrowUp'].includes(event.key) ? -1 : 1;
      all[(current + direction + all.length) % all.length]?.focus();
    } else if (['Enter', ' '].includes(event.key)) {
      event.preventDefault(); event.stopImmediatePropagation();
      const button = buttons().includes(document.activeElement) ? document.activeElement : buttons()[0];
      button?.click();
    } else if (event.key === 'Escape') {
      event.preventDefault(); event.stopImmediatePropagation();
    }
  }, true);
  document.addEventListener('focusin', event => {
    if (panel && !panel.contains(event.target)) buttons()[0]?.focus({ preventScroll: true });
  });
  // The game scopes its own controller to the studio intro while this flag is set.
  // Poll here so its A/Start actions cannot also activate the game underneath.
  setInterval(() => {
    if (!panel) {
      if (releasingPad && !getPad()?.buttons.some(button => button.pressed)) {
        releasingPad = false;
        globalThis.sarkoIntroPlaying = previousIntroFlag;
      }
      return;
    }
    const pad = getPad();
    if (!pad) return;
    const pressed = pad.buttons.map(button => button.pressed), now = performance.now();
    const direction = pressed[14] || pressed[12] || pad.axes[0] < -.55 || pad.axes[1] < -.55 ? -1 : pressed[15] || pressed[13] || pad.axes[0] > .55 || pad.axes[1] > .55 ? 1 : 0;
    if (direction && now >= nextMove) {
      const all = buttons(), current = all.indexOf(document.activeElement);
      all[(current + direction + all.length) % all.length]?.focus();
      nextMove = now + 300;
    }
    if (pressed[0] && !previousButtons[0]) document.activeElement?.closest('[data-edition]')?.click();
    previousButtons = pressed;
  }, 80);
  document.addEventListener('sarko-intro-finished', show);
  document.addEventListener('sarko-choose-edition', show);
  if (!document.querySelector('#studioIntro')) show();
})();
