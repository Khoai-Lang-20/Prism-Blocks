/* Luật chơi + vẽ bảng + kéo thả. Các chế độ chơi khai báo ở MODES. */
const Game = (() => {
  const $ = id => document.getElementById(id);
  const N = 8;
  const PALETTES = {   // 7 màu mỗi bảng
    prism: ['#ef476f', '#ffb703', '#06d6a0', '#4895ef', '#9b5de5', '#00bbf9', '#f15bb5'],
    candy: ['#ff8fab', '#ffc785', '#9be8c0', '#8ec5ff', '#c3a6ff', '#8fe3ff', '#ffaad4'],
    neon:  ['#ff2e63', '#ffe600', '#00ffa3', '#2d9bff', '#b14cff', '#00e5ff', '#ff4fd8'],
    earth: ['#e63946', '#f4a261', '#2a9d8f', '#457b9d', '#6d597a', '#e9c46a', '#b56576']
  };
  let COLS = PALETTES.prism, STYLE = 'gem';
  function applyLook() { COLS = PALETTES[Settings.get('palette')] || PALETTES.prism; STYLE = Settings.get('blocks') || 'gem'; tray(); }
  const SH = ['1','11','111','1111','11111','1/1','1/1/1','1/1/1/1','1/1/1/1/1','11/11','111/111/111','111/111','11/11/11',
    '10/10/11','01/01/11','11/10/10','11/01/01','111/100/100','111/001/001','100/100/111','001/001/111',
    '11/10','11/01','10/11','01/11','010/111','111/010','110/011','011/110','10/11/01','01/11/10'];
  /* time: số giây (0 = không giới hạn) · bonus: giây cộng khi xóa 1 hàng · guarantee: luôn có khối đặt vừa
     hardPieces: ưu tiên khối to · endless: không bao giờ thua (kẹt thì dọn bảng) */
  const MODES = {
    classic: { icon: '💎', time: 0,  guarantee: true },
    time:    { icon: '⏱️', time: 90, bonus: 2, guarantee: true },
    hard:    { icon: '🔥', time: 0,  guarantee: false, hardPieces: true },
    zen:     { icon: '🌿', time: 0,  guarantee: true, endless: true }
  };
  let modeId = 'classic', M = MODES.classic, grid, pieces, score = 0, best = 0, combo = 0, over = false, left = 0;
  let drag = null, hover = null, fx = [], parts = [], paused = true, tmr = 0, lastEnd = 'over';
  let W = 0, CS = 0, TS = 0, dpr = 1;
  const cv = $('board'), cx = cv.getContext('2d'), dc = $('drag'), dx = dc.getContext('2d');
  const rand = n => Math.floor(Math.random() * n);

  /* ---- khối ---- */
  function mk() {
    let s; do { s = SH[rand(SH.length)]; } while (M.hardPieces && (s.match(/1/g) || []).length < 4 && Math.random() < .8);
    const rows = s.split('/'), cells = [];
    rows.forEach((r, i) => [...r].forEach((ch, j) => { if (ch === '1') cells.push([i, j]); }));
    return { cells, h: rows.length, w: rows[0].length, col: rand(COLS.length) };
  }
  const fits = (p, r, c) => p.cells.every(([a, b]) => { const y = r + a, x = c + b; return y >= 0 && x >= 0 && y < N && x < N && !grid[y][x]; });
  function canAny(p) { for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (fits(p, r, c)) return true; return false; }
  function refill() {
    let a; for (let t = 0; t < 40; t++) { a = [mk(), mk(), mk()]; if (!M.guarantee || a.some(canAny)) break; }
    pieces = a;
  }

  /* ---- bắt đầu / kết thúc ---- */
  function start(id) {
    applyLook(); modeId = id; M = MODES[id]; best = +Store.get('pb-best-' + id) || 0;
    grid = Array.from({ length: N }, () => Array(N).fill(0));
    score = 0; combo = 0; over = false; fx = []; parts = []; left = M.time; drag = null; hover = null;
    dc.style.display = 'none'; $('over').classList.remove('show');
    clearInterval(tmr);
    if (M.time) tmr = setInterval(() => {
      if (paused || over) return;
      left--; hud(); if (left <= 0) end('timeup');
    }, 1000);
    refill(); hud(); refreshText(); layout();
  }
  function end(key) {
    over = true; lastEnd = key; Sound.sfx('over');
    window.dispatchEvent(new CustomEvent('pb:gameover', { detail: { mode: modeId, score } }));
    $('fs').textContent = score; refreshText(); $('over').classList.add('show');
  }
  function refreshText() {
    $('modeName').textContent = MODES[modeId].icon + ' ' + I18N.T(modeId);
    $('lS').textContent = I18N.T('score'); $('lB').textContent = I18N.T('best'); $('tip').textContent = I18N.T('tip');
    $('lO').textContent = I18N.T(lastEnd); $('again').textContent = I18N.T('again'); $('toMenu').textContent = '☰ ' + I18N.T('back');
  }
  function hud() {
    $('score').textContent = score; $('best').textContent = best;
    const t = $('tBox'); t.classList.toggle('on', !!M.time); t.classList.toggle('low', M.time && left <= 10);
    $('timer').textContent = Math.max(left, 0);
  }

  /* ---- vẽ ---- */
  function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); }
  function gem(c, x, y, s, col, a = 1) {
    c.globalAlpha = a; const p = s * .06;
    rr(c, x + p, y + p, s - 2 * p, s - 2 * p, s * .22);
    if (STYLE === 'flat') { c.fillStyle = col; c.fill(); c.globalAlpha = 1; return; }
    if (STYLE === 'glass') {
      c.globalAlpha = a * .5; c.fillStyle = col; c.fill(); c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = Math.max(2, s * .07); c.stroke();
      rr(c, x + s * .2, y + s * .17, s * .35, s * .1, s * .05); c.fillStyle = 'rgba(255,255,255,.6)'; c.fill(); c.globalAlpha = 1; return;
    }
    c.fillStyle = col; c.fill();
    const g = c.createLinearGradient(x, y, x + s * .3, y + s);
    g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(.45, 'rgba(255,255,255,.03)'); g.addColorStop(1, 'rgba(0,0,0,.32)');
    c.fillStyle = g; c.fill();
    rr(c, x + s * .2, y + s * .17, s * .35, s * .12, s * .06); c.fillStyle = 'rgba(255,255,255,.55)'; c.fill();
    c.globalAlpha = 1;
  }
  function layout() {
    dpr = Math.min(window.devicePixelRatio || 1, 3);
    const top = $('wrap').getBoundingClientRect().top;
    W = Math.max(240, Math.floor(Math.min(innerWidth - 24, innerHeight - top - 190, 520)));
    CS = W / N; cv.style.width = cv.style.height = W + 'px'; cv.width = cv.height = Math.round(W * dpr);
    TS = Math.min(W / 3 / 5.4, 34);
    document.querySelectorAll('.slot canvas').forEach(c => { const s = TS * 5.2; c.style.width = c.style.height = s + 'px'; c.width = c.height = Math.round(s * dpr); });
    tray();
  }
  function tray() {
    if (!pieces) return;
    document.querySelectorAll('.slot canvas').forEach((c, i) => {
      const x = c.getContext('2d'), s = TS * 5.2; x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, s, s);
      const p = pieces[i]; if (!p) return;
      const ox = (s - p.w * TS) / 2, oy = (s - p.h * TS) / 2, a = (drag && drag.i === i) ? .25 : canAny(p) ? 1 : .35;
      p.cells.forEach(([r, q]) => gem(x, ox + q * TS, oy + r * TS, TS, COLS[p.col], a));
    });
  }
  function fullLines(g) {
    const R = [], C = [];
    for (let i = 0; i < N; i++) { if (g[i].every(v => v)) R.push(i); if (g.every(row => row[i])) C.push(i); }
    return { R, C };
  }
  function draw() {
    requestAnimationFrame(draw);
    if (!W || !grid) return;
    cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, W);
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      cx.fillStyle = (Math.floor(r / 4) + Math.floor(c / 4)) % 2 ? 'rgba(255,255,255,.05)' : 'rgba(255,255,255,.09)';
      rr(cx, c * CS + 1.5, r * CS + 1.5, CS - 3, CS - 3, CS * .2); cx.fill();
      if (grid[r][c]) gem(cx, c * CS, r * CS, CS, COLS[grid[r][c] - 1]);
    }
    if (drag && hover) {
      const p = drag.p, g = grid.map(r => r.slice());
      p.cells.forEach(([a, b]) => g[hover.r + a][hover.c + b] = 1);
      const { R, C } = Settings.get('hint') ? fullLines(g) : { R: [], C: [] }; cx.fillStyle = 'rgba(255,255,255,.3)';
      R.forEach(r => { for (let c = 0; c < N; c++) { rr(cx, c * CS + 2, r * CS + 2, CS - 4, CS - 4, CS * .2); cx.fill(); } });
      C.forEach(c => { for (let r = 0; r < N; r++) { rr(cx, c * CS + 2, r * CS + 2, CS - 4, CS - 4, CS * .2); cx.fill(); } });
      p.cells.forEach(([a, b]) => gem(cx, (hover.c + b) * CS, (hover.r + a) * CS, CS, COLS[p.col], .6));
    }
    fx = fx.filter(f => (f.t += .05) < 1);
    fx.forEach(f => { const s = CS * (1 + f.t * .25), o = (CS - s) / 2; gem(cx, f.c * CS + o, f.r * CS + o, s, '#fff', 1 - f.t); });
    parts = parts.filter(p => p.l > 0);
    parts.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += .18; p.l -= .022; cx.globalAlpha = Math.max(p.l, 0); cx.fillStyle = p.col; cx.fillRect(p.x, p.y, p.s, p.s); cx.globalAlpha = 1; });
  }

  /* ---- luật ---- */
  function toast(t) { const e = $('toast'); e.textContent = t; e.classList.remove('go'); void e.offsetWidth; e.classList.add('go'); }
  function buzz(p) { if (Settings.get('vibe') && navigator.vibrate) { try { navigator.vibrate(p); } catch (e) {} } }
  function place(i, r, c) {
    const p = pieces[i];
    p.cells.forEach(([a, b]) => grid[r + a][c + b] = p.col + 1);
    score += p.cells.length; Sound.sfx('place'); buzz(12);
    const { R, C } = fullLines(grid), kill = new Set();
    R.forEach(y => { for (let x = 0; x < N; x++) kill.add(y * N + x); });
    C.forEach(x => { for (let y = 0; y < N; y++) kill.add(y * N + x); });
    const n = R.length + C.length, vfx = Settings.get('fx');
    kill.forEach(k => {
      const y = Math.floor(k / N), x = k % N;
      if (vfx) {
        fx.push({ r: y, c: x, t: 0 });
        for (let j = 0; j < 4; j++) parts.push({ x: (x + .5) * CS, y: (y + .5) * CS, vx: (Math.random() - .5) * 6, vy: -Math.random() * 5 - 1, l: 1, s: CS * .14, col: COLS[grid[y][x] - 1] });
      }
      grid[y][x] = 0;
    });
    if (n) {
      combo++; const gain = n * n * 10 + (combo - 1) * 10; score += gain;
      toast((combo > 1 ? 'Combo x' + combo + '  ' : '') + '+' + gain); Sound.sfx('clear', n); buzz([15, 25, 35]);
      if (M.time && M.bonus) left += M.bonus * n;
    } else combo = 0;
    pieces[i] = null; if (pieces.every(q => !q)) refill();
    if (score > best) { best = score; Store.set('pb-best-' + modeId, best); window.dispatchEvent(new Event('pb:save')); }
    hud(); tray();
    if (!pieces.some(q => q && canAny(q))) setTimeout(() => {
      if (over) return;
      if (M.endless) { grid = Array.from({ length: N }, () => Array(N).fill(0)); refill(); tray(); toast('🌿'); }
      else end('over');
    }, n ? 700 : 350);
  }

  /* ---- kéo thả ---- */
  document.querySelectorAll('.slot').forEach((s, i) => s.addEventListener('pointerdown', e => {
    if (paused || over || !pieces || !pieces[i]) return;
    e.preventDefault(); const p = pieces[i]; drag = { i, p };
    dc.style.width = p.w * CS + 'px'; dc.style.height = p.h * CS + 'px';
    dc.width = Math.round(p.w * CS * dpr); dc.height = Math.round(p.h * CS * dpr);
    dx.setTransform(dpr, 0, 0, dpr, 0, 0); dx.clearRect(0, 0, p.w * CS, p.h * CS);
    p.cells.forEach(([a, b]) => gem(dx, b * CS, a * CS, CS, COLS[p.col]));
    dc.style.display = 'block'; move(e); tray(); Sound.sfx('pick');
  }));
  function move(e) {
    const p = drag.p, left = e.clientX - p.w * CS / 2, top = e.clientY - p.h * CS / 2 - Settings.get('lift');
    dc.style.left = left + 'px'; dc.style.top = top + 'px';
    const b = cv.getBoundingClientRect(), c = Math.round((left - b.left) / CS), r = Math.round((top - b.top) / CS);
    hover = fits(p, r, c) ? { r, c } : null;
  }
  addEventListener('pointermove', e => { if (drag) move(e); });
  function drop() {
    if (!drag) return; const { i } = drag; dc.style.display = 'none';
    const h = hover; drag = null; hover = null;
    if (h) place(i, h.r, h.c); else tray();
  }
  addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
  addEventListener('resize', () => { if (!paused) layout(); });
  requestAnimationFrame(draw);

  return {
    MODES, PALETTES, start, layout, refreshText, applyLook,
    get modeId() { return modeId; },
    bestOf: id => +Store.get('pb-best-' + id) || 0,
    setPaused(v) { paused = v; if (v) { drag = null; hover = null; dc.style.display = 'none'; } }
  };
})();
