(function () {
  let ctx = null, muted = false;
  try { muted = localStorage.getItem('sse-muted') === '1'; } catch (e) {}

  function ac() {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  // short "blip" for clicks / hovers
  function blip({ from = 600, to = 300, dur = 0.09, type = 'square', vol = 0.06 }) {
    if (muted) return;
    const c = ac(), t = c.currentTime;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(from, t);
    o.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(c.destination);
    o.start(t); o.stop(t + dur);
  }

  // swept noise "whoosh" for page transitions
  function whoosh({ from = 300, to = 3000, dur = 0.5, vol = 0.12 }) {
    if (muted) return;
    const c = ac(), t = c.currentTime;
    const len = Math.floor(c.sampleRate * dur);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource(); src.buffer = buf;
    const f = c.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.2;
    f.frequency.setValueAtTime(from, t);
    f.frequency.exponentialRampToValueAtTime(to, t + dur);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.4);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(c.destination);
    src.start(t);
  }

  window.SSESound = {
    click: () => blip({ from: 700, to: 380 }),
    hover: () => blip({ from: 900, to: 900, dur: 0.03, type: 'sine', vol: 0.03 }),
    leave: () => whoosh({ from: 2800, to: 300, dur: 0.55 }),   // page wipes out
    enter: () => whoosh({ from: 300, to: 2600, dur: 0.7 }),    // page fades in
    toggleMute() {
      muted = !muted;
      try { localStorage.setItem('sse-muted', muted ? '1' : '0'); } catch (e) {}
      return muted;
    }
  };
})();