/* Điều hướng màn hình: Menu → Game → Cài đặt → Giới thiệu. */
const UI = (() => {
  const $ = id => document.getElementById(id);
  let cur = 'menu', prev = 'menu';

  function show(name) {
    if (name === 'back') name = prev;
    const side = ['settings', 'about', 'leaderboard', 'account'];
    if (side.includes(name) && !side.includes(cur)) prev = cur;
    cur = name;
    document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === name));
    Game.setPaused(name !== 'game');
    if (name === 'menu') renderMenu();
    if (name === 'about') renderAbout();
    if (name === 'leaderboard') Leaderboard.render();
    if (name === 'account') Account.render();
    if (name === 'game') { Game.layout(); Game.refreshText(); }
  }

  function renderMenu() {
    const box = $('modes'); box.textContent = '';
    Object.entries(Game.MODES).forEach(([id, m]) => {
      const b = document.createElement('button'); b.className = 'card';
      const sub = (m.time ? m.time + 's · ' : '') + I18N.T('best') + ' ' + Game.bestOf(id);
      b.innerHTML = '<i>' + m.icon + '</i><b></b><small></small>';
      b.querySelector('b').textContent = I18N.T(id); b.querySelector('small').textContent = sub;
      b.onclick = () => { Sound.unlock(); Sound.sfx('click'); show('game'); Game.start(id); };
      box.appendChild(b);
    });
  }

  function renderSettings() {
    const chips = $('chips'); chips.textContent = '';
    Sound.TRACK_LIST.forEach(t => {
      const b = document.createElement('button'); b.className = 'chip' + (Settings.get('track') === t ? ' on' : '');
      b.textContent = t === 'off' ? I18N.T('off') : t[0].toUpperCase() + t.slice(1);
      b.onclick = () => { Sound.unlock(); Sound.setTrack(t); Sound.sfx('click'); renderSettings(); };
      chips.appendChild(b);
    });
    $('mv').value = Settings.get('music'); $('mo').textContent = Settings.get('music') + '%';
    $('sv').value = Settings.get('sfx');   $('so').textContent = Settings.get('sfx') + '%';
    $('fxOn').checked = !!Settings.get('fx');
  }

  function renderAbout() {
    const C = window.PB_CONFIG, D = I18N.D, esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const link = l => '<li>' + esc(l.label) + ': <a href="' + esc(l.url) + '" target="_blank" rel="noopener noreferrer">' + esc(l.url) + '</a></li>';
    const copy = D('copyT').replace('{year}', C.year).replace('{author}', esc(C.author)).replace('{license}', esc(C.license));
    $('aboutBody').innerHTML =
      '<h3>' + C.name + ' v' + esc(C.version) + '</h3>' +
      '<h3>' + D('copy') + '</h3><p>' + copy + '</p>' +
      '<h3>' + D('audio') + '</h3><p>' + D('audioT') + '</p>' +
      '<h3>' + D('third') + '</h3><ul>' + C.credits.map(link).join('') + '</ul>' +
      '<h3>' + D('legal') + '</h3><p>' + D('legalT') + '</p>' +
      '<h3>' + D('sites') + '</h3><ul>' + C.links.map(link).join('') + '</ul>';
  }

  function init() {
    I18N.init(); Leaderboard.init(); Account.init(); Appearance.init();
    const sel = $('lang'); I18N.codes.forEach(c => { const o = document.createElement('option'); o.value = c; o.textContent = I18N.name(c); sel.appendChild(o); });
    sel.value = I18N.lang; sel.onchange = e => I18N.set(e.target.value);
    I18N.onChange = () => { sel.value = I18N.lang; renderSettings(); Game.refreshText(); Leaderboard.refreshText(); Account.refreshText(); Appearance.render(); if (cur === 'leaderboard') Leaderboard.render(); if (cur === 'menu') renderMenu(); if (cur === 'about') renderAbout(); };
    document.addEventListener('pointerdown', () => Sound.unlock());
    // iOS Safari bỏ qua user-scalable=no, nên chặn thêm cử chỉ chụm 2 ngón để không bị phóng to
    ['gesturestart', 'gesturechange', 'gestureend'].forEach(ev => document.addEventListener(ev, e => e.preventDefault()));
    document.addEventListener('touchmove', e => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
    document.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => { Sound.sfx('click'); show(b.dataset.go); }));
    $('mv').oninput = e => { Settings.set('music', +e.target.value); $('mo').textContent = e.target.value + '%'; Sound.applyVolumes(); };
    $('sv').oninput = e => { Settings.set('sfx', +e.target.value); $('so').textContent = e.target.value + '%'; Sound.applyVolumes(); };
    $('sv').onchange = () => Sound.sfx('clear', 1);
    $('fxOn').onchange = e => Settings.set('fx', e.target.checked);
    $('again').onclick = () => Game.start(Game.modeId);
    $('toMenu').onclick = () => { $('over').classList.remove('show'); show('menu'); };
    renderSettings(); show('menu'); if (Account.wantsScreen()) show('account');
  }
  init();
  return { show, renderSettings };
})();
