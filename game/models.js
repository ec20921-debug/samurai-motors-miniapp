'use strict';
// 車両の形。すべて前が +Z・地面が y=0
const sm = t => t * t * (3 - 2 * t);
function key(list, x) { // なめらかな折れ線
  if (x <= list[0][0]) return list[0][1];
  for (let i = 1; i < list.length; i++) if (x <= list[i][0]) { const [a, b] = [list[i - 1], list[i]]; return lerp(a[1], b[1], sm((x - a[0]) / (b[0] - a[0]))); }
  return list[list.length - 1][1];
}
const sgp = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e);

// f(u,v)→[x,y,z] の面をつくる。off は外側へのずらし
function surf(f, u0, u1, v0, v1, nu, nv, off = 0, center = [0, .7, 0], closed = false) {
  const P = [], I = [], uv = [];
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { P.push(...f(lerp(u0, u1, i / nu), lerp(v0, v1, j / nv))); uv.push(i / nu, j / nv); }
  const id = (i, j) => i * (nv + 1) + j;
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) I.push(id(i, j), id(i + 1, j), id(i + 1, j + 1), id(i, j), id(i + 1, j + 1), id(i, j + 1));
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(I); g.computeVertexNormals();
  let n = g.attributes.normal.array, dot = 0;
  for (let i = 0; i < P.length; i += 3) dot += (P[i] - center[0]) * n[i] + (P[i + 1] - center[1]) * n[i + 1] + (P[i + 2] - center[2]) * n[i + 2];
  if (dot < 0) { for (let i = 0; i < I.length; i += 3) [I[i], I[i + 1]] = [I[i + 1], I[i]]; g.setIndex(I); g.computeVertexNormals(); n = g.attributes.normal.array; }
  if (closed) for (let i = 0; i <= nu; i++) { const a = id(i, 0) * 3, b = id(i, nv) * 3, s = V(n[a] + n[b], n[a + 1] + n[b + 1], n[a + 2] + n[b + 2]).normalize(); s.toArray(n, a); s.toArray(n, b); }
  if (off) { const p = g.attributes.position.array; for (let i = 0; i < p.length; i++) p[i] += n[i] * off; }
  return g;
}
// 角の丸い箱
function rbox(w, h, d, e = .22) {
  return surf((u, v) => { const cu = Math.cos(u), su = Math.sin(u); return [sgp(cu, e) * sgp(Math.cos(v), e) * w / 2, sgp(su, e) * h / 2, sgp(cu, e) * sgp(Math.sin(v), e) * d / 2]; }, -Math.PI / 2, Math.PI / 2, 0, Math.PI * 2, 14, 28, 0, [0, 0, 0], true);
}
const cyl = (r, h, n = 24, r2 = r) => new THREE.CylinderGeometry(r2, r, h, n);
const wheelX = (r, w) => { const g = new THREE.TorusGeometry(r - w * .42, w * .5, 10, 26); g.scale(1, 1, 1.05); g.rotateY(Math.PI / 2); return g; };

const SPEC = {
  suv: { L: 4.7, W: 1.92, yb: .36, wr: .37, wz: 1.42, top: [[-1, .9], [-.9, 1.1], [-.2, 1.12], [.36, 1.1], [.8, 1.02], [1, .82]], gz: [-2.24, 1.08], H: 1.73, gw: .83, prof: [[0, .1], [.1, .9], [.2, .98], [.5, 1.02], [.68, .95], [1, 0]], roof: [.09, .73], bp: [.24, .29, .50, .55] },
  sedan: { L: 4.65, W: 1.82, yb: .3, wr: .335, wz: 1.38, top: [[-1, .8], [-.9, 1.0], [-.5, 1.0], [.3, .93], [.78, .82], [1, .62]], gz: [-1.86, 1.12], H: 1.44, gw: .81, prof: [[0, 0], [.3, .92], [.44, 1], [.6, .98], [1, 0]], roof: [.27, .67], bp: [.24, .28, .47, .51] },
  hatch: { L: 3.95, W: 1.7, yb: .3, wr: .31, wz: 1.2, top: [[-1, .84], [-.9, 1.0], [-.2, 1.0], [.4, .95], [.8, .86], [1, .66]], gz: [-1.86, 1.12], H: 1.5, gw: .81, prof: [[0, .1], [.12, .88], [.26, .99], [.55, 1.01], [.7, .95], [1, 0]], roof: [.13, .73], bp: [.25, .3, .5, .55] },
};
function carShape(k) {
  const q = SPEC[k], D = Math.PI / 180;
  const top = s => key(q.top, s);
  const body = (s, a) => {
    const c = Math.cos(a), n = Math.sin(a), as = Math.min(1, Math.abs(s)), e = Math.pow(Math.max(0, 1 - Math.pow(as, 16)), .27);
    const yt = top(s), yb = q.yb + .1 * as ** 6, yc = (yt + yb) / 2 - .03, py = sgp(n, .42);
    const w = q.W / 2 * (1 - .11 * as ** 3) * (1 - .06 * Math.max(0, py) ** 2 - .05 * Math.max(0, -py)) * (1 + .014 * Math.exp(-(((yc + py * (yt - yb) / 2) - (q.yb + (yt - q.yb) * .74)) ** 2) * 260));
    return [sgp(c, .42) * w * lerp(.86, 1, e) * e, yc + py * (yt - yb) / 2 * e, s * q.L / 2];
  };
  const gh = (t, a) => {
    const z = lerp(q.gz[0], q.gz[1], t), yb = top(z / (q.L / 2)) - .12, H = yb + (q.H - yb) * key(q.prof, t), c = Math.cos(a), n = Math.max(0, Math.sin(a)), py = Math.pow(n, .36);
    return [sgp(c, .36) * q.W / 2 * q.gw * 1.1 * (1 - .23 * py * (H - yb) / .75), yb + py * (H - yb), z];
  };
  const PI = Math.PI, bodyG = surf((u, a) => body(Math.sin(u * PI / 2), a), -.9999, .9999, 0, 2 * PI, 60, 48, 0, [0, .7, 0], true);
  const cen = [0, .9, 0], gc = [0, 1, 0];
  const paint = [bodyG, surf(gh, q.roof[0], q.roof[1], 47 * D, 133 * D, 18, 16, .012, gc)];
  for (const m of [0, 1]) {
    const A = (a, b) => m ? [PI - b * D, PI - a * D] : [a * D, b * D];
    paint.push(surf(gh, q.bp[0] - .012, q.bp[1] - .012, ...A(0, 50), 2, 10, .008, gc)); // 後ろの柱
    paint.push(surf(gh, .66, .985, ...A(38, 50), 12, 4, .012, gc));              // 前の柱
    paint.push(surf(gh, .01, q.roof[0] + .02, ...A(k === 'sedan' ? 30 : 34, 52), 8, 6, .012, gc));
  }
  const glass = surf(gh, 0, 1, 0, PI, 40, 32, 0, gc);
  const lamp = [], tail = [], dark = new Geo(), K = C(0x0a0a0c), chrome = C(0x9a9da2);
  for (const m of [0, 1]) {
    const A = (a, b) => m ? [PI - b * D, PI - a * D] : [a * D, b * D];
    lamp.push(surf(body, .905, .9925, ...A(9, 38), 10, 8, .012, cen)); tail.push(surf(body, -.992, -.90, ...A(12, 40), 10, 8, .012, cen));
    const wz = q.wz + q.wr + .06, sx = wz / (q.L / 2) - .1;
    dark.add(surf(body, -sx + .22, sx - .22, ...A(-46, -30), 10, 3, .006, cen), null, K);
    for (const s of [.27, -.12, -.44]) dark.add(surf(body, s, s + .0035, ...A(-28, 35), 1, 12, .004, cen), null, K);
    dark.add(surf(gh, q.bp[2], q.bp[3], ...A(0, 47), 1, 8, .006, gc), null, K);
    const sg = m ? -1 : 1;
    dark.add(rbox(.2, .14, .1), M4(sg * (q.W / 2 + .03), top(.3) + .1, .66), K); dark.add(rbox(.24, .035, .05), M4(sg * (q.W / 2 - .1), top(.3) + .045, .67), K);
    for (const s of [.12, -.27]) dark.add(rbox(.03, .035, .17), M4(sg * (q.W / 2 * 1.0 - .005), top(s) - .16, s * q.L / 2), chrome);
  }
  const zf = q.L / 2;
  dark.add(rbox(q.W * .5, .15, .1, .3), M4(0, top(1) - .05, zf - .035), K); for (const y of [-.02, -.055, -.09]) dark.add(rbox(q.W * .47, .012, .1, .3), M4(0, top(1) + y, zf - .028), chrome);
  dark.add(rbox(q.W * .62, .12, .12), M4(0, q.yb + .13, zf - .035), K); dark.add(rbox(q.W * .7, .1, .1), M4(0, q.yb + .14, -zf + .09), K);
  dark.add(rbox(.42, .13, .03), M4(0, q.yb + .15, zf + .025), C(0xc9cdd2)); dark.add(rbox(.42, .13, .03), M4(0, q.yb + .42, -zf - .0), C(0xc9cdd2));
  const wheels = new Geo();
  for (const z of [1, -1]) for (const x of [1, -1]) {
    const X = x * (q.W / 2 - .13), T = M4(X, q.wr, z * q.wz);
    dark.add(cyl(q.wr + .07, .3, 24), M4(x * (q.W / 2 - .32), q.wr + .05, z * q.wz, 0, 0, Math.PI / 2), C(0x020203));
    wheels.add(wheelX(q.wr, .21), T, C(0x0b0b0c)); wheels.add(cyl(q.wr * .7, .15, 26), M4(X, q.wr, z * q.wz, 0, 0, Math.PI / 2), C(0x18191b));
    for (let i = 0; i < 10; i++) wheels.add(new THREE.BoxGeometry(.03, q.wr * .62, .045), M4(X + x * .078, q.wr, z * q.wz, i * Math.PI / 5).multiply(M4(0, q.wr * .36, 0)), C(0xb4b8be));
    wheels.add(cyl(.06, .18, 12), M4(X, q.wr, z * q.wz, 0, 0, Math.PI / 2), C(0xb4b8be));
  }
  return { q, paint: mergeG(paint), glass, lamp: mergeG(lamp), tail: mergeG(tail), dark: dark.build(), wheels: wheels.build(), body, gh };
}
function mergeG(l) { const g = new Geo(), w = new THREE.Color(1, 1, 1); l.forEach(x => g.add(x, null, w)); return g.build(); }
const _shapes = {}; const shape = k => _shapes[k] || (_shapes[k] = carShape(k));

const MATS = {};
function initMats() {
  MATS.dark = mat({ vertexColors: true, roughness: .5, metalness: .2 });
  MATS.glassT = mat({ color: C(0x08090c), roughness: .06, metalness: .5, envMapIntensity: 1.3 });
  MATS.head = new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 4.4, 3.4) });
  MATS.tail = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, .05, .04) });
  MATS.brake = new THREE.MeshBasicMaterial({ color: new THREE.Color(7, .16, .1) });
  MATS.amber = new THREE.MeshBasicMaterial({ color: new THREE.Color(3, .9, .08) });
  MATS.vc = mat({ vertexColors: true, roughness: .45, metalness: .05 });
}
const archU = q => ({ arch: { value: V(q.wz, -q.wz, q.wr + .06) } });
const paintCache = {};
function trafficCar(k, color) {
  const s = shape(k), o = new THREE.Group(), id = k + color;
  const pm = paintCache[id] || (paintCache[id] = mat({ color: C(color), roughness: .22, metalness: .35, side: THREE.DoubleSide }, { arch: 1, uniforms: archU(s.q) }));
  for (const [g, m] of [[s.paint, pm], [s.glass, MATS.glassT], [s.dark, MATS.dark], [s.wheels, MATS.dark], [s.lamp, MATS.head], [s.tail, MATS.tail]]) { const x = new THREE.Mesh(g, m); x.castShadow = g === s.paint || g === s.glass; o.add(x); }
  o.userData = { L: s.q.L, W: s.q.W }; return o;
}

// お客さまの車：汚れのマスクを持つ
class ClientCar {
  constructor(kind, color, target) {
    const s = this.s = shape(kind), q = s.q; this.kind = kind; this.target = target; this.o = new THREE.Group();
    this.cv = document.createElement('canvas'); this.cv.width = this.cv.height = 1024; this.x = this.cv.getContext('2d'); this.x.fillStyle = '#fff'; this.x.fillRect(0, 0, 1024, 1024);
    this.tex = new THREE.CanvasTexture(this.cv); this.tex.flipY = false; this.tex.generateMipmaps = false; this.tex.minFilter = THREE.LinearFilter;
    const D = (on, col, min = -9) => ({ dirt: 1, uniforms: { dMap: { value: this.tex }, dOn: { value: on }, dCol: { value: col }, dMin: { value: min } } });
    const bd = D(target.body ? 1 : 0, C(0x85786a)); bd.arch = 1; Object.assign(bd.uniforms, archU(q));
    this.pm = mat({ color: C(color), roughness: .16, metalness: .4, side: THREE.DoubleSide, envMapIntensity: 1.25 }, bd);
    this.gm = mat({ color: C(0x07090d), roughness: .04, metalness: .55, envMapIntensity: 1.5 }, D(target.glass ? .95 : 0, C(target.body ? 0x8f8375 : 0x8f9396), target.gmin));
    this.lm = mat({ color: C(0xe9eef2), roughness: .05, metalness: .3, emissive: new THREE.Color(.9, .95, 1), emissiveIntensity: .55 }, D(target.lamp ? 1 : 0, C(0xb08a2e)));
    const add = (g, m) => { const k = new THREE.Mesh(g, m); k.castShadow = k.receiveShadow = true; this.o.add(k); return k; };
    this.paint = add(s.paint, this.pm); this.glass = add(s.glass, this.gm); this.lamp = add(s.lamp, this.lm); add(s.tail, MATS.tail); add(s.dark, MATS.dark); add(s.wheels, MATS.dark);
    this.hit = [this.paint, this.glass, this.lamp]; this.samples = [];
    if (target.body) this.sample(s.paint, 420, (p, n) => n.y > -.35 && p.y > .45 && !(n.y > .5 && p.z > q.gz[0] + .12 && p.z < q.gz[1] - .12 && Math.abs(p.x) < q.W * .43 && p.y < q.H - .25) && !(Math.min(Math.hypot(p.z - q.wz, p.y - q.wr), Math.hypot(p.z + q.wz, p.y - q.wr)) < q.wr + .12) && Math.abs(p.x) < q.W * .56);
    if (target.glass) this.sample(s.glass, target.body ? 130 : 240, (p, n) => p.y > this.beltY(p.z) + .1 && p.z > target.gmin + .12 && !(n.y > .75 && p.y > q.H - .16));
    if (target.lamp) this.sample(s.lamp, 160, () => true);
    this.total = this.samples.length; this.left = this.total;
  }
  beltY(z) { return key(this.s.q.top, z / (this.s.q.L / 2)); }
  sample(g, n, ok) { // 面積に応じてまんべんなく点を置き、拭けたかどうかを数える
    const p = g.attributes.position.array, N3 = (g.index ? g.index.count : p.length / 3) / 3, idx = i => g.index ? g.index.array[i] : i, cum = []; let t = 0;
    const a = V(), b = V(), c = V(), tri = i => [a, b, c].forEach((v, k) => v.fromArray(p, idx(i * 3 + k) * 3));
    const e1 = V(), e2 = V();
    for (let i = 0; i < N3; i++) { tri(i); t += e1.subVectors(b, a).cross(e2.subVectors(c, a)).length(); cum.push(t); }
    for (let tries = 0, k = 0; k < n && tries < n * 12; tries++) {
      const r = Math.random() * t; let lo = 0, hi = N3 - 1; while (lo < hi) { const m = (lo + hi) >> 1; cum[m] < r ? lo = m + 1 : hi = m; }
      tri(lo); let u = Math.random(), v = Math.random(); if (u + v > 1) { u = 1 - u; v = 1 - v; }
      const nn = e1.subVectors(b, a).clone().cross(e2.subVectors(c, a)).normalize(), P = a.clone().addScaledVector(e1, u).addScaledVector(e2, v);
      if (nn.dot(P.clone().sub(V(0, .7, 0))) < 0 && g !== this.s.lamp) nn.negate();
      if (ok(P, nn)) { this.samples.push({ p: P, n: nn, d: true }); k++; }
    }
  }
  wipe(p, n, r) { // p,n は車の座標
    const x = this.x, put = (u, v, ru, rv) => { x.save(); x.translate(u * 1024, v * 1024); x.scale(ru * 1024, rv * 1024); const g = x.createRadialGradient(0, 0, .35, 0, 0, 1.15); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 1.15, 0, 7); x.fill(); x.restore(); };
    const z = p.z / 5.4 + .5, X = p.x / 2.4 + .5, y = p.y / 2.2, rz = r / 5.4, rx = r / 2.4, ry = r / 2.2, clip = (v0, u0, u1, f) => { x.save(); x.beginPath(); x.rect(u0 * 1024, v0 * 1024, (u1 - u0) * 1024, 256); x.clip(); f(); x.restore(); };
    if (n.y > .2) clip(0, 0, 1, () => put(z, X * .25, rz, rx * .25));
    if (n.x > .2) clip(.25, 0, 1, () => put(z, .25 + y * .25, rz, ry * .25));
    if (n.x < -.2) clip(.5, 0, 1, () => put(z, .5 + y * .25, rz, ry * .25));
    if (n.z > .2) clip(.75, 0, .5, () => put(X * .5, .75 + y * .25, rx * .5, ry * .25));
    if (n.z < -.2) clip(.75, .5, 1, () => put(.5 + X * .5, .75 + y * .25, rx * .5, ry * .25));
    this.tex.needsUpdate = true; let got = 0;
    for (const s of this.samples) if (s.d && s.p.distanceToSquared(p) < r * r * 1.1 && s.n.dot(n) > .05) { s.d = false; got++; }
    this.left -= got; return got;
  }
  finish() { this.x.fillStyle = '#000'; this.x.fillRect(0, 0, 1024, 1024); this.tex.needsUpdate = true; this.left = 0; }
  dispose() { this.tex.dispose(); [this.pm, this.gm, this.lm].forEach(m => m.dispose()); }
}

// 荷台のパネル（実車の黒×金の広告を簡略にしたもの）
function panelTex(logo, back) {
  return canvasTex(1024, back ? 1024 : 680, (x, w, h) => {
    x.fillStyle = '#0b0a0a'; x.fillRect(0, 0, w, h); const gold = '#d9ab5e';
    x.strokeStyle = '#8a6632'; x.lineWidth = 5; x.strokeRect(12, 12, w - 24, h - 24); x.textAlign = 'center';
    if (back) {
      x.drawImage(logo, 212, 60, 600, 557); x.fillStyle = gold; x.font = '700 58px Cinzel,serif'; x.fillText('MOBILE CAR CARE', w / 2, 720);
      x.fillStyle = '#eee'; x.font = '600 38px "Zen Kaku Gothic New",sans-serif'; x.fillText('AT YOUR HOME • OFFICE • CONDO', w / 2, 785);
      x.fillStyle = '#a8272b'; x.fillRect(150, 830, w - 300, 110); x.fillStyle = '#fff'; x.font = '700 72px "Zen Kaku Gothic New",sans-serif'; x.fillText('096-713-8456', w / 2, 911); return;
    }
    x.drawImage(logo, 34, 26, 176, 163); x.textAlign = 'left'; x.fillStyle = gold; x.font = '700 74px Cinzel,serif'; x.fillText('SAMURAI MOTORS', 226, 104);
    x.fillStyle = '#eee'; x.font = '600 30px "Zen Kaku Gothic New",sans-serif'; x.fillText('MOBILE CAR WASH & DETAILING  •  WE COME TO YOU', 230, 156);
    const T = ['YOU PARK,|WE COME.', 'WE WASH|WITH CARE.', 'WE REMOVE|OIL FILM.', 'YOU ENJOY,|WE TAKE CARE.'], sky = ['#6d7f96', '#5b6472', '#33465e', '#7a96b4'], car = ['#8b8175', '#a39a8d', '#c3c9d0', '#f4f6f8'];
    T.forEach((t, i) => {
      const X = 30 + i * 243; const g = x.createLinearGradient(0, 200, 0, 480); g.addColorStop(0, sky[i]); g.addColorStop(1, '#1d1b1c'); x.fillStyle = g; x.fillRect(X, 200, 232, 280);
      x.fillStyle = car[i]; x.beginPath(); x.moveTo(X + 14, 420); x.lineTo(X + 20, 385); x.quadraticCurveTo(X + 60, 372, X + 80, 345); x.quadraticCurveTo(X + 120, 325, X + 165, 345); x.lineTo(X + 190, 378); x.quadraticCurveTo(X + 222, 384, X + 220, 420); x.closePath(); x.fill();
      x.fillStyle = '#11151b'; x.beginPath(); x.moveTo(X + 76, 376); x.lineTo(X + 92, 350); x.quadraticCurveTo(X + 125, 338, X + 158, 350); x.lineTo(X + 176, 376); x.fill(); for (const k of [58, 178]) { x.beginPath(); x.arc(X + k, 420, 21, 0, 7); x.fillStyle = '#0a0a0a'; x.fill(); x.beginPath(); x.arc(X + k, 420, 11, 0, 7); x.fillStyle = '#999'; x.fill(); }
      if (i === 3) { x.fillStyle = '#fff'; for (const [a, b, r] of [[70, 300, 16], [180, 320, 11], [120, 270, 9]]) { x.beginPath(); for (let k = 0; k < 8; k++) x.lineTo(X + a + Math.cos(k * Math.PI / 4) * (k % 2 ? r * .3 : r), b + Math.sin(k * Math.PI / 4) * (k % 2 ? r * .3 : r)); x.fill(); } }
      x.fillStyle = '#b98645'; x.fillRect(X, 480, 232, 76); x.fillStyle = '#120d08'; x.font = '800 27px "Zen Kaku Gothic New",sans-serif'; t.split('|').forEach((s, k) => x.fillText(s, X + 12, 513 + k * 31));
    });
    x.fillStyle = gold; x.font = '700 62px "Zen Kaku Gothic New",sans-serif'; x.fillText('096-713-8456', 34, 636); x.fillStyle = '#eee'; x.font = '600 30px "Zen Kaku Gothic New",sans-serif'; x.fillText('Book on Telegram', 480, 632);
  });
}

// サムライバイク（白い三輪・アルミの荷台・青いホイールに赤いスポーク）
function samuraiBike(logo) {
  const o = new THREE.Group(), b = new THREE.Group(); o.add(b); const g = new Geo(), W = C(0xe9ebee), K = C(0x0d0d0f), AL = C(0xb3b7bc), ST = C(0x3a3c40);
  const a = (geo, m, c) => g.add(geo, m, c);
  // 荷台
  a(rbox(1.36, 1.4, 2.12, .06), M4(0, 1.52, -.7), C(0xc4c8cc));
  for (const y of [.84, 2.21]) for (const x of [.69, -.69]) a(new THREE.BoxGeometry(.05, .07, 2.18), M4(x, y, -.7), AL);
  for (const z of [.36, -1.76]) for (const x of [.69, -.69]) a(new THREE.BoxGeometry(.06, 1.42, .06), M4(x, 1.52, z), AL);
  for (const z of [.37, -1.78]) for (const y of [.84, 2.21]) a(new THREE.BoxGeometry(1.4, .07, .05), M4(0, y, z), AL);
  for (const y of [1.0, 2.05]) for (const x of [.5, -.5]) a(rbox(.09, .14, .05), M4(x, y, -1.8), ST);
  a(new THREE.BoxGeometry(1.2, .1, 3.0), M4(0, .7, -.2), ST); a(new THREE.BoxGeometry(1.3, .12, .1), M4(0, .58, -1.72), ST);
  // 運転席
  const nose = surf((u, v) => { const y = lerp(.42, 1.2, u), t = lerp(-1, 1, v), w = lerp(.5, .56, u), k = Math.pow(1 - Math.pow(Math.abs(t), 3.2), .5); return [t * w, y, .98 + (lerp(.42, .32, u) + .04 * Math.sin(u * 3)) * k]; }, 0, 1, 0, 1, 14, 24, 0, [0, .8, .5]);
  a(nose, null, W); a(rbox(1.12, .1, .5), M4(0, 1.2, 1.06), W); a(rbox(1.1, .08, 1.2), M4(0, .46, .85), W);
  for (const x of [.53, -.53]) { a(rbox(.06, .42, .5), M4(x, .64, .98), W); a(new THREE.BoxGeometry(.055, .82, .055), M4(x, 1.55, 1.13, -.33), W); a(new THREE.BoxGeometry(.05, 1.1, .05), M4(x, 1.36, .44), K); a(rbox(.1, .2, .06), M4(x * 1.27, 1.42, 1.16), K); a(new THREE.BoxGeometry(.14, .02, .02), M4(x * 1.13, 1.4, 1.14), K); }
  a(rbox(1.18, .1, 1.0, .3), M4(0, 1.95, .72, .03), W); a(rbox(1.2, .09, .96, .2), M4(0, 1.88, .72, .03), K);
  a(rbox(.62, .1, .06), M4(0, .98, 1.36, -.1), K); a(rbox(.2, .2, .06), M4(.4, .9, 1.28, -.05, .5), K); a(rbox(.2, .2, .06), M4(-.4, .9, 1.28, -.05, -.5), K);
  // 座席（赤と青）と運転する人
  a(rbox(.9, .34, .42), M4(0, .66, .62), K); a(rbox(.98, .1, .5), M4(0, .88, .62), C(0xa3161c)); a(rbox(.7, .11, .4), M4(0, .892, .62), C(0x1d3a9c));
  const skin = C(0x8a5a3a), shirt = C(0x111113);
  a(rbox(.44, .56, .26, .5), M4(0, 1.2, .62, .06), shirt); a(new THREE.SphereGeometry(.115, 18, 14), M4(0, 1.62, .67, 0, 0, 0, 1, 1.15, 1.05), skin); a(cyl(.05, .12, 10), M4(0, 1.5, .64), skin);
  a(new THREE.SphereGeometry(.13, 18, 10, 0, 7, 0, 1.5), M4(0, 1.645, .665), shirt); a(rbox(.17, .02, .15), M4(0, 1.66, .8, .12), shirt);
  for (const x of [1, -1]) { a(rbox(.1, .1, .36, .6), M4(x * .25, 1.24, .8, .35, -x * .12), shirt); a(rbox(.075, .075, .26, .6), M4(x * .25, 1.17, 1.0, .1), skin); a(rbox(.15, .15, .42, .6), M4(x * .13, .92, .84, .1), C(0x1a1b20)); a(rbox(.12, .4, .13, .6), M4(x * .13, .7, 1.02), C(0x1a1b20)); }
  a(new THREE.BoxGeometry(.66, .035, .035), M4(0, 1.13, 1.1), K);
  // 後輪の泥よけ
  for (const x of [.56, -.56]) a(surf((u, v) => { const t = lerp(.15, Math.PI - .15, u); return [x + lerp(-.13, .13, v), .3 + Math.sin(t) * .4, -.72 + Math.cos(t) * .42]; }, 0, 1, 0, 1, 14, 2, 0, [x, .3, -.72]), null, C(0x232427));
  const vm = mat({ vertexColors: true, roughness: .3, metalness: .15, side: THREE.DoubleSide }); b.add(g.mesh(vm));
  // 前輪
  const wheel = (c1, c2) => { const w = new Geo(); w.add(wheelX(.3, .15), null, C(0x0b0b0c)); w.add(cyl(.2, .1, 26), M4(0, 0, 0, 0, 0, Math.PI / 2), c1); for (let i = 0; i < 6; i++) for (const x of [.055, -.055]) w.add(rbox(.02, .15, .06, .4), M4(x, 0, 0, i * Math.PI / 3).multiply(M4(0, .11, 0)), c2); w.add(cyl(.045, .15, 12), M4(0, 0, 0, 0, 0, Math.PI / 2), c2); return w.mesh(MATS.vc); };
  const fr = new THREE.Group(); fr.position.set(0, .3, 1.42); const fw = wheel(C(0x55585c), C(0x9a9da2)); fr.add(fw);
  const fg = new Geo(); fg.add(surf((u, v) => { const t = lerp(-.25, Math.PI * .86, u), q = lerp(-1, 1, v); return [q * .13, Math.sin(t) * (.37 - .04 * q * q), Math.cos(t) * (.4 - .04 * q * q)]; }, 0, 1, 0, 1, 20, 8, 0, [0, 0, 0]), null, W); fr.add(fg.mesh(vm)); b.add(fr);
  const rear = []; for (const x of [.56, -.56]) { const w = wheel(C(0x1b2fd0), C(0xd01f2a)); w.position.set(x, .3, -.72); b.add(w); rear.push(w); }
  // 広告パネル
  const pt = panelTex(logo), bt = panelTex(logo, true), pm = t => mat({ map: t, roughness: .35, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .32 });
  const side = new THREE.PlaneGeometry(1.94, 1.27); for (const x of [1, -1]) { const p = new THREE.Mesh(side, pm(pt)); p.position.set(x * .692, 1.525, -.7); p.rotation.y = x * Math.PI / 2; b.add(p); }
  const bk = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.2), pm(bt)); bk.position.set(0, 1.525, -1.772); bk.rotation.y = Math.PI; b.add(bk);
  // 窓・灯り
  const ws = new THREE.Mesh(surf((u, v) => [lerp(-.5, .5, v), lerp(1.22, 1.88, u), lerp(1.34, 1.06, u) - .06 * Math.pow(lerp(-1, 1, v), 2)], 0, 1, 0, 1, 6, 10, 0, [0, 1.5, .6]), new THREE.MeshStandardMaterial({ color: C(0x20262c), roughness: .04, metalness: .3, transparent: true, opacity: .38, side: THREE.DoubleSide, envMapIntensity: 1.6 })); b.add(ws);
  const L = (geo, m, x, y, z) => { const k = new THREE.Mesh(geo, m); k.position.set(x, y, z); b.add(k); return k; };
  const disc = new THREE.SphereGeometry(.075, 16, 12); disc.scale(1, 1, .5); for (const x of [.4, -.4]) L(disc, MATS.head, x, .9, 1.315);
  for (const x of [.47, -.47]) L(rbox(.13, .06, .06, .4), MATS.amber, x, 1.1, 1.24);
  const tail = [.56, -.56].map(x => L(rbox(.16, .1, .05, .4), MATS.tail, x, .72, -1.79));
  o.userData = { b, fr, fw, rear, tail, L: 3.5, W: 1.4 }; o.scale.setScalar(1.12); return o;
}

// バイクとトゥクトゥク（街の交通）
function moto(col) {
  const g = new Geo(), c = C(col), K = C(0x101012), skin = C(0x8a5a3a), sh = C(pick([0xc8ccd2, 0x2d4a78, 0x7c2430, 0xd8a43a, 0x2f6b52])), o = new THREE.Group();
  for (const z of [.62, -.6]) g.add(wheelX(.29, .1), M4(0, .29, z), K);
  g.add(rbox(.2, .3, .95, .6), M4(0, .56, -.2), c); g.add(rbox(.26, .1, .7, .5), M4(0, .76, -.25), K); g.add(rbox(.3, .62, .1, .6), M4(0, .7, .44, -.3), c); g.add(rbox(.62, .04, .04), M4(0, 1.05, .4), K);
  g.add(rbox(.38, .56, .24, .6), M4(0, 1.1, -.14, .1), sh); g.add(new THREE.SphereGeometry(.15, 16, 12), M4(0, 1.56, -.08), C(pick([0x14161c, 0xd9dde2, 0xb0272b]))); g.add(rbox(.2, .09, .04, .5), M4(0, 1.55, .055), C(0x0a0c10));
  for (const x of [1, -1]) { g.add(rbox(.09, .09, .5, .6), M4(x * .24, 1.16, .14, .28), sh); g.add(rbox(.13, .13, .44, .6), M4(x * .13, .83, .04), C(0x23252c)); g.add(rbox(.1, .42, .11, .6), M4(x * .15, .6, .24), C(0x23252c)); }
  o.add(g.mesh(MATS.vc)); const h = new THREE.Mesh(rbox(.14, .1, .05, .5), MATS.head); h.position.set(0, .88, .5); o.add(h); const t = new THREE.Mesh(rbox(.14, .06, .05, .5), MATS.tail); t.position.set(0, .68, -.7); o.add(t);
  o.userData = { L: 1.9, W: .7 }; return o;
}
function tuktuk(col) {
  const g = new Geo(), c = C(col), K = C(0x101012), o = new THREE.Group();
  g.add(wheelX(.27, .13), M4(0, .27, 1.05), K); for (const x of [.55, -.55]) g.add(wheelX(.27, .13), M4(x, .27, -.75), K);
  g.add(surf((u, v) => { const y = lerp(.4, 1.12, u), t = lerp(-1, 1, v); return [t * .56, y, .72 + .5 * Math.pow(1 - Math.abs(t) ** 3, .5) - u * .06]; }, 0, 1, 0, 1, 10, 18, 0, [0, .8, .2]), null, c);
  g.add(rbox(1.24, .62, 1.5, .3), M4(0, .68, -.62), c); g.add(rbox(1.22, .12, 2.1, .3), M4(0, 1.76, -.25), c); g.add(rbox(1.2, .5, .06), M4(0, 1.35, -1.32), K);
  for (const x of [.55, -.55]) for (const [z, r] of [[.95, -.25], [-.1, 0], [-1.25, 0]]) g.add(new THREE.BoxGeometry(.045, .85, .045), M4(x, 1.35, z, r), K);
  g.add(rbox(.4, .55, .24, .6), M4(0, 1.15, .3), C(0x5d6a7a)); g.add(new THREE.SphereGeometry(.12, 14, 12), M4(0, 1.55, .32), C(0x7d5236));
  const m = g.mesh(mat({ vertexColors: true, roughness: .35, metalness: .1, side: THREE.DoubleSide })); o.add(m);
  for (const x of [.36, -.36]) { const h = new THREE.Mesh(new THREE.SphereGeometry(.07, 10, 8), MATS.head); h.position.set(x, .8, 1.1); o.add(h); const t = new THREE.Mesh(rbox(.14, .08, .05, .5), MATS.tail); t.position.set(x * 1.4, .6, -1.38); o.add(t); }
  o.userData = { L: 2.8, W: 1.3 }; return o;
}
