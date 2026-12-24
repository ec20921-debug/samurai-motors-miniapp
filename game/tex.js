'use strict';
// 質感：むらの画像・壁の凹凸・昼の空（起動時に計算で作る。外部の素材は使わない）
const HI = !matchMedia('(pointer:coarse)').matches;

// くり返せる「むら」の画像。R:大きなむら G:細かい粒 B:中くらい A:ひび
function noiseTex() {
  const n = 512, d = new Uint8Array(n * n * 4), L = {};
  const lat = p => L[p] || (L[p] = Float32Array.from({ length: p * p }, () => rnd()));
  const vn = (x, y, p) => { const l = lat(p), X = x * p / n, Y = y * p / n, i = X | 0, j = Y | 0; let f = X - i, g = Y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); const a = l[j % p * p + i % p], b = l[j % p * p + (i + 1) % p], c = l[(j + 1) % p * p + i % p], e = l[(j + 1) % p * p + (i + 1) % p]; return a + (b - a) * f + (c - a) * g + (a - b - c + e) * f * g; };
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const k = (y * n + x) * 4, a = vn(x, y, 4) * .5 + vn(x, y, 9) * .27 + vn(x, y, 21) * .15 + vn(x, y, 48) * .08, b = vn(x, y, 32) * .5 + vn(x, y, 71) * .3 + vn(x, y, 160) * .2, r = 1 - Math.abs(2 * (vn(x, y, 7) * .6 + vn(x, y, 19) * .28 + vn(x, y, 53) * .12) - 1);
    d[k] = clamp((a - .5) * 1.7 + .5, 0, 1) * 255; d[k + 1] = (rnd() * .65 + vn(x, y, 255) * .35) * 255; d[k + 2] = clamp((b - .5) * 1.5 + .5, 0, 1) * 255; d[k + 3] = Math.pow(clamp((r - .955) / .045, 0, 1), 1.5) * 255;
  }
  const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t;
}

// 色・高さ・つや・明かりを同時に描く板
class Pbr {
  constructor(W, H) { this.W = W; this.H = H; this.l = [0, 1, 2, 3].map(i => { const c = document.createElement('canvas'), k = i === 0 || i === 3 ? 1 : .5; c.width = W * k; c.height = H * k; const x = c.getContext('2d', { willReadFrequently: i === 1 }); x.scale(k, k); return x; }); }
  // o: c 色 / h 高さ0〜1 / r 粗さ / m 金属 / e 明かり
  set(o) { const g = v => `rgb(${v * 255 | 0},${v * 255 | 0},${v * 255 | 0})`; this.l[0].fillStyle = o.c || '#888'; this.l[1].fillStyle = g(o.h ?? .5); this.l[2].fillStyle = `rgb(255,${(o.r ?? .85) * 255 | 0},${(o.m || 0) * 255 | 0})`; this.l[3].fillStyle = o.e || '#000'; return this; }
  rect(x, y, w, h, o) { this.set(o); for (const c of this.l) c.fillRect(x, y, w, h); return this; }
  path(f, o) { this.set(o); for (const c of this.l) { c.beginPath(); f(c); c.fill(); } return this; }
  tex() {
    const mk = (x, s) => { const t = new THREE.CanvasTexture(x.canvas); if (s) t.encoding = THREE.sRGBEncoding; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; }, hx = this.l[1], w = hx.canvas.width, h = hx.canvas.height, s = hx.getImageData(0, 0, w, h).data, out = hx.createImageData(w, h), o = out.data, at = (x, y) => s[((y + h) % h * w + (x + w) % w) * 4];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const dx = (at(x - 1, y) - at(x + 1, y)) / 38, dy = (at(x, y + 1) - at(x, y - 1)) / 38, l = 1 / Math.hypot(dx, dy, 1), k = (y * w + x) * 4; o[k] = (dx * l * .5 + .5) * 255; o[k + 1] = (dy * l * .5 + .5) * 255; o[k + 2] = (l * .5 + .5) * 255; o[k + 3] = 255; }
    hx.putImageData(out, 0, 0); const orm = mk(this.l[2]); return { map: mk(this.l[0], 1), normalMap: mk(hx), roughnessMap: orm, metalnessMap: orm, emissiveMap: mk(this.l[3], 1) };
  }
}

// 壁4種：shop 商店 / deco 横長の窓 / col 植民地時代ふう / tower ガラスの高層
function facade(kind) {
  const W = 1024, bw = 256, p = new Pbr(W, W), tower = kind === 'tower', wall = { c: tower ? '#8b9299' : '#e9e6df', h: .6, r: .88 };
  p.rect(0, 0, W, W, wall); const x = p.l[0];
  if (!tower) for (let i = 0; i < 2600; i++) { x.fillStyle = `rgba(${rnd() < .5 ? '70,55,40' : '255,252,244'},${rnd(.055)})`; x.fillRect(rnd(W), rnd(W), rnd(2, 46), rnd(1, 7)); }
  if (kind === 'brick' || kind === 'tile') { const bh = kind === 'brick' ? 8 : 16, bl = kind === 'brick' ? 22 : 32; p.rect(0, 0, W, W, { c: '#b9b2a8', h: .5, r: .95 }); for (let y = 0, k = 0; y < W; y += bh, k++) for (let q = -(k % 2) * bl / 2; q < W; q += bl) { const v = 205 + rnd(50) | 0; p.rect(q + 1, y + 1, bl - 2, bh - 2, { c: `rgb(${v},${v - rnd(14) | 0},${v - rnd(22) | 0})`, h: .6, r: kind === 'tile' ? .35 : .9 }); } }
  const glass = (X, Y, w, h, dk = 0) => { const lit = rnd() < .42, e = lit ? pick(['#ffcf87', '#ffdca8', '#ffb765', '#cfe3ff']) : '#000'; p.rect(X, Y, w, h, { c: '#232a31', h: .3, r: .09, m: .55, e }); const g = x.createLinearGradient(X, Y, X + w * .4, Y + h); g.addColorStop(0, 'rgba(150,175,195,.5)'); g.addColorStop(.6, 'rgba(20,26,34,.35)'); x.fillStyle = g; x.fillRect(X, Y, w, h); if (rnd() < .6 && !dk) { const cw = w * rnd(.2, .42); for (const a of [X, X + w - cw]) { x.fillStyle = pick(['rgba(226,216,196,.8)', 'rgba(196,205,210,.7)', 'rgba(170,96,78,.65)']); x.fillRect(a, Y, cw, h); x.fillStyle = 'rgba(0,0,0,.13)'; for (let q = a; q < a + cw; q += 9) x.fillRect(q, Y, 3, h); } } };
  const bars = (X, Y, w, h, nx, ny, c = '#f1eee8', t = 6) => { const o = { c, h: .5, r: .55 }; for (let i = 0; i <= nx; i++) p.rect(X + i * (w - t) / nx, Y, t, h, o); for (let i = 0; i <= ny; i++) p.rect(X, Y + i * (h - t) / ny, w, t, o); };
  const shutter = (X, Y, w, h, c) => { p.rect(X, Y, w, h, { c, h: .78, r: .6 }); for (let y = Y + 8; y < Y + h - 8; y += 9) { p.rect(X + 5, y, w - 10, 5, { c, h: .62, r: .6 }); x.fillStyle = 'rgba(0,0,0,.3)'; x.fillRect(X + 5, y + 4, w - 10, 2); } };
  const stain = (X, Y, w) => { for (let k = 0; k < 5; k++) { const a = X + rnd(w), l = rnd(20, 90), g = x.createLinearGradient(0, Y, 0, Y + l); g.addColorStop(0, `rgba(58,46,36,${rnd(.08, .26)})`); g.addColorStop(1, 'rgba(58,46,36,0)'); x.fillStyle = g; x.fillRect(a, Y, rnd(3, 14), l); } };
  const shc = kind === 'col' ? '#3f7a63' : '#7d5a40';
  for (let f = 0; f < 4; f++) for (let b = 0; b < 4; b++) {
    const X = b * bw, Y = f * 256;
    if (tower) { p.rect(X, Y, bw, 30, { c: '#a4abb0', h: .75, r: .4, m: .3 }); glass(X + 6, Y + 32, bw - 12, 218, 1); bars(X, Y + 30, bw, 226, 3, 1, '#59626a', 7); if (rnd() < .16) p.rect(X + 10, Y + 36, 72, 90, { c: '#c9cfd2', h: .34, r: .7 }); continue; }
    if (kind === 'deco') { p.rect(X, Y + 52, bw, 16, { c: '#fffdf6', h: .92, r: .8 }); glass(X, Y + 78, bw, 104); bars(X, Y + 78, bw, 104, 3, 2, '#e9ece8'); p.rect(X, Y + 184, bw, 12, { c: '#fffdf6', h: .85, r: .8 }); for (const y of [212, 224, 236]) p.rect(X, Y + y, bw, 4, { c: '#d6d1c6', h: .45 }); stain(X, Y + 196, bw); continue; }
    if (kind === 'col') {
      const w = 92, wx = X + 82, wy = Y + 66, arch = (g, e = 0) => { g.moveTo(wx - e, wy + 168 + e); g.lineTo(wx - e, wy + 20); g.arc(wx + w / 2, wy + 20, w / 2 + e, Math.PI, 0); g.lineTo(wx + w + e, wy + 168 + e); g.closePath(); };
      p.path(g => arch(g, 14), { c: '#fbf8ef', h: .8, r: .85 }); const lit = rnd() < .4; p.path(g => arch(g), { c: '#27303a', h: .28, r: .09, m: .5, e: lit ? '#ffd08c' : '#000' }); bars(wx, wy + 18, w, 150, 2, 3, '#f4f1e8', 5); for (const s of [wx - 48, wx + w + 6]) shutter(s, wy + 22, 42, 146, shc);
      p.rect(X, Y, bw, 14, { c: '#fbf8ef', h: .95 }); p.rect(X, Y + 14, bw, 7, { c: '#dcd6c8', h: .75 }); p.rect(X, Y, 18, 256, { c: '#f7f3e9', h: .82 }); p.rect(X + 238, Y, 18, 256, { c: '#f7f3e9', h: .82 }); stain(wx - 10, wy + 184, w + 20); continue;
    }
    if (kind === 'brick' || kind === 'tile') {
      const st = kind === 'brick' ? '#efe6d6' : '#5a5f64', wx = kind === 'brick' ? [30, 144] : [18], ww = kind === 'brick' ? 82 : 220; for (const a of wx) { p.rect(X + a - 6, Y + 56, ww + 12, 14, { c: st, h: .85, r: .8 }); glass(X + a, Y + 70, ww, 138); bars(X + a, Y + 70, ww, 138, kind === 'brick' ? 1 : 3, 2, kind === 'brick' ? '#2c3a36' : '#c8ccd0', 6); p.rect(X + a - 8, Y + 208, ww + 16, 10, { c: st, h: .9, r: .8 }); if (rnd() < .2) p.rect(X + a + 12, Y + 158, 56, 48, { c: '#c6c8c4', h: .95, r: .6 }); stain(X + a, Y + 218, ww); } continue;
    }
    const v = (b + f) % 3; p.rect(X, Y, bw, 12, { c: '#fbf8f1', h: .85 }); p.rect(X, Y + 246, bw, 10, { c: '#cfc9bc', h: .45 });
    if (v === 0) { p.rect(X + 34, Y + 44, 188, 200, { c: '#f7f4ec', h: .72 }); glass(X + 44, Y + 54, 168, 184); bars(X + 44, Y + 54, 168, 184, 4, 2, '#5b4a3c'); }
    else if (v === 1) { glass(X + 78, Y + 60, 100, 150); bars(X + 78, Y + 60, 100, 150, 2, 3); shutter(X + 28, Y + 58, 46, 154, shc); shutter(X + 182, Y + 58, 46, 154, shc); p.rect(X + 22, Y + 214, 212, 12, { c: '#fbf8f1', h: .9 }); }
    else { for (const a of [26, 136]) { p.rect(X + a, Y + 52, 94, 176, { c: '#f7f4ec', h: .74 }); glass(X + a + 8, Y + 60, 78, 162); bars(X + a + 8, Y + 60, 78, 162, 1, 3, '#e6e9ea'); } }
    stain(X + 20, Y + 226, 216);
  }
  const m = mat({ ...p.tex(), normalScale: new THREE.Vector2(1.1, 1.1), emissive: 0xffffff, vertexColors: true, roughness: 1, metalness: 1, envMapIntensity: 1.15 }, { kind: 'wall' }); EMIT.push([m, .9, .015]); return m;
}
const EMIT = [], GLOWS = []; // [材質, 夜の強さ, 昼の強さ]

// 昼の空：雲を立体として計算し、一度だけ立方体の画像に焼く
function bakeDaySky(r) {
  const rt = new THREE.WebGLCubeRenderTarget(HI ? 1024 : 512, { type: THREE.HalfFloatType }), sc = new THREE.Scene(), cam = new THREE.CubeCamera(.1, 10, rt);
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false, uniforms: { sun: { value: DAYSUN } }, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 d;uniform vec3 sun;
    float h3(vec3 p){p=fract(p*.3183099+vec3(.1,.17,.13));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
    float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
    float den(vec3 p){float y=(p.y-1.)/.62;if(y<0.||y>1.)return 0.;float b=n3(vec3(p.x*.62+4.,p.z*.62,7.3)*1.0);float cov=smoothstep(.40,.72,b);if(cov<.02)return 0.;
      float n=n3(p*2.6)*.5+n3(p*5.4+3.)*.26+n3(p*11.3)*.14+n3(p*23.)*.08;float top=mix(.22,1.,cov);return clamp((n+cov*.62-.62-smoothstep(top*.45,top,y)*.55-smoothstep(.07,0.,y)*.5)*4.2,0.,1.);}
    void main(){vec3 v=normalize(d);float h=max(v.y,0.),s=max(dot(v,sun),0.);
      vec3 c=mix(vec3(.58,.76,.98),vec3(.17,.42,.92),pow(smoothstep(0.,.5,h),.62));c=mix(c,vec3(.055,.20,.62),smoothstep(.28,1.,h));c+=vec3(1.,.9,.7)*(pow(s,8.)*.12+pow(s,90.)*.5);
      if(v.y>.035){float t0=1./v.y,t1=min(1.62/v.y,t0+3.4);const int N=${HI ? 56 : 30};float dt=(t1-t0)/float(N),t=t0+dt*h3(v*913.),T=1.;vec3 L=vec3(0.);float ph=.55+.9*pow(s,5.);
        for(int i=0;i<N;i++){vec3 p=v*t;float a=den(p);if(a>.01){float o=0.;for(int k=1;k<${HI ? 6 : 4};k++)o+=den(p+sun*float(k)*.052);float li=exp(-o*.95)*(1.-.45*exp(-a*5.));
          vec3 col=vec3(1.75,1.66,1.5)*li*ph+mix(vec3(.40,.47,.60),vec3(.66,.76,.92),clamp((p.y-1.)/.5,0.,1.));float al=1.-exp(-a*dt*30.);L+=T*al*col;T*=1.-al;if(T<.02)break;}t+=dt;}
        float fd=exp(-t0*.085);c=mix(c,c*T+L,fd);}
      c=mix(c,vec3(.62,.75,.90),smoothstep(.12,-.01,v.y)*.75);if(v.y<0.)c=mix(c,vec3(.30,.31,.30),smoothstep(0.,-.12,v.y));gl_FragColor=vec4(c,1.);}` });
  sc.add(new THREE.Mesh(new THREE.SphereGeometry(5, 32, 24), m)); cam.update(r, sc); m.dispose(); return rt;
}
