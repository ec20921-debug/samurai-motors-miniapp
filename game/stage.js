'use strict';
// 走る場所。プノンペンから始まり、クリアすると次の国が開く
const STAGES = {
  pp: { sky: 0, kinds: ['shop', 'shop', 'col', 'col', 'deco'], fl: [2, 6.4], tree: 'palm', wires: 1, tuk: 1, neon: .3, pal: [0xe9dcbc, 0xe3c09e, 0xd99c90, 0xa4cbb9, 0xa3bfd0, 0xece6da, 0xc98068, 0xdcc07a, 0xe2bcc2, 0x8dbdb6, 0xf0ece2, 0xe6e0d2], signs: ['CAFE', 'HOTEL', 'PHARMACY', 'NOODLE', 'MART', 'BARBER', 'PHONE', 'TAILOR', 'BAKERY', 'GYM', 'TEA', 'RICE', 'FLOWERS', 'LAUNDRY', 'BOOKS', 'KITCHEN'] },
  tk: { sky: 3, kinds: ['deco', 'deco', 'shop', 'tile'], fl: [3, 9], tree: 'sakura', wires: 1, neon: .75, pal: [0xd6d6d2, 0xc2c4c6, 0xe4e0d6, 0xb8aca0, 0x9aa4ac, 0xd9cfc0, 0xb0a8a4, 0xe8e8e6], signs: ['ラーメン', 'カフェ', '薬', '本', '寿司', '花', '居酒屋', 'ホテル', '喫茶', '理容', 'お茶', 'お米', '電気', '写真', '銭湯', '弁当'] },
  pr: { sky: 1, kinds: ['col'], fl: [4, 6.2], tree: 'round', roof: 1, neon: 0, pal: [0xe8dcc4, 0xe2d6bf, 0xeae2d0, 0xdccfb6, 0xe6dccb, 0xd8ccb8], signs: ['CAFÉ', 'HÔTEL', 'PHARMACIE', 'BISTRO', 'MARCHÉ', 'COIFFEUR', 'FROMAGERIE', 'TAILLEUR', 'BOULANGERIE', 'CHOCOLAT', 'THÉ', 'VINS', 'FLEURS', 'PRESSING', 'LIBRAIRIE', 'CUISINE'] },
  ny: { sky: 0, kinds: ['brick', 'brick', 'brick', 'shop'], fl: [4, 11], tree: 'round', escape: 1, taxi: 1, neon: .25, hi: 1, pal: [0xa4543e, 0x8f4a38, 0xb5694c, 0xc09070, 0x7c4636, 0xa87e62, 0xcab8a0], signs: ['DELI', 'HOTEL', 'PHARMACY', 'PIZZA', 'MARKET', 'BARBER', 'BAGELS', 'TAILOR', 'BAKERY', 'GYM', 'COFFEE', 'DINER', 'FLOWERS', 'LAUNDRY', 'BOOKS', 'GRILL'] },
};
const ORDER = Object.keys(STAGES), CLEAR = 4500, NJ = 3; // クリアに要る点数・1回の予約の数
const QS = new URLSearchParams(location.search);
// 友達からの挑戦（リンクに点数が入っている）
const FSHOP = /^([0-9]|1[0-5])$/.test(QS.get('shop') || '') ? +QS.get('shop') : -1; // 友達の店の飾り（番号）。無ければ -1
const RIVAL = (() => { const n = parseInt(QS.get('s'), 10); return n > 0 && n <= 10000 ? n : 0; })();
const Save = { // 端末に残す記録（引き継ぎ番号を出した人の分だけ、save.js がサーバーにも預ける）
  mem: {}, ok: (() => { try { localStorage.setItem('sq2_t', '1'); return localStorage.getItem('sq2_t') === '1'; } catch (e) { return false; } })(), // 保存できない端末では、開いている間だけ覚える
  get(k) { if (k in this.mem) return this.mem[k]; try { return localStorage.getItem('sq2_' + k); } catch (e) { return null; } }, set(k, v) { v = String(v); try { localStorage.setItem('sq2_' + k, v); delete this.mem[k]; } catch (e) { this.mem[k] = v; } },
  best(c) { return +this.get('best_' + c) || 0; },
  open(c) { const i = ORDER.indexOf(c); return i === 0 || this.get('open_' + c) === '1' || this.best(ORDER[i - 1]) >= CLEAR; },
};
const CITY = (() => { const c = QS.get('city'); if (!ORDER.includes(c)) return 'pp'; return RIVAL || Save.open(c) || (!Save.ok && QS.get('u') === '1') ? c : 'pp'; })(), STG = STAGES[CITY];
const goCity = c => { const q = new URLSearchParams(); q.set('city', c); q.set('lang', LANG); q.set('src', Net.src()); if (!Save.ok) q.set('u', '1'); location.href = location.pathname + '?' + q; };
// 点数（10,000点満点）：星2,500・仕上げ2,500・早さ1,500・ドリフト2,500・無事故1,000
function scoreOf(stars, early, drift, hits, shine) { const av = a => a.reduce((x, y) => x + y, 0) / a.length, p = { star: Math.round(av(stars) * 500), shine: Math.round(av(shine) * 2500), time: Math.min(1500, Math.round(early * 20)), drift: Math.min(2500, Math.round(drift * 12)), safe: Math.max(0, 1000 - hits * 250) }; p.all = p.star + p.shine + p.time + p.drift + p.safe; return p; }

// 毎日の区切り（プノンペンの日付）と、続けて来た日数
const Daily = {
  key(d = 0, k) { return new Date((k ? Date.parse(k) : Date.now() + 7 * 36e5) - d * 864e5).toISOString().slice(0, 10); },
  rnd() { let s = 0; for (const c of this.key()) s = s * 31 + c.charCodeAt(0) >>> 0; return () => { s = s + 0x6D2B79F5 >>> 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; },
  streak() { const l = Save.get('last'); return l === this.key() || l === this.key(1) ? +Save.get('streak') || 0 : 0; },
  done(k) { const l = Save.get('last'); if (l === k) return; Save.set('streak', l === this.key(1, k) ? (+Save.get('streak') || 0) + 1 : 1); Save.set('last', k); }, // k は遊び始めた日。夜12時をまたいでも、始めた日の分になる
  badge() { const n = this.streak(); return n > 1 ? ' 🔥' + n : ''; },
};
