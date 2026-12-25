
(function () {
  const stage = document.getElementById('stage');
  const GAMES = window.SSE_GAMES || [];
  const gameById = (id) => GAMES.find((g) => g.id === id);

  /* ---------- scale the 1920x1080 stage to fit the window ---------- */
  const mobileMQ = window.matchMedia('(max-width: 820px), (max-height: 480px)');
function fit() {
  const mobile = mobileMQ.matches;
  document.documentElement.classList.toggle('is-mobile', mobile);
  if (mobile) { stage.style.transform = ''; return; }   // phones: normal scrolling pages
  const s = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
  stage.style.transform = `translate(${-960 * s}px, ${-540 * s}px) scale(${s})`;
}
window.addEventListener('resize', fit);
if (mobileMQ.addEventListener) mobileMQ.addEventListener('change', fit);
fit();

  /* ---------- tiny DOM helper (uses textContent, so game text can never inject HTML) ---------- */
  function h(tag, cls, text, attrs) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text != null) el.textContent = text;
    if (attrs) for (const k in attrs) el.setAttribute(k, attrs[k]);
    return el;
  }
  // text with \n -> line breaks
  function setLines(el, text) {
    el.textContent = '';
    String(text || '').split('\n').forEach((line, i) => {
      if (i) el.appendChild(document.createElement('br'));
      el.appendChild(document.createTextNode(line));
    });
  }

  /* ---------- routes: #/  #/game/<id>  #/releases  #/join ---------- */
  function parseHash() {
    const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    const name = parts[0] || 'home';
    if (name === 'game') {
      const g = gameById(decodeURIComponent(parts[1] || '')) || null;
      return g ? { name: 'game', id: g.id } : { name: 'home' };
    }
    if (name === 'releases' || name === 'join') return { name };
    return { name: 'home' };
  }
  const hashOf = (r) => (r.name === 'home' ? '#/' : r.name === 'game' ? '#/game/' + encodeURIComponent(r.id) : '#/' + r.name);

  /* ============================================================
     RENDERERS (run just before a page is shown)
     ============================================================ */

  /* ---- popularity for "Top 3 most searched" (kept in this browser) ---- */
  const HITS_KEY = 'sse-game-hits';
  function getHits() { try { return JSON.parse(localStorage.getItem(HITS_KEY)) || {}; } catch (e) { return {}; } }
  function addHit(id) {
    try { const x = getHits(); x[id] = (x[id] || 0) + 1; localStorage.setItem(HITS_KEY, JSON.stringify(x)); } catch (e) {}
  }

  function renderPills() {
    const wrap = document.getElementById('pills');
    wrap.textContent = '';
    const hits = getHits();
    const top = GAMES.map((g, i) => ({ g, i }))
      .sort((a, b) => (hits[b.g.id] || 0) - (hits[a.g.id] || 0) || a.i - b.i)
      .slice(0, 3).map((x) => x.g);
    for (let i = 0; i < 3; i++) {
      const g = top[i];
      const b = h('button', 'pill', g ? g.name : '', { type: 'button', 'data-step': String(5 + i), 'aria-label': g ? 'Open ' + g.name : 'No game yet' });
      if (g) b.addEventListener('click', () => openGame(g.id));
      else b.disabled = true;
      wrap.appendChild(b);
    }
  }

  function renderGame(id) {
    const g = gameById(id);
    if (!g) return;
    document.getElementById('g-title').textContent = g.name;

    const meta = document.getElementById('g-meta');
    meta.textContent = '';
    [[g.year, ''], [g.category, ''], [g.platforms, 'small']].filter((x) => x[0])
      .forEach((x) => meta.appendChild(h('span', x[1], x[0])));

    setLines(document.getElementById('g-desc'), g.description || 'More details about this game are coming soon.');

    const ups = document.getElementById('g-updates');
    ups.textContent = '';
    (g.updates || []).slice(0, 2).forEach((u) => {
      const row = h('div', 'g-update');
      const ver = h('div', 'ver'); ver.append(h('b', '', u.version || ''), h('small', '', u.date || ''));
      const txt = h('div', 'txt'); txt.append(h('b', '', u.title || ''), h('small', '', u.text || ''));
      row.append(ver, txt);
      ups.appendChild(row);
    });
    if (!(g.updates || []).length) ups.appendChild(h('p', 'g-empty', 'No updates yet.'));

    const fill = (id, arr, empty) => {
      const ul = document.getElementById(id); ul.textContent = '';
      (arr && arr.length ? arr : [empty]).slice(0, 3).forEach((t) => ul.appendChild(h('li', '', t)));
    };
    fill('g-fixed', g.fixed, 'Nothing yet');
    fill('g-issues', g.issues, 'None reported');

    const mem = document.getElementById('g-members');
    mem.textContent = '';
    (g.team && g.team.length ? g.team : [{ name: 'unknown', role: 'Developer' }]).forEach((m, i) => {
      const row = h('div', 'g-member');
      row.setAttribute('data-step', String(Math.min(5 + i, 8)));
      const av = h('i', '', (m.name || '?').trim().charAt(0).toUpperCase());
      const info = h('div'); info.append(h('b', '', m.name || 'unknown'), h('span', '', m.role || ''));
      row.append(av, info);
      mem.appendChild(row);
    });

    const img = document.getElementById('g-icon');
    img.src = g.icon || 'assets/game-icon.png';
    img.alt = g.name + ' icon';
    document.title = g.name + ' — SSE';
  }

  function renderReleases() {
    const fillList = (elId, status, stepBase) => {
      const list = document.getElementById(elId);
      list.textContent = '';
      const games = GAMES.filter((g) => g.status === status);
      if (!games.length) list.appendChild(h('p', 'g-empty', 'Nothing here yet.'));
      games.forEach((g, i) => {
        const c = h('article', 'r-card');
        c.setAttribute('tabindex', '0');
        c.setAttribute('role', 'link');
        c.append(
          h('h4', '', g.name),
          h('span', 'genre', g.genre || ''),
          h('span', 'badge ' + (status === 'soon' ? 'soon' : 'dev'), status === 'soon' ? 'COMING SOON' : 'In development')
        );
        const p = h('p'); setLines(p, g.blurb || ''); c.appendChild(p);
        c.addEventListener('click', () => openGame(g.id));
        c.addEventListener('keydown', (e) => { if (e.key === 'Enter') openGame(g.id); });
        list.appendChild(c);
      });
    };
    fillList('rel-soon', 'soon');
    fillList('rel-dev', 'dev');
  }

  /* ============================================================
     TRANSITIONS
     ============================================================ */
  const T = {
    exitStagger: 62,   // delay between steps while leaving (top -> bottom)
    exitDur: 520,
    gap: 140,          // blank pause between pages (just the particles)
    enterStagger: 105, // delay between steps while entering
    enterDur: 760
  };
  const EASE_OUT = 'cubic-bezier(.22,.61,.36,1)';
  const EASE_IN  = 'cubic-bezier(.45,0,.55,1)';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const stepOf = (el) => Number(el.dataset.step || 0);
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const finished = (anims) => Promise.all(anims.map((a) => a.finished.catch(() => {})));

  // leave: elements wipe away left -> right, blurring out, top to bottom
  function leave(page) {
    const els = [...page.querySelectorAll('[data-step]')];
    const anims = [];
    const lastStep = (panel) => {
      const kids = [...panel.querySelectorAll('[data-step]')].map(stepOf);
      return kids.length ? Math.max(...kids) + 1 : stepOf(panel);
    };
    els.forEach((el) => {
      const isPanel = el.dataset.fx === 'panel';
      const isIcon = el.dataset.fx === 'icon';
      const delay = (isPanel ? lastStep(el) : stepOf(el)) * T.exitStagger;
      let kf;
      if (isPanel) kf = [{ opacity: 1 }, { opacity: 0 }];
      else if (isIcon) kf = [
        { opacity: 1, filter: 'brightness(1) blur(0px)' },
        { opacity: 0.7, filter: 'brightness(.55) blur(0px)', offset: 0.35 },
        { opacity: 0, filter: 'brightness(.45) blur(6px)' }
      ];
      else kf = [
        { opacity: 1, clipPath: 'inset(-30px 0% -30px 0%)', filter: 'blur(0px)', transform: 'translateX(0)' },
        { opacity: 0.85, filter: 'blur(1px)', offset: 0.25 },
        { opacity: 0, clipPath: 'inset(-30px 0% -30px 100%)', filter: 'blur(7px)', transform: 'translateX(26px)' }
      ];
      anims.push(el.animate(kf, { duration: isPanel ? T.exitDur * 0.8 : T.exitDur, delay, easing: EASE_IN, fill: 'forwards' }));
    });
    return finished(anims).then(() => anims.forEach((a) => a.cancel()));
  }

  // enter: fade up out of a blur, staggered in reading order
  function enter(page) {
    const els = [...page.querySelectorAll('[data-step]')];
    const anims = [];
    els.forEach((el) => {
      const isPanel = el.dataset.fx === 'panel';
      const isIcon = el.dataset.fx === 'icon';
      const delay = stepOf(el) * T.enterStagger;
      let kf;
      if (isPanel) kf = [{ opacity: 0 }, { opacity: 1 }];
      else if (isIcon) kf = [
        { opacity: 0, filter: 'brightness(.3) blur(8px)', transform: 'translateY(18px)' },
        { opacity: 0.75, filter: 'brightness(.55) blur(2px)', transform: 'translateY(6px)', offset: 0.5 },
        { opacity: 1, filter: 'brightness(1) blur(0px)', transform: 'translateY(0)' }
      ];
      else kf = [
        { opacity: 0, filter: 'blur(9px)', transform: 'translateY(16px)' },
        { opacity: 1, filter: 'blur(0px)', transform: 'translateY(0)' }
      ];
      anims.push(el.animate(kf, { duration: isPanel ? T.enterDur * 0.8 : T.enterDur, delay, easing: EASE_OUT, fill: 'backwards' }));
    });
    return finished(anims);
  }

  /* ============================================================
     NAVIGATION
     ============================================================ */
  let current = null;      // { name, id }
  let busy = false;
  const same = (a, b) => a && b && a.name === b.name && a.id === b.id;

  const TITLES = { home: 'SSEOFFICIAL', releases: 'SSE releases', join: 'Join SSE' };

  function prepare(route) {
    if (route.name === 'home') renderPills();
    if (route.name === 'game') renderGame(route.id);
    if (route.name === 'releases') renderReleases();
    if (route.name === 'join') renderRoles();
  }

  async function show(route) {
    if (busy || same(route, current)) return;
    busy = true;
    const next = document.getElementById('page-' + route.name);

    if (!reduce) {
      if (current) {
        const out = document.getElementById('page-' + current.name);
        out.style.pointerEvents = 'none';
        if (window.SSESound) SSESound.leave();
        if (window.SSESound) SSESound.enter();
        if (window.SSEBackground) window.SSEBackground.nudge();
        await leave(out);
        out.classList.remove('active');
        out.style.pointerEvents = '';
        await wait(T.gap);
      }
      prepare(route);
      next.classList.add('active');
      current = route;
      await enter(next);
    } else {
      if (current) document.getElementById('page-' + current.name).classList.remove('active');
      prepare(route);
      next.classList.add('active');
      current = route;
    }
    if (TITLES[route.name]) document.title = TITLES[route.name];
    busy = false;

    const wanted = parseHash();            // the hash may have changed while animating
    if (!same(wanted, current)) show(wanted);
  }

  function go(route) {
    const target = hashOf(route);
    if (location.hash !== target) history.pushState(null, '', target);
    show(route);
  }
  function openGame(id) { addHit(id); go({ name: 'game', id }); }

  window.addEventListener('popstate', () => show(parseHash()));
  window.addEventListener('hashchange', () => show(parseHash()));

  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#/"]');
    if (!a) return;
    e.preventDefault();
    const prev = location.hash; location.hash = a.getAttribute('href');
    if (location.hash === prev) show(parseHash());
  });

  /* ============================================================
     HOME: search with live suggestions
     ============================================================ */
  const searchForm = document.getElementById('search-form');
  const searchInput = document.getElementById('search-input');
  const resultsEl = document.getElementById('s-results');
  let matches = [], active = -1;

  function findMatches(q) {
    q = q.trim().toLowerCase();
    if (!q) return [];
    return GAMES.filter((g) =>
      [g.name, g.genre, g.category, g.year].filter(Boolean).join(' ').toLowerCase().includes(q)).slice(0, 5);
  }
  function drawResults() {
    resultsEl.textContent = '';
    matches.forEach((g, i) => {
      const li = h('li', i === active ? 'on' : '', g.name, { role: 'option' });
      li.appendChild(h('span', '', g.genre || g.category || ''));
      li.addEventListener('mousedown', (e) => { e.preventDefault(); pick(g); });
      resultsEl.appendChild(li);
    });
    resultsEl.hidden = !matches.length;
  }
  function pick(g) {
    searchInput.value = ''; matches = []; active = -1; drawResults(); searchInput.blur();
    openGame(g.id);
  }
  searchInput.addEventListener('input', () => { matches = findMatches(searchInput.value); active = -1; drawResults(); });
  searchInput.addEventListener('blur', () => setTimeout(() => { resultsEl.hidden = true; }, 120));
  searchInput.addEventListener('focus', () => { if (matches.length) resultsEl.hidden = false; });
  searchInput.addEventListener('keydown', (e) => {
    if (!matches.length) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); active = (active + 1) % matches.length; drawResults(); }
    if (e.key === 'ArrowUp')   { e.preventDefault(); active = (active - 1 + matches.length) % matches.length; drawResults(); }
    if (e.key === 'Escape')    { matches = []; drawResults(); }
  });
  searchForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const hit = matches[active >= 0 ? active : 0] || findMatches(searchInput.value)[0];
    if (hit) pick(hit);
    else { searchForm.classList.remove('shake'); void searchForm.offsetWidth; searchForm.classList.add('shake'); }
  });

  /* ---------- Game page: report form ---------- */
  const reportForm = document.getElementById('report-form');
  const reportInput = document.getElementById('report-input');
  reportForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!reportInput.value.trim()) return;
    // Hook up your own backend here (fetch('/api/report', {...}))
    console.log('[SSE] report for', current && current.id, ':', reportInput.value.trim());
    reportInput.value = '';
    reportInput.placeholder = 'Thanks! Your message was sent.';
    setTimeout(() => (reportInput.placeholder = 'Report a bug or suggest a future update...'), 2600);
  });

  /* ---------- Join page: role selection + application ---------- */
  const roleInput = document.getElementById('ap-role');
  const applyForm = document.getElementById('apply-form');
  const applyMsg = document.getElementById('apply-msg');
  const ROLES = window.SSE_ROLES || [];
  const rolesBox = document.getElementById('roles');
  const ARROW = 'Select Role <svg viewBox="0 0 24 10" aria-hidden="true"><path d="M1 5h21M18 1l4 4-4 4" /></svg>';

    /* ---- role groups: tabs on top, vertical "next group" dividers between cards ---- */
  const tabsBox = document.getElementById('role-tabs');
  let groups = [];            // [{ name, first (card element), start (px), tab }]
  let pill = null, activeIdx = -1, lockIdx = null;

  function renderRoles() {
    rolesBox.textContent = '';
    tabsBox.textContent = '';
    const order = (window.SSE_ROLE_GROUPS || []).slice();
    if (!order.length) order.push('Roles');
    const groupOf = (r) => (order.includes(r.group) ? r.group : order[order.length - 1]);
    const used = order.filter((g) => ROLES.some((r) => groupOf(r) === g));

    pill = h('i', 'j-tab-pill no-anim');
    tabsBox.appendChild(pill);
    groups = [];
    let i = 0;
    used.forEach((name, gi) => {
      const tab = h('button', 'j-tab', name, { type: 'button', role: 'tab' });
      tab.dataset.step = '2';
      tab.addEventListener('click', () => goToGroup(gi, true));
      tabsBox.appendChild(tab);
      const g = { name, first: null, start: 0, tab };
      groups.push(g);

      ROLES.filter((r) => groupOf(r) === name).forEach((r) => {
        const closed = r.status === 'closed';
        const base = 2 + Math.min(i++, 2);               // keeps the original stagger for the first cards
        const card = h('article', 'j-card' + (closed ? ' closed' : '') + (roleInput.value === r.title ? ' selected' : ''));
        card.dataset.fx = 'panel'; card.dataset.step = String(base);
        const title = h('h3', '', r.title); title.dataset.step = String(base + 1);
        const badge = h('span', 'badge ' + (closed ? 'closed' : 'open'), closed ? 'CLOSED' : 'OPEN'); badge.dataset.step = String(base + 1);
        const p = h('p'); setLines(p, r.desc || ''); p.dataset.step = String(base + 2);
        const where = h('em', '', r.location || 'Remote • Flexible'); where.dataset.step = String(base + 2);
        const btn = h('button', '', null, { type: 'button' });
        btn.innerHTML = ARROW;                            // fixed string, no user data
        btn.dataset.role = r.title; btn.dataset.step = String(base + 3);
        if (closed) btn.disabled = true;
        card.append(title, badge, p, where, btn);
        rolesBox.appendChild(card);
        if (!g.first) g.first = card;
      });

      // vertical divider after the last card of this group: names the NEXT group
      if (gi < used.length - 1) {
        const next = used[gi + 1];
        const d = h('div', 'j-divider', null, { 'aria-hidden': 'true' });
        d.dataset.next = String(gi + 1);
        d.append(h('i', 'ln'), h('span', '', next), h('i', 'ln'));
        d.dataset.step = '5';
        rolesBox.appendChild(d);
      }
    });
    spacer = h('div', 'j-spacer');
    rolesBox.appendChild(spacer);
    rolesBox.scrollLeft = 0; target = 0; lastSet = 0; lockIdx = null; activeIdx = -1;
    measure(); placePill(false); updateActive(true);
  }
  let spacer = null;

  // read the real positions (only possible while the page is visible)
  function measure() {
    if (!rolesBox.offsetParent || !groups.length) return false;
    groups.forEach((g) => { g.start = g.first ? g.first.offsetLeft - 4 : 0; });
    // extra room at the end so even the last group can be scrolled to the left edge
    const need = groups[groups.length - 1].start + rolesBox.clientWidth;
    const base = rolesBox.scrollWidth - spacer.offsetWidth;      // content width without the spacer
    spacer.style.width = Math.max(0, need - base) + 'px';
    return true;
  }
  function placePill(animate) {
    const g = groups[Math.max(0, activeIdx)];
    if (!pill || !g || !g.tab.offsetWidth) return;
    pill.classList.toggle('no-anim', !animate);
    pill.style.width = g.tab.offsetWidth + 'px';
    pill.style.transform = 'translateX(' + g.tab.offsetLeft + 'px)';
  }
  function setActive(idx, instant) {
    if (idx === activeIdx) return;
    const first = activeIdx < 0;
    activeIdx = idx;
    groups.forEach((g, k) => {
      g.tab.classList.toggle('on', k === idx);
      g.tab.setAttribute('aria-selected', k === idx ? 'true' : 'false');
    });
    placePill(!instant && !first);
    const t = groups[idx].tab;
    if (document.documentElement.classList.contains('is-mobile') && tabsBox.scrollWidth > tabsBox.clientWidth) {
  tabsBox.scrollTo({ left: t.offsetLeft - (tabsBox.clientWidth - t.offsetWidth) / 2, behavior: instant ? 'auto' : 'smooth' });
}
    if (!instant && !first) { t.classList.remove('pop'); void t.offsetWidth; t.classList.add('pop'); }
  }
  function updateActive(instant) {
    if (!groups.length) return;
    let idx = 0;
    const s = rolesBox.scrollLeft;
    groups.forEach((g, k) => { if (g.start <= s + 200) idx = k; });
    setActive(lockIdx !== null ? lockIdx : idx, instant);
  }

  /* ---- smooth wheel / tab-click scrolling (eased, no snapping) ---- */
  let target = 0, lastSet = 0, raf = 0;
  const maxScroll = () => Math.max(0, rolesBox.scrollWidth - rolesBox.clientWidth);
  const clamp = (x) => Math.max(0, Math.min(maxScroll(), x));
  function tick() {
    const cur = rolesBox.scrollLeft, diff = target - cur;
    if (Math.abs(diff) < 1) {
      rolesBox.scrollLeft = target; lastSet = rolesBox.scrollLeft; raf = 0; lockIdx = null; updateActive();
      return;
    }
    let step = diff * 0.16;
    if (Math.abs(step) < 1) step = Math.sign(diff);
    rolesBox.scrollLeft = cur + step; lastSet = rolesBox.scrollLeft;
    raf = requestAnimationFrame(tick);
  }
  function glideTo(x) { target = clamp(x); if (!raf) raf = requestAnimationFrame(tick); }
  function goToGroup(i, fromTab) {
    if (!measure() || !groups[i]) return;
    lockIdx = i; setActive(i);
    glideTo(groups[i].start);
  }
  let uiTick = 0;
  rolesBox.addEventListener('scroll', () => {
    if (Math.abs(rolesBox.scrollLeft - lastSet) > 2) {       // scrolled by drag / touch / keyboard
      target = rolesBox.scrollLeft; lockIdx = null;
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
    }
    if (!uiTick) uiTick = requestAnimationFrame(() => { uiTick = 0; updateActive(); });
  }, { passive: true });
  if (window.ResizeObserver) {
    new ResizeObserver(() => { if (measure()) { placePill(false); updateActive(true); } }).observe(rolesBox);
    new ResizeObserver(() => { placePill(false); }).observe(tabsBox);
  }

  rolesBox.addEventListener('click', (e) => {
    const div = e.target.closest('.j-divider');
    if (div) { if (!dragMoved) goToGroup(Number(div.dataset.next)); return; }
    const btn = e.target.closest('button[data-role]');
    if (!btn || btn.disabled) return;
    roleInput.value = btn.dataset.role;
    rolesBox.querySelectorAll('.j-card').forEach((c) => c.classList.remove('selected'));
    btn.closest('.j-card').classList.add('selected');
    document.getElementById('ap-name').focus();
  });

  // mouse wheel / trackpad scrolls the row sideways; click-and-drag also works
  // (works anywhere on the Join page, except while the mouse is over a text box)
  window.addEventListener('wheel', (e) => {
    if (!current || current.name !== 'join') return;
    if (document.documentElement.classList.contains('is-mobile')) return;
    if (e.target.closest('input, textarea, #admin-panel, .auth-modal')) return;
    const d = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
    if (!d) return;
    if (!raf) target = rolesBox.scrollLeft;
    lockIdx = null;
    glideTo(target + (e.deltaMode === 1 ? d * 40 : d));   // deltaMode 1 = mouse "lines"
    e.preventDefault();
  }, { passive: false });
  let dragMoved = false;
  (function dragScroll() {
    let down = false, startX = 0, startL = 0, moved = 0;
    rolesBox.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch' || e.button !== 0 || e.target.closest('button')) return;
      down = true; moved = 0; dragMoved = false; startX = e.clientX; startL = rolesBox.scrollLeft;
    });
    window.addEventListener('pointermove', (e) => {
      if (!down) return;
      const dx = e.clientX - startX; moved = Math.max(moved, Math.abs(dx));
      if (moved > 4) { dragMoved = true; rolesBox.classList.add('dragging'); rolesBox.scrollLeft = startL - dx / (parseFloat((stage.style.transform.match(/scale\(([^)]+)\)/) || [0, 1])[1]) || 1); }
    });
    window.addEventListener('pointerup', () => { down = false; rolesBox.classList.remove('dragging'); setTimeout(() => { dragMoved = false; }, 0); });
  })();

applyForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const msg = (text, err) => {
      applyMsg.textContent = text; applyMsg.classList.toggle('err', !!err); applyMsg.classList.add('show');
      clearTimeout(msg.t); msg.t = setTimeout(() => applyMsg.classList.remove('show'), 3200);
    };
    if (!roleInput.value) return msg('Please select a role above first.', true);
    if (!window.SSEAuth.getUser()) {
      msg('Please sign in first so we can contact you.', true);
      return window.SSEAuth.openSignIn();
    }
    const { error } = await window.SSEAuth.saveApplication({
      name: document.getElementById('ap-name').value,
      role: roleInput.value,
      link: document.getElementById('ap-link').value,
      why: document.getElementById('ap-why').value
    });
    if (error) return msg('Something went wrong: ' + error.message, true);
    applyForm.reset();
    document.querySelectorAll('.j-card').forEach((c) => c.classList.remove('selected'));
    msg('Application submitted — thank you!');
  });

  /* ---------- boot ---------- */
  show(parseHash());
  const SOUND_TARGETS = 'a, button, .r-card, .s-results li';
document.addEventListener('pointerdown', (e) => {
  if (window.SSESound && e.target.closest(SOUND_TARGETS)) SSESound.click();
});
document.addEventListener('mouseover', (e) => {
  const el = e.target.closest(SOUND_TARGETS);
  if (el && window.SSESound && !el.contains(e.relatedTarget)) SSESound.hover();
});
})();
