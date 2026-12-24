'use strict';
// 自慢の短い縦動画：ドリフト → 汚れた車 → ピカピカ → 点数 を、遊びながら1本につなぐ。端末の中だけで作り、どこにも送らない
const Clip = {
  LEN: { drift: 2.4, dirty: .9, shine: 2.4 }, END: 2400, id: 0, blob: null, k: '', armed: false,
  type: (() => { try { return !HTMLCanvasElement.prototype.captureStream || !window.MediaRecorder ? '' : ['video/mp4;codecs=avc1.42E01F,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp8,opus', 'video/webm'].find(t => MediaRecorder.isTypeSupported(t)) || ''; } catch (e) { return ''; } })(),
  begin(small) { // 1周の始まり。重い端末では小さく撮る
    this.drop(); if (!this.type || this.off) return; if ((navigator.deviceMemory || 8) <= 3 || (navigator.hardwareConcurrency || 8) <= 4) small = true; const c = this.c || (this.c = document.createElement('canvas')); c.width = small ? 540 : 720; c.height = small ? 960 : 1280; this.x = c.getContext('2d', { alpha: false }); if (!this.x) return; this.fa = this.fn = this.ld = 0; this.seen = {}; this.armed = true; if (!this.lg) { this.lg = new Image(); this.lg.src = LOGO_SRC; }
    if (!this.hot) this.warm();
  },
  warm() { // 録画の部品は最初の立ち上がりに数秒かかり、その間の絵が止まる。先に一度、空で動かしておく
    this.hot = true; try { const s = this.c.captureStream(30), r = new MediaRecorder(s, { mimeType: this.type }), x = this.x, end = () => { clearInterval(t); clearTimeout(z); try { if (r.state !== 'inactive') r.stop(); } catch (e) { } s.getTracks().forEach(t => t.stop()); }; let i = 0; const t = setInterval(() => { if (!this.rec) { x.fillStyle = ++i % 2 ? '#140e14' : '#150f15'; x.fillRect(0, 0, 9, 9); } }, 50), z = setTimeout(end, 6000); r.ondataavailable = e => { if (e.data.size) end(); }; r.onerror = end; r.start(400); } catch (e) { }
  },
  drop() { this.id++; this.armed = false; this.k = ''; this.blob = null; const r = this.rec; this.rec = null; this.end(r); if (this.u) { URL.revokeObjectURL(this.u); this.u = ''; } },
  end(r) { try { if (r.state !== 'inactive') r.stop(); } catch (e) { } if (this.tap) { try { Snd.out.disconnect(this.tap); } catch (e) { } this.tap = null; } if (this.vs) { this.vs.getTracks().forEach(t => t.stop()); this.vs = null; } },
  roll() { // 最初の見せ場で録画を始め、次からは続きに足す
    try {
      if (this.rec) { if (this.rec.state === 'paused') this.rec.resume(); return; }
      const s = this.vs = this.c.captureStream(30); if (Snd.c && Snd.out) { this.tap = Snd.c.createMediaStreamDestination(); Snd.out.connect(this.tap); this.tap.stream.getAudioTracks().forEach(t => s.addTrack(t)); }
      const r = this.rec = new MediaRecorder(s, { mimeType: this.type, videoBitsPerSecond: this.c.width > 600 ? 6e6 : 3.5e6 }), id = this.id, q = []; r.ondataavailable = e => e.data.size && q.push(e.data); r.onerror = () => { if (id === this.id) this.drop(); };
      r.onstop = () => { if (id !== this.id || !q.length) return; this.blob = new Blob(q, { type: this.type.split(';')[0] }); this.u = URL.createObjectURL(this.blob); Share.clip(); }; r.start();
    } catch (e) { this.drop(); }
  },
  cut() { this.k = ''; const r = this.rec; try { if (r && r.state === 'recording') r.pause(); } catch (e) { this.drop(); } },
  tick(cv, st, W) { if (this.armed) try { this.step(cv, st, W); } catch (e) { this.drop(); } }, // 描いた直後に毎フレーム呼ぶ。動画で何が起きても、ゲームは止めない
  get busy() { return !!this.rec && this.rec.state === 'recording'; },
  step(cv, st, W) {
    const now = performance.now(), wash = st.mode === 'wash', k = st.mode === 'drive' && st.drift > 30 ? 'drift' : wash && !W.done && W.t > .45 && W.t < 1.5 ? 'dirty' : wash && W.done ? 'shine' : '';
    if (k && k !== this.k && !this.seen[k + st.job]) { this.seen[k + st.job] = 1; this.k = k; this.t = now + this.LEN[k] * 1000; this.pt = 0; this.draw(cv, st, W); this.roll(); return; }
    if (!this.k) return; if (now > this.t || this.k === 'drift' && !st.drift || this.k !== 'drift' && !wash) return this.cut();
    if (this.pt && now - this.pt < 250) { this.fa += now - this.pt; if (++this.fn === 40) { const m = this.fa / 40; this.fa = this.fn = 0; if (m > 50) { this.off = true; return this.drop(); } } } this.pt = now; // 録ると重すぎる端末では、動画をあきらめて遊びを守る
    if (now - this.ld < 28) return; this.ld = now; this.draw(cv, st, W);
  },
  bg(s) { const c = this.c, k = Math.max(c.width / s.width, c.height / s.height), w = s.width * k, h = s.height * k; this.x.drawImage(s, (c.width - w) / 2, (c.height - h) / 2, w, h); },
  text(s, y, z, f, col = '#fff') { const x = this.x, u = this.c.width / 720; x.textAlign = 'center'; x.lineJoin = 'round'; do { x.font = f.replace('$', z * u); z -= 3; } while (x.measureText(s).width > this.c.width * .86 && z > 20); x.lineWidth = 9 * u; x.strokeStyle = 'rgba(20,14,20,.85)'; x.strokeText(s, this.c.width / 2, y * u); x.fillStyle = col; x.fillText(s, this.c.width / 2, y * u); },
  head() { const x = this.x, u = this.c.width / 720; if (this.lg.complete && this.lg.naturalWidth) x.drawImage(this.lg, 280 * u, 96 * u, 160 * u, 148 * u); this.text('Shine Quest', 292, 44, '700 $px Cinzel,serif', '#f7f1ea'); },
  draw(cv, st, W) {
    const N = '900 $px "Zen Kaku Gothic New",Arial'; this.bg(cv); this.head();
    if (this.k === 'drift') { this.text(String(Math.round(st.drift)), 960, 150, N, '#ffd27a'); this.text('DRIFT' + (st.combo > 1 ? '  ×' + st.combo : ''), 1030, 56, N); }
    else if (this.k === 'shine' && W.t > .25) this.text(W.g, 1010, 230, N, W.g === 'S' ? '#ffd27a' : '#fff');
  },
  finish(n, city) { try { this.last(n, city); } catch (e) { this.drop(); } },
  last(n, city) { // 点数の絵を足して、1本にして閉じる
    this.cut(); if (!this.armed) return; this.armed = false; if (!this.rec) return; const id = this.id; let e = 0, pv = performance.now(); const F = '900 $px "Zen Kaku Gothic New","Kantumruy Pro","Khmer OS",sans-serif', u = this.c.width / 720;
    const step = () => { if (id !== this.id) return; const nw = performance.now(); e += Math.min(50, nw - pv); pv = nw; const k = Math.min(1, e / 900), x = this.x; if (Share.shot) this.bg(Share.shot); x.fillStyle = 'rgba(20,14,20,.55)'; x.fillRect(0, 0, this.c.width, this.c.height); this.head(); this.text(city, 560, 56, F); this.text(Math.round(n * (1 - Math.pow(1 - k, 3))).toLocaleString('en-US'), 740, 190, F, '#ffd27a'); x.fillStyle = '#b3262c'; x.fillRect(0, 850 * u, this.c.width, 150 * u); this.text(T('dare'), 942, 56, F); this.text('SAMURAI MOTORS', 1080, 40, F); if (e < this.END) requestAnimationFrame(step); else { const r = this.rec; this.rec = null; if (r) this.end(r); } };
    step(); this.roll();
  },
};
document.addEventListener('visibilitychange', () => { // 別のアプリへ移っている間は録らない。点数の絵の途中なら、戻った時に続ける
  const r = Clip.rec; if (!r) return; if (document.hidden) Clip.cut(); else if (!Clip.armed && r.state === 'paused') try { r.resume(); } catch (e) { Clip.drop(); }
});
