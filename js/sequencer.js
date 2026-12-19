// ============================================================
// Plays the four story clips back-to-back as one continuous
// film: synced blurred background + contained foreground video,
// smooth clip-to-clip transitions, a skip control, and a
// graceful fallback if a clip fails to load.
// ============================================================

const Sequencer = (() => {
  const clips = SITE_CONFIG.clips;
  let bg, main, progressDots, onFinished;
  let index = 0;
  let finished = false;

  function preloadNext(i) {
    const next = clips[i + 1];
    if (!next) return;
    // Warm the HTTP cache for the next clip so the hand-off is instant,
    // without a <link rel=preload> (inconsistently supported for video
    // across engines, and noisy in the console where it isn't).
    fetch(next.src, { mode: 'same-origin' }).catch(() => {});
  }

  function updateDots() {
    progressDots.forEach((dot, i) => {
      dot.classList.toggle('is-done', i < index);
      dot.classList.toggle('is-current', i === index);
    });
  }

  function loadClip(i) {
    const clip = clips[i];
    if (!clip) return;

    main.poster = clip.poster || '';
    bg.poster = clip.poster || '';
    main.src = clip.src;
    bg.src = clip.src;
    updateDots();
    preloadNext(i);

    const tryPlay = () => {
      // Keep the blurred duplicate perfectly in sync with the real video.
      bg.currentTime = main.currentTime;
      Promise.all([main.play(), bg.play()]).catch(() => {
        // Autoplay was blocked for some reason even after the user
        // gesture — fall back to a tap-to-continue state rather than
        // a silently stuck screen.
        showStuckFallback();
      });
    };

    if (main.readyState >= 2) {
      tryPlay();
    } else {
      main.addEventListener('loadeddata', tryPlay, { once: true });
    }

    main.onerror = () => handleClipError(i);
  }

  function showStuckFallback() {
    const stage = document.getElementById('film-stage');
    if (stage.querySelector('.resume-btn')) return;
    const btn = document.createElement('button');
    btn.className = 'skip-btn resume-btn';
    btn.style.left = '16px';
    btn.style.right = 'auto';
    btn.textContent = 'Tap to continue ▶';
    btn.addEventListener('click', () => {
      Promise.all([main.play(), bg.play()]).finally(() => btn.remove());
    });
    stage.appendChild(btn);
  }

  function handleClipError(i) {
    console.warn(`Clip ${i + 1} failed to load, skipping to the next step.`);
    advance();
  }

  function advance() {
    index += 1;
    if (index >= clips.length) {
      finish();
      return;
    }
    loadClip(index);
  }

  function finish() {
    if (finished) return;
    finished = true;
    main.removeEventListener('ended', advance);
    // Skipping mid-clip must stop the download/playback outright —
    // otherwise the hidden video keeps streaming and cycling through
    // the remaining clips in the background, competing for bandwidth
    // with whatever plays next (the interactive scene's own videos).
    main.pause();
    bg.pause();
    if (onFinished) onFinished();
  }

  function init({ bgEl, mainEl, dots, onEnd }) {
    bg = bgEl;
    main = mainEl;
    progressDots = dots;
    onFinished = onEnd;

    main.addEventListener('ended', advance);
    // If the blurred copy ever drifts, nudge it back in sync.
    main.addEventListener('timeupdate', () => {
      if (Math.abs(bg.currentTime - main.currentTime) > 0.35) {
        bg.currentTime = main.currentTime;
      }
    });
  }

  function start() {
    index = 0;
    finished = false;
    loadClip(0);
  }

  function skip() {
    finish();
  }

  return { init, start, skip };
})();
