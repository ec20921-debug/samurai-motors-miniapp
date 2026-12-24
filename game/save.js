'use strict';
// 引き継ぎ番号：店の記録を預け、別のスマホやブラウザで番号を入れると続きから遊べる。預けるのはゲームの中の数字だけ
const Move = {
  re: /^(cash|day|streak|last|boss|how|rode|total|quiz|own_[a-z]{2,12}|part_[a-z0-9]{1,16}|best_[a-z]{2}|open_[a-z]{2})$/, busy: false,
  keys() { const a = new Set(Object.keys(Save.mem)); try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith('sq2_')) a.add(k.slice(4)); } } catch (e) { } return [...a].filter(k => this.re.test(k)); },
  data() { const o = {}; for (const k of this.keys()) { const v = Save.get(k); if (v) o[k] = String(v).slice(0, 60); } return o; },
  push() { return this.p = (this.p || Promise.resolve()).then(() => this.send(), () => this.send()); }, // 順番に1つずつ送る（古い保存が後から届かないように）
  async send() { // take＝引き継いだばかりで、番号をこの端末のものにする知らせがまだ届いていない
    const t = Save.get('take') === '1', d = this.data(), c = Save.get('code') || null, r = await Net.call('sq_save', { p_dev: Net.dev(), p_data: d, p_code: c, p_take: t, p_ver: +Save.get('ver') || null }, 8000); if (!r) return null;
    Save.set('take', ''); Save.set('code', r.code || ''); Save.set('ver', r.ver || ''); if (!r.code) return null; if (c && c !== r.code) { Save.set('dirty', '1'); this.push(); return r.code; } // 番号が変わった時は、中身が書かれていないことがあるので新しい番号でもう一度送る
    if (JSON.stringify(d) === JSON.stringify(this.data())) Save.set('dirty', ''); return r.code;
  },
  sync() { if (!Save.get('code')) return; Save.set('dirty', '1'); clearTimeout(this.tm); this.tm = setTimeout(() => this.flush(), 1200); }, // 番号を出した人だけ、売上や買い物のたびに預け直す
  flush() { if (this.busy) return; clearTimeout(this.tm); if (Save.get('code') && Save.get('dirty') === '1') this.push(); }, // 送れなかった分は印が残り、次に開いた時に送る
  say(k) { document.getElementById('trs').textContent = k ? T(k) : ''; },
  async open() {
    const $ = i => document.getElementById(i), n = this.seq = (this.seq || 0) + 1; this.back = document.activeElement; $('mov').hidden = false; $('tri').value = ''; this.say(); $('trc').textContent = '…'; $('trx').focus({ preventScroll: true });
    const has = !!Save.get('boss'); $('trm').hidden = !has; $('trw').hidden = !has; if (!has) return; // まだ店が無い人には、入力だけを見せる
    clearTimeout(this.tm); const c = await this.push(); if (n !== this.seq) return; $('trc').textContent = c ? c.slice(0, 5) + '-' + c.slice(5) : '–'; if (!c) this.say('tr_n');
  },
  close() { if (this.busy) return; this.seq++; document.getElementById('mov').hidden = true; if (this.back) this.back.focus({ preventScroll: true }); },
  async load() {
    const $ = i => document.getElementById(i), v = $('tri').value.toUpperCase().replace(/[^A-Z0-9]/g, ''); if (this.busy) return; if (v.length !== 10) return this.say('tr_x');
    this.busy = true; $('trg').disabled = $('trx').disabled = true; clearTimeout(this.tm); await this.p; const r = await Net.call('sq_load', { p_code: v }, 8000), d = r && r.data; const end = k => { this.busy = false; $('trg').disabled = $('trx').disabled = false; this.say(k); };
    if (!r) return end('tr_n'); if (!d) return end('tr_x');
    clearTimeout(this.tm); for (const k of this.keys()) { delete Save.mem[k]; try { localStorage.removeItem('sq2_' + k); } catch (e) { } }
    for (const k in d) if (this.re.test(k)) Save.set(k, d[k]); Save.set('code', r.code); Save.set('ver', r.ver); Save.set('take', '1'); Save.set('dirty', '1'); Save.set('seen', Date.now()); await this.push();
    if (!Save.ok) { end('tr_ok'); return this.done(); } // 保存できない端末は、読み直すと消えるので画面だけ直す
    this.say('tr_ok'); setTimeout(() => location.replace(location.pathname + '?lang=' + LANG + '&src=' + Net.src()), 1300);
  },
};
addEventListener('visibilitychange', () => { if (document.hidden) Move.flush(); }); setTimeout(() => Move.flush(), 3000);
