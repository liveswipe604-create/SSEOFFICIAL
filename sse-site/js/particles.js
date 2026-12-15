/* ============================================================
   Interactive particle background
   - drifting dust, specks and soft bokeh discs, layered by depth
   - DRAG anywhere (not on inputs/buttons/links) to pan the whole field;
     it keeps its momentum when you let go (closer particles move more = parallax)
   - hovering pushes nearby particles away; dragging drags nearby ones along
   ============================================================ */
(function () {
  const canvas = document.getElementById('bg');
  const ctx = canvas.getContext('2d');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let W = 0, H = 0, DPR = 1;
  let dust = [], specks = [], bokeh = [];
  const pointer = { x: -9999, y: -9999, active: false, down: false, lx: 0, ly: 0, t: 0 };
  const gv = { x: 0, y: 0 };            // global "field" velocity from dragging (px/s)
  let lastT = performance.now();

  /* -------- helpers -------- */
  const rand = (a, b) => a + Math.random() * (b - a);

  // How "dense" the dust haze is at a point: a bright diagonal band top-centre/right (like the reference)
  function cloud(x, y) {
    const cx = W * 0.58, cy = H * 0.1;
    const dx = (x - cx) / (W * 0.34);
    const dy = (y - cy) / (H * 0.34);
    // tilt the ellipse so it sweeps down to the left
    const c = Math.cos(-0.32), s = Math.sin(-0.32);
    const rx = dx * c - dy * s, ry = dx * s + dy * c;
    return Math.exp(-(rx * rx * 0.9 + ry * ry * 2.1));
  }

  // Pre-rendered bokeh sprite (soft disc with a slightly brighter rim)
  const sprite = document.createElement('canvas');
  sprite.width = sprite.height = 256;
  (function buildSprite() {
    const c = sprite.getContext('2d');
    const g = c.createRadialGradient(128, 128, 0, 128, 128, 126);
    g.addColorStop(0, 'rgba(255,255,255,0.80)');
    g.addColorStop(0.62, 'rgba(255,255,255,0.86)');
    g.addColorStop(0.86, 'rgba(255,255,255,1)');
    g.addColorStop(0.94, 'rgba(255,255,255,0.55)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g;
    c.beginPath(); c.arc(128, 128, 126, 0, Math.PI * 2); c.fill();
  })();

  // Softer, out-of-focus variant (no rim)
  const soft = document.createElement('canvas');
  soft.width = soft.height = 256;
  (function buildSoft() {
    const c = soft.getContext('2d');
    const g = c.createRadialGradient(128, 128, 0, 128, 128, 126);
    g.addColorStop(0, 'rgba(255,255,255,0.95)');
    g.addColorStop(0.55, 'rgba(255,255,255,0.75)');
    g.addColorStop(0.85, 'rgba(255,255,255,0.28)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(0, 0, 256, 256);
  })();

  /* -------- setup -------- */
  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    build();
  }

  function build() {
    const area = (W * H) / (1920 * 1080);
    dust = []; specks = []; bokeh = [];

    // fine dust: ~1400 at 1080p, weighted towards the bright cloud
    const nDust = Math.round(2100 * area);
    while (dust.length < nDust) {
      const x = Math.random() * W, y = Math.random() * H;
      const w = 0.07 + cloud(x, y) * 1.1;
      if (Math.random() > w) continue;
      const z = rand(0.15, 0.75);
      dust.push({
        x, y, z,
        r: rand(0.5, 1.5) * (0.6 + z * 0.7),
        a: rand(0.25, 0.95) * (0.45 + cloud(x, y) * 0.75),
        vx: rand(-4, 4), vy: rand(-6, 3),
        ph: Math.random() * 6.28, tw: rand(0.4, 1.6),
        px: 0, py: 0
      });
    }

    // brighter specks with a faint dark outline (the "snow" in the reference)
    const nSpecks = Math.round(120 * area);
    for (let i = 0; i < nSpecks; i++) {
      const x = Math.random() * W, y = Math.random() * H;
      const z = rand(0.35, 0.95);
      specks.push({
        x, y, z,
        r: rand(1.6, 4.6) * (0.7 + z * 0.5),
        a: rand(0.65, 1),
        vx: rand(-6, 6), vy: rand(-9, 4),
        ph: Math.random() * 6.28, tw: rand(0.3, 1.2),
        px: 0, py: 0
      });
    }

    // big soft bokeh discs
    const nBokeh = Math.round(26 * area);
    for (let i = 0; i < nBokeh; i++) {
      const z = rand(0.55, 1.3);
      const isSoft = Math.random() < 0.5;
      bokeh.push({
        x: Math.random() * W, y: Math.random() * H, z, soft: isSoft,
        r: (isSoft ? rand(26, 62) : rand(9, 42)) * (0.7 + z * 0.35),
        a: isSoft ? rand(0.10, 0.28) : rand(0.16, 0.5),
        vx: rand(-5, 5), vy: rand(-6, 3),
        ph: Math.random() * 6.28, tw: rand(0.15, 0.5),
        px: 0, py: 0
      });
    }
  }

  /* -------- physics -------- */
  function step(p, dt, t, margin, wobble) {
    // drift + the global dragged field (deeper particles follow it more -> parallax)
    const dtt = reduce ? dt * 0.3 : dt;
    p.x += (p.vx + Math.sin(t * 0.00025 * wobble + p.ph) * 4) * p.z * dtt + gv.x * p.z * dt;
    p.y += (p.vy + Math.cos(t * 0.0003 * wobble + p.ph) * 3) * p.z * dtt + gv.y * p.z * dt;

    // pointer interaction
    if (pointer.active) {
      const dx = p.x - pointer.x, dy = p.y - pointer.y;
      const R = pointer.down ? 240 : 150;
      const d2 = dx * dx + dy * dy;
      if (d2 < R * R) {
        const d = Math.sqrt(d2) || 1;
        const f = 1 - d / R;
        if (pointer.down) {
          // grab: nearby particles are carried along with the pointer
          p.px += gv.x * f * 0.9 * dt * 6;
          p.py += gv.y * f * 0.9 * dt * 6;
        } else {
          // hover: gentle push away
          p.px += (dx / d) * f * f * 520 * dt * p.z;
          p.py += (dy / d) * f * f * 520 * dt * p.z;
        }
      }
    }
    p.x += p.px * dt; p.y += p.py * dt;
    const damp = Math.exp(-dt * 2.2);
    p.px *= damp; p.py *= damp;

    // wrap around the viewport
    if (p.x < -margin) p.x += W + margin * 2; else if (p.x > W + margin) p.x -= W + margin * 2;
    if (p.y < -margin) p.y += H + margin * 2; else if (p.y > H + margin) p.y -= H + margin * 2;
  }

  /* -------- render -------- */
  function frame(now) {
    const dt = Math.min((now - lastT) / 1000, 0.05);
    lastT = now;

    // drag velocity easing / inertia
    if (pointer.down) {
      // gv is fed from pointermove; ease toward zero if the pointer stops
      const idle = (now - pointer.t) / 1000;
      if (idle > 0.05) { const k = Math.exp(-dt * 10); gv.x *= k; gv.y *= k; }
    } else {
      const k = Math.exp(-dt * 1.35);   // long glide after release
      gv.x *= k; gv.y *= k;
      if (Math.abs(gv.x) < 0.05) gv.x = 0;
      if (Math.abs(gv.y) < 0.05) gv.y = 0;
    }

    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, W, H);

    // soft haze behind everything (cloud + faint vignette)
    drawHaze();

    // dust
    ctx.fillStyle = '#fff';
    for (let i = 0; i < dust.length; i++) {
      const p = dust[i];
      step(p, dt, now, 4, 1);
      const tw = 0.78 + 0.22 * Math.sin(now * 0.001 * p.tw + p.ph);
      ctx.globalAlpha = Math.min(1, p.a * tw);
      ctx.fillRect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
    }

    // bokeh (back)
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < bokeh.length; i++) {
      const p = bokeh[i];
      step(p, dt, now, p.r + 4, 0.6);
      const tw = 0.85 + 0.15 * Math.sin(now * 0.001 * p.tw + p.ph);
      ctx.globalAlpha = p.a * tw;
      ctx.drawImage(p.soft ? soft : sprite, p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
    }
    ctx.globalCompositeOperation = 'source-over';

    // specks with dark outline
    for (let i = 0; i < specks.length; i++) {
      const p = specks[i];
      step(p, dt, now, 8, 1.2);
      const tw = 0.8 + 0.2 * Math.sin(now * 0.001 * p.tw + p.ph);
      ctx.globalAlpha = p.a * tw;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r + 0.9, 0, 6.2832);
      ctx.fillStyle = 'rgba(0,0,0,0.65)'; ctx.fill();
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.2832);
      ctx.fillStyle = '#f4f4f4'; ctx.fill();
    }
    ctx.globalAlpha = 1;

    requestAnimationFrame(frame);
  }

  let haze = null;
  function drawHaze() {
    if (!haze || haze.w !== W || haze.h !== H) {
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(W / 4)); c.height = Math.max(1, Math.round(H / 4));
      const x = c.getContext('2d');
      x.fillStyle = '#050506'; x.fillRect(0, 0, c.width, c.height);
      x.save();
      x.scale(c.width / W, c.height / H);
      x.translate(W * 0.58, H * 0.06); x.rotate(-0.32);
      x.scale(W * 0.5, H * 0.34);
      let g = x.createRadialGradient(0, 0, 0, 0, 0, 1);
      g.addColorStop(0, 'rgba(165,165,172,0.62)');
      g.addColorStop(0.45, 'rgba(110,110,116,0.34)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = g; x.beginPath(); x.arc(0, 0, 1, 0, 6.2832); x.fill();
      x.restore();
      // faint wash on the left
      x.save(); x.scale(c.width / W, c.height / H);
      g = x.createRadialGradient(W * 0.2, H * 0.3, 0, W * 0.2, H * 0.3, W * 0.4);
      g.addColorStop(0, 'rgba(60,60,64,0.18)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = g; x.fillRect(0, 0, W, H);
      x.restore();
      haze = { img: c, w: W, h: H };
    }
    ctx.globalAlpha = 1;
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(haze.img, 0, 0, W, H);
  }

  /* -------- input -------- */
  const NO_DRAG = 'input,textarea,select,button,a,label,[data-nodrag]';

  window.addEventListener('pointerdown', (e) => {
    if (e.target.closest(NO_DRAG)) return;
    pointer.down = true; pointer.active = true;
    pointer.x = pointer.lx = e.clientX; pointer.y = pointer.ly = e.clientY; pointer.t = performance.now();
    document.body.classList.add('dragging');
  });
  window.addEventListener('pointermove', (e) => {
    pointer.active = true;
    pointer.x = e.clientX; pointer.y = e.clientY;
    if (pointer.down) {
      const now = performance.now();
      const dt = Math.max((now - pointer.t) / 1000, 0.008);
      const vx = (e.clientX - pointer.lx) / dt, vy = (e.clientY - pointer.ly) / dt;
      // smooth + clamp so a fast flick stays pleasant
      gv.x += (Math.max(-2600, Math.min(2600, vx)) - gv.x) * 0.45;
      gv.y += (Math.max(-2600, Math.min(2600, vy)) - gv.y) * 0.45;
      pointer.lx = e.clientX; pointer.ly = e.clientY; pointer.t = now;
    }
  });
  function release() {
    if (!pointer.down) return;
    pointer.down = false;
    document.body.classList.remove('dragging');
  }
  window.addEventListener('pointerup', release);
  window.addEventListener('pointercancel', release);
  window.addEventListener('blur', release);
  document.addEventListener('pointerleave', () => { pointer.active = false; release(); });
  window.addEventListener('resize', resize);

  // public: give the field a little push (used on page transitions)
  window.SSEBackground = {
    nudge(x = rand(-380, 380), y = rand(-160, 160)) { gv.x += x; gv.y += y; }
  };

  resize();
  requestAnimationFrame((t) => { lastT = t; requestAnimationFrame(frame); });
})();
