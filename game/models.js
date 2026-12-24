'use strict';
// 車両の形。すべて前が +Z・地面が y=0
const sm = t => t * t * (3 - 2 * t);
const _pc = new WeakMap();
function key(l, x) { // 行きすぎない、なめらかな曲線
  let d = _pc.get(l); const n = l.length;
  if (!d) { const h = [], s = []; for (let i = 0; i < n - 1; i++) { h.push(l[i + 1][0] - l[i][0]); s.push((l[i + 1][1] - l[i][1]) / h[i]); } d = l.map((_, i) => i === 0 ? s[0] : i === n - 1 ? s[n - 2] : s[i - 1] * s[i] <= 0 ? 0 : 3 * (h[i - 1] + h[i]) / ((2 * h[i] + h[i - 1]) / s[i - 1] + (h[i] + 2 * h[i - 1]) / s[i])); _pc.set(l, d); }
  if (x <= l[0][0]) return l[0][1]; if (x >= l[n - 1][0]) return l[n - 1][1]; let i = 1; while (x > l[i][0]) i++; i--;
  const h = l[i + 1][0] - l[i][0], t = (x - l[i][0]) / h, a = t * t, b = a * t; return (2 * b - 3 * a + 1) * l[i][1] + (b - 2 * a + t) * h * d[i] + (3 * a - 2 * b) * l[i + 1][1] + (b - a) * h * d[i + 1];
}
const sgp = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e);

// f(u,v)→[x,y,z] の面をつくる。off は外側へのずらし
let LQ = 1; // 形の細かさ（遠くや台数の多い車は粗くする）
function surf(f, u0, u1, v0, v1, nu, nv, off = 0, center = [0, .7, 0], closed = false) {
  if (LQ < 1) { nu = Math.max(1, Math.ceil(nu * LQ)); nv = Math.max(1, Math.ceil(nv * LQ)); }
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
let RB = [14, 28]; // 角の丸い箱の細かさ（遠くの物は粗くする）
function rbox(w, h, d, e = .22) {
  return surf((u, v) => { const cu = Math.cos(u), su = Math.sin(u); return [sgp(cu, e) * sgp(Math.cos(v), e) * w / 2, sgp(su, e) * h / 2, sgp(cu, e) * sgp(Math.sin(v), e) * d / 2]; }, -Math.PI / 2, Math.PI / 2, 0, Math.PI * 2, ...RB, 0, [0, 0, 0], true);
}
const cyl = (r, h, n = 24, r2 = r) => new THREE.CylinderGeometry(r2, r, h, LQ < 1 ? Math.max(8, Math.round(n * .45)) : n);
const wheelX = (r, w) => { const g = new THREE.TorusGeometry(r - w * .42, w * .5, 10, 26); g.scale(1, 1, 1.05); g.rotateY(Math.PI / 2); return g; };

const SPEC = {
  suv: { L: 4.7, W: 1.92, yb: .34, wr: .385, wz: 1.42, top: [[-1, .98], [-.9, 1.09], [-.2, 1.1], [.36, 1.09], [.8, 1.03], [.95, .95], [1, .9]], gz: [-2.2, 1.12], H: 1.72, gw: .84, prof: [[0, .1], [.1, .9], [.2, .98], [.48, 1.02], [.66, .95], [1, 0]], roof: [.09, .71], bp: [.24, .29, .50, .55], gr: [.40, .60], ly: .10 },
  sedan: { L: 4.72, W: 1.84, yb: .27, wr: .35, wz: 1.42, top: [[-1, .88], [-.9, .99], [-.5, .98], [.25, .93], [.75, .83], [.94, .74], [1, .7]], gz: [-1.92, 1.16], H: 1.43, gw: .83, prof: [[0, 0], [.28, .88], [.44, 1], [.6, .97], [1, 0]], roof: [.25, .66], bp: [.235, .275, .47, .51], gr: [.40, .50], ly: .085 },
  van: { L: 4.85, W: 1.86, yb: .32, wr: .34, wz: 1.5, top: [[-1, 1], [-.9, 1.08], [.45, 1.08], [.8, 1.02], [.95, .92], [1, .86]], gz: [-2.32, 1.72], H: 1.96, gw: .86, prof: [[0, .3], [.03, .86], [.09, .98], [.3, 1], [.68, .98], [.78, .88], [1, 0]], roof: [.06, .76], bp: [.24, .29, .50, .55], gr: [.40, .56], ly: .10 },
  hatch: { L: 3.95, W: 1.72, yb: .28, wr: .32, wz: 1.22, top: [[-1, .9], [-.9, .99], [-.2, .99], [.4, .95], [.8, .87], [.95, .79], [1, .75]], gz: [-1.86, 1.14], H: 1.5, gw: .82, prof: [[0, .1], [.12, .88], [.26, .99], [.55, 1.01], [.7, .95], [1, 0]], roof: [.13, .71], bp: [.25, .3, .5, .55], gr: [.34, .48], ly: .09 },
};
// 断面（下の中央→横→上の中央）。横の張り出しと、折り目の線をここで決める
const SX = [[0, 0], [.1, .88], [.15, .955], [.2, .972], [.36, .962], [.54, .984], [.62, 1], [.65, .988], [.76, .966], [.81, .945], [.86, .88], [1, 0]], SY = [[0, 0], [.1, 0], [.15, .045], [.2, .12], [.36, .38], [.54, .66], [.62, .765], [.65, .80], [.76, .93], [.81, .975], [.86, .995], [1, 1]];
function mirrorX(g) { const o = g.clone(), p = o.attributes.position.array, n = o.attributes.normal.array, I = o.index.array; for (let i = 0; i < p.length; i += 3) { p[i] *= -1; n[i] *= -1; } for (let i = 0; i < I.length; i += 3) { const t = I[i]; I[i] = I[i + 1]; I[i + 1] = t; } return o; }
function carWheel(r, w, B, M) { // 外側が +X。タイヤ・ホイール・ブレーキ
  const lathe = (p, n = LQ < 1 ? 14 : 34) => { const g = new THREE.LatheGeometry(p.map(q => new THREE.Vector2(q[0], q[1])), n); g.rotateZ(-Math.PI / 2); return g; }, h = w / 2, R = r * .75, K = C(0x0a0a0b), AL = C(0xc3c7cc);
  B.add(lathe([[R, -h], [r * .93, -h], [r, -h * .72], [r, h * .72], [r * .985, h * .86], [r * .93, h], [r * .84, h * 1.04], [R, h * .9]]), null, K);
  M.add(lathe([[R * .93, -h * .5], [R * .95, h * .5], [R, h * .86], [R * 1.03, h * .95], [R * 1.03, h * .8]]), null, AL);
  B.add(cyl(R * .95, .01, 28), M4(-h * .35, 0, 0, 0, 0, Math.PI / 2), C(0x050506)); M.add(cyl(R * .66, .02, 28), M4(-h * .1, 0, 0, 0, 0, Math.PI / 2), C(0x6a6c70)); B.add(rbox(.05, .16, .1), M4(0, R * .1, R * .56), C(0xa3161c));
  for (let i = 0; i < 5; i++) for (const s of [1, -1]) { const g = new THREE.BoxGeometry(.03, R * .8, .042, 1, LQ < 1 ? 1 : 3, 1), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const y = p.getY(k) / (R * .8) + .5; p.setX(k, p.getX(k) - .02 * Math.sin(y * 3)); p.setZ(k, p.getZ(k) * (1.25 - .4 * y)); } g.computeVertexNormals(); M.add(g, M4(h * .74, 0, 0, i * Math.PI * .4).multiply(M4(0, R * .54, s * .045, s * .1)), AL); }
  M.add(cyl(R * .2, .05, 20, R * .15), M4(h * .74, 0, 0, 0, 0, -Math.PI / 2), AL); B.add(cyl(R * .1, .02, 14), M4(h * .74 + .028, 0, 0, 0, 0, -Math.PI / 2), K);
}
function carShape(k) {
  const q = SPEC[k], D = Math.PI / 180, PI = Math.PI, Lh = q.L / 2, top = s => key(q.top, s);
  const body = (s, t) => {
    let sg = 1; if (t > 1) { t = 2 - t; sg = -1; } const as = Math.min(1, Math.abs(s)), e = Math.pow(Math.max(0, 1 - Math.pow(as, 24)), .3), yt = top(s), yb = q.yb + .1 * as ** 8, w = q.W / 2 * (1 - .09 * as ** 4), fx = key(SX, t), yc = lerp(yb, yt, .45);
    const x = sg * fx * w * lerp(.9, 1, e) * e, y = yc + (yb + key(SY, t) * (yt - yb) + (t > .8 ? .055 * (1 - fx * fx) : 0) - yc) * e, b = clamp((as - .5) / .5, 0, 1); return [x, y, s * Lh - Math.sign(s) * (s > 0 ? .24 : .15) * (x / q.W * 2) ** 2 * b * b * (3 - 2 * b) - Math.sign(s) * .07 * b ** 4 * (y - yb) / (yt - yb)];
  };
  const gh = (t, a) => {
    const z = lerp(q.gz[0], q.gz[1], t), yb = top(z / Lh) - .12, H = yb + (q.H - yb) * key(q.prof, t), c = Math.cos(a), n = Math.max(0, Math.sin(a)), py = Math.pow(n, .34);
    return [sgp(c, .34) * q.W / 2 * q.gw * 1.1 * (1 - .24 * py * (H - yb) / .75), yb + py * (H - yb), z];
  };
  const bodyG = surf((u, t) => body(Math.sin(u * PI / 2), t), -.9999, .9999, 0, 2, 64, 56, 0, [0, .7, 0], true), gc = [0, 1, 0];
  const paint = [bodyG, surf(gh, q.roof[0], q.roof[1], 47 * D, 133 * D, 18, 16, .012, gc)], A = (m, a, b) => m ? [PI - b * D, PI - a * D] : [a * D, b * D];
  for (const m of [0, 1]) {
    paint.push(surf(gh, q.bp[0] - .012, q.bp[1] - .012, ...A(m, 0, 50), 2, 10, .008, gc)); paint.push(surf(gh, .645, .985, ...A(m, 38, 49), 14, 4, .012, gc)); paint.push(surf(gh, .01, q.roof[0] + .02, ...A(m, k === 'sedan' ? 30 : 34, 52), 8, 6, .012, gc));
  }
  const glass = surf(gh, 0, 1, 0, PI, 40, 32, 0, gc);
  // 車体の面に沿わせて部品を貼る（向き th から当てた所に置く）
  const RC = new THREE.Raycaster(), tm = new THREE.Mesh(bodyG, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })); let lastP = [0, .6, 0];
  const at = (d, o) => { RC.set(o.addScaledVector(d, 5), d.clone().negate()); const h = RC.intersectObject(tm)[0]; if (h) lastP = h.point.toArray(); return lastP; };
  const pan = (th, f, nu, nv, off) => { const d = V(Math.sin(th), 0, Math.cos(th)), r = V(d.z, 0, -d.x); return surf((u, v) => { const [a, y] = f(u, v), p = at(d, r.clone().multiplyScalar(a).setY(y)); return [p[0] + d.x * off, p[1], p[2] + d.z * off]; }, 0, 1, 0, 1, nu, nv, 0, [0, .6, 0]); };
  const up = (f, nu, nv, off) => { const d = V(0, 1, 0); return surf((u, v) => { const [x, z] = f(u, v), p = at(d, V(x, 0, z)); return [p[0], p[1] + off, p[2]]; }, 0, 1, 0, 1, nu, nv, 0, [0, .3, 0]); };
  const black = new Geo(), metal = new Geo(), lamp = [], tail = [], K = C(0x08080a), CH = C(0xcfd3d8), TR = C(0x17181b), both = (G, g, c) => { G.add(g, null, c); G.add(mirrorX(g), null, c); };
  const W2 = q.W / 2, yT = top(1), rect = (x0, x1, y0, y1, r = .25) => (u, v) => { const a = u * 2 - 1, b = v * 2 - 1, sq = 1 - r * Math.abs(b) ** 3 * .35; return [lerp(x0, x1, (a * sq + 1) / 2), lerp(y0, y1, v)]; };
  // 前：グリル・下の口・ナンバー
  const g0 = q.yb + (yT - q.yb) * q.gr[0], g1 = yT - .055, gw = W2 * (k === 'suv' ? .56 : .5);
  metal.add(pan(0, rect(-gw - .022, gw + .022, g0 - .022, g1 + .02, 1), 16, 4, .006), null, CH); black.add(pan(0, rect(-gw, gw, g0, g1, 1), 16, 4, .012), null, K);
  const bars = k === 'suv' ? 4 : 3; for (let i = 0; i < bars; i++) { const y = lerp(g0, g1, (i + .6) / bars); metal.add(pan(0, rect(-gw * .96, gw * .96, y - .005, y + .005), 14, 1, .022), null, C(0x8d9196)); }
  metal.add(cyl(.045, .02, 22), M4(0, lerp(g0, g1, .62), Lh + .0, Math.PI / 2), CH);
  black.add(pan(0, rect(-W2 * .62, W2 * .62, q.yb + .08, q.yb + (yT - q.yb) * .27, .8), 16, 3, .01), null, K); both(black, pan(.45, (u, v) => { const x = lerp(W2 * .66, W2 * .8, u), z = Lh - .2; return [x * Math.cos(.45) - z * Math.sin(.45), lerp(q.yb + .1, q.yb + .22 + u * .03, v)]; }, 6, 3, .008), K);
  metal.add(pan(0, rect(-W2 * .58, W2 * .58, q.yb + .085, q.yb + .098), 14, 1, .02), null, C(0x9a9ea3));
  black.add(rbox(.47, .14, .02, .1), M4(0, q.yb + (yT - q.yb) * .29, Lh + .008), K);
  // 灯り：角に回り込む形
  const th = .72, ca = Math.cos(th), sa = Math.sin(th), xi = W2 * .55, zi = Lh - .24 * .3 - .03, xo = W2 * .93, zo = Lh - .52, a0 = xi * ca - zi * sa, a1 = xo * ca - zo * sa, ly = yT - q.ly;
  const lf = e => (u, v) => { const h = lerp(.03, .062, u) + e; return [lerp(a0 - e, a1 + e, u), ly + .05 * u * u + lerp(-h, h, v)]; };
  both(black, pan(th, lf(.012), 14, 5, .005), K); const lg = pan(th, lf(0), 16, 6, .012); lamp.push(lg, mirrorX(lg));
  const ty = top(-1) - .1, tx0 = W2 * .42, tz0 = Lh - .05, tx1 = W2 * .94, tz1 = Lh - .42, b0 = tx0 * ca - tz0 * sa, b1 = tx1 * ca - tz1 * sa, tth = PI - th; // 後ろ右：r=(cos,0,-sin) なので符号が変わる
  const tf = e => (u, v) => { const h = lerp(.035, .058, u) + e; return [-lerp(b0 - e, b1 + e, u), ty + .03 * u + lerp(-h, h, v)]; };
  both(black, pan(tth, tf(.01), 12, 4, .005), K); const tg = pan(tth, tf(0), 14, 5, .012); tail.push(tg, mirrorX(tg)); tail.push(pan(PI, rect(-tx0 * 1.02, tx0 * 1.02, ty - .009, ty + .009), 12, 1, .014));
  black.add(pan(PI, rect(-W2 * .7, W2 * .7, q.yb + .08, q.yb + .24, .7), 14, 3, .008), null, TR); for (const s of [1, -1]) metal.add(cyl(.04, .08, 16), M4(s * W2 * .52, q.yb + .12, -Lh + .02, Math.PI / 2), CH);
  black.add(rbox(.47, .14, .02, .1), M4(0, lerp(q.yb, ty, .6), -Lh - .0), K); black.add(pan(PI, rect(-W2 * .72, W2 * .72, ty - .125, ty - .121), 12, 1, .004), null, K);
  // 横：ドアの線・裾・取っ手・窓のふち・ミラー
  const sx = (z, y) => at(V(1, 0, 0), V(0, y, z))[0], line = (z0, z1, y0, y1) => pan(PI / 2, (u, v) => { const z = lerp(z0, z1, v) + (z1 > z0 ? .05 : -.05) * Math.sin(v * 3) * 0; return [-(z + (u - .5) * .009), lerp(y0, y1, v)]; }, 1, 9, .003);
  for (const [z0, z1] of [[.98, .9], [-.02, -.05], [-.84, -.98]]) both(black, line(z0, z1, q.yb + .13, top(z1 / Lh) - .035), K);
  both(black, pan(PI / 2, (u, v) => [-lerp(-q.wz + q.wr + .07, q.wz - q.wr - .07, u), lerp(q.yb + .03, q.yb + (k === 'suv' ? .13 : .075), v)], 12, 2, .012), TR); both(metal, pan(PI / 2, (u, v) => [-lerp(-q.wz + q.wr + .1, q.wz - q.wr - .1, u), q.yb + (k === 'suv' ? .14 : .085) + v * .01], 12, 1, .013), CH);
  for (const z of [.18, -.72]) { const y = top(z / Lh) - .145, x = sx(z, y); both(metal, (() => { const g = rbox(.028, .026, .2, .5); g.applyMatrix4(M4(x + .014, y, z)); return g; })(), CH); }
  const wst = (y0, y1, t0, t1) => surf((u, v) => { const t = lerp(t0, t1, u), z = lerp(q.gz[0], q.gz[1], t), yb = top(z / Lh) - .12, H = yb + (q.H - yb) * key(q.prof, t), py = clamp((top(z / Lh) + lerp(y0, y1, v) - yb) / Math.max(.05, H - yb), 0, .96); return gh(t, Math.asin(Math.pow(py, 1 / .34))); }, 0, 1, 0, 1, 26, 1, .014, gc);
  both(metal, wst(-.004, .014, k === 'sedan' ? .16 : .1, .84), CH); for (const m of [0, 1]) black.add(surf(gh, q.bp[2], q.bp[3], ...A(m, 0, 47), 1, 8, .006, gc), null, K);
  for (const s of [1, -1]) { const my = top(.33) + .1, mx = s * (W2 + .06); black.add(rbox(.2, .04, .06, .5), M4(s * (W2 - .06), my - .07, .8, 0, s * .2), K); const c = rbox(.21, .135, .13, .55); c.applyMatrix4(M4(mx, my, .78, 0, s * .22)); paint.push(c); black.add(rbox(.17, .1, .01, .4), M4(mx - s * .012, my, .712, 0, s * .22), C(0x3a4048)); }
  { const zz = .68 * Lh; both(black, up((u, v) => [lerp(W2 * .66, W2 * .74, v) + (u - .5) * .008, lerp(Lh * .93, q.gz[1] * .98, v)], 1, 12, .003), K); black.add(up((u, v) => [lerp(-W2 * .66, W2 * .66, u), Lh * .93 + v * .008], 14, 1, .003), null, K); }
  if (k === 'suv') for (const s of [1, -1]) { metal.add(rbox(.035, .035, 1.5, .4), M4(s * .56, q.H + .02, -.75, .01), CH); for (const z of [-.05, -1.4]) black.add(rbox(.035, .05, .08), M4(s * .56, q.H - .005, z), K); }
  black.add(rbox(.03, .07, .16, .7), M4(0, q.H + .015, lerp(q.gz[0], q.gz[1], q.roof[0] + .08), .1), K);
  // 足まわり
  const wb = new Geo(), wm = new Geo(); carWheel(q.wr, .22, wb, wm); const WB = wb.build(), WM = wm.build(), one = new THREE.Color(1, 1, 1);
  const put = (G, src, mm) => { const g = src.clone().applyMatrix4(mm), p = g.attributes; for (const [a, b] of [[G.p, p.position], [G.n, p.normal], [G.u, p.uv], [G.c, p.color]]) for (let i = 0; i < b.array.length; i++) a.push(b.array[i]); };
  for (const z of [1, -1]) for (const x of [1, -1]) {
    const M = M4(x * (W2 - .125), q.wr, z * q.wz, 0, x > 0 ? 0 : PI); put(black, WB, M); put(metal, WM, M); black.add(cyl(q.wr + .085, .34, 26), M4(x * (W2 - .34), q.wr + .03, z * q.wz, 0, 0, PI / 2), C(0x020203));
    const lip = surf((u, v) => { const a = lerp(-.12, PI + .12, u), r = q.wr + .058 + v * (k === 'suv' ? .05 : .014), y = q.wr - .06 + Math.sin(a) * r, zz = z * q.wz + Math.cos(a) * r; return [sx(zz, Math.max(y, q.yb + .06)) + (v < .5 ? .004 : .009), y, zz]; }, 0, 1, 0, 1, 24, 1, 0, [0, .5, z * q.wz]); black.add(x > 0 ? lip : mirrorX(lip), null, k === 'suv' ? TR : K);
  }
  return { q, paint: mergeG(paint), glass, lamp: mergeG(lamp), tail: mergeG(tail), dark: black.build(), wheels: metal.build() };
}
function mergeG(l) { const g = new Geo(), w = new THREE.Color(1, 1, 1); l.forEach(x => g.add(x, null, w)); return g.build(); }
const _shapes = {}; const shape = k => _shapes[k] || (_shapes[k] = carShape(k));

// 路上に並ぶ車：車体（色を変えられる）と、それ以外を1つにまとめた軽い形
function shapeLo(k) {
  const o = RB; RB = [4, 6]; LQ = touch ? .32 : .4; const s = carShape(k); RB = o; LQ = 1; const g = new Geo(), put = x => { const a = x.attributes; for (const [t, b] of [[g.p, a.position], [g.n, a.normal], [g.u, a.uv], [g.c, a.color]]) for (let i = 0; i < b.array.length; i++) t.push(b.array[i]); };
  put(s.dark); put(s.wheels); g.add(s.glass, null, C(0x10151b)); g.add(s.lamp, null, C(0xdfe6ec)); g.add(s.tail, null, C(0x8e1412)); return { q: s.q, paint: s.paint, rest: g.build() };
}
const MATS = {};
function initMats() {
  MATS.loRest = mat({ vertexColors: true, roughness: .24, metalness: .35, envMapIntensity: 1.1 });
  MATS.dark = mat({ vertexColors: true, roughness: .42, metalness: .1 }); MATS.metal = mat({ vertexColors: true, roughness: .22, metalness: .9, envMapIntensity: 1.5 });
  // ライトの中身：暗い器・光る線・丸いレンズ
  const lt = canvasTex(512, 160, (x, w, h) => { x.fillStyle = '#14161a'; x.fillRect(0, 0, w, h); x.fillStyle = '#2b2f36'; for (let i = 0; i < 9; i++) x.fillRect(i * 60, 0, 3, h); x.lineCap = 'round'; x.strokeStyle = '#fff'; x.lineWidth = 15; x.beginPath(); x.moveTo(14, h - 18); x.lineTo(w - 40, h - 20); x.lineTo(w - 16, 26); x.stroke(); for (const [cx, r] of [[150, 40], [280, 42], [400, 36]]) { const g = x.createRadialGradient(cx, 66, 3, cx, 66, r); g.addColorStop(0, '#fff'); g.addColorStop(.45, '#e8eef6'); g.addColorStop(.62, '#4a525e'); g.addColorStop(.85, '#a9b2bd'); g.addColorStop(1, '#14161a'); x.fillStyle = g; x.beginPath(); x.arc(cx, 66, r, 0, 7); x.fill(); } }); MATS.lampTex = lt;
  const tt = canvasTex(256, 96, (x, w, h) => { x.fillStyle = '#4a0b0c'; x.fillRect(0, 0, w, h); x.strokeStyle = '#ff5a4c'; x.lineWidth = 12; x.strokeRect(10, 14, w - 20, h - 28); x.fillStyle = '#ff7868'; x.fillRect(24, h / 2 - 6, w - 48, 12); });
  MATS.headT = new THREE.MeshBasicMaterial({ map: lt, color: new THREE.Color(3.6, 3.3, 2.8) }); MATS.tailT = new THREE.MeshBasicMaterial({ map: tt, color: new THREE.Color(2.2, 1.2, 1.2) });
  // 車の下の影
  const bt = canvasTex(128, 128, (x, w, h) => { const d = x.createImageData(w, h); for (let i = 0; i < w * h; i++) { const a = Math.max(0, Math.abs(i % w / w - .5) - .2) / .3, b = Math.max(0, Math.abs((i / w | 0) / h - .5) - .26) / .24, v = Math.max(0, 1 - Math.hypot(a, b)); d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = 255 * v * v * (3 - 2 * v); d.data[i * 4 + 3] = 255; } x.putImageData(d, 0, 0); }, false); MATS.blob = new THREE.MeshBasicMaterial({ color: 0x000000, alphaMap: bt, transparent: true, opacity: .8, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 });
  // 白いナンバープレート（架空）
  MATS.plate = mat({ map: canvasTex(256, 72, (x, w, h) => { x.fillStyle = '#f3f3ee'; x.fillRect(0, 0, w, h); x.strokeStyle = '#1d3c8c'; x.lineWidth = 5; x.strokeRect(4, 4, w - 8, h - 8); x.fillStyle = '#1d3c8c'; x.font = '700 46px Arial,sans-serif'; x.textAlign = 'center'; x.fillText('SHINE', w / 2, 53); }), roughness: .5 });
  MATS.glassT = mat({ color: C(0x08090c), roughness: .06, metalness: .5, envMapIntensity: 1.3 });
  MATS.head = new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 4.4, 3.4) });
  MATS.tail = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, .05, .04) });
  MATS.brake = new THREE.MeshBasicMaterial({ color: new THREE.Color(7, .16, .1) });
  MATS.amber = new THREE.MeshBasicMaterial({ color: new THREE.Color(3, .9, .08) });
  MATS.vc = mat({ vertexColors: true, roughness: .45, metalness: .05 }); GLOWS.push([MATS.headT, .3], [MATS.tailT, .4], [MATS.head, .25], [MATS.tail, .35], [MATS.amber, .4]);
}
const blobG = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), plateG = new THREE.PlaneGeometry(.44, .115);
function dress(o, q, y = .012) { const b = new THREE.Mesh(blobG, MATS.blob); b.scale.set(q.W * 1.5, 1, q.L * 1.24); b.position.y = y; b.renderOrder = 1; o.add(b); }
function plates(o, q) { const yT = key(q.top, 1), ty = key(q.top, -1) - .1; for (const f of [1, -1]) { const p = new THREE.Mesh(plateG, MATS.plate); p.position.set(0, f > 0 ? q.yb + (yT - q.yb) * .29 : lerp(q.yb, ty, .6), f * (q.L / 2 + .02)); if (f < 0) p.rotation.y = Math.PI; o.add(p); } }
const archU = q => ({ arch: { value: V(q.wz, -q.wz, q.wr + .06) } });
const paintCache = {};
function trafficCar(k, color) {
  const s = shape(k), o = new THREE.Group(), id = k + color;
  const pm = paintCache[id] || (paintCache[id] = mat({ color: C(color), roughness: .22, metalness: .35, side: THREE.DoubleSide }, { arch: 1, uniforms: archU(s.q) }));
  for (const [g, m] of [[s.paint, pm], [s.glass, MATS.glassT], [s.dark, MATS.dark], [s.wheels, MATS.metal], [s.lamp, MATS.headT], [s.tail, MATS.tailT]]) { const x = new THREE.Mesh(g, m); x.castShadow = g === s.paint || g === s.glass; o.add(x); }
  dress(o, s.q); o.userData = { L: s.q.L, W: s.q.W }; return o;
}

// お客さまの車：汚れのマスクを持つ
class ClientCar {
  constructor(kind, color, target) {
    const s = this.s = shape(kind), q = s.q; this.kind = kind; this.target = target; this.o = new THREE.Group();
    this.cv = document.createElement('canvas'); this.cv.width = this.cv.height = 1024; this.x = this.cv.getContext('2d'); this.x.fillStyle = '#fff'; this.x.fillRect(0, 0, 1024, 1024);
    this.tex = new THREE.CanvasTexture(this.cv); this.tex.flipY = false; this.tex.generateMipmaps = false; this.tex.minFilter = THREE.LinearFilter;
    this.sw = { value: -99 };
    const D = (on, col, min = -9) => ({ dirt: 1, uniforms: { dMap: { value: this.tex }, dOn: { value: on }, dCol: { value: col }, dMin: { value: min }, dSw: this.sw } });
    const bd = D(target.body ? 1 : 0, C(0x85786a)); bd.arch = 1; bd.phys = 1; Object.assign(bd.uniforms, archU(q));
    this.pm = mat({ color: C(color), roughness: .34, metalness: .45, clearcoat: 1, clearcoatRoughness: .03, side: THREE.DoubleSide, envMapIntensity: 1.15 }, bd);
    this.gm = mat({ color: C(0x07090d), roughness: .04, metalness: .55, envMapIntensity: 1.5 }, D(target.glass ? .95 : 0, C(target.body ? 0x8f8375 : 0x8f9396), target.gmin));
    this.lm = mat({ map: MATS.lampTex, emissiveMap: MATS.lampTex, roughness: .04, metalness: .3, emissive: new THREE.Color(1, 1, 1), emissiveIntensity: G.day.value ? .22 : .9, envMapIntensity: 1.6 }, D(target.lamp ? 1 : 0, C(0xb08a2e)));
    const add = (g, m) => { const k = new THREE.Mesh(g, m); k.castShadow = k.receiveShadow = true; this.o.add(k); return k; };
    this.paint = add(s.paint, this.pm); this.glass = add(s.glass, this.gm); this.lamp = add(s.lamp, this.lm); add(s.tail, MATS.tailT); this.dm = MATS.dark.clone(); this.mm = MATS.metal.clone(); for (const [a, b] of [[this.dm, MATS.dark], [this.mm, MATS.metal]]) { a.onBeforeCompile = b.onBeforeCompile; a.customProgramCacheKey = b.customProgramCacheKey; } add(s.dark, this.dm); add(s.wheels, this.mm); dress(this.o, q, .045); plates(this.o, q);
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
  env(t) { for (const m of [this.pm, this.gm, this.lm, this.dm, this.mm]) { m.envMap = t; m.needsUpdate = true; } } // 周りの景色を映す
  dispose() { this.tex.dispose(); [this.pm, this.gm, this.lm, this.dm, this.mm].forEach(m => m.dispose()); }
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
  const pt = panelTex(logo), bt = panelTex(logo, true), pm = t => { const m = mat({ map: t, roughness: .35, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .32 }); EMIT.push([m, .32, .03]); return m; };
  const side = new THREE.PlaneGeometry(1.94, 1.27); for (const x of [1, -1]) { const p = new THREE.Mesh(side, pm(pt)); p.position.set(x * .692, 1.525, -.7); p.rotation.y = x * Math.PI / 2; b.add(p); }
  const bk = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.2), pm(bt)); bk.position.set(0, 1.525, -1.772); bk.rotation.y = Math.PI; b.add(bk);
  // 窓・灯り
  const ws = new THREE.Mesh(surf((u, v) => [lerp(-.5, .5, v), lerp(1.22, 1.88, u), lerp(1.34, 1.06, u) - .06 * Math.pow(lerp(-1, 1, v), 2)], 0, 1, 0, 1, 6, 10, 0, [0, 1.5, .6]), new THREE.MeshStandardMaterial({ color: C(0x20262c), roughness: .04, metalness: .3, transparent: true, opacity: .38, side: THREE.DoubleSide, envMapIntensity: 1.6 })); b.add(ws);
  const L = (geo, m, x, y, z) => { const k = new THREE.Mesh(geo, m); k.position.set(x, y, z); b.add(k); return k; };
  const disc = new THREE.SphereGeometry(.075, 16, 12); disc.scale(1, 1, .5); for (const x of [.4, -.4]) L(disc, MATS.head, x, .9, 1.315);
  for (const x of [.47, -.47]) L(rbox(.13, .06, .06, .4), MATS.amber, x, 1.1, 1.24);
  const tail = [.56, -.56].map(x => L(rbox(.16, .1, .05, .4), MATS.tail, x, .72, -1.79));
  dress(o, { W: 1.35, L: 3.4 }); o.userData = { b, fr, fw, rear, tail, L: 3.5, W: 1.4 }; o.scale.setScalar(1.12); return o;
}

// Blender で作ったサムライバイク
function samuraiBike3(q, logo) {
  const o = new THREE.Group(), b = new THREE.Group(); o.add(b); const sh = (g, mt, at, par = b) => { const k = new THREE.Mesh(g, mt); if (at) k.position.set(...at); k.castShadow = mt.opacity > .9; k.receiveShadow = true; par.add(k); return k; };
  const gloss = mat({ vertexColors: true, roughness: .16, metalness: 0, envMapIntensity: 1.25 }), matte = mat({ vertexColors: true, roughness: .5, metalness: .02 }), metal = mat({ vertexColors: true, roughness: .3, metalness: .82, envMapIntensity: 1.35 }), glass = new THREE.MeshStandardMaterial({ color: C(0x20262c), roughness: .03, metalness: .2, transparent: true, opacity: .3, envMapIntensity: 1.9 });
  sh(q.gloss, gloss); sh(q.matte, matte); sh(q.metal, metal); sh(q.glass, glass); sh(q.head, MATS.head); sh(q.amber, MATS.amber); const tail = [sh(q.tail, MATS.tail)];
  const fr = new THREE.Group(); fr.position.set(...q.fw.userData.at); b.add(fr); const fw = sh(q.fw, matte, 0, fr); sh(q.ffend, gloss, 0, fr); const [rx, ry, rz] = q.rw.userData.at, rear = [1, -1].map(s => { const w = sh(q.rw, matte, [rx * s, ry, rz]); return w; });
  const pt = panelTex(logo), dt = canvasTex(512, 1024, (x, w, h) => { x.fillStyle = '#0d0d10'; x.fillRect(0, 0, w, h); x.drawImage(logo, 76, 250, 360, 334); x.textAlign = 'center'; x.fillStyle = '#d9ab5e'; x.font = '700 40px Cinzel,serif'; x.fillText('SAMURAI MOTORS', w / 2, 640); x.fillStyle = '#e8e2d6'; x.font = '600 25px "Zen Kaku Gothic New",sans-serif'; x.fillText('Japanese Craftsmanship. Delivered.', w / 2, 682); }), pm = t => { const m = mat({ map: t, roughness: .22, envMapIntensity: .9, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .32 }); EMIT.push([m, .32, .03]); return m; };
  const a = pm(pt), d = pm(dt); for (const x of [1, -1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 1.21), a); p.position.set(x * .696, 1.565, -.72); p.rotation.y = x * Math.PI / 2; b.add(p); const k = new THREE.Mesh(new THREE.PlaneGeometry(.555, 1.19), d); k.position.set(x * .32, 1.56, -1.7885); k.rotation.y = Math.PI; b.add(k); }
  const pl = new THREE.Mesh(plateG, MATS.plate); pl.position.set(0, .69, -1.79); pl.rotation.y = Math.PI; b.add(pl);
  dress(o, { W: 1.35, L: 3.4 }); o.userData = { b, fr, fw, rear, tail, L: 3.5, W: 1.4 }; o.scale.setScalar(1.12); return o;
}

// バイクとトゥクトゥク（街の交通）
function moto(col, geo) {
  const g = new Geo(), c = C(col), K = C(0x101012), skin = C(0x8a5a3a), sh = C(pick([0xc8ccd2, 0x2d4a78, 0x7c2430, 0xd8a43a, 0x2f6b52])), o = new THREE.Group();
  for (const z of [.62, -.6]) g.add(wheelX(.29, .1), M4(0, .29, z), K);
  g.add(rbox(.2, .3, .95, .6), M4(0, .56, -.2), c); g.add(rbox(.26, .1, .7, .5), M4(0, .76, -.25), K); g.add(rbox(.3, .62, .1, .6), M4(0, .7, .44, -.3), c); g.add(rbox(.62, .04, .04), M4(0, 1.05, .4), K);
  if (geo) { g.add(rbox(.14, .1, .05, .5), M4(0, .88, .5), C(0xd8dce2)); g.add(rbox(.14, .06, .05, .5), M4(0, .68, -.7), C(0x8c1210)); g.add(rbox(.03, .3, .03), M4(.12, .16, 0, 0, 0, .5), K); return g.build(); }
  g.add(rbox(.38, .56, .24, .6), M4(0, 1.1, -.14, .1), sh); g.add(new THREE.SphereGeometry(.15, 16, 12), M4(0, 1.56, -.08), C(pick([0x14161c, 0xd9dde2, 0xb0272b]))); g.add(rbox(.2, .09, .04, .5), M4(0, 1.55, .055), C(0x0a0c10));
  for (const x of [1, -1]) { g.add(rbox(.09, .09, .5, .6), M4(x * .24, 1.16, .14, .28), sh); g.add(rbox(.13, .13, .44, .6), M4(x * .13, .83, .04), C(0x23252c)); g.add(rbox(.1, .42, .11, .6), M4(x * .15, .6, .24), C(0x23252c)); }
  o.add(g.mesh(MATS.vc)); const h = new THREE.Mesh(rbox(.14, .1, .05, .5), MATS.head); h.position.set(0, .88, .5); o.add(h); const t = new THREE.Mesh(rbox(.14, .06, .05, .5), MATS.tail); t.position.set(0, .68, -.7); o.add(t);
  dress(o, { W: .5, L: 1.7 }); o.userData = { L: 1.9, W: .7 }; return o;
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
  dress(o, { W: 1.2, L: 2.6 }); o.userData = { L: 2.8, W: 1.3 }; return o;
}

// 人：胴と頭（足は別に動かす）
const SKIN = [0x8a5a3a, 0xa06d48, 0x74482e], HAIR = 0x15100e;
const limb = (a, b, r1, r2, n = 8) => { const A = V(...a), B = V(...b), d = B.clone().sub(A), l = d.length(), g = new THREE.CylinderGeometry(r2, r1, l, n, 1); g.translate(0, l / 2, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())); return g.translate(...a); };
const TW = [[.84, .15], [.95, .158], [1.06, .15], [1.22, .178], [1.34, .195], [1.41, .165], [1.46, .06]], TD = [[.84, .1], [.95, .108], [1.06, .1], [1.22, .115], [1.34, .108], [1.41, .085], [1.46, .055]];
const torso = (y0, y1, o = 0) => surf((u, v) => { const y = lerp(y0, y1, u), a = v * 6.2832; return [sgp(Math.cos(a), .85) * (key(TW, y) + o), y, sgp(Math.sin(a), .85) * (key(TD, y) + o)]; }, 0, 1, 0, 1, 7, 12, 0, [0, (y0 + y1) / 2, 0], true);
function armGeo(g, x, c, sk, y = 1.385, X = .185) { const s = Math.sign(x); g.add(new THREE.SphereGeometry(.058, 8, 6), M4(s * X, y, 0), c); g.add(limb([s * X, y, 0], [s * (X + .045), y - .27, -.01], .056, .046), null, c); g.add(limb([s * (X + .045), y - .27, -.01], [s * (X + .055), y - .5, .05], .037, .027), null, sk); g.add(new THREE.SphereGeometry(.038, 6, 5), M4(s * (X + .056), y - .53, .055, 0, 0, 0, .8, 1.2, 1), sk); }
function personGeo(sh, long, arms = true) {
  const g = new Geo(), sk = C(pick(SKIN)), c = C(sh), h = C(HAIR); g.add(torso(.93, 1.46), null, c); g.add(torso(.8, .97, .008), null, C(0x2a3040)); g.add(limb([0, 1.42, 0], [0, 1.53, .01], .05, .047), null, sk);
  g.add(new THREE.SphereGeometry(.098, 12, 10), M4(0, 1.6, .012, 0, 0, 0, .9, 1.2, 1.02), sk); g.add(new THREE.SphereGeometry(.108, 12, 7, 0, 7, 0, 1.7), M4(0, 1.625, -.008, -.3, 0, 0, .94, 1.12, 1.06), h); if (long) g.add(new THREE.SphereGeometry(.1, 8, 7), M4(0, 1.51, -.055, 0, 0, 0, .95, 1.5, .55), h);
  if (arms) for (const x of [1, -1]) armGeo(g, x, c, sk); return g;
}
function legGeo() { const g = new Geo(), c = C(0x2a3040); g.add(limb([0, .02, 0], [0, -.42, .012], .083, .056), null, c); g.add(limb([0, -.42, .012], [0, -.8, -.01], .056, .043), null, c); g.add(new THREE.SphereGeometry(.058, 8, 5), M4(0, -.82, .04, 0, 0, 0, .8, .75, 1.95), C(0xd8d4cc)); return g.build(); }
// お客さま：仕上がると両手を上げて喜ぶ
function customer(i) {
  const o = new THREE.Group(), b = personGeo([0xd8dce4, 0xc8443a, 0x2f6b8a, 0xe0b04a, 0x5a3f7a][i % 5], i % 2, false).mesh(MATS.vc), L = legGeo(), arms = []; o.add(b); for (const x of [.09, -.09]) { const l = new THREE.Mesh(L, MATS.vc); l.position.set(x, .86, 0); l.castShadow = true; o.add(l); }
  for (const x of [1, -1]) { const g = new Geo(); armGeo(g, x, C([0xd8dce4, 0xc8443a, 0x2f6b8a, 0xe0b04a, 0x5a3f7a][i % 5]), C(0x8a5a3a), 0, 0); const a = g.mesh(MATS.vc); a.position.set(x * .185, 1.385, 0); a.userData.x = x; o.add(a); arms.push(a); }
  dress(o, { W: .4, L: .5 }); o.userData = { arms, b }; return o;
}
// 屋台：台・傘・裸電球・腰かけ
function stallGeo(c1, c2) {
  const o = RB; RB = [6, 12]; const g = new Geo(), st = C(0xb9bdc2), a = C(c1), b = C(c2), K = C(0x1a1a1c);
  g.add(rbox(1.5, .5, .75, .1), M4(0, .72, 0), st); g.add(rbox(1.62, .05, .85, .2), M4(0, 1.0, 0), C(0x8e9398)); g.add(new THREE.BoxGeometry(1.4, .3, .02), M4(0, .74, .39), a); for (const x of [.5, -.5]) g.add(wheelX(.2, .07), M4(x, .2, 0), K);
  g.add(cyl(.025, 1.5, 8), M4(0, 1.7, -.1), st); for (let i = 0; i < 8; i++) { const cg = new THREE.ConeGeometry(1.35, .5, 3, 1, true, i * Math.PI / 4, Math.PI / 4); g.add(cg, M4(0, 2.55, -.1), i % 2 ? a : b); }
  for (let i = 0; i < 6; i++) g.add(new THREE.SphereGeometry(.09, 8, 6), M4(-.55 + i * .2, 1.09, .12 - i % 2 * .22), C([0xd8842a, 0x6f9a3a, 0xc23a28, 0xe0c04a][i % 4])); g.add(cyl(.16, .24, 12), M4(.5, 1.14, -.15), C(0x9aa0a6));
  for (const [x, z] of [[-1.15, .5], [1.2, .3], [-1.2, -.35]]) g.add(cyl(.17, .4, 10, .13), M4(x, .2, z), C(0xb8322c)); RB = o; return g.build();
}
