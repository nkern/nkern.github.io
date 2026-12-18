/*
  Sample backdrop: a toy 21 cm field behind the title, reionizing.

  A backdrop is a plain script, named by `backdrop:` in the front matter.
  The page loads it after the title (deferred), with data-mount naming the
  layer behind the title to draw in. The layer fills the header, and the
  page fades it out above the byline. Pointer events over the title text
  go to d-title rather than the layer, so listen on d-title.

  Here the gas is a grid of dots, each sized by a Gaussian random field: the
  21 cm brightness of neutral hydrogen. Ionized bubbles grow around the
  field's highest peaks (the first galaxies), brightest first, until most of
  the gas is gone; then a new field fades in. The pointer is a galaxy too: it
  ionizes the gas around it, and a click or tap leaves a bubble behind.
*/
(() => {
  const mount = document.querySelector(document.currentScript.dataset.mount);
  if (!mount) return;
  const title = mount.closest('d-title') || mount.parentElement;
  const canvas = document.createElement('canvas');
  mount.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const SPACING = 14; // px between dots
  const R_DOT = 0.3 * SPACING; // largest dot radius
  const EDGE = 10; // px: the width of a bubble's edge
  const MODES = 64; // plane waves in the field
  const GROW = 34; // s: from the first bubble to the last
  const HOLD = 5; // s at the end, before the next field
  const FADE = 1.6; // s to fade out and in
  const R_POINTER = 70; // px: the pointer's bubble
  const R_CLICK = 56; // px: a click's bubble

  // Colours from the page, so they follow its light or dark theme: the
  // site's accent (blue; teal in dark mode) and its muted text.
  let dotColour = '#6495ed';
  let textColour = '#6b6b6b';
  let dark = false;
  function readColours() {
    const css = getComputedStyle(document.documentElement);
    dotColour = css.getPropertyValue('--plx-gold').trim() || dotColour;
    textColour = css.getPropertyValue('--plx-ink-2').trim() || textColour;
    dark = document.documentElement.classList.contains('dark');
  }
  readColours();

  // The field: a sum of plane waves, |k| spread evenly in log between
  // structure 30 and 500 px across, with more power on large scales. Each
  // wave drifts in phase, so the field slowly boils.
  let kx, ky, amp, phase, omega;
  function newField() {
    kx = new Float32Array(MODES); ky = new Float32Array(MODES);
    amp = new Float32Array(MODES); phase = new Float32Array(MODES); omega = new Float32Array(MODES);
    let variance = 0;
    for (let m = 0; m < MODES; m++) {
      const k = (2 * Math.PI / 500) * Math.pow(500 / 30, Math.random());
      const angle = Math.random() * 2 * Math.PI;
      kx[m] = k * Math.cos(angle); ky[m] = k * Math.sin(angle);
      amp[m] = Math.pow(k * 100, -0.7);
      phase[m] = Math.random() * 2 * Math.PI;
      omega[m] = (Math.random() < 0.5 ? -1 : 1) * (0.05 + 0.15 * Math.random()); // rad/s
      variance += amp[m] * amp[m] / 2;
    }
    const norm = 1 / Math.sqrt(variance); // unit variance
    for (let m = 0; m < MODES; m++) amp[m] *= norm;
  }

  // The grid. A wave is separable, cos(kx x + ky y + p) =
  // cos(kx x) cos(ky y + p) - sin(kx x) sin(ky y + p), so the x half is
  // worked out once per size and each frame needs no trigonometry per dot.
  let width = 0, height = 0, cols = 0, rows = 0, x0 = 0, y0 = 0;
  let cosX, sinX, field;
  function layout() {
    const box = mount.getBoundingClientRect();
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = box.width; height = box.height;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    cols = Math.ceil(width / SPACING) + 1;
    rows = Math.ceil(height / SPACING) + 1;
    x0 = (width - (cols - 1) * SPACING) / 2;
    y0 = (height - (rows - 1) * SPACING) / 2;
    field = new Float32Array(cols * rows);
    tabulateX();
  }
  function tabulateX() {
    cosX = new Float32Array(MODES * cols); sinX = new Float32Array(MODES * cols);
    for (let m = 0; m < MODES; m++) {
      for (let i = 0; i < cols; i++) {
        const a = kx[m] * (x0 + i * SPACING);
        cosX[m * cols + i] = Math.cos(a);
        sinX[m * cols + i] = Math.sin(a);
      }
    }
  }
  function computeField(t) {
    field.fill(0);
    for (let j = 0; j < rows; j++) {
      const y = y0 + j * SPACING;
      const row = j * cols;
      for (let m = 0; m < MODES; m++) {
        const b = ky[m] * y + phase[m] + omega[m] * t;
        const c = amp[m] * Math.cos(b), s = amp[m] * Math.sin(b);
        const base = m * cols;
        for (let i = 0; i < cols; i++) field[row + i] += c * cosX[base + i] - s * sinX[base + i];
      }
    }
  }

  // Sources: the field's local peaks above 1.2 sigma, about one per
  // 26,000 px^2. The brightest switch on first and grow largest
  // ("inside-out" reionization).
  let sources = [];
  let clicks = [];
  function placeSources() {
    const peaks = [];
    for (let j = 1; j < rows - 1; j++) {
      for (let i = 1; i < cols - 1; i++) {
        const v = field[j * cols + i];
        if (v < 1.2) continue;
        let top = true;
        for (let dj = -1; dj <= 1 && top; dj++) {
          for (let di = -1; di <= 1; di++) {
            if ((di || dj) && field[(j + dj) * cols + i + di] > v) { top = false; break; }
          }
        }
        if (top) peaks.push({ x: x0 + i * SPACING, y: y0 + j * SPACING, v });
      }
    }
    peaks.sort((a, b) => b.v - a.v);
    const count = Math.max(3, Math.round(width * height / 26000));
    sources = peaks.slice(0, count).map((p, n, all) => ({
      x: p.x, y: p.y,
      radius: 42 + 48 * (1 - n / Math.max(all.length - 1, 1)),
      start: 0.65 * n / Math.max(all.length, 1), // when it switches on, as a share of GROW
    }));
  }

  // The pointer: its bubble grows while it is over the title and shrinks
  // when it leaves.
  const pointer = { x: 0, y: 0, inside: false, radius: 0 };
  function local(event) {
    const box = mount.getBoundingClientRect();
    return { x: event.clientX - box.left, y: event.clientY - box.top };
  }
  title.addEventListener('pointermove', event => {
    Object.assign(pointer, local(event), { inside: true });
    if (still) { pointer.radius = R_POINTER; draw(); }
  });
  title.addEventListener('pointerleave', () => {
    pointer.inside = false;
    if (still) { pointer.radius = 0; draw(); }
  });
  title.addEventListener('pointerdown', event => {
    if (event.button !== 0 || event.target.closest('a')) return;
    clicks.push({ ...local(event), born: clock });
    if (clicks.length > 40) clicks.shift();
    if (still) draw();
  });

  // The clock. A cycle: bubbles grow for GROW seconds, hold, then the dots
  // fade out, a new field and new sources come in, and the dots fade back.
  let clock = 0; // s
  let cycle = still ? 0.55 * GROW : 0; // s into this cycle
  let fadeOut = 0; // s into the fade, once the cycle is over
  const ease = u => (u <= 0 ? 0 : u >= 1 ? 1 : 1 - Math.pow(1 - u, 2));
  const smooth = u => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));

  function draw() {
    if (!width || !height) return;
    computeField(still ? 0 : clock);
    const grown = cycle / GROW;
    const bubbles = sources.map(s => ({ x: s.x, y: s.y, r: s.radius * ease((grown - s.start) / (1 - s.start)) }));
    for (const c of clicks) bubbles.push({ x: c.x, y: c.y, r: R_CLICK * (still ? 1 : ease((clock - c.born) / 1.2)) });
    if (pointer.radius > 0.5) bubbles.push({ x: pointer.x, y: pointer.y, r: pointer.radius });

    let alpha = dark ? 0.5 : 0.42;
    if (!still) {
      if (fadeOut > 0) alpha *= 1 - smooth(fadeOut / FADE);
      else if (cycle < FADE && clock > FADE) alpha *= smooth(cycle / FADE);
    }

    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = dotColour;
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    let neutral = 0;
    for (let j = 0; j < rows; j++) {
      const y = y0 + j * SPACING;
      for (let i = 0; i < cols; i++) {
        const x = x0 + i * SPACING;
        // How neutral the gas is here: 0 inside a bubble, 1 well outside.
        let gap = Infinity;
        for (const b of bubbles) {
          if (b.r <= 0) continue;
          const d = Math.hypot(x - b.x, y - b.y) - b.r;
          if (d < gap) gap = d;
        }
        const xHI = smooth(gap / EDGE + 0.5);
        neutral += xHI;
        const brightness = Math.min(Math.max(0.5 + 0.3 * field[j * cols + i], 0.06), 1);
        const r = R_DOT * brightness * xHI;
        if (r < 0.35) continue;
        ctx.moveTo(x + r, y);
        ctx.arc(x, y, r, 0, 2 * Math.PI);
      }
    }
    ctx.fill();

    // A small legend at the top right, where the title leaves room.
    if (width >= 760) {
      const z = 12 - 6 * Math.min(grown, 1);
      const share = Math.round(100 * neutral / (cols * rows));
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = textColour;
      ctx.font = '11px system-ui, -apple-system, "Segoe UI", sans-serif';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'top';
      ctx.fillText(`toy 21 cm field   z = ${z.toFixed(1)}   ${share}% neutral`, width - 20, 18);
    }
    ctx.globalAlpha = 1;
  }

  function step(dt) {
    clock += dt;
    // The pointer's bubble eases in and out.
    const target = pointer.inside ? R_POINTER : 0;
    pointer.radius += (target - pointer.radius) * Math.min(1, dt * 6);
    if (fadeOut > 0) {
      fadeOut += dt;
      if (fadeOut >= FADE) {
        fadeOut = 0; cycle = 0; clicks = [];
        newField(); tabulateX(); computeField(clock); placeSources();
      }
    } else {
      cycle += dt;
      if (cycle >= GROW + HOLD) fadeOut = dt;
    }
  }

  // Run only while the header is on screen (and never with reduced motion).
  let visible = true, frame = 0, last = 0;
  function loop(now) {
    frame = 0;
    const dt = Math.min((now - (last || now)) / 1000, 0.1);
    last = now;
    step(dt);
    draw();
    if (visible) frame = requestAnimationFrame(loop);
  }
  function start() {
    if (still || frame || !visible) return;
    last = 0;
    frame = requestAnimationFrame(loop);
  }
  new IntersectionObserver(entries => {
    visible = entries[entries.length - 1].isIntersecting;
    if (visible) start();
    else if (frame) { cancelAnimationFrame(frame); frame = 0; }
  }).observe(mount);

  let laidOut = '';
  new ResizeObserver(() => {
    const size = `${Math.round(mount.clientWidth)}x${Math.round(mount.clientHeight)}`;
    if (size === laidOut) return;
    laidOut = size;
    layout();
    computeField(still ? 0 : clock);
    placeSources(); // on the new grid
    draw();
  }).observe(mount);

  document.addEventListener('themechange', () => { readColours(); draw(); });

  newField();
  start();
})();
