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

  Sequencer.init({
    bgEl: document.getElementById('bg-blur'),
    mainEl: document.getElementById('main-video'),
    dots: Array.from(document.querySelectorAll('.film-progress .dot')),
    onEnd: goToInteractiveScene,
  });

  Letter.init({});

  Responses.init();

  startBtn.addEventListener('click', () => {
    deactivateStep(startScreen);
    activateStep(filmStage);
    Sequencer.start();
  }, { once: true });

  skipBtn.addEventListener('click', () => {
    Sequencer.skip();
  });

  envelopeBtn.addEventListener('click', () => {
    Letter.openEnvelope({
      envelopeBtn,
      envelopeStep: document.getElementById('envelope-step'),
      letterStep: document.getElementById('letter-step'),
      paperEl: document.getElementById('letter-paper'),
      actionsEl: document.getElementById('letter-actions'),
    });
  }, { once: true });
})();
