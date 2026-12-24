'use strict';
// ぶつかると動く物：歩道のカフェ・木箱・コーン・路上の車・ジャンプ台・かけら
const RAMPS = [], RH = 1.15; // ジャンプ台（台形なので、どちらからでも跳べる）
function rampH(x, z) { for (const r of RAMPS) { const u = Math.abs(r.zr ? z - r.z : x - r.x), v = Math.abs(r.zr ? x - r.x : z - r.z); if (v < 1.75 && u < 6) return u > 1.2 ? RH * (6 - u) / 4.8 : RH; } return 0; }
function rampGeo() {
  const g = new Geo(), O = V(), n = 26, y = u => Math.abs(u) > 1.2 ? RH * (6 - Math.abs(u)) / 4.8 : RH, red = C(0x9a2024), wh = C(0xc9c3b6);
  for (let i = 0; i < n; i++) { const a = -6 + 12 * i / n, b = -6 + 12 * (i + .97) / n, s = (y(b) - y(a)) / (b - a), l = Math.hypot(1, s), w = C(pick([0x4b3a2a, 0x413224, 0x57442f, 0x382b20])), e = i % 2 ? red : wh; g.quad([-1.45, y(a), a], [-1.45, y(b), b], [1.45, y(b), b], [1.45, y(a), a], [0, 1 / l, -s / l], w); for (const k of [1, -1]) { const p = [[k * 1.45, y(a) + .02, a], [k * 1.45, y(b) + .02, b], [k * 1.75, y(b) + .02, b], [k * 1.75, y(a) + .02, a]]; if (k < 0) p.reverse(); g.quad(...p, [0, 1 / l, -s / l], e); const q = [[k * 1.75, 0, a], [k * 1.75, 0, b], [k * 1.75, y(b), b], [k * 1.75, y(a), a]]; if (k > 0) q.reverse(); g.quad(...q, [k, 0, 0], w.clone().multiplyScalar(.6)); } }
  return g.build();
}
const wallPush = (p, r) => { for (const b of boxes) { const cx = clamp(p.x, b.x0, b.x1), cz = clamp(p.z, b.z0, b.z1), dx = p.x - cx, dz = p.z - cz, d = Math.hypot(dx, dz); if (d < r) { if (d > 1e-3) return [dx / d, dz / d, r - d]; const e = [p.x - b.x0, b.x1 - p.x, p.z - b.z0, b.z1 - p.z], i = e.indexOf(Math.min(...e)); return [[-1, 0], [1, 0], [0, -1], [0, 1]][i].concat(e[i] + r); } } return null; };
const floorY = (x, z) => { const g = v => Math.abs(v - clamp(Math.round(v / S), 0, N) * S); return (g(x) > R && g(z) > R) || x > EXT + R || x < -R || z < -R || z > EXT + R ? .12 : 0; };

class Props {
  constructor(scene) { this.scene = scene; this.T = {}; this.grid = new Map(); this.live = new Set(); this.all = []; }
  // ms: [形, 材質, 色を個別に付けるか]  o: h 高さ r 半径 car 車か far 見える距離
  type(k, ms, o) { this.T[k] = Object.assign({ k, ms, l: [], h: .8, r: .4, far: 60 }, o); }
  cell(x, z) { return (x >> 3) + ',' + (z >> 3); }
  put(e) { e.cell = this.cell(e.x, e.z); let a = this.grid.get(e.cell); if (!a) this.grid.set(e.cell, a = []); a.push(e); }
  out(e) { const a = this.grid.get(e.cell), i = a ? a.indexOf(e) : -1; if (i >= 0) a.splice(i, 1); }
  add(k, x, z, ry = 0, col, y) { const T = this.T[k], e = { T, x, z, y: (y ?? floorY(x, z)) + T.h / 2, q: new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), v: V(), w: V(), c: col ? C(col) : null }; e.s = [e.x, e.y, e.z, e.q.clone()]; T.l.push(e); this.all.push(e); this.put(e); return e; }
  build() { for (const k in this.T) { const T = this.T[k]; T.im = T.ms.map(([g, m, tint]) => { const o = new THREE.InstancedMesh(g, m, Math.max(1, T.l.length)); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; if (tint) o.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(Math.max(1, T.l.length) * 3), 3); this.scene.add(o); return o; }); T.dirty = 1; } }
  reset() { for (const e of this.all) if (e.moved) { this.out(e); e.moved = 0; [e.x, e.y, e.z] = e.s; e.q.copy(e.s[3]); e.v.set(0, 0, 0); e.w.set(0, 0, 0); this.put(e); e.T.dirty = 1; } this.live.clear(); }
  wake(e) { this.live.add(e); e.moved = 1; e.t = 0; }
  // 見える所だけ書き出す
  write(p, dx, dz, f, all) {
    const m = Props.m, u = Props.u, o = Props.o.set(1, 1, 1);
    for (const k in this.T) { const T = this.T[k]; if (!all && !T.dirty) continue; T.dirty = 0; let n = 0; const R2 = (T.far * f) ** 2; for (const e of T.l) { const x = e.x - p.x, z = e.z - p.z; if (x * x + z * z > R2 || x * dx + z * dz < -12) continue; u.set(0, -T.h / 2, 0).applyQuaternion(e.q); m.compose(u.set(e.x + u.x, e.y + u.y, e.z + u.z), e.q, o); for (const i of T.im) { m.toArray(i.instanceMatrix.array, n * 16); if (i.instanceColor && e.c) e.c.toArray(i.instanceColor.array, n * 3); } n++; } for (const i of T.im) { i.count = n; i.visible = n > 0; i.instanceMatrix.needsUpdate = true; if (i.instanceColor) i.instanceColor.needsUpdate = true; } }
  }
  near(x, z, f) { const a = x >> 3, b = z >> 3; for (let i = a - 1; i <= a + 1; i++) for (let j = b - 1; j <= b + 1; j++) { const l = this.grid.get(i + ',' + j); if (l) for (const e of l.slice()) f(e); } }
  fling(e, vx, vz, up, spin) { const r = () => Math.random() * 2 - 1; e.v.set(vx + r() * 1.4, up * (.8 + Math.random() * .5), vz + r() * 1.4); e.w.set(r() * spin, r() * spin * .6, r() * spin); this.wake(e); }
  bits(p, vx, vz, n, col) { const T = this.T.bit; for (let i = 0; i < n; i++) { const e = T.l[this.bi = ((this.bi || 0) + 1) % T.l.length]; this.out(e); e.x = p.x + (Math.random() - .5) * .8; e.z = p.z + (Math.random() - .5) * .8; e.y = .7 + Math.random() * .5; this.put(e); e.c.set(col && i % 2 ? col : i % 3 ? 0x1a1c20 : 0xbfd0d8); this.fling(e, vx * (.3 + Math.random() * .7), vz * (.3 + Math.random() * .7), 4, 16); } }
  // サムライバイクとの当たり。戻り値＝車に当たった強さ
  hit(P, sp) {
    let car = 0; const gx = Math.sin(P.h), gz = Math.cos(P.h);
    this.near(P.x, P.z, e => {
      const T = e.T; if (e.t > 0 && e.t < .25 && !T.car) return; const ex = e.x - P.x, ez = e.z - P.z;
      if (T.car) {
        if (Math.abs(ex) + Math.abs(ez) > 6 || P.y > 1.1) return; const f = Props.u.set(0, 0, 1).applyQuaternion(e.q), fx = f.x, fz = f.z;
        for (const a of [1.1, -1.1]) for (const b of [1.35, 0, -1.35]) {
          const dx = P.x + gx * a - e.x - fx * b, dz = P.z + gz * a - e.z - fz * b, d = Math.hypot(dx, dz) || .01, R2 = .88 + .92; if (d >= R2) continue; const nx = dx / d, nz = dz / d, dep = R2 - d, vn = (P.vx - e.v.x) * nx + (P.vz - e.v.z) * nz; P.x += nx * dep * .6; P.z += nz * dep * .6; e.x -= nx * dep * .4; e.z -= nz * dep * .4; this.wake(e);
          if (vn < 0) { const j = -vn; car = Math.max(car, j); P.vx += nx * j * .62; P.vz += nz * j * .62; e.v.x -= nx * j * .62; e.v.z -= nz * j * .62; e.w.y += (fx * b * -nz - fz * b * -nx) * -j * .16; if (j > 5) { e.v.y = Math.min(3.4, j * .17); e.w.x += (Math.random() - .5) * j * .1; e.w.z += (nx * fz - nz * fx) * j * .09; this.bits({ x: P.x + gx * a - nx * .9, z: P.z + gz * a - nz * .9 }, P.vx * .6, P.vz * .6, Math.min(12, j | 0), e.c && e.c.getHex()); } }
        }
      } else if (sp > 1.5 && P.y < 1) { const lx = Math.abs(ex * gz - ez * gx), lz = Math.abs(ex * gx + ez * gz); if (lx < .72 + T.r && lz < 1.85 + T.r * .6) { const s = Math.sign(ex * gz - ez * gx) || 1, k = Math.min(1, sp / 9); this.fling(e, P.vx * (.65 + Math.random() * .5) + gz * s * 2.6 * k, P.vz * (.65 + Math.random() * .5) - gx * s * 2.6 * k, Math.min(6.5, 1.6 + sp * .24), 5 + sp * .5); P.vx *= 1 - T.m; P.vz *= 1 - T.m; this.knock = Math.max(this.knock || 0, k); } }
    }); return car;
  }
  step(dt) {
    const dq = Props.q, u = Props.u;
    for (const e of this.live) {
      const T = e.T; e.t += dt; this.out(e); e.v.y -= 15 * dt; e.x += e.v.x * dt; e.y += e.v.y * dt; e.z += e.v.z * dt; const wl = e.w.length(); if (wl > 1e-3) e.q.premultiply(dq.setFromAxisAngle(u.copy(e.w).divideScalar(wl), wl * dt)).normalize();
      // 傾きに応じた「地面までの高さ」
      u.set(0, 1, 0).applyQuaternion(e.q); const up = Math.abs(u.y), g = floorY(e.x, e.z) + (T.car ? T.h / 2 : up * T.h / 2 + (1 - up) * T.r); let ground = false;
      if (e.y <= g) { e.y = g; ground = true; if (e.v.y < -1.2) e.v.y *= -.32; else e.v.y = 0; if (T.car) { const f = Math.exp(-dt * 2.3); e.v.x *= f; e.v.z *= f; e.w.x *= .6; e.w.z *= .6; e.w.y *= Math.exp(-dt * 2.6); dq.setFromUnitVectors(u, Props.up); Props.i.identity().slerp(dq, Math.min(1, dt * 8)); e.q.premultiply(Props.i); } else { const f = Math.exp(-dt * 5); e.v.x *= f; e.v.z *= f; e.w.multiplyScalar(Math.exp(-dt * 6)); if (T.h > T.r * 1.2 || u.y < .5) { /* 倒れる向きへ */ const ax = Math.hypot(u.x, u.z); if (ax > .15 && up > .06) e.w.x += u.z / ax * dt * 14, e.w.z -= u.x / ax * dt * 14; } } }
      const wp = wallPush(e, T.car ? 1 : .25); if (wp) { e.x += wp[0] * wp[2]; e.z += wp[1] * wp[2]; const vn = e.v.x * wp[0] + e.v.z * wp[1]; if (vn < 0) { e.v.x -= wp[0] * vn * 1.4; e.v.z -= wp[1] * vn * 1.4; } }
      this.put(e); const sp = Math.hypot(e.v.x, e.v.z);
      if (T.car && sp > 1.5) this.near(e.x, e.z, o => { if (o === e || (o.t > 0 && o.t < .4)) return; const dx = o.x - e.x, dz = o.z - e.z, d = Math.hypot(dx, dz) || .01; if (o.T.car) { if (d < 2.6) { const vn = (e.v.x * dx + e.v.z * dz) / d; if (vn > .5) { o.v.x += dx / d * vn * .55; o.v.z += dz / d * vn * .55; o.w.y += (Math.random() - .5) * vn * .3; e.v.x -= dx / d * vn * .55; e.v.z -= dz / d * vn * .55; this.wake(o); } } } else if (d < 1.5 + o.T.r) this.fling(o, e.v.x * .9 + dx / d * 1.5, e.v.z * .9 + dz / d * 1.5, 1.5 + sp * .25, 6); });
      T.dirty = 1; if ((ground && sp < .12 && wl < .35) || e.t > 9) { this.live.delete(e); e.v.set(0, 0, 0); e.w.set(0, 0, 0); }
    }
  }
}
Object.assign(Props, { m: new THREE.Matrix4(), u: V(), o: V(), q: new THREE.Quaternion(), i: new THREE.Quaternion(), up: V(0, 1, 0) });

function buildProps(scene, city) {
  const ps = new Props(scene), O = V(), vc = mat({ vertexColors: true, roughness: .62, side: THREE.DoubleSide }), G1 = f => { const o = RB; RB = [5, 10]; const g = new Geo(); f(g); RB = o; return g.build(); }, W = C(0xefece4), K = C(0x1c1c1f), wd = C(0x9a6e42), T = (k, f, o) => ps.type(k, [[G1(f), vc]], o);
  T('cone', g => { g.add(new THREE.ConeGeometry(.19, .72, 14), M4(0, .4, 0), C(0xf05a14)); g.add(cyl(.142, .13, 14, .108), M4(0, .4, 0), W); g.add(rbox(.46, .05, .46), M4(0, .03, 0), C(0xd84a10)); }, { h: .76, r: .24, m: .002 });
  T('barrel', g => { for (let i = 0; i < 5; i++) g.add(cyl(.29 - i * .012, .19, 16, .285 - i * .012), M4(0, .16 + i * .19, 0), i % 2 ? W : C(0xf05a14)); g.add(cyl(.36, .07, 16), M4(0, .035, 0), K); g.add(cyl(.2, .06, 14), M4(0, 1.05, 0), C(0xf05a14)); }, { h: 1.08, r: .32, m: .012 });
  T('barri', g => { for (const x of [-.8, .8]) for (const s of [1, -1]) g.add(new THREE.BoxGeometry(.07, 1.1, .06), M4(x, .53, s * .17, s * -.3), W); for (const y of [.55, .9]) for (let i = 0; i < 8; i++) g.add(new THREE.BoxGeometry(.245, .2, .04), M4(-.86 + i * .245, y, .1), i % 2 ? W : C(0xc8261e)); }, { h: 1.05, r: .75, m: .012 });
  const crate = (g, y, s, x = 0, z = 0, ry = 0) => { const b = M4(x, y, z, 0, ry); g.add(new THREE.BoxGeometry(s * .94, s * .7, s * .94), b.clone().multiply(M4(0, s * .36, 0)), C(0x6f4c2a)); for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) g.add(new THREE.BoxGeometry(s, s * .16, s * .05), b.clone().multiply(M4(0, 0, 0, 0, k * Math.PI / 2)).multiply(M4(0, s * (.1 + i * .19), s * .48)), C(pick([0xa87a48, 0x9a6e42, 0xb58652]))); };
  T('crate', g => { crate(g, 0, .62); }, { h: .46, r: .34, m: .01 });
  T('fruit', g => { crate(g, 0, .6); const c = pick([[0xe8862a, 0xf09a35], [0x7fae35, 0x94c040], [0xd23a2a, 0xe0523a]]); for (let i = 0; i < 16; i++) g.add(new THREE.IcosahedronGeometry(.075, 1), M4(-.2 + i % 4 * .135, .45 + (i % 3) * .02, -.2 + (i >> 2) * .135), C(c[i % 2])); }, { h: .52, r: .34, m: .008 });
  for (const [i, c] of [0xc8262c, 0x1f63c0, 0xf0f0ea].entries()) T('chair' + i, g => { const k = C(c); g.add(rbox(.42, .05, .42), M4(0, .44, 0), k); for (let q = 0; q < 4; q++) g.add(new THREE.BoxGeometry(.4, .07, .025), M4(0, .56 + q * .1, -.2 - q * .012, -.12), k); for (const a of [1, -1]) for (const b of [1, -1]) g.add(new THREE.BoxGeometry(.04, .44, .04), M4(a * .18, .22, b * .18), k); }, { h: .88, r: .25, m: .003 });
  T('table', g => { g.add(cyl(.4, .035, 20), M4(0, .73, 0), W); g.add(cyl(.03, .72, 8), M4(0, .36, 0), K); g.add(cyl(.22, .03, 14), M4(0, .02, 0), K); for (const [x, z, c] of [[.12, .1, 0xe8a24a], [-.14, .05, 0xf4f4f0], [.02, -.15, 0x86c06a]]) g.add(cyl(.035, .12, 8), M4(x, .81, z), C(c)); }, { h: .78, r: .38, m: .005 });
  for (const [i, c] of [[0xf5a81c, 0xf5a81c], [0xe85a1e, 0xf6f0e2], [0x18a09a, 0xf6f0e2], [0xc8262c, 0xf0c03a]].entries()) T('sun' + i, g => { const n = 8; for (let k = 0; k < n; k++) { const s = surf((u, v) => { const a = (k + v) / n * 6.2832, r = u * 1.32 * (1 - .05 * Math.sin(v * Math.PI)), y = 2.52 - u * u * .42 - u * .12; return [Math.cos(a) * r, y, Math.sin(a) * r]; }, 0, 1, 0, 1, 5, 3, 0, [0, 0, 0]); g.add(s, null, C(c[k % 2])); const f = surf((u, v) => { const a = (k + v) / n * 6.2832, r = 1.32 * (1 - .05 * Math.sin(v * Math.PI)); return [Math.cos(a) * r, 1.98 - u * (.12 + .06 * Math.sin(v * Math.PI)), Math.sin(a) * r]; }, 0, 1, 0, 1, 1, 4, 0, [0, 1.9, 0]); g.add(f, null, C(c[(k + 1) % 2])); } g.add(cyl(.026, 2.55, 8), M4(0, 1.28, 0), W); g.add(cyl(.24, .09, 14), M4(0, .045, 0), C(0x8f8c86)); }, { h: 2.55, r: .5, m: .008, far: 95 });
  ps.type('pot', [[G1(g => { g.add(cyl(.2, .42, 14, .29), M4(0, .21, 0), C(0xb4623c)); g.add(cyl(.31, .06, 14), M4(0, .43, 0), C(0xc27046)); }), vc], [leafBall(15, .42, .85, .55, .62), leafMat(), 0]], { h: 1.2, r: .34, m: .008, far: 70 });
  T('bin', g => { g.add(cyl(.25, .8, 14, .29), M4(0, .42, 0), C(0x2f6e4c)); g.add(cyl(.31, .1, 14, .22), M4(0, .87, 0), C(0x255a3e)); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; g.add(new THREE.BoxGeometry(.03, .7, .02), M4(Math.sin(a) * .285, .42, Math.cos(a) * .285, 0, a), C(0x3a7f59)); } }, { h: .92, r: .3, m: .01 });
  T('board', g => { for (const s of [1, -1]) { g.add(new THREE.BoxGeometry(.56, .95, .03), M4(0, .48, s * .14, s * -.26), wd); g.add(new THREE.BoxGeometry(.48, .8, .035), M4(0, .5, s * .142, s * -.26), C(0x1d2622)); for (let i = 0; i < 4; i++) g.add(new THREE.BoxGeometry(.12 + (i * 37 % 23) * .01, .03, .036), M4(-.04, .72 - i * .14, s * (.145 + (i - 1.5) * .036), s * -.26), C(0xf0e8d0)); } }, { h: .95, r: .32, m: .004 });
  T('box', g => { g.add(new THREE.BoxGeometry(.6, .45, .5), M4(0, .225, 0), C(0xb58a58)); g.add(new THREE.BoxGeometry(.09, .455, .505), M4(0, .225, 0), C(0xd8bc8c)); }, { h: .45, r: .3, m: .003 });
  ps.type('bit', [[new THREE.BoxGeometry(.2, .03, .13), mat({ roughness: .35 }), 1]], { h: .03, r: .1, m: 0, far: 45 });
  city.mg.forEach((g, i) => ps.type('moto' + i, [[g, MATS.vc]], { h: 1.05, r: .5, m: .03, far: 48 })); const bulb = new THREE.SphereGeometry(.07, 10, 8), bm = new THREE.MeshBasicMaterial({ color: new THREE.Color(9, 6, 2.6) }); GLOWS.push([bm, .1]); bulb.translate(0, 2.2, .25); city.sg.forEach((g, i) => ps.type('stall' + i, [[g, vc], [bulb, bm]], { h: 2.5, r: .85, m: .05, far: 60 }));
  // 路上の車（近くまで寄っても耐える、軽い形）
  const cols = [0xf2f2ee, 0xd8dadd, 0x1b1d21, 0x8a9097, 0xb5262c, 0x2a5fa8, 0x3f9c93, 0xe8a0a0, 0xf0c430, 0x6fae9a, 0xe9dcc0], kinds = ['suv', 'sedan', 'hatch', 'van'];
  for (const k of kinds) { const s = shapeLo(k), pm = mat({ roughness: .2, metalness: .25, side: THREE.DoubleSide, envMapIntensity: 1.2 }, { arch: 1, uniforms: archU(s.q) }); ps.type(k, [[s.paint, pm, 1], [s.rest, MATS.loRest]], { car: 1, h: .9, r: 1, m: 0, far: touch ? 120 : 160 }); }
  for (let i = 0; i < 70; i++) ps.add('bit', 0, 0, 0, 0xffffff, -60);

  const used = [], free = (x, z, r) => posts.every(q => Math.hypot(q[0] - x, q[1] - z) > q[2] + r) && used.every(q => Math.hypot(q[0] - x, q[1] - z) > q[2] + r) && SPOTS.every(s => Math.hypot(s.car.x - x, s.car.z - z) > 13.5 && Math.hypot(s.stop.x - x, s.stop.z - z) > 12), mark = (x, z, r) => used.push([x, z, r]);
  for (const [k, x, z, ry, r] of city.things) { ps.add(k, x, z, ry); mark(x, z, r); }
  const cafe = (x, z, ry, n) => { const c = Math.floor(rnd(4)); ps.add('sun' + c, x, z, rnd(6)); ps.add('table', x + .42 * Math.cos(ry), z - .42 * Math.sin(ry), 0); const ch = 'chair' + Math.floor(rnd(3)); for (const s of [1, -1]) ps.add(ch, x + (.42 + s * .75) * Math.cos(ry), z - (.42 + s * .75) * Math.sin(ry), ry - s * 1.57 + rnd(-.3, .3)); };
  // ジャンプ台
  const rm = new THREE.Mesh(rampGeo(), mat({ vertexColors: true, roughness: .8 })).geometry, rl = []; for (const [x, z, zr] of [[320, 152, 1], [192, 32, 1], [224, 128, 0], [64, 224, 1], [96, 256, 0], [256, 288, 1], [32, 64, 0], [128, 96, 1]]) if (SPOTS.every(s => Math.hypot(s.stop.x - x, s.stop.z - z) > 20)) { RAMPS.push({ x, z, zr }); rl.push(M4(x, 0, z, 0, zr ? 0 : Math.PI / 2)); }
  const ri = new THREE.InstancedMesh(rm, mat({ vertexColors: true, roughness: .8 }), rl.length); rl.forEach((m, i) => ri.setMatrixAt(i, m)); ri.castShadow = ri.receiveShadow = true; ri.frustumCulled = false; scene.add(ri);
  for (let i = 0; i <= N; i++) for (let j = 0; j < N; j++) for (const zr of [1, 0]) for (const s of [1, -1]) {
    const at = (a, d) => zr ? [i * S + s * d, j * S + a] : [j * S + a, i * S + s * d], dir = zr ? (s < 0 ? 0 : Math.PI) : (s > 0 ? Math.PI / 2 : -Math.PI / 2), face = dir - Math.PI / 2, river = zr && i === N && s > 0;
    // 路上の車と工事
    if (rnd() < .16) { const a = rnd(20, 44), [x, z] = at(a, 5.8); if (free(x, z, 3)) { mark(x, z, 3.6); for (const k of [-1.7, 1.7]) ps.add('barri', ...at(a + k, 5.7), dir + rnd(-.2, .2)); ps.add('barrel', ...at(a - .6, 6.2)); ps.add('barrel', ...at(a + .6, 6.1)); ps.add('crate', ...at(a, 5.2), rnd(3)); for (let q = 0; q < 5; q++) ps.add('cone', ...at(a - 3 + q * 1.5, 4.7)); } }
    for (let a = 15.5; a < 50; a += 6.1) if (rnd() < (touch ? .5 : .62)) { const [x, z] = at(a + rnd(-.3, .3), 5.82 + rnd(-.08, .08)); if (!free(x, z, .4)) continue; mark(x, z, 2.2); ps.add(pick(['suv', 'sedan', 'sedan', 'hatch', 'hatch', 'van']), x, z, dir + rnd(-.03, .03), pick(cols)); }
    // 歩道
    for (let a = 12.4; a < 52; a += 2.9) {
      const r = rnd(), d = river ? 8.7 + rnd(1.6) : 8.35, [x, z] = at(a, d); if (!free(x, z, r < .4 ? 1.0 : .45)) continue;
      if (r < .4) { mark(x, z, 1.2); cafe(x, z, face, 2); if (rnd() < .6) ps.add('pot', ...at(a + 1.35, 7.75), rnd(6)); }
      else if (r < .52) { ps.add('pot', ...at(a, 7.8), rnd(6)); if (rnd() < .5) ps.add('pot', ...at(a + .8, 7.8), rnd(6)); }
      else if (r < .64) { const k = rnd() < .5 ? 'fruit' : 'crate'; ps.add(k, x, z, face); ps.add(k, ...at(a + .7, d), face + .1); if (rnd() < .6) ps.add('crate', x, z, face + .2, null, .58); }
      else if (r < .72) ps.add('board', ...at(a, 7.9), face + rnd(-.4, .4)); else if (r < .78) ps.add('bin', ...at(a, 7.85)); else if (r < .84) { ps.add('box', x, z, rnd(3)); ps.add('box', ...at(a + .7, d), rnd(3)); }
    }
  }
  ps.build(); return ps;
}
