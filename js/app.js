// ============================================================
// Wires the start screen → film → interactive scene together.
// ============================================================

(function () {
  function setViewportHeight() {
    document.documentElement.style.setProperty('--vh', `${window.innerHeight * 0.01}px`);
  }
  setViewportHeight();
  window.addEventListener('resize', setViewportHeight);
  window.addEventListener('orientationchange', setViewportHeight);

  // Relative url()s inside a custom property resolve against the
  // stylesheet that reads them (css/style.css), not index.html, so
  // this needs a root-relative path.
  document.documentElement.style.setProperty(
    '--frozen-frame',
    `url("/${SITE_CONFIG.frozenFrame}")`
  );

  const startScreen = document.getElementById('start-screen');
  const filmStage = document.getElementById('film-stage');
  const interactiveScene = document.getElementById('interactive-scene');
  const startBtn = document.getElementById('start-btn');
  const skipBtn = document.getElementById('skip-btn');
  const envelopeBtn = document.getElementById('envelope');

  function goToInteractiveScene() {
    deactivateStep(filmStage);
    activateStep(interactiveScene);
    activateStep(document.getElementById('envelope-step'));
    Petals.start();
  }

  function beginStory() {
    deactivateStep(startScreen);
    activateStep(filmStage);
    Sequencer.start();
  }

  // Once the whole epilogue has played through, "back" goes all the
  // way to the start screen rather than just to the letter — so the
  // envelope, the letter's reveal and the film itself all need to be
  // put back the way they were the very first time.
  function restartExperience() {
    Petals.stop();
    Clip5.reset();
    deactivateStep(document.getElementById('clip5-stage'));
    deactivateStep(document.getElementById('response-yes'));
    deactivateStep(document.getElementById('letter-step'));
    deactivateStep(interactiveScene);
    deactivateStep(filmStage);

    envelopeBtn.classList.remove('is-open');
    envelopeBtn.disabled = false;
    envelopeBtn.removeAttribute('aria-disabled');

    const actionsEl = document.getElementById('letter-actions');
    actionsEl.hidden = true;
    actionsEl.classList.remove('is-visible');

    activateStep(startScreen);
  }

  Sequencer.init({
    stageEl: filmStage,
    dots: Array.from(document.querySelectorAll('.film-progress .dot')),
    onEnd: goToInteractiveScene,
  });

  Letter.init({});

  Responses.init({ onRestart: restartExperience });

  startBtn.addEventListener('click', beginStory);

  skipBtn.addEventListener('click', () => {
    Sequencer.skip();
  });

  envelopeBtn.addEventListener('click', () => {
    if (envelopeBtn.disabled) return;
    Letter.openEnvelope({
      envelopeBtn,
      envelopeStep: document.getElementById('envelope-step'),
      letterStep: document.getElementById('letter-step'),
      paperEl: document.getElementById('letter-paper'),
      actionsEl: document.getElementById('letter-actions'),
    });
  });
})();
