// ============================================================
// The epilogue — clip 5 (the answer), then clips 6A-6C, played
// back-to-back once Smera taps YES. Same double-buffered hand-off
// as Sequencer: two video layers (each a synced blurred background
// + contained foreground pair) take turns in front, so switching
// clips is an instant swap with no reload stutter. No skip control
// — each clip must play through, uninterrupted — and a quiet
// ending screen once the whole run has finished.
// ============================================================

const Clip5 = (() => {
  let stage, layers, ending;
  let frontIndex = 0;
  let queue = [];
  let index = 0;
  let started = false;

  function backIndex() {
    return frontIndex === 0 ? 1 : 0;
  }

  function preload(layer, url) {
    layer.hasError = false;
    if (!url) {
      layer.main.removeAttribute('src');
      layer.bg.removeAttribute('src');
      return;
    }
    layer.main.src = url;
    layer.bg.src = url;
    layer.main.load();
    layer.bg.load();
  }

  function showStuckFallback(layer) {
    if (stage.querySelector('.resume-btn')) return;
    const btn = document.createElement('button');
    btn.className = 'skip-btn resume-btn';
    btn.style.left = '50%';
    btn.style.right = 'auto';
    btn.style.transform = 'translateX(-50%)';
    btn.textContent = 'Tap to continue ▶';
    btn.addEventListener('click', () => {
      Promise.all([layer.main.play(), layer.bg.play()]).finally(() => btn.remove());
    });
    stage.appendChild(btn);
  }

  function playLayer(layer) {
    const tryPlay = () => {
      // On a repeat visit a layer may still hold a previous clip at
      // its end point — rewind explicitly rather than relying on the
      // fresh load to do it.
      layer.main.currentTime = 0;
      layer.bg.currentTime = 0;
      Promise.all([layer.main.play(), layer.bg.play()]).catch(() => showStuckFallback(layer));
    };

    if (layer.main.readyState >= 2) {
      tryPlay();
    } else {
      layer.main.addEventListener('loadeddata', tryPlay, { once: true });
    }
  }

  function showEnding() {
    ending.hidden = false;
    requestAnimationFrame(() => ending.classList.add('is-visible'));
  }

  function advance() {
    index += 1;
    if (index >= queue.length) {
      const last = layers[frontIndex];
      last.main.pause();
      last.bg.pause();
      showEnding();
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

    if (newFront.hasError) {
      advance();
      return;
    }

    playLayer(newFront);
    preload(oldFront, queue[index + 1]);
  }

  function play(urls) {
    if (started) return;
    started = true;
    queue = urls;
    index = 0;
    frontIndex = 0;
    ending.hidden = true;
    ending.classList.remove('is-visible');

    layers.forEach((layer, i) => layer.wrap.classList.toggle('is-front', i === 0));
    preload(layers[0], queue[0]);
    playLayer(layers[0]);
    preload(layers[1], queue[1]);
  }

  function reset() {
    started = false;
    queue = [];
    index = 0;
    layers.forEach((layer) => {
      layer.main.pause();
      layer.bg.pause();
    });
    ending.hidden = true;
    ending.classList.remove('is-visible');
    const resumeBtn = stage.querySelector('.resume-btn');
    if (resumeBtn) resumeBtn.remove();
  }

  function init() {
    stage = document.getElementById('clip5-stage');
    ending = document.getElementById('clip5-ending');

    layers = Array.from(stage.querySelectorAll('.video-layer')).map((wrap) => ({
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

  return { init, play, reset };
})();
