(function () {
  const SUPABASE_URL = 'https://ktsqbqjprrcvqakybome.supabase.co';
  const SUPABASE_KEY = 'sb_publishable_70YNn6vhZHbhDNs5_rKqaA_FD4ErQXc';
  const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

  const GROUPS = {
    'Game Designer':'Designer','Systems Designer':'Designer','Level Designer':'Designer',
    'Narrative Designer / Writer':'Designer','Technical Designer':'Designer',
    'Gameplay Programmer':'Programmer','AI Programmer':'Programmer','Network Programmer':'Programmer',
    'Concept Artist':'Artist','VFX/FX Artist':'Artist','Technical Artist':'Artist',
    'Composer':'Composer','QA Tester':'QA'
    // add every role that appears on your Join page; anything missing is saved as "Other"
  };

  const $ = (id) => document.getElementById(id);
  const modal = $('auth-modal'), msg = $('auth-msg'), openBtn = $('auth-open');
  let mode = 'signin', user = null;

  const say = (t, ok) => { msg.textContent = t; msg.classList.toggle('ok', !!ok); };
  function setMode(m) {
    mode = m; say('');
    $('auth-title').textContent = m === 'signin' ? 'Sign in' : 'Create account';
    $('auth-submit').textContent = m === 'signin' ? 'Sign in' : 'Sign up';
    $('auth-switch-text').textContent = m === 'signin' ? 'No account?' : 'Have an account?';
    $('auth-switch').textContent = m === 'signin' ? 'Sign up' : 'Sign in';
    $('auth-consent-row').style.display = m === 'signup' ? 'flex' : 'none';
    $('auth-consent').required = m === 'signup';
    document.querySelector('.auth-why').style.display = m === 'signup' ? 'block' : 'none';
  }
  setMode('signin');

  function paintButton() {
    openBtn.textContent = user ? 'Sign out' : 'Sign in';
  }
  sb.auth.getSession().then(({ data }) => { user = data.session?.user || null; paintButton(); });
    sb.auth.onAuthStateChange((_e, session) => { user = session?.user || null; paintButton(); window.dispatchEvent(new Event('sse-auth')); });

  openBtn.onclick = async () => {
    if (user) { await sb.auth.signOut(); return; }
    modal.hidden = false;
  };
  $('auth-close').onclick = () => { modal.hidden = true; };
  $('auth-switch').onclick = (e) => { e.preventDefault(); setMode(mode === 'signin' ? 'signup' : 'signin'); };
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape') modal.hidden = true; });

  $('auth-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = $('auth-email').value.trim(), password = $('auth-pass').value;
    say('Please wait…');
    if (mode === 'signup') {
      const { error } = await sb.auth.signUp({ email, password });
      if (error) return say(error.message);
      say('Check your email and click the confirmation link, then sign in.', true);
    } else {
      const { error } = await sb.auth.signInWithPassword({ email, password });
      if (error) return say(error.message);
      modal.hidden = true;
    }
  });

  // used by the Apply form in app.js
  window.SSEAuth = {
        client: sb,
    getUser: () => user,
    openSignIn: () => { setMode('signin'); modal.hidden = false; },
    async saveApplication({ name, role, link, why }) {
      return sb.from('applications').insert({
        email: user.email, name, role, link, why,
        role_group: GROUPS[role] || 'Other'
      });
    }
  };
})();