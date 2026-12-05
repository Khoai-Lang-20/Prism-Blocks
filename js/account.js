/* Đăng nhập + đồng bộ kỷ lục/cài đặt giữa các máy, qua Supabase Auth (REST, không cần thư viện).
   Chỉ dùng PUBLISHABLE key. Token đăng nhập của người chơi lưu trong localStorage. */
const Account = (() => {
  const $ = id => document.getElementById(id);
  const MODES = ['classic', 'time', 'hard', 'zen'];
  const S = {
    vi: { title: 'Tài khoản', login: 'Đăng nhập', reg: 'Đăng ký', email: 'Email', pass: 'Mật khẩu (tối thiểu 6 ký tự)', forgot: 'Quên mật khẩu?',
          logout: 'Đăng xuất', name: 'Tên hiển thị', save: 'Lưu tên', sync: 'Đồng bộ ngay', in: 'Đã đăng nhập!', synced: 'Đã đồng bộ!',
          check: 'Hãy kiểm tra email để xác nhận tài khoản, rồi quay lại đăng nhập.', reset: 'Đã gửi email đặt lại mật khẩu.',
          bad: 'Email hoặc mật khẩu chưa đúng.', err: 'Có lỗi, thử lại sau nhé.', off: 'Chưa cấu hình Supabase (xem js/config.js).',
          newpass: 'Mật khẩu mới', setpass: 'Đổi mật khẩu', passok: 'Đã đổi mật khẩu! Hãy đăng nhập lại.', need: 'Hãy nhập email và mật khẩu.',
          short: 'Mật khẩu tối thiểu 6 ký tự.', note: 'Đăng nhập để lưu kỷ lục và cài đặt, rồi chơi tiếp trên máy khác.', signedAs: 'Đang đăng nhập:' },
    en: { title: 'Account', login: 'Log in', reg: 'Sign up', email: 'Email', pass: 'Password (min. 6 characters)', forgot: 'Forgot password?',
          logout: 'Log out', name: 'Display name', save: 'Save name', sync: 'Sync now', in: 'Logged in!', synced: 'Synced!',
          check: 'Check your email to confirm your account, then come back and log in.', reset: 'Password reset email sent.',
          bad: 'Wrong email or password.', err: 'Something went wrong. Please try again.', off: 'Supabase is not configured (see js/config.js).',
          newpass: 'New password', setpass: 'Change password', passok: 'Password changed! Please log in again.', need: 'Enter your email and password.',
          short: 'Password must be at least 6 characters.', note: 'Log in to save your records and settings and continue on another device.', signedAs: 'Signed in as:' }
  };
  const t = k => (S[I18N.lang] || S.en)[k] || S.en[k];
  const cfg = () => (window.PB_CONFIG || {}).supabase || {};
  const enabled = () => { const c = cfg(); return !!(c.url && c.key) && !/YOUR/i.test(c.url + c.key); };
  let sess = null, name = Store.get('pb-name') || '', applying = false, timer = 0, recTok = null, wants = false;
  try { sess = JSON.parse(Store.get('pb-session') || 'null'); } catch (e) {}
  const msg = s => { $('acMsg').textContent = s || ''; };

  async function call(path, o = {}) {
    const h = { apikey: cfg().key, 'Content-Type': 'application/json' };
    if (o.token) h.Authorization = 'Bearer ' + o.token;    // token của NGƯỜI CHƠI (không phải publishable key)
    if (o.prefer) h.Prefer = o.prefer;
    const r = await fetch(cfg().url.replace(/\/$/, '') + path, { method: o.method || 'GET', headers: h, body: o.body ? JSON.stringify(o.body) : undefined });
    let j = null; try { j = await r.json(); } catch (e) {}
    if (!r.ok) { const e = new Error((j && (j.error_description || j.msg || j.message)) || 'HTTP ' + r.status); e.status = r.status; throw e; }
    return j;
  }
  function setSession(j, user) {
    const u = user || j.user;
    sess = { access_token: j.access_token, refresh_token: j.refresh_token, expires_at: Math.floor(Date.now() / 1000) + (j.expires_in || 3600), user: { id: u.id, email: u.email } };
    Store.set('pb-session', JSON.stringify(sess));
  }
  function clearSession() { sess = null; Store.set('pb-session', ''); }
  async function token() {
    if (!sess || !enabled()) return null;
    if (sess.expires_at - 60 > Date.now() / 1000) return sess.access_token;
    try { const j = await call('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: { refresh_token: sess.refresh_token } }); setSession(j, sess.user); return sess.access_token; }
    catch (e) { if (e.status >= 400 && e.status < 500) { clearSession(); render(); } return null; }
  }

  /* ---- dữ liệu cần đồng bộ ---- */
  const localBest = () => { const o = {}; MODES.forEach(m => o[m] = +Store.get('pb-best-' + m) || 0); return o; };
  const localSettings = () => ({ music: Settings.get('music'), sfx: Settings.get('sfx'), track: Settings.get('track'), fx: Settings.get('fx'), lang: I18N.lang, theme: Settings.get('theme'), palette: Settings.get('palette'), blocks: Settings.get('blocks'), lift: Settings.get('lift'), hint: Settings.get('hint'), vibe: Settings.get('vibe'), motion: Settings.get('motion') });
  async function fetchProfile(tk) {
    const rows = await call('/rest/v1/profiles?select=display_name,best,settings&user_id=eq.' + sess.user.id, { token: tk });
    return rows && rows[0] || null;
  }
  async function push() {   // đẩy lên cloud, luôn lấy MAX kỷ lục để không ghi đè điểm cao hơn từ máy khác
    const tk = await token(); if (!tk) return;
    const p = await fetchProfile(tk), b = localBest(), cb = (p && p.best) || {};
    MODES.forEach(m => { if ((+cb[m] || 0) > b[m]) { b[m] = +cb[m]; Store.set('pb-best-' + m, b[m]); } });
    await call('/rest/v1/profiles?on_conflict=user_id', { method: 'POST', token: tk, prefer: 'resolution=merge-duplicates,return=minimal',
      body: { user_id: sess.user.id, display_name: name || null, best: b, settings: localSettings(), updated_at: new Date().toISOString() } });
  }
  async function sync(full) {   // kéo từ cloud về (full = áp dụng cả cài đặt), rồi đẩy bản gộp lên
    const tk = await token(); if (!tk) return;
    const p = await fetchProfile(tk);
    if (p) {
      applying = true;
      try {
        const b = p.best || {};
        MODES.forEach(m => { if ((+b[m] || 0) > (+Store.get('pb-best-' + m) || 0)) Store.set('pb-best-' + m, +b[m]); });
        if (p.display_name) { name = p.display_name; Store.set('pb-name', name); }
        if (full) {
          const s = p.settings || {};
          ['music', 'sfx', 'fx', 'track', 'theme', 'palette', 'blocks', 'lift', 'hint', 'vibe', 'motion'].forEach(k => { if (s[k] !== undefined) Settings.set(k, s[k]); });
          Appearance.apply(); Game.applyLook(); Sound.applyVolumes(); Sound.setTrack(Settings.get('track')); if (s.lang) I18N.set(s.lang);
        }
      } finally { applying = false; }
    }
    await push();
  }

  /* ---- hành động ---- */
  async function auth(kind) {
    const email = $('acEmail').value.trim(), pw = $('acPass').value;
    if (!email || !pw) return msg(t('need'));
    if (kind === 'reg' && pw.length < 6) return msg(t('short'));
    msg('…');
    try {
      const j = kind === 'reg' ? await call('/auth/v1/signup', { method: 'POST', body: { email, password: pw } })
                               : await call('/auth/v1/token?grant_type=password', { method: 'POST', body: { email, password: pw } });
      if (j && j.access_token) { setSession(j); $('acPass').value = ''; try { await sync(true); } catch (e) {} render(); msg(t('in')); }
      else msg(t('check'));
    } catch (e) { msg(kind === 'login' && e.status >= 400 && e.status < 500 ? t('bad') : (e.status === 429 ? t('err') : (e.message || t('err')))); }
  }
  async function forgot() {
    const email = $('acEmail').value.trim(); if (!email) return msg(t('need'));
    try { await call('/auth/v1/recover', { method: 'POST', body: { email } }); msg(t('reset')); } catch (e) { msg(t('err')); }
  }
  async function setPass() {
    const pw = $('acNew').value; if (pw.length < 6) return msg(t('short'));
    try { await call('/auth/v1/user', { method: 'PUT', token: recTok, body: { password: pw } }); recTok = null; $('acNew').value = ''; render(); msg(t('passok')); }
    catch (e) { msg(e.message || t('err')); }
  }
  async function saveName() {
    name = $('acName').value.trim().slice(0, 20); Store.set('pb-name', name);
    try { await push(); msg(t('synced')); } catch (e) { msg(t('err')); }
  }
  async function manualSync() { msg('…'); try { await sync(true); render(); msg(t('synced')); } catch (e) { msg(t('err')); } }
  async function logout() {
    try { await push(); } catch (e) {}
    const tk = sess && sess.access_token; if (tk) call('/auth/v1/logout', { method: 'POST', token: tk }).catch(() => {});
    clearSession(); name = '';
    MODES.forEach(m => Store.set('pb-best-' + m, '')); Store.set('pb-name', '');   // dọn dữ liệu của người vừa thoát (máy dùng chung)
    render(); msg('');
  }

  /* ---- giao diện ---- */
  function render() {
    $('acOut').style.display = !sess && !recTok ? 'flex' : 'none';
    $('acIn').style.display = sess && !recTok ? 'flex' : 'none';
    $('acRec').style.display = recTok ? 'flex' : 'none';
    $('acUser').textContent = sess ? t('signedAs') + ' ' + sess.user.email : '';
    $('acName').value = name || '';
    $('accBtn').textContent = '👤 ' + (sess ? sess.user.email.split('@')[0] : t('login'));
    if (!enabled()) msg(t('off'));
  }
  function refreshText() {
    $('acH').textContent = '👤 ' + t('title'); $('acNote').textContent = t('note');
    $('acEmail').placeholder = t('email'); $('acPass').placeholder = t('pass'); $('acNew').placeholder = t('newpass');
    $('acName').placeholder = t('name'); $('acLogin').textContent = t('login'); $('acReg').textContent = t('reg');
    $('acForgot').textContent = t('forgot'); $('acSave').textContent = t('save'); $('acSync').textContent = t('sync');
    $('acLogout').textContent = t('logout'); $('acSetPass').textContent = t('setpass'); render();
  }
  function init() {
    $('acLogin').onclick = () => auth('login'); $('acReg').onclick = () => auth('reg'); $('acForgot').onclick = forgot;
    $('acSave').onclick = saveName; $('acSync').onclick = manualSync; $('acLogout').onclick = logout; $('acSetPass').onclick = setPass;
    window.addEventListener('pb:save', () => { if (!sess || applying) return; clearTimeout(timer); timer = setTimeout(() => push().catch(() => {}), 2500); });
    window.addEventListener('pb:gameover', () => { if (sess) { clearTimeout(timer); timer = setTimeout(() => push().catch(() => {}), 1200); } });
    const h = location.hash.slice(1);   // liên kết trong email (xác nhận / đặt lại mật khẩu) quay về kèm #access_token=...
    if (enabled() && h.includes('access_token=')) {
      const p = new URLSearchParams(h); history.replaceState(null, '', location.pathname + location.search);
      if (p.get('type') === 'recovery') { recTok = p.get('access_token'); wants = true; }
      else call('/auth/v1/user', { token: p.get('access_token') }).then(u => {
        setSession({ access_token: p.get('access_token'), refresh_token: p.get('refresh_token'), expires_in: +p.get('expires_in') || 3600 }, u);
        return sync(true).catch(() => {});
      }).then(() => { render(); if (typeof UI !== 'undefined') UI.show('account'); msg(t('in')); }).catch(() => {});
    } else if (sess && enabled()) sync(false).catch(() => {});
    refreshText();
  }
  return { init, render, refreshText, token, wantsScreen: () => wants };
})();
