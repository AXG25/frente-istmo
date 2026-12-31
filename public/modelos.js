// Frente Istmo - modelos y efectos (Three.js). Todo se genera por código.
(function () {
'use strict';
const W = Math.PI / 2, T3 = THREE, V = (x, y, z) => new T3.Vector3(x, y, z);
const lin = h => { const c = new T3.Color(h); return [c.r, c.g, c.b]; };
const rnd = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

// ---------- Constructor de mallas ----------
class Kit {
  constructor() { this.p = []; this.n = []; this.c = []; }
  add(g, col, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
    g = g.index ? g.toNonIndexed() : g; g.computeVertexNormals();
    const m = new T3.Matrix4().compose(V(x, y, z), new T3.Quaternion().setFromEuler(new T3.Euler(rx, ry, rz)), V(sx, sy, sz));
    g = g.clone().applyMatrix4(m); if (sx * sy * sz < 0) { const a = g.attributes.position.array; for (let i = 0; i < a.length; i += 9) for (let k = 0; k < 3; k++) { const t = a[i + k]; a[i + k] = a[i + 3 + k]; a[i + 3 + k] = t; } g.computeVertexNormals(); }
    const P = g.attributes.position.array, N = g.attributes.normal.array, c = lin(col);
    for (let i = 0; i < P.length; i++) { this.p.push(P[i]); this.n.push(N[i]); this.c.push(c[i % 3]); }
    return this;
  }
  box(col, w, h, d, x, y, z, rx, ry, rz) { return this.add(new T3.BoxGeometry(w, h, d), col, x, y, z, rx, ry, rz); }
  cyl(col, r1, r2, h, x, y, z, rx, ry, rz, seg = 10) { return this.add(new T3.CylinderGeometry(r1, r2, h, seg), col, x, y, z, rx, ry, rz); }
  ball(col, r, x, y, z, sx, sy, sz, d = 1) { return this.add(new T3.IcosahedronGeometry(r, d), col, x, y, z, 0, 0, 0, sx, sy, sz); }
  cone(col, r, h, x, y, z, rx, ry, rz, seg = 8) { return this.add(new T3.ConeGeometry(r, h, seg), col, x, y, z, rx, ry, rz); }
  // casco por secciones: [z, ancho abajo, y abajo, ancho arriba, y arriba]
  hull(col, S, x, y, z, rx, ry, rz) {
    const q = S.map(([z, w0, y0, w1, y1]) => [[-w0, y0, z], [w0, y0, z], [w1, y1, z], [-w1, y1, z]]), a = [];
    const f = (A, B, C, D) => a.push(...A, ...B, ...C, ...A, ...C, ...D);
    for (let i = 0; i < q.length - 1; i++) for (let k = 0; k < 4; k++) f(q[i][k], q[i][(k + 1) % 4], q[i + 1][(k + 1) % 4], q[i + 1][k]);
    const l = q[q.length - 1]; f(q[0][0], q[0][3], q[0][2], q[0][1]); f(l[0], l[1], l[2], l[3]);
    // orientación hacia afuera
    const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(a, 3)); return this.add(S[0][0] < l[0][2] || S[0][0] < S[S.length - 1][0] ? g : flip(g), col, x, y, z, rx, ry, rz);
  }
  geo() { // oscurece las partes bajas y las caras que miran al suelo: da volumen sin texturas
    let lo = 1e9, hi = -1e9; for (let i = 1; i < this.p.length; i += 3) { lo = Math.min(lo, this.p[i]); hi = Math.max(hi, this.p[i]); } const H = Math.min(3, Math.max(.6, hi - lo));
    if (!this.done) { this.done = 1; for (let i = 0; i < this.p.length; i += 3) { const y = this.plano ? 1 : Math.min(1, (this.p[i + 1] - lo) / H * 1.5), ny = this.n[i + 1], k = (.62 + .38 * y) * (ny < -.3 ? .6 : ny > .6 ? 1.08 : 1); for (let j = 0; j < 3; j++) this.c[i + j] *= k; } }
    const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T3.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new T3.Float32BufferAttribute(this.c, 3)); return g; }
}
const flip = g => { const a = g.attributes.position.array; for (let i = 0; i < a.length; i += 9) for (let k = 0; k < 3; k++) { const t = a[i + k]; a[i + k] = a[i + 6 + k]; a[i + 6 + k] = t; } return g; };
const mat = o => new T3.MeshLambertMaterial(Object.assign({ vertexColors: true }, o));
// ---------- Modelos hechos en Blender (arte/*.py) ----------
// cada vértice trae posición, normal, sombra de contacto y material; aquí se le pone el color del bando o del dueño
const MATE = { // color, aspereza, metal, brillo propio
  BL: ['#f4f1e6', .6, 0], DK: ['#2b3036', .55, .35], RB: ['#23262a', .92, 0], MT: ['#7d868c', .42, .7], LT: ['#c9d0d3', .38, .55], GL: ['#1d3c4c', .12, .5], SK: ['#d99a6c', .7, 0], BO: ['#3b342d', .85, 0], GN: ['#4d6b35', .8, 0], OR: ['#ff8a1f', .5, 0], RJ: ['#e23b30', .55, 0],
  E0: ['#fff3c4', .4, 0, 1], E1: ['#ff4a35', .4, 0, .9], E2: ['#ffb45a', .4, 0, 1.4], CO: ['#b9b5a6', .9, 0], CO2: ['#8d8c84', .9, 0], MA: ['#a77b4b', .85, 0], MA2: ['#7c5a38', .88, 0], AS: ['#4a4f55', .95, 0], AS2: ['#34393f', .95, 0], NI: ['#f2f7fb', .75, 0], CA: ['#c5b183', .95, 0], CAF: ['#6b4a30', .9, 0], AZ: ['#3f6f9c', .6, .1], VE: ['#4f8a4a', .65, .1], AM: ['#ffc83d', .55, 0], PJ: ['#d9b765', .9, 0], E3: ['#ff4a08', .7, 0, .3], CZ: ['#3a3330', .95, 0], CR1: ['#ff6f7d', .7, 0], CR2: ['#ff9f45', .7, 0], CR3: ['#b06be0', .7, 0]
};
let DATOS; const datos = () => {
  if (DATOS) return DATOS; const t = atob(window.ARTE_DATOS), b = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) b[i] = t.charCodeAt(i); window.ARTE_DATOS = null; const n = new DataView(b.buffer).getUint32(4, true), H = JSON.parse(new TextDecoder().decode(b.subarray(8, 8 + n))), o = 8 + n; DATOS = { mats: H.mats, m: H.m };
  for (const L of Object.values(H.m)) for (const l of L) { const q = new Uint16Array(b.buffer, o + l.p, l.v * 3), P = new Float32Array(l.v * 3), N = new Float32Array(l.v * 3), nn = new Int8Array(b.buffer, o + l.no, l.v * 3); for (let i = 0; i < P.length; i++) { P[i] = l.lo[i % 3] + q[i] / 65535 * l.q[i % 3]; N[i] = nn[i] / 127; } Object.assign(l, { P, N, am: new Uint8Array(b.buffer, o + l.am, l.v * 2), I: new Uint16Array(b.buffer, o + l.ix, l.i) });
    // normal suave por posición: con ella se dibuja el contorno sin huecos
    const S = new Float32Array(l.v * 3), M = new Map(), key = i => Math.round(P[i * 3] * 400) + '_' + Math.round(P[i * 3 + 1] * 400) + '_' + Math.round(P[i * 3 + 2] * 400); for (let i = 0; i < l.v; i++) { const k = key(i), a = M.get(k) || [0, 0, 0]; for (let j = 0; j < 3; j++) a[j] += N[i * 3 + j]; M.set(k, a); } for (let i = 0; i < l.v; i++) { const a = M.get(key(i)), d = Math.hypot(...a) || 1; for (let j = 0; j < 3; j++) S[i * 3 + j] = a[j] / d; } l.S = S; }
  return DATOS;
};
// pal: { P0.., TR.. } colores que cambian según bando, dueño o clima
function pieza(l, pal, ocl = 1) {
  const D = datos(), n = l.v, C = new Float32Array(n * 3), K = new Float32Array(n * 4), T = D.mats.map(m => { const q = pal[m] || MATE[m] || ['#ff00ff', .8, 0], a = Array.isArray(q) ? q : [q, .5, .12]; return { c: lin(a[0]), r: a[1], m: a[2] || 0, e: a[3] || 0, p: m[0] === 'P' && +(m[1] < 3) }; });
  for (let i = 0; i < n; i++) { const t = T[l.am[i * 2 + 1]], a = t.e ? 1 : 1 - (1 - l.am[i * 2] / 255) * ocl, f = .3 + .7 * a; for (let j = 0; j < 3; j++) C[i * 3 + j] = t.c[j] * f; K[i * 4] = t.r; K[i * 4 + 1] = t.m * a; K[i * 4 + 2] = t.e; K[i * 4 + 3] = t.p ? 1 : 0; }
  const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.BufferAttribute(l.P, 3)); g.setAttribute('normal', new T3.BufferAttribute(l.N, 3)); g.setAttribute('color', new T3.BufferAttribute(C, 3)); g.setAttribute('kk', new T3.BufferAttribute(K, 4)); g.setAttribute('sn', new T3.BufferAttribute(l.S, 3)); g.setIndex(new T3.BufferAttribute(l.I, 1)); return g;
}
const capas = (n, pal, ocl) => datos().m[n].map(l => ({ g: pieza(l, pal, ocl), rig: l.r, pv: l.pv }));
// un solo material para todo lo modelado: aspereza, metal y luz propia van por vértice; la pintura del bando lleva manchas suaves
const RUIDO = `float ch(vec3 p){return fract(sin(dot(p,vec3(12.98,78.23,37.72)))*43758.5453);}float cn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(ch(i),ch(i+vec3(1,0,0)),f.x),mix(ch(i+vec3(0,1,0)),ch(i+vec3(1,1,0)),f.x),f.y),mix(mix(ch(i+vec3(0,0,1)),ch(i+vec3(1,0,1)),f.x),mix(ch(i+vec3(0,1,1)),ch(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
const acero = (o = {}) => { const m = new T3.MeshStandardMaterial(Object.assign({ vertexColors: true, roughness: 1, metalness: 1, envMapIntensity: .8 }, o)); m.onBeforeCompile = s => { s.vertexShader = 'attribute vec4 kk;varying vec4 vK;varying vec3 oP;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\noP=position;vK=kk;'); s.fragmentShader = 'varying vec4 vK;varying vec3 oP;\n' + RUIDO + '\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
float cm=cn(oP*vec3(1.3,1.7,1.1)+7.)*.7+cn(oP*3.4)*.3;diffuseColor.rgb*=mix(1.,mix(.72,1.03,smoothstep(.47,.5,cm)),vK.a);diffuseColor.rgb*=.95+.1*cn(oP*8.);`).replace('#include <roughnessmap_fragment>', 'float roughnessFactor=roughness*vK.x;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=metalness*vK.y;').replace('#include <opaque_fragment>', `float fr=pow(1.-max(dot(normalize(vViewPosition),normal),0.),3.);outgoingLight+=(vec3(.9,.95,1.)*.16+diffuseColor.rgb*.35)*fr*smoothstep(-.2,.6,normal.y);outgoingLight+=diffuseColor.rgb*vK.z*1.6;
#include <opaque_fragment>`); }; m.customProgramCacheKey = () => 'acero2'; return m; };
// contorno: la misma malla inflada por detrás, con grosor fijo en pantalla
const tinta = (px, col = '#14181c', f = 1) => { const m = new T3.ShaderMaterial({ side: T3.BackSide, uniforms: { w: tinta.w, c: { value: new T3.Color(col) }, f: { value: f }, k: px ? { value: px } : tinta.k }, vertexShader: `attribute vec3 sn;uniform vec2 w;uniform float k,f;void main(){mat4 im=mat4(1.);
#ifdef USE_INSTANCING
im=instanceMatrix;
#endif
mat4 q=projectionMatrix*modelViewMatrix*im;vec4 p=q*vec4(position,1.);vec2 n=normalize((q*vec4(sn,0.)).xy+1e-6);p.xy+=n*w*k*f*p.w;p.z+=.0004*p.w;gl_Position=p;}`, fragmentShader: 'uniform vec3 c;void main(){gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}' }); return m; };
tinta.w = { value: new T3.Vector2(.005, .0025) }; tinta.k = { value: 1.3 };
// curva de tono neutra: guarda los colores vivos y solo suaviza lo más brillante
T3.ShaderChunk.tonemapping_pars_fragment = T3.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }', 'vec3 CustomToneMapping( vec3 color ) { color*=toneMappingExposure;float x=min(color.r,min(color.g,color.b)),o=x<.08?x-6.25*x*x:.04;color-=o;float p=max(color.r,max(color.g,color.b));if(p<.76)return color;float d=.24,n=1.-d*d/(p+d-.76);color*=n/p;float g=1.-1./(.15*(p-n)+1.);return mix(color,vec3(n),g); }');
const FICHA = { soldado: { muz: [.12, 1.3, 1.2] }, tanque: { muz: [0, 1.42, 2.85] }, antiaereo: { muz: [.56, 2.35, .55] }, artilleria: { muz: [0, 4, 2.6] }, helicoptero: { muz: [1.2, -.26, .9] }, avion: { muz: [0, -.02, 3.2] }, transporte: { muz: [0, 1.92, 1.2] }, carguero: { muz: [0, 0, 2.6] }, barcaza: { muz: [0, .9, 2.4], ship: 1 }, lancha: { muz: [0, 1.05, 2.2], ship: 1 }, destructor: { muz: [0, 1.65, 5.7], ship: 1 }, convoy: { muz: [0, 1, 0] }, bunker: { muz: [.4, 5.45, 3.9] } };
function models(p0, p1, p2, p3) { const R = {}, pal = { P0: [p0, .46, .12], P1: [p1, .55, .12], P2: [p2, .42, .1], P3: [p3, .85, 0] }; for (const k in FICHA) R[k] = Object.assign({ L: datos().m[k].map(l => [{ geo: () => pieza(l, pal) }, 0, l.r, l.pv]) }, FICHA[k]); return R; }

const clampf = (v, a, b) => Math.max(a, Math.min(b, v));
function noise(x, z) { const f = (x, z) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); }; const i = Math.floor(x), j = Math.floor(z), a = x - i, b = z - j, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b); return (f(i, j) * (1 - u) + f(i + 1, j) * u) * (1 - v) + (f(i, j + 1) * (1 - u) + f(i + 1, j + 1) * u) * v; }

// ---------- Efectos ----------
// Humo, fuego y chispas: planos que miran a la cámara con una textura suave.
let sprite; function spr() { if (sprite) return sprite; const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), R = rnd(11); for (let k = 0; k < 4; k++) { const ox = k % 2 * 128, oy = (k >> 1) * 128; g.save(); g.beginPath(); g.rect(ox, oy, 128, 128); g.clip(); if (k < 3) { for (let i = 0; i < 26; i++) { const a = R() * 6.28, d = Math.sqrt(R()) * 34, r = 13 + R() * 19, x = ox + 64 + Math.cos(a) * d, y = oy + 64 + Math.sin(a) * d, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(255,255,255,.34)'); q.addColorStop(.6, 'rgba(255,255,255,.15)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(ox, oy, 128, 128); } } else { const q = g.createRadialGradient(ox + 64, oy + 64, 0, ox + 64, oy + 64, 60); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.25, 'rgba(255,255,255,.55)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(ox, oy, 128, 128); } g.restore(); } sprite = new T3.CanvasTexture(c); sprite.flipY = false; return sprite; }
class FX {
  constructor(scene) {
    this.scene = scene; this.N = 460; this.p = []; this.s = []; this.dec = []; this.T = 140;
    const mk = add => { const g = new T3.InstancedBufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const at = (n, k) => { const a = new T3.InstancedBufferAttribute(new Float32Array(this.N * k), k); a.setUsage(T3.DynamicDrawUsage); g.setAttribute(n, a); }; at('ip', 3); at('is', 3); at('ic', 4); g.instanceCount = 0;
      const m = new T3.ShaderMaterial({ transparent: true, depthWrite: false, blending: add ? T3.AdditiveBlending : T3.NormalBlending, uniforms: { m: { value: spr() } }, vertexShader: 'attribute vec3 ip,is;attribute vec4 ic;varying vec2 u;varying vec4 c;varying float y;void main(){float a=is.y;vec2 q=mat2(cos(a),sin(a),-sin(a),cos(a))*position.xy;y=q.y;vec4 v=viewMatrix*vec4(ip,1.);v.xy+=q*is.x;gl_Position=projectionMatrix*v;float k=is.z;u=(position.xy*.5+.5)*.5+vec2(mod(k,2.),floor(k/2.))*.5;c=ic;}', fragmentShader: `uniform sampler2D m;varying vec2 u;varying vec4 c;varying float y;void main(){float a=texture2D(m,u).a*c.a;if(a<.01)discard;gl_FragColor=vec4(c.rgb*${add ? '1.' : '(.82+.26*y)'},a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` });
      const o = new T3.Mesh(g, m); o.frustumCulled = false; o.renderOrder = add ? 7 : 6; scene.add(o); return o; };
    this.hum = mk(false); this.fue = mk(true); this.shot = new T3.InstancedMesh(new T3.BoxGeometry(1, 1, 1), new T3.MeshBasicMaterial({ toneMapped: false }), this.T); this.shot.frustumCulled = false; this.shot.count = 0; this.shot.setColorAt(0, new T3.Color('#fff')); scene.add(this.shot);
  }
  // f: 1 fuego (suma luz), 0 humo · al: opacidad máxima · k: dibujo del plano
  add(x, y, z, o) { if (this.p.length >= this.N * 1.6) this.p.shift(); const h = o && o.c0 ? lin(o.c0) : null, luz = o && o.f != null ? o.f : h && h[0] > .75 && h[2] < .72 ? 1 : 0; this.p.push(Object.assign({ x, y, z, vx: 0, vy: 0, vz: 0, a: 0, l: .6, r0: .3, r1: 1, c0: '#fff3c0', c1: '#ff8a30', c2: '#4a4542', g: 0, f: luz, al: luz ? .95 : .7, k: Math.random() * 3 | 0, ro: Math.random() * 6.28, vr: (Math.random() - .5) * 1.4 }, o)); }
  boom(x, y, z, k = 1) {
    const r = Math.random; this.add(x, y + .5 * k, z, { l: .2, r0: 1.2 * k, r1: 3.4 * k, c0: '#fff6d8', c1: '#ffd98a', c2: '#ff9a3c', f: 1, k: 3, al: 1 });
    for (let i = 0; i < 9 * Math.min(1.7, k) + 4; i++) { const a = r() * 6.28, q = r() * 2.8 * k; this.add(x, y + .4 * k, z, { vx: Math.cos(a) * q, vz: Math.sin(a) * q, vy: 1.2 + r() * 2.6 * k, l: .45 + r() * .5, r0: .45 * k, r1: (1 + r() * .7) * k, c0: '#ffe9a8', c1: '#ff8a2a', c2: '#8a2410', f: 1, al: .85 }); }
    for (let i = 0; i < 8 * Math.min(1.7, k) + 3; i++) { const a = r() * 6.28, q = r() * 1.7 * k; this.add(x, y + .5 * k, z, { vx: Math.cos(a) * q, vz: Math.sin(a) * q, vy: .9 + r() * 1.7, l: 1.5 + r() * 1.5, r0: .5 * k, r1: (1.3 + r()) * k, c0: '#5a4a3c', c1: '#37322e', c2: '#6f6a64', f: 0, al: .62 }); }
    for (let i = 0; i < 12; i++) { const a = r() * 6.28, q = 3 + r() * 6; this.add(x, y + .4, z, { vx: Math.cos(a) * q, vz: Math.sin(a) * q, vy: 3 + r() * 6, l: .6 + r() * .5, r0: .16 * Math.sqrt(k), r1: .07, g: 14, c0: '#fff0b8', c1: '#ffb04a', c2: '#c43a10', f: 1, k: 3, al: 1 }); }
    if (k > .75) this.ring(x, z, k * 3, '#ffe6bd', .5);
  }
  ring(x, z, r, c, l) { const m = new T3.Mesh(new T3.RingGeometry(.88, 1, 48), new T3.MeshBasicMaterial({ color: c, transparent: true, depthWrite: false, side: T3.DoubleSide })); m.rotation.x = -W; m.position.set(x, .5, z); m.renderOrder = 5; this.scene.add(m); this.dec.push({ m, a: 0, l, r }); }
  fly(a, b, o) { if (this.s.length < this.T) this.s.push(Object.assign({ a, b, t: 0, d: Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) / o.v, w: .09, len: 1.6, c: '#ffe9a8', arc: 0, hit: .3 }, o)); }
  update(dt) {
    const M = new T3.Matrix4(), Q = new T3.Quaternion(), P = V(0, 0, 0), S = V(1, 1, 1), F = V(0, 0, 1), D = V(0, 0, 0), C = new T3.Color(), C2 = new T3.Color(), n = [0, 0], G = [this.hum.geometry, this.fue.geometry], A = G.map(g => ['ip', 'is', 'ic'].map(k => g.attributes[k].array));
    this.p = this.p.filter(p => (p.a += dt) < p.l);
    for (const p of this.p) { p.vy -= p.g * dt; p.x += p.vx * dt; p.y = Math.max(.08, p.y + p.vy * dt); p.z += p.vz * dt; const fr = Math.max(0, 1 - 1.7 * dt); p.vx *= fr; p.vz *= fr; if (p.g <= 0) p.vy *= Math.max(0, 1 - .8 * dt); const i = p.f ? 1 : 0, j = n[i]; if (j >= this.N) continue; n[i]++; const k = p.a / p.l, r = p.r0 + (p.r1 - p.r0) * Math.sqrt(k), [a, b, c] = A[i]; a[j * 3] = p.x; a[j * 3 + 1] = p.y; a[j * 3 + 2] = p.z; b[j * 3] = r * 1.25; b[j * 3 + 1] = p.ro + p.vr * p.a; b[j * 3 + 2] = p.k; k < .35 ? C.set(p.c0).lerp(C2.set(p.c1), k / .35) : C.set(p.c1).lerp(C2.set(p.c2), (k - .35) / .65); c[j * 4] = C.r; c[j * 4 + 1] = C.g; c[j * 4 + 2] = C.b; c[j * 4 + 3] = p.al * Math.min(1, k * 9 + (p.f ? .6 : .15)) * (1 - k) ** (p.f ? .8 : 1.1); }
    G.forEach((g, i) => { g.instanceCount = n[i]; for (const k of ['ip', 'is', 'ic']) g.attributes[k].needsUpdate = true; }); let q = 0;
    this.s = this.s.filter(s => { s.t += dt; const k = Math.min(1, s.t / s.d), at = q => [s.a[0] + (s.b[0] - s.a[0]) * q, s.a[1] + (s.b[1] - s.a[1]) * q + Math.sin(q * Math.PI) * s.arc, s.a[2] + (s.b[2] - s.a[2]) * q], p = at(k), b = at(Math.min(1, k + .02)); if (k < 1) D.set(b[0] - p[0], b[1] - p[1], b[2] - p[2]).normalize(); Q.setFromUnitVectors(F, D); M.compose(P.set(...p), Q, S.set(s.w, s.w, s.len)); this.shot.setMatrixAt(q, M); this.shot.setColorAt(q++, C.set(s.c)); if (s.mis) { this.add(p[0], p[1], p[2], { l: .7 + Math.random() * .4, r0: .14, r1: .42, c0: '#e9e3d6', c1: '#c3bcb0', c2: '#9a948a', f: 0, al: .5 }); this.add(p[0], p[1], p[2], { l: .09, r0: .3, r1: .2, c0: '#ffd58a', c1: '#ff9a3c', c2: '#ff6a1c', f: 1, k: 3 }); } if (k >= 1) { s.hit > .4 ? this.boom(s.b[0], s.b[1] - .5, s.b[2], s.hit) : (this.add(s.b[0], s.b[1], s.b[2], { l: .16, r0: s.hit * 1.6, r1: s.hit * 2.4, f: 1, k: 3 }), this.add(s.b[0], s.b[1], s.b[2], { l: .7, r0: .12, r1: .42, vy: .8, c0: '#b9ac90', c1: '#9c917a', c2: '#857b68', f: 0, al: .5 })); return false; } return true; });
    this.shot.count = q; this.shot.instanceMatrix.needsUpdate = true; this.shot.instanceColor.needsUpdate = true;
    this.dec = this.dec.filter(d => { d.a += dt; const k = d.a / d.l; if (k >= 1) { this.scene.remove(d.m); d.m.geometry.dispose(); d.m.material.dispose(); return false; } d.m.scale.setScalar(d.r * (.35 + .65 * Math.sqrt(k))); d.m.material.opacity = .8 * (1 - k); return true; });
  }
  dispose() { [this.hum, this.fue, this.shot].forEach(m => { this.scene.remove(m); m.geometry.dispose(); m.material.dispose(); }); this.shot.dispose(); this.dec.forEach(d => { this.scene.remove(d.m); d.m.geometry.dispose(); d.m.material.dispose(); }); this.dec = []; }
}
window.MOD = { acero, tinta, capas, pieza, datos, MATE, Kit, models, FX, noise, rnd, mat, lin, V, clampf };
})();
