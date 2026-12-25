
(function () {
  const canvas = document.getElementById('bg');
  const ctx = canvas.getContext('2d');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let W = 0, H = 0, DPR = 1;
  let dust = [], specks = [], bokeh = [], gameIcons = [];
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

  /* -------- floating game icons (set SHOW_ICONS to false to turn them off) -------- */
  const SHOW_ICONS = true;
  const GAME_ICON_COUNT = 12;     // how many game pictures float around (at 1080p)

  // the game icons: pulled from games.js, turned into small rounded thumbnails
  const gameSprites = [];                       // [{ c: canvas, w, h }]
  (function loadGameSprites() {
    if (!SHOW_ICONS) return;
    const list = [];
    (window.SSE_GAMES || []).forEach((g) => { if (g && g.icon && !list.includes(g.icon)) list.push(g.icon); });
    if (!list.length) list.push('assets/game-icon.png');
    list.forEach((src) => {
      const img = new Image();
      img.onload = () => {
        const w = 192, h = Math.round(w * img.naturalHeight / img.naturalWidth), r = 30;
        const c = document.createElement('canvas'); c.width = w; c.height = h;
        const x = c.getContext('2d');
        x.beginPath();
        x.moveTo(r, 0); x.arcTo(w, 0, w, h, r); x.arcTo(w, h, 0, h, r); x.arcTo(0, h, 0, 0, r); x.arcTo(0, 0, w, 0, r); x.closePath();
        x.save(); x.clip(); x.drawImage(img, 0, 0, w, h); x.restore();
        x.lineWidth = 5; x.strokeStyle = 'rgba(255,255,255,0.75)'; x.stroke();
        gameSprites.push({ c, w, h });
      };
      img.src = src;
    });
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
    // small screens keep a denser sky than their size alone would give
    const area = Math.max((W * H) / (1920 * 1080), 0.45);
    const small = Math.min(1, Math.max(0.55, W / 1100));   // shrink the floating icons on phones
    dust = []; specks = []; bokeh = []; gameIcons = [];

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

    // floating game icons (same drift / parallax / drag / hover rules as the particles)
    if (SHOW_ICONS) {
      const nIcons = Math.round(GAME_ICON_COUNT * area);
      for (let i = 0; i < nIcons; i++) {
        const z = rand(0.5, 1.2);
        const base = rand(-0.35, 0.35);
        gameIcons.push({
          x: Math.random() * W, y: Math.random() * H, z, gi: i,
          size: rand(70, 120) * (0.7 + z * 0.4) * small,
          a: rand(0.28, 0.5),
          vx: rand(-9, 9), vy: rand(-10, 5),
          ph: Math.random() * 6.28,
          rot: rand(-0.6, 0.6), spin: base, base,
          px: 0, py: 0,
          held: false, thrown: false, lvx: 0, lvy: 0, hvx: 0, hvy: 0, sc: 1   // throwing: held / thrown / launch velocity / hold velocity / scale
        });
      }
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
  function step(p, dt, t, margin, wobble, keep) {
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

    // wrap around the viewport (thrown icons pass keep = true and never wrap)
    if (keep) return;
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

    // game icons
    for (let i = 0; i < gameIcons.length; i++) {
      const p = gameIcons[i];
      if (p.held) {
        // being held: it stops drifting and glides smoothly to the cursor
        const tx = pointer.x + hold.ox, ty = pointer.y + hold.oy;
        const k = 1 - Math.exp(-dt * THROW.follow);
        const nx = p.x + (tx - p.x) * k, ny = p.y + (ty - p.y) * k;
        const ivx = (nx - p.x) / Math.max(dt, 0.001), ivy = (ny - p.y) / Math.max(dt, 0.001);
        p.hvx += (ivx - p.hvx) * 0.3; p.hvy += (ivy - p.hvy) * 0.3;     // how fast you're moving it
        p.x = nx; p.y = ny; p.px = p.py = 0; p.lvx = p.lvy = 0;
        p.spin += (p.hvx * 0.0016 - p.spin) * (1 - Math.exp(-dt * 6));  // tilts as you swing it
      } else {
        step(p, dt, now, p.size, 0.8, p.thrown);
        // after a throw: keeps flying, slowly losing speed
        if (p.lvx || p.lvy) {
          p.x += p.lvx * dt; p.y += p.lvy * dt;
          const f = Math.exp(-dt * THROW.friction);
          p.lvx *= f; p.lvy *= f;
          if (Math.abs(p.lvx) + Math.abs(p.lvy) < 6) p.lvx = p.lvy = 0;
        }
        // spin: shoved by the pointer / dragged field, then eases back to its own slow spin
        p.spin += (p.px * 0.006 + gv.x * 0.00006 * p.z) * dt * 60;
        p.spin += (p.base - p.spin) * (1 - Math.exp(-dt * 1.2));
      }
      // a thrown icon can fly far off the screen. It never wraps back or bounces, it just stays out
      // there, and dragging the background carries it back into view. (It stops at a far limit.)
      if (p.thrown) {
        const lx = -W * 0.75, hx = W * 1.75, ly = -H * 0.75, hy = H * 1.75;
        if (p.x < lx) { p.x = lx; p.lvx = 0; } else if (p.x > hx) { p.x = hx; p.lvx = 0; }
        if (p.y < ly) { p.y = ly; p.lvy = 0; } else if (p.y > hy) { p.y = hy; p.lvy = 0; }
      }
      p.spin = Math.max(-7, Math.min(7, p.spin));
      p.rot += p.spin * dt;
      p.sc += ((p.held ? 1.1 : 1) - p.sc) * (1 - Math.exp(-dt * 12));
      // glow a little when the pointer is close (and a lot while held)
      let boost = p.held ? 0.55 : 0;
      if (!p.held && pointer.active) {
        const dx = p.x - pointer.x, dy = p.y - pointer.y, d = Math.sqrt(dx * dx + dy * dy);
        if (d < 170) boost = (1 - d / 170) * 0.45;
      }
      const bob = p.held ? 1 : 0.9 + 0.1 * Math.sin(now * 0.0012 + p.ph);
      ctx.globalAlpha = Math.min(1, (p.a + boost) * bob);
      const cs = Math.cos(p.rot) * DPR, sn = Math.sin(p.rot) * DPR;
      ctx.setTransform(cs, sn, -sn, cs, p.x * DPR, p.y * DPR);
      const sp = gameSprites.length ? gameSprites[p.gi % gameSprites.length] : null;
      if (sp) { const w = p.size * p.sc, h = p.size * p.sc * sp.h / sp.w; ctx.drawImage(sp.c, -w / 2, -h / 2, w, h); }
    }
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);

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

  /* ---- grab & throw the floating game icons ----
     Press on an icon: it stops drifting and glides to your cursor.
     Move the mouse to swing it around. Let go while moving and it launches that way,
     then slowly loses speed. Tweak the feel with the THROW numbers. */
  const THROW = {
    follow: 14,        // how quickly the icon catches up to the cursor (higher = snappier)
    friction: 0.55,    // how fast a thrown icon slows down (lower = flies farther)
    max: 3200,         // top launch speed (px per second)
    boost: 1.15        // multiplies your throw (1 = exactly your speed)
  };
  let held = null;
  const hold = { ox: 0, oy: 0 };

  function iconAt(x, y) {
    let best = null, bd = 1e9;
    for (let i = 0; i < gameIcons.length; i++) {
      const p = gameIcons[i];
      const dx = p.x - x, dy = p.y - y, d = Math.sqrt(dx * dx + dy * dy);
      if (d < p.size * 0.55 && d < bd) { best = p; bd = d; }   // closest icon under the cursor
    }
    return best;
  }
  function dropIcon() {
    if (!held) return;
    const f = THROW.boost, m = THROW.max;
    held.lvx = Math.max(-m, Math.min(m, held.hvx * f));
    held.lvy = Math.max(-m, Math.min(m, held.hvy * f));
    held.spin += held.lvx * 0.0008;
    if (Math.abs(held.lvx) + Math.abs(held.lvy) > 150) { held.thrown = true; held.vx *= 0.15; held.vy *= 0.15; }   // a real throw: it can leave the screen (and stays out there)
    held.held = false; held = null;
    document.body.classList.remove('icon-holding');
  }

  window.addEventListener('pointerdown', (e) => {
    if (e.target.closest(NO_DRAG)) return;
    const hit = iconAt(e.clientX, e.clientY);
    if (hit) {
      held = hit; hit.held = true; hit.hvx = hit.hvy = 0; hit.lvx = hit.lvy = 0; hit.px = hit.py = 0;
      hold.ox = hit.x - e.clientX; hold.oy = hit.y - e.clientY;
      pointer.active = true; pointer.x = e.clientX; pointer.y = e.clientY;
      document.body.classList.add('icon-holding');
      return;                                   // grabbing an icon does not drag the whole field
    }
    pointer.down = true; pointer.active = true;
    pointer.x = pointer.lx = e.clientX; pointer.y = pointer.ly = e.clientY; pointer.t = performance.now();
    document.body.classList.add('dragging');
  });
  window.addEventListener('pointermove', (e) => {
    pointer.active = true;
    pointer.x = e.clientX; pointer.y = e.clientY;
    if (!held && e.pointerType !== 'touch') {
      const over = !!iconAt(e.clientX, e.clientY) && !e.target.closest(NO_DRAG);
      document.body.classList.toggle('icon-hover', over);       // shows the grab hand
    }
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
    dropIcon();
    if (!pointer.down) return;
    pointer.down = false;
    document.body.classList.remove('dragging');
  }
  window.addEventListener('pointerup', release);
  window.addEventListener('pointerup', (e) => { if (e.pointerType === 'touch') pointer.active = false; });   // no hover on touch screens
  window.addEventListener('pointercancel', release);
  window.addEventListener('blur', release);
  document.addEventListener('pointerleave', () => { pointer.active = false; release(); });
  window.addEventListener('resize', resize);

  // public: give the field a little push (used on page transitions)
  window.SSEBackground = {
    nudge(x = rand(-380, 380), y = rand(-160, 160)) { gv.x += x; gv.y += y; },
    icons: () => gameIcons
  };

  resize();
  requestAnimationFrame((t) => { lastT = t; requestAnimationFrame(frame); });
})();