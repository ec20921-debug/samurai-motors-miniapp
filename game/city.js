'use strict';
// 街：プノンペンをイメージした架空の街（店の名前はすべて一般名詞）
const NORM = [V(0, 0, 1), V(0, 0, -1), V(1, 0, 0), V(-1, 0, 0)];
const boxes = [], posts = [], SPOTS = [];
const addCol = (x, z, hx, hz) => boxes.push({ x0: x - hx, x1: x + hx, z0: z - hz, z1: z + hz });

function storeTex() { // 1階の店先 8種
  const n = 8, w = 512, h = 512, s0 = seed, draw = em => x => {
    seed = s0; const D = c => em ? '#000' : c;
    for (let i = 0; i < n; i++) {
      const X = i * w; x.fillStyle = D('#8f887e'); x.fillRect(X, 0, w, h);
      if (i === 3 || i === 6) { const g = x.createLinearGradient(X, 0, X + w, 0); g.addColorStop(0, D(i === 3 ? '#4c575c' : '#553a2d')); g.addColorStop(.5, D(i === 3 ? '#748288' : '#7d5946')); g.addColorStop(1, D(i === 3 ? '#4f5a5f' : '#583d30')); x.fillStyle = g; x.fillRect(X + 24, 46, w - 48, h - 46); if (!em) { for (let y = 50; y < h; y += 15) { x.fillStyle = 'rgba(0,0,0,.34)'; x.fillRect(X + 24, y, w - 48, 4); x.fillStyle = 'rgba(255,255,255,.12)'; x.fillRect(X + 24, y + 5, w - 48, 2); } x.fillStyle = '#222'; x.fillRect(X + w / 2 - 30, h - 46, 60, 12); } continue; }
      const c = ['#ffce8a', '#fff0d6', '#ffb95e', 0, '#dcecff', '#ffc394', 0, '#fff3da'][i], b = ['#7c4f28', '#8c8374', '#6d4320', 0, '#71808f', '#80503a', 0, '#8b7a5c'][i], g = x.createLinearGradient(0, 46, 0, h); g.addColorStop(0, c); g.addColorStop(.75, b); g.addColorStop(1, em ? '#1c120a' : '#4b382a'); x.save(); x.beginPath(); x.rect(X + 24, 46, w - 48, h - 58); x.clip(); x.fillStyle = g; x.fillRect(X, 0, w, h);
      for (let r = 0; r < 4; r++) { // 棚と商品（びん・箱・丸い物を列でそろえる）
        const y = 190 + r * 62; let a = X + 40; x.fillStyle = 'rgba(0,0,0,.16)'; x.fillRect(X + 32, y - 50, w - 64, 50);
        while (a < X + w - 60) { const k = Math.floor(rnd(4)), nn = Math.floor(rnd(3, 7)), hue = pick([8, 28, 44, 95, 150, 205, 350]), sat = rnd(25, 60), li = rnd(30, 62), bw = rnd(11, 20), bh = rnd(24, 42); for (let q = 0; q < nn && a < X + w - 56; q++) { x.fillStyle = `hsl(${hue + rnd(-6, 6)},${sat}%,${li * (em ? .8 : 1)}%)`; if (k === 0) { x.fillRect(a, y - bh, bw - 3, bh); x.fillRect(a + bw * .25, y - bh - 8, bw * .35, 9); } else if (k === 1) { x.beginPath(); x.arc(a + bw / 2, y - bw / 2, bw / 2, 0, 7); x.fill(); } else x.fillRect(a, y - bh * .8, bw - 2, bh * .8); x.fillStyle = 'rgba(255,255,255,.28)'; x.fillRect(a + 1, y - bh * .7, 2, bh * .5); a += bw; } a += rnd(6, 22); }
        x.fillStyle = em ? '#241508' : '#3a2a20'; x.fillRect(X + 30, y, w - 60, 6);
      }
      for (let k = 0; k < 3; k++) { const lx = X + 110 + k * 146; x.fillStyle = '#1b1512'; x.fillRect(lx - 1, 46, 3, 52); x.beginPath(); x.moveTo(lx - 26, 116); x.lineTo(lx + 26, 116); x.lineTo(lx + 9, 94); x.lineTo(lx - 9, 94); x.fill(); const q = x.createRadialGradient(lx, 122, 2, lx, 122, 60); q.addColorStop(0, 'rgba(255,250,230,1)'); q.addColorStop(.2, 'rgba(255,235,190,.6)'); q.addColorStop(1, 'rgba(255,220,160,0)'); x.fillStyle = q; x.fillRect(lx - 60, 62, 120, 120); }
      if (rnd() < .75) { const px = X + rnd(120, 360), t = pick(['#2b2f3a', '#5b2f2a', '#2c4a44']); x.fillStyle = '#1a1310'; x.beginPath(); x.ellipse(px, 262, 17, 21, 0, 0, 7); x.fill(); x.fillStyle = t; x.beginPath(); x.moveTo(px - 38, 400); x.quadraticCurveTo(px - 42, 296, px - 12, 286); x.lineTo(px + 12, 286); x.quadraticCurveTo(px + 42, 296, px + 38, 400); x.fill(); }
      x.fillStyle = em ? '#3a2412' : '#6b4a30'; x.fillRect(X + 24, 400, w - 48, h); x.fillStyle = em ? '#5a3a1e' : '#94694a'; x.fillRect(X + 24, 396, w - 48, 9); x.restore();
      if (!em) { const r = x.createLinearGradient(X, 0, X + w, h); r.addColorStop(.2, 'rgba(255,255,255,0)'); r.addColorStop(.3, 'rgba(255,255,255,.13)'); r.addColorStop(.42, 'rgba(255,255,255,0)'); x.fillStyle = r; x.fillRect(X + 24, 46, w - 48, h - 58); }
      x.fillStyle = D('#1f1c1b'); for (const a of [20, 172, 332, 482]) x.fillRect(X + a, 46, 9, h); x.fillRect(X + 20, 40, w - 40, 10); x.fillRect(X + 20, h - 14, w - 40, 14); if (!em) { x.fillStyle = '#c9ccd0'; x.fillRect(X + 316, 280, 6, 70); }
    }
  };
  const a = canvasTex(n * w, h, draw(false)), e = canvasTex(n * w, h, draw(true));
  const m = mat({ map: a, emissiveMap: e, emissive: 0xffffff, emissiveIntensity: 1.0, roughness: .22, metalness: .1, envMapIntensity: 1.1 }); EMIT.push([m, 1, .16]); return m;
}
const SIGNS = STG.signs;
function signTex() {
  const col = [['#e8432e', '#fff'], ['#10214d', '#ffd98a'], ['#0d7a4f', '#fff'], ['#ffc531', '#7a1410'], ['#f4f4ef', '#c02020'], ['#1b1b22', '#7be3ff'], ['#2456c8', '#fff'], ['#5a2142', '#ffd6e6']];
  return canvasTex(1024, 1024, x => SIGNS.forEach((s, i) => { const X = i % 2 * 512, Y = (i >> 1) * 128, c = col[(i * 5 + (i >> 1)) % 8]; x.fillStyle = c[0]; x.fillRect(X, Y, 512, 128); x.strokeStyle = c[1]; x.lineWidth = 5; x.strokeRect(X + 10, Y + 10, 492, 108); x.fillStyle = c[1]; x.font = '800 82px "Zen Kaku Gothic New",Arial'; x.textAlign = 'center'; x.fillText(s, X + 256, Y + 94, 450); }));
}

function buildCity(scene, logo, ground) {
  const M = { ...Object.fromEntries([...new Set([...STG.kinds, 'deco'])].map(k => [k, facade(k)])), tower: facade('tower'), store: storeTex(), plain: mat({ vertexColors: true, roughness: .85 }), metal: mat({ vertexColors: true, roughness: .3, metalness: .7 }), glow: new THREE.MeshBasicMaterial({ vertexColors: true }) };
  const st = signTex(); M.sign = new THREE.MeshBasicMaterial({ map: st, color: new THREE.Color(1.5, 1.5, 1.5) }); GLOWS.push([M.glow, .22], [M.sign, .52]);
  const chunks = {}, B = (k, x, z) => { const id = k + (x >> 7) + ',' + (z >> 7); return (chunks[id] || (chunks[id] = { k, g: new Geo() })).g; };
  const boards = [], ID = V(), pal = STG.pal.map(C), dk = C(0x2a2a2e), wht = new THREE.Color(1, 1, 1), conc = C(0x8d8880);
  const wires = [];

  // 建物1棟。c=正面中央の地面 n=道の向き
  function building(c, n, w, d, floors, kind, o = {}) {
    const ry = Math.atan2(n.x, n.z), g0 = 4, fh = 3.4, h = floors * fh, col = o.col || pick(pal).clone().multiplyScalar(rnd(.8, 1.05)), x = c.x, z = c.z, u0 = Math.floor(rnd(4)) / 4, v0 = Math.floor(rnd(4)) / 4;
    const uvf = (W, H) => { const a = Math.max(1, Math.round(W / 3)) / 4, b = H / 13.6; return [u0, v0, u0 + a, v0, u0 + a, v0 + b, u0, v0 + b]; };
    const P = B('plain', x, z), arc = !o.plain && !o.nocol && kind !== 'tower' && w > 6.4 && Math.abs(n.x + n.z) === 1 && rnd() < .34 && SPOTS.every(q => Math.hypot(q.car.x - x, q.car.z - z) > 15); if (arc) ARC.push([x + n.x * 1.1, z + n.z * 1.1, Math.abs(n.z) * w / 2 + Math.abs(n.x) * 1.5 + .5, Math.abs(n.x) * w / 2 + Math.abs(n.z) * 1.5 + .5]);
    B(kind, x, z).box(c, ry, 0, g0 + h / 2, -d / 2, w, h, d, kind === 'tower' ? wht : col, 'xXzZ', uvf);
    P.box(c, ry, 0, g0 + h + .25, -d / 2, w + .3, .5, d + .3, col.clone().multiplyScalar(.8), 'xXzZY');
    P.box(c, ry, 0, g0 / 2, -d / 2 - .1, w, g0, d - .2, col.clone().multiplyScalar(.7), 'xXz');
    const bays = Math.max(1, Math.round(w / 4)); for (let i = 0; i < bays; i++) { const k = Math.floor(rnd(8)); B('store', x, z).box(c, ry, -w / 2 + (i + .5) * w / bays, g0 / 2, -.4, w / bays, g0, .5, wht, 'Z', () => [k / 8, 0, (k + 1) / 8, 0, (k + 1) / 8, 1, k / 8, 1]); P.box(c, ry, -w / 2 + i * w / bays, g0 / 2, -.05, .35, g0, .4, col); }
    if (kind !== 'tower') {
      const bal = rnd() < .7;
      for (let f = 0; f < floors; f++) {
        const y = g0 + f * fh;
        if (bal && kind !== 'deco' && kind !== 'tile' && !STG.escape && !(arc && !f)) { P.box(c, ry, 0, y + .06, .45, w - .1, .16, 1.0, col.clone().multiplyScalar(.9)); P.box(c, ry, 0, y + 1.05, .9, w - .1, .07, .07, dk); for (let i = 0; i <= w * 2.2; i++) P.box(c, ry, -w / 2 + .1 + i * (w - .2) / Math.floor(w * 2.2 + 1), y + .58, .9, .03, .95, .03, dk, 'xXzZ'); }
        else if (kind === 'deco') P.box(c, ry, 0, y + .02, .1, w + .2, .22, .5, col.clone().multiplyScalar(1.1));
        if (rnd() < .55) P.box(c, ry, rnd(-w / 2 + .8, w / 2 - .8), y + 2.75, .3, .9, .6, .4, C(0xb9bab8));
      }
      if (!o.plain) {
        const wp = (X, y, Z) => [c.x + X * Math.cos(ry) + Z * Math.sin(ry), y, c.z - X * Math.sin(ry) + Z * Math.cos(ry)], ac = C(pick([0xc8262c, 0x14806c, 0x2a62b0, 0xe89a1e, 0xe0602a, 0x18a09a])), n2 = [n.x * .37, .93, n.z * .37], n3 = n2.map(v => -v);
        if (arc) { // 柱の並ぶ回廊
          const tr = pick(pal), cc = C(0xf6f1e6); P.box(c, ry, 0, g0 - .12, 1.08, w, .34, 2.16, cc); P.box(c, ry, 0, g0 + .12, 2.12, w, .22, .16, tr); P.box(c, ry, 0, g0 + .5, 2.1, w, .06, .06, cc);
          for (let i = 0; i <= w * 1.6; i++) P.box(c, ry, -w / 2 + .1 + i * (w - .2) / Math.floor(w * 1.6 + 1), g0 + .32, 2.1, .06, .34, .06, cc, 'xXzZ');
          const k = Math.max(2, Math.round(w / 3.4)); for (let i = 0; i <= k; i++) { const q = wp(-w / 2 + .3 + i * (w - .6) / k, 0, 1.92); P.add(cyl(.2, 3.5, 14, .17), M4(q[0], 1.95, q[2]), cc); P.add(cyl(.215, .3, 14), M4(q[0], .95, q[2]), tr); P.box(V(q[0], 0, q[2]), ry, 0, .24, 0, .52, .3, .52, cc); P.box(V(q[0], 0, q[2]), ry, 0, 3.66, 0, .5, .16, .5, cc); posts.push([q[0], q[2], .24]); }
        } else for (let i = 0, k = Math.max(4, Math.round((w - .6) / .55)); i < k; i++) { // しま模様の日よけ
          const x0 = -w / 2 + .3 + i * (w - .6) / k, x1 = x0 + (w - .6) / k, q = i % 2 ? wht : ac, A = wp(x0, g0 - .28, .06), D = wp(x1, g0 - .28, .06), E = wp(x0, g0 - .86, 1.5), F = wp(x1, g0 - .86, 1.5); P.quad(E, F, D, A, n2, q); P.quad(A, D, F, E, n3, q.clone().multiplyScalar(.75)); const e0 = wp(x0, g0 - 1.1, 1.5), f0 = wp(x1, g0 - 1.1, 1.5); P.quad(e0, f0, F, E, [n.x, 0, n.z], q); P.quad(E, F, f0, e0, [-n.x, 0, -n.z], q); }
        if (kind === 'deco') { const fc = pick(pal), fw = rnd(.7, 1.3); P.box(c, ry, 0, g0 + h / 2 + 1, .3, fw, h + 2.4, .5, fc); for (const k of [-1, 1]) P.box(c, ry, k * fw * .75, g0 + h / 2 + .4, .16, .16, h + 1, .3, wht); }
        const s = Math.floor(rnd(16)), su = [(s % 2) / 2, 1 - ((s >> 1) + 1) / 8, (s % 2 + 1) / 2, 1 - (s >> 1) / 8], uv = () => [su[0], su[1], su[2], su[1], su[2], su[3], su[0], su[3]], sw = Math.min(w - 1, 5.2); B('sign', x, z).box(c, ry, 0, g0 + (arc ? 1.05 : .42), arc ? 2.2 : .62, sw, sw / 4, .12, wht, 'Z', uv);
        if (!arc && rnd() < .45) { const vy = g0 + h * .55; B('sign', x, z).box(c, ry, w / 2 - .5, vy, 1.3, .12, .8, 2.4, wht, 'xX', uv); P.box(c, ry, w / 2 - .5, vy, 1.3, .1, .9, 2.5, dk, 'yYzZ'); }
        if (rnd() < STG.neon) { const c2 = pick([[4, .5, 1.3], [.4, 2.6, 4], [4, 1.6, .3], [3.6, .3, .3]]), q = new THREE.Color(...c2); for (const X of [-w / 2 + .1, w / 2 - .1]) B('glow', x, z).box(c, ry, X, g0 + h / 2, .14, .09, h, .09, q); B('glow', x, z).box(c, ry, 0, g0 + h - .1, .14, w, .09, .09, q); }
      }
      if (STG.escape && !o.plain && w > 7 && rnd() < .55) { // 非常階段
        const X0 = rnd(-w / 4, w / 4), bk = C(0x1d2222); for (let f = 1; f < floors; f++) { const y = g0 + f * fh - .25; P.box(c, ry, X0, y, .62, 3.6, .07, 1.1, bk); for (const yy of [.5, .95]) P.box(c, ry, X0, y + yy, 1.14, 3.6, .045, .045, bk); for (let q = 0; q <= 6; q++) P.box(c, ry, X0 - 1.8 + q * .6, y + .5, 1.14, .035, .95, .035, bk, 'xXzZ'); if (f > 1) for (let q = 0; q < 8; q++) P.box(c, ry, X0 + (f % 2 ? 1 : -1) * (1.3 - q * .36), y - fh + .2 + q * .42, .62, .4, .05, .7, bk); } }
      if (STG.roof && !o.nocol) { const sl = C(0x4d5662); P.box(c, ry, 0, g0 + h + 1.5, -d / 2, w - .5, 2.4, d - 1.1, sl); P.box(c, ry, 0, g0 + h + 2.75, -d / 2, w - 1.4, .5, d - 2.4, sl.clone().multiplyScalar(.8)); for (let q = 0, k = Math.max(1, Math.round(w / 3.4)); q < k; q++) { const X = -w / 2 + (q + .5) * w / k; P.box(c, ry, X, g0 + h + 1.45, -.35, 1.3, 1.7, .9, C(0xe9e2d2)); P.box(c, ry, X, g0 + h + 1.4, .12, .8, 1.1, .04, C(0x232a31)); } }
      if (!STG.roof) for (let i = 0; i < 2; i++) if (rnd() < .7) { const X = rnd(-w / 2 + 1, w / 2 - 1), Z = rnd(-d + 1.5, -2), m = M4(c.x + X * Math.cos(ry) + Z * Math.sin(ry), g0 + h + 1.5, c.z - X * Math.sin(ry) + Z * Math.cos(ry)); B('metal', x, z).add(cyl(.62, 1.5, 14), m, C(0xb8bcc2)); }
      if (!STG.roof && rnd() < .5) P.box(c, ry, rnd(-1, 1), g0 + h + 1.4, -d * .6, w * .4, 2.6, d * .3, col.clone().multiplyScalar(.75));
    } else {
      P.box(c, ry, 0, g0 + h + 1.6, -d / 2, w * .5, 3, d * .5, conc); const q = new THREE.Color(5, .15, .1); B('glow', x, z).box(c, ry, 0, g0 + h + 3.4, -d / 2, .4, .4, .4, q);
      if (rnd() < .5) { const nq = new THREE.Color(...pick([[2.6, 1.5, .6], [.5, 1.6, 3], [3, .5, 1.6]])); for (const a of [-1, 1]) B('glow', x, z).box(c, ry, a * w / 2, g0 + h / 2, .05, .16, h, .16, nq); }
    }
    if (!o.nocol) { const tx = Math.abs(n.z) * w / 2 + Math.abs(n.x) * d / 2, tz = Math.abs(n.x) * w / 2 + Math.abs(n.z) * d / 2; addCol(c.x - n.x * d / 2, c.z - n.z * d / 2, tx, tz); }
  }
  // 道に面した建物の列
  function row(mid, n, len, d, gap, o = {}) {
    const t = V(n.z, 0, -n.x); let a = -len / 2;
    while (a < len / 2 - 3) {
      if (gap && a < gap / 2 && a > -gap / 2 - .01) { a = gap / 2; continue; }
      const end = gap && a < 0 ? -gap / 2 : len / 2; let w = Math.min(rnd(6.5, 12), end - a); if (end - a - w < 4.5) w = end - a;
      if (w < 3) { a = end + (gap && a < 0 ? .01 : 0); continue; }
      building(mid.clone().addScaledVector(t, a + w / 2), n, w, d, Math.floor(rnd(...STG.fl)), pick(STG.kinds), o); a += w; if (gap && Math.abs(a + gap / 2) < .02) a = gap / 2;
    }
  }
  const spotAt = { '0,0': 3, '1,0': 0, '3,0': 0, '4,1': 2, '0,2': 2, '1,1': 1, '3,2': 1, '2,4': 0, '4,4': 3, '0,4': 1, '2,0': 0, '4,3': 1 }; // どの街区のどの面に駐車スペースを置くか
  const H0 = 21.8, slab = new Geo();
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const c = V(i * S + 32, 0, j * S + 32), id = i + ',' + j;
    slab.box(c, 0, 0, .06, 0, 50, .12, 50, wht, 'xXzZY');
    if (id === '2,2') { ({ pp: monument, sv: lions, sr: temple, hc: lotus, ny: spire }[CITY] || lattice)(c); continue; }
    if (id === '1,3') { ({ pp: market, sv: cove, sr: stalls, hc: hall, tk: shrine, pr: arch, ny: screens })[CITY](c); continue; }
    if (id === '3,3') { park(c); continue; }
    const sp = spotAt[id];
    NORM.forEach((n, k) => row(c.clone().addScaledVector(n, H0), n, k < 2 ? 43.6 : 19.6, 12, sp === k ? (k < 2 ? 22 : 19.7) : 0));
    const f = STG.low ? 3 : STG.roof ? 5 : rnd() < (STG.hi ? .95 : .5) ? Math.floor(rnd(6, 16) * (STG.hi ? 1.8 : 1)) : 4; building(c.clone().addScaledVector(NORM[0], 9.8), NORM[0], 19.6, 19.6, f, f > 5 ? 'tower' : 'deco', { plain: 1 });
    if (sp !== undefined) {
      const n = NORM[sp], p = c.clone().addScaledVector(n, H0 - 6); SPOTS.push({ id, n, car: p, stop: c.clone().addScaledVector(n, 32 - 4.4), yaw: Math.atan2(n.z, -n.x) });
      if (id === '2,0') continue; // 本社の敷地（shop.js で建てる）
      const ry = Math.atan2(n.x, n.z), w = sp < 2 ? 10.6 : 9.4, P0 = B('plain', p.x, p.z), hw = sp < 2 ? 11 : 9.85, L2 = (x, y, z) => V(p.x + x * Math.cos(ry) + z * Math.sin(ry), y, p.z - x * Math.sin(ry) + z * Math.cos(ry));
      for (const a of [-1, 1]) { // 両わきの壁：木の格子・間接光・のぼり
        P0.box(p, ry, a * (hw - .05), 1.75, 0, .06, 3.5, 11.6, C(0x2a2320)); for (let q = 0; q < 26; q++) P0.box(p, ry, a * (hw - .16), 1.8, -5.6 + q * .45, .12, 3.3, .2, C(q % 3 ? 0x8a5a38 : 0x7a4c2e)); B('glow', p.x, p.z).box(p, ry, a * (hw - .16), 3.62, 0, .1, .06, 11.6, new THREE.Color(3.2, 1.9, .8));
        flags.push([L2(a * (hw - 1.1), .12, 5.2), ry]); for (const z of [-3.2, .2, 3.4]) { P0.box(p, ry, a * (hw - .7), .4, z, .7, .6, .7, C(0x2c2c30)); bushes.push([L2(a * (hw - .7), .85, z), .55]); }
      }
      P0.box(p, ry, 0, .125, 0, 6.6, .02, 3.4, C(0x1c1c20), 'Y'); for (const a of [-1, 1]) { P0.box(p, ry, 0, .14, a * 1.7, 6.7, .02, .09, C(0xd9ab5e), 'Y'); P0.box(p, ry, a * 3.3, .14, 0, .09, .02, 3.4, C(0xd9ab5e), 'Y'); }
      for (let q = 0; q < 2; q++) for (let k = 0; k < 15; k++) { const u = k / 14, X = lerp(-hw, hw, u), Y = 5.3 - Math.sin(u * Math.PI), Z = q ? 3.6 : -3.4; B('glow', p.x, p.z).add(new THREE.IcosahedronGeometry(.065, 0), M4(...L2(X, Y, Z).toArray()), new THREE.Color(5, 3, 1.3)); if (k) { const v = (k - 1) / 14; wires.push(...L2(lerp(-hw, hw, v), 5.36 - Math.sin(v * Math.PI), Z).toArray(), ...L2(X, Y + .06, Z).toArray()); } }
      B('glow', p.x, p.z).box(p, ry, 0, 3.6, -5.85, w * 1.4, .1, .1, new THREE.Color(3.4, 2.3, 1.2)); B('plain', p.x, p.z).box(p, ry, 0, 3.8, -5.6, w * 1.5, .12, 1.1, dk);
      for (const a of [-1, 1]) { B('plain', p.x, p.z).box(p, ry, a * w * .86, .45, -5, .9, .7, .9, C(0x7a4a34)); bushes.push([p.clone().add(V(Math.cos(ry) * a * w * .86 - Math.sin(ry) * 5, .9, -Math.sin(ry) * a * w * .86 - Math.cos(ry) * 5)), .75]); }
    }
  }
  // 外周
  for (let i = 0; i < N; i++) { const m = i * S + 32; row(V(m, 0, -10.2), NORM[0], 43.6, 14); row(V(m, 0, EXT + 10.2), NORM[1], 43.6, 14); row(V(-10.2, 0, m), NORM[2], 43.6, 14); }
  for (let i = 0; i <= N; i++) { building(V(i * S, 0, -12), NORM[0], 20.4, 14, Math.floor(rnd(3, 8)), 'deco'); building(V(i * S, 0, EXT + 12), NORM[1], 20.4, 14, Math.floor(rnd(3, 8)), 'shop'); building(V(-12, 0, i * S), NORM[2], 20.4, 14, Math.floor(rnd(3, 8)), 'deco'); }
  slab.box(ID, 0, EXT / 2, .06, -32, EXT + 80, .12, 50, wht, 'ZY'); slab.box(ID, 0, EXT / 2, .06, EXT + 32, EXT + 80, .12, 50, wht, 'zY'); slab.box(ID, 0, -32, .06, EXT / 2, 50, .12, EXT + 16, wht, 'XY');
  // 川沿いの遊歩道
  slab.box(ID, 0, EXT + (STG.sea ? 26 : 16), .06, EXT / 2, STG.sea ? 38 : 18, .12, EXT + 40, STG.sea ? wht : wht, 'xXY'); if (STG.sea) beach(); else { const P = B('plain', EXT + 24, 160); P.box(ID, 0, EXT + 24.6, .5, EXT / 2, .35, .9, EXT + 40, conc); for (let z = -10; z < EXT + 12; z += 5) P.box(ID, 0, EXT + 24.6, .75, z, .6, 1.4, .6, C(0xa89f90)); }
  for (let z = 2; z < EXT + 8; z += 6.4) { palms.push([V(EXT + 13.4 + rnd(-.4, .4), 0, z), rnd(.95, 1.25)]); palms.push([V(EXT + 16.4 + rnd(-.6, .6), 0, z + 2.4), rnd(.8, 1.3)]); palms.push([V(EXT + 19 + rnd(-.3, .3), 0, z + 4.6), rnd(.9, 1.35)]); bushes.push([V(EXT + 13, .3, z + 1.6), .7], [V(EXT + 13, .3, z + 4.8), .62]); }
  for (let z = 8; z < EXT; z += 16) { const F = B('plain', EXT + 23, z); F.box(ID, 0, EXT + 23, 4, z, .09, 8, .09, C(0xc8c8c8)); F.box(ID, 0, EXT + 22.1, 7.1, z, 1.7, 1.1, .03, C(pick([0xa8272b, 0xd9ab5e, 0x2a4f9a, 0xe6e6e6]))); }
  // 遠くの高層ビル（霞む）
  for (let i = 0; i < 46; i++) { const a = rnd(Math.PI * .62, Math.PI * 1.9 + .3), r = rnd(255, 420), f = Math.floor(STG.low ? rnd(2, 5) : rnd(9, STG.sea ? 26 : 38)); building(V(160 + Math.sin(a) * r, 0, 160 + Math.cos(a) * r), pick(NORM), rnd(16, 28), rnd(16, 28), STG.roof ? 5 : f, STG.roof ? 'col' : 'tower', { nocol: 1 }); }
  for (let i = 0; i < 40; i++) { const z = rnd(-260, 580); B('plain', 560, z).box(ID, 0, 560 + rnd(60), rnd(2, 7), z, rnd(10, 40), rnd(6, 18), rnd(10, 40), dk); B('glow', 558, z).box(ID, 0, 554, rnd(2, 9), z, .5, .5, .7, new THREE.Color(3, 1.8, .7)); }

  // シアヌークビル：砂浜・日よけ・舟・海
  function beach() {
    const cols = [0xe5483d, 0xf5c33b, 0x2f8fd0, 0xf4f0e6, 0x35a06a], P = z => B('plain', EXT + 28, z); for (let z = 4; z < EXT; z += 11) { const x = EXT + 27 + rnd(-2, 7), k = C(pick(cols)); P(z).add(cyl(.05, 2.5, 6), M4(x, 1.3, z), C(0xe8e0cc)); P(z).add(new THREE.ConeGeometry(1.75, .75, 10), M4(x, 2.6, z), k); for (const a of [-1, 1]) { P(z).box(V(x, 0, z), .2 * a, 0, .36, a * 1.1, 1.9, .12, .62, C(0xf4f0e6)); P(z).box(V(x, 0, z), .2 * a, .85, .6, a * 1.1, .5, .5, .62, k); } }
    for (let z = 22; z < EXT; z += 58) { const x = EXT + 52 + rnd(6), k = C(pick(cols)); P(z).box(V(x, 0, z), .3, 0, .5, 0, 7, .9, 1.7, k); P(z).box(V(x, 0, z), .3, 0, 1, 0, 7.4, .16, 2, C(0xf4f0e6)); P(z).box(V(x, 0, z), .3, .4, 2.5, 0, 3, .12, 2, C(0xf4f0e6)); for (const a of [-1, 1]) P(z).box(V(x, 0, z), .3, .4 + a * 1.3, 1.7, 0, .1, 1.6, 1.6, C(0x9a6a40)); }
    for (let z = -8; z < EXT + 10; z += 1) P(z).box(ID, 0, EXT + 45 + Math.sin(z * .21) * 1.1, .13, z, 1.1, .05, 1.05, C(0xf6fbfb), 'Y'); // 波打ちぎわ
  }
  // 金色のライオン2頭の広場（形は自作）
  function lions(c) {
    const P = B('plain', c.x, c.z), g = C(0xd9a22e), d = C(0xa8741c), w = C(0xe9e2d2), ball = (x, y, z, r, k = g, sx = 1, sy = 1, sz = 1) => P.add(new THREE.SphereGeometry(r, 14, 10), M4(c.x + x, y, c.z + z, 0, 0, 0, sx, sy, sz), k); for (let k = 0; k < 3; k++) P.add(cyl(15 - k * 2.6, .7, 28), M4(c.x, .35 + k * .7, c.z), k % 2 ? C(0xb9b2a4) : w); P.box(c, 0, 0, 3.6, 0, 12, 3.2, 7, w); P.box(c, 0, 0, 5.3, 0, 12.8, .4, 7.8, C(0xb9b2a4));
    for (const a of [1, -1]) { const X = a * 2.9; ball(X, 7.9, -.9, 2, g, 1, 1.25, 1.35); ball(X, 9.6, .7, 1.75, g, 1, 1.3, .95); for (const e of [1, -1]) { P.add(limb([c.x + X + e * .95, 5.5, c.z + 2.1], [c.x + X + e * .8, 9.2, c.z + 1.4], .52, .6, 8), null, g); ball(X + e * .95, 5.8, 2.5, .62, g, 1, .6, 1.3); ball(X + e * 1.5, 6.4, -1, 1.15, g, .7, 1, 1.4); ball(X + e * .95, 13.3, .8, .42); ball(X + e * .55, 12.3, 2.55, .15, C(0x20160c)); } for (let q = 0; q < 14; q++) { const f = q / 14 * 6.283; ball(X + Math.sin(f) * 1.45, 11.7 + Math.cos(f) * 1.5, .75, .72, d); } ball(X, 11.8, 1.35, 1.35); ball(X, 11.35, 2.55, .72, g, 1, .8, 1); ball(X, 11.65, 3.2, .2, C(0x3a2410)); P.add(limb([c.x + X, 6.4, c.z - 3.2], [c.x + X + a * 1.2, 9.6, c.z - 4], .22, .16, 6), null, g); ball(X + a * 1.2, 9.8, -4, .5, d); }
    for (let k = 0; k < 16; k++) { const a = k / 16 * 6.283; B('glow', c.x, c.z).box(c, 0, Math.sin(a) * 14, .8, Math.cos(a) * 14, .4, .14, .4, new THREE.Color(4, 2.6, 1)); if (k % 2) palms.push([V(c.x + Math.sin(a) * 19.5, 0, c.z + Math.cos(a) * 19.5), rnd(.9, 1.2)]); } addCol(c.x, c.z, 13, 13);
  }
  // 海の家：草ぶき屋根の小屋と色の日よけ
  function cove(c) {
    const P = B('plain', c.x, c.z), w = C(0x9a6a40), r = C(0xb59458); P.box(c, 0, 0, .15, 0, 42, .2, 42, C(0xe4cf9c), 'Y'); P.box(c, 0, 0, .5, 0, 15, .7, 15, w); for (const x of [-6.5, 0, 6.5]) for (const z of [-6.5, 6.5]) P.add(cyl(.2, 4.4, 8), M4(c.x + x, 2.8, c.z + z), w); for (let i = 0; i < 6; i++) P.add(new THREE.ConeGeometry(12.6 - i * 2, 2.1, 4), M4(c.x, 5.6 + i * .95, c.z, 0, Math.PI / 4), i % 2 ? r : C(0xa5854c)); B('glow', c.x, c.z).box(c, 0, 0, 4.6, 0, 13, .1, .1, new THREE.Color(4, 2.5, 1)); P.box(c, 0, 0, 1.6, 0, 7, 1.5, 2, C(0x6d4527)); addCol(c.x, c.z, 7.8, 7.8);
    for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283, x = Math.sin(a) * 15, z = Math.cos(a) * 15; if (k % 2) { P.add(cyl(.06, 2.6, 6), M4(c.x + x, 1.4, c.z + z), C(0xe8e0cc)); P.add(new THREE.ConeGeometry(1.9, .8, 10), M4(c.x + x, 2.8, c.z + z), C([0xe5483d, 0xf5c33b, 0x2f8fd0][k % 3])); } else palms.push([V(c.x + x * 1.25, 0, c.z + z * 1.25), rnd(1, 1.3)]); }
  }
  // シェムリアップ：石の塔が5つ並ぶ寺院と、水ぎわ
  function temple(c) {
    const P = B('plain', c.x, c.z), a = C(0x9c8f78), b = C(0x857a66), e = C(0xb0a387); P.box(c, 0, 0, .16, 0, 44, .2, 44, C(0x3b5a2c), 'Y'); for (const x of [-1, 1]) P.box(c, 0, x * 13, .3, 17, 15, .1, 7, C(0x2f5f70), 'Y'); P.box(c, 0, 0, .5, 16, 4.4, .7, 11, e); for (const x of [-2.1, 2.1]) for (let z = 11; z < 22; z += 1.6) P.box(c, 0, x, 1.1, z, .3, .8, .3, a);
    const T = [[30, 2.6], [22, 3], [14, 3.2]]; let y = .2; for (const [w, h] of T) { P.box(c, 0, 0, y + h / 2, -3, w, h, w * .8, b); P.box(c, 0, 0, y + h, -3, w + .8, .5, w * .8 + .8, e); for (let i = 0; i < w / 1.5; i++) for (const s of [1, -1]) P.box(c, 0, -w / 2 + .75 + i * 1.5, y + h * .5, -3 + s * (w * .4 + .06), .5, h * .7, .3, a); y += h + .2; }
    const bud = (x, z, y0, k) => { let r = 2.1 * k, q = y0; P.box(c, 0, x, q + 1.6 * k, z, r * 1.9, 3.2 * k, r * 1.9, b); q += 3.2 * k; for (let i = 0; i < 8; i++) { const R = r * [1.06, 1.12, 1.08, .98, .84, .66, .46, .26][i]; P.add(cyl(R, .95 * k, 12, R * .9), M4(c.x + x, q + .48 * k, c.z + z), i % 2 ? a : b); for (let n = 0; n < 8 && i < 6; n++) { const f = n / 8 * 6.283; P.add(new THREE.ConeGeometry(.24 * k, .9 * k, 4), M4(c.x + x + Math.sin(f) * R, q + .8 * k, c.z + z + Math.cos(f) * R), e); } q += .92 * k; } P.add(new THREE.ConeGeometry(.3 * k, 1.8 * k, 8), M4(c.x + x, q + .8 * k, c.z + z), e); };
    for (const x of [-1, 1]) for (const z of [-1, 1]) bud(x * 8.6, -3 + z * 6.4, 6, .95); bud(0, -3, y, 1.7); for (const x of [-1, 1]) B('glow', c.x, c.z).box(c, 0, x * 7, .5, 11, 8, .12, .2, new THREE.Color(4, 2.3, .9)); addCol(c.x, c.z - 3, 16, 13); addCol(c.x, c.z + 16, 2.6, 6); for (let k = 0; k < 10; k++) { const x = (k % 2 ? 1 : -1) * rnd(18, 21); palms.push([V(c.x + x, 0, c.z - 18 + k * 4), rnd(1.1, 1.5)]); }
  }
  // ホーチミン：つぼみの形の高い塔（途中に丸い張り出し）と、時計台のある市場
  function lotus(c) {
    const H = 118, n = 22, G2 = C(0x4f86a0), P = B('metal', c.x, c.z), rr = t => 9 * (1 - Math.pow(t, 2.6)) * (.82 + .3 * Math.sin(Math.PI * Math.min(1, t * 1.15))) + .5; for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n; P.add(cyl(rr(a), H / n, 20, rr(b)), M4(c.x, 5 + H * (a + b) / 2, c.z, 0, 0, 0, 1.15, 1, .85), i % 2 ? G2 : C(0x6fa6bc)); if (i % 3 === 0) B('glow', c.x, c.z).add(cyl(rr(a) + .08, .22, 20), M4(c.x, 5 + H * a, c.z, 0, 0, 0, 1.15, 1, .85), new THREE.Color(1.4, 2.6, 3.4)); }
    P.add(cyl(6.4, 1.1, 24, 7.4), M4(c.x + 9.5, 86, c.z), C(0xd6dde2)); P.add(limb([c.x, 80, c.z], [c.x + 9, 85.6, c.z], 1.2, 2.2, 10), null, C(0xd6dde2)); P.add(limb([c.x, H + 4, c.z], [c.x, H + 17, c.z], .35, .06, 6), null, C(0xd6dde2)); const Q = B('plain', c.x, c.z); Q.box(c, 0, 0, 2.5, 0, 27, 5, 23, C(0xd9d2c2)); Q.box(c, 0, 0, 5.2, 0, 28, .5, 24, conc); for (const n of NORM) B('glow', c.x, c.z).box(c, Math.atan2(n.x, n.z), 0, 2.3, (n.x ? 13.5 : 11.5) + .05, 14, 2.6, .06, new THREE.Color(2.4, 1.8, .9)); addCol(c.x, c.z, 14, 12); for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283; palms.push([V(c.x + Math.sin(a) * 20, 0, c.z + Math.cos(a) * 20), rnd(.85, 1.1)]); }
  }
  function hall(c) {
    const P = B('plain', c.x, c.z), y = C(0xe6c98a), r = C(0xa5532f), w = C(0xf2ead6); P.box(c, 0, 0, 2.7, 0, 34, 5.4, 30, y); P.box(c, 0, 0, 5.7, 0, 35, .6, 31, w); for (let i = 0; i < 5; i++) P.box(c, 0, 0, 6.4 + i * .75, 0, 33 - i * 5.4, .8, 29 - i * 4.6, i % 2 ? r : C(0xb8623a)); for (const n of NORM) { const a = Math.atan2(n.x, n.z), D = n.x ? 17 : 15, at = (x, h, z, W, HH, d, k) => P.box(c, a, x, h, z, W, HH, d, k); at(0, 5.5, D + .6, 7, 11, 3.4, y); at(0, 11.3, D + .6, 7.8, .6, 4.2, w); at(0, 13, D + .6, 5, 3, 3, y); at(0, 14.9, D + .6, 5.8, .7, 3.8, r); at(0, 15.7, D + .6, 3.6, .9, 2.4, r); for (const e of [-1, 0, 1]) at(e * 2.1, 2.2, D + 2.32, 1.5, 3.8, .1, C(0x3a2c22)); const q = c.clone().addScaledVector(n, D + 2.4); P.add(cyl(1.15, .16, 20), M4(q.x, 9.2, q.z, n.z ? Math.PI / 2 : 0, 0, n.x ? Math.PI / 2 : 0), w); P.box(c, a, 0, 9.55, D + 2.5, .12, .8, .06, C(0x20160c)); P.box(c, a, .3, 9.2, D + 2.5, .65, .12, .06, C(0x20160c)); for (const e of [-1, 1]) for (let i = 0; i < 3; i++) { const k = pick([0, 1, 2, 5, 7]); B('store', c.x, c.z).box(c, a, e * (6 + i * 3), 1.9, D + .05, 2.6, 3.4, .06, wht, 'Z', () => [k / 8, 0, (k + 1) / 8, 0, (k + 1) / 8, 1, k / 8, 1]); } } addCol(c.x, c.z, 18.6, 16.8);
  }
  // 夜市：色の傘とちょうちん
  function stalls(c) {
    const P = B('plain', c.x, c.z), L = [0xe5483d, 0xf5c33b, 0x2f8fd0, 0xe88bb0, 0x35a06a, 0xf08a2c]; for (let i = -2; i < 3; i++) for (let j = -2; j < 3; j++) { const x = i * 6.4, z = j * 6.4; P.box(c, 0, x, .65, z, 3.4, 1.1, 1.7, C(0x7a4c2e)); for (let q = 0; q < 6; q++) P.box(c, 0, x - 1.35 + q * .54, 1.35, z, .42, .3, 1.2, C(L[(q + i + j + 8) % 6])); P.add(cyl(.06, 2.9, 6), M4(c.x + x, 1.6, c.z + z - 1), C(0xe8e0cc)); P.add(new THREE.ConeGeometry(2.6, 1, 8), M4(c.x + x, 3.4, c.z + z), C(L[(i * 2 + j + 12) % 6])); B('glow', c.x, c.z).add(new THREE.SphereGeometry(.26, 8, 6), M4(c.x + x + 2.6, 3, c.z + z), new THREE.Color(...[[5, 2.4, .7], [5, 1, .6], [4, 3.4, .8]][(i + j + 8) % 3])); } addCol(c.x, c.z, 14.8, 14.8); for (const a of [1, -1]) for (const b of [1, -1]) palms.push([V(c.x + a * 19, 0, c.z + b * 19), 1.2]);
  }
  // 東京とパリ：鉄骨の塔（名前は出さない）
  function lattice(c) {
    const tk = CITY === 'tk', H = tk ? 74 : 82, P = B('metal', c.x, c.z), A = tk ? C(0xd8401e) : C(0x5f4a38), W = tk ? C(0xeeeeea) : A, n = 13, hw = t => (tk ? 10 : 12) * Math.pow(1 - t, 1.9) + .55, y = t => H * Math.pow(t, .92), K = [[1, 1], [1, -1], [-1, -1], [-1, 1]];
    for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, p = hw(a), q = hw(b), Y = y(a), Z = y(b), col = tk && (i >> 1) % 2 ? W : A, r = lerp(.34, .1, a); K.forEach((k, j) => { const m = K[(j + 1) % 4], v = (s, h, t) => [c.x + s[0] * t, h, c.z + s[1] * t]; P.add(limb(v(k, Y, p), v(k, Z, q), r * 1.5, r * 1.4, 6), null, col); P.add(limb(v(k, Z, q), v(m, Z, q), r * .7, r * .7, 5), null, col); if (i) { P.add(limb(v(k, Y, p), v(m, Z, q), r * .5, r * .5, 4), null, col); P.add(limb(v(m, Y, p), v(k, Z, q), r * .5, r * .5, 4), null, col); } }); }
    for (const [t, s] of [[.3, 1.35], [.62, 1.7]]) { const w = hw(t) * 2 * s, yy = y(t); P.box(c, 0, 0, yy, 0, w, 2.4, w, tk ? W : A); B('glow', c.x, c.z).box(c, 0, 0, yy, 0, w + .1, .9, w + .1, new THREE.Color(3.4, 2.3, 1.1), 'xXzZ'); } P.add(limb([c.x, H, c.z], [c.x, H + 14, c.z], .3, .06, 6), null, A);
    for (const k of K) B('glow', c.x, c.z).box(c, 0, k[0] * hw(0), .8, k[1] * hw(0), 1.2, .2, 1.2, new THREE.Color(4, 2.2, .9)); for (const k of K) { addCol(c.x + k[0] * hw(0), c.z + k[1] * hw(0), 1.3, 1.3); B('plain', c.x, c.z).box(c, 0, k[0] * hw(0), .7, k[1] * hw(0), 2.6, 1.4, 2.6, conc); } for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283; palms.push([V(c.x + Math.sin(a) * 20, 0, c.z + Math.cos(a) * 20), rnd(.85, 1.1)]); }
  }
  // 東京：鳥居と社
  function shrine(c) {
    const P = B('plain', c.x, c.z), v = C(0xc8371f), k = C(0x1d1a1a), w = C(0xf0e8da), rf = C(0x39464a);
    for (const [z, s] of [[19, 1.25], [12, 1], [7, .9]]) { for (const x of [-2.6, 2.6]) { P.add(cyl(.3 * s, 5.4 * s, 14, .25 * s), M4(c.x + x * s, 2.7 * s, c.z + z), v); P.add(cyl(.34 * s, .6 * s, 14), M4(c.x + x * s, .3 * s, c.z + z), k); posts.push([c.x + x * s, c.z + z, .35]); } P.box(c, 0, 0, 4.4 * s, z, 6.6 * s, .38 * s, .3 * s, v); P.box(c, 0, 0, 5.45 * s, z, 7.6 * s, .4 * s, .46 * s, v); P.box(c, 0, 0, 5.8 * s, z, 8.1 * s, .28 * s, .62 * s, k); }
    P.box(c, 0, 0, .5, -7, 15, .9, 12, conc); P.box(c, 0, 0, 2.9, -7, 11, 4, 8, w); for (let i = 0; i < 6; i++) for (const z of [-2.8, -11.2]) P.box(c, 0, -5.5 + i * 2.2, 2.9, z, .34, 4, .34, v); for (let i = 0; i < 7; i++) P.box(c, 0, 0, 5.1 + i * .42, -7, 15 - i * .5, .44, 12 - i * 1.75, i ? rf : v); P.box(c, 0, 0, 8.1, -7, 13, .4, .6, k); B('glow', c.x, c.z).box(c, 0, 0, 2.6, -2.95, 4, 2.6, .05, new THREE.Color(3, 1.9, .8));
    for (const a of [1, -1]) for (let i = 0; i < 4; i++) { P.box(c, 0, a * 4.4, .9, 4 + i * 4, .5, 1.8, .5, conc); B('glow', c.x, c.z).box(c, 0, a * 4.4, 2, 4 + i * 4, .42, .44, .42, new THREE.Color(4.2, 2.5, 1)); palms.push([V(c.x + a * 9, 0, c.z + 2 + i * 5), rnd(.9, 1.2)]); } addCol(c.x, c.z - 7, 7.5, 6);
  }
  // パリ：大きな門
  function arch(c) {
    const P = B('plain', c.x, c.z), s = C(0xe4d8c0), t = C(0xd2c4a8), b = (x, y, z, w, h, d, k = s) => P.box(c, 0, x, y, z, w, h, d, k); for (const a of [1, -1]) { b(a * 6.6, 7, 0, 5.4, 14, 9); b(a * 6.6, .9, 0, 6.2, 1.8, 9.8, t); for (const z of [4.65, -4.65]) b(a * 6.6, 7.4, z, 3, 7, .4, t); addCol(c.x + a * 6.6, c.z, 3.1, 4.9); }
    for (let i = 0; i < 9; i++) { const g = (i + .5) / 9 * Math.PI, X = Math.cos(g) * 4.2, Y = 9.6 + Math.sin(g) * 3.6; b(X, (Y + 14.6) / 2, 0, 1.7, 14.6 - Y, 9); } b(0, 15.4, 0, 19.2, 1.8, 9.6, t); b(0, 17.6, 0, 18, 2.8, 8.8); b(0, 19.2, 0, 19, .6, 9.6, t); for (const z of [4.7, -4.7]) B('glow', c.x, c.z).box(c, 0, 0, .3, z * 1.3, 17, .12, .3, new THREE.Color(4, 2.4, 1));
    for (let k = 0; k < 14; k++) { const a = k / 14 * 6.283; palms.push([V(c.x + Math.sin(a) * 19.5, 0, c.z + Math.cos(a) * 19.5), rnd(.8, 1)]); }
  }
  // ニューヨーク：段のある高層ビルと、広告の広場
  function spire(c) { let y = 0; for (const [w, f] of [[30, 9], [23, 9], [17, 11], [11, 6]]) { const h = f * 3.4; B('tower', c.x, c.z).box(c, 0, 0, y + h / 2, 0, w, h, w, wht, 'xXzZ', (W, H) => [0, 0, Math.round(W / 3) / 4, 0, Math.round(W / 3) / 4, H / 13.6, 0, H / 13.6]); B('plain', c.x, c.z).box(c, 0, 0, y + h, 0, w + .5, .7, w + .5, C(0xcfc6b6)); y += h; } const P = B('metal', c.x, c.z); for (const [r, h, r2] of [[4.4, 5, 3], [2.6, 5, 1.2], [.9, 16, .08]]) { P.add(cyl(r, h, 12, r2), M4(c.x, y + h / 2, c.z), C(0xc9ced4)); y += h; } B('glow', c.x, c.z).box(c, 0, 0, 122, 0, 11.3, .5, 11.3, new THREE.Color(4, 3, 1.6), 'xXzZ'); addCol(c.x, c.z, 15, 15); }
  function screens(c) { const P = B('plain', c.x, c.z); B('tower', c.x, c.z).box(c, 0, 0, 19, 0, 17, 38, 17, wht, 'xXzZ', (W, H) => [0, 0, 1.5, 0, 1.5, H / 13.6, 0, H / 13.6]); P.box(c, 0, 0, 38.4, 0, 18, .9, 18, conc); addCol(c.x, c.z, 8.5, 8.5); for (const n of NORM) { boards.push([V(c.x + n.x * 8.9, 14, c.z + n.z * 8.9), Math.atan2(n.x, n.z), 13]); } for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283 + .4; palms.push([V(c.x + Math.sin(a) * 18.5, 0, c.z + Math.cos(a) * 18.5), rnd(.8, 1)]); } }
  function monument(c) { // 蓮の形の塔がある広場
    const red = C(0x9a5038), P = B('plain', c.x, c.z); for (let k = 0; k < 4; k++) P.box(c, 0, 0, .3 + k * .35, 0, 22 - k * 3, .36, 22 - k * 3, C(0xa7a096));
    let y = 1.6, w = 7; for (const [dx, dz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) P.box(c, 0, dx * 2.4, y + 2.6, dz * 2.4, 2, 5.2, 2, red); y += 5.2;
    for (let k = 0; k < 6; k++) { P.box(c, 0, 0, y + .3, 0, w + 1, .6, w + 1, C(0xb0634a)); P.box(c, 0, 0, y + 1.3, 0, w - .4, 1.6, w - .4, red); const cone = new THREE.ConeGeometry(.42, 1.7, 4); for (let q = 0; q < 16; q++) { const e = q % 4 / 4 * 2 - 1, sd = q >> 2, X = [e, 1, -e, -1][sd], Z = [1, -e, -1, e][sd]; P.add(cone, M4(c.x + X * w * .52, y + 1.4, c.z + Z * w * .52), red); } y += 2.1; w *= .8; }
    P.add(new THREE.ConeGeometry(1.1, 5, 10), M4(c.x, y + 2.4, c.z), red);
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) B('glow', c.x, c.z).box(c, 0, a * 8.6, 1.75, b * 8.6, a ? .2 : 9, .12, b ? .2 : 9, new THREE.Color(4, 2.2, .9));
    addCol(c.x, c.z, 11, 11); for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283; palms.push([V(c.x + Math.sin(a) * 19, 0, c.z + Math.cos(a) * 19), rnd(.85, 1.1)]); }
  }
  function market(c) { // 黄色いドームの市場
    const y = C(0xd8b45e), P = B('plain', c.x, c.z), g = new THREE.CylinderGeometry; for (let k = 0; k < 6; k++) { P.add(cyl(13 - k * 2, 2.1, 8, 12.4 - k * 2), M4(c.x, 7 + k * 2, c.z, 0, Math.PI / 8), k % 2 ? y : C(0xe6cc8a)); B('glow', c.x, c.z).add(cyl(12.9 - k * 2, .14, 8), M4(c.x, 8.1 + k * 2, c.z, 0, Math.PI / 8), new THREE.Color(2.6, 1.5, .5)); }
    P.add(cyl(13.4, 6, 8), M4(c.x, 3, c.z, 0, Math.PI / 8), y); for (const n of NORM) { const ry = Math.atan2(n.x, n.z); P.box(c, ry, 0, 2.6, 16, 9, 5, 11, y); P.box(c, ry, 0, 5.5, 16, 7, .9, 11, C(0xe6cc8a)); for (let i = 0; i < 4; i++) for (const s of [1, -1]) { const k = pick([0, 1, 2, 5, 7]); B('store', c.x, c.z).box(c, ry, s * 4.52, 1.9, 12 + i * 2.6, .06, 3.4, 2.4, wht, s > 0 ? 'X' : 'x', () => [k / 8, 0, (k + 1) / 8, 0, (k + 1) / 8, 1, k / 8, 1]); } const p = c.clone().addScaledVector(n, 16); addCol(p.x, p.z, n.x ? 5.5 : 4.5, n.x ? 4.5 : 5.5); }
    addCol(c.x, c.z, 12, 12); for (const a of [1, -1]) for (const b of [1, -1]) palms.push([V(c.x + a * 18, 0, c.z + b * 18), 1.1]);
  }
  function park(c) {
    const P = B('plain', c.x, c.z); P.box(c, 0, 0, .15, 0, 40, .2, 40, C(0x2f4a26), 'Y'); P.box(c, 0, 0, .3, 0, 9, .5, 9, conc); P.box(c, 0, 0, .56, 0, 8, .1, 8, C(0x274a5c)); addCol(c.x, c.z, 4.6, 4.6);
    for (let k = 0; k < 16; k++) { const a = k / 16 * 6.283, r = 12 + (k % 3) * 4; if (k % 2) palms.push([V(c.x + Math.sin(a) * r, 0, c.z + Math.cos(a) * r), rnd(.8, 1.1)]); else { trees.push([V(c.x + Math.sin(a) * r, 0, c.z + Math.cos(a) * r), rnd(.9, 1.3)]); } }
  }

  // 歩道：ヤシ・電柱と電線・街灯
  const lamps = [];
  for (let i = 0; i <= N; i++) for (let j = 0; j < N; j++) for (const o of [16, 48]) for (const s of [1, -1]) {
    const L = i * S, a = j * S + o; lamps.push([V(L + s * 7.9, 0, a), s > 0 ? -Math.PI / 2 : Math.PI / 2]); lamps.push([V(a, 0, L + s * 7.9), s > 0 ? Math.PI : 0]);
  }
  for (let i = 0; i <= N; i++) for (let j = 0; j < N; j++) for (const o of [24, 40]) { if (rnd() < .72) palms.push([V(i * S + 8.6, 0, j * S + o), rnd(.8, 1.05)]); if (rnd() < .62) palms.push([V(j * S + o, 0, i * S - 8.6), rnd(.8, 1.05)]); if (rnd() < .5) trees.push([V(j * S + o + 3, 0, i * S + 8.7), rnd(.55, .75)]); }
  const clear = p => SPOTS.every(s => p.distanceTo(s.car) > 13) && !ARC.some(a => Math.abs(p.x - a[0]) < a[2] && Math.abs(p.z - a[1]) < a[3]); // 駐車スペースの前はあける
  const palmy = STG.tree === 'palm', pl = palmy ? palms.filter(p => clear(p[0])) : [], tr = (palmy ? trees : trees.concat(palms.map(p => [p[0], p[1] * .92]))).filter(p => clear(p[0]));
  for (let i = 0; i <= N; i++) for (const zr of [0, 1]) {
    const pts = []; for (let a = 20; a <= EXT; a += 32) pts.push(zr ? V(i * S - 9, 8.4, a) : V(a, 8.4, i * S + 9));
    pts.forEach((p, k) => { B('plain', p.x, p.z).box(V(p.x, 0, p.z), 0, 0, 4.4, 0, .26, 8.8, .26, conc); B('plain', p.x, p.z).box(V(p.x, 0, p.z), zr ? 0 : Math.PI / 2, 0, 8.2, 0, 1.7, .12, .12, dk); posts.push([p.x, p.z, .3]); if (k && STG.wires) for (let w = 0; w < 7; w++) { const q = pts[k - 1], of = (w - 3) * .24, dr = w % 3 * .22, sag = rnd(.6, 1.5); for (let t = 0; t < 10; t++) for (const u of [t / 10, (t + 1) / 10]) wires.push(lerp(q.x, p.x, u) + (zr ? of : 0), 8.2 - dr - sag * 4 * u * (1 - u), lerp(q.z, p.z, u) + (zr ? 0 : of)); } });
  }
  const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute(wires, 3)); scene.add(new THREE.LineSegments(wg, new THREE.LineBasicMaterial({ color: 0x08070b })));
  const inst = (g, m, l, f, cast = true) => { const k = new THREE.InstancedMesh(g, m, l.length); l.forEach((e, i) => k.setMatrixAt(i, f(e, i))); k.castShadow = cast; k.receiveShadow = true; k.frustumCulled = false; scene.add(k); CULL.push({ k, a: l.map(e => e[0]), m: k.instanceMatrix.array.slice(), far: far(g) }); return k; };
  function far(g) { const n = g.attributes.position.count; return n > 6000 ? 62 : n > 1500 ? 120 : 190; }
  const lg = new Geo(); lg.add(cyl(.09, 6.8, 8, .06), M4(0, 3.4, 0), C(0x3b3d44)); lg.add(cyl(.17, .5, 8), M4(0, .25, 0), C(0x3b3d44)); lg.box(ID, 0, 0, 6.8, 1.3, .08, .08, 2.7, C(0x3b3d44)); lg.box(ID, 0, 0, 6.8, 2.6, .3, .1, .8, C(0x55565c));
  inst(lg.build(), M.metal, lamps, e => M4(e[0].x, 0, e[0].z, 0, e[1])); const lh = new THREE.BoxGeometry(.24, .05, .66), lhm = new THREE.MeshBasicMaterial({ color: new THREE.Color(9, 5.4, 2.4) }); GLOWS.push([lhm, .09]); lh.translate(0, 6.73, 2.6); inst(lh, lhm, lamps, e => M4(e[0].x, 0, e[0].z, 0, e[1]), false);
  lamps.forEach(e => posts.push([e[0].x, e[0].z, .25]));
  // 街灯の光の筋
  const cone = new THREE.CylinderGeometry(.16, 2.5, 6.4, 20, 1, true); cone.translate(0, 3.45, 2.6); const beams = inst(cone, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { nt: G.night, wt: G.wet }, vertexShader: 'varying float h;varying vec3 n,v;void main(){h=uv.y;vec4 p=modelViewMatrix*instanceMatrix*vec4(position,1.);n=normalMatrix*mat3(instanceMatrix)*normal;v=-p.xyz;gl_Position=projectionMatrix*p;}', fragmentShader: 'varying float h;varying vec3 n,v;uniform float nt,wt;void main(){float f=abs(dot(normalize(n+1e-5),normalize(v)));float d=smoothstep(2.,7.,length(v));gl_FragColor=vec4(vec3(1.,.62,.3)*pow(clamp(h,0.,1.),1.7)*f*f*(.17+.12*nt+.12*wt)*d,1.);}' }), lamps, e => M4(e[0].x, 0, e[0].z, 0, e[1]), false); beams.receiveShadow = false; beams.renderOrder = 4;
  // のぼり（黒と金）
  const fx = canvasTex(256, 768, (x, w, h) => { x.fillStyle = '#0c0a0a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#d9ab5e'; x.lineWidth = 8; x.strokeRect(8, 8, w - 16, h - 16); x.drawImage(logo, 24, 40, 208, 193); x.fillStyle = '#a8272b'; x.fillRect(8, 560, w - 16, 130); x.fillStyle = '#e0b468'; x.textAlign = 'center'; x.font = '700 60px Cinzel,serif'; 'SHINE'.split('').forEach((s, i) => x.fillText(s, w / 2, 300 + i * 56)); x.fillStyle = '#fff'; x.font = '700 30px Arial'; x.fillText('MOBILE', w / 2, 614); x.fillText('CAR CARE', w / 2, 654); });
  const fg = new THREE.PlaneGeometry(.95, 2.85, 6, 1); { const q = fg.attributes.position; for (let i = 0; i < q.count; i++) q.setZ(i, Math.sin(q.getX(i) * 5) * .07); } fg.translate(.5, 2.0, 0); const fm = mat({ map: fx, side: THREE.FrontSide, roughness: .7, emissive: 0xffffff, emissiveMap: fx, emissiveIntensity: .5 }); EMIT.push([fm, .5, .05]); const fb = fg.clone(); { const u = fb.attributes.uv, n = fb.attributes.normal, x = fb.index.array; for (let i = 0; i < u.count; i++) { u.setX(i, 1 - u.getX(i)); n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i)); } for (let i = 0; i < x.length; i += 3) [x[i], x[i + 1]] = [x[i + 1], x[i]]; } /* 裏からも正しい向きで読める */ inst(fg, fm, flags, e => M4(e[0].x, e[0].y, e[0].z, 0, e[1])); inst(fb, fm, flags, e => M4(e[0].x, e[0].y, e[0].z, 0, e[1])); const fp = new Geo(); fp.add(cyl(.025, 3.5, 8), M4(0, 1.75, 0), C(0xc9ccd0)); fp.add(cyl(.28, .08, 14), M4(0, .04, 0), dk); inst(fp.build(), M.metal, flags, e => M4(e[0].x, e[0].y, e[0].z, 0, e[1])); flags.forEach(e => posts.push([e[0].x, e[0].z, .25]));

  // ヤシの木
  const tg = new Geo(), H = 8.6; tg.add(surf((u, v) => { const r = lerp(.2, .1, Math.pow(u, .5)) * (1 + .05 * Math.sin(u * 60)), a = v * 6.2832; return [Math.sin(u * 1.4) * .5 + Math.cos(a) * r, u * H, Math.sin(a) * r]; }, 0, 1, 0, 1, 14, 7, 0, [.3, 3, 0], true), null, C(0x8a7866));
  const ft = canvasTex(256, 512, (x, w, h) => { x.clearRect(0, 0, w, h); x.lineCap = 'round'; for (let i = 0; i < 74; i++) { const y = h - 12 - i * 6.6, l = 118 * Math.pow(Math.sin(Math.min(1, (i + 7) / 74) * 2.75), .7); for (const s of [1, -1]) { x.strokeStyle = `hsl(${rnd(70, 98)},${rnd(26, 42)}%,${rnd(20, 38)}%)`; x.lineWidth = rnd(2, 3.9); x.beginPath(); x.moveTo(w / 2, y); x.quadraticCurveTo(w / 2 + s * l * .6, y - 10, w / 2 + s * l, y - 46 + rnd(-6, 6)); x.stroke(); } } x.strokeStyle = '#7d7a4a'; x.lineWidth = 6; x.beginPath(); x.moveTo(w / 2, h); x.lineTo(w / 2, 30); x.stroke(); });
  const cg = new Geo(), bx = Math.sin(1.4) * .5; for (let k = 0; k < 26; k++) { const a = k * 2.4 + rnd(-.2, .2), up = 1.25 - k * .082, L = rnd(2.7, 3.5); const f = surf((u, v) => { const w = lerp(-.52, .52, v), r = u * L * Math.cos(up * .75) + .1, y = u * L * Math.sin(up) - u * u * L * (.62 + k * .012) - Math.abs(w) * .5; return [bx + Math.sin(a) * r + Math.cos(a) * w, H + y, Math.cos(a) * r - Math.sin(a) * w]; }, 0, 1, 0, 1, 5, 2, 0, [0, H - 4, 0]); cg.add(f, null, wht); }
  // 葉の UV は長さ方向が v
  for (let i = 0; i < cg.u.length; i += 2) [cg.u[i], cg.u[i + 1]] = [cg.u[i + 1], cg.u[i]];
  const pm = e => M4(e[0].x, 0, e[0].z, 0, (e[0].x * 7 + e[0].z * 3) % 6.28, 0, e[1]);
  if (pl.length) inst(tg.build(), M.plain, pl, pm); if (pl.length) inst(cg.build(), mat({ map: ft, alphaTest: .4, side: THREE.DoubleSide, roughness: .62 }, { kind: 'leaf' }), pl, pm); pl.forEach(e => posts.push([e[0].x, e[0].z, .35]));
  const bg = new Geo(); bg.add(cyl(.2, 3.2, 9, .12), M4(0, 1.6, 0), C(0x6a5745)); for (let k = 0; k < 6; k++) { const a = k * 2.4; bg.add(cyl(.09, 2.2, 6, .04), M4(Math.sin(a) * .55, 3.7, Math.cos(a) * .55, Math.cos(a) * .55, 0, -Math.sin(a) * .55), C(0x6a5745)); }
  if (tr.length) { inst(bg.build(), M.plain, tr, pm); inst(leafBall(64, 1.75, 4.9, 1.25, 1.5), leafMat(STG.tree === 'sakura'), tr, pm); tr.forEach(e => posts.push([e[0].x, e[0].z, .35])); }
  inst(leafBall(16, .52, .42, .8, .8), leafMat(), bushes, e => M4(e[0].x, e[0].y - .2, e[0].z, 0, e[0].z % 6, 0, e[1] * 1.3));

  // 歩道に停めたバイクと屋台
  const o0 = RB; RB = [6, 10]; const mg = [0x16181c, 0xb5202a, 0x2a4f9a].map(k => moto(k, 1)), sg = [stallGeo(0xc8322a, 0xf0e8d8), stallGeo(0x1f6b8a, 0xf2d060)]; RB = o0; const things = [];
  for (let i = 0; i <= N; i++) for (let j = 0; j < N; j++) for (const zr of [0, 1]) for (const s of [1, -1]) {
    const at = a => zr ? V(i * S + s * 8.25, .12, j * S + a) : V(j * S + a, .12, i * S + s * 8.25), face = zr ? (s > 0 ? -Math.PI / 2 : Math.PI / 2) : (s > 0 ? Math.PI : 0), r = rnd() * (STG.wires ? 1 : 1.7); if (!clear(at(32))) continue;
    if (r < .24) { things.push(['stall' + pick([0, 1]), at(32).x, at(32).z, face, 1.3]); } else if (r < .72) { const m = Math.floor(rnd(3, 6)); for (let k = 0; k < m; k++) { const p = at(29.2 + k * .95); things.push(['moto' + pick([0, 1, 2]), p.x, p.z, face + rnd(-.12, .12), .6]); } }
  }
  for (const k in chunks) { const c = chunks[k], m = c.g.mesh(M[c.k], c.k !== 'glow' && c.k !== 'sign'); m.matrixAutoUpdate = false; scene.add(m); }
  for (const [i, j, k] of [[0, 1, 2], [3, 0, 0], [1, 2, 3], [4, 2, 2], [2, 3, 0]]) { const n = NORM[k]; boards.push([V(i * S + 32 + n.x * 21.9, 13.5, j * S + 32 + n.z * 21.9), Math.atan2(n.x, n.z), 8]); }
  const bt = canvasTex(1024, 512, (x, w, h) => { const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#1b0f10'); g.addColorStop(1, '#0a0909'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.drawImage(logo, 40, 84, 370, 344); x.fillStyle = '#e0b468'; x.font = '700 98px Cinzel,serif'; x.fillText('SAMURAI', 440, 210); x.fillText('MOTORS', 440, 316); x.fillStyle = '#f2ece2'; x.font = '700 40px "Zen Kaku Gothic New",Arial'; x.fillText('MOBILE CAR CARE', 444, 386); x.strokeStyle = '#a8272b'; x.lineWidth = 14; x.strokeRect(7, 7, w - 14, h - 14); }), bm = new THREE.MeshBasicMaterial({ map: bt, color: new THREE.Color(1.9, 1.9, 1.9) }), fr = new Geo(); GLOWS.push([bm, .45]);
  for (const [p, ry, w] of boards) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w / 2), bm); m.position.copy(p).add(V(Math.sin(ry) * .55, 0, Math.cos(ry) * .55)); m.rotation.y = ry; scene.add(m); fr.box(p, ry, 0, 0, .25, w + .3, w / 2 + .3, .5, dk); } scene.add(fr.mesh(M.plain));
  // 拠点の看板
  const hq = SPOTS.find(s => s.id === '2,0'); if (hq) { const t = canvasTex(1024, 300, (x, w, h) => { x.fillStyle = '#0b0a0a'; x.fillRect(0, 0, w, h); x.drawImage(logo, 30, 14, 292, 271); x.fillStyle = '#e0b468'; x.font = '700 82px Cinzel,serif'; x.fillText('SAMURAI', 350, 135); x.fillText('MOTORS', 350, 225); x.strokeStyle = '#a8272b'; x.lineWidth = 10; x.strokeRect(5, 5, w - 10, h - 10); }); const b = new THREE.Mesh(new THREE.PlaneGeometry(9.6, 2.8), new THREE.MeshBasicMaterial({ map: t, color: new THREE.Color(1.9, 1.9, 1.9) })); b.position.copy(hq.car).addScaledVector(hq.n, -5.7).setY(6); b.rotation.y = Math.atan2(hq.n.x, hq.n.z); scene.add(b); hq.sign = b; }
  const sl = slab.mesh(ground, false); scene.add(sl); const pg = new THREE.Mesh(new THREE.PlaneGeometry(1100, 1100).rotateX(-Math.PI / 2), ground); pg.position.set(300, 0, 160); pg.receiveShadow = true; scene.add(pg);
  return { hide: [sl, pg, beams], hq, addCol, beams, mg, sg, things };
}
const ARC = []; // 回廊の場所
// 葉のかたまり：葉の絵を貼った板を球の形に並べ、法線は外向きにそろえる
const _lm = {}; function leafMat(pink = false) {
  if (_lm[pink]) return _lm[pink]; const t = canvasTex(256, 256, (x, w) => { x.clearRect(0, 0, w, w); for (let i = 0; i < 230; i++) { const a = rnd(6.283), r = Math.sqrt(rnd()) * 104, l = rnd(11, 19); x.save(); x.translate(w / 2 + Math.cos(a) * r, w / 2 + Math.sin(a) * r); x.rotate(rnd(6.283)); x.fillStyle = pink ? `hsl(${rnd(338, 352)},${rnd(45, 75)}%,${rnd(72, 92) * (.8 + .2 * i / 230)}%)` : `hsl(${rnd(74, 106)},${rnd(28, 44)}%,${rnd(16, 38) * (.7 + .3 * i / 230)}%)`; x.beginPath(); x.ellipse(0, 0, l, l * .4, 0, 0, 7); x.fill(); x.restore(); } });
  return _lm[pink] = mat({ map: t, alphaTest: .45, side: THREE.DoubleSide, roughness: .7 }, { kind: 'leaf' });
}
function leafBall(n, r, y, sy, sz) {
  const g = new Geo(), w = new THREE.Color(1, 1, 1), c = V(0, y, 0); for (let i = 0; i < n; i++) { const u = 1 - 2 * (i + .5) / n, a = i * 2.4, q = Math.sqrt(1 - u * u), d = V(Math.cos(a) * q, u, Math.sin(a) * q), p = V(d.x * r, y + d.y * r * sy * .7, d.z * r).lerp(c, rnd(.35)), pl = new THREE.PlaneGeometry(sz, sz); pl.applyMatrix4(new THREE.Matrix4().compose(p, new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), d.clone().add(V(rnd(-.7, .7), rnd(-.5, .5), rnd(-.7, .7))).normalize()), V(1, 1, 1))); const N1 = pl.attributes.normal, P1 = pl.attributes.position; for (let k = 0; k < 4; k++) { const m = V().fromBufferAttribute(P1, k).sub(c).normalize(); N1.setXYZ(k, m.x, m.y * .8 + .3, m.z); } g.add(pl, null, w); }
  return g.build();
}
const palms = [], trees = [], bushes = [], flags = [];
// 遠い物・後ろの物を描かない（スマホを軽くする）。細かい形ほど近くだけに出す
const CULL = [];
function cullInst(p, dx, dz, f) { for (const q of CULL) { let n = 0; const t = q.k.instanceMatrix.array, R = q.far * f; for (let i = 0; i < q.a.length; i++) { const x = q.a[i].x - p.x, z = q.a[i].z - p.z; if (x * x + z * z > R * R || x * dx + z * dz < -14) continue; for (let j = 0; j < 16; j++) t[n * 16 + j] = q.m[i * 16 + j]; n++; } q.k.count = n; q.k.instanceMatrix.needsUpdate = true; } }
