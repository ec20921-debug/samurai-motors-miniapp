'use strict';
// 進行：タイトル（自動走行のカメラ）→ 走る → 仕上げる → 次の予約 → 結果
const $ = id => document.getElementById(id);
const PRICE = { // 料金は定価メニューに合わせる
  wash: { n: 'SAMURAI WASH', sedan: 12, suv: 15, t: { body: 1, glass: 1, gmin: -9 } },
  glass: { n: 'SAMURAI GLASS 3', sedan: 15, suv: 20, t: { glass: 1, gmin: -.15 } },
  light: { n: 'HEADLIGHT STANDARD', sedan: 15, suv: 15, t: { lamp: 1, gmin: -9 } },
  set: { n: 'WASH ＋ GLASS 3', sedan: 27, suv: 35, t: { body: 1, glass: 1, gmin: -9 } },
};
const JOBS = [['wash', 'sedan', 0xe8eaee], ['glass', 'suv', 0x14161b], ['light', 'sedan', 0x6e1420], ['wash', 'suv', 0x1c2f52], ['set', 'suv', 0xf1efe9]];
const touch = matchMedia('(pointer:coarse)').matches, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

// ───────── 音（すべてその場で合成）
const Snd = {
  on: true, start() {
    if (this.c) return; const c = this.c = new (window.AudioContext || window.webkitAudioContext)(), m = this.m = c.createGain(); m.gain.value = .5; const cp = c.createDynamicsCompressor(); m.connect(cp).connect(c.destination);
    const nb = this.nb = c.createBuffer(1, c.sampleRate, c.sampleRate), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    this.e1 = c.createOscillator(); this.e2 = c.createOscillator(); this.e1.type = 'sawtooth'; this.e2.type = 'square'; this.eg = c.createGain(); this.eg.gain.value = 0; this.ef = c.createBiquadFilter(); this.ef.type = 'lowpass'; this.ef.frequency.value = 500; this.e1.connect(this.ef); this.e2.connect(this.ef); this.ef.connect(this.eg).connect(m); this.e1.start(); this.e2.start();
    const loop = (type, f, q) => { const s = c.createBufferSource(); s.buffer = nb; s.loop = true; const b = c.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; const g = c.createGain(); g.gain.value = 0; s.connect(b).connect(g).connect(m); s.start(); return { g, b }; };
    this.sk = loop('bandpass', 900, 3); this.wd = loop('lowpass', 500, .5); this.wp = loop('bandpass', 2600, 1.4);
    this.mg = c.createGain(); this.mg.gain.value = .3; this.mg.connect(m); this.next = c.currentTime + .1; this.st = 0; setInterval(() => this.seq(), 60);
  },
  note(f, t, l, type, v, cut, to) { const c = this.c, o = c.createOscillator(), g = c.createGain(), b = c.createBiquadFilter(); o.type = type; o.frequency.value = f; if (to) o.frequency.exponentialRampToValueAtTime(to, t + l); b.type = 'lowpass'; b.frequency.value = cut; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + l); o.connect(b).connect(g).connect(this.mg); o.start(t); o.stop(t + l + .02); },
  hit(t, l, v, f) { const c = this.c, s = c.createBufferSource(), g = c.createGain(), b = c.createBiquadFilter(); s.buffer = this.nb; b.type = 'highpass'; b.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + l); s.connect(b).connect(g).connect(this.mg); s.start(t, Math.random() * .5); s.stop(t + l); },
  seq() { // 104BPM の夜のドライブ曲
    const c = this.c, q = 60 / 104 / 4; if (this.next < c.currentTime - 1) this.next = c.currentTime + .05;
    while (this.next < c.currentTime + .2) {
      const s = this.st++, t = this.next, bar = (s >> 4) % 8, k = s % 16, r = [45, 45, 41, 41, 48, 48, 43, 43][bar], H = m => 440 * Math.pow(2, (m - 69) / 12), mi = bar < 2;
      this.note(H(r - 12 + (k % 4 === 2 ? 12 : 0)), t, .17, 'sawtooth', .3, 520 + 260 * Math.sin(s / 40));
      if (k % 4 === 0) this.note(150, t, .24, 'sine', .8, 900, 42); if (k % 8 === 4) { this.hit(t, .2, .34, 1300); this.note(190, t, .1, 'triangle', .2, 900, 110); } if (k % 2 === 0) this.hit(t, k % 4 === 2 ? .09 : .03, .11, 7500);
      if (k === 0 && bar % 2 === 0) for (const i of [0, mi ? 3 : 4, 7, mi ? 10 : 11]) for (const dt of [.997, 1.004]) this.note(H(r + 12 + i) * dt, t, q * 31, 'sawtooth', .05, 1100);
      const pen = [0, 3, 5, 7, 10, 12, 15]; if ((s >> 7) % 2 && [0, 3, 6, 10, 12].includes(k)) this.note(H(69 + pen[(s * 5 + bar * 3) % 7]), t, .42, 'triangle', .15, 3200);
      this.next += q;
    }
  },
  ding(l) { if (this.c) l.forEach((f, i) => this.note(f, this.c.currentTime + i * .085, .5, 'triangle', .6, 6000)); },
  thud() { if (this.c) { const t = this.c.currentTime; this.note(120, t, .25, 'sine', 1.4, 600, 40); this.hit(t, .16, .7, 300); } },
  honk() { if (this.c) { const t = this.c.currentTime; this.note(440, t, .32, 'square', .16, 1600); this.note(554, t, .32, 'square', .16, 1600); } },
  car(v, thr, skid, wipe) { if (!this.c) return; const t = this.c.currentTime, S = (p, x) => p.setTargetAtTime(x, t, .06), f = 46 + (v % 9) * 9 + v * 2.2; S(this.e1.frequency, f); S(this.e2.frequency, f * .502); S(this.ef.frequency, 260 + Math.max(0, thr) * 500 + v * 22); S(this.eg.gain, thr < 0 ? 0 : .07 + thr * .07); S(this.sk.g.gain, skid * .28); S(this.wd.g.gain, v * .006); S(this.wp.g.gain, wipe * .22); S(this.wp.b.frequency, 1900 + wipe * 1500); },
  mute() { this.on = !this.on; if (this.m) this.m.gain.value = this.on ? .5 : 0; },
};

// ───────── 準備
const loadImg = s => new Promise((ok, ng) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ng; i.src = s; });
const tick = () => new Promise(r => setTimeout(r, 30));
async function boot() {
  const bar = (p, t) => { $('ldb').style.width = p + '%'; $('ldt').textContent = t && T(t); return tick(); };
  await bar(8, 'ld1'); const logo = await loadImg(LOGO_SRC); $('logo').src = LOGO_SRC;
  try { await Promise.race([Promise.all([document.fonts.load('700 60px Cinzel'), document.fonts.load('800 60px "Zen Kaku Gothic New"')]), new Promise(r => setTimeout(r, 2500))]); } catch (e) { }
  const cv = $('cv'), r = new THREE.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: 'high-performance' }); r.outputEncoding = THREE.LinearEncoding; r.toneMapping = THREE.NoToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.shadowMap.autoUpdate = false;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(52, 1, .15, 900); scene.fog = new THREE.FogExp2(new THREE.Color(.27, .19, .33), .0036);
  const sky = makeSky(); { const es = new THREE.Scene(); es.add(sky); const pg = new THREE.PMREMGenerator(r); scene.environment = pg.fromScene(es, .02).texture; } scene.add(sky);
  scene.add(new THREE.HemisphereLight(new THREE.Color(.50, .44, .78), new THREE.Color(.22, .13, .14), .55));
  const sun = new THREE.DirectionalLight(new THREE.Color(1, .50, .30), 2.1); sun.castShadow = true; sun.shadow.mapSize.setScalar(touch ? 1024 : 2048); Object.assign(sun.shadow.camera, { left: -48, right: 48, top: 48, bottom: -48, near: 1, far: 260 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .05; scene.add(sun, sun.target);
  await bar(26, 'ld2'); initMats(); const ground = mat({ roughness: 1, envMapIntensity: .7 }, { kind: 'ground' }), city = buildCity(scene, logo, ground);
  await bar(62, 'ld3'); const bike = samuraiBike(logo); scene.add(bike);
  const post = new Post(r, scene); post.hidden.push(...city.hide);

  // 街の交通
  const kinds = [() => trafficCar('suv', pick([0xe9e9ea, 0x101114, 0x5c6066, 0x2b3a55])), () => trafficCar('sedan', pick([0xd9dbde, 0x141518, 0x70161c, 0x8c9096])), () => trafficCar('hatch', pick([0xc23a28, 0xe7e7e7, 0x2c6f9e, 0xd9b33c])), () => moto(pick([0xb5202a, 0x14161a, 0x1f4c9a, 0xdedede])), () => tuktuk(pick([0x1d6b4c, 0x1e4fa0, 0xc7a02c, 0xb23a2a]))];
  const D4 = [[1, 0], [0, 1], [-1, 0], [0, -1]], agents = [], OFF = 3.1, inG = (i, j) => i >= 0 && j >= 0 && i <= N && j <= N;
  const lane = (n, d) => { const f = V(D4[d][0], 0, D4[d][1]), rt = V(-f.z, 0, f.x), B = V(n[0] * S, 0, n[1] * S); return { f, rt, B }; };
  function plan(a) { // 直進→曲がり角の順に区間をつなぐ
    if (a.curve) { a.n = [a.n[0] + D4[a.d][0], a.n[1] + D4[a.d][1]]; a.curve = 0; const L = lane(a.n, a.d), P = lane([a.n[0] - D4[a.d][0], a.n[1] - D4[a.d][1]], a.d); a.p0 = P.B.addScaledVector(P.f, 10).addScaledVector(P.rt, a.off); a.p2 = L.B.addScaledVector(L.f, -10).addScaledVector(L.rt, a.off); a.p1 = a.p0.clone().lerp(a.p2, .5); }
    else { let o = a.route ? [a.route[a.ri++ % a.route.length]] : [0, 0, 1, 3].map(k => (a.d + k) % 4).filter(k => inG(a.n[0] + D4[k][0], a.n[1] + D4[k][1])); if (!o.length) o = [(a.d + 1) % 4]; const k = o[Math.floor(Math.random() * o.length)], A = lane(a.n, a.d), B = lane(a.n, k); a.p0 = A.B.addScaledVector(A.f, -10).addScaledVector(A.rt, a.off); a.p2 = B.B.addScaledVector(B.f, 10).addScaledVector(B.rt, a.off); a.p1 = k === a.d ? a.p0.clone().lerp(a.p2, .5) : a.p0.clone().addScaledVector(A.f, a.p2.clone().sub(a.p0).dot(A.f)); a.d = k; a.curve = 1; }
    a.len = a.p0.distanceTo(a.p1) + a.p1.distanceTo(a.p2); a.len *= a.curve && a.p0.clone().sub(a.p1).normalize().dot(a.p2.clone().sub(a.p1).normalize()) > -.5 ? .82 : 1;
  }
  const bez = (a, t) => a.p0.clone().multiplyScalar((1 - t) * (1 - t)).addScaledVector(a.p1, 2 * t * (1 - t)).addScaledVector(a.p2, t * t);
  const mk = (o, n, d, off, vmax, t = 0) => { const a = { o, n, d, off, vmax, v: 0, curve: 1, stun: 0, stuck: 0, h: 0 }; plan(a); a.s = t; a.pos = bez(a, t); a.h = Math.atan2(a.f?.x || D4[d][0], a.f?.z || D4[d][1]); return a; };
  for (let i = 0; i < (touch ? 16 : 26); i++) { let n, d; do { n = [Math.floor(rnd(N + 1)), Math.floor(rnd(N + 1))]; d = Math.floor(rnd(4)); } while (!inG(n[0] + D4[d][0], n[1] + D4[d][1])); const k = [0, 1, 2, 3, 3, 4, 4, 0][i % 8], o = kinds[k](); scene.add(o); agents.push(mk(o, n, d, k > 2 ? OFF + .9 : OFF, rnd(7, 11), rnd(.9))); }
  function drive(a, dt, others) {
    const f = V(Math.sin(a.h), 0, Math.cos(a.h)); let want = a.curve ? Math.min(a.vmax, 6.5) : a.vmax, blocked = false;
    for (const b of others) { if (b === a) continue; const dx = b.pos.x - a.pos.x, dz = b.pos.z - a.pos.z; if (Math.abs(dx) + Math.abs(dz) > 16) continue; const fo = dx * f.x + dz * f.z, la = Math.abs(dx * f.z - dz * f.x); if (fo > 0 && fo < 4.5 + a.v * .7 && la < 1.7) { blocked = true; want = Math.min(want, Math.max(0, (fo - 4.6) * 1.2)); } }
    a.stuck = blocked && a.v < .3 ? a.stuck + dt : Math.max(0, a.stuck - dt * 2); if (a.stuck > 5) want = 4; if (a.stun > 0) { a.stun -= dt; want = 0; }
    a.v += clamp(want - a.v, -14 * dt, 4 * dt); a.s += a.v * dt / a.len; while (a.s >= 1) { const rest = (a.s - 1) * a.len; plan(a); a.s = rest / a.len; }
    const p = bez(a, a.s), q = bez(a, Math.min(1, a.s + .02)).sub(bez(a, Math.max(0, a.s - .02))); a.pos = p; const h = Math.atan2(q.x, q.z); a.w = Math.atan2(Math.sin(h - a.h), Math.cos(h - a.h)); a.h += a.w * Math.min(1, dt * 12);
    a.o.position.set(p.x + (a.kx || 0), 0, p.z + (a.kz || 0)); a.o.rotation.y = a.h; a.kx = (a.kx || 0) * (1 - dt); a.kz = (a.kz || 0) * (1 - dt);
  }
  // タイトル中に自動で走るサムライバイク
  const heroA = mk(bike, [2, 1], 1, OFF, 15); heroA.route = [1, 1, 0, 0, 3, 3, 3, 2, 2, 1]; heroA.ri = 0;

  await bar(80, 'ld4');
  // 飛ばせる小物：三角コーン・段ボール・青い椅子
  const propG = [(() => { const g = new Geo(); g.add(new THREE.ConeGeometry(.2, .7, 14), M4(0, .38, 0), C(0xe2521c)); g.add(cyl(.135, .13, 14, .1), M4(0, .44, 0), C(0xf0f0f0)); g.add(rbox(.5, .05, .5), M4(0, .03, 0), C(0x1a1a1a)); return g; })(), (() => { const g = new Geo(); g.add(new THREE.BoxGeometry(.6, .45, .5), M4(0, .23, 0), C(0xa5794c)); g.add(new THREE.BoxGeometry(.1, .455, .505), M4(0, .23, 0), C(0xc9a77a)); return g; })(), (() => { const g = new Geo(), c = C(0x1f5cc0); g.add(rbox(.42, .05, .42), M4(0, .44, 0), c); g.add(rbox(.42, .42, .05), M4(0, .66, -.2, -.12), c); for (const a of [1, -1]) for (const b of [1, -1]) g.add(new THREE.BoxGeometry(.045, .44, .045), M4(a * .17, .22, b * .17), c); return g; })()].map(g => g.build());
  const props = []; const addProp = (k, x, z) => { const m = new THREE.Mesh(propG[k], MATS.vc); m.castShadow = true; m.position.set(x, .12, z); m.rotation.y = rnd(6); scene.add(m); props.push({ m, v: V(), w: V(), live: 0 }); };
  for (let i = 0; i < 110; i++) { const L = Math.floor(rnd(N + 1)) * S, a = rnd(12, EXT - 12), s = pick([1, -1]) * rnd(7.7, 9.6), z = rnd() < .5; if (Math.abs(((a + 32) % 64) - 32) < 12) continue; const k = pick([0, 1, 1, 2, 2]), x0 = z ? L + s : a, z0 = z ? a : L + s; for (let j = 0; j < pick([1, 2, 3]); j++) addProp(k, x0 + (z ? rnd(-.3, .3) : j * .8), z0 + (z ? j * .8 : rnd(-.3, .3))); }

  // 効果
  const smoke = new Parts(140, false), spark = new Parts(260, true); scene.add(smoke.o, spark.o); smoke.o.renderOrder = 5; spark.o.renderOrder = 6;
  const SK = 700, sg = new THREE.BufferGeometry(), sp = new Float32Array(SK * 18); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); const skid = new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ color: 0x030304, transparent: true, opacity: .5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); skid.frustumCulled = false; scene.add(skid); let ski = 0; const lastW = [null, null];
  const head = new THREE.SpotLight(new THREE.Color(1, .88, .68), 1.9, 46, .5, .8, .7); scene.add(head, head.target);
  const lampP = new THREE.PointLight(new THREE.Color(1, .82, .6), 0, 16, 1.4); scene.add(lampP); const beamT = canvasTex(64, 256, (x, w, h) => { const g = x.createLinearGradient(0, h, 0, 0); g.addColorStop(0, '#fff'); g.addColorStop(1, '#000'); x.fillStyle = g; x.fillRect(0, 0, w, h); }, false);
  const bm = (c, o) => new THREE.MeshBasicMaterial({ map: beamT, color: c, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
  const beacon = new THREE.Group(), bc = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 2.1, 22, 40, 1, true), bm(new THREE.Color(1.0, .52, .12), .5)); bc.position.y = 11; const ring = new THREE.Mesh(new THREE.RingGeometry(2.45, 2.8, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 2.9, .8), fog: false })); ring.position.y = .14; beacon.add(bc, ring); beacon.visible = false; scene.add(beacon); post.hidden.push(bc);
  const cloth = new THREE.Mesh((() => { const g = rbox(.34, .05, .26, .45); return g; })(), new THREE.MeshStandardMaterial({ color: C(0xe8c268), roughness: .95 })); cloth.visible = false; cloth.castShadow = true; scene.add(cloth);

  // ───────── 状態
  const st = { mode: 'title', job: 0, sales: 0, stars: [], hits: 0, time: 0, limit: 60, drift: 0, driftBest: 0, nitro: .4, spot: null, client: null, route: [] };
  const P = { x: 0, z: 0, h: 0, vx: 0, vz: 0, roll: 0, steer: 0, shake: 0, pos: V() }, inp = { l: 0, r: 0, u: 0, d: 0, hb: 0, b: 0 };
  const order = ['1,0', '4,1', '3,2', '1,1', '0,4', '2,4', '4,4', '0,2'].map(id => SPOTS.find(s => s.id === id)).filter(Boolean);
  const show = (id, v) => { $(id).hidden = !v; };
  let toastT = 0; const toast = (a, b = '') => { $('toast').innerHTML = ''; const s = document.createElement('strong'); s.textContent = a; const e = document.createElement('span'); e.textContent = b; $('toast').append(s, e); $('toast').className = 'on'; toastT = 2.6; };

  function startGame() {
    Snd.start(); Object.assign(st, { mode: 'drive', job: 0, sales: 0, stars: [], driftBest: 0, nitro: .4, totalHits: 0 }); const q = city.hq; P.x = q.stop.x; P.z = q.stop.z; const t = V(-q.n.z, 0, q.n.x); P.h = Math.atan2(-t.x, -t.z); // 右側通行に合わせる
    const f = V(Math.sin(P.h), 0, Math.cos(P.h)), rt = V(-f.z, 0, f.x), L = Math.round((Math.abs(q.n.z) ? P.z : P.x) / S) * S, side = Math.abs(q.n.z) ? (P.z - L) * rt.z : (P.x - L) * rt.x; if (side < 0) P.h += Math.PI;
    P.vx = P.vz = 0; for (const a of agents) if (Math.hypot(a.pos.x - P.x, a.pos.z - P.z) < 14) a.s = .02; for (const k of ['title', 'res', 'card']) show(k, false); show('hud', true); document.body.classList.add('play'); camP.set(P.x - Math.sin(P.h) * 9, 3.4, P.z - Math.cos(P.h) * 9); newJob(); cv.focus();
  }
  function newJob() {
    const [k, kind, col] = JOBS[st.job], sv = PRICE[k], sp = order[st.job % order.length]; if (st.client) { scene.remove(st.client.o); st.client.dispose(); }
    const c = st.client = new ClientCar(kind, col, sv.t); c.o.position.copy(sp.car).setY(.12); c.o.rotation.y = sp.yaw; scene.add(c.o); st.spot = sp; st.sv = sv; st.price = sv[kind]; st.hits = 0; st.mode = 'drive'; beacon.position.copy(sp.stop); beacon.visible = true;
    c.box = boxes.length; const lx = Math.abs(Math.sin(sp.yaw)) > .5; boxes[c.box = st.cbox ?? boxes.length] = { x0: sp.car.x - (lx ? 2.4 : 1), x1: sp.car.x + (lx ? 2.4 : 1), z0: sp.car.z - (lx ? 1 : 2.4), z1: sp.car.z + (lx ? 1 : 2.4) }; st.cbox = c.box;
    route(); st.time = 0; st.limit = Math.round(st.dist / 9.5 + 14);
    $('jn').textContent = T('job', { a: st.job + 1, b: JOBS.length }); $('js').textContent = sv.n; $('jd').textContent = `${T(kind)} · ${T('d_' + k)}`; $('jp').textContent = st.price + '$'; toast(T('new_t'), T('new_s', { car: T(kind), menu: sv.n })); Snd.ding([784, 1047, 1319]); $('job').classList.remove('in'); void $('job').offsetWidth; $('job').classList.add('in');
  }
  // 道なりの案内
  function ends(x, z) { const i = clamp(Math.round(x / S), 0, N), j = clamp(Math.round(z / S), 0, N), dx = Math.abs(x - i * S), dz = Math.abs(z - j * S); if (dx < dz) { const a = clamp(Math.floor(z / S), 0, N - 1); return { seg: 'z' + i + ',' + a, p: [i * S, z], n: [[i, a], [i, a + 1]] }; } const a = clamp(Math.floor(x / S), 0, N - 1); return { seg: 'x' + j + ',' + a, p: [x, j * S], n: [[a, j], [a + 1, j]] }; }
  function route() {
    const A = ends(P.x, P.z), B = ends(st.spot.stop.x, st.spot.stop.z), M = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]); if (A.seg === B.seg) { st.route = [A.p, B.p]; st.dist = M(A.p, B.p); return; }
    let best = 1e9; for (const a of A.n) for (const b of B.n) { const pa = [a[0] * S, a[1] * S], pb = [b[0] * S, b[1] * S], d = M(A.p, pa) + M(pa, pb) + M(pb, B.p); if (d < best) { best = d; const zf = B.seg[0] === 'z'; st.route = [A.p, pa, zf ? [pb[0], pa[1]] : [pa[0], pb[1]], pb, B.p]; } } st.dist = best;
  }

  // ───────── 仕上げ（洗車）
  const W = { yaw: 0, ty: 0, pit: .32, tp: .32, sub: '', t: 0, wipe: 0, down: false, last: null, dist: 5.4 }, ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
  function startWash() {
    st.mode = 'wash'; toastT = 0; $('toast').className = ''; W.t = 0; W.done = false; const c = st.client; W.ty = W.yaw = c.target.body ? .75 : c.target.lamp ? .35 : .6; W.tp = W.pit = c.target.lamp ? .16 : .34; P.vx = P.vz = 0; beacon.visible = false; show('hud', false); show('wash', true); show('pad', false); $('ws').textContent = st.sv.n; $('wd').textContent = T(c.target.lamp ? 'w_lamp' : c.target.body ? 'w_body' : 'w_glass'); W.r = c.target.lamp ? .15 : c.target.body ? .4 : .27; W.dist = c.target.lamp ? 4.3 : 5.5; Snd.ding([523, 784]);
  }
  const turn = d => { W.ty += d; };
  function wipeAt(cx, cy) {
    const b = cv.getBoundingClientRect(); ptr.set((cx - b.left) / b.width * 2 - 1, -((cy - b.top) / b.height) * 2 + 1); ray.setFromCamera(ptr, cam); const c = st.client, h = ray.intersectObjects(c.hit, false).find(h => !(h.object === c.paint && Math.min(Math.hypot(...(q => [q.z - c.s.q.wz, q.y - c.s.q.wr])(c.o.worldToLocal(h.point.clone()))), Math.hypot(...(q => [q.z + c.s.q.wz, q.y - c.s.q.wr])(c.o.worldToLocal(h.point.clone())))) < c.s.q.wr)); if (!h) { cloth.visible = false; return false; }
    const n = h.face.normal.clone(); const wn = n.clone().transformDirection(c.o.matrixWorld); if (wn.dot(ray.ray.direction) > 0) { n.negate(); wn.negate(); } const p = c.o.worldToLocal(h.point.clone()); cloth.visible = true; cloth.position.copy(h.point).addScaledVector(wn, .03); cloth.quaternion.setFromUnitVectors(V(0, 1, 0), wn);
    if (W.down && !W.done) { const got = c.wipe(p, n, W.r); W.wipe = 1; if (got) for (let i = 0; i < 2; i++) spark.emit(h.point.clone().addScaledVector(wn, .05).add(V((Math.random() - .5) * .4, (Math.random() - .5) * .3, (Math.random() - .5) * .4)), wn.clone().multiplyScalar(.4), new THREE.Color(1.6, 1.4, 1), .9, .16, .05, .6); }
    return true;
  }
  function finishWash() {
    W.done = true; W.t = 0; st.client.finish(); cloth.visible = false; Snd.ding([784, 988, 1175, 1568, 1976]); const c = st.client; for (const s of c.samples) if (Math.random() < .13) spark.emit(c.o.localToWorld(s.p.clone().addScaledVector(s.n, .06)), V(0, .2, 0), new THREE.Color(1.5, 1.25, .85), 1, .42, .1, .7 + Math.random() * 1.5); $('wash').classList.add('done'); $('wd').textContent = T('w_done');
  }
  function payout() {
    let s = 5; const late = st.time - st.limit; if (late > 0) s--; if (late > 25) s--; if (st.hits > 1) s--; if (st.hits > 4) s--; s = Math.max(1, s); st.stars.push(s); st.sales += st.price; st.totalHits += st.hits; show('wash', false); $('wash').classList.remove('done'); show('card', true); st.mode = 'card';
    $('ct').textContent = st.sv.n; $('cp').textContent = '+' + st.price + '$'; $('cs').textContent = '★'.repeat(s) + '☆'.repeat(5 - s); $('cs').setAttribute('aria-label', T('star', { n: s })); $('c1').textContent = T(late > 0 ? 'late' : 'early', { n: Math.ceil(Math.abs(late)) }); $('c2').textContent = T(st.hits ? 'hits' : 'nohit', { n: st.hits }); $('cb').textContent = T(st.job + 1 < JOBS.length ? 'next' : 'see'); $('cb').focus();
  }
  function next() { show('card', false); st.job++; if (st.job < JOBS.length) { show('hud', true); show('pad', touch); newJob(); } else results(); }
  function results() {
    st.mode = 'res'; toastT = 0; $('toast').className = ''; const av = st.stars.reduce((a, b) => a + b, 0) / st.stars.length, sc = Math.round(av * 200 + Math.min(200, st.driftBest) + (st.totalHits ? 0 : 200)); let best = 0; try { best = +localStorage.getItem('shine_best') || 0; if (sc > best) localStorage.setItem('shine_best', sc); } catch (e) { }
    $('r1').textContent = st.sales + '$'; $('r2').textContent = av.toFixed(1); $('r3').textContent = st.totalHits; $('r4').textContent = sc; $('rk').textContent = T(sc >= 1200 ? 'rank4' : sc >= 1000 ? 'rank3' : sc >= 800 ? 'rank2' : 'rank1'); $('rb').textContent = T(sc > best ? 'best_new' : 'best', { n: best }); show('hud', false); show('pad', false); show('res', true); Snd.ding([523, 659, 784, 1047, 1319, 1568]); heroA.v = 0;
  }

  // ───────── 走行
  function physics(dt) {
    const fx = Math.sin(P.h), fz = Math.cos(P.h); let f = P.vx * fx + P.vz * fz, l = P.vx * fz - P.vz * fx; const boost = inp.b && st.nitro > 0 && inp.u; const thr = inp.u ? 1 : 0;
    if (boost) st.nitro = Math.max(0, st.nitro - dt * .3); const mx = boost ? 31 : 21; if (thr && f < mx) f += (boost ? 17 : 10.5) * dt * (1 - Math.max(0, f) / mx * .55); else if (f > mx) f -= 8 * dt; if (inp.d) f -= (f > .5 ? 24 : 8) * dt; if (f < -7) f = -7; if (!thr && !inp.d) f -= Math.sign(f) * Math.min(Math.abs(f), 3.2 * dt); if (inp.hb) f -= Math.sign(f) * Math.min(Math.abs(f), 5 * dt);
    const want = inp.l - inp.r; P.steer += clamp(want - P.steer, -6 * dt, 6 * dt); const w = P.steer * 2.35 * clamp(f / 5, -1, 1) / (1 + Math.max(0, f) * .026) * (inp.hb ? 1.5 : 1); P.h += w * dt; l *= Math.exp(-dt * (inp.hb ? 1.3 : 6.2)); const gx = Math.sin(P.h), gz = Math.cos(P.h);
    P.vx = fx * f + fz * l; P.vz = fz * f - fx * l; P.x += P.vx * dt; P.z += P.vz * dt; const sp = Math.hypot(P.vx, P.vz); const slip = Math.abs(P.vx * gz - P.vz * gx);
    // 壁・柱
    let hit = 0; const rad = 1.05; for (const o of [1.1, -1.1]) {
      const x = P.x + gx * o, z = P.z + gz * o, push = (nx, nz, d) => { P.x += nx * d; P.z += nz * d; const vn = P.vx * nx + P.vz * nz; if (vn < 0) { hit = Math.max(hit, -vn); P.vx -= nx * vn * 1.25; P.vz -= nz * vn * 1.25; } };
      for (const b of boxes) { const cx = clamp(x, b.x0, b.x1), cz = clamp(z, b.z0, b.z1), dx = x - cx, dz = z - cz, d = Math.hypot(dx, dz); if (d < rad) { if (d > 1e-4) push(dx / d, dz / d, rad - d); else { const e = [x - b.x0, b.x1 - x, z - b.z0, b.z1 - z], i = e.indexOf(Math.min(...e)); push([-1, 1, 0, 0][i], [0, 0, -1, 1][i], e[i] + rad); } } }
      for (const c of posts) { const dx = x - c[0], dz = z - c[1]; if (Math.abs(dx) < 1.4 && Math.abs(dz) < 1.4) { const d = Math.hypot(dx, dz) || .01; if (d < rad + c[2]) push(dx / d, dz / d, rad + c[2] - d); } }
      for (const a of agents) { const af = V(Math.sin(a.h), 0, Math.cos(a.h)), L = a.o.userData.L / 2 - .6; for (const q of [-L, L]) { const dx = x - a.o.position.x - af.x * q, dz = z - a.o.position.z - af.z * q, d = Math.hypot(dx, dz) || .01, R2 = rad + a.o.userData.W / 2 * .9; if (d < R2) { const v0 = hit; push(dx / d, dz / d, R2 - d); a.stun = 1.4; a.kx = (a.kx || 0) - dx / d * .25; a.kz = (a.kz || 0) - dz / d * .25; if (hit > v0 && !a.hk) { Snd.honk(); a.hk = 2; } } } }
    }
    P.x = clamp(P.x, -9, EXT + 23); P.z = clamp(P.z, -9, EXT + 9); P.cool = (P.cool || 0) - dt; if (hit > 3 && P.cool < 0) { st.hits++; P.cool = 1; P.shake = Math.min(.5, hit * .035); Snd.thud(); st.drift = 0; toast(T('hit_t'), T('hit_s')); for (let i = 0; i < 8; i++) spark.emit(V(P.x + gx * 1.5, .8, P.z + gz * 1.5), V(rnd(-3, 3), rnd(1, 4), rnd(-3, 3)), new THREE.Color(3, 1.4, .4), 1, .25, .05, .5, -9); }
    // 小物
    for (const q of props) { const m = q.m.position; if (!q.live && Math.abs(m.x - P.x) < 2.4 && Math.abs(m.z - P.z) < 2.4 && sp > 2) { const lx = (m.x - P.x) * gz - (m.z - P.z) * gx, lz = (m.x - P.x) * gx + (m.z - P.z) * gz; if (Math.abs(lx) < 1.05 && Math.abs(lz) < 2.2) { q.live = 1; q.v.set(P.vx * .9 + rnd(-2, 2), 2 + sp * .2, P.vz * .9 + rnd(-2, 2)); q.w.set(rnd(-9, 9), rnd(-5, 5), rnd(-9, 9)); } } }
    // 横すべり：煙・跡・ブーストがたまる
    const sl = slip > 2.6 && sp > 6; if (sl) { st.drift += slip * dt * 6; st.driftBest += slip * dt * 1.2; st.nitro = Math.min(1, st.nitro + dt * .24); } else if (st.drift > 0) { if (st.drift > 25) toast(T('drift_t', { n: Math.round(st.drift) }), T('drift_s')); st.drift = 0; } st.nitro = Math.min(1, st.nitro + dt * .018);
    [.63, -.63].forEach((s, i) => { const wx = P.x - gx * .8 + gz * s, wz = P.z - gz * .8 - gx * s; if (sl || (inp.d && f > 6)) { const L = lastW[i], y = onSlab(wx, wz) ? .135 : .015; if (L) { const ax = gz * .09, az = -gx * .09, k = (ski++ % SK) * 18; sp3(k, L.x - ax, y, L.z - az, L.x + ax, y, L.z + az, wx + ax, y, wz + az, L.x - ax, y, L.z - az, wx + ax, y, wz + az, wx - ax, y, wz - az); sg.attributes.position.needsUpdate = true; } lastW[i] = { x: wx, z: wz }; if (Math.random() < dt * 45) smoke.emit(V(wx, .25, wz), V(P.vx * .15 + rnd(-.5, .5), .6, P.vz * .15 + rnd(-.5, .5)), new THREE.Color(.42, .36, .44), .3, .5, 2.6, 1.1); } else lastW[i] = null; });
    if (boost) for (const s of [.3, -.3]) spark.emit(V(P.x - gx * 2 + gz * s, .55, P.z - gz * 2 - gx * s), V(-gx * 3, .2, -gz * 3), new THREE.Color(.6, 1.2, 3), .9, .45, .1, .25);
    P.sp = sp; P.slip = sl ? clamp(slip / 9, .2, 1) : 0; P.boost = boost; P.thr = thr; P.w = w; P.f = f;
    const tr = clamp(-w * f * .009, -.13, .13); P.roll += (tr - P.roll) * Math.min(1, dt * 7); Snd.car(sp, thr + (boost ? .5 : 0), P.slip, 0);
    st.time += dt; if ((P.rt = (P.rt || 0) - dt) < 0) { route(); P.rt = .3; }
    if (Math.hypot(P.x - st.spot.stop.x, P.z - st.spot.stop.z) < 7) { if (sp < 4.5) startWash(); else $('hint').textContent = T('stop'); } else $('hint').textContent = '';
  }
  const sp3 = (k, ...a) => sp.set(a, k), onSlab = (x, z) => { const g = v => Math.abs(v - clamp(Math.round(v / S), 0, N) * S); return g(x) > 7 && g(z) > 7 || x > EXT + 7 || x < -7 || z < -7 || z > EXT + 7; };

  // ───────── カメラ
  const camP = V(), look = V(); let shot = 0, shotT = 0, camMode = 0, fov = 52, bars = .12;
  function camClip(from, to) { const d = to.clone().sub(from), n = 14; for (let i = 3; i <= n; i++) { const x = from.x + d.x * i / n, z = from.z + d.z * i / n, y = from.y + d.y * i / n; for (const b of boxes) if (y < 6 && x > b.x0 - .3 && x < b.x1 + .3 && z > b.z0 - .3 && z < b.z1 + .3) return from.clone().addScaledVector(d, Math.max(.25, (i - 1) / n)); } return to; }
  function cine(dt) { // PR 映像風：数秒ごとにカットを切り替える
    const a = heroA, f = V(Math.sin(a.h), 0, Math.cos(a.h)), rt = V(-f.z, 0, f.x), p = a.pos; shotT -= dt; if (shotT < 0 && !a.curve) { shot = (shot + 1) % 5; shotT = 5.5; W.fix = p.clone().addScaledVector(f, 26).addScaledVector(rt, -2.2).setY(.55); }
    let c, l = p.clone().setY(1.35), v = 40; const q = Math.min(1, 5.5 - shotT); if (shot === 0) { c = p.clone().addScaledVector(f, 7.2 - q * .3).addScaledVector(rt, -2.9).setY(.72); l.addScaledVector(rt, 1.5).addScaledVector(f, -1.5); v = 48; } else if (shot === 1) { c = p.clone().addScaledVector(rt, -6.2).addScaledVector(f, 2.6).setY(1.1); l.addScaledVector(f, 1.9); } else if (shot === 2) { c = p.clone().addScaledVector(f, -8.5).addScaledVector(rt, -1.2).setY(1.5); l.addScaledVector(f, 7).setY(2.3); v = 54; } else if (shot === 3) { c = W.fix.clone(); v = 30; } else { c = p.clone().addScaledVector(f, -15).addScaledVector(rt, -3).setY(11); l.addScaledVector(f, 14); v = 50; }
    cam.position.copy(c); cam.lookAt(l); fov = v;
  }

  // ───────── 地図
  const mp = document.createElement('canvas'); mp.width = mp.height = 800; { const x = mp.getContext('2d'), k = 2; x.translate(60, 60); x.fillStyle = '#191318'; x.fillRect(-60, -60, 800, 800); x.fillStyle = '#23395a'; x.fillRect((EXT + 25) * k, -60, 200, 800); x.strokeStyle = '#6d6470'; x.lineWidth = 13 * k; x.lineCap = 'square'; for (let i = 0; i <= N; i++) { x.beginPath(); x.moveTo(i * S * k, 0); x.lineTo(i * S * k, EXT * k); x.moveTo(0, i * S * k); x.lineTo(EXT * k, i * S * k); x.stroke(); } x.fillStyle = '#3d5a35'; x.fillRect((3 * S + 9) * k, (3 * S + 9) * k, 46 * k, 46 * k); x.fillStyle = '#8a5038'; x.fillRect((2 * S + 20) * k, (2 * S + 20) * k, 24 * k, 24 * k); x.fillStyle = '#b08d3e'; x.fillRect((S + 16) * k, (3 * S + 16) * k, 32 * k, 32 * k); }
  const mc = $('map'), mx = mc.getContext('2d'); mc.width = mc.height = 360;
  function drawMap() { const x = mx, w = 360; x.save(); x.clearRect(0, 0, w, w); x.beginPath(); x.arc(180, 180, 176, 0, 7); x.clip(); x.fillStyle = '#191318'; x.fillRect(0, 0, w, w); x.translate(180, 225); x.scale(1.35, 1.35); x.rotate(P.h + Math.PI); x.translate(-P.x * 2, -P.z * 2); x.drawImage(mp, -60, -60); x.strokeStyle = '#f0b93a'; x.lineWidth = 8; x.lineJoin = 'round'; x.lineCap = 'round'; x.beginPath(); st.route.forEach((q, i) => x[i ? 'lineTo' : 'moveTo'](q[0] * 2, q[1] * 2)); x.stroke(); x.restore();
    const a = -(P.h + Math.PI) * -1, dx = (st.spot.stop.x - P.x) * 2.7, dz = (st.spot.stop.z - P.z) * 2.7; let X = dx * Math.cos(a) - dz * Math.sin(a), Y = dx * Math.sin(a) + dz * Math.cos(a); X += 180; Y += 225; const e = Math.hypot(X - 180, Y - 180); if (e > 156) { X = 180 + (X - 180) / e * 156; Y = 180 + (Y - 180) / e * 156; } x.fillStyle = '#c8272d'; x.beginPath(); x.arc(X, Y, 15, 0, 7); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 4; x.stroke(); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(180, 204); x.lineTo(195, 242); x.lineTo(180, 233); x.lineTo(165, 242); x.closePath(); x.fill(); x.strokeStyle = '#191318'; x.lineWidth = 2; x.stroke(); }

  // ───────── 毎フレーム
  let scale = Math.min(devicePixelRatio || 1, touch ? 1.25 : 1.5), fa = 0, fn = 0, low = 0;
  function resize() { const w = Math.max(2, innerWidth), h = Math.max(2, innerHeight); r.setPixelRatio(1); r.setSize(Math.round(w * scale), Math.round(h * scale), false); post.size(Math.round(w * scale), Math.round(h * scale)); cam.aspect = w / h; smoke.o.material.uniforms.H.value = spark.o.material.uniforms.H.value = h * scale * .9; } addEventListener('resize', resize); resize();
  function frame(dt) {
    G.time.value += dt; const all = st.mode === 'title' || st.mode === 'res' ? [...agents, heroA] : [...agents, { pos: P.pos.set(P.x, 0, P.z) }]; for (const a of agents) { drive(a, dt, all); if (a.hk) a.hk = Math.max(0, a.hk - dt); } let blur = 0, vF = 52;
    const u = bike.userData;
    if (st.mode === 'title' || st.mode === 'res') { drive(heroA, dt, all); P.x = heroA.pos.x; P.z = heroA.pos.z; P.h = heroA.h; P.sp = heroA.v; P.f = heroA.v; P.w = heroA.w * 4; P.roll += (clamp(-heroA.w * .6, -.06, .06) - P.roll) * Math.min(1, dt * 5); P.steer = clamp(heroA.w * 6, -1, 1); cine(dt); vF = fov; bars += (.115 - bars) * Math.min(1, dt * 3); }
    else if (st.mode === 'drive') {
      physics(dt); const f = V(Math.sin(P.h), 0, Math.cos(P.h)), D = camMode ? 11.5 : 8.2, vd = P.sp > 3 && P.f > 0 ? V(P.vx, 0, P.vz).normalize().lerp(f, .55).normalize() : f, t = V(P.x, camMode ? 4.6 : 3.0, P.z).addScaledVector(vd, -D - P.sp * .05); camP.lerp(t, 1 - Math.exp(-dt * 6.5)); const o = V(P.x, 1.9, P.z), c = camClip(o, camP.clone()); if (P.shake > .005) { c.x += rnd(-P.shake, P.shake); c.y += rnd(-P.shake, P.shake); P.shake *= Math.exp(-dt * 6); } cam.position.copy(c); look.copy(o).addScaledVector(f, 5).setY(1.75); cam.lookAt(look); vF = 54 + P.sp * .55 + (P.boost ? 9 : 0); blur = calm ? 0 : clamp((P.sp - 17) / 14, 0, 1) * .9; bars += (0 - bars) * Math.min(1, dt * 4);
      $('sp').textContent = Math.round(P.sp * 3.6); $('nb').style.width = st.nitro * 100 + '%'; const rest = st.limit - st.time; $('tm').textContent = (rest < 0 ? '+' : '') + Math.floor(Math.abs(rest) / 60) + ':' + String(Math.floor(Math.abs(rest) % 60)).padStart(2, '0'); $('tm').className = rest < 0 ? 'late' : rest < 10 ? 'soon' : ''; $('ds').textContent = Math.round(st.dist) + 'm'; $('sl').textContent = st.sales + '$'; drawMap(); bc.material.opacity = .3 + .1 * Math.sin(G.time.value * 3); ring.scale.setScalar(1 + .06 * Math.sin(G.time.value * 4));
    } else if (st.mode === 'wash' || st.mode === 'card') {
      W.t += dt; const c = st.client; if (W.done) W.ty += dt * (st.mode === 'card' ? .18 : 1.1); if (inp.l) W.ty -= dt * 1.6; if (inp.r) W.ty += dt * 1.6; if (!W.done) { if (inp.u) W.tp += dt * .8; if (inp.d) W.tp -= dt * .8; } W.tp = clamp(W.tp, .04, 1.05); W.yaw += (W.ty - W.yaw) * Math.min(1, dt * 6); W.pit += ((W.done ? .2 : W.tp) - W.pit) * Math.min(1, dt * 6); const a = c.o.rotation.y + W.yaw, D = W.dist * (cam.aspect < .8 ? 1.12 : 1), q = c.o.position, foc = c.target.lamp && !W.done ? 1.25 : 0; const tx = q.x + Math.sin(c.o.rotation.y) * foc, tz = q.z + Math.cos(c.o.rotation.y) * foc; cam.position.set(tx + Math.sin(a) * D * Math.cos(W.pit), .85 + D * Math.sin(W.pit), tz + Math.cos(a) * D * Math.cos(W.pit)); cam.lookAt(tx, .8, tz); vF = cam.aspect < .8 ? 74 : 50; bars += (.07 - bars) * Math.min(1, dt * 4);
      if (!W.done) { const pr = 1 - c.left / c.total; $('wb').style.width = Math.min(100, pr / .95 * 100) + '%'; $('wp').textContent = Math.min(100, Math.floor(pr / .95 * 100)) + '%'; if (pr > .7 && Math.random() < dt * 14) { const l = c.samples.filter(s => s.d), s = l[Math.floor(Math.random() * l.length)]; if (s) spark.emit(c.o.localToWorld(s.p.clone().addScaledVector(s.n, .05)), V(), new THREE.Color(2.4, .7, .3), 1, .34, .3, .7); } if (pr >= .95) finishWash(); } else if (st.mode === 'wash' && W.t > 3.2) payout();
      W.wipe = Math.max(0, W.wipe - dt * 5); Snd.car(0, -1, 0, W.wipe);
    }
    if (st.mode === 'title' || st.mode === 'res') Snd.car(P.sp * .8, .1, 0, 0);
    const y = st.mode !== 'title' && st.mode !== 'res' && onSlab(P.x, P.z) ? .12 : 0; bike.position.set(P.x, bike.position.y + (y - bike.position.y) * Math.min(1, dt * 14), P.z); bike.rotation.y = P.h; u.b.rotation.z = P.roll; u.b.position.y = Math.sin(G.time.value * 31) * .0035 + Math.sin(G.time.value * 9) * .004 * Math.min(1, P.sp / 8); const sp1 = (P.f || 0) * dt / .336; u.fw.rotation.x += sp1; u.rear.forEach(w => w.rotation.x += sp1); u.fr.rotation.y = P.steer * .5; const br = inp.d && st.mode === 'drive'; u.tail.forEach(t => t.material = br ? MATS.brake : MATS.tail);
    const hx = Math.sin(P.h), hz = Math.cos(P.h); head.position.set(P.x + hx * 1.7, 1.05, P.z + hz * 1.7); head.target.position.set(P.x + hx * 14, .1, P.z + hz * 14); head.visible = st.mode !== 'wash' && st.mode !== 'card';
    for (const q of props) if (q.live === 1) { q.v.y -= 14 * dt; q.m.position.addScaledVector(q.v, dt); q.m.rotation.x += q.w.x * dt; q.m.rotation.y += q.w.y * dt; q.m.rotation.z += q.w.z * dt; const g = onSlab(q.m.position.x, q.m.position.z) ? .2 : .1; if (q.m.position.y < g && q.v.y < 0) { q.m.position.y = g; q.v.y *= -.35; q.v.x *= .7; q.v.z *= .7; q.w.multiplyScalar(.6); if (q.v.length() < .6) q.live = 0; } }
    lampP.intensity = head.visible ? 0 : 2.6; if (!head.visible) lampP.position.copy(st.client.o.position).addScaledVector(st.spot.n, -1.5).setY(4.4); const F = st.mode === 'wash' || st.mode === 'card' ? st.client.o.position : bike.position; sun.target.position.copy(F); sun.position.copy(F).addScaledVector(V(SUN.x, .5, SUN.z).normalize(), 120); smoke.step(dt); spark.step(dt); if (toastT > 0 && (toastT -= dt) <= 0) $('toast').className = '';
    if (cam.aspect < .8 && st.mode !== 'wash' && st.mode !== 'card') vF = Math.min(86, vF * 1.35); cam.fov += (vF - cam.fov) * (st.mode === 'title' ? 1 : Math.min(1, dt * 5)); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); post.bars = bars; post.render(cam, blur);
  }
  let last = 0, stop = false; function loop(t) { if (stop) return; requestAnimationFrame(loop); const raw = (t - last) / 1000; last = t; const dt = clamp(raw, .001, .045); frame(dt);
    if (raw < .25) { fa += raw; if (++fn === 50) { const m = fa / fn; fa = fn = 0; if (m > .026 && scale > .55) { scale = Math.max(.55, scale * .84); resize(); } else if (m > .034 && scale <= .56 && !low) { low = 1; G.reflOn.value = 0; sun.shadow.mapSize.setScalar(1024); sun.shadow.map && sun.shadow.map.dispose(); sun.shadow.map = null; } } } }

  // ───────── 操作
  const KEY = { ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', Space: 'hb', ShiftLeft: 'b', ShiftRight: 'b' };
  addEventListener('keydown', e => { const k = KEY[e.code]; if (k && st.mode !== 'title' && st.mode !== 'res' && st.mode !== 'card') { inp[k] = 1; e.preventDefault(); } if (e.repeat) return; if (e.code === 'KeyC') camMode ^= 1; if (e.code === 'KeyM') mute(); if (st.mode === 'wash') { if (e.code === 'KeyQ') turn(-.8); if (e.code === 'KeyE') turn(.8); } if (e.code === 'KeyR' && st.mode === 'drive') { const E = ends(P.x, P.z); P.x = E.p[0]; P.z = E.p[1]; P.h = E.seg[0] === 'z' ? 0 : Math.PI / 2; P.vx = P.vz = 0; } });
  addEventListener('keyup', e => { const k = KEY[e.code]; if (k) inp[k] = 0; }); const clear = () => { for (const k in inp) inp[k] = 0; W.down = false; }; addEventListener('blur', clear); document.addEventListener('visibilitychange', clear);
  document.querySelectorAll('[data-k]').forEach(b => { const k = b.dataset.k, s = v => e => { e.preventDefault(); inp[k] = v; b.classList.toggle('on', !!v); }; b.addEventListener('pointerdown', s(1)); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(n, s(0)); b.addEventListener('contextmenu', e => e.preventDefault()); });
  cv.addEventListener('pointerdown', e => { if (st.mode !== 'wash' || W.done) return; try { cv.setPointerCapture(e.pointerId); } catch (x) { } W.down = true; W.last = [e.clientX, e.clientY]; W.orb = e.button === 2 || !wipeAt(e.clientX, e.clientY); });
  cv.addEventListener('pointermove', e => { if (st.mode !== 'wash' || W.done) return; const x = e.clientX, y = e.clientY; if (W.down && W.orb) { W.ty -= (x - W.last[0]) * .008; W.tp += (y - W.last[1]) * .006; } else if (W.down) { const n = clamp(Math.ceil(Math.hypot(x - W.last[0], y - W.last[1]) / 24), 1, 6); for (let i = 1; i <= n; i++) wipeAt(lerp(W.last[0], x, i / n), lerp(W.last[1], y, i / n)); } else wipeAt(x, y); W.last = [x, y]; });
  for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, () => { W.down = false; W.orb = false; }); cv.addEventListener('contextmenu', e => e.preventDefault());
  const mute = () => { Snd.mute(); muLabel(); }; $('mu').onclick = mute; $('go').onclick = () => { show('pad', touch); startGame(); }; $('ag').onclick = () => { show('pad', touch); startGame(); }; $('cb').onclick = next; $('tl').onclick = () => turn(-.8); $('tr').onclick = () => turn(.8); $('tu').onclick = () => { W.tp = W.tp > .6 ? .3 : .9; };

  await bar(94, 'ld5'); shotT = 5.5; for (let i = 0; i < 90; i++) { for (const a of [...agents, heroA]) drive(a, .05, [...agents, heroA]); } frame(.016); await bar(100, ''); show('load', false); show('title', true); document.documentElement.classList.toggle('touch', touch); if (window.__noloop !== 1) requestAnimationFrame(t => { last = t; loop(t); });
  window.__g = { st, P, W, inp, frame, startGame, startWash, finishWash, next, cam, agents, heroA, r, post, scene, get scale() { return scale; }, set scale(v) { scale = v; resize(); }, shot(n) { shot = n; shotT = 5.5; W.fix = heroA.pos.clone().addScaledVector(V(Math.sin(heroA.h), 0, Math.cos(heroA.h)), 20).setY(.6); }, pause(v) { stop = v; if (!v) requestAnimationFrame(loop); } };
}
// 言葉の切り替え（タイトル画面）
const muLabel = () => { $('mu').textContent = T(Snd.on ? 'snd_off' : 'snd_on'); };
for (const b of document.querySelectorAll('[data-lang]')) b.onclick = () => { setLang(b.dataset.lang); muLabel(); };
applyLang(); muLabel(); $('ldt').textContent = T('ld0');
boot().catch(e => { console.error(e); $('ldt').textContent = T('fail'); });
