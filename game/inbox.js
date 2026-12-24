'use strict';
// お知らせ箱と、本物の洗車のクーポン。中身は全部サーバーから来る（出すかどうか・金額・枚数はここでは決めない）
const Inbox = {
  r: null, seq: 0, got: 0,
  async load() { const n = ++this.seq, r = await Net.call('sq_inbox', { p_dev: Net.dev() }, 8000); if (r && n > this.got) { this.got = n; this.r = r; this.badge(); if (!$('inb').hidden && !$('ibl').querySelector('.yn')) this.draw(); } return r; }, // 後から始めた読み込みの返事を、前の返事で上書きしない
  live() { const m = this.r && this.r.mine; return m && !m.used && !m.old ? m : null; },
  fresh() { const s = +Save.get('note') || 0; return this.r ? this.r.notes.filter(n => n.id > s).length : 0; },
  badge() { // 始める画面と結果の画面のボタン
    const b = $('ib'), r = this.r, o = r && r.offer; b.hidden = !r || !(r.notes.length || r.mine || o); const n = this.fresh(); b.textContent = '✉ ' + T('ib') + (n ? ' ' + n : ''); b.className = n ? 'new' : '';
    const w = $('cpw'), m = this.live(); w.hidden = !(m || o && o.ok && o.left > 0 && o.today > 0); if (!w.hidden) w.textContent = m ? T('cp_t', { n: m.usd }) + '  ' + m.code : T('cp_win', { n: o.usd });
  },
  el(p, tag, text, cls) { const e = document.createElement(tag); if (text !== undefined) e.textContent = text; if (cls) e.className = cls; p.append(e); return e; },
  draw() {
    const box = $('ibl'), r = this.r; box.textContent = ''; if (!r) { this.el(box, 'p', T('ib_ng')); return; } const m = r.mine, o = r.offer, E = this.el;
    if (m && (o === null || this.live() || m.just)) {
      const c = E(box, 'div', undefined, 'cp' + (this.live() ? '' : ' off')); E(c, 'b', T('cp_t', { n: m.usd })); const k = E(c, 'strong', m.code); k.translate = false;
      if (m.used) E(c, 'p', T('cp_used')); else { E(c, 'p', T('cp_until', { d: m.until })); if (!m.old) { E(c, 'p', T('cp_how')); E(c, 'p', T('cp_keep')); E(c, 'small', T('cp_rule', { n: m.min })); const a = E(c, 'a', T('book'), 'main'); a.href = BOOK_URL + '?text=' + encodeURIComponent('Shine Quest ' + m.code + ' (' + m.usd + '$)'); a.target = '_blank'; a.rel = 'noopener'; a.onclick = () => Net.event('book'); this.staff(c, m); } }
    } if (o && !this.live()) {
      const c = E(box, 'div', undefined, 'cp'); E(c, 'b', T('cp_t', { n: o.usd })); if (o.left < 1 || o.today < 1) E(c, 'p', T(o.left < 1 ? 'cp_out' : 'cp_outd')); else { E(c, 'p', T('cp_need', { n: o.need.toLocaleString('en-US'), m: o.left })); E(c, 'small', T('cp_rule', { n: o.min })); if (o.ok) { const b = E(c, 'button', T('cp_get'), 'main'); b.onclick = async () => { b.disabled = true; await Net.call('sq_coupon', { p_dev: Net.dev() }, 8000); if (!await this.load() || this.r.offer) this.fail($('ibl').querySelector('.cp button') || b); }; } }
    }
    for (const n of r.notes) { const c = E(box, 'article'), L = q => String(q[LANG] || q.en || ''); E(c, 'h3', L(n.t)); E(c, 'p', L(n.b)); }
    if (!box.children.length) E(box, 'p', T('ib_none'));
  },
  fail(b) { b.disabled = false; let p = b.nextElementSibling; if (!p || p.className !== 'ng') { p = document.createElement('p'); p.className = 'ng'; b.after(p); } p.textContent = T('ib_ng'); },
  staff(c, m) { // 押し間違いを防ぐため、必ず2回に分ける
    const u = this.el(c, 'button', T('cp_use'), 'st'); u.onclick = () => { u.remove(); const w = this.el(c, 'p', T('cp_sure'), 'ng'), d = this.el(c, 'div', undefined, 'yn'), y = this.el(d, 'button', T('cp_yes')), n = this.el(d, 'button', T('cp_no')); n.onclick = () => this.draw(); n.focus(); y.onclick = async () => { y.disabled = n.disabled = true; const r = await Net.call('sq_coupon_use', { p_dev: Net.dev(), p_code: m.code }, 8000); if (!r || !await this.load()) { n.disabled = false; y.disabled = false; w.textContent = T('ib_ng'); return; } this.draw(); }; };
  },
  async open() {
    this.back = document.activeElement; $('inb').hidden = false; $('res').inert = $('title').inert = true; $('ibx').focus(); if (this.r) this.draw(); else $('ibl').textContent = T('rank_wait'); const r = await this.load(); if ($('inb').hidden) return; if (!r) { if (!this.r) this.draw(); return; } if (r.notes.length) { Save.set('note', r.notes[0].id); this.badge(); }
  },
  close() { $('inb').hidden = true; $('res').inert = $('title').inert = false; if (this.back) this.back.focus(); },
};
