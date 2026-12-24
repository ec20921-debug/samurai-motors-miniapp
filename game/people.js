'use strict';
// リアルな人：MakeHuman（CC0）から作った4人。お客さまは骨で動き、街の人は同じ形の軽い版が歩く
const People = {
  M: [], ready: false,
  async load(v) {
    const one = async k => {
      const im = new Promise((ok, ng) => { const t = new THREE.TextureLoader().load(`hm_${k}.webp${v}`, () => ok(t), null, ng); }), [map, b] = await Promise.all([im, Mesh3.raw(`hm_${k}.bin${v}`)]), n = new DataView(b).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))); map.encoding = THREE.sRGBEncoding; map.anisotropy = 4;
      const lod = h.lod.map(l => { const o = 4 + n, dv = new DataView(b, o + l.v), P = new Float32Array(l.n * 3), N = new Float32Array(l.n * 3), U = new Float32Array(l.n * 2), T = new Float32Array(l.n), J = new Uint16Array(l.n * 4), W = new Float32Array(l.n * 4);
        for (let i = 0; i < l.n; i++) { const q = i * 24; for (let c = 0; c < 3; c++) { P[i * 3 + c] = dv.getInt16(q + c * 2, true) / 8192; N[i * 3 + c] = dv.getInt8(q + 8 + c) / 127; } T[i] = dv.getUint16(q + 6, true); U[i * 2] = dv.getUint16(q + 12, true) / 65535; U[i * 2 + 1] = dv.getUint16(q + 14, true) / 65535; for (let c = 0; c < 4; c++) { J[i * 4 + c] = dv.getUint8(q + 16 + c); W[i * 4 + c] = dv.getUint8(q + 20 + c) / 255; } }
        const g = new THREE.BufferGeometry(), A = (k, a, s) => g.setAttribute(k, new THREE.BufferAttribute(a, s)); A('position', P, 3); A('normal', N, 3); A('uv', U, 2); A('aTop', T, 1); A('skinIndex', J, 4); A('skinWeight', W, 4); g.setIndex(new THREE.BufferAttribute(new Uint16Array(b.slice(o + l.x, o + l.x + l.i * 2)), 1)); return g; });
      return { h, map, lod, bi: Object.fromEntries(h.bones.map((x, i) => [x, i])) };
    };
    this.M = await Promise.all(['a', 'b', 'c', 'd'].map(one)); for (const m of this.M) m.mat = mat({ map: m.map, alphaTest: .42, side: THREE.DoubleSide, roughness: .78, metalness: 0 }); this.ready = true;
  },
  bones(m, pose) { // 骨の木。pose が無ければ書き出した時の姿勢
    const { h } = m, B = h.bones.map((n, i) => { const b = new THREE.Bone(); b.name = n; b.position.fromArray(h.pos[i]); b.quaternion.fromArray(h.rot[i]); return b; }); h.par.forEach((p, i) => p >= 0 && B[p].add(B[i])); if (pose) this.set(m, B, pose); return B;
  },
  set(m, B, pose, k = 1) { const [Q, p] = m.h.pose[pose], q = this._q || (this._q = new THREE.Quaternion()), v = this._v || (this._v = V()); B.forEach((b, i) => { q.fromArray(Q, i * 4); k < 1 ? b.quaternion.slerp(q, k) : b.quaternion.copy(q); }); B[m.bi.pelvis].position.lerp(v.fromArray(p), k); },
  // お客さま1人
  make(i) {
    const m = this.M[i % 4], o = new THREE.Group(), B = this.bones(m), s = new THREE.SkinnedMesh(m.lod[0], m.mat); s.add(B[0]); s.updateMatrixWorld(true); s.bind(new THREE.Skeleton(B)); s.castShadow = true; s.frustumCulled = false; o.add(s); dress(o, { W: .42, L: .5 });
    // スマホ：構えた手の指の間に置き、画面を顔へ向ける
    this.set(m, B, 'phone'); o.updateMatrixWorld(true); const w = n => B[m.bi[n]].getWorldPosition(V()), ph = new THREE.Mesh(this.pg || (this.pg = new THREE.BoxGeometry(.074, .152, .009)), this.pm || (this.pm = new THREE.MeshStandardMaterial({ color: 0x0c0d10, roughness: .3 }))), c = w('index_03_r').add(w('thumb_03_r')).multiplyScalar(.5); c.y += .035; ph.position.copy(c); ph.lookAt(w('head').add(V(0, .06, 0))); ph.updateMatrix(); const hand = B[m.bi.hand_r]; ph.matrix.premultiply(hand.matrixWorld.clone().invert()); ph.matrixAutoUpdate = false; hand.add(ph); ph.visible = false;
    this.set(m, B, 'idle'); o.userData = { P: 1, m, B, ph, t: i * 1.7, pose: 'idle', next: 3 + i % 3, yaw: 0, seed: i }; return o;
  },
  // 車のまわりを歩いて見て回る。th は車を中心にした角度、いつもカメラから見て車の向こう側に来る
  RX: 3.5, RZ: 2.35,
  stroll(o, dt, go, sp, cam) {
    const u = o.userData, ax = Math.atan2(sp.n.x, sp.n.z), wr = a => Math.atan2(Math.sin(a), Math.cos(a)), put = () => { const x = Math.sin(u.th) * this.RX, z = Math.cos(u.th) * this.RZ; o.position.x = sp.car.x + x * Math.cos(ax) + z * Math.sin(ax); o.position.z = sp.car.z - x * Math.sin(ax) + z * Math.cos(ax); };
    if (u.th === undefined) { u.th = Math.PI + (u.i ? .5 : .2); put(); o.rotation.y = Math.atan2(sp.car.x - o.position.x, sp.car.z - o.position.z); }
    const cx = cam.x - sp.car.x, cz = cam.z - sp.car.z, lx = cx * Math.cos(ax) - cz * Math.sin(ax), lz = cx * Math.sin(ax) + cz * Math.cos(ax), want = Math.atan2(-lx / this.RX, -lz / this.RZ) + (u.i ? -.3 : .26) , d = wr(want - u.th); if (go && Math.abs(d) > (u.mv ? .04 : .42)) u.mv = Math.sign(d); else u.mv = 0;
    let f; if (u.mv) { const r = Math.hypot(Math.cos(u.th) * this.RX, Math.sin(u.th) * this.RZ), v = Math.abs(d) > 1.2 ? 1.9 : 1.25, x = o.position.x, z = o.position.z; u.th += u.mv * Math.min(Math.abs(d), v * dt / r); put(); u.w = ((u.w || 0) + v * dt / 1.32) % 1; f = Math.atan2(o.position.x - x, o.position.z - z); } else f = u.joyful ? Math.atan2(cam.x - o.position.x, cam.z - o.position.z) : Math.atan2(sp.car.x - o.position.x, sp.car.z - o.position.z);
    o.rotation.y += wr(f - o.rotation.y) * Math.min(1, dt * 6);
  },
  act(o, dt, joy, look) {
    const u = o.userData, { m, B } = u; u.t += dt; u.next -= dt; u.joyful = joy;
    if (joy) { if (u.pose !== 'happy' && u.pose !== 'clap' || u.next < 0) { u.pose = u.pose === 'happy' ? 'clap' : 'happy'; u.next = u.pose === 'clap' ? 1.6 : 1.3; } } else if (u.pose === 'happy' || u.pose === 'clap') { u.pose = 'idle'; u.next = 2; } else if (u.next < 0) { u.pose = u.pose === 'idle' ? 'phone' : 'idle'; u.next = u.pose === 'phone' ? 5 : 4 + (u.seed % 3); }
    // 頭の動きを外してから次の姿勢へ近づけ、息づかいと目線を足す
    const k = 1 - Math.exp(-dt * (joy ? 9 : 5)); if (u.hq) { B[m.bi.head].quaternion.copy(u.hq); B[m.bi.spine_02].quaternion.copy(u.sq); for (const s of 'lr') B[m.bi['lowerarm_' + s]].quaternion.copy(u['a' + s]); } u.mv ? this.set(m, B, 'walk' + Math.floor(u.w * 8), 1 - Math.exp(-dt * 16)) : this.set(m, B, u.pose, k); u.hq = B[m.bi.head].quaternion.clone(); u.sq = B[m.bi.spine_02].quaternion.clone(); for (const s of 'lr') u['a' + s] = B[m.bi['lowerarm_' + s]].quaternion.clone();
    u.ph.visible = u.pose === 'phone' && !u.mv ? (u.pk = Math.min(1, (u.pk || 0) + dt * 3)) > .6 : (u.pk = Math.max(0, (u.pk || 0) - dt * 4)) > .7;
    o.position.y = .12 + (joy && !u.mv && u.pose === 'happy' ? Math.abs(Math.sin(u.t * 7 + u.seed)) * .1 : 0); const br = Math.sin(u.t * 1.6) * .012; B[m.bi.spine_02].rotateX(br); if (u.pose === 'clap' && !u.mv) { const c = Math.max(0, Math.sin(u.t * 15)) * .22; for (const s of 'lr') B[m.bi['lowerarm_' + s]].rotateZ(c * (s === 'l' ? 1 : -1)); }
    let y = Math.atan2(look.x - o.position.x, look.z - o.position.z) - o.rotation.y; y = Math.atan2(Math.sin(y), Math.cos(y)); y = Math.max(-.85, Math.min(.85, y + Math.sin(u.t * .43 + u.seed) * .22)); u.yaw += (y - u.yaw) * Math.min(1, dt * 3);
    const hd = B[m.bi.head]; o.updateMatrixWorld(true); const pq = hd.parent.getWorldQuaternion(this._p || (this._p = new THREE.Quaternion())).invert(), ax = V(0, 1, 0).applyQuaternion(pq); hd.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(ax, u.yaw));
  },
  // 街を歩く人：8枚の歩く姿を絵に入れ、まとめて描く
  crowd(scene, n) {
    this.C = this.M.map((m, mi) => {
      const src = m.lod[1], N = src.attributes.position.count, F = 8, D = new Float32Array(N * F * 2 * 4), rest = this.bones(m), g0 = new THREE.Group(); g0.add(rest[0]); g0.updateMatrixWorld(true); const inv = rest.map(b => b.matrixWorld.clone().invert()), p = V(), q = V(), a = V(), P = src.attributes.position, Nn = src.attributes.normal, J = src.attributes.skinIndex.array, W = src.attributes.skinWeight.array;
      for (let f = 0; f < F; f++) { const B = this.bones(m, 'walk' + f), g = new THREE.Group(); g.add(B[0]); g.updateMatrixWorld(true); const M = B.map((b, i) => b.matrixWorld.clone().multiply(inv[i])); for (let i = 0; i < N; i++) { p.set(0, 0, 0); q.set(0, 0, 0); for (let c = 0; c < 4; c++) { const w = W[i * 4 + c]; if (!w) continue; const mm = M[J[i * 4 + c]]; p.addScaledVector(a.fromBufferAttribute(P, i).applyMatrix4(mm), w); q.addScaledVector(a.fromBufferAttribute(Nn, i).transformDirection(mm), w); } q.normalize(); D.set([p.x, p.y, p.z, 1], (f * 2 * N + i) * 4); D.set([q.x, q.y, q.z, 0], ((f * 2 + 1) * N + i) * 4); } }
      const vt = new THREE.DataTexture(D, N, F * 2, THREE.RGBAFormat, THREE.FloatType); vt.needsUpdate = true; const g = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'uv', 'aTop']) g.setAttribute(k, src.attributes[k]); g.setIndex(src.index); const ph = new THREE.InstancedBufferAttribute(new Float32Array(n), 1), tc = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3); ph.setUsage(THREE.DynamicDrawUsage); tc.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aPh', ph); g.setAttribute('aTc', tc);
      const HEAD = '\nattribute float aPh,aTop;attribute vec3 aTc;uniform highp sampler2D vt;varying vec3 vT;vec3 wk(float o){float f=fract(aPh)*8.,i=floor(f);return mix(texelFetch(vt,ivec2(gl_VertexID,int(i)*2+int(o)),0).xyz,texelFetch(vt,ivec2(gl_VertexID,int(mod(i+1.,8.))*2+int(o)),0).xyz,f-i);}', VS = s => { s.uniforms.vt = { value: vt }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>' + HEAD).replace('#include <begin_vertex>', 'vec3 transformed=wk(0.);vT=mix(vec3(1.),aTc,aTop);').replace('#include <beginnormal_vertex>', 'vec3 objectNormal=normalize(wk(1.));'); };
      const mt = mat({ map: m.map, alphaTest: .42, side: THREE.DoubleSide, roughness: .8, metalness: 0 }), base = mt.onBeforeCompile; mt.onBeforeCompile = s => { base(s); VS(s); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vT;').replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb*=vT;'); }; mt.customProgramCacheKey = () => 'crowd';
      const k = new THREE.InstancedMesh(g, mt, n), dm = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); dm.onBeforeCompile = VS; dm.customProgramCacheKey = () => 'crowdD'; k.customDepthMaterial = dm; k.castShadow = true; k.frustumCulled = false; k.count = 0; scene.add(k); return k;
    });
    const L = [[1, 1, 1], [.42, .58, .78], [.92, .74, .38], [.45, .66, .5], [.86, .56, .6], [.32, .34, .4]], K = [[1, 1, 1], [.55, .6, .75], [1.05, .8, .5]]; this.tint = (mi, i) => (mi === 0 || mi === 3 ? L : K)[Math.floor(i / 4) % (mi === 0 || mi === 3 ? 6 : 3)];
  },
};
