// ============================================================
// Clip 5 — the answer. Plays only once Smera taps YES, full-bleed
// like the main film: a synced blurred background + contained
// foreground video, exactly like Sequencer, but for one clip with
// no skip control (it must play through, uninterrupted) and a
// quiet ending screen once it's run its course.
// ============================================================

const Clip5 = (() => {
  let stage, bg, main, ending;
  let started = false;

  function showStuckFallback() {
    if (stage.querySelector('.resume-btn')) return;
    const btn = document.createElement('button');
    btn.className = 'skip-btn resume-btn';
    btn.style.left = '50%';
    btn.style.right = 'auto';
    btn.style.transform = 'translateX(-50%)';
    btn.textContent = 'Tap to continue ▶';
    btn.addEventListener('click', () => {
      Promise.all([main.play(), bg.play()]).finally(() => btn.remove());
    });
    stage.appendChild(btn);
  }

  function showEnding() {
    ending.hidden = false;
    requestAnimationFrame(() => ending.classList.add('is-visible'));
  }

  function play(url) {
    if (started) return;
    started = true;
    ending.hidden = true;
    ending.classList.remove('is-visible');

    // On a repeat visit, the browser treats reassigning the same src
    // as a no-op rather than a fresh load, so readyState and
    // currentTime are left wherever last time's clip ended — force
    // both back to the start explicitly rather than relying on the
    // reload to do it.
    main.src = url;
    bg.src = url;

    const tryPlay = () => {
      main.currentTime = 0;
      bg.currentTime = 0;
      Promise.all([main.play(), bg.play()]).catch(showStuckFallback);
    };

    if (main.readyState >= 2) {
      tryPlay();
    } else {
      main.addEventListener('loadeddata', tryPlay, { once: true });
    }

    main.addEventListener('ended', showEnding, { once: true });
  }

  function reset() {
    started = false;
    main.pause();
    bg.pause();
    ending.hidden = true;
    ending.classList.remove('is-visible');
    const resumeBtn = stage.querySelector('.resume-btn');
    if (resumeBtn) resumeBtn.remove();
  }

  function init() {
    stage = document.getElementById('clip5-stage');
    bg = document.getElementById('clip5-bg-blur');
    main = document.getElementById('clip5-main-video');
    ending = document.getElementById('clip5-ending');

    // If the blurred copy ever drifts, nudge it back in sync.
    main.addEventListener('timeupdate', () => {
      if (Math.abs(bg.currentTime - main.currentTime) > 0.35) {
        bg.currentTime = main.currentTime;
      }
    });
  }

  return { init, play, reset };
})();
