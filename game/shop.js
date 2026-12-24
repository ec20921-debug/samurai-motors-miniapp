'use strict';
// 自分の店：店長になる始まり・売上をためて店を育てる・店を自慢する（点数の勝負には影響しない）
const GOODS = [['neon', 40], ['shelf', 80], ['hex', 150], ['sofa', 250], ['armor', 400]]; // 値段はゲームの中だけのドル
const Shop = {
  ready: false, on: false, step: 0, sh: 0, shT: 0, look: null, lt: 0,
  cash() { return +Save.get('cash') || 0; }, own(k) { return Save.get('own_' + k) === '1'; }, n() { return GOODS.filter(g => this.own(g[0])).length; }, lv() { return this.n() + 1; },
  rate() { return 1 + this.n() * .1; }, can() { return GOODS.some(g => !this.own(g[0]) && g[1] <= this.cash()); },
  earn(s) { const n = Math.round(s * this.rate()); Save.set('cash', this.cash() + n); return n; },
  build(q, scene, hq, logo) {
    this.hq = hq; const o = this.o = new THREE.Group(), a = Math.atan2(hq.n.x, hq.n.z); o.position.copy(hq.car).addScaledVector(hq.n, -4.7).setY(.12); o.rotation.y = a; this.g = {};
    const led = (c, k) => new THREE.MeshBasicMaterial({ vertexColors: true, color: new THREE.Color(c, c, c * k) }), M = { matte: mat({ vertexColors: true, roughness: .62 }), gloss: mat({ vertexColors: true, roughness: .2, envMapIntensity: .8 }), metal: mat({ vertexColors: true, roughness: .32, metalness: .75, envMapIntensity: 1.2 }), led: led(2.6, .92), led2: led(3.8, 1), shut: mat({ vertexColors: true, roughness: .4, metalness: .5 }) };
    for (const k in q) { const [p, m] = k.includes('!') ? k.split('!') : ['', k], me = new THREE.Mesh(q[k], M[m]); me.position.set(...q[k].userData.at); me.castShadow = m !== 'led' && m !== 'led2'; me.receiveShadow = true; if (k === 'shut') this.shut = me; (p ? this.g[p] || (this.g[p] = new THREE.Group()) : o).add(me); }
    for (const k in this.g) { this.g[k].visible = this.own(k); o.add(this.g[k]); }
    const pl = (w, h, x, y, z, t, lit) => { const m = lit ? new THREE.MeshBasicMaterial({ map: t, color: new THREE.Color(1.7, 1.7, 1.7) }) : mat({ map: t, roughness: .5 }), k = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); if (lit) GLOWS.push([m, .55]); k.position.set(x, y, z); o.add(k); };
    pl(9.3, 1.36, 0, 4.32, 5.645, canvasTex(2048, 300, (x, w, h) => { x.fillStyle = '#0d0c0d'; x.fillRect(0, 0, w, h); x.drawImage(logo, 330, 20, 280, 260); x.fillStyle = '#e6bb70'; x.font = '700 122px Cinzel,serif'; x.fillText('SAMURAI MOTORS', 640, 170, 1090); x.fillStyle = '#f2ece2'; x.font = '700 56px "Zen Kaku Gothic New",Arial'; x.fillText('MOBILE CAR CARE', 644, 246); x.fillStyle = '#b3262c'; x.fillRect(1180, 224, 540, 8); for (const X of [60, 1790]) { x.fillRect(X, 60, 200, 8); x.fillRect(X, 232, 200, 8); } }), 1);
    pl(1.6, 1.0, 1.0, 1.95, .166, canvasTex(640, 400, (x, w, h) => { x.fillStyle = '#141013'; x.fillRect(0, 0, w, h); x.drawImage(logo, 200, 24, 240, 223); x.textAlign = 'center'; x.fillStyle = '#e6bb70'; x.font = '700 44px Cinzel,serif'; x.fillText('MOBILE CAR CARE', w / 2, 304); x.fillStyle = '#fff'; x.font = '700 28px Arial'; x.fillText('WE COME TO YOU', w / 2, 352); }));
    scene.add(o); if (hq.sign) hq.sign.visible = false; this.ready = true; this.set(1);
  },
  reset() { clearTimeout(this.gt); for (const [k] of GOODS) this.g[k].visible = this.own(k); }, // 見た目を、持っている物どおりに戻す
  set(v) { this.sh = this.shT = v; }, at(x, y, z) { return this.o.localToWorld(V(x, y, z)); }, // sh: 0=閉 1=開
  pose(P) { const p = this.at(0, 0, 3.1); P.x = p.x; P.z = p.z; P.h = this.o.rotation.y; P.sp = P.f = P.w = P.roll = P.steer = 0; },
  step3(dt, cam, spark) { // カメラとシャッター
    this.sh += clamp(this.shT - this.sh, -dt * .55, dt * .55); const e = this.sh * this.sh * (3 - 2 * this.sh); this.shut.scale.y = Math.max(.03, 1 - e); if (!this.on) return;
    const t = G.time.value, nar = cam.aspect < .8; let c, l, f = 46; if (this.look && (this.lt -= dt) > 0) { const q = { neon: [-2.7, 2.4, .2], shelf: [2.8, 1.3, .4], hex: [0, 3.1, 2.4], sofa: [4, .7, 3.3], armor: [-4.05, 1.3, 3.7] }[this.look]; c = [q[0] * .55 + Math.sin(t * .5) * .3, 1.75, q[2] + (this.look === 'hex' ? 7.4 : 5.2)]; l = q; f = 44; }
    else { c = [Math.sin(t * .28) * 1.7, 1.75, 13.2]; l = [0, 2.35, 2.5]; f = 42; } if (nar) { const near = this.look && this.lt > 0; if (near) c[2] += .6; else { c = [c[0] * .6, 1.9, 16.4]; f = this.pic ? 60 : 54; } l = [l[0], this.pic ? 2.5 : l[1] - (near ? 1.5 : this.menu ? 2.6 : 1.5), l[2]]; } else if (this.pic) { c = [0, 1.9, 16.4]; l = [0, 2.5, 2.5]; f = 50; } else { const s = this.look && this.lt > 0 ? 1.1 : 2.6; c = [c[0] + s * .45, c[1], c[2] + 1]; l = [l[0] + s, l[1], l[2]]; } /* 横長の画面は、枠を右・店を左に */
    const C1 = this.at(...c), L1 = this.at(...l), k = this.cut ? 1 : 1 - Math.exp(-dt * 3.2); this.cut = 0; (this.cp = this.cp || V()).lerp(C1, k); (this.cl = this.cl || V()).lerp(L1, k); cam.position.copy(this.cp); cam.lookAt(this.cl); this.fov = f;
  },
  // ── 店の画面
  open(menu = true) { this.on = true; this.menu = menu; this.cut = 1; this.look = null; },
  close() { if (!this.ready) return; this.on = false; this.reset(); this.set(1); },
  draw() {
    $('spl').textContent = 'Lv.' + this.lv(); $('spc').textContent = this.cash().toLocaleString('en-US') + '$'; const b = $('spg'); b.textContent = '';
    for (const [k, p] of GOODS) { const o = document.createElement('button'), n = document.createElement('strong'), s = document.createElement('span'), has = this.own(k), c = this.cash(); n.textContent = T('s_' + k); s.textContent = has ? T('s_have') : c >= p ? p + '$' : T('s_need', { n: p - c }); o.append(n, s); o.className = has ? 'has' : c >= p ? 'can' : ''; o.onclick = () => has ? this.show(k) : c >= p ? this.buy(k, p) : (this.show(k, 1)); b.append(o); }
  },
  show(k, ghost) { this.reset(); this.look = k; this.lt = 3.2; if (ghost) { this.g[k].visible = true; this.gt = setTimeout(() => this.g[k].visible = this.own(k), 2600); } }, // 買う前でも、少しの間だけ見られる
  buy(k, p) { if (this.own(k) || this.cash() < p) return; Save.set('cash', this.cash() - p); Save.set('own_' + k, 1); this.reset(); this.look = k; this.lt = 3.6; this.fx && this.fx(k); this.draw(); },
  // ── 店長になる始まり
  want() { return this.ready && Save.get('boss') !== '1' && QS.get('intro') !== '0' && QS.get('u') !== '1'; },
  intro(done) { this.done = done; this.step = 0; this.open(false); this.set(0); show2('boss', true); this.say(); },
  say() { const s = this.step + 1; $('bst').textContent = T('b' + s + 't'); $('bsp').textContent = T('b' + s); $('bsb').textContent = T('b' + s + 'b'); const x = $('bsx'); x.className = ''; void x.offsetWidth; x.className = 'in'; $('bsb').focus({ preventScroll: true }); },
  tap() { if (this.step === 0) { this.shT = 1; Snd.start(); this.roll && this.roll(); } if (this.step === 1) Snd.ding([1319, 1568, 1319, 1568, 1319, 1568]); if (++this.step > 2) return this.end(); this.say(); },
  end() { Save.set('boss', 1); show2('boss', false); this.close(); const d = this.done; this.done = null; if (d) d(); },
};
const show2 = (id, v) => { $(id).hidden = !v; };
