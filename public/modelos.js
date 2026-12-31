// Frente Istmo - modelos y efectos (Three.js). Todo se genera por código.
(function () {
'use strict';
const T3 = THREE, V = (x, y, z) => new T3.Vector3(x, y, z);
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
  geo() { const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T3.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new T3.Float32BufferAttribute(this.c, 3)); return g; }
}
const flip = g => { const a = g.attributes.position.array; for (let i = 0; i < a.length; i += 9) for (let k = 0; k < 3; k++) { const t = a[i + k]; a[i + k] = a[i + 6 + k]; a[i + 6 + k] = t; } return g; };
const mat = o => new T3.MeshLambertMaterial(Object.assign({ vertexColors: true }, o));

// ---------- Unidades: cada capa es una malla instanciada ----------
const DK = '#24272a', MT = '#565c60', LT = '#8b9294', GL = '#152a33';
const W = Math.PI / 2;
function models(OL, TS, TM) { // pintura base, oscura y clara del bando
  const R = {}, K = () => new Kit();
  { // soldado
    const b = K().box(OL, .62, .72, .4, 0, 1.22, 0).box(DK, .46, .5, .26, 0, 1.28, -.3).ball('#b98a68', .2, 0, 1.78, .03).box(DK, .1, .13, 1.05, .2, 1.28, .5).box(DK, .08, .2, .16, .2, 1.13, .34).box(OL, .17, .17, .55, -.3, 1.32, .28, .1, .5).box(OL, .17, .17, .5, .36, 1.3, .22, .1, -.2);
    const t = K().add(new T3.SphereGeometry(.27, 8, 5, 0, 6.3, 0, 1.7), TM, 0, 1.82, 0).box(TM, .5, .34, .06, 0, 1.36, .21).box(TS, .2, .2, .22, -.36, 1.5, 0).box(TS, .2, .2, .22, .36, 1.5, 0);
    const leg = K().box('#474d3d', .24, .52, .27, 0, -.24, 0).box(DK, .25, .42, .32, 0, -.66, .03);
    R.soldado = { s: 1.05, f: [[-1.5, 1], [0, 1.5], [1.5, 1], [-1.4, -.9], [.1, -.5], [1.5, -1]], L: [[b], [t, 1], [leg, 0, 'legA', [-.16, .88, 0]], [leg, 0, 'legB', [.16, .88, 0]]], muz: [.2, 1.3, 1] };
  }
  { // tanque: cuatro orugas independientes y torre baja
    const b = K().hull(OL, [[-1.75, .8, .5, .7, 1.12], [-.2, .95, .45, .86, 1.16], [1.2, .92, .5, .66, 1.02], [1.95, .7, .72, .5, .84]]);
    for (const x of [-1.08, 1.08]) for (const z of [-1.05, 1.05]) { b.hull(DK, [[-.88, .27, .22, .27, .78], [-.5, .27, 0, .27, .92], [.5, .27, 0, .27, .92], [.88, .27, .22, .27, .78]], x, 0, z); b.cyl(MT, .24, .24, .6, x, .42, z - .36, 0, 0, W).cyl(MT, .24, .24, .6, x, .42, z + .36, 0, 0, W); }
    b.box(DK, .9, .1, .5, 0, 1.17, -1.35);
    const t = K().box(TM, .34, .1, 1.5, -1.08, .99, 1.02).box(TM, .34, .1, 1.5, 1.08, .99, 1.02).box(TS, .34, .1, 1.5, -1.08, .99, -1.05).box(TS, .34, .1, 1.5, 1.08, .99, -1.05);
    const g = K().cyl(DK, .15, .15, 1.9, 0, .28, 1.75, W).cyl(DK, .22, .22, .4, 0, .28, 2.62, W).box(DK, .5, .34, .4, 0, .27, .78).cyl(MT, .2, .24, .2, -.34, .66, -.2).box(GL, .22, .16, .16, .36, .66, .3).cyl(MT, .015, .025, 1.3, .5, 1.2, -.65);
    const tt = K().hull(TM, [[-1, .55, 0, .42, .5], [-.3, .8, 0, .62, .58], [.55, .74, 0, .5, .54], [.95, .42, .1, .3, .42]]);
    R.tanque = { s: 1.12, f: [[0, 2.1], [-2.35, -1.5], [2.35, -1.5]], L: [[b], [t, 1], [g, 0, 'tur', [0, 1.14, -.15]], [tt, 1, 'tur', [0, 1.14, -.15]]], muz: [0, 1.45, 3] };
  }
  { // antiaéreo: camión de 6 ruedas con caja de misiles y radar giratorio
    const b = K().hull(OL, [[-1.9, .72, .55, .72, 1], [.6, .74, .5, .74, 1.02], [.75, .74, .5, .7, 1.62], [1.4, .74, .5, .58, 1.6], [1.95, .7, .56, .6, 1.05]]).hull(GL, [[1.32, .6, 1.14, .54, 1.52], [1.74, .56, 1.1, .5, 1.3]], 0, .02, .06);
    for (const x of [-.78, .78]) for (const z of [-1.4, -.45, 1.3]) b.cyl(DK, .42, .42, .32, x, .42, z, 0, 0, W, 12).cyl(LT, .17, .17, .35, x, .42, z, 0, 0, W, 6);
    const t = K().box(TM, 1.5, .1, .5, 0, 1.64, 1.05).box(TM, .06, .32, 1.7, -.76, .84, -.9).box(TM, .06, .32, 1.7, .76, .84, -.9);
    const g = K().cyl(MT, .4, .5, .35, 0, .16, 0).box(DK, .2, .5, .5, 0, .5, 0); for (const x of [-.46, .46]) for (const y of [.62, .98]) g.cyl(DK, .15, .15, 1.62, x, y, .1, W - .32, 0, 0, 8).cone('#f0ead8', .11, .3, x, y + .28, .94, W - .32);
    const tt = K().box(TM, .5, .84, 1.1, -.47, .8, 0, -.32).box(TM, .5, .84, 1.1, .47, .8, 0, -.32);
    const rd = K().cyl(MT, .04, .04, .5, 0, .2, 0).box(LT, .9, .34, .08, 0, .5, 0, -.2);
    R.antiaereo = { s: 1.12, f: [[0, 2.1], [-2.2, -1.5], [2.2, -1.5]], L: [[b], [t, 1], [g, 0, 'tur', [0, 1.02, -.85]], [tt, 1, 'tur', [0, 1.02, -.85]], [rd, 0, 'spin', [0, 1.68, .95]]], muz: [.4, 2.4, .4] };
  }
  { // artillería
    const b = K().hull(OL, [[-1.8, .75, .5, .75, 1.05], [.9, .78, .45, .78, 1.1], [1.7, .7, .6, .6, .85]]);
    for (const x of [-.95, .95]) { b.hull(DK, [[-1.85, .25, .3, .25, .75], [-1.4, .25, 0, .25, .88], [1.3, .25, 0, .25, .88], [1.75, .25, .3, .25, .75]], x, 0, 0); for (let i = -1; i < 3; i++) b.cyl(MT, .22, .22, .54, x, .36, i * .75 - .4, 0, 0, W); }
    b.box(MT, .3, .12, 1.2, -.55, .5, -2.2, .5).box(MT, .3, .12, 1.2, .55, .5, -2.2, .5).box(MT, 1.7, .5, .1, 0, .22, -2.7, .3);
    const t = K().box(TM, .3, .1, 2.6, -.95, .95, 0).box(TM, .3, .1, 2.6, .95, .95, 0);
    const g = K().cyl(DK, .13, .18, 3.3, 0, 1.15, 1.5, W - .72).cyl(DK, .24, .24, .5, 0, 2.2, 2.72, W - .72).cyl(LT, .1, .1, 1.5, 0, .62, 1, W - .72).cyl(MT, .5, .6, .3, 0, .1, 0);
    const tt = K().hull(TM, [[-.95, .62, 0, .5, .75], [.1, .72, 0, .6, .95], [.65, .55, .1, .35, .7]]);
    R.artilleria = { s: 1.12, f: [[-1.9, 0], [1.9, 0]], L: [[b], [t, 1], [g, 0, 'tur', [0, 1.08, -.4]], [tt, 1, 'tur', [0, 1.08, -.4]]], muz: [0, 3.6, 2.6] };
  }
  { // helicóptero
    const b = K().hull(OL, [[-.9, .42, -.2, .3, .6], [.2, .56, -.45, .42, .72], [1.1, .5, -.42, .34, .52], [1.75, .22, -.25, .14, .05]]).hull(GL, [[.55, .36, .42, .24, .8], [1.25, .34, .12, .22, .55], [1.66, .16, -.05, .1, .14]], 0, .03, .04).hull(OL, [[-3, .07, .22, .06, .45], [-.8, .26, -.06, .2, .55]]);
    b.box(DK, .06, .06, 1.9, -.55, -.95, .3).box(DK, .06, .06, 1.9, .55, -.95, .3); for (const x of [-.5, .5]) for (const z of [-.2, .8]) b.box(DK, .05, .5, .05, x, -.7, z);
    b.cyl(DK, .1, .1, .4, 0, .85, 0); for (const x of [-1.05, 1.05]) b.cyl(DK, .19, .19, .9, x, -.18, .25, W); b.cyl(DK, .07, .07, .8, 0, -.52, 1.3, W);
    const t = K().box(TM, 2.5, .08, .5, 0, .06, .1).hull(TM, [[-3.2, .05, .3, .04, 1.05], [-2.6, .06, .3, .05, .5]]).box(TS, .9, .06, .3, 0, .36, -2.5).box(TM, .5, .22, .9, 0, .68, -.35);
    const r = K().box(DK, 5, .04, .2, 0, 0, 0).box(DK, .2, .04, 5, 0, 0, 0), q = K().box(DK, .04, 1.1, .1, 0, 0, 0).box(DK, .04, .1, 1.1, 0, 0, 0);
    R.helicoptero = { s: 1.05, y: 7.5, f: [[0, 2.6], [-3, -1.8], [3, -1.8]], L: [[b], [t, 1], [r, 0, 'rotor', [0, 1.05, 0]], [q, 0, 'cola', [.12, .6, -2.95]]], muz: [1, -.2, .8] };
  }
  { // avión
    const b = K().hull(LT, [[-1.9, .4, -.16, .36, .24], [-.4, .5, -.22, .34, .36], [1, .34, -.2, .2, .28], [2.5, .04, -.06, .03, .04]]).hull(GL, [[.35, .18, .26, .1, .46], [1, .18, .2, .1, .46], [1.6, .08, .1, .05, .22]]).cyl(DK, .2, .24, .4, -.24, .02, -2, W).cyl(DK, .2, .24, .4, .24, .02, -2, W).cyl('#ffb060', .13, .1, .1, -.24, .02, -2.2, W).cyl('#ffb060', .13, .1, .1, .24, .02, -2.2, W);
    const t = K(), wing = s => { const g = new T3.BufferGeometry(), a = [[.35, 0, .7], [2.55, .02, -.25], [2.55, .02, -.85], [.35, 0, -1.35]], y = .07, q = []; const top = a.map(p => [p[0], p[1] + y, p[2]]), bt = a; const f = (A, B, C, D) => q.push(...A, ...B, ...C, ...A, ...C, ...D); f(top[0], top[1], top[2], top[3]); f(bt[3], bt[2], bt[1], bt[0]); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; f(bt[i], bt[j], top[j], top[i]); } g.setAttribute('position', new T3.Float32BufferAttribute(q, 3)); return [g, s]; };
    for (const s of [1, -1]) { const [g] = wing(s); t.add(g, TM, 0, .02, 0, 0, 0, 0, s, 1, 1); t.add(wing(s)[0], TS, s * .1, .04, 1.55, 0, 0, 0, s * .36, 1, .36); t.hull(TM, [[-2, .04, 0, .03, .85], [-1.1, .05, 0, .03, .3]], s * .4, .2, 0, 0, 0, -s * .3); b.cyl('#efe9da', .06, .06, 1, s * 1.5, -.1, -.2, W); }
    R.avion = { s: 1.15, y: 12, f: [[-1.6, 1.4], [2, -1.4]], L: [[b], [t, 1]], muz: [0, 0, 2.4] };
  }
  { // lancha
    const b = K().hull('#79858a', [[-1.9, .62, -.3, .78, .5], [.5, .6, -.35, .84, .56], [1.5, .3, -.2, .55, .68], [2.3, .02, .2, .08, .8]]).hull(GL, [[-.55, .5, .95, .44, 1.32], [.32, .5, .95, .4, 1.28]], 0, .02, .02).box(DK, .5, .4, .4, -.32, .42, -2).box(DK, .5, .4, .4, .32, .42, -2).cyl(MT, .03, .03, 1.1, 0, 2.1, -.45).box(LT, .7, .08, .1, 0, 2.3, -.45);
    const t = K().hull(TM, [[-.8, .56, .5, .5, 1.5], [.1, .56, .5, .48, 1.5], [.7, .5, .55, .4, .85]]).box(TM, 1.4, .07, .9, 0, .54, -1.3);
    const g = K().cyl(MT, .24, .3, .24, 0, .1, 0).box(DK, .3, .26, .5, 0, .32, .05).cyl(DK, .05, .05, 1, -.09, .36, .7, W).cyl(DK, .05, .05, 1, .09, .36, .7, W);
    R.lancha = { s: 1.15, y: -.45, f: [[0, 2.3], [-2.2, -1.6], [2.2, -1.6]], L: [[b], [t, 1], [g, 0, 'tur', [0, .6, 1.15]]], muz: [0, 1.1, 2], ship: 1 };
  }
  { // destructor
    const b = K().hull('#6e7a80', [[-5.2, 1, -.4, 1.25, 1], [1.5, 1.05, -.5, 1.35, 1.1], [3.8, .55, -.4, .9, 1.35], [5.6, .02, 0, .1, 1.75]]).hull('#8a969b', [[-1.9, .95, 1, .7, 2.1], [1.1, .95, 1, .72, 2.2], [1.7, .85, 1, .6, 1.7]]).hull(GL, [[.15, .74, 2.62, .7, 2.9], [1.05, .72, 2.55, .62, 2.86]], 0, 0, .05).cyl(MT, .07, .16, 2.4, 0, 4, -.4).box(LT, 1.5, .1, .12, 0, 4.4, -.4).box(DK, .5, .7, .7, 0, 2.6, -1.3).cyl('#39444a', .95, .95, .06, 0, 1.06, -3.7, 0, 0, 0, 16);
    for (let i = 0; i < 6; i++) b.box(DK, .3, .06, .3, (i % 2) * .5 - .25, 1.2, 2.05 + (i >> 1) * .42);
    const t = K().hull(TM, [[-.7, .74, 2.1, .62, 3], [.6, .76, 2.15, .6, 3], [1.1, .66, 2.1, .5, 2.5]]).box(TM, .3, .05, 1.2, 0, 1.11, -3.7).box(TM, 1.2, .05, .3, 0, 1.11, -3.7).box(TS, 2.55, .2, .5, 0, .88, -4.9);
    const g = K().cyl(DK, .1, .13, 2.1, 0, .42, 1.5, W).cyl(MT, .6, .7, .2, 0, .08, 0), tt = K().hull(TM, [[-.7, .5, .1, .34, .66], [.2, .56, .1, .4, .72], [.75, .34, .16, .2, .5]]);
    const rd = K().box(LT, 1.3, .3, .08, 0, .2, 0);
    R.destructor = { s: 1.2, y: -.35, f: [[0, 0]], L: [[b], [t, 1], [g, 0, 'tur', [0, 1.2, 3.2]], [tt, 1, 'tur', [0, 1.2, 3.2]], [rd, 0, 'spin', [0, 5.1, -.4]]], muz: [0, 1.8, 4.8], ship: 1 };
  }
  { // convoy
    const b = K().box(DK, 1.3, .22, 4, 0, .62, -.2).hull('#d9d2bf', [[1.05, .7, .6, .7, 1.9], [1.7, .7, .6, .62, 1.9], [2.05, .7, .6, .62, 1.15]]).hull(GL, [[1.62, .6, 1.3, .55, 1.78], [1.96, .6, 1.2, .55, 1.3]], 0, .03, .04).box('#f3efe2', 1.45, 1.5, 2.85, 0, 1.5, -.75);
    for (const x of [-.7, .7]) for (const z of [-1.75, -.9, 1.45]) b.cyl(DK, .4, .4, .3, x, .4, z, 0, 0, W, 12);
    const t = K().box(TM, 1.49, .34, 2.88, 0, 1.2, -.75).box(TM, 1.1, .06, .28, 0, 2.27, -.75).box(TM, .28, .06, 1.1, 0, 2.27, -.75);
    R.convoy = { s: 1.1, f: [[0, 4.4], [0, 0], [0, -4.4]], L: [[b], [t, 1]], muz: [0, 1, 0] };
  }
  { // cuartel
    const b = K().cyl('#8b8478', 5.2, 6, 2.2, 0, 1.1, 0, 0, 0, 0, 6).cyl('#a39b8c', 3.4, 4.2, 1.9, 0, 3.1, 0, 0, .5, 0, 6).cyl(DK, 3.5, 3.5, .35, 0, 3.4, 0, 0, .5, 0, 6).cyl(MT, .12, .3, 6, 1.4, 6.6, -1).box(LT, 2, .12, .12, 1.4, 8.4, -1).box(DK, 1.8, 1.4, .4, 0, .8, 5.1);
    const t = K().cyl(TM, 3, 3.4, .5, 0, 4.2, 0, 0, .5, 0, 6).box(TM, 1.2, .8, .06, .75, 9.1, -1);
    const g = K().box(DK, 1.4, .8, 1.6, 0, .5, 0).cyl(DK, .16, .16, 2.4, -.4, .55, 1.6, W).cyl(DK, .16, .16, 2.4, .4, .55, 1.6, W);
    R.bunker = { s: 1, f: [[0, 0]], L: [[b], [t, 1], [g, 0, 'tur', [0, 4.4, 0]]], muz: [.4, 5, 2.8] };
  }
  return R;
}

const clampf = (v, a, b) => Math.max(a, Math.min(b, v));
function noise(x, z) { const f = (x, z) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); }; const i = Math.floor(x), j = Math.floor(z), a = x - i, b = z - j, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b); return (f(i, j) * (1 - u) + f(i + 1, j) * u) * (1 - v) + (f(i, j + 1) * (1 - u) + f(i + 1, j + 1) * u) * v; }

// ---------- Efectos ----------
class FX {
  constructor(scene) {
    this.scene = scene; this.N = 420; this.T = 160; this.p = []; this.s = []; this.seen = new Map(); this.acc = new Map(); this.dec = [];
    const im = (g, m, n) => { const x = new T3.InstancedMesh(g, m, n); x.frustumCulled = false; x.count = 0; x.setColorAt(0, new T3.Color('#fff')); scene.add(x); return x; };
    this.puff = im(new T3.IcosahedronGeometry(1, 1), new T3.MeshBasicMaterial(), this.N); this.shot = im(new T3.BoxGeometry(1, 1, 1), new T3.MeshBasicMaterial(), this.T); this.puff.castShadow = false;
  }
  add(x, y, z, o) { if (this.p.length >= this.N) this.p.shift(); this.p.push(Object.assign({ x, y, z, vx: 0, vy: 0, vz: 0, a: 0, l: .6, r0: .3, r1: 1, c0: '#fff3c0', c1: '#ff8a30', c2: '#4a4542', g: 0 }, o)); }
  boom(x, y, z, k = 1) {
    const r = Math.random; this.add(x, y + .3, z, { l: .16, r0: 1.5 * k, r1: 2.6 * k, c0: '#fffbe6', c1: '#ffe9a0', c2: '#ffc860' });
    for (let i = 0; i < 9 * Math.min(1.6, k) + 3; i++) { const a = r() * 6.28, q = r() * 3.4 * k; this.add(x, y + .3, z, { vx: Math.cos(a) * q, vz: Math.sin(a) * q, vy: 1.4 + r() * 3 * k, l: .6 + r() * .8, r0: .3 * k, r1: (.6 + r() * .7) * k, g: -1.2 }); }
    for (let i = 0; i < 6; i++) { const a = r() * 6.28, q = 4 + r() * 5; this.add(x, y + .4, z, { vx: Math.cos(a) * q, vz: Math.sin(a) * q, vy: 4 + r() * 5, l: .7, r0: .13 * k, r1: .1 * k, g: 15, c0: '#ffe08a', c1: '#ff7a2a', c2: '#2b2725' }); }
    if (k > .9) this.ring(x, z, k * 3.2, '#fff2cf', .4);
  }
  ring(x, z, r, c, l) { const m = new T3.Mesh(new T3.RingGeometry(.86, 1, 40), new T3.MeshBasicMaterial({ color: c, transparent: true, depthWrite: false, side: T3.DoubleSide })); m.rotation.x = -W; m.position.set(x, .5, z); this.scene.add(m); this.dec.push({ m, a: 0, l, r }); }
  fly(a, b, o) { if (this.s.length < this.T) this.s.push(Object.assign({ a, b, t: 0, d: Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) / o.v, w: .09, len: 1.6, c: '#ffe9a8', arc: 0, hit: .3 }, o)); }
  update(dt) {
    const M = new T3.Matrix4(), Q = new T3.Quaternion(), P = V(0, 0, 0), S = V(1, 1, 1), F = V(0, 0, 1), D = V(0, 0, 0), C = new T3.Color(), C2 = new T3.Color(); let n = 0;
    this.p = this.p.filter(p => (p.a += dt) < p.l);
    for (const p of this.p) { p.vy -= p.g * dt; p.x += p.vx * dt; p.y = Math.max(.1, p.y + p.vy * dt); p.z += p.vz * dt; p.vx *= 1 - 1.6 * dt; p.vz *= 1 - 1.6 * dt; const k = p.a / p.l, r = (p.r0 + (p.r1 - p.r0) * Math.min(1, k * 2.4)) * (k > .55 ? 1 - (k - .55) / .45 : 1); M.compose(P.set(p.x, p.y, p.z), Q.identity(), S.setScalar(Math.max(.001, r))); this.puff.setMatrixAt(n, M); k < .3 ? C.set(p.c0).lerp(C2.set(p.c1), k / .3) : C.set(p.c1).lerp(C2.set(p.c2), (k - .3) / .7); this.puff.setColorAt(n++, C); }
    this.puff.count = n; this.puff.instanceMatrix.needsUpdate = true; this.puff.instanceColor.needsUpdate = true; n = 0;
    this.s = this.s.filter(s => { s.t += dt; const k = Math.min(1, s.t / s.d), at = q => [s.a[0] + (s.b[0] - s.a[0]) * q, s.a[1] + (s.b[1] - s.a[1]) * q + Math.sin(q * Math.PI) * s.arc, s.a[2] + (s.b[2] - s.a[2]) * q], p = at(k), b = at(Math.min(1, k + .02)); if (k < 1) D.set(b[0] - p[0], b[1] - p[1], b[2] - p[2]).normalize(); Q.setFromUnitVectors(F, D); M.compose(P.set(...p), Q, S.set(s.w, s.w, s.len)); this.shot.setMatrixAt(n, M); this.shot.setColorAt(n++, C.set(s.c)); if (s.mis && Math.random() < .7) this.add(p[0], p[1], p[2], { l: .45, r0: .16, r1: .3, c0: '#ffd9a0', c1: '#e6e0d6', c2: '#a8a39b' }); if (k >= 1) { s.hit > .4 ? this.boom(s.b[0], s.b[1] - .5, s.b[2], s.hit) : this.add(s.b[0], s.b[1], s.b[2], { l: .2, r0: s.hit, r1: s.hit * 2 }); return false; } return true; });
    this.shot.count = n; this.shot.instanceMatrix.needsUpdate = true; this.shot.instanceColor.needsUpdate = true;
    this.dec = this.dec.filter(d => { d.a += dt; const k = d.a / d.l; if (k >= 1) { this.scene.remove(d.m); d.m.geometry.dispose(); d.m.material.dispose(); return false; } d.m.scale.setScalar(d.r * (.35 + .65 * Math.sqrt(k))); d.m.material.opacity = 1 - k; return true; });
  }
  dispose() { [this.puff, this.shot].forEach(m => { this.scene.remove(m); m.geometry.dispose(); m.material.dispose(); }); this.dec.forEach(d => this.scene.remove(d.m)); this.dec = []; }
}
window.MOD = { Kit, models, FX, noise, rnd, mat, lin, V, clampf };
})();
