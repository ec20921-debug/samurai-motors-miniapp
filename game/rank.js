'use strict';
// 今週の順位。名前は入力させず、端末の番号から動物と数字を自動でつける（悪い言葉や本名が載らないように）
const Rank = {
  name(h) { const a = T('animals').split(','); return a[h % a.length] + ' ' + (10 + Math.floor(h / 97) % 90); },
  async get() { return Net.call('sq_rank', { p_city: CITY, p_dev: Net.dev() }); },
  async mine(sc) { const r = await this.get(); if (!r || !r.me || document.getElementById('res').hidden) return; const b = document.getElementById('wk'); b.textContent = T('rank_me', { n: r.me.toLocaleString('en-US'), m: r.all.toLocaleString('en-US') }); b.hidden = false; },
  async open() {
    const $ = i => document.getElementById(i), o = $('rkl'); this.back = document.activeElement; $('rank').hidden = false; $('rkt').textContent = T('rank_t') + ' · ' + T('c_' + CITY); o.textContent = ''; $('rkn').textContent = T('rank_wait'); $('rkx').focus();
    const n = this.seq = (this.seq || 0) + 1, r = await this.get(); if (n !== this.seq) return; $('rkn').textContent = T(!r ? 'rank_ng' : r.top.length ? 'rank_note' : 'rank_none'); if (!r) return;
    r.top.forEach((x, i) => { const li = document.createElement('li'); if (x.me) li.className = 'me'; for (const v of [i + 1, this.name(x.h), x.s.toLocaleString('en-US')]) { const s = document.createElement('span'); s.textContent = v; li.append(s); } o.append(li); });
    if (r.me > r.top.length) $('rkn').textContent = T('rank_me', { n: r.me.toLocaleString('en-US'), m: r.all.toLocaleString('en-US') });
  },
  close() { document.getElementById('rank').hidden = true; if (this.back) this.back.focus(); },
};
