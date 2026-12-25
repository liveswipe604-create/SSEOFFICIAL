(function () {
  const $ = (id) => document.getElementById(id);
  const btn = $('admin-open'), panel = $('admin-panel');
  if (!btn || !panel) return;

  const STATUSES = ['pending', 'accepted', 'waitlist', 'rejected'];
  let sb = null, isAdmin = false;
  let rows = [], tab = 'pending', group = 'all', query = '';

  async function check() {
    const A = window.SSEAuth;
    if (!A || !A.client) return;
    sb = A.client;
    const user = A.getUser();
    isAdmin = false;
    if (user) {
      const { data, error } = await sb.from('admins').select('user_id').eq('user_id', user.id).maybeSingle();
      isAdmin = !error && !!data;
    }
    btn.hidden = !isAdmin;
    if (!isAdmin) closePanel();
  }
  window.addEventListener('sse-auth', check);
  setTimeout(check, 400);

  function openPanel() { if (!isAdmin) return; panel.hidden = false; document.body.classList.add('admin-open'); load(); }
  function closePanel() { panel.hidden = true; document.body.classList.remove('admin-open'); }
  btn.addEventListener('click', openPanel);
  $('admin-close').addEventListener('click', closePanel);
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panel.hidden) closePanel(); });
  $('admin-refresh').addEventListener('click', load);

  async function load() {
    setMsg('Loading…');
    const { data, error } = await sb.from('applications').select('*').order('created_at', { ascending: false });
    if (error) return setMsg('Could not load applications: ' + error.message, true);
    rows = data || [];
    setMsg('');
    buildGroupFilter();
    render();
  }
  function setMsg(t, err) { const m = $('admin-msg'); m.textContent = t; m.classList.toggle('err', !!err); }

  $('admin-search').addEventListener('input', (e) => { query = e.target.value.trim().toLowerCase(); render(); });
  $('admin-group').addEventListener('change', (e) => { group = e.target.value; render(); });
  $('admin-tabs').addEventListener('click', (e) => {
    const t = e.target.closest('button[data-tab]'); if (!t) return;
    tab = t.dataset.tab; render();
  });
  function buildGroupFilter() {
    const sel = $('admin-group');
    const groups = [...new Set(rows.map((r) => r.role_group).filter(Boolean))].sort();
    sel.textContent = '';
    [['all', 'All role groups'], ...groups.map((g) => [g, g])].forEach(([v, label]) => {
      const o = document.createElement('option'); o.value = v; o.textContent = label; sel.appendChild(o);
    });
    if (!groups.includes(group)) group = 'all';
    sel.value = group;
  }

  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };

  function safeLink(raw) {
    try { const u = new URL(String(raw || '').trim()); return u.protocol === 'https:' ? u.href : null; } catch (e) { return null; }
  }
  const fmt = (iso) => { try { return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }); } catch (e) { return ''; } };

  function render() {
    const counts = { all: rows.length };
    STATUSES.forEach((s) => { counts[s] = rows.filter((r) => (r.status || 'pending') === s).length; });
    $('admin-tabs').querySelectorAll('button[data-tab]').forEach((b) => {
      const c = b.querySelector('b'); if (c) c.textContent = counts[b.dataset.tab] ?? 0;
      b.classList.toggle('on', b.dataset.tab === tab);
    });

    const list = $('admin-list'); list.textContent = '';
    const shown = rows.filter((r) =>
      (tab === 'all' || (r.status || 'pending') === tab) &&
      (group === 'all' || r.role_group === group) &&
      (!query || [r.name, r.email, r.role, r.why].some((v) => String(v || '').toLowerCase().includes(query))));

    if (!shown.length) { list.appendChild(el('p', 'a-empty', rows.length ? 'No applications match these filters.' : 'No applications yet.')); return; }
    shown.forEach((r) => list.appendChild(card(r)));
  }

  function card(r) {
    const status = r.status || 'pending';
    const c = el('article', 'a-card');

    const who = el('div', 'a-who');
    who.append(el('h4', '', r.name || '(no name)'), el('span', 'a-email', r.email || ''));
    const meta = el('div', 'a-meta');
    meta.append(el('span', 'a-role', r.role || ''), el('span', 'a-chip', r.role_group || 'Other'), el('span', 'a-date', fmt(r.created_at)));
    who.append(meta);

    const body = el('div', 'a-body');
    const href = safeLink(r.link);
    if (href) {
      const a = el('a', 'a-link', 'Open portfolio ↗'); a.href = href; a.target = '_blank'; a.rel = 'noopener noreferrer';
      body.append(a, el('span', 'a-host', new URL(href).hostname.replace(/^www\./, '')));
    } else {
      body.append(el('span', 'a-nolink', r.link ? 'Link is not a safe https address: ' + r.link : 'No portfolio link'));
    }
    const why = el('p', 'a-why', r.why || '(no message)');
    why.title = 'Click to expand'; why.addEventListener('click', () => why.classList.toggle('open'));
    body.append(why);

    const side = el('div', 'a-side');
    side.append(el('span', 'a-status s-' + status, status));
    const acts = el('div', 'a-acts');
    const mk = (label, next, cls) => {
      const b = el('button', 'a-btn ' + cls, label); b.type = 'button';
      b.addEventListener('click', () => setStatus(r, next, b));
      return b;
    };
    if (status !== 'accepted') acts.append(mk('Accept', 'accepted', 'ok'));
    if (status !== 'waitlist') acts.append(mk('Waitlist', 'waitlist', 'mid'));
    if (status !== 'rejected') acts.append(mk('Reject', 'rejected', 'no'));
    if (status !== 'pending') acts.append(mk('Reset', 'pending', 'ghost'));
    side.append(acts);

    c.append(who, body, side);
    return c;
  }

  async function setStatus(r, next, button) {
    if (next === 'accepted' && !window.confirm('Accept ' + (r.name || r.email) + '?\n\nThis sends the congratulations email to ' + r.email + ' right away.')) return;
    button.disabled = true;
    const { data, error } = await sb.from('applications').update({ status: next }).eq('id', r.id).select('id,status');
    button.disabled = false;
    if (error) return setMsg('Could not update: ' + error.message, true);
    if (!data || !data.length) return setMsg('Nothing was updated. Is your account in the admins table, with the admin rules added?', true);
    r.status = next;
    setMsg(next === 'accepted' ? 'Accepted. The email is on its way to ' + r.email + '.' : 'Marked ' + next + '.');
    render();
  }
})();