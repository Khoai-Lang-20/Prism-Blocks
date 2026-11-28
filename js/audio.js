/* Âm thanh: hiệu ứng + nhạc nền đều được TỔNG HỢP bằng Web Audio (không cần file mp3, không dính bản quyền).
   Muốn thêm bản nhạc mới: thêm 1 mục vào TRACKS (xem mẫu bên dưới) rồi thêm tên vào TRACK_LIST. */
const Sound = (() => {
  let ctx, mG, sG, timer = 0, next = 0, step = 0, id = 'off', started = false;
  const PENT = [0, 2, 4, 7, 9];
  const pent = d => PENT[d % 5] + 12 * Math.floor(d / 5);
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  const TRACKS = {  // bpm, kiểu sóng, nốt gốc (MIDI), giai điệu (bậc ngũ cung), dịch gốc theo từng ô nhịp, độ to
    chill:  { bpm: 76,  w: 'sine',     root: 57, arp: [0,2,4,2,5,4,2,1], ch: [0,5,7,3],   v: .30 },
    dream:  { bpm: 62,  w: 'triangle', root: 52, arp: [0,4,2,6,4,7,5,2], ch: [0,-2,-4,-5], v: .30 },
    arcade: { bpm: 128, w: 'square',   root: 60, arp: [0,2,4,7,4,2,5,3], ch: [0,5,7,5],   v: .10 }
  };
  const TRACK_LIST = ['off', 'chill', 'dream', 'arcade'];

  function applyVolumes() { if (ctx) { mG.gain.value = Settings.get('music') / 100 * .4; sG.gain.value = Settings.get('sfx') / 100; } }
  function osc(dest, f, t, d, type, v) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g); g.connect(dest); o.start(t); o.stop(t + d + .05);
  }
  function playStep(tr, s, t, dur) {
    const off = tr.ch[Math.floor(s / 8) % 4];
    osc(mG, hz(tr.root + off + pent(tr.arp[s % 8])), t, dur * 1.8, tr.w, tr.v);
    if (s % 8 === 0) {
      [0, 4, 7].forEach(x => osc(mG, hz(tr.root + off - 12 + x), t, dur * 8, 'sine', tr.v * .55));
      osc(mG, hz(tr.root + off - 24), t, dur * 4, 'sine', tr.v * .9);
    }
  }
  function tick() {
    if (id === 'off' || !ctx) return;
    const tr = TRACKS[id], dur = 60 / tr.bpm / 2;
    while (next < ctx.currentTime + .4) { playStep(tr, step, next, dur); next += dur; step++; }
    timer = setTimeout(tick, 120);
  }
  function setTrack(t) {
    clearTimeout(timer); id = t; Settings.set('track', t);
    if (!ctx || t === 'off') return;
    step = 0; next = ctx.currentTime + .1; tick();
  }
  function unlock() {   // gọi ở lần chạm đầu tiên (trình duyệt yêu cầu mới được phát tiếng)
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      ctx = new AC(); mG = ctx.createGain(); sG = ctx.createGain();
      mG.connect(ctx.destination); sG.connect(ctx.destination); applyVolumes();
    }
    if (ctx.state === 'suspended') ctx.resume();
    if (!started) { started = true; setTrack(Settings.get('track')); }
  }
  function sfx(name, n = 1) {
    if (!ctx || Settings.get('sfx') === 0) return;
    const t = ctx.currentTime, b = (f, d, type = 'triangle', v = .3, dl = 0) => osc(sG, f, t + dl, d, type, v);
    if (name === 'place') b(260, .09);
    else if (name === 'pick') b(520, .05, 'triangle', .2);
    else if (name === 'click') b(700, .04, 'sine', .2);
    else if (name === 'clear') for (let j = 0; j < n + 2; j++) b(400 + j * 90, .14, 'triangle', .35, j * .06);
    else if (name === 'over') [220, 165, 110].forEach((f, j) => b(f, .3, 'sawtooth', .18, j * .16));
  }
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return; document.hidden ? ctx.suspend() : ctx.resume();
  });
  return { unlock, sfx, setTrack, applyVolumes, TRACK_LIST };
})();
