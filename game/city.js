'use strict';
// 街：プノンペンをイメージした架空の街（店の名前はすべて一般名詞）
const NORM = [V(0, 0, 1), V(0, 0, -1), V(1, 0, 0), V(-1, 0, 0)];
const boxes = [], posts = [], SPOTS = [];
const addCol = (x, z, hx, hz) => boxes.push({ x0: x - hx, x1: x + hx, z0: z - hz, z1: z + hz });

function facade(kind) {
  const W = 1024, H = 1024, bw = W / 4, fh = H / 4, lit = [];
  for (let i = 0; i < 16; i++) lit.push(rnd() < (kind === 'tower' ? .42 : .4) ? pick(['#ffcf87', '#ffdca8', '#ffb765', '#cfe3ff', '#ffe9c4']) : null);
  const draw = em => (x) => {
    x.fillStyle = em ? '#000' : kind === 'tower' ? '#5c6470' : '#d9d5cd'; x.fillRect(0, 0, W, H);
    if (!em) { for (let i = 0; i < 5000; i++) { x.fillStyle = `rgba(${rnd() < .5 ? '40,30,30' : '255,250,240'},${rnd(.05)})`; x.fillRect(rnd(W), rnd(H), rnd(2, 40), rnd(1, 6)); } }
    for (let f = 0; f < 4; f++) for (let b = 0; b < 4; b++) {
      const X = b * bw, Y = f * fh, L = lit[f * 4 + b];
      const win = (a, c, w, h) => {
        if (em) { if (L) { const g = x.createLinearGradient(0, Y + c, 0, Y + c + h); g.addColorStop(0, L); g.addColorStop(1, '#5a3a1c'); x.fillStyle = g; x.fillRect(X + a, Y + c, w, h); if (rnd() < .5) { x.fillStyle = 'rgba(30,12,6,.6)'; x.fillRect(X + a, Y + c, w * .3, h); } } return; }
        x.fillStyle = '#1a1d24'; x.fillRect(X + a, Y + c, w, h); const g = x.createLinearGradient(X + a, Y + c, X + a + w, Y + c + h); g.addColorStop(0, 'rgba(160,140,190,.45)'); g.addColorStop(.6, 'rgba(40,40,60,.1)'); x.fillStyle = g; x.fillRect(X + a, Y + c, w, h);
      };
      const mull = (a, c, w, h, n) => { x.fillStyle = em ? '#000' : '#3b3a3c'; for (let i = 0; i <= n; i++) x.fillRect(X + a + i * (w - 6) / n, Y + c, 6, h); x.fillRect(X + a, Y + c + h * .28, w, 5); x.fillRect(X + a, Y + c, w, 6); x.fillRect(X + a, Y + c + h - 5, w, 6); };
      if (kind === 'tower') { win(8, 26, bw - 16, fh - 40); mull(8, 26, bw - 16, fh - 40, 3); if (!em) { x.fillStyle = '#767f8c'; x.fillRect(X, Y, bw, 22); } }
      else if (kind === 'shop') { win(42, 50, 172, 190); mull(42, 50, 172, 190, 4); if (!em) { x.fillStyle = 'rgba(0,0,0,.2)'; x.fillRect(X, Y + fh - 8, bw, 8); x.fillStyle = 'rgba(255,255,255,.22)'; x.fillRect(X, Y, bw, 12); x.fillStyle = 'rgba(60,40,30,.16)'; for (let k = 0; k < 4; k++) x.fillRect(X + rnd(bw), Y + rnd(60), 5, rnd(60, 190)); } }
      else { win(0, 74, bw, 104); mull(0, 74, bw, 104, 3); if (!em) { x.fillStyle = 'rgba(255,255,255,.28)'; x.fillRect(X, Y + 58, bw, 13); x.fillRect(X, Y + 180, bw, 10); x.fillStyle = 'rgba(0,0,0,.14)'; x.fillRect(X, Y + 190, bw, 12); } }
    }
  };
  const s0 = seed, a = canvasTex(W, H, draw(false)); seed = s0; const e = canvasTex(W, H, draw(true)); for (const t of [a, e]) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return mat({ map: a, emissiveMap: e, emissive: 0xffffff, emissiveIntensity: .85, vertexColors: true, roughness: kind === 'tower' ? .25 : .85, metalness: kind === 'tower' ? .35 : 0 });
}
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
  return mat({ map: a, emissiveMap: e, emissive: 0xffffff, emissiveIntensity: 1.0, roughness: .35 });
}
const SIGNS = ['CAFE', 'HOTEL', 'PHARMACY', 'NOODLE', 'MART', 'BARBER', 'PHONE', 'TAILOR', 'BAKERY', 'GYM', 'TEA', 'RICE', 'FLOWERS', 'LAUNDRY', 'BOOKS', 'KITCHEN'];
function signTex() {
  const col = [['#e8432e', '#fff'], ['#10214d', '#ffd98a'], ['#0d7a4f', '#fff'], ['#ffc531', '#7a1410'], ['#f4f4ef', '#c02020'], ['#1b1b22', '#7be3ff'], ['#2456c8', '#fff'], ['#5a2142', '#ffd6e6']];
  return canvasTex(1024, 1024, x => SIGNS.forEach((s, i) => { const X = i % 2 * 512, Y = (i >> 1) * 128, c = col[(i * 5 + (i >> 1)) % 8]; x.fillStyle = c[0]; x.fillRect(X, Y, 512, 128); x.strokeStyle = c[1]; x.lineWidth = 5; x.strokeRect(X + 10, Y + 10, 492, 108); x.fillStyle = c[1]; x.font = '800 82px "Zen Kaku Gothic New",Arial'; x.textAlign = 'center'; x.fillText(s, X + 256, Y + 94, 450); }));
}

function buildCity(scene, logo, ground) {
  const M = { shop: facade('shop'), deco: facade('deco'), tower: facade('tower'), store: storeTex(), plain: mat({ vertexColors: true, roughness: .85 }), metal: mat({ vertexColors: true, roughness: .3, metalness: .7 }), glow: new THREE.MeshBasicMaterial({ vertexColors: true }) };
  const st = signTex(); M.sign = new THREE.MeshBasicMaterial({ map: st, color: new THREE.Color(1.5, 1.5, 1.5) });
  const chunks = {}, B = (k, x, z) => { const id = k + (x >> 7) + ',' + (z >> 7); return (chunks[id] || (chunks[id] = { k, g: new Geo() })).g; };
  const ID = V(), pal = [0xd8c7a2, 0xc9a98a, 0xd99a92, 0xa9c0b0, 0x9fb0c4, 0xe0dcd2, 0xb8705a, 0xd8b45e, 0xc4b6c8].map(C), dk = C(0x2a2a2e), wht = new THREE.Color(1, 1, 1), conc = C(0x8d8880);
  const wires = [];

  // 建物1棟。c=正面中央の地面 n=道の向き
  function building(c, n, w, d, floors, kind, o = {}) {
    const ry = Math.atan2(n.x, n.z), g0 = 4, fh = 3.4, h = floors * fh, col = o.col || pick(pal).clone().multiplyScalar(rnd(.8, 1.05)), x = c.x, z = c.z, u0 = Math.floor(rnd(4)) / 4, v0 = Math.floor(rnd(4)) / 4;
    const uvf = (W, H) => { const a = Math.max(1, Math.round(W / 3)) / 4, b = H / 13.6; return [u0, v0, u0 + a, v0, u0 + a, v0 + b, u0, v0 + b]; };
    const P = B('plain', x, z);
    B(kind, x, z).box(c, ry, 0, g0 + h / 2, -d / 2, w, h, d, kind === 'tower' ? wht : col, 'xXzZ', uvf);
    P.box(c, ry, 0, g0 + h + .25, -d / 2, w + .3, .5, d + .3, col.clone().multiplyScalar(.8), 'xXzZY');
    P.box(c, ry, 0, g0 / 2, -d / 2 - .1, w, g0, d - .2, col.clone().multiplyScalar(.7), 'xXz');
    const bays = Math.max(1, Math.round(w / 4)); for (let i = 0; i < bays; i++) { const k = Math.floor(rnd(8)); B('store', x, z).box(c, ry, -w / 2 + (i + .5) * w / bays, g0 / 2, -.4, w / bays, g0, .5, wht, 'Z', () => [k / 8, 0, (k + 1) / 8, 0, (k + 1) / 8, 1, k / 8, 1]); P.box(c, ry, -w / 2 + i * w / bays, g0 / 2, -.05, .35, g0, .4, col); }
    if (kind !== 'tower') {
      const bal = rnd() < .7;
      for (let f = 0; f < floors; f++) {
        const y = g0 + f * fh;
        if (bal && kind === 'shop') { P.box(c, ry, 0, y + .06, .45, w - .1, .16, 1.0, col.clone().multiplyScalar(.9)); P.box(c, ry, 0, y + 1.05, .9, w - .1, .07, .07, dk); for (let i = 0; i <= w * 2.2; i++) P.box(c, ry, -w / 2 + .1 + i * (w - .2) / Math.floor(w * 2.2 + 1), y + .58, .9, .03, .95, .03, dk, 'xXzZ'); }
        else if (kind === 'deco') P.box(c, ry, 0, y + .02, .1, w + .2, .22, .5, col.clone().multiplyScalar(1.1));
        if (rnd() < .55) P.box(c, ry, rnd(-w / 2 + .8, w / 2 - .8), y + 2.75, .3, .9, .6, .4, C(0xb9bab8));
      }
      if (!o.plain) {
        const ac = C(pick([0xa3292b, 0x1f5b4a, 0x274a86, 0xc98a2a, 0xd8d3c6])); P.box(c, ry, 0, g0 - .5, .85, w - .5, .09, 1.6, ac); P.box(c, ry, 0, g0 - .68, 1.65, w - .5, .32, .05, ac);
        const s = Math.floor(rnd(16)), su = [(s % 2) / 2, 1 - ((s >> 1) + 1) / 8, (s % 2 + 1) / 2, 1 - (s >> 1) / 8], uv = () => [su[0], su[1], su[2], su[1], su[2], su[3], su[0], su[3]], sw = Math.min(w - 1, 5.2); B('sign', x, z).box(c, ry, 0, g0 + .35, 1.02, sw, sw / 4, .12, wht, 'Z', uv);
        if (rnd() < .45) { const vy = g0 + h * .55; B('sign', x, z).box(c, ry, w / 2 - .5, vy, 1.3, .12, .8, 2.4, wht, 'xX', uv); P.box(c, ry, w / 2 - .5, vy, 1.3, .1, .9, 2.5, dk, 'yYzZ'); }
        if (rnd() < .3) { const c2 = pick([[4, .5, 1.3], [.4, 2.6, 4], [4, 1.6, .3], [3.6, .3, .3]]), q = new THREE.Color(...c2); for (const X of [-w / 2 + .1, w / 2 - .1]) B('glow', x, z).box(c, ry, X, g0 + h / 2, .14, .09, h, .09, q); B('glow', x, z).box(c, ry, 0, g0 + h - .1, .14, w, .09, .09, q); }
      }
      for (let i = 0; i < 2; i++) if (rnd() < .7) { const X = rnd(-w / 2 + 1, w / 2 - 1), Z = rnd(-d + 1.5, -2), m = M4(c.x + X * Math.cos(ry) + Z * Math.sin(ry), g0 + h + 1.5, c.z - X * Math.sin(ry) + Z * Math.cos(ry)); B('metal', x, z).add(cyl(.62, 1.5, 14), m, C(0xb8bcc2)); }
      if (rnd() < .5) P.box(c, ry, rnd(-1, 1), g0 + h + 1.4, -d * .6, w * .4, 2.6, d * .3, col.clone().multiplyScalar(.75));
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
      building(mid.clone().addScaledVector(t, a + w / 2), n, w, d, Math.floor(rnd(2, 6.4)), rnd() < .72 ? 'shop' : 'deco', o); a += w; if (gap && Math.abs(a + gap / 2) < .02) a = gap / 2;
    }
  }
  const spotAt = { '0,0': 3, '1,0': 0, '3,0': 0, '4,1': 2, '0,2': 2, '1,1': 1, '3,2': 1, '2,4': 0, '4,4': 3, '0,4': 1, '2,0': 0, '4,3': 1 }; // どの街区のどの面に駐車スペースを置くか
  const H0 = 21.8, slab = new Geo();
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const c = V(i * S + 32, 0, j * S + 32), id = i + ',' + j;
    slab.box(c, 0, 0, .06, 0, 50, .12, 50, wht, 'xXzZY');
    if (id === '2,2') { monument(c); continue; }
    if (id === '1,3') { market(c); continue; }
    if (id === '3,3') { park(c); continue; }
    const sp = spotAt[id];
    NORM.forEach((n, k) => row(c.clone().addScaledVector(n, H0), n, k < 2 ? 43.6 : 19.6, 12, sp === k ? (k < 2 ? 22 : 19.7) : 0));
    const f = rnd() < .5 ? Math.floor(rnd(6, 16)) : 4; building(c.clone().addScaledVector(NORM[0], 9.8), NORM[0], 19.6, 19.6, f, f > 5 ? 'tower' : 'deco', { plain: 1 });
    if (sp !== undefined) {
      const n = NORM[sp], p = c.clone().addScaledVector(n, H0 - 6); SPOTS.push({ id, n, car: p, stop: c.clone().addScaledVector(n, 32 - 4.4), yaw: Math.atan2(n.z, -n.x) });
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
  slab.box(ID, 0, EXT + 16, .06, EXT / 2, 18, .12, EXT + 40, wht, 'xXY'); { const P = B('plain', EXT + 24, 160); P.box(ID, 0, EXT + 24.6, .5, EXT / 2, .35, .9, EXT + 40, conc); for (let z = -10; z < EXT + 12; z += 5) P.box(ID, 0, EXT + 24.6, .75, z, .6, 1.4, .6, C(0xa89f90)); }
  for (let z = 8; z < EXT; z += 16) { palms.push([V(EXT + 13, 0, z), rnd(.9, 1.15)]); palms.push([V(EXT + 21, 0, z + 8), rnd(.9, 1.2)]); const F = B('plain', EXT + 23, z); F.box(ID, 0, EXT + 23, 4, z, .09, 8, .09, C(0xc8c8c8)); F.box(ID, 0, EXT + 22.1, 7.1, z, 1.7, 1.1, .03, C(pick([0xa8272b, 0xd9ab5e, 0x2a4f9a, 0xe6e6e6]))); }
  // 遠くの高層ビル（霞む）
  for (let i = 0; i < 46; i++) { const a = rnd(Math.PI * .62, Math.PI * 1.9 + .3), r = rnd(255, 420), f = Math.floor(rnd(9, 38)); building(V(160 + Math.sin(a) * r, 0, 160 + Math.cos(a) * r), pick(NORM), rnd(16, 28), rnd(16, 28), f, 'tower', { nocol: 1 }); }
  for (let i = 0; i < 40; i++) { const z = rnd(-260, 580); B('plain', 560, z).box(ID, 0, 560 + rnd(60), rnd(2, 7), z, rnd(10, 40), rnd(6, 18), rnd(10, 40), dk); B('glow', 558, z).box(ID, 0, 554, rnd(2, 9), z, .5, .5, .7, new THREE.Color(3, 1.8, .7)); }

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
  for (let i = 0; i <= N; i++) for (let j = 0; j < N; j++) for (const o of [24, 40]) { if (rnd() < .6) palms.push([V(i * S + 8.6, 0, j * S + o), rnd(.8, 1.05)]); if (rnd() < .5) palms.push([V(j * S + o, 0, i * S - 8.6), rnd(.8, 1.05)]); if (rnd() < .3) trees.push([V(j * S + o + 3, 0, i * S + 8.7), rnd(.55, .75)]); }
  const clear = p => SPOTS.every(s => p.distanceTo(s.car) > 13); // 駐車スペースの前はあける
  const pl = palms.filter(p => clear(p[0])), tr = trees.filter(p => clear(p[0]));
  for (let i = 0; i <= N; i++) for (const zr of [0, 1]) {
    const pts = []; for (let a = 20; a <= EXT; a += 32) pts.push(zr ? V(i * S - 9, 8.4, a) : V(a, 8.4, i * S + 9));
    pts.forEach((p, k) => { B('plain', p.x, p.z).box(V(p.x, 0, p.z), 0, 0, 4.4, 0, .26, 8.8, .26, conc); B('plain', p.x, p.z).box(V(p.x, 0, p.z), zr ? 0 : Math.PI / 2, 0, 8.2, 0, 1.7, .12, .12, dk); posts.push([p.x, p.z, .3]); if (k) for (let w = 0; w < 7; w++) { const q = pts[k - 1], of = (w - 3) * .24, dr = w % 3 * .22, sag = rnd(.6, 1.5); for (let t = 0; t < 10; t++) for (const u of [t / 10, (t + 1) / 10]) wires.push(lerp(q.x, p.x, u) + (zr ? of : 0), 8.2 - dr - sag * 4 * u * (1 - u), lerp(q.z, p.z, u) + (zr ? 0 : of)); } });
  }
  const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute(wires, 3)); scene.add(new THREE.LineSegments(wg, new THREE.LineBasicMaterial({ color: 0x08070b })));
  const inst = (g, m, l, f, cast = true) => { const k = new THREE.InstancedMesh(g, m, l.length); l.forEach((e, i) => k.setMatrixAt(i, f(e, i))); k.castShadow = cast; k.receiveShadow = true; k.frustumCulled = false; scene.add(k); CULL.push({ k, a: l.map(e => e[0]), m: k.instanceMatrix.array.slice(), far: far(g) }); return k; };
  function far(g) { const n = g.attributes.position.count; return n > 6000 ? 62 : n > 1500 ? 120 : 190; }
  const lg = new Geo(); lg.add(cyl(.09, 6.8, 8, .06), M4(0, 3.4, 0), C(0x3b3d44)); lg.add(cyl(.17, .5, 8), M4(0, .25, 0), C(0x3b3d44)); lg.box(ID, 0, 0, 6.8, 1.3, .08, .08, 2.7, C(0x3b3d44)); lg.box(ID, 0, 0, 6.8, 2.6, .3, .1, .8, C(0x55565c));
  inst(lg.build(), M.metal, lamps, e => M4(e[0].x, 0, e[0].z, 0, e[1])); const lh = new THREE.BoxGeometry(.24, .05, .66); lh.translate(0, 6.73, 2.6); inst(lh, new THREE.MeshBasicMaterial({ color: new THREE.Color(9, 5.4, 2.4) }), lamps, e => M4(e[0].x, 0, e[0].z, 0, e[1]), false);
  lamps.forEach(e => posts.push([e[0].x, e[0].z, .25]));
  // 街灯の光の筋
  const cone = new THREE.CylinderGeometry(.16, 2.5, 6.4, 20, 1, true); cone.translate(0, 3.45, 2.6); const beams = inst(cone, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { nt: G.night, wt: G.wet }, vertexShader: 'varying float h;varying vec3 n,v;void main(){h=uv.y;vec4 p=modelViewMatrix*instanceMatrix*vec4(position,1.);n=normalMatrix*mat3(instanceMatrix)*normal;v=-p.xyz;gl_Position=projectionMatrix*p;}', fragmentShader: 'varying float h;varying vec3 n,v;uniform float nt,wt;void main(){float f=abs(dot(normalize(n+1e-5),normalize(v)));float d=smoothstep(2.,7.,length(v));gl_FragColor=vec4(vec3(1.,.62,.3)*pow(clamp(h,0.,1.),1.7)*f*f*(.17+.12*nt+.12*wt)*d,1.);}' }), lamps, e => M4(e[0].x, 0, e[0].z, 0, e[1]), false); beams.receiveShadow = false; beams.renderOrder = 4;
  // のぼり（黒と金）
  const fx = canvasTex(256, 768, (x, w, h) => { x.fillStyle = '#0c0a0a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#d9ab5e'; x.lineWidth = 8; x.strokeRect(8, 8, w - 16, h - 16); x.drawImage(logo, 24, 40, 208, 193); x.fillStyle = '#a8272b'; x.fillRect(8, 560, w - 16, 130); x.fillStyle = '#e0b468'; x.textAlign = 'center'; x.font = '700 60px Cinzel,serif'; 'SHINE'.split('').forEach((s, i) => x.fillText(s, w / 2, 300 + i * 56)); x.fillStyle = '#fff'; x.font = '700 30px Arial'; x.fillText('MOBILE', w / 2, 614); x.fillText('CAR CARE', w / 2, 654); });
  const fg = new THREE.PlaneGeometry(.95, 2.85, 6, 1); { const q = fg.attributes.position; for (let i = 0; i < q.count; i++) q.setZ(i, Math.sin(q.getX(i) * 5) * .07); } fg.translate(.5, 2.0, 0); inst(fg, mat({ map: fx, side: THREE.DoubleSide, roughness: .7, emissive: 0xffffff, emissiveMap: fx, emissiveIntensity: .5 }), flags, e => M4(e[0].x, e[0].y, e[0].z, 0, e[1])); const fp = new Geo(); fp.add(cyl(.025, 3.5, 8), M4(0, 1.75, 0), C(0xc9ccd0)); fp.add(cyl(.28, .08, 14), M4(0, .04, 0), dk); inst(fp.build(), M.metal, flags, e => M4(e[0].x, e[0].y, e[0].z, 0, e[1])); flags.forEach(e => posts.push([e[0].x, e[0].z, .25]));

  // ヤシの木
  const tg = new Geo(), H = 7.6; tg.add(surf((u, v) => { const r = lerp(.24, .13, Math.pow(u, .5)) * (1 + .05 * Math.sin(u * 90)), a = v * 6.2832; return [Math.sin(u * 1.4) * .5 + Math.cos(a) * r, u * H, Math.sin(a) * r]; }, 0, 1, 0, 1, 24, 9, 0, [.3, 3, 0], true), null, C(0x57483c));
  const ft = canvasTex(256, 512, (x, w, h) => { x.clearRect(0, 0, w, h); x.lineCap = 'round'; for (let i = 0; i < 74; i++) { const y = h - 12 - i * 6.6, l = 118 * Math.pow(Math.sin(Math.min(1, (i + 7) / 74) * 2.75), .7); for (const s of [1, -1]) { x.strokeStyle = `hsl(${rnd(92, 112)},${rnd(26, 40)}%,${rnd(20, 34)}%)`; x.lineWidth = rnd(3.4, 6); x.beginPath(); x.moveTo(w / 2, y); x.quadraticCurveTo(w / 2 + s * l * .6, y - 10, w / 2 + s * l, y - 46 + rnd(-6, 6)); x.stroke(); } } x.strokeStyle = '#7d7a4a'; x.lineWidth = 6; x.beginPath(); x.moveTo(w / 2, h); x.lineTo(w / 2, 30); x.stroke(); });
  const cg = new Geo(), bx = Math.sin(1.4) * .5; for (let k = 0; k < 17; k++) { const a = k * 2.4, up = 1.15 - k * .085, L = rnd(2.5, 3.1); const f = surf((u, v) => { const w = lerp(-.62, .62, v), r = u * L * Math.cos(up * .75) + .1, y = u * L * Math.sin(up) - u * u * L * .72 - Math.abs(w) * .32; return [bx + Math.sin(a) * r + Math.cos(a) * w, H + y, Math.cos(a) * r - Math.sin(a) * w]; }, 0, 1, 0, 1, 6, 2, 0, [0, H - 4, 0]); cg.add(f, null, wht); }
  // 葉の UV は長さ方向が v
  for (let i = 0; i < cg.u.length; i += 2) [cg.u[i], cg.u[i + 1]] = [cg.u[i + 1], cg.u[i]];
  const pm = e => M4(e[0].x, 0, e[0].z, 0, (e[0].x * 7 + e[0].z * 3) % 6.28, 0, e[1]);
  inst(tg.build(), M.plain, pl, pm); inst(cg.build(), mat({ map: ft, alphaTest: .4, side: THREE.DoubleSide, roughness: .8 }), pl, pm); pl.forEach(e => posts.push([e[0].x, e[0].z, .35]));
  const bg = new Geo(); for (let k = 0; k < 9; k++) { const s = new THREE.IcosahedronGeometry(1, 2), p = s.attributes.position; for (let i = 0; i < p.count; i++) { const f = 1 + .16 * Math.sin(p.getX(i) * 9 + k) * Math.sin(p.getY(i) * 8) * Math.sin(p.getZ(i) * 9); p.setXYZ(i, p.getX(i) * f, p.getY(i) * f, p.getZ(i) * f); } s.computeVertexNormals(); const a = k * 2.4, r = k ? 1.1 : 0; bg.add(s, M4(Math.sin(a) * r, 4.3 + (k % 3) * .75, Math.cos(a) * r, 0, 0, 0, rnd(.9, 1.35)), C(pick([0x2c4a26, 0x35562b, 0x24401f]))); }
  bg.add(cyl(.2, 3.8, 9, .13), M4(0, 1.9, 0), C(0x4a3c30)); if (tr.length) { inst(bg.build(), M.plain, tr, pm); tr.forEach(e => posts.push([e[0].x, e[0].z, .35])); }
  const ug = new Geo(); for (let k = 0; k < 5; k++) ug.add(new THREE.IcosahedronGeometry(.5, 1), M4(Math.sin(k * 2.4) * .35, .3 + k * .12, Math.cos(k * 2.4) * .35), C(0x35562b)); inst(ug.build(), M.plain, bushes, e => M4(e[0].x, e[0].y - .2, e[0].z, 0, 0, 0, e[1] * 1.3));

  // 歩道に停めたバイクと屋台
  const o0 = RB; RB = [6, 10]; const mg = [0x16181c, 0xb5202a, 0x2a4f9a].map(k => moto(k, 1)); RB = o0; const mp = [[], [], []], sg = [stallGeo(0xc8322a, 0xf0e8d8), stallGeo(0x1f6b8a, 0xf2d060)], sp = [[], []];
  for (let i = 0; i <= N; i++) for (let j = 0; j < N; j++) for (const zr of [0, 1]) for (const s of [1, -1]) {
    const at = a => zr ? V(i * S + s * 8.25, .12, j * S + a) : V(j * S + a, .12, i * S + s * 8.25), face = zr ? (s > 0 ? -Math.PI / 2 : Math.PI / 2) : (s > 0 ? Math.PI : 0), r = rnd(); if (!clear(at(32))) continue;
    if (r < .24) { sp[pick([0, 1])].push([at(32), face]); posts.push([at(32).x, at(32).z, .95]); } else if (r < .72) { const m = Math.floor(rnd(3, 6)); for (let k = 0; k < m; k++) { const p = at(29.2 + k * .95); mp[pick([0, 1, 2])].push([p, face + rnd(-.12, .12)]); posts.push([p.x, p.z, .55]); } }
  }
  mg.forEach((g, i) => mp[i].length && inst(g, MATS.vc, mp[i], e => M4(e[0].x, .12, e[0].z, 0, e[1], .09))); sg.forEach((g, i) => { if (!sp[i].length) return; inst(g, mat({ vertexColors: true, roughness: .6, side: THREE.DoubleSide }), sp[i], e => M4(e[0].x, .12, e[0].z, 0, e[1])); const bl = new THREE.SphereGeometry(.07, 10, 8); bl.translate(0, 2.2, .25); inst(bl, new THREE.MeshBasicMaterial({ color: new THREE.Color(9, 6, 2.6) }), sp[i], e => M4(e[0].x, .12, e[0].z, 0, e[1]), false); });

  for (const k in chunks) { const c = chunks[k], m = c.g.mesh(M[c.k], c.k !== 'glow' && c.k !== 'sign'); m.matrixAutoUpdate = false; scene.add(m); }
  // 拠点の看板
  const hq = SPOTS.find(s => s.id === '2,0'); if (hq) { const t = canvasTex(1024, 300, (x, w, h) => { x.fillStyle = '#0b0a0a'; x.fillRect(0, 0, w, h); x.drawImage(logo, 30, 14, 292, 271); x.fillStyle = '#e0b468'; x.font = '700 82px Cinzel,serif'; x.fillText('SAMURAI', 350, 135); x.fillText('MOTORS', 350, 225); x.strokeStyle = '#a8272b'; x.lineWidth = 10; x.strokeRect(5, 5, w - 10, h - 10); }); const b = new THREE.Mesh(new THREE.PlaneGeometry(9.6, 2.8), new THREE.MeshBasicMaterial({ map: t, color: new THREE.Color(1.9, 1.9, 1.9) })); b.position.copy(hq.car).addScaledVector(hq.n, -5.7).setY(6); b.rotation.y = Math.atan2(hq.n.x, hq.n.z); scene.add(b); }
  const sl = slab.mesh(ground, false); scene.add(sl); const pg = new THREE.Mesh(new THREE.PlaneGeometry(1100, 1100).rotateX(-Math.PI / 2), ground); pg.position.set(300, 0, 160); pg.receiveShadow = true; scene.add(pg);
  return { hide: [sl, pg, beams], hq };
}
const palms = [], trees = [], bushes = [], flags = [];
// 遠い物・後ろの物を描かない（スマホを軽くする）。細かい形ほど近くだけに出す
const CULL = [];
function cullInst(p, dx, dz, f) { for (const q of CULL) { let n = 0; const t = q.k.instanceMatrix.array, R = q.far * f; for (let i = 0; i < q.a.length; i++) { const x = q.a[i].x - p.x, z = q.a[i].z - p.z; if (x * x + z * z > R * R || x * dx + z * dz < -14) continue; for (let j = 0; j < 16; j++) t[n * 16 + j] = q.m[i * 16 + j]; n++; } q.k.count = n; q.k.instanceMatrix.needsUpdate = true; } }
