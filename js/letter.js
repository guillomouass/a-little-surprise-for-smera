// ============================================================
// The envelope-opening animation and the progressive reveal of
// the invitation letter.
// ============================================================

const Letter = (() => {
  let onRevealed;

  function typeset(paperEl, lines, actionsEl) {
    paperEl.innerHTML = '';
    paperEl.classList.remove('is-scrollable');
    lines.forEach((line, i) => {
      const p = document.createElement('p');
      p.textContent = line;
      p.style.animationDelay = `${i * 550}ms`;
      paperEl.appendChild(p);
    });
    const fade = document.createElement('div');
    fade.className = 'letter-fade';
    fade.setAttribute('aria-hidden', 'true');
    paperEl.appendChild(fade);

    const totalDelay = lines.length * 550 + 500;
    setTimeout(() => {
      actionsEl.hidden = false;
      requestAnimationFrame(() => actionsEl.classList.add('is-visible'));
      if (paperEl.scrollHeight > paperEl.clientHeight + 1) {
        paperEl.classList.add('is-scrollable');
      }
    }, totalDelay);
  }

  function openEnvelope({ envelopeBtn, envelopeStep, letterStep, paperEl, actionsEl }) {
    envelopeBtn.classList.add('is-open');
    envelopeBtn.disabled = true;
    envelopeBtn.setAttribute('aria-disabled', 'true');

    // Let the flap/seal animation play, then hand off to the letter card.
    setTimeout(() => {
      deactivateStep(envelopeStep);
      activateStep(letterStep);
      typeset(paperEl, SITE_CONFIG.letterText, actionsEl);
      if (onRevealed) onRevealed();
    }, 900);
  }

  function init({ onReveal } = {}) {
    onRevealed = onReveal;
  }

  return { init, openEnvelope };
})();
