/* Giao diện + các tùy chỉnh nâng cao trong Cài đặt: hình nền (theme), màu khối, kiểu khối,
   độ nâng khi kéo, gợi ý hàng, rung, nền chuyển động. Thêm theme mới: thêm 1 dòng vào THEMES + tên trong S. */
const Appearance = (() => {
  const $ = id => document.getElementById(id);
  //            nền tối, nền sáng, màu nhấn, quầng sáng 1, quầng sáng 2
  const THEMES = {
    night:    ['#0d1626', '#1c2447', '#ffb703', 'rgba(255,183,3,.10)',  'rgba(72,149,239,.14)'],
    midnight: ['#000000', '#0b0b14', '#ffb703', 'rgba(155,93,229,.10)', 'rgba(0,187,249,.08)'],
    aurora:   ['#04161a', '#0f4c4a', '#5eead4', 'rgba(94,234,212,.14)', 'rgba(155,93,229,.16)'],
    ocean:    ['#051a30', '#0c4a7c', '#7dd3fc', 'rgba(125,211,252,.14)', 'rgba(6,214,160,.10)'],
    forest:   ['#0a1e15', '#1f4d33', '#b8f27c', 'rgba(184,242,124,.12)', 'rgba(255,183,3,.08)'],
    sunset:   ['#2a0e22', '#7a2447', '#ffd166', 'rgba(255,209,102,.14)', 'rgba(239,71,111,.16)'],
    sakura:   ['#26112b', '#5f2c63', '#ff9ecb', 'rgba(255,158,203,.16)', 'rgba(155,93,229,.14)']
  };
  const BLOCKS = ['gem', 'flat', 'glass'];
  const S = {
    vi: { look: 'Giao diện', theme: 'Hình nền', palette: 'Màu khối', blocks: 'Kiểu khối', play: 'Chơi', lift: 'Độ nâng khối khi kéo',
          hint: 'Gợi ý hàng sắp xóa', vibe: 'Rung khi đặt khối', motion: 'Nền chuyển động', reset: 'Đặt lại cài đặt',
          themes: { night: 'Đêm', midnight: 'Đen tuyền', aurora: 'Cực quang', ocean: 'Đại dương', forest: 'Rừng', sunset: 'Hoàng hôn', sakura: 'Anh đào' },
          pal: { prism: 'Lăng kính', candy: 'Kẹo', neon: 'Neon', earth: 'Đất' }, blk: { gem: 'Ngọc', flat: 'Phẳng', glass: 'Kính' } },
    en: { look: 'Appearance', theme: 'Background', palette: 'Block colors', blocks: 'Block style', play: 'Gameplay', lift: 'Drag lift distance',
          hint: 'Show lines about to clear', vibe: 'Vibrate on place', motion: 'Animated background', reset: 'Reset settings',
          themes: { night: 'Night', midnight: 'Pure black', aurora: 'Aurora', ocean: 'Ocean', forest: 'Forest', sunset: 'Sunset', sakura: 'Sakura' },
          pal: { prism: 'Prism', candy: 'Candy', neon: 'Neon', earth: 'Earth' }, blk: { gem: 'Gem', flat: 'Flat', glass: 'Glass' } }
  };
  const L = () => S[I18N.lang] || S.en;

  function apply() {   // đổi màu nền toàn trang theo theme đang chọn
    const t = THEMES[Settings.get('theme')] || THEMES.night, r = document.documentElement;
    ['--bg1', '--bg2', '--accent', '--orb1', '--orb2'].forEach((v, i) => r.style.setProperty(v, t[i]));
    r.dataset.motion = Settings.get('motion') ? 'on' : 'off';
    let m = document.querySelector('meta[name=theme-color]');
    if (!m) { m = document.createElement('meta'); m.name = 'theme-color'; document.head.appendChild(m); }
    m.content = t[0];
  }
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; };
  const dot = bg => { const d = el('span', 'sw'); d.style.background = bg; return d; };
  function panel(parent, title) { const p = el('div', 'panel'); p.appendChild(el('h3', '', title)); parent.appendChild(p); return p; }
  function chips(p, list, key, nameOf, swatch, after) {
    const box = el('div', 'chips');
    list.forEach(id => {
      const b = el('button', 'chip' + (Settings.get(key) === id ? ' on' : ''));
      if (swatch) b.appendChild(swatch(id)); b.appendChild(document.createTextNode(nameOf(id)));
      b.onclick = () => { Sound.unlock(); Sound.sfx('click'); Settings.set(key, id); after(); render(); };
      box.appendChild(b);
    });
    p.appendChild(el('div', '')).appendChild(box);
  }
  function toggle(p, key, label, after) {
    const row = el('label', 'rng'), cb = el('input'); cb.type = 'checkbox'; cb.checked = !!Settings.get(key);
    cb.onchange = () => { Settings.set(key, cb.checked); after && after(); };
    row.append(cb, document.createTextNode(' ' + label)); p.appendChild(row);
  }
  function render() {
    const box = $('xset'); if (!box) return; box.textContent = ''; const t = L();
    const a = panel(box, '🎨 ' + t.look);
    a.appendChild(el('small', 'sub', t.theme));
    chips(a, Object.keys(THEMES), 'theme', id => t.themes[id], id => dot('linear-gradient(135deg,' + THEMES[id][1] + ',' + THEMES[id][2] + ')'), apply);
    a.appendChild(el('small', 'sub', t.palette));
    chips(a, Object.keys(Game.PALETTES), 'palette', id => t.pal[id], id => { const w = el('span'); [0, 2, 3].forEach(i => w.appendChild(dot(Game.PALETTES[id][i]))); return w; }, Game.applyLook);
    a.appendChild(el('small', 'sub', t.blocks));
    chips(a, BLOCKS, 'blocks', id => t.blk[id], null, Game.applyLook);
    toggle(a, 'motion', t.motion, apply);

    const g = panel(box, '🕹️ ' + t.play);
    g.appendChild(el('small', 'sub', t.lift));
    const row = el('label', 'rng'), sl = el('input'), out = el('output', '', Settings.get('lift') + 'px');
    sl.type = 'range'; sl.min = 0; sl.max = 140; sl.step = 5; sl.value = Settings.get('lift');
    sl.oninput = () => { Settings.set('lift', +sl.value); out.textContent = sl.value + 'px'; };
    row.append(sl, out); g.appendChild(row);
    toggle(g, 'hint', t.hint);
    if (navigator.vibrate) toggle(g, 'vibe', t.vibe);   // iPhone/Safari không hỗ trợ rung nên ẩn đi

    const r = el('button', 'ghost', '↺ ' + t.reset);
    r.onclick = () => { Settings.reset(); apply(); Game.applyLook(); Sound.applyVolumes(); Sound.setTrack(Settings.get('track')); UI.renderSettings(); render(); };
    box.appendChild(r);
  }
  function init() { apply(); render(); }
  return { init, apply, render };
})();
