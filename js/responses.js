// ============================================================
// The single response path: YES. Smera is always free to simply
// close the page without answering — nothing here forces a choice.
// Clicking YES shows a heart beat + a short line, then — a beat
// later — hands off to the epilogue clips if they exist yet
// (full-bleed, like the main film), or fades in a gentle
// "not filmed yet" placeholder right there in the card if they don't.
// ============================================================

const Responses = (() => {
  let yesStep;
  let letterStep;
  let interactiveScene;
  let clip5Stage;
  let onRestart;

  // How long the heart + "is that a date?" message gets to breathe
  // before the epilogue (or its placeholder) takes over.
  const REVEAL_DELAY_MS = 1800;

  function revealPlaceholder() {
    const placeholder = document.getElementById('acceptance-placeholder');
    const reveal = document.getElementById('acceptance-reveal');
    placeholder.hidden = false;
    reveal.classList.remove('is-visible');
    setTimeout(() => reveal.classList.add('is-visible'), REVEAL_DELAY_MS);
  }

  function handOffToClip5(urls) {
    setTimeout(() => {
      deactivateStep(yesStep);
      deactivateStep(interactiveScene);
      activateStep(clip5Stage);
      Clip5.play(urls);
    }, REVEAL_DELAY_MS);
  }

  function handleResponse() {
    deactivateStep(letterStep);
    activateStep(yesStep);

    const urls = SITE_CONFIG.acceptanceClips;
    if (urls && urls.length) {
      handOffToClip5(urls);
    } else {
      revealPlaceholder();
    }
  }

  function handleBack() {
    deactivateStep(yesStep);
    if (clip5Stage.classList.contains('is-active')) {
      Clip5.reset();
      deactivateStep(clip5Stage);
      activateStep(interactiveScene);
    }
    activateStep(letterStep);
  }

  function init({ onRestart: restart } = {}) {
    onRestart = restart;
    yesStep = document.getElementById('response-yes');
    letterStep = document.getElementById('letter-step');
    interactiveScene = document.getElementById('interactive-scene');
    clip5Stage = document.getElementById('clip5-stage');

    Clip5.init();

    document.getElementById('letter-actions').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-response]');
      if (btn) handleResponse();
    });

    document.getElementById('app').addEventListener('click', (e) => {
      // "Back to the letter" (the placeholder, mid-story) rewinds one
      // step; "Back to the beginning" (after the whole epilogue has
      // played) restarts the experience from the start screen.
      if (e.target.closest('[data-back="letter"]')) {
        handleBack();
      } else if (e.target.closest('[data-back="start"]') && onRestart) {
        onRestart();
      }
    });
  }

  return { init };
})();
