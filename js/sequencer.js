// ============================================================
// Plays the four story clips back-to-back as one continuous
// film. Two video layers (each a synced blurred background +
// contained foreground pair) take turns in front: while one
// plays, the other quietly loads the next clip out of sight, so
// the hand-off between clips is an instant swap with no reload
// stutter — plus a skip control and a graceful fallback if a
// clip fails to load.
// ============================================================

const Sequencer = (() => {
  const clips = SITE_CONFIG.clips;
  let layers; // [{ wrap, bg, main, hasError }, { ... }]
  let frontIndex = 0;
  let progressDots, onFinished;
  let index = 0;
  let finished = false;

  function backIndex() {
    return frontIndex === 0 ? 1 : 0;
  }

  function updateDots() {
    progressDots.forEach((dot, i) => {
      dot.classList.toggle('is-done', i < index);
      dot.classList.toggle('is-current', i === index);
    });
  }

  function preload(layer, clip) {
    layer.hasError = false;
    if (!clip) {
      layer.main.removeAttribute('src');
      layer.bg.removeAttribute('src');
      return;
    }
    layer.main.poster = clip.poster || '';
    layer.bg.poster = clip.poster || '';
    layer.main.src = clip.src;
    layer.bg.src = clip.src;
    layer.main.load();
    layer.bg.load();
  }

  function showStuckFallback(layer) {
    const stage = document.getElementById('film-stage');
    if (stage.querySelector('.resume-btn')) return;
    const btn = document.createElement('button');
    btn.className = 'skip-btn resume-btn';
    btn.style.left = '16px';
    btn.style.right = 'auto';
    btn.textContent = 'Tap to continue ▶';
    btn.addEventListener('click', () => {
      Promise.all([layer.main.play(), layer.bg.play()]).finally(() => btn.remove());
    });
    stage.appendChild(btn);
  }

  function playLayer(layer) {
    const tryPlay = () => {
      // Keep the blurred duplicate perfectly in sync with the real video.
      layer.bg.currentTime = layer.main.currentTime;
      Promise.all([layer.main.play(), layer.bg.play()]).catch(() => {
        // Autoplay was blocked for some reason even after the user
        // gesture — fall back to a tap-to-continue state rather than
        // a silently stuck screen.
        showStuckFallback(layer);
      });
    };

    if (layer.main.readyState >= 2) {
      tryPlay();
    } else {
      layer.main.addEventListener('loadeddata', tryPlay, { once: true });
    }
  }

  function advance() {
    index += 1;
    if (index >= clips.length) {
      finish();
      return;
    }

    const newFrontIndex = backIndex();
    const newFront = layers[newFrontIndex];
    const oldFront = layers[frontIndex];

    oldFront.wrap.classList.remove('is-front');
    newFront.wrap.classList.add('is-front');
    oldFront.main.pause();
    oldFront.bg.pause();

    frontIndex = newFrontIndex;
    updateDots();

    if (newFront.hasError) {
      // The clip that was quietly loading in the background failed —
      // skip it exactly as a live playback error would.
      advance();
      return;
    }

    playLayer(newFront);
    // Start loading the clip after this one into the layer now behind.
    preload(oldFront, clips[index + 1]);
  }

  function finish() {
    if (finished) return;
    finished = true;
    // Skipping mid-clip must stop the download/playback outright —
    // otherwise a hidden layer keeps streaming in the background,
    // competing for bandwidth with whatever plays next.
    layers.forEach((layer) => {
      layer.main.pause();
      layer.bg.pause();
    });
    if (onFinished) onFinished();
  }

  function init({ stageEl, dots, onEnd }) {
    progressDots = dots;
    onFinished = onEnd;

    layers = Array.from(stageEl.querySelectorAll('.video-layer')).map((wrap) => ({
      wrap,
      bg: wrap.querySelector('.bg-blur'),
      main: wrap.querySelector('.main-video'),
      hasError: false,
    }));

    layers.forEach((layer) => {
      layer.main.addEventListener('ended', () => {
        if (layer === layers[frontIndex]) advance();
      });
      layer.main.addEventListener('error', () => {
        if (layer === layers[frontIndex]) {
          advance();
        } else {
          layer.hasError = true;
        }
      });
      // If the blurred copy ever drifts, nudge it back in sync.
      layer.main.addEventListener('timeupdate', () => {
        if (Math.abs(layer.bg.currentTime - layer.main.currentTime) > 0.35) {
          layer.bg.currentTime = layer.main.currentTime;
        }
      });
    });
  }

  function start() {
    index = 0;
    finished = false;
    frontIndex = 0;
    layers.forEach((layer, i) => layer.wrap.classList.toggle('is-front', i === 0));
    updateDots();

    preload(layers[0], clips[0]);
    playLayer(layers[0]);
    preload(layers[1], clips[1]);
  }

  function skip() {
    finish();
  }

  return { init, start, skip };
})();
