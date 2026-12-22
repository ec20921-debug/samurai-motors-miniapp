'use strict';
// 描画の土台：空・材質・濡れた路面の映り込み・仕上げ（にじみ／色／映画の黒帯）
const S = 64, N = 5, R = 7, EXT = S * N;           // 道の間隔・道の本数-1・道幅の半分・街の一辺
const C = h => new THREE.Color(h).convertSRGBToLinear();
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
let seed = 20261222;
const rnd = (a = 1, b) => { seed = (seed * 1664525 + 1013904223) >>> 0; const r = seed / 4294967296; return b === undefined ? r * a : a + r * (b - a); };
const pick = a => a[Math.floor(rnd(a.length))];
const SUN = V(-.62, .13, -.77).normalize();

const NOISE = `
float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*ns(p);p=p*2.03+17.1;a*=.5;}return s;}`;

const G = { time: { value: 0 }, refl: { value: null }, reflM: { value: new THREE.Matrix4() }, reflOn: { value: 1 }, night: { value: 0 }, wet: { value: 0 } };

// 空：紫の夕暮れ
function makeSky() {
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { sun: { value: SUN }, t: G.time, nt: G.night, wt: G.wet },
    vertexShader: `varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}`,
    fragmentShader: `varying vec3 d;uniform vec3 sun;uniform float t,nt,wt;${NOISE}
    void main(){vec3 v=normalize(d);float h=max(v.y,0.);float s=max(dot(v,sun),0.);
      float az=max(dot(normalize(v.xz+1e-5),normalize(sun.xz)),0.);
      vec3 top=vec3(.055,.065,.20),mid=vec3(.24,.19,.40),hor=mix(vec3(.42,.27,.42),vec3(1.25,.48,.24),pow(az,2.2));
      vec3 c=mix(hor,mid,smoothstep(0.,.26,h));c=mix(c,top,smoothstep(.16,.8,h));
      vec2 q=v.xz/(h+.14);float cl=fb(q*vec2(.9,1.7)+vec2(t*.004,3.));
      cl=smoothstep(.47,.78,cl)*smoothstep(.02,.18,h);
      vec3 cc=mix(vec3(.30,.20,.38),vec3(1.35,.52,.36),pow(az,1.5)*(1.-h));
      c=mix(c,cc,cl*.72);
      c+=vec3(1.5,.55,.2)*pow(s,24.)*.55+vec3(6.,2.6,1.)*smoothstep(.9988,.9994,s);
      c=mix(c,vec3(.36,.25,.40),smoothstep(0.,-.06,v.y));
      c=mix(c,vec3(dot(c,vec3(.33)))*vec3(.62,.66,.9),wt*.6);
      vec2 sq=floor(v.xz/(h+.3)*190.);float str=step(.9965,hs(sq))*smoothstep(.12,.4,h)*(1.-cl);
      c=mix(c,c*vec3(.13,.16,.30)+vec3(.9,.95,1.2)*str*(1.-wt),nt);
      gl_FragColor=vec4(c,1.);}` });
  const k = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), m); k.frustumCulled = false; k.renderOrder = -10; return k;
}

// 街灯の明かりは式で計算する（本物のライトを何百個も置かない）
const LAMP = `
vec2 gr(vec2 p){vec2 k=clamp(floor(p/64.+.5),0.,5.);return p-k*64.;}
float lampL(vec3 w){vec2 g=gr(w.xz);
 vec2 a=vec2(abs(g.x)-5.2,mod(w.z,32.)-16.),b=vec2(abs(g.y)-5.2,mod(w.x,32.)-16.);
 return (exp(-dot(a,a)/34.)+exp(-dot(b,b)/34.))*clamp(1.15-w.y/7.,0.,1.);}`;

const DIRT = `
uniform sampler2D dMap;uniform float dOn;uniform vec3 dCol;uniform float dMin,dSw;
vec2 dUV(vec3 p,vec3 n){vec3 a=abs(n);float z=p.z/5.4+.5,x=p.x/2.4+.5,y=p.y/2.2;vec2 r;
 if(a.y>a.x&&a.y>a.z)r=vec2(z,x*.25);
 else if(a.x>a.z)r=n.x>0.?vec2(z,.25+y*.25):vec2(z,.5+y*.25);
 else r=vec2(n.z>0.?x*.5:.5+x*.5,.75+y*.25);
 return r;}`;

// すべての材質の共通処理。opt.kind: ground / car
function mat(par, opt = {}) {
  const m = new THREE[opt.phys ? 'MeshPhysicalMaterial' : 'MeshStandardMaterial'](par), key = (opt.kind || 'std') + (opt.phys ? 'P' : '') + (opt.dirt ? 'D' : '') + (opt.arch ? 'A' : '');
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uT: G.time, tR: G.refl, mR: G.reflM, rOn: G.reflOn, wt: G.wet }, opt.uniforms || {});
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW,vL,vN;')
      .replace('#include <fog_vertex>', `#include <fog_vertex>
      vec4 wq=vec4(transformed,1.);
      #ifdef USE_INSTANCING
      wq=instanceMatrix*wq;
      #endif
      vW=(modelMatrix*wq).xyz;vL=position;vN=normal;`);
    let f = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vW,vL,vN;uniform float uT,rOn,wt;uniform sampler2D tR;uniform mat4 mR;${NOISE}${LAMP}
      ${opt.dirt ? DIRT : ''}${opt.arch ? 'uniform vec3 arch;' : ''}
      float bd(float d,float w){float a=fwidth(d)*.8+1e-4;return 1.-smoothstep(w-a,w+a,d);}
      float gRef,gWet;`);
    if (opt.arch) f = f.replace('#include <map_fragment>', `#include <map_fragment>
      if(abs(vL.x)>.5&&min(length(vL.zy-vec2(arch.x,arch.z-.06)),length(vL.zy-vec2(arch.y,arch.z-.06)))<arch.z)discard;`);
    if (opt.dirt) {
      f = f.replace('#include <color_fragment>', `#include <color_fragment>
        float dk=texture2D(dMap,dUV(vL,normalize(vN))).r*dOn*step(dMin,vL.z);
        float dn=.5*ns(vL.zy*9.+vL.x*4.)+.3*ns(vL.xz*31.)+.35*ns(vL.zy*70.);
        dk*=clamp(.52+.6*dn+.25*smoothstep(1.,.3,vL.y),0.,1.);
        diffuseColor.rgb=mix(diffuseColor.rgb,dCol*(.7+.6*dn),dk);`)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.95,dk);')
        .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor*=1.-dk;')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance*=1.-dk*.85;totalEmissiveRadiance+=vec3(1.5,1.3,1.)*exp(-pow((vL.z+vL.y*.7-dSw)*4.5,2.));');
    }
    if (opt.kind === 'ground') f = f.replace('#include <color_fragment>', `
      vec2 p=vW.xz,g=gr(p);vec2 d=abs(g);bool slab=vW.y>.05;gRef=0.;gWet=0.;vec3 c;
      float big=fb(p*.05),fine=ns(p*14.),mid=fb(p*.6);
      if(p.x>345.){c=vec3(.012,.02,.035);gRef=.9;gWet=2.;}
      else if(!slab){
        c=vec3(.040,.040,.050)*(.65+.5*mid+.35*fine);
        c*=1.-.25*smoothstep(.55,.75,fb(p*.21+9.));
        float ln=0.;
        bool zr=d.x<7.,xr=d.y<7.;
        if(zr&&!xr){ln=max(ln,bd(d.x,.08)*step(13.,d.y)*step(fract(p.y/6.),.55));ln=max(ln,bd(abs(d.x-6.35),.06)*step(12.,d.y));
          ln=max(ln,bd(abs(d.y-9.7),1.35)*bd(abs(fract(g.x/1.25)-.5)*1.25,.32)*step(d.x,6.));
          ln=max(ln,bd(abs(d.y-12.2),.18)*step(0.,g.x*g.y)*step(d.x,6.3));}
        if(xr&&!zr){ln=max(ln,bd(d.y,.08)*step(13.,d.x)*step(fract(p.x/6.),.55));ln=max(ln,bd(abs(d.y-6.35),.06)*step(12.,d.x));
          ln=max(ln,bd(abs(d.x-9.7),1.35)*bd(abs(fract(g.y/1.25)-.5)*1.25,.32)*step(d.y,6.));
          ln=max(ln,bd(abs(d.x-12.2),.18)*step(g.x*g.y,0.)*step(d.y,6.3));}
        ln*=.55+.45*smoothstep(.3,.6,mid);
        c=mix(c,vec3(.36,.35,.33),ln);
        gWet=smoothstep(.46-.3*wt,.66-.2*wt,big+.12*mid);gRef=.10+.66*gWet;c*=1.-.45*gWet;
      }else{
        vec2 q=p/.6;vec2 k=abs(fract(q)-.5);float j=1.-smoothstep(.44,.48,max(k.x,k.y));
        c=mix(vec3(.085,.07,.068),mix(vec3(.17,.135,.125),vec3(.20,.17,.16),hs(floor(q))),j)*(.7+.5*mid);
        float e=min(abs(d.x-7.12),abs(d.y-7.12));c=mix(c,vec3(.32,.30,.28),bd(e,.12));
        gWet=smoothstep(.5-.25*wt,.7-.15*wt,big);gRef=.05+.22*gWet;
      }
      diffuseColor.rgb=c;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(.9,.5,min(gWet,1.));')
      .replace('#include <output_fragment>', `
        vec3 vd=normalize(cameraPosition-vW);float fr=pow(1.-max(vd.y,0.),3.);
        float w2=step(1.5,gWet);
        vec4 rp=mR*vec4(vW.x,0.,vW.z,1.);vec2 ru=rp.xy/rp.w;
        vec2 wb=vec2(ns(vW.xz*3.+uT*.2)-.5,ns(vW.xz*vec2(2.,5.)+7.)-.5)*mix(.014,.0035,min(gWet,1.));
        if(w2>0.)wb=vec2(ns(vW.xz*vec2(.7,1.6)+uT*.7)-.5,ns(vW.xz*vec2(.5,2.4)-uT*.9)-.5)*.045;
        vec3 rc=vec3(0.);float sp=mix(.03,.007,min(gWet,1.));
        for(int i=0;i<6;i++){float o=(float(i)-2.)*sp;rc+=min(texture2D(tR,clamp(ru+wb*(1.+float(i)*.3)+vec2(0.,o),.002,.998)).rgb,vec3(5.));}
        rc/=6.;float rk=gRef*(.22+.95*fr)*rOn;
        outgoingLight=mix(outgoingLight,rc,clamp(rk,0.,w2>0.?.92:.72));
        outgoingLight+=diffuseColor.rgb*vec3(2.3,1.35,.66)*lampL(vW);
        #include <output_fragment>`);
    else f = f.replace('#include <output_fragment>', `
        float ny=dot(normal,normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz));
        outgoingLight+=diffuseColor.rgb*vec3(1.7,1.0,.5)*lampL(vW)*(.45+.55*max(ny,0.));
        #include <output_fragment>`);
    s.fragmentShader = f;
  };
  m.customProgramCacheKey = () => key;
  return m;
}

// 形をためて1つにまとめる箱
class Geo {
  constructor() { this.p = []; this.n = []; this.u = []; this.c = []; }
  quad(a, b, c, d, n, col, uv = [0, 0, 1, 0, 1, 1, 0, 1]) {
    for (const [v, i] of [[a, 0], [b, 1], [c, 2], [a, 0], [c, 2], [d, 3]]) {
      this.p.push(v[0], v[1], v[2]); this.n.push(n[0], n[1], n[2]); this.c.push(col.r, col.g, col.b); this.u.push(uv[i * 2], uv[i * 2 + 1]);
    }
  }
  // o:原点 ry:向き (x,y,z)中心 (sx,sy,sz)大きさ faces: 使う面 uvf: 側面の UV
  box(o, ry, x, y, z, sx, sy, sz, col, faces = 'xXyYzZ', uvf) {
    const c = Math.cos(ry), s = Math.sin(ry), a = sx / 2, b = sy / 2, d = sz / 2;
    const P = (i, j, k) => { const lx = x + i * a, lz = z + k * d; return [o.x + lx * c + lz * s, o.y + y + j * b, o.z - lx * s + lz * c]; };
    const D = (i, j, k) => [i * c + k * s, j, -i * s + k * c];
    const q = (f, A, B, E, F, n, w, h) => { if (faces.includes(f)) this.quad(A, B, E, F, n, col, uvf ? uvf(w, h, f) : undefined); };
    q('Z', P(-1, -1, 1), P(1, -1, 1), P(1, 1, 1), P(-1, 1, 1), D(0, 0, 1), sx, sy);
    q('z', P(1, -1, -1), P(-1, -1, -1), P(-1, 1, -1), P(1, 1, -1), D(0, 0, -1), sx, sy);
    q('X', P(1, -1, 1), P(1, -1, -1), P(1, 1, -1), P(1, 1, 1), D(1, 0, 0), sz, sy);
    q('x', P(-1, -1, -1), P(-1, -1, 1), P(-1, 1, 1), P(-1, 1, -1), D(-1, 0, 0), sz, sy);
    q('Y', P(-1, 1, 1), P(1, 1, 1), P(1, 1, -1), P(-1, 1, -1), D(0, 1, 0), sx, sz);
    q('y', P(-1, -1, -1), P(1, -1, -1), P(1, -1, 1), P(-1, -1, 1), D(0, -1, 0), sx, sz);
    return this;
  }
  add(g, m, col) {
    g = g.index ? g.toNonIndexed() : g.clone(); if (m) g.applyMatrix4(m);
    const p = g.attributes.position.array, n = g.attributes.normal.array, u = g.attributes.uv && g.attributes.uv.array;
    for (let i = 0; i < p.length; i++) { this.p.push(p[i]); this.n.push(n[i]); }
    for (let i = 0; i < p.length / 3; i++) { this.c.push(col.r, col.g, col.b); this.u.push(u ? u[i * 2] : 0, u ? u[i * 2 + 1] : 0); }
    return this;
  }
  build() {
    const g = new THREE.BufferGeometry(), F = (a, k) => new THREE.BufferAttribute(new Float32Array(a), k);
    g.setAttribute('position', F(this.p, 3)); g.setAttribute('normal', F(this.n, 3)); g.setAttribute('uv', F(this.u, 2)); g.setAttribute('color', F(this.c, 3));
    return g;
  }
  mesh(m, cast = true) { const k = new THREE.Mesh(this.build(), m); k.castShadow = cast; k.receiveShadow = true; return k; }
}
const M4 = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) =>
  new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), V(sx, sy, sz));

function canvasTex(w, h, draw, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; return t;
}

// 仕上げ：映り込み → 本番 → にじみ → 色と黒帯
class Post {
  constructor(r, scene, hi) {
    this.hi = hi; this.dof = 0; this.focus = 6; this.r = r; this.scene = scene; this.bars = 0; this.cam2 = new THREE.PerspectiveCamera(); this.hidden = [];
    this.fs = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.fs.frustumCulled = false;
    this.fc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.fsS = new THREE.Scene(); this.fsS.add(this.fs);
    const vs = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
    const mk = (fs, un, add) => new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, uniforms: un, depthTest: false, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NoBlending, transparent: !!add });
    this.down = mk(`varying vec2 u;uniform sampler2D t;uniform vec2 px;uniform float th;
      void main(){vec3 c=texture2D(t,u).rgb*.5;c+=(texture2D(t,u+px).rgb+texture2D(t,u-px).rgb+texture2D(t,u+vec2(px.x,-px.y)).rgb+texture2D(t,u+vec2(-px.x,px.y)).rgb)*.125;
      c=min(c,vec3(12.));if(th>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(th,th*2.2,l);}gl_FragColor=vec4(c,1.);}`, { t: { value: null }, px: { value: new THREE.Vector2() }, th: { value: 0 } });
    this.up = mk(`varying vec2 u;uniform sampler2D t;uniform vec2 px;uniform float k;
      void main(){vec3 c=vec3(0.);for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){float w=(x==0?2.:1.)*(y==0?2.:1.);c+=texture2D(t,u+vec2(x,y)*px).rgb*w;}gl_FragColor=vec4(c/16.*k,1.);}`, { t: { value: null }, px: { value: new THREE.Vector2() }, k: { value: 1 } }, true);
    this.fin = mk(`varying vec2 u;uniform sampler2D t,b,ao,dp;uniform float bars,tm,asp,spd,hi,dof,foc;uniform vec2 nf;${NOISE}
      float lz(vec2 p){float z=texture2D(dp,p).r;return nf.x*nf.y/(nf.y-z*(nf.y-nf.x));}
      vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
      void main(){vec2 q=u-.5;float r2=dot(q,q);vec2 o=q*r2*(.006+spd*.02);
        vec3 c=vec3(texture2D(t,u-o).r,texture2D(t,u).g,texture2D(t,u+o).b);
        if(hi>.5){
          if(dof>.01){float z0=lz(u),cc=clamp(abs(z0-foc)-foc*.32,0.,14.)/14.*step(foc,z0)*dof;if(cc>.01){vec3 s=c;float w=1.,ja=hs(gl_FragCoord.xy*.37)*6.283;for(int i=0;i<28;i++){float a=float(i)*2.4+ja,rr=sqrt((float(i)+.5)/28.)*cc*.016;vec2 p=u+vec2(cos(a),sin(a)*asp)*rr;float k=step(foc*1.1,lz(p));vec3 q3=min(texture2D(t,p).rgb,vec3(6.));k*=1.+dot(q3,vec3(.5));s+=q3*k;w+=k;}c=s/w;}}
          float A=0.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)A+=texture2D(ao,u+vec2(x,y)*vec2(1.,asp)*.0011).r;A/=9.;float lum=dot(c,vec3(.33));c*=mix(A,1.,smoothstep(.7,2.,lum));}
        if(spd>.01){vec3 s=vec3(0.);for(int i=1;i<6;i++)s+=texture2D(t,.5+q*(1.-float(i)*spd*.012)).rgb;c=mix(c,s/5.,smoothstep(.04,.3,r2)*.8);}
        c+=texture2D(b,u).rgb*.55;
        c*=1.02;c=max(c-.006,0.);c=aces(c);
        float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.12);
        c=mix(c,c*vec3(1.05,.98,.94)+vec3(.0,.0,.0),l);c+=vec3(.010,.004,.022)*(1.-l);
        c*=1.-.75*smoothstep(.12,.62,r2);
        c=pow(max(c,0.),vec3(1./2.2));
        c+=(hs(u*vec2(913.,611.)+fract(tm)*7.)-.5)*.022;
        float e=abs(u.y-.5);c*=step(e,.5-bars);
        gl_FragColor=vec4(c,1.);}`, { t: { value: null }, b: { value: null }, bars: { value: 0 }, tm: G.time, asp: { value: 1 }, spd: { value: 0 }, ao: { value: null }, dp: { value: null }, hi: { value: hi ? 1 : 0 }, dof: { value: 0 }, foc: { value: 6 }, nf: { value: new THREE.Vector2(.15, 900) } });
    // すき間や足もとの陰（深さの画像から計算）
    this.aom = mk(`varying vec2 u;uniform sampler2D dp;uniform vec2 nf,tn,px;${NOISE}
      float lz(vec2 p){float z=texture2D(dp,p).r;return nf.x*nf.y/(nf.y-z*(nf.y-nf.x));}
      vec3 ps(vec2 p){float z=lz(p);return vec3((p*2.-1.)*tn*z,-z);}
      void main(){vec3 p=ps(u);if(-p.z>90.){gl_FragColor=vec4(1.);return;}
        vec3 a=ps(u+vec2(px.x,0.))-p,b=p-ps(u-vec2(px.x,0.)),c=ps(u+vec2(0.,px.y))-p,d=p-ps(u-vec2(0.,px.y));vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));
        float r=.75,o=0.,j=hs(gl_FragCoord.xy*.713)*6.283;for(int i=0;i<14;i++){float f=(float(i)+.5)/14.,an=j+f*17.;vec2 q=u+vec2(cos(an),sin(an))/tn*r*f/(-p.z)*.5;vec3 v=ps(q)-p;float l=length(v)+1e-4;o+=max(0.,dot(v/l,n)-.12)*smoothstep(r*1.6,r*.2,l);}
        gl_FragColor=vec4(vec3(clamp(1.-o/14.*2.6,0.,1.)),1.);}`, { dp: { value: null }, nf: { value: new THREE.Vector2(.15, 900) }, tn: { value: new THREE.Vector2() }, px: { value: new THREE.Vector2() } });
    const o = { type: THREE.HalfFloatType };
    this.rt = new THREE.WebGLRenderTarget(4, 4, { ...o, samples: 4 }); if (hi) { this.rt.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType); this.aor = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false }); }
    this.ref = new THREE.WebGLRenderTarget(4, 4, o); G.refl.value = this.ref.texture;
    this.m = Array.from({ length: 6 }, () => new THREE.WebGLRenderTarget(4, 4, { ...o, depthBuffer: false }));
  }
  size(w, h) {
    this.w = w; this.h = h; if (this.aor) this.aor.setSize(w >> 1, h >> 1); this.rt.setSize(w, h); this.ref.setSize(Math.max(2, w >> 1), Math.max(2, h >> 1));
    this.m.forEach((t, i) => t.setSize(Math.max(2, w >> (i + 1)), Math.max(2, h >> (i + 1))));
  }
  pass(m, to, clear = true) { this.fs.material = m; this.r.setRenderTarget(to); this.r.autoClear = clear; this.r.render(this.fsS, this.fc); this.r.autoClear = true; }
  render(cam, spd) {
    const r = this.r; r.shadowMap.needsUpdate = true;
    if (G.reflOn.value > 0) {
      // 路面（y=0）で折り返したカメラ
      const c = this.cam2, p = cam.position, d = cam.getWorldDirection(V()), u = V(0, 1, 0).applyQuaternion(cam.quaternion);
      c.position.set(p.x, -p.y, p.z); c.up.set(u.x, -u.y, u.z); c.lookAt(p.x + d.x, -(p.y + d.y), p.z + d.z);
      // 上下反転した像になるので、投影行列だけ左右を保ったまま使う
      c.projectionMatrix.copy(cam.projectionMatrix); c.projectionMatrixInverse.copy(cam.projectionMatrixInverse); c.updateMatrixWorld(); c.matrixWorldInverse.copy(c.matrixWorld).invert();
      G.reflM.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
      const vis = this.hidden.map(o => o.visible); this.hidden.forEach(o => o.visible = false);
      const tex = G.refl.value; r.setRenderTarget(this.ref); r.clear(); r.render(this.scene, c);
      this.hidden.forEach((o, i) => o.visible = vis[i]); G.refl.value = tex;
    }
    r.setRenderTarget(this.rt); r.clear(); r.render(this.scene, cam);
    let src = this.rt, sw = this.w, sh = this.h;
    this.m.forEach((t, i) => { const q = this.down.uniforms; q.t.value = src.texture; q.px.value.set(1 / sw, 1 / sh); q.th.value = i ? 0 : 1.05; this.pass(this.down, t); src = t; sw = t.width; sh = t.height; });
    for (let i = this.m.length - 1; i > 0; i--) { const q = this.up.uniforms; q.t.value = this.m[i].texture; q.px.value.set(1 / this.m[i].width, 1 / this.m[i].height); q.k.value = .95; this.pass(this.up, this.m[i - 1], false); }
    if (this.hi) { const q = this.aom.uniforms, tn = Math.tan(cam.fov * Math.PI / 360); q.dp.value = this.rt.depthTexture; q.tn.value.set(tn * cam.aspect, tn); q.px.value.set(1 / this.w, 1 / this.h); this.pass(this.aom, this.aor); const f = this.fin.uniforms; f.ao.value = this.aor.texture; f.dp.value = this.rt.depthTexture; f.dof.value = this.dof; f.foc.value = this.focus; }
    this.fin.uniforms.asp.value = this.w / this.h; const q = this.fin.uniforms; q.t.value = this.rt.texture; q.b.value = this.m[0].texture; q.bars.value = this.bars; q.spd.value = spd; this.pass(this.fin, null);
  }
}

// 煙・きらめき
class Parts {
  constructor(n, add) {
    this.n = n; this.i = 0; this.d = Array.from({ length: n }, () => ({ l: 0 }));
    const g = this.g = new THREE.BufferGeometry(); this.p = new Float32Array(n * 3); this.c = new Float32Array(n * 4); this.s = new Float32Array(n);
    g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); g.setAttribute('col', new THREE.BufferAttribute(this.c, 4)); g.setAttribute('sz', new THREE.BufferAttribute(this.s, 1));
    this.o = new THREE.Points(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, uniforms: { H: { value: 800 } },
      vertexShader: 'attribute vec4 col;attribute float sz;varying vec4 c;uniform float H;void main(){c=col;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=min(sz*H/-p.z,260.);}',
      fragmentShader: add ? 'varying vec4 c;void main(){vec2 q=abs(gl_PointCoord-.5)*2.;float a=max(0.,1.-length(q));a=a*a+max(0.,1.-q.x*9.)*(1.-q.y)+max(0.,1.-q.y*9.)*(1.-q.x);gl_FragColor=vec4(c.rgb*c.a*a,1.);}'
        : 'varying vec4 c;void main(){float a=smoothstep(1.,.0,length(gl_PointCoord-.5)*2.);gl_FragColor=vec4(c.rgb,c.a*a);}' }));
    this.o.frustumCulled = false;
  }
  emit(p, v, col, a, s0, s1, life, gy = 0) { const d = this.d[this.i = (this.i + 1) % this.n]; Object.assign(d, { x: p.x, y: p.y, z: p.z, vx: v.x, vy: v.y, vz: v.z, col, a, s0, s1, l: life, L: life, gy }); }
  step(dt) {
    this.d.forEach((d, i) => {
      if (d.l > 0) { d.l -= dt; d.vy += d.gy * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt; }
      const k = d.l > 0 ? d.l / d.L : 0; this.p.set([d.x || 0, d.y || 0, d.z || 0], i * 3); this.s[i] = k ? lerp(d.s1, d.s0, k) : 0;
      this.c.set(k ? [d.col.r, d.col.g, d.col.b, d.a * k] : [0, 0, 0, 0], i * 4);
    });
    for (const k in this.g.attributes) this.g.attributes[k].needsUpdate = true;
  }
}

// 雨：カメラのまわりだけに降らせる
function makeRain(n) {
  const p = new Float32Array(n * 6), e = new Float32Array(n * 2); for (let i = 0; i < n; i++) { const a = [Math.random() * 30, Math.random() * 16, Math.random() * 30]; p.set([...a, ...a], i * 6); e[i * 2 + 1] = 1; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('e', new THREE.BufferAttribute(e, 1));
  const o = new THREE.LineSegments(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: G.time, cam: { value: V() } }, vertexShader: `attribute float e;uniform float t;uniform vec3 cam;varying float a;void main(){vec3 b=vec3(30.,16.,30.),q=position;q.y-=t*(17.+fract(position.x*7.)*5.);q.x+=t*1.5;q=mod(q-cam,b)-b*.5+cam;q+=vec3(-.05,.62,0.)*e;a=1.-e*.8;gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}`, fragmentShader: `varying float a;void main(){gl_FragColor=vec4(vec3(.34,.36,.46)*a,1.);}` }));
  o.frustumCulled = false; o.visible = false; return o;
}
