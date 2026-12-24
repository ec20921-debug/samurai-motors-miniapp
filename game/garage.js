'use strict';
// ガレージ：遊んで点数をためるとパーツが手に入り、サムライバイクの見た目を変えられる（速さは変わらない）
const PARTS = {
  paint: [0xe9ebee, 0x15161a, 0xb0202a, 0xc99a3c], wheel: [[0x1b2fd0, 0xd01f2a], [0xd9a63a, 0xfff0c0], [0xf2f2f2, 0xd01f2a], [0x18b8a8, 0xffffff]],
  glow: [null, 0xff2a2a, 0xffb52e, 0x2e9bff], smoke: [null, 0xff5a4a, 0xffc23d, 0xff7ac0],
};
const PART_ORDER = [1, 2, 3].flatMap(i => ['smoke', 'wheel', 'paint', 'glow'].map(k => [k, i])), partAt = n => n ? n * 8000 : 1000; // n 番目のパーツに要る合計点
const Garage = {
  total() { return +Save.get('total') || 0; }, has(k, i) { return !i || this.total() >= partAt(PART_ORDER.findIndex(p => p[0] === k && p[1] === i)); }, sel(k) { const i = +Save.get('part_' + k) || 0; return PARTS[k][i] !== undefined && this.has(k, i) ? i : 0; },
  add(n) { const a = this.total(), b = a + n; Save.set('total', b); return PART_ORDER.filter((_, i) => partAt(i) > a && partAt(i) <= b); }, // 新しく手に入ったパーツ
  next() { const i = PART_ORDER.findIndex((_, i) => partAt(i) > this.total()); return i < 0 ? 0 : partAt(i) - this.total(); },
  init(bike) {
    this.bike = bike; this.tint = [];
    const u = bike.userData, reg = (m, from) => { const a = m.geometry.attributes.color, ud = m.geometry.userData, q = ud.pal, idx = from.map(h => { const c = C(h), l = []; for (let i = 0; i < a.count; i++) { const p = q && q[ud.id[i]]; if (Math.abs((p ? p[0] : a.getX(i)) - c.r) + Math.abs((p ? p[1] : a.getY(i)) - c.g) + Math.abs((p ? p[2] : a.getZ(i)) - c.b) < 1e-3) l.push(i); } return l; }); return { a, idx, ao: ud.ao }; };
    this.body = []; bike.traverse(o => { if (o.isMesh && o.geometry.attributes.color && !u.rear.includes(o)) { const r = reg(o, [PARTS.paint[0]]); if (r.idx[0].length) this.body.push(r); } }); this.rims = u.rear.map(m => reg(m, PARTS.wheel[0]));
    const t = canvasTex(128, 128, (x, w) => { const g = x.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); g.addColorStop(0, '#fff'); g.addColorStop(.45, '#888'); g.addColorStop(1, '#000'); x.fillStyle = g; x.fillRect(0, 0, w, w); }, false);
    this.gm = new THREE.MeshBasicMaterial({ map: t, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }); this.gl = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 5.4).rotateX(-Math.PI / 2), this.gm); this.gl.position.y = .05; this.gl.renderOrder = 3; bike.add(this.gl); this.apply();
  },
  apply() {
    const put = (r, cols) => { r.idx.forEach((l, k) => { const c = C(cols[k]); for (const i of l) { const o = r.ao ? r.ao[i] : 1; r.a.setXYZ(i, c.r * o, c.g * o, c.b * o); } }); r.a.needsUpdate = true; }; for (const r of this.body) put(r, [PARTS.paint[this.sel('paint')]]); for (const r of this.rims) put(r, PARTS.wheel[this.sel('wheel')]);
    const g = PARTS.glow[this.sel('glow')]; this.gl.visible = !!g; if (g) this.gm.color.copy(C(g)).multiplyScalar(2.6); const s = PARTS.smoke[this.sel('smoke')]; this.smoke = s ? C(s) : null;
  },
  draw() { // 選ぶ画面
    const b = $('gbox'); b.textContent = ''; for (const k of ['paint', 'wheel', 'glow', 'smoke']) { const r = document.createElement('div'), h = document.createElement('span'); h.textContent = T('g_' + k); r.append(h); PARTS[k].forEach((v, i) => { const o = document.createElement('button'), ok = this.has(k, i), c = Array.isArray(v) ? v[0] : v ?? (k === 'smoke' ? 0xd8d8d8 : null); o.style.setProperty('--c', c === null ? 'transparent' : '#' + c.toString(16).padStart(6, '0')); o.className = c === null ? 'none' : ''; o.disabled = !ok; o.setAttribute('aria-pressed', this.sel(k) === i); o.setAttribute('aria-label', T('g_' + k) + ' ' + (i + 1)); o.onclick = () => { Save.set('part_' + k, i); this.apply(); this.draw(); Snd.ding([784, 1175]); }; r.append(o); }); b.append(r); }
    const n = this.next(); $('gnext').textContent = n ? T('g_next', { n: n.toLocaleString('en-US') }) : T('g_all');
  },
};
