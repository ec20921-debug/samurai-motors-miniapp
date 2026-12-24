'use strict';
// Blender で作った形（.bin）を読む。色は頂点に持ち、すき間の暗さ（AO）を掛ける
const Mesh3 = {
  async raw(url) { // 圧縮した方を先に読む
    // 時間切れは取得ごとに数える。圧縮した方がだめなら元の方を読む
    const get = async (u, un) => { const c = new AbortController(), t = setTimeout(() => c.abort(), 20000); try { const r = await fetch(u, { signal: c.signal }); if (!r.ok) throw new Error(u + ' ' + r.status); return await (un ? new Response(r.body.pipeThrough(new DecompressionStream('gzip'))) : r).arrayBuffer(); } finally { clearTimeout(t); } };
    let b = null; if (window.DecompressionStream) try { b = await get(url.replace('.bin', '.bin.gz'), true); } catch (e) { b = null; } if (!b || !b.byteLength) b = await get(url); return b;
  },
  async load(url) {
    const b = await this.raw(url);
    const n = new DataView(b).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), o = 4 + n, out = {};
    for (const m of h.m) {
      const dv = new DataView(b, o + m.v), P = new Float32Array(m.n * 3), N = new Float32Array(m.n * 3), K = new Float32Array(m.n * 3), ao = new Float32Array(m.n), id = new Uint8Array(m.n);
      for (let i = 0; i < m.n; i++) { const q = i * 12; for (let k = 0; k < 3; k++) { P[i * 3 + k] = dv.getInt16(q + k * 2, true) / h.s; N[i * 3 + k] = dv.getInt8(q + 6 + k) / 127; } const a = ao[i] = .12 + .88 * dv.getUint8(q + 9) / 255, p = m.p[id[i] = dv.getUint8(q + 10)]; for (let k = 0; k < 3; k++) K[i * 3 + k] = p[k] * a; }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('color', new THREE.BufferAttribute(K, 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(m.n * 2), 2));
      g.setIndex(new THREE.BufferAttribute(m.w ? new Uint32Array(b.slice(o + m.x, o + m.x + m.i * 4)) : new Uint16Array(b.slice(o + m.x, o + m.x + m.i * 2)), 1)); g.userData = { ao, id, pal: m.p, at: m.o }; out[m.g] = g;
    } return out;
  },
};
