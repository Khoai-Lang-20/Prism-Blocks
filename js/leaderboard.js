/* Bảng xếp hạng online qua Supabase (REST). Cấu hình URL + key ở js/config.js.
   Chỉ dùng PUBLISHABLE key (sb_publishable_...). KHÔNG BAO GIỜ dán secret key / service_role vào đây. */
const Leaderboard = (() => {
  const $ = id => document.getElementById(id);
  const MODES = ['classic', 'time', 'hard'];   // Thư giãn không thua nên không có xếp hạng
  const S = {
    vi: { title: 'Xếp hạng', name: 'Tên của bạn', send: 'Gửi điểm', sent: 'Đã gửi điểm!', err: 'Không gửi được, thử lại sau nhé.',
          load: 'Đang tải…', none: 'Chưa có ai. Hãy là người đầu tiên!', off: 'Chưa cấu hình Supabase (xem js/config.js).', need: 'Hãy nhập tên.' },
    en: { title: 'Leaderboard', name: 'Your name', send: 'Submit score', sent: 'Score submitted!', err: 'Could not submit. Please try again.',
          load: 'Loading…', none: 'No scores yet. Be the first!', off: 'Supabase is not configured (see js/config.js).', need: 'Please enter a name.' }
  };
  const t = k => (S[I18N.lang] || S.en)[k] || S.en[k];
  const cfg = () => (window.PB_CONFIG || {}).supabase || {};
  const enabled = () => { const c = cfg(); return !!(c.url && c.key) && !/YOUR/i.test(c.url + c.key); };
  let tab = 'classic', pending = null, token = 0;

  async function req(path, init) {
    const c = cfg(), tk = await Account.token();
    const r = await fetch(c.url.replace(/\/$/, '') + '/rest/v1/' + path, Object.assign({}, init, {
      headers: Object.assign({ apikey: c.key, 'Content-Type': 'application/json' }, tk ? { Authorization: 'Bearer ' + tk } : {}, init && init.headers)  // chỉ gửi header apikey
    }));
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r;
  }

  async function render() {
    const tabs = $('lbTabs'); tabs.textContent = '';
    MODES.forEach(m => {
      const b = document.createElement('button'); b.className = 'chip' + (m === tab ? ' on' : '');
      b.textContent = Game.MODES[m].icon + ' ' + I18N.T(m);
      b.onclick = () => { tab = m; render(); }; tabs.appendChild(b);
    });
    const list = $('lbList'), st = $('lbStatus'); list.textContent = '';
    if (!enabled()) { st.textContent = t('off'); return; }
    st.textContent = t('load'); const my = ++token;
    try {
      const r = await req('scores?select=name,score&mode=eq.' + tab + '&order=score.desc,created_at.asc&limit=20');
      const rows = await r.json(); if (my !== token) return;
      st.textContent = rows.length ? '' : t('none');
      rows.forEach((row, i) => {
        const li = document.createElement('li');
        const rk = document.createElement('span'); rk.className = 'rk'; rk.textContent = ['🥇', '🥈', '🥉'][i] || (i + 1);
        const nm = document.createElement('span'); nm.className = 'nm'; nm.textContent = row.name;
        const sc = document.createElement('span'); sc.className = 'sc'; sc.textContent = row.score;
        li.append(rk, nm, sc); list.appendChild(li);
      });
    } catch (e) { if (my === token) st.textContent = t('err'); }
  }

  async function send() {
    const msg = $('lbMsg'), name = $('lbName').value.trim().slice(0, 20);
    if (!name) { msg.textContent = t('need'); return; }
    if (!pending) return;
    Store.set('pb-name', name); $('lbSend').disabled = true; msg.textContent = t('load');
    try {
      await req('scores', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ name, score: pending.score, mode: pending.mode }) });
      msg.textContent = t('sent'); pending = null;
    } catch (e) { msg.textContent = t('err'); $('lbSend').disabled = false; }
  }

  function refreshText() {
    $('lbBtn').textContent = '🏆 ' + t('title'); $('lbH').textContent = '🏆 ' + t('title');
    $('lbName').placeholder = t('name'); $('lbSend').textContent = t('send');
  }
  function init() {
    $('lbSend').onclick = send;
    window.addEventListener('pb:gameover', e => {
      const { mode, score } = e.detail, box = $('lbSubmit');
      pending = { mode, score };
      if (!enabled() || score <= 0 || !MODES.includes(mode)) { box.style.display = 'none'; return; }
      box.style.display = 'flex'; $('lbName').value = Store.get('pb-name') || ''; $('lbMsg').textContent = ''; $('lbSend').disabled = false;
    });
    refreshText();
  }
  return { init, render, refreshText };
})();
