'use strict';
// 描画の土台：空・材質・濡れた路面の映り込み・仕上げ（にじみ／色／映画の黒帯）
const S = 64, N = 5, R = 7, EXT = S * N;           // 道の間隔・道の本数-1・道幅の半分・街の一辺
const C = h => new THREE.Color(h).convertSRGBToLinear();
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
let seed = 20261222;
const rnd = (a = 1, b) => { seed = (seed * 1664525 + 1013904223) >>> 0; const r = seed / 4294967296; return b === undefined ? r * a : a + r * (b - a); };
const pick = a => a[Math.floor(rnd(a.length))];
const SUN = V(-.62, .13, -.77).normalize(), DAYSUN = V(.52, .70, -.49).normalize();

const NOISE = `
float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*ns(p);p=p*2.03+17.1;a*=.5;}return s;}`;

const G = { time: { value: 0 }, refl: { value: null }, reflM: { value: new THREE.Matrix4() }, reflOn: { value: 1 }, night: { value: 0 }, wet: { value: 0 }, day: { value: 0 }, noi: { value: null }, sky: { value: null }, disc: { value: 1 }, sunC: { value: new THREE.Color(0, 0, 0) } };

// 空：紫の夕暮れ
function makeSky() {
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { sun: { value: SUN }, t: G.time, nt: G.night, wt: G.wet, dy: G.day, sc: G.sky, dsc: G.disc, dsun: { value: DAYSUN } },
    vertexShader: `varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}`,
    fragmentShader: `varying vec3 d;uniform vec3 sun,dsun;uniform samplerCube sc;uniform float t,nt,wt,dy,dsc;${NOISE}
    void main(){vec3 v=normalize(d);if(dy>.5){gl_FragColor=vec4(textureCube(sc,v).rgb+vec3(26.,24.,20.)*smoothstep(.9993,.9997,dot(v,dsun))*dsc,1.);gl_FragColor.rgb*=mix(.5,1.,dsc);return;}float h=max(v.y,0.);float s=max(dot(v,sun),0.);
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
    Object.assign(s.uniforms, { uT: G.time, tR: G.refl, mR: G.reflM, rOn: G.reflOn, wt: G.wet, dy: G.day, tN: G.noi, sunC: G.sunC }, opt.uniforms || {});
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW,vL,vN;')
      .replace('#include <fog_vertex>', `#include <fog_vertex>
      vec4 wq=vec4(transformed,1.);
      #ifdef USE_INSTANCING
      wq=instanceMatrix*wq;
      #endif
      vW=(modelMatrix*wq).xyz;vL=position;vN=normal;`);
    let f = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vW,vL,vN;uniform float uT,rOn,wt,dy;uniform vec3 sunC;uniform sampler2D tR,tN;uniform mat4 mR;${NOISE}${LAMP}
      ${opt.dirt ? DIRT : ''}${opt.arch ? 'uniform vec3 arch;' : ''}
      float bd(float d,float w){float a=fwidth(d)*.8+1e-4;return 1.-smoothstep(w-a,w+a,d);}
      float gRef,gWet;`);
    if (opt.kind === 'wall') f = f.replace('#include <color_fragment>', `#include <color_fragment>
      {vec2 q=vec2(vW.x+vW.z,vW.y);float a=texture2D(tN,q*.021).r,b=texture2D(tN,q*vec2(.31,.05)).b;diffuseColor.rgb*=(.80+.36*a)*(1.-.16*smoothstep(.5,.85,b))*mix(.66,1.,smoothstep(0.,2.6,vW.y));}`);
    if (opt.kind === 'leaf') f = f.replace('#include <output_fragment>', `
      {vec3 Lv=normalize((viewMatrix*vec4(${DAYSUN.toArray().map(v => v.toFixed(3)).join()},0.)).xyz);outgoingLight+=diffuseColor.rgb*vec3(1.1,1.25,.45)*sunC*(.14+.5*max(0.,-dot(normal,Lv)));}
      #include <output_fragment>`);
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
      vec4 n1=texture2D(tN,p*.0137),n2=texture2D(tN,p*.093),n3=texture2D(tN,p*.61);
      float big=n1.r,mid=n2.r,fine=n3.g,dry=1.-.93*dy;
      if(p.x>${STG.sea ? '365.+sin(p.y*.21)*1.1' : '345.'}){c=mix(vec3(.012,.02,.035),${STG.sea ? 'mix(vec3(.05,.42,.42),vec3(.01,.17,.26),smoothstep(365.,420.,p.x))' : 'vec3(.02,.10,.13)'},dy);gRef=${STG.sea ? '.55' : '.9'};gWet=2.;}${STG.sea ? 'else if(p.x>332.){c=mix(vec3(.62,.47,.27),vec3(.5,.37,.2),n2.r)*(.8+.3*fine)*mix(.35,1.,dy)*(1.-.3*smoothstep(359.,365.,p.x));gRef=.02;}' : ''}
      else if(!slab){
        c=vec3(.042,.042,.049)*mix(1.,1.55,dy)*(.62+.42*mid+.30*n1.b+.42*(fine-.35));
        c*=1.-.30*smoothstep(.58,.72,texture2D(tN,p*.031+.37).r);
        c*=1.-(.55-.3*dy)*n2.a*step(.45,big)-(.35-.27*dy)*texture2D(tN,p*.041+.2).a;
        float ln=0.,yl=0.;bool zr=d.x<7.,xr=d.y<7.;
        if(zr&&!xr){c*=1.-.20*(bd(abs(abs(d.x-3.1)-.72),.24));yl=bd(abs(d.x-.14),.055)*step(13.,d.y);ln=max(ln,bd(abs(d.x-4.75),.05)*step(13.,d.y)*step(fract(p.y/5.),.5));ln=max(ln,bd(abs(d.x-6.62),.05)*step(12.,d.y));
          ln=max(ln,bd(abs(d.y-9.7),1.35)*bd(abs(fract(g.x/1.25)-.5)*1.25,.32)*step(d.x,6.));
          ln=max(ln,bd(abs(d.y-12.2),.18)*step(0.,g.x*g.y)*step(d.x,6.3));}
        if(xr&&!zr){c*=1.-.20*(bd(abs(abs(d.y-3.1)-.72),.24));yl=bd(abs(d.y-.14),.055)*step(13.,d.x);ln=max(ln,bd(abs(d.y-4.75),.05)*step(13.,d.x)*step(fract(p.x/5.),.5));ln=max(ln,bd(abs(d.y-6.62),.05)*step(12.,d.x));
          ln=max(ln,bd(abs(d.x-9.7),1.35)*bd(abs(fract(g.y/1.25)-.5)*1.25,.32)*step(d.y,6.));
          ln=max(ln,bd(abs(d.x-12.2),.18)*step(g.x*g.y,0.)*step(d.y,6.3));}
        float wr=.45+.55*smoothstep(.30,.62,n2.b+.25*fine);ln*=wr;yl*=wr;
        c=mix(c,vec3(.36,.35,.33)*mix(1.,1.75,dy),ln);c=mix(c,vec3(.55,.30,.03)*mix(.8,1.15,dy),yl);
        float gu=min(abs(d.x-6.9),abs(d.y-6.9));c*=1.-.45*bd(gu,.14);
        gWet=smoothstep(.46-.3*wt,.66-.2*wt,big+.12*mid)*dry;gRef=(.10+.66*gWet)*dry;c*=1.-.45*gWet;
      }else if(p.x>330.6&&p.x<344.){
        float gs=step(332.6,p.x)*step(p.x,339.6);vec3 gr2=mix(vec3(.045,.085,.018),vec3(.13,.17,.045),n2.r*.7+.4*n3.b)*(.55+.8*fine);
        vec3 pv=mix(vec3(.20,.16,.12),vec3(.46,.37,.27),n3.b)*(.8+.35*fine);c=mix(pv,gr2,gs)*mix(.45,1.,dy);
        c*=1.-.35*bd(min(abs(p.x-332.6),abs(p.x-339.6)),.09);gRef=.03*dry;
      }else{
        vec2 q=p/.6;vec2 k=abs(fract(q)-.5);float j=1.-smoothstep(.455,.485,max(k.x,k.y));float hh=hs(floor(q));
        vec3 ta=mix(vec3(.17,.135,.125),vec3(.20,.17,.16),hh);ta=mix(ta,vec3(.17,.07,.05),step(.5,fract(floor(q.x)*.25+floor(q.y)*.25))*step(.5,big));
        c=mix(ta*.42,ta,j)*(.62+.42*mid+.35*fine)*mix(1.,1.45,dy);c*=1.-.35*smoothstep(.6,.8,n2.b);
        float e=min(abs(d.x-7.14),abs(d.y-7.14));c=mix(c,vec3(.32,.30,.28)*mix(1.,1.5,dy)*(.7+.5*fine),bd(e,.14));
        float wl=min(max(d.x,0.),max(d.y,0.));c*=1.-.5*smoothstep(8.7,10.3,wl);
        gWet=smoothstep(.5-.25*wt,.7-.15*wt,big)*dry;gRef=(.05+.22*gWet)*dry;
      }
      diffuseColor.rgb=c;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(.9,.5,min(gWet,1.));')
      .replace('#include <normal_fragment_maps>', `{float s1=vW.y>.05?.55:1.;vec2 e=vec2(.0035,0.),u1=vW.xz*.42;float z=texture2D(tN,u1).g;vec2 gd=vec2(texture2D(tN,u1+e.xy).g-z,texture2D(tN,u1+e.yx).g-z)*.55*s1*step(vW.x,344.);float fd=exp(-length(vViewPosition)*.045);normal=normalize(normal-(viewMatrix*vec4(gd.x,0.,gd.y,0.)).xyz*fd);}`)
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
        if(w2>0.&&dy>.5){vec3 wn=normalize(vec3(wb.x*5.,1.,wb.y*5.));vec3 rf=reflect(-vd,wn);float F=.04+.96*pow(1.-max(dot(vd,wn),0.),5.);outgoingLight=mix(vec3(.018,.11,.14),mix(vec3(.55,.72,.92),vec3(.14,.36,.80),clamp(rf.y*1.6,0.,1.)),clamp(F*1.6,0.,1.))+vec3(5.)*pow(max(dot(rf,vec3(${DAYSUN.toArray().map(v=>v.toFixed(3)).join()})),0.),220.);}
        outgoingLight+=diffuseColor.rgb*vec3(2.3,1.35,.66)*lampL(vW)*(1.-dy);
        #include <output_fragment>`);
    else f = f.replace('#include <output_fragment>', `
        float ny=dot(normal,normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz));
        outgoingLight+=diffuseColor.rgb*vec3(1.7,1.0,.5)*lampL(vW)*(.45+.55*max(ny,0.))*(1.-dy);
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
    this.fin = mk(`varying vec2 u;uniform sampler2D t,b,ao,dp;uniform float bars,tm,asp,spd,hi,dof,foc,dy,mb;uniform vec2 nf,px;uniform mat4 iv,pv;uniform vec4 hb;${NOISE}
      float lz(vec2 p){float z=texture2D(dp,p).r;return nf.x*nf.y/(nf.y-z*(nf.y-nf.x));}
      vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
      void main(){vec2 q=u-.5;float r2=dot(q,q);vec2 o=q*r2*(.006+spd*.02);
        vec3 c=vec3(texture2D(t,u-o).r,texture2D(t,u).g,texture2D(t,u+o).b);
        {vec3 b4=min(texture2D(t,u+vec2(px.x,0.)).rgb,3.)+min(texture2D(t,u-vec2(px.x,0.)).rgb,3.)+min(texture2D(t,u+vec2(0.,px.y)).rgb,3.)+min(texture2D(t,u-vec2(0.,px.y)).rgb,3.);vec3 df=min(c,3.)-b4*.25;c=max(c+clamp(df,-.22,.22)*mix(.25,.5,dy),0.);}
        if(hi>.5){
          if(dof>.01){float z0=lz(u),cc=clamp(abs(z0-foc)-foc*.32,0.,14.)/14.*step(foc,z0)*dof;if(cc>.01){vec3 s=c;float w=1.,ja=hs(gl_FragCoord.xy*.37)*6.283;for(int i=0;i<28;i++){float a=float(i)*2.4+ja,rr=sqrt((float(i)+.5)/28.)*cc*.016;vec2 p=u+vec2(cos(a),sin(a)*asp)*rr;float k=step(foc*1.1,lz(p));vec3 q3=min(texture2D(t,p).rgb,vec3(6.));k*=1.+dot(q3,vec3(.5));s+=q3*k;w+=k;}c=s/w;}}
          float A=0.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)A+=texture2D(ao,u+vec2(x,y)*vec2(1.,asp)*.0011).r;A/=9.;float lum=dot(c,vec3(.33));c*=mix(A,1.,smoothstep(.7,2.,lum));}
        if(mb>.001){float z=texture2D(dp,u).r;vec4 w=iv*vec4(u*2.-1.,z*2.-1.,1.);w/=w.w;vec4 q0=pv*w;vec2 ve=(u-(q0.xy/q0.w*.5+.5))*mb;float vl=length(ve);ve*=min(1.,.055/max(vl,1e-5));vec3 hd=(w.xyz-hb.xyz)*vec3(1.,.8,1.);ve*=smoothstep(hb.w*.8,hb.w,length(hd));
          if(vl>.0012){float ja=hs(gl_FragCoord.xy*.61)-.5;vec3 s=c;float wt=1.;for(int i=-5;i<6;i++){vec2 p=u+ve*(float(i)+ja)/10.;s+=min(texture2D(t,p).rgb,vec3(5.));wt+=1.;}c=s/wt;}}
        else if(spd>.01){vec3 s=vec3(0.);for(int i=1;i<6;i++)s+=texture2D(t,.5+q*(1.-float(i)*spd*.012)).rgb;c=mix(c,s/5.,smoothstep(.04,.3,r2)*.8);}
        c+=texture2D(b,u).rgb*mix(.55,.16,dy);
        c*=mix(1.02,.86,dy);c=mix(c,pow(max(c,0.)/.32,vec3(1.16))*.32,dy);c=max(c-.006,0.);c=aces(c);
        float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,mix(1.12,1.10,dy));
        c=mix(c,c*vec3(1.05,.98,.94)+vec3(.0,.0,.0),l);c+=mix(vec3(.010,.004,.022),vec3(.000,.003,.007),dy)*(1.-l);
        c*=1.-mix(.75,.55,dy)*smoothstep(.12,.62,r2);
        c=pow(max(c,0.),vec3(1./2.2));
        c+=(hs(u*vec2(913.,611.)+fract(tm)*7.)-.5)*.022;
        float e=abs(u.y-.5);c*=step(e,.5-bars);
        gl_FragColor=vec4(c,1.);}`, { t: { value: null }, b: { value: null }, bars: { value: 0 }, tm: G.time, asp: { value: 1 }, spd: { value: 0 }, ao: { value: null }, dp: { value: null }, hi: { value: hi ? 1 : 0 }, dof: { value: 0 }, foc: { value: 6 }, nf: { value: new THREE.Vector2(.15, 900) }, dy: G.day, mb: { value: 0 }, px: { value: new THREE.Vector2() }, iv: { value: new THREE.Matrix4() }, pv: { value: new THREE.Matrix4() }, hb: { value: new THREE.Vector4(0, 0, 0, 3) } });
    this.vp = new THREE.Matrix4(); this.shut = 0;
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
    if (G.reflOn.value > 0 && G.day.value < .5) {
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
    this.m.forEach((t, i) => { const q = this.down.uniforms; q.t.value = src.texture; q.px.value.set(1 / sw, 1 / sh); q.th.value = i ? 0 : lerp(1.05, 2.1, G.day.value); this.pass(this.down, t); src = t; sw = t.width; sh = t.height; });
    for (let i = this.m.length - 1; i > 0; i--) { const q = this.up.uniforms; q.t.value = this.m[i].texture; q.px.value.set(1 / this.m[i].width, 1 / this.m[i].height); q.k.value = .95; this.pass(this.up, this.m[i - 1], false); }
    if (this.hi) { const q = this.aom.uniforms, tn = Math.tan(cam.fov * Math.PI / 360); q.dp.value = this.rt.depthTexture; q.tn.value.set(tn * cam.aspect, tn); q.px.value.set(1 / this.w, 1 / this.h); this.pass(this.aom, this.aor); const f = this.fin.uniforms; f.ao.value = this.aor.texture; f.dp.value = this.rt.depthTexture; f.dof.value = this.dof; f.foc.value = this.focus; }
    const q = this.fin.uniforms; q.asp.value = this.w / this.h; q.px.value.set(1 / this.w, 1 / this.h);
    { const vp = new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); q.mb.value = this.hi ? this.shut : 0; q.pv.value.copy(this.vp); q.iv.value.copy(vp).invert(); this.vp.copy(vp); } q.t.value = this.rt.texture; q.b.value = this.m[0].texture; q.bars.value = this.bars; q.spd.value = spd; this.pass(this.fin, null);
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
