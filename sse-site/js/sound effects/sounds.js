(function () {
  let ctx = null, muted = false;
  try { muted = localStorage.getItem('sse-muted') === '1'; } catch (e) {}

  function ac() {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  /* ---------- YOUR OWN AUDIO FILES ----------
     Put them in assets/sounds/ and list them here. vol is 0 to 1. */
  const FILES = {
    hover:  { url: 'assets/sounds/hover.mp3',  vol: 0.5 },
    click:  { url: 'assets/sounds/click.mp3',  vol: 0.7 },
    whoosh: { url: 'assets/sounds/whoosh.mp3', vol: 0.6 }
  };
  const buffers = {};   // decoded audio, filled in as files load
  const playing = {};   // the copy of each sound that is currently playing

  function load(name) {
    fetch(FILES[name].url)
      .then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); })
      .then(data => ac().decodeAudioData(data))
      .then(buf => { buffers[name] = buf; })
      .catch(() => {});
  }

  function play(name) {
    if (muted) return;
    const buf = buffers[name];
    if (!buf) return;                                              // not loaded yet: stay silent
    const c = ac(), src = c.createBufferSource(), g = c.createGain();
    if (playing[name]) { try { playing[name].stop(); } catch (e) {} }   // cut off the old copy
    playing[name] = src;
    src.buffer = buf; g.gain.value = FILES[name].vol;
    src.connect(g).connect(c.destination);
    src.start();
  }

  // browsers only allow audio after a click, so the files load on the first one
  window.addEventListener('pointerdown', () => Object.keys(FILES).forEach(load), { once: true });

  window.SSESound = {
    click: () => play('click'),
    hover: () => play('hover'),
    leave: () => play('whoosh'),    // page wipes out
    enter: () => play('whoosh'),    // page fades in
    isMuted: () => muted,
    toggleMute() {
      muted = !muted;
      try { localStorage.setItem('sse-muted', muted ? '1' : '0'); } catch (e) {}
      return muted;
    }
  };
})();