// ============================================================
// Ambient falling cherry-blossom petals / floating hearts.
// Lightweight: plain DOM nodes with CSS keyframe animation,
// no canvas, no per-frame JS work. Drawn as inline SVG rather
// than emoji characters, so the look never depends on the
// device's emoji font (some simulators / stripped-down
// browsers render emoji as blank "tofu" boxes).
// ============================================================

const Petals = (() => {
  const PETAL_SVG = `
    <svg viewBox="0 0 24 24" width="100%" height="100%">
      <g fill="currentColor">
        <ellipse cx="12" cy="6.5" rx="3.1" ry="4.2"/>
        <ellipse cx="12" cy="6.5" rx="3.1" ry="4.2" transform="rotate(72 12 12)"/>
        <ellipse cx="12" cy="6.5" rx="3.1" ry="4.2" transform="rotate(144 12 12)"/>
        <ellipse cx="12" cy="6.5" rx="3.1" ry="4.2" transform="rotate(216 12 12)"/>
        <ellipse cx="12" cy="6.5" rx="3.1" ry="4.2" transform="rotate(288 12 12)"/>
        <circle cx="12" cy="12" r="2.1" fill="#fffaf3"/>
      </g>
    </svg>`;
  const HEART_SVG = `
    <svg viewBox="0 0 24 24" width="100%" height="100%">
      <path d="M12 21s-7.5-4.6-10-9.2C.3 8.6 2 5 5.6 5c2 0 3.4 1 4.4 2.4C11 6 12.4 5 14.4 5 18 5 19.7 8.6 22 11.8 19.5 16.4 12 21 12 21z"
        fill="currentColor"/>
    </svg>`;
  const SHAPES = [PETAL_SVG, PETAL_SVG, PETAL_SVG, HEART_SVG];
  const COLORS = ['#f7b3cb', '#f7b3cb', '#f0a0c2', '#e36b98'];
  let container = null;
  let intervalId = null;

  function spawnOne() {
    const i = Math.floor(Math.random() * SHAPES.length);
    const el = document.createElement('span');
    el.className = 'petal';
    el.style.color = COLORS[i];
    el.innerHTML = SHAPES[i];

    const size = 14 + Math.random() * 14;
    const left = Math.random() * 100;
    const duration = 7 + Math.random() * 6;
    const drift = (Math.random() - 0.5) * 160;

    el.style.left = `${left}vw`;
    el.style.width = `${size}px`;
    el.style.height = `${size}px`;
    el.style.setProperty('--drift', `${drift}px`);
    el.style.animationDuration = `${duration}s`;

    container.appendChild(el);
    setTimeout(() => el.remove(), duration * 1000 + 200);
  }

  function start() {
    if (!container) container = document.getElementById('petals');
    if (!container || intervalId) return;
    container.classList.add('is-active');
    for (let i = 0; i < 4; i++) setTimeout(spawnOne, i * 400);
    intervalId = setInterval(spawnOne, 900);
  }

  function stop() {
    if (intervalId) {
      clearInterval(intervalId);
      intervalId = null;
    }
    if (container) container.classList.remove('is-active');
  }

  return { start, stop };
})();
