// Frente Istmo - reglas por turnos sobre hexágonos (sin gráficos). Corre en el navegador y en Node.
// Todo es determinista: con las mismas órdenes, los dos celulares llegan al mismo resultado.
(function (root) {
'use strict';
const V = 5, CUPO = 12, COLS = 15, ROWS = 21, MC0 = (COLS - 1) / 2, MR0 = (ROWS - 1) / 2, RAD = 2.6, SQ = Math.sqrt(3);
// mov va en medios puntos: llano 2, carretera 1
const U = {
  soldado:     { n: 'Soldados',    cost: 100, mov: 6,  med: 'pie',    r: [1, 1], cap: 1 },
  transporte:  { n: 'Transporte',  cost: 150, mov: 13, med: 'rueda',  r: [1, 1], lleva: ['soldado'], cupo: 1 },
  tanque:      { n: 'Tanque',      cost: 250, mov: 10, med: 'oruga',  r: [1, 1] },
  antiaereo:   { n: 'Antiaéreo',   cost: 200, mov: 11, med: 'rueda',  r: [1, 2] },
  artilleria:  { n: 'Artillería',  cost: 250, mov: 8,  med: 'oruga',  r: [2, 4], quieta: 1 },
  helicoptero: { n: 'Helicóptero', cost: 300, mov: 12, med: 'aire',   r: [1, 1] },
  carguero:    { n: 'Carguero',    cost: 200, mov: 14, med: 'aire',   r: [0, 0], lleva: ['soldado'], cupo: 1 },
  avion:       { n: 'Avión',       cost: 400, mov: 16, med: 'aire',   r: [1, 1] },
  lancha:      { n: 'Lancha',      cost: 200, mov: 12, med: 'agua',   r: [1, 1] },
  barcaza:     { n: 'Barcaza',     cost: 200, mov: 11, med: 'agua',   r: [0, 0], lleva: ['soldado', 'transporte', 'tanque', 'antiaereo', 'artilleria', 'convoy'], cupo: 2 },
  destructor:  { n: 'Destructor',  cost: 450, mov: 8,  med: 'agua',   r: [1, 3] },
  convoy:      { n: 'Convoy',      cost: 300, mov: 8,  med: 'rueda',  r: [0, 0] },
  bunker:      { n: 'Fortín',      cost: 600, mov: 0,  med: 'fijo',   r: [1, 2] }
};
const KINDS = Object.keys(U), BUY = KINDS.slice(0, 11);
// daño a fuerza completa (de 10)
const DMG = {
  soldado:     { soldado: 5, tanque: 2, antiaereo: 4, artilleria: 6, helicoptero: 2, avion: 0, lancha: 2, destructor: 1, convoy: 4, bunker: 1, transporte: 3, carguero: 3, barcaza: 2 },
  tanque:      { soldado: 6, tanque: 5, antiaereo: 8, artilleria: 8, helicoptero: 0, avion: 0, lancha: 5, destructor: 2, convoy: 6, bunker: 2, transporte: 8, carguero: 0, barcaza: 6 },
  antiaereo:   { soldado: 5, tanque: 1, antiaereo: 4, artilleria: 5, helicoptero: 9, avion: 8, lancha: 2, destructor: 1, convoy: 4, bunker: 1, transporte: 6, carguero: 9, barcaza: 3 },
  artilleria:  { soldado: 7, tanque: 6, antiaereo: 7, artilleria: 7, helicoptero: 0, avion: 0, lancha: 5, destructor: 4, convoy: 5, bunker: 3, transporte: 7, carguero: 0, barcaza: 6 },
  helicoptero: { soldado: 5, tanque: 8, antiaereo: 3, artilleria: 8, helicoptero: 5, avion: 1, lancha: 5, destructor: 4, convoy: 5, bunker: 2, transporte: 7, carguero: 7, barcaza: 6 },
  avion:       { soldado: 5, tanque: 6, antiaereo: 3, artilleria: 7, helicoptero: 8, avion: 5, lancha: 7, destructor: 7, convoy: 5, bunker: 3, transporte: 7, carguero: 9, barcaza: 8 },
  lancha:      { soldado: 6, tanque: 3, antiaereo: 5, artilleria: 6, helicoptero: 5, avion: 2, lancha: 5, destructor: 3, convoy: 5, bunker: 1, transporte: 5, carguero: 5, barcaza: 8 },
  destructor:  { soldado: 6, tanque: 7, antiaereo: 7, artilleria: 7, helicoptero: 4, avion: 3, lancha: 9, destructor: 5, convoy: 6, bunker: 3, transporte: 7, carguero: 5, barcaza: 9 },
  transporte:  { soldado: 4, tanque: 1, antiaereo: 3, artilleria: 5, helicoptero: 1, avion: 0, lancha: 2, destructor: 0, convoy: 4, bunker: 0, transporte: 3, carguero: 2, barcaza: 2 },
  convoy: {}, carguero: {}, barcaza: {},
  bunker:      { soldado: 6, tanque: 5, antiaereo: 5, artilleria: 4, helicoptero: 5, avion: 3, lancha: 4, destructor: 3, convoy: 5, bunker: 0, transporte: 5, carguero: 5, barcaza: 4 }
};
// terreno: costo por tipo de movimiento (0 = no pasa) y defensa en %
const T = {
  '.': { n: 'Llano',     pie: 2, rueda: 2, oruga: 2, agua: 0, def: 0 },
  f:   { n: 'Bosque',    pie: 2, rueda: 5, oruga: 4, agua: 0, def: 30 },
  h:   { n: 'Colina',    pie: 3, rueda: 5, oruga: 4, agua: 0, def: 20 },
  m:   { n: 'Montaña',   pie: 5, rueda: 0, oruga: 0, agua: 0, def: 45 },
  r:   { n: 'Carretera', pie: 2, rueda: 1, oruga: 1, agua: 0, def: 0 },
  b:   { n: 'Puente',    pie: 2, rueda: 1, oruga: 1, agua: 2, def: 0 },
  w:   { n: 'Agua',      pie: 0, rueda: 0, oruga: 0, agua: 2, def: 0 },
  c:   { n: 'Depósito',  pie: 2, rueda: 1, oruga: 1, agua: 0, def: 35 },
  u:   { n: 'Ciudad',    pie: 2, rueda: 2, oruga: 3, agua: 0, def: 35 },
  a:   { n: 'Arrecife',  pie: 0, rueda: 0, oruga: 0, agua: 4, def: 40 },
  v:   { n: 'Volcán',    pie: 0, rueda: 0, oruga: 0, agua: 0, def: 0 },
  l:   { n: 'Lava',      pie: 0, rueda: 0, oruga: 0, agua: 0, def: 0 },
  F:   { n: 'Fábrica',   pie: 2, rueda: 1, oruga: 1, agua: 0, def: 35, hace: ['soldado', 'transporte', 'tanque', 'antiaereo', 'artilleria'] },
  A:   { n: 'Aeródromo', pie: 2, rueda: 1, oruga: 1, agua: 0, def: 25, hace: ['helicoptero', 'carguero', 'avion'] },
  P:   { n: 'Puerto',    pie: 2, rueda: 1, oruga: 1, agua: 2, def: 25, hace: ['lancha', 'barcaza', 'destructor'] },
  H:   { n: 'Cuartel',   pie: 2, rueda: 1, oruga: 1, agua: 0, def: 45, hace: ['soldado'] }
};
const EDIF = 'cFAPH', RENTA = 40, FIJO = 80, BOMBA = { cd: 4, d: 4, n: 'Bombardeo' };
const FAC = {
  istmo: { n: 'Liga del Istmo',   c: '#f08a24', p: ['#d9661f', '#5f4434', '#ffab4a', '#8f8260'], d: 'Soldados pegan 15% más', k: ['soldado'] },
  norte: { n: 'Directorio Norte', c: '#4c8fd6', p: ['#2f6fc4', '#2c405e', '#6fb2f5', '#75828f'], d: 'Tanques pegan 15% más', k: ['tanque'] },
  flota: { n: 'Flota Libre',      c: '#c8443c', p: ['#bf3a34', '#53302f', '#f07f6a', '#857666'], d: 'Barcos y aviones pegan 15% más', k: ['avion', 'lancha', 'destructor'] }
};
// Media parte norte; la otra mitad es giro (rot) o espejo (mir). Filas pares 15, impares 14.
// lug: lugares que se dibujan en una casilla, [columna, fila, modelo, nombre]; se repiten en la otra mitad. mar: lo que flota afuera
const MAPS = {
  olmedo: { n: 'Canal de Olmedo', look: 'campo', sym: 'rot', dock: 1, rows: ['wwwmfmmwwwwaaww', 'wffu.f.wwwwaca', 'wmf.F.f..wwwaaw', 'f.Hr..u.Pwwh.w', '.frr.f.u.ww.h.w', 'mfr.A...wwfucw', 'wcr.uh..wwrrruf', 'wfrrrrrrbbr.f.', 'am.f.r.wwf.r.hm', 'w.hu.rwwwh.r.f', 'wc.rrrbbbrrr.cw'],
    lug: [[1, 2, 'templo', 'Templo'], [14, 8, 'templo', 'Templo'], [13, 4, 'molino', 'Molino']], mar: [['buque', 10.5, 1.2, .5], ['velero', 1, 17, 2]] },
  serena: { n: 'Bahía Serena', look: 'playa', sym: 'mir', dock: 1, rows: ['wwwffm.wwwwwwww', 'wmfu...wwwwaaw', 'wmf.F..r..Pwwww', 'af.Hrrrr.uwwww', 'wf.r.f.ru..wwac', 'wc.rA...f.wwaa', 'a..r.u.h.f.wwww', 'wh.rrrr.u.wwww', 'wf..f..r.f.wwwa', 'wm.c.ur...waww', 'wc.rrrrrrrbbcww'],
    lug: [[7, 6, 'fuerte', 'Fuerte'], [1, 9, 'fuerte', 'Fuerte'], [8, 7, 'noria', 'Ciudad']], mar: [['velero', 13.4, 7.4, .7], ['velero', 12.6, 12.6, 2.4], ['palafito', 12.4, 2.2, 2.2], ['palafito', 13, 18.4, 1.4], ['pecio', 11.7, 5.6, 1]] },
  nevado: { n: 'Paso Nevado', look: 'nieve', sym: 'rot', rows: ['wwmmmfmmfmmwwww', 'wmmf.uu.f.mmww', 'mmm.F.H.A.f.mmw', 'mmf..rrr.uh.mw', 'fh..f.r..m..f.f', '.c.h..r.mm..cf', 'h..rrrrrr.f.h.m', 'ff.ruf..r.u.f.', 'mm.r.hh.r.m..fw', 'wmmr.fc.r.mm.w', 'mc.rr.hmh.rr.cm'],
    lug: [[10, 3, 'molino', 'Molino'], [0, 6, 'molino', 'Molino'], [9, 4, 'radar', 'Radar'], [7, 10, 'radar', 'Radar']], mar: [] },
  bocas: { n: 'Refinería Tres Bocas', look: 'desierto', sym: 'rot', dock: 1, rows: ['wwhmf..u.fmhwww', 'whf..uu..u.fhw', 'fhf.F.H..A..fhw', '.f...rrr..u.hf', 'h..c..r.uf..m..', '.h...r..u..c.h', 'mm.frrrrrrr.f.f', 'w..r..hf..r...', 'wP.r.c...h.r.ff', 'wwwbwabwwwbaww', 'wwwbwwwcwwwbwww'],
    lug: [[8, 4, 'refineria', 'Refinería'], [8, 5, 'refineria', 'Refinería'], [12, 4, 'templo', 'Templo'], [6, 7, 'bomba', 'Pozo'], [9, 8, 'bomba', 'Pozo'], [1, 5, 'bomba', 'Pozo']], mar: [['plataforma', 0, 10, 0], ['buque', -1.8, 7, .1]] },
  perla: { n: 'Islas Perla', look: 'playa', sym: 'rot', dock: 1, nuevo: 1, rows: ['wwwwffmffwwwwww', 'wwaf.F.r.fawww', 'wwwf.rHr.A.wwww', 'awwurr.rr.Pwwa', 'wwwwc.fumfwwwww', 'wwwwaf..fawwww', 'wfcwwwaawwwwffw', 'wffhwwwwwwwcmf', 'wwafwwwf.wwwfaw', 'wwwwww.rrcwwww', 'awwwwfrurfwwwwa'],
    lug: [[6, 0, 'templo', 'Templo'], [12, 7, 'fuerte', 'Fuerte'], [3, 7, 'molino', 'Molino']], mar: [['palafito', 1.5, 3.6, 2.4], ['palafito', 2.4, 3.9, 2.8], ['velero', 4.4, 9, .6], ['velero', 10.4, 5.4, 2], ['pecio', 12.8, 2.4, .6], ['buque', 16.8, 8, .1]] },
  ceniza: { n: 'Isla Ceniza', look: 'ceniza', sym: 'rot', dock: 1, nuevo: 1, rows: ['wwwwmffhffmwwww', 'wwwf..H..F.fww', 'wwf.A.r.rr.cfww', 'wafu.rrrr.u.Pw', 'wwf..r.h..r..ww', 'wm..rfmmh.rfmw', 'wfcr.hmlmh.r.fw', 'wf.r.hllh.rcfw', 'am.rufmlmf.r.mw', 'w..rf.vvfur..w', 'wcrr.hvvvh.rrcw'],
    lug: [[7, 10, 'volcan', 'Volcán'], [13, 8, 'templo', 'Templo'], [10, 0, 'radar', 'Radar']], mar: [['pecio', 1, 4.3, 1], ['velero', 14.6, 6, 1.2]] },
  capital: { n: 'Ciudad Cristal', look: 'noche', sym: 'rot', dock: 1, nuevo: 1, rows: ['wwuuuruuuruuuww', 'wuFuruHuruAuuw', 'wuurrrrrrrrruuw', 'fcurufrfuruucw', 'ffuurff.rfruuuw', 'fuurrrrrrrrruP', 'wuuruucuuruuuww', 'w.fr.ufu.rf.ww', 'wwwbwwwwwbwwwww', 'wwwbwaawwbwwww', 'wwwwbwwcwwbwwww'],
    lug: [[7, 6, 'noria', 'Ciudad'], [7, 4, 'fuerte', 'Plaza']], mar: [['velero', 6.5, 8.2, 1.4], ['buque', 15.6, 5, .15]] }
};
const MC = {};
function board(key) {
  if (MC[key]) return MC[key]; const D = MAPS[key], rows = D.rows.slice();
  for (let r = MR0 + 1; r < ROWS; r++) { const s = D.rows[ROWS - 1 - r]; rows[r] = D.sym === 'rot' ? [...s].reverse().join('') : s; }
  const cells = [], at = new Map(), M = { key, n: D.n, look: D.look, dock: !!D.dock, cells, own0: [] };
  rows.forEach((s, r) => [...s].forEach((t, c) => { const i = cells.length; at.set(c + ',' + r, i); cells.push({ i, c, r, t, x: (c + (r & 1) * .5 - MC0) * SQ * RAD, z: (r - MR0) * 1.5 * RAD, cx: c - (r - (r & 1)) / 2, n: [] }); if (EDIF.includes(t)) M.own0[i] = t === 'c' ? -1 : r > MR0 ? 0 : 1; }));
  for (const o of cells) for (const [a, b] of o.r & 1 ? [[1, 0], [1, 1], [0, 1], [-1, 0], [0, -1], [1, -1]] : [[1, 0], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1]]) { const j = at.get((o.c + a) + ',' + (o.r + b)); if (j != null) o.n.push(j); }
  M.at = (c, r) => at.get(c + ',' + r); M.hq = [0, 1].map(s => cells.find(o => o.t === 'H' && (o.r > MR0 ? 0 : 1) === s).i);
  M.otra = (c, r) => D.sym === 'mir' ? [c, ROWS - 1 - r] : [(r & 1 ? COLS - 2 : COLS - 1) - c, ROWS - 1 - r]; M.lug = new Map(); for (const [c, r, m, n] of D.lug || []) for (const [a, b] of [[c, r], M.otra(c, r)]) M.lug.set(M.at(a, b), { m, n }); M.mar = D.mar || [];
  // islas: cada pedazo de tierra que se recorre a pie lleva su número
  M.isla = []; let k = 0; for (const o of cells) { if (!T[o.t].pie || M.isla[o.i]) continue; const q = [o.i]; M.isla[o.i] = ++k; while (q.length) for (const n of cells[q.pop()].n) if (T[cells[n].t].pie && !M.isla[n]) { M.isla[n] = k; q.push(n); } }
  return MC[key] = M;
}
const hd = (M, a, b) => { const A = M.cells[a], B = M.cells[b], dq = A.cx - B.cx, dr = A.r - B.r; return (Math.abs(dq) + Math.abs(dr) + Math.abs(dq + dr)) / 2; };
const tcost = (k, t) => U[k].med === 'aire' ? 2 : U[k].med === 'fijo' ? 0 : T[t][U[k].med];
const unitAt = (S, p) => S.units.find(u => u.p === p), byId = (S, id) => S.units.find(u => u.id === id);

function create(o) {
  const M = board(o.map), S = { M, map: o.map, n: 0, units: [], own: M.own0.slice(), cap: {}, cash: (o.cash || [300, 300]).slice(), inc: (o.inc || [1, 1]).slice(), cd: [2, 2], fac: o.fac || ['istmo', 'norte'], up: o.up || {}, goal: o.goal || { k: 'hq', T: 25 }, waves: o.waves || [], over: null, nid: 1, lost: [0, 0], kills: [0, 0], only: o.only || null, bomb: o.bomb || [1, 1] };
  (o.own || []).forEach(([p, s]) => S.own[p] = s);
  (o.units || []).forEach(([s, k, c, r]) => add(S, s, k, near(S, k, M.at(c, r))));
  return S;
}
function near(S, k, p, campo) { // casilla libre más cercana donde cabe; con campo, nunca sobre un edificio
  const seen = new Set([p]), q = [p]; while (q.length) { const c = q.shift(); if ((tcost(k, S.M.cells[c].t) || U[k].med === 'fijo') && !unitAt(S, c) && !(campo && EDIF.includes(S.M.cells[c].t))) return c; for (const n of S.M.cells[c].n) if (!seen.has(n)) { seen.add(n); q.push(n); } } return p;
}
function add(S, s, k, p) { const u = { id: S.nid++, s, k, p, hp: 10, mv: 0, fr: 0, xp: 0 }; S.units.push(u); return u; }
const copia = u => u.car ? { ...u, car: u.car.map(copia) } : { ...u };
const tropas = (S, s) => S.units.reduce((a, u) => a + (u.s === s ? 1 : 0), 0); // las que van dentro de un transporte no cuentan para el cupo
const suma = (u, f) => f(u) + (u.car || []).reduce((a, c) => a + suma(c, f), 0); // la unidad con todo lo que lleva, aunque su carga también lleve
const clone = S => ({ ...S, units: S.units.map(copia), own: S.own.slice(), cap: { ...S.cap }, cash: S.cash.slice(), cd: S.cd.slice(), waves: S.waves.slice(), lost: S.lost.slice(), kills: S.kills.slice(), over: S.over && { ...S.over } });
const mover = S => S.n % 2, round = S => (S.n >> 1) + 1;

// alcance de movimiento: Map casilla -> [costo, anterior]
function reach(S, u) {
  const R = new Map([[u.p, [0, -1]]]), q = [[0, u.p]], occ = new Map(S.units.map(o => [o.p, o.s]));
  while (q.length) { q.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const [d, c] = q.shift(); if (d > R.get(c)[0]) continue; for (const n of S.M.cells[c].n) { const k = tcost(u.k, S.M.cells[n].t); if (!k || (occ.has(n) && occ.get(n) !== u.s)) continue; const e = d + k; if (e > U[u.k].mov || (R.has(n) && R.get(n)[0] <= e)) continue; R.set(n, [e, c]); q.push([e, n]); } }
  return R;
}
const nomT = (M, i) => (M.lug.get(i) || T[M.cells[i].t]).n; // nombre de la casilla
const canStop = (S, u, p) => p === u.p || !unitAt(S, p);
function route(R, p) { const a = []; while (p >= 0) { a.push(p); p = R.get(p)[1]; } return a.reverse(); }
function inRange(S, u, t, from) { const [a, b] = U[u.k].r; if (!b || !(DMG[u.k][t.k] > 0)) return false; const d = hd(S.M, from ?? u.p, t.p), m = u.k === 'antiaereo' && U[t.k].med === 'aire' ? 3 : b; return d >= a && d <= m; }
const canFire = (S, u) => !u.fr && U[u.k].r[1] > 0 && !(U[u.k].quieta && u.mv);
// daño exacto; se muestra antes de atacar
function damage(S, a, t, from, hp, back) {
  const base = DMG[a.k][t.k] || 0; if (!base) return 0; const air = U[t.k].med === 'aire';
  const def = air ? 0 : T[S.M.cells[t.p].t].def * (U[t.k].med === 'agua' ? .5 : 1), lv = (a.s === 0 && S.up[a.k]) || 0, fb = FAC[S.fac[a.s]].k.includes(a.k) ? 15 : 0;
  let help = 0; if (!back) for (const n of S.M.cells[t.p].n) { const o = unitAt(S, n); if (o && o.s === a.s && o.id !== a.id && n !== from) help++; }
  const pct = 100 + Math.min(3, help) * 10 + Math.min(3, a.xp) * 8 + lv * 10 + fb; return Math.max(1, Math.round(base * (hp ?? a.hp) * pct * (100 - def) * (back ? 7 : 10) / 1e6));
}
function preview(S, a, t) { const d = Math.min(t.hp, damage(S, a, t, a.p)), left = t.hp - d, c = left > 0 && hd(S.M, a.p, t.p) === 1 && inRange(S, t, a) && !(U[t.k].quieta) ? Math.min(a.hp, damage(S, t, a, t.p, left, true)) : 0; return [d, c]; }
function hit(S, u, d, ev) { u.hp -= d; if (u.hp <= 0) { u.hp = 0; S.units = S.units.filter(o => o !== u); const n = suma(u, () => 1); S.lost[u.s] += n; S.kills[1 - u.s] += n; if (S.cap[u.p] === u.id) delete S.cap[u.p]; ev.push(['muere', u.id, u.p, u.k, u.s, n - 1]); } }

// Órdenes. Devuelve los sucesos para animar, o null si no es válida.
// ataque: ['a',unidad,objetivo] ['p',casilla]   movimiento: ['m',unidad,casilla] ['b',tipo,casilla] ['s',unidad,transporte] ['d',transporte,puesto,casilla]
function apply(S, s, c) {
  if (S.over || !Array.isArray(c)) return null; const mvp = mover(S) === s, ev = [];
  if (c[0] === 'a' && !mvp) { const a = byId(S, c[1]), t = byId(S, c[2]); if (!a || !t || a.s !== s || t.s === s || !canFire(S, a) || !inRange(S, a, t)) return null; const [d, b] = preview(S, a, t); a.fr = 1; ev.push(['ataca', a.id, t.id, d, b, a.p, t.p]); hit(S, t, d, ev); if (!t.hp) a.xp++; if (b) { hit(S, a, b, ev); if (!a.hp) t.xp++; } return ev; }
  if (c[0] === 'p' && !mvp) { const o = S.M.cells[c[1]]; if (!o || S.cd[s] > 0 || !S.bomb[s]) return null; S.cd[s] = BOMBA.cd; const z = [o.i, ...o.n], h = []; for (const p of z) { const t = unitAt(S, p); if (t && t.s !== s && U[t.k].med !== 'aire') h.push([t, p === o.i ? BOMBA.d + 1 : BOMBA.d - 1]); } ev.push(['bomba', o.i, h.map(([t, d]) => [t.id, d])]); h.forEach(([t, d]) => hit(S, t, Math.min(t.hp, d), ev)); return ev; }
  if (c[0] === 'm' && mvp) { const u = byId(S, c[1]); if (!u || u.s !== s || u.mv || !S.M.cells[c[2]] || c[2] === u.p) return null; const R = reach(S, u); if (!R.has(c[2]) || !canStop(S, u, c[2])) return null; const w = route(R, c[2]); if (S.cap[u.p] === u.id) delete S.cap[u.p]; u.p = c[2]; u.mv = 1; return [['mueve', u.id, w]]; }
  if (c[0] === 's' && mvp) { const u = byId(S, c[1]), t = byId(S, c[2]), w = sube(S, u, t); if (!u || u.s !== s || !w) return null; if (S.cap[u.p] === u.id) delete S.cap[u.p]; S.units = S.units.filter(o => o !== u); const q = { id: u.id, s, k: u.k, hp: u.hp, xp: u.xp }; if (u.car && u.car.length) q.car = u.car; (t.car = t.car || []).push(q); return [['sube', u.id, t.id, w]]; }
  if (c[0] === 'd' && mvp) { const t = byId(S, c[1]); if (!t || t.s !== s || !bajadas(S, t, c[2]).includes(c[3])) return null; const [q] = t.car.splice(c[2], 1), u = { id: q.id, s, k: q.k, p: c[3], hp: q.hp, mv: 1, fr: 0, xp: q.xp }; if (q.car) u.car = q.car; S.units.push(u); return [['baja', t.id, u.id, c[3]]]; }
  if (c[0] === 'b' && mvp) { const o = S.M.cells[c[2]]; if (!BUY.includes(c[1]) || !o || why(S, s, c[1], c[2])) return null; S.cash[s] -= U[c[1]].cost; const q = salida(S, s, c[1], c[2]), u = add(S, s, c[1], q); u.mv = 1; u.de = c[2]; return [['llega', u.id, q, c[2]]]; }
  return null;
}
// ¿puede subir u al transporte t en este turno? devuelve el camino hasta la casilla de al lado, o null
function sube(S, u, t, RR) { if (!u || !t || u === t || u.mv || u.s !== t.s || !U[t.k].lleva || !U[t.k].lleva.includes(u.k) || (t.car || []).length >= U[t.k].cupo) return null; const R = RR || reach(S, u); let b = -1, bv = 1e9; for (const n of S.M.cells[t.p].n) if (R.has(n)) { const v = R.get(n)[0] + n * 1e-4; if (v < bv) { bv = v; b = n; } } return b < 0 ? null : route(R, b); }
// casillas de al lado donde puede bajar lo que va en ese puesto
function bajadas(S, t, i) { const q = t && t.car && t.car[i]; return q ? S.M.cells[t.p].n.filter(n => tcost(q.k, S.M.cells[n].t) && !unitAt(S, n)) : []; }
// por dónde sale una tropa nueva: casilla vecina libre, la más fácil de pisar y la más cercana al frente
function salida(S, s, k, p) { const M = S.M; let b = -1, bv = 1e9; for (const n of M.cells[p].n) { const t = M.cells[n].t, c = tcost(k, t); if (!c || EDIF.includes(t) || unitAt(S, n)) continue; const v = c * 2 + hd(M, n, M.hq[1 - s]) + n * (s ? -1 : 1) * 1e-4; if (v < bv) { bv = v; b = n; } } return b; }
// qué tropas le pegan más duro a esta, de mejor a peor
function debil(k, only) { const L = BUY.filter(o => o !== k && DMG[o][k] > 0 && (!only || only.includes(o))).sort((a, b) => DMG[b][k] - DMG[a][k] || BUY.indexOf(a) - BUY.indexOf(b)), d = o => DMG[o][k], r = L.filter((o, i) => d(o) >= 7 ? i < 3 : d(o) >= 6 && i < 2); return r.length ? r : L.filter(o => d(o) === d(L[0])).slice(0, 3); }
function why(S, s, k, p) { const o = S.M.cells[p]; if (S.own[p] !== s || !T[o.t].hace || !T[o.t].hace.includes(k)) return 'no'; if (S.only && s === 0 && !S.only.includes(k)) return 'bloqueada'; const e = unitAt(S, p); if (e && e.s !== s) return 'sitiado'; if (S.units.some(u => u.s === s && u.de === p)) return 'turno'; if (tropas(S, s) >= CUPO) return 'cupo'; if (S.cash[s] < U[k].cost) return 'fondos'; return salida(S, s, k, p) < 0 ? 'salida' : ''; }
const renta = (S, s) => Math.round((FIJO + RENTA * S.own.filter(o => o === s).length) * S.inc[s] / 10) * 10;

// cierra la fase: capturas, renta y reparación del que mueve después
function endPhase(S) {
  if (S.over) return []; const m = mover(S), nx = 1 - m, ev = [];
  S.M.cells.forEach(o => { if (!EDIF.includes(o.t)) return; const u = unitAt(S, o.i); if (!u || !U[u.k].cap) { delete S.cap[o.i]; return; } if (u.s !== m || S.own[o.i] === m) return; if (S.cap[o.i] === u.id) { S.own[o.i] = m; delete S.cap[o.i]; ev.push(['captura', o.i, m]); } else { S.cap[o.i] = u.id; ev.push(['inicia', o.i, m]); } });
  for (const u of S.units) { if (u.s !== m) { u.fr = 0; u.mv = 0; } delete u.de; }
  S.n++; const rd = round(S);
  if (S.inc[nx]) { const g = renta(S, nx); S.cash[nx] = Math.min(2000, S.cash[nx] + g); ev.push(['renta', nx, g]); } if (S.cd[nx] > 0) S.cd[nx]--;
  for (const u of S.units) if (u.s === nx && S.own[u.p] === nx && u.hp < 10 && u.k !== 'bunker') { u.hp = Math.min(10, u.hp + 2); ev.push(['repara', u.id]); }
  if (nx === 1) S.waves = S.waves.filter(w => { if (rd < w.n) return true; w.u.forEach(k => { const u = add(S, 1, k, near(S, k, S.M.at(...w.at), true)); ev.push(['llega', u.id, u.p]); }); ev.push(['oleada']); return false; });
  goals(S, rd); if (S.over) ev.push(['fin']); return ev;
}
function goals(S, rd) {
  const g = S.goal, a = S.units.filter(u => u.s === 0), b = S.units.filter(u => u.s === 1), cnt = s => S.own.filter(o => o === s).length * 100 + S.units.reduce((a, u) => a + (u.s === s ? suma(u, c => U[c.k].cost * c.hp / 10) : 0), 0), fin = (w, y) => { if (!S.over) S.over = { w, y }; }, late = g.T && rd > g.T;
  if (S.own[S.M.hq[0]] === 1) fin(1, 'Tomaron tu cuartel'); if (!a.filter(u => u.k !== 'convoy').length && (S.cash[0] < 100 || !S.inc[0])) fin(1, 'Te quedaste sin unidades');
  if (g.k === 'hq') { if (S.own[S.M.hq[1]] === 0) fin(0, 'Tomaste el cuartel enemigo'); if (!b.length && S.cash[1] < 100) fin(0, 'El enemigo quedó sin unidades'); if (late) { const x = cnt(0), y = cnt(1); fin(x >= y ? 0 : 1, 'Fin de las ' + g.T + ' rondas: cuentan edificios y tropas en pie'); } }
  else if (g.k === 'tomar') { if (S.M.cells.filter(o => o.t === 'c' && S.own[o.i] === 0).length >= g.c) fin(0, 'Capturaste los depósitos'); }
  else if (g.k === 'eliminar') { if (!b.length && !S.waves.length) fin(0, 'No queda ni un enemigo'); }
  else if (g.k === 'resistir') { if (S.own[g.p] === 1) fin(1, 'Perdiste el faro'); else if (late) fin(0, 'Aguantaste hasta el amanecer'); }
  else if (g.k === 'escolta') { const c = a.find(u => u.k === 'convoy'); if (!c) fin(1, 'Perdiste el convoy'); else if (hd(S.M, c.p, g.p) <= 1) fin(0, 'El convoy llegó a salvo'); }
  else if (g.k === 'fortin' && !b.some(u => u.k === 'bunker')) fin(0, 'El fortín cayó');
  if (late) fin(1, 'Se acabaron las rondas');
}
// los dos resuelven igual: primero los ataques, luego los movimientos
function resolve(B, atk, mov) { const S = clone(B), m = mover(S), ea = [], em = []; for (const c of (atk || []).slice(0, 20)) { const e = apply(S, 1 - m, c); if (e) ea.push(...e); } for (const c of (mov || []).slice(0, 30)) { const e = apply(S, m, c); if (e) em.push(...e); } const ee = endPhase(S); return { S, ea, em, ee }; }
const hash = S => { let h = 7; const f = v => h = (h * 31 + (v | 0) + 11) % 1000003, g = c => { f(c.id); f(c.hp); if (c.car) c.car.forEach(g); }; f(S.n); S.units.forEach(u => { f(u.id); f(u.p); f(u.hp); f(u.xp); if (u.car) u.car.forEach(g); }); S.own.forEach(f); f(S.cash[0]); f(S.cash[1]); return h; };

// ---------- IA ----------
function aiAttack(S, s, lvl, emit) {
  if (S.over) return; if (S.cd[s] <= 0 && S.bomb[s] && lvl > 0) { let b = null, bv = lvl > 1 ? 5 : 6; for (const o of S.M.cells) { let v = 0; for (const p of [o.i, ...o.n]) { const t = unitAt(S, p); if (t && t.s !== s && U[t.k].med !== 'aire') v += Math.min(t.hp, p === o.i ? 5 : 3) * U[t.k].cost / 220; } if (v > bv) { bv = v; b = o; } } if (b) emit(['p', b.i]); }
  for (let g = 0; g < 40; g++) { let best = null, bv = lvl ? .2 : 1.2; for (const a of S.units) { if (a.s !== s || !canFire(S, a)) continue; for (const t of S.units) { if (t.s === s || !inRange(S, a, t)) continue; const [d, c] = preview(S, a, t); let v = d * U[t.k].cost / 100 * (d >= t.hp ? 1.7 : 1) - c * U[a.k].cost / 100 * .75; if (S.cap[t.p] === t.id) v += 5; if (t.k === 'convoy') v += 4; if (!lvl) v *= .5 + Math.random(); if (v > bv) { bv = v; best = ['a', a.id, t.id]; } } } if (!best || !emit(best)) break; }
}
function aiMove(S, s, lvl, emit, mode) {
  if (S.over) return; const M = S.M, foes = S.units.filter(u => u.s !== s), mine = S.units.filter(u => u.s === s && !u.mv && U[u.k].mov), hqE = M.hq[1 - s], hqM = M.hq[s], g = S.goal, taken = new Set(), lado = i => i * (s ? -1 : 1) * 1e-5; // desempate igual de justo para los dos bandos
  const fl = new Map(foes.map(f => [f.id, U[f.k].mov / 2 + (f.k === 'antiaereo' ? 2 : U[f.k].r[1])]));
  const tierra = k => !['aire', 'agua'].includes(U[k].med), amenaza = (u, p) => foes.reduce((a, f) => a + (hd(M, f.p, p) <= fl.get(f.id) ? (DMG[f.k][u.k] || 0) * f.hp / 10 : 0), 0), libre = o => EDIF.includes(o.t) && S.own[o.i] !== s;
  // soldados que piden transporte: no les queda nada que capturar en su isla, o les queda muy lejos
  const pide = u => { if (!U[u.k].cap || S.cap[u.p] === u.id || (libre(M.cells[u.p]))) return 0; let d = 1e9; for (const o of M.cells) if (libre(o) && M.isla[o.i] === M.isla[u.p] && !S.units.some(q => q.s === s && q !== u && U[q.k].cap && (q.p === o.i || hd(M, q.p, o.i) < hd(M, u.p, o.i)))) d = Math.min(d, hd(M, u.p, o.i)); return d > 90 ? 2 : d > 6 ? 1 : 0; };
  const cam = mode === 'guardia' ? [] : S.units.filter(u => u.s === s && U[u.k].lleva);
  if (cam.length) {
    for (const u of mine.filter(u => U[u.k].cap)) { const q = pide(u); if (!q) continue; const R = reach(S, u), t = cam.filter(t => (q > 1 ? !tierra(t.k) : 1) && sube(S, u, t, R)).sort((a, b) => a.mv - b.mv || hd(M, a.p, u.p) - hd(M, b.p, u.p) || a.id - b.id)[0]; if (t) emit(['s', u.id, t.id]); }
    for (const t of cam.slice()) {
      const T0 = byId(S, t.id); if (!T0) continue; const R = T0.mv ? new Map([[T0.p, [0, -1]]]) : reach(S, T0), car = T0.car || []; let best = null, bv = -1e9;
      if (car.length) { // va hacia el edificio libre más cercano y deja la tropa a la orilla
        const D = M.cells.filter(o => libre(o) && !taken.has(o.i) && !S.units.some(q => q.s === s && U[q.k].cap && M.isla[q.p] === M.isla[o.i] && hd(M, q.p, o.i) < 3) && (!tierra(T0.k) || M.isla[o.i] === M.isla[T0.p])).sort((a, b) => hd(M, a.i, T0.p) + (a.i === hqE ? 3 : 0) + lado(a.i) - hd(M, b.i, T0.p) - (b.i === hqE ? 3 : 0) - lado(b.i))[0]; if (!D) continue; let sale = -1;
        for (const [p] of R) { if (!canStop(S, T0, p)) continue; const am = amenaza(T0, p) * .35; let v = -hd(M, p, D.i) * 1.5 - am - lado(p), q = -1; for (const n of M.cells[p].n) if (tcost(car[0].k, M.cells[n].t) && M.isla[n] === M.isla[D.i] && (!unitAt(S, n) || n === T0.p) && !(n === T0.p && p === T0.p)) { const w = 14 - hd(M, n, D.i) * 3 - am * .6; if (hd(M, n, D.i) <= 4 && w > v) { v = w; q = n; } } if (v > bv + 1e-9) { bv = v; best = p; sale = q; } }
        taken.add(D.i); if (best != null && best !== T0.p) { if (!emit(['m', T0.id, best])) continue; } if (sale >= 0) { emit(['d', T0.id, 0, sale]); const N = byId(S, T0.id), D2 = N && N.car && N.car.length ? bajadas(S, N, 0).filter(n => M.isla[n] === M.isla[D.i]).sort((a, b) => hd(M, a, D.i) - hd(M, b, D.i) || a - b) : []; if (D2.length) emit(['d', T0.id, 0, D2[0]]); }
        continue;
      }
      if (T0.mv) continue; const L = S.units.filter(u => u.s === s && U[u.k].cap && pide(u) > (tierra(T0.k) ? 0 : 1)).sort((a, b) => hd(M, a.p, T0.p) - hd(M, b.p, T0.p) || a.id - b.id); if (!L.length && T0.k === 'transporte') continue; // sin pasajeros pelea como uno más
      const w = L[0] ? L[0].p : hqM; for (const [p] of R) { if (!canStop(S, T0, p)) continue; const v = -hd(M, p, w) - amenaza(T0, p) * .5 - (EDIF.includes(M.cells[p].t) && T[M.cells[p].t].hace ? 3 : 0) - lado(p); if (v > bv + 1e-9) { bv = v; best = p; } } if (best !== T0.p) emit(['m', T0.id, best]);
    }
    for (let i = mine.length - 1; i >= 0; i--) { const u = byId(S, mine[i].id); if (!u || u.mv || (U[u.k].lleva && (u.car && u.car.length || u.k !== 'transporte'))) mine.splice(i, 1); }
  }
  mine.sort((a, b) => (U[b.k].cap || 0) - (U[a.k].cap || 0) || U[b.k].cost - U[a.k].cost || a.id - b.id);
  for (const u of mine) {
    if (S.cap[u.p] === u.id || (U[u.k].cap && EDIF.includes(M.cells[u.p].t) && S.own[u.p] !== s)) { taken.add(u.p); if (u.hp > 2 || lvl < 2) continue; }
    const R = reach(S, u); let tgt = u.k === 'convoy' && g.p != null ? g.p : null;
    if (mode === 'guardia' && !foes.some(f => hd(M, f.p, u.p) <= U[u.k].mov / 2 + 2)) continue;
    if (U[u.k].cap) { let bd = 1e9; M.cells.forEach(o => { if (!EDIF.includes(o.t) || S.own[o.i] === s || taken.has(o.i) || M.isla[o.i] !== M.isla[u.p]) return; let d = hd(M, u.p, o.i); if (o.i === hqE) d += round(S) > 8 ? -2 : lvl > 1 ? 1 : 3; if (g.k === 'resistir' && o.i === g.p && s === 1) d -= 9; if (unitAt(S, o.i)) d += 3; d += hd(M, hqE, o.i) * .03 + lado(o.i); if (d < bd) { bd = d; tgt = o.i; } }); if (tgt != null) taken.add(tgt); else { const t = cam.filter(t => !tierra(t.k)).sort((a, b) => hd(M, a.p, u.p) - hd(M, b.p, u.p) || a.id - b.id)[0]; if (t) tgt = t.p; } }
    const hurt = lvl && u.hp <= 4; if (hurt) { let bd = 1e9; M.cells.forEach(o => { if (S.own[o.i] !== s || !(tcost(u.k, o.t)) || (unitAt(S, o.i) && o.i !== u.p)) return; const d = hd(M, u.p, o.i) + lado(o.i); if (d < bd) { bd = d; tgt = o.i; } }); }
    if (tgt == null) { if (g.k === 'escolta' && s === 1) { const c = foes.find(f => f.k === 'convoy'); tgt = c ? c.p : hqE; } else { let bd = 1e9; foes.forEach(f => { const d = hd(M, f.p, u.p) - (DMG[u.k][f.k] || 0) * .8 + lado(f.p) + (tierra(u.k) && tierra(f.k) && M.isla[f.p] !== M.isla[u.p] ? 14 : 0); if (d < bd) { bd = d; tgt = f.p; } }); if (tgt == null) tgt = hqE; } }
    let best = u.p, bv = -1e9;
    for (const [p] of R) {
      if (!canStop(S, u, p)) continue; const t = M.cells[p].t; let v = -hd(M, p, tgt) * (U[u.k].cap ? 2.4 : 1) + (U[u.k].med === 'aire' ? 0 : T[t].def / 25); if (p === tgt) v += U[u.k].cap || hurt ? 9 : 0; v -= lado(p);
      if (U[u.k].quieta && p !== u.p) v -= .5;
      if (!hurt) { let a = 0; if (!(U[u.k].quieta && p !== u.p)) for (const f of foes) if (inRange(S, u, f, p)) { const d = Math.min(f.hp, damage(S, u, f, p)), cn = hd(M, p, f.p) === 1 && inRange(S, f, { ...u, p }) && !U[f.k].quieta && d < f.hp ? damage(S, f, { ...u, p }, f.p, f.hp - d, true) : 0; a = Math.max(a, d * U[f.k].cost / 100 * (d >= f.hp ? 1.5 : 1) - cn * U[u.k].cost / 130 + (S.cap[f.p] === f.id ? 5 : 0)); } v += a * (U[u.k].cap ? .6 : 1.1); }
      if (lvl) { let th = 0; const cv = u.k === 'convoy' ? 40 : 1; for (const f of foes) if (hd(M, f.p, p) <= fl.get(f.id)) th += (DMG[f.k][u.k] || 0) * f.hp / 10; v -= th * cv * (hurt ? .9 : .22) * (1 - (U[u.k].med === 'aire' ? 0 : T[t].def / 130)) * U[u.k].cost / 200; }
      if (EDIF.includes(t) && T[t].hace && S.own[p] === s && !hurt) v -= 2.5; if (!lvl) v += Math.random() * 3;
      if (v > bv + 1e-9) { bv = v; best = p; }
    }
    if (best !== u.p) emit(['m', u.id, best]);
  }
  if (!S.inc[s]) return; // compras: responde a lo que hay en el campo
  for (let q = 0; q < 6; q++) {
    const my = S.units.filter(u => u.s === s), inf = my.filter(u => u.k === 'soldado').length, neu = S.own.filter((o, i) => o !== s && o != null).length, lejos = M.cells.some(o => libre(o) && !my.some(u => U[u.k].cap && M.isla[u.p] === M.isla[o.i])), llevan = my.filter(u => U[u.k].lleva && !tierra(u.k)).length; let b = null, bv = .4;
    M.cells.forEach(o => { if (S.own[o.i] !== s || !T[o.t].hace) return; for (const k of T[o.t].hace) { if (why(S, s, k, o.i)) continue; let v = 1; for (const f of foes) v += ((DMG[k][f.k] || 0) - (DMG[f.k][k] || 0) * .7) * .11; v -= my.filter(u => u.k === k).length * .8; if (k === 'soldado') v += inf < Math.min(4, 1 + neu / 2) ? 3 : -1; if (U[k].med === 'agua' && !foes.some(f => U[f.k].med === 'agua')) v -= .8; if (U[k].lleva) v = k === 'transporte' ? (round(S) < 8 && inf > 1 && !my.some(u => u.k === k) ? 1.6 : -1) : lejos && inf && llevan < 2 ? 5 - llevan * 2.6 : -1; v += Math.random() * (lvl ? .5 : 2); if (v > bv) { bv = v; b = ['b', k, o.i]; } } });
    if (!b || !emit(b)) break;
  }
}

// ---------- Campaña ----------
const CAMP = [
  { t: 'Primer desembarco', map: 'olmedo', txt: 'El Directorio Norte cerró el canal de madrugada. La Liga del Istmo te da un pelotón y catorce rondas para abrir paso.', obj: 'Captura 3 depósitos en 14 rondas', tip: 'Un soldado captura si termina dos turnos seguidos sobre el edificio.', goal: { k: 'tomar', c: 3, T: 14 }, tut: 1, only: ['soldado', 'tanque'], ai: 'guardia', lvl: 0, cash: [100, 0], inc: [1, 0], bomb: [0, 0], par: [7, 10],
    units: [[0, 'soldado', 11, 16], [0, 'soldado', 10, 15], [0, 'tanque', 12, 15], [1, 'soldado', 7, 10], [1, 'soldado', 11, 9], [1, 'antiaereo', 4, 10]] },
  { t: 'Cielo prestado', map: 'nevado', txt: 'La teniente Sáez encontró una columna blindada dormida bajo la nieve. Sin agua ni puentes, el golpe tiene que venir del aire.', obj: 'Destruye todas las unidades enemigas en 16 rondas', tip: 'El helicóptero destroza tanques, pero el antiaéreo lo derriba de un golpe. Quita primero el antiaéreo.', goal: { k: 'eliminar', T: 16 }, only: ['soldado', 'tanque', 'antiaereo', 'helicoptero'], ai: 'guardia', lvl: 1, cash: [250, 0], inc: [.8, 0], bomb: [1, 0], par: [9, 12],
    units: [[0, 'helicoptero', 6, 16], [0, 'helicoptero', 8, 16], [0, 'tanque', 7, 16], [0, 'soldado', 9, 16], [1, 'tanque', 4, 10], [1, 'tanque', 10, 9], [1, 'antiaereo', 6, 8], [1, 'tanque', 5, 6], [1, 'soldado', 7, 7], [1, 'antiaereo', 8, 5], [1, 'tanque', 7, 3]] },
  { t: 'La noche del faro', map: 'serena', txt: 'Si el faro se apaga, los barcos de refugiados encallan. El Directorio lo sabe y viene con todo lo que flota.', obj: 'Conserva el faro durante 9 rondas', tip: 'Un soldado sobre el faro impide que lo capturen. Los edificios propios reparan 2 puntos por ronda.', goal: { k: 'resistir', at: [12, 10], T: 9 }, ai: 'ataque', lvl: 1, cash: [450, 0], inc: [1.1, 0], bomb: [1, 0], byLoss: 1, own: [[12, 10, 0], [1, 10, 0], [3, 11, 0]],
    units: [[0, 'soldado', 12, 10], [0, 'lancha', 12, 12], [0, 'antiaereo', 9, 11], [0, 'tanque', 8, 11], [1, 'soldado', 8, 7], [1, 'lancha', 12, 6], [1, 'tanque', 6, 6]],
    waves: [{ n: 3, u: ['soldado', 'helicoptero'], at: [7, 4] }, { n: 4, u: ['lancha', 'lancha'], at: [12, 3] }, { n: 5, u: ['tanque', 'soldado', 'soldado'], at: [6, 4] }, { n: 7, u: ['destructor', 'avion'], at: [12, 3] }, { n: 8, u: ['tanque', 'soldado'], at: [6, 5] }] },
  { t: 'Agua, luz y combustible', map: 'bocas', txt: 'La Flota Libre cambió de bando y ocupó la refinería. Quien controle las tres bocas del canal controla la guerra.', obj: 'Toma el cuartel enemigo', tip: 'Cada edificio da 40 de fondos por ronda. Con más edificios compras más.', goal: { k: 'hq', T: 25 }, foe: 'flota', ai: 'ataque', lvl: 1, cash: [400, 300], inc: [1, .8], par: [14, 19],
    units: [[0, 'soldado', 7, 16], [0, 'soldado', 9, 17], [0, 'tanque', 8, 16], [1, 'soldado', 7, 4], [1, 'soldado', 5, 3], [1, 'antiaereo', 6, 4]] },
  { t: 'Convoy sin escalas', map: 'olmedo', txt: 'Los camiones con medicinas tienen que cruzar el canal hasta el cuartel del norte. El camino está minado de emboscadas.', obj: 'Lleva el convoy hasta el cuartel del norte en 16 rondas', tip: 'El convoy corre por carretera. No lo dejes al alcance de nadie al terminar tu turno.', goal: { k: 'escolta', at: [2, 3], T: 16 }, foe: 'flota', ai: 'guardia', lvl: 1, cash: [450, 0], inc: [1.1, 0], par: [9, 12],
    units: [[0, 'convoy', 11, 16], [0, 'tanque', 10, 15], [0, 'soldado', 11, 15], [0, 'helicoptero', 12, 16], [0, 'antiaereo', 10, 16], [1, 'soldado', 8, 11], [1, 'tanque', 6, 9], [1, 'antiaereo', 4, 8], [1, 'artilleria', 3, 6], [1, 'lancha', 8, 6], [1, 'soldado', 2, 5]], waves: [{ n: 4, u: ['helicoptero'], at: [4, 5] }, { n: 6, u: ['tanque', 'soldado'], at: [4, 3] }] },
  { t: 'El fortín de la bahía', map: 'serena', txt: 'El fortín del Directorio está al fondo de la bahía. Sin él, sus barcos se quedan sin puerto.', obj: 'Destruye el fortín enemigo en 22 rondas', tip: 'Artillería, destructor y bombardeo son lo mejor contra el fortín.', goal: { k: 'fortin', T: 22 }, ai: 'ataque', lvl: 2, cash: [500, 300], inc: [1.1, .9], par: [11, 15],
    units: [[0, 'soldado', 5, 16], [0, 'tanque', 6, 16], [0, 'artilleria', 4, 16], [0, 'lancha', 12, 16], [1, 'bunker', 3, 3], [1, 'soldado', 4, 7], [1, 'tanque', 5, 6], [1, 'antiaereo', 5, 5], [1, 'lancha', 12, 5], [1, 'antiaereo', 4, 3], [1, 'artilleria', 5, 4]] },
  { t: 'Salto de isla', map: 'perla', txt: 'El Directorio se replegó a las Islas Perla. No hay puentes: hay que llevar a la gente por agua y por aire.', obj: 'Captura 6 depósitos en 20 rondas', tip: 'Toca un soldado y luego la barcaza para subirlo. Mueve la barcaza, tócala y elige Bajar.', goal: { k: 'tomar', c: 6, T: 20 }, ai: 'guardia', lvl: 1, cash: [400, 0], inc: [1.1, 0], bomb: [1, 0], par: [10, 14],
    units: [[0, 'soldado', 7, 17], [0, 'soldado', 9, 17], [0, 'soldado', 6, 16], [0, 'barcaza', 3, 18], [0, 'carguero', 8, 18], [1, 'soldado', 7, 9], [1, 'tanque', 8, 9], [1, 'lancha', 11, 12], [1, 'soldado', 12, 8], [1, 'antiaereo', 2, 8], [1, 'antiaereo', 2, 12], [1, 'soldado', 1, 12]] },
  { t: 'Corazón de ceniza', map: 'ceniza', txt: 'La Flota Libre guarda su combustible junto al volcán. La lava parte la isla en dos caminos, y los dos llevan a su cuartel.', obj: 'Toma el cuartel enemigo en 25 rondas', tip: 'Por tierra solo se pasa por los lados. Un carguero cruza por encima de la lava.', goal: { k: 'hq', T: 25 }, foe: 'flota', ai: 'ataque', lvl: 1, cash: [600, 200], inc: [1.15, .7], par: [14, 19],
    units: [[0, 'soldado', 7, 18], [0, 'soldado', 6, 17], [0, 'transporte', 8, 18], [0, 'tanque', 5, 17], [1, 'soldado', 7, 2], [1, 'tanque', 8, 3], [1, 'antiaereo', 5, 3], [1, 'helicoptero', 9, 2]] },
  { t: 'El último mando', map: 'capital', txt: 'Queda la capital. El Directorio apagó los puentes y espera en el centro, calle por calle.', obj: 'Toma el cuartel enemigo en 25 rondas', tip: 'En la ciudad, los soldados reciben 35% menos de daño. Si los puentes están cerrados, cruza el río en barcaza.', goal: { k: 'hq', T: 25 }, ai: 'ataque', lvl: 2, cash: [550, 350], inc: [1.1, .9], par: [15, 20],
    units: [[0, 'soldado', 7, 18], [0, 'soldado', 9, 17], [0, 'tanque', 8, 18], [0, 'artilleria', 6, 18], [1, 'soldado', 6, 3], [1, 'soldado', 8, 5], [1, 'tanque', 5, 2], [1, 'antiaereo', 9, 3], [1, 'lancha', 7, 8]] }
];
function mission(i, up, fac) { const m = CAMP[i], M = board(m.map), g = { ...m.goal }; if (g.at) g.p = M.at(...g.at); return create({ map: m.map, goal: g, fac: [fac || 'istmo', m.foe || 'norte'], up: up || {}, cash: m.cash, inc: m.inc, bomb: m.bomb, only: m.only, units: m.units, waves: m.waves, own: (m.own || []).map(([c, r, s]) => [M.at(c, r), s]) }); }
function battle(o) { const M = board(o.map), b = M.cells[M.hq[0]], f = M.otra, u = []; [['soldado', -1, -1], ['soldado', 1, -1], ['tanque', 0, -2]].forEach(([k, dc, dr]) => { let c = b.c + dc, r = b.r + dr; c = Math.max(0, Math.min(r & 1 ? COLS - 2 : COLS - 1, c)); u.push([0, k, c, r], [1, k, ...f(c, r)]); }); return create({ map: o.map, fac: o.fac, cash: [200, 100], inc: [1, o.inc || 1], units: u, goal: { k: 'hq', T: 20 } }); }
const api = { V, CUPO, suma, U, KINDS, BUY, DMG, T, EDIF, FAC, MAPS, CAMP, BOMBA, RAD, SQ, COLS, ROWS, MC0, MR0, board, nomT, tropas, sube, bajadas, hd, create, clone, mover, round, reach, canStop, route, inRange, canFire, damage, preview, apply, why, salida, debil, renta, endPhase, resolve, hash, unitAt, byId, aiAttack, aiMove, mission, battle };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.REG = api;
})(typeof window !== 'undefined' ? window : globalThis);
