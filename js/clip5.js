// ============================================================
// The epilogue — clip 5 (the answer), then clips 6A-6C, played
// back-to-back once Smera taps YES. Full-bleed like the main film:
// a synced blurred background + contained foreground video, the
// same hand-off technique as Sequencer, but with no skip control
// (each clip must play through, uninterrupted) and a quiet ending
// screen once the whole run has finished.
//
// Unlike Sequencer, this does not warm the next clip's HTTP cache
// ahead of time: each clip already loads two copies of itself (the
// contained foreground + the blurred background), and layering a
// third concurrent fetch for the next clip on top of that was
// measured to make every hand-off slower, not faster.
// ============================================================

const Clip5 = (() => {
  let stage, bg, main, ending;
  let queue = [];
  let index = 0;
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

  function loadClip(i) {
    const url = queue[i];
    if (!url) {
      showEnding();
      return;
    }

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

    main.onerror = () => advance();
  }

  function advance() {
    index += 1;
    loadClip(index);
  }

  function play(urls) {
    if (started) return;
    started = true;
    queue = urls;
    index = 0;
    ending.hidden = true;
    ending.classList.remove('is-visible');
    loadClip(0);
  }

  function reset() {
    started = false;
    queue = [];
    index = 0;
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

    main.addEventListener('ended', advance);
    // If the blurred copy ever drifts, nudge it back in sync.
    main.addEventListener('timeupdate', () => {
      if (Math.abs(bg.currentTime - main.currentTime) > 0.35) {
        bg.currentTime = main.currentTime;
      }
    });
  }

  return { init, play, reset };
})();
