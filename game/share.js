'use strict';
// 点数の画像と、友達への挑戦リンク
const GAME_URL = 'https://ec20921-debug.github.io/samurai-motors-miniapp/game/', PAGE_URL = 'https://www.facebook.com/samuraimotors.kh', BOOK_URL = 'https://t.me/SAMURAI_MOTORS_BOOKING_BOT';
const Share = {
  shot: null, last: null, blob: null,
  grab(cv) { const o = this.shot || (this.shot = document.createElement('canvas')); o.width = 1080; o.height = 1350; const k = Math.max(1080 / cv.width, 1350 / cv.height), w = cv.width * k, h = cv.height * k; o.getContext('2d').drawImage(cv, (1080 - w) / 2, (1350 - h) / 2, w, h); },
  link(n) { const q = new URLSearchParams(); q.set('city', CITY); q.set('s', n); q.set('lang', LANG); return GAME_URL + '?' + q; },
  async card(n, rank) { // 1080×1350（Facebook の縦の投稿に合う大きさ）
    const c = document.createElement('canvas'); c.width = 1080; c.height = 1350; const x = c.getContext('2d'), F = '"Zen Kaku Gothic New","Kantumruy Pro","Khmer OS",sans-serif'; try { await Promise.race([Promise.all([document.fonts.load('700 60px "Kantumruy Pro"', 'ភ្នំពេញ'), document.fonts.load('900 60px "Zen Kaku Gothic New"', T('pts', { n: 1 }) + rank)]), new Promise(r => setTimeout(r, 1500))]); } catch (e) { }
    x.fillStyle = '#140e14'; x.fillRect(0, 0, 1080, 1350); if (this.shot) x.drawImage(this.shot, 0, -120);
    let g = x.createLinearGradient(0, 500, 0, 960); g.addColorStop(0, 'rgba(14,8,14,0)'); g.addColorStop(1, 'rgba(14,8,14,.97)'); x.fillStyle = g; x.fillRect(0, 500, 1080, 850); g = x.createLinearGradient(0, 0, 0, 260); g.addColorStop(0, 'rgba(14,8,14,.8)'); g.addColorStop(1, 'rgba(14,8,14,0)'); x.fillStyle = g; x.fillRect(0, 0, 1080, 260);
    const img = s => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = s; }), [lg, qr] = await Promise.all([img(LOGO_SRC), img('qr.png')]); if (lg) x.drawImage(lg, 40, 30, 190, 176);
    x.textAlign = 'left'; x.fillStyle = '#f7f1ea'; x.font = '700 74px Cinzel,serif'; x.fillText('Shine Quest', 256, 145);
    x.textAlign = 'center'; x.fillStyle = '#f7f1ea'; x.font = `900 58px ${F}`; x.fillText(T('c_' + CITY) + '  ·  ' + rank, 540, 820);
    x.fillStyle = '#e3b768'; x.font = '900 236px "Zen Kaku Gothic New",Arial'; x.fillText(n.toLocaleString('en-US'), 540, 1040);
    x.fillStyle = '#b3262c'; x.fillRect(0, 1110, 1080, 240); x.textAlign = 'left'; x.fillStyle = '#fff'; let z = 62; const m = T('dare'); do { x.font = `900 ${z}px ${F}`; z -= 2; } while (x.measureText(m).width > 750 && z > 26); x.fillText(m, 50, 1222); x.font = '700 38px "Zen Kaku Gothic New",Arial'; x.fillText('SAMURAI MOTORS', 50, 1296);
    if (qr) { x.fillStyle = '#fff'; x.fillRect(840, 1130, 200, 200); x.imageSmoothingEnabled = false; x.drawImage(qr, 848, 1138, 184, 184); }
    if (Net.code) { x.textAlign = 'right'; x.fillStyle = 'rgba(255,255,255,.75)'; x.font = '700 30px Arial'; x.fillText(Net.code, 1040, 1090); }
    return new Promise(ok => c.toBlob(ok, 'image/jpeg', .9));
  },
  busy: 0,
  async open(n, rank) {
    if (!$('share').hidden) return; const id = ++this.busy; this.last = n; this.blob = null; $('shimg').hidden = true; $('shmsg').textContent = ''; $('share').hidden = false; $('res').inert = true; $('shsend').disabled = true; $('shfb').focus(); Net.event('share_open');
    try { const bl = await this.card(n, rank); if (id !== this.busy || $('share').hidden) return; if (!bl) throw 0; this.blob = bl; if (this.u) URL.revokeObjectURL(this.u); $('shimg').src = this.u = URL.createObjectURL(bl); $('shimg').hidden = false; $('shsend').disabled = false; } catch (e) { if (id === this.busy) $('shmsg').textContent = this.link(n); } // 画像を作れない時はリンクを見せる
  },
  close() { this.busy++; $('share').hidden = true; $('res').inert = false; $('sh').focus(); },
  text() { return T('sh_text', { n: this.last.toLocaleString('en-US'), city: T('c_' + CITY) }); },
  fb() { Net.event('share_fb'); window.open('https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(this.link(this.last)), '_blank', 'noopener'); },
  async send() { // 画像を送る。使えない端末では保存にする
    const f = new File([this.blob], 'shine-quest.jpg', { type: 'image/jpeg' }), d = { files: [f], text: this.text() + '\n' + this.link(this.last) }; Net.event('share_img');
    if (navigator.canShare && navigator.canShare(d)) { try { await navigator.share(d); return; } catch (e) { if (e.name === 'AbortError') return; } } const a = document.createElement('a'); a.href = this.u; a.download = 'shine-quest.jpg'; a.click(); $('shmsg').textContent = T('sh_hold');
  },
  async copy() { Net.event('share_link'); const s = this.text() + '\n' + this.link(this.last); try { await navigator.clipboard.writeText(s); } catch (e) { const t = document.createElement('textarea'); t.value = s; document.body.append(t); t.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (x) { } t.remove(); if (!ok) { $('shmsg').textContent = this.link(this.last); return; } } $('shmsg').textContent = T('sh_copied'); },
};
