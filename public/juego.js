// Frente Istmo - juego por turnos: cámara isométrica, toques, fases, menús, campaña y duelo en línea
(function () {
'use strict';
const R = REG, { U, T, BUY, DMG, EDIF, FAC, MAPS, CAMP, BOMBA } = R, $ = id => document.getElementById(id), T3 = THREE, wrap = TAB.wrap, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const cir = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;
const IC = {
  soldado: 'M12 7a4 4 0 0 1 8 0v1.4h-8zM10.500 10.500h11v7h-2.200v5.500h-2.700v-4.500h-1.200v4.500h-2.700v-5.500h-2.200zM21 11.500l8-2.500v2.200l-8 3.800z',
  transporte: 'M2 9l4-5h17l7 5v8H2z' + cir(7, 20, 2.8) + cir(16, 20, 2.8) + cir(25, 20, 2.8), carguero: 'M1 1.500h13v2H1zM18 1.500h13v2H18zM6 3.500h2.500V7h15V3.500H26V8l4 4v5H7l-5-6zM8 19h16v2H8z', barcaza: 'M2 9h4V3h8v6h14l3 3-4 9H6z',
  tanque: 'M3 16h26l-3 6H6zM6 12h18l3 3H4zM10 6.500h9l2.500 4.500H8zM20 7.500h11v2.200H20z',
  antiaereo: 'M3 12h20l6 4v4H3zM5 4l11-2.500 1 3L6 7zM6 8l11-2.500 1 3L7 11z' + cir(8, 21, 2.7) + cir(15, 21, 2.7) + cir(24.500, 21, 2.7),
  artilleria: 'M3 16h21v6H3zM7 12h10v3H7zM13 12L28 1.500l1.800 2.300L17 14z',
  helicoptero: 'M4 3h25v2H4zM15 5h2.500v3H15zM9 8.500h11c6 0 9 3 9 6.500v2H14c-4 0-5-3-6-5l-7-1V7.500L3 7l2 2.500zM11 19h15v2H11z',
  avion: 'M16 .500l2 7.500 12 8v3l-11-2.200-1 3.200 3.500 2v2L16 23l-5.500 1v-2l3.500-2-1-3.200L2 19v-3l12-8z',
  lancha: 'M1 14h30l-6 8H6zM9 8h10l2.500 5H8zM13.500 2h1.800v6h-1.800zM21 9.500h9v2h-9z',
  destructor: 'M0 14h32l-4 8H4zM7 9.500h12l2 3.500H6zM10 5.500h6v4h-6zM12.500 0h1.500v6h-1.500zM21 9.500h10v2H21z',
  convoy: 'M1 5h18v13H1zM20 8.500h5.500l4.500 5.500v4H20z' + cir(7, 20, 2.8) + cir(24, 20, 2.8), bunker: 'M3 22l3-10h4V6h12v6h4l3 10zM15 0h7v4h-5.500v2H15z'
};
const PI = { bombardeo: 'M17.500 2l1.500 1.500-2 2 .7.700a8 8 0 1 1-3-3l.8.800zM20 1l3 3-1 1-3-3z', reparacion: 'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z', humo: 'M7 19a5 5 0 0 1-.5-9.900A6 6 0 0 1 18 8.500 5.300 5.300 0 0 1 17.500 19z' };
const P2 = Object.fromEntries(Object.entries(IC).map(([k, d]) => [k, new Path2D(d)]));
const ico = k => `<svg class="i" viewBox="0 0 32 24" aria-hidden="true"><path d="${IC[k]}"/></svg>`;
// emblemas de edificios (24 x 24)
const EI = Object.fromEntries(Object.entries({
  c: 'M4 8l8-4 8 4v9l-8 4-8-4zM6 9.500v6.200l5 2.500V12zM18 9.500L13 12v6.200l5-2.500zM12 6L7.500 8.200 12 10.500l4.500-2.300z',
  F: 'M3 20V11l5 3V11l5 3V11l3 1.800V4h4v16zM6 16h2.500v2H6zM10.500 16H13v2h-2.500zM15 16h2.500v2H15z', A: 'M12 2l1.700 6L21 12.500v2l-7.500-1.700-.6 4 2.300 1.700v1.500L12 19l-3.200 1v-1.500l2.300-1.700-.6-4L3 14.500v-2L10.300 8z',
  P: 'M12 2.500a2.700 2.700 0 0 1 1 5.200V10h3v2h-3v6.700c2.600-.4 4.500-1.800 5.200-3.700l-1.700.3 2.800-3.800 2.200 4.200-1.500-.3C19 18.800 16 21 12 21s-7-2.200-8-5.600l-1.500.3 2.200-4.200 2.800 3.800-1.700-.3c.7 1.900 2.600 3.300 5.200 3.700V12H8v-2h3V7.700a2.700 2.700 0 0 1 1-5.200z',
  H: 'M12 2.500l2.700 6 6.300.7-4.700 4.400 1.300 6.400-5.600-3.200L6.400 20l1.300-6.400L3 9.200l6.300-.7z', faro: 'M10 9h4l1.500 12h-7zM9 5h6v3H9zM12 2l3 2.500H9zM1.500 4L8 6 1.500 8zM22.500 4L16 6l6.500 2z'
}).map(([k, d]) => [k, new Path2D(d)]));
let save = { st: [], up: {}, nick: '', fac: 'istmo', fac2: 'norte', map: 'olmedo', lvl: 1, vol: 2, esc: 1, vel: 1, vis: 0, dat: 0 };
try { Object.assign(save, JSON.parse(localStorage.getItem('frente-istmo-2') || '{}')); } catch (e) {}
const keep = () => { try { localStorage.setItem('frente-istmo-2', JSON.stringify(save)); } catch (e) {} };
const stars = () => save.st.reduce((a, b) => a + (b || 0), 0), spent = () => Object.values(save.up).reduce((a, l) => a + l * (l + 1) / 2, 0);

// ---------- Sonido: grabaciones cortas en la carpeta snd ----------
let AC, OUT, buf = {}, amb; const last = {}, SN = { fusil: [.34, 210], ametra: [.36, 330], canon: [.6, 150], obus: [.62, 200], misil: [.4, 120], impacto: [.42, 90], explosion: [.7, 110], avion: [.5, 300], motor: [.3, 200], pasos: [.34, 200], remo: [.34, 200], toque: [.3, 40], orden: [.36, 60], no: [.45, 80], fase_mover: [.6, 200], fase_atacar: [.7, 200], fase_rival: [.6, 200], captura: [.6, 200], pierde: [.6, 200], alarma: [.4, 200], viento: [.16, 0] };
function audio() {
  if (AC) { if (AC.state === 'suspended') AC.resume(); return; } if (!save.vol) return; try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
  OUT = AC.createGain(); OUT.gain.value = [0, .4, .85][save.vol]; const c = AC.createDynamicsCompressor(); c.threshold.value = -14; c.ratio.value = 5; OUT.connect(c).connect(AC.destination);
  for (const k in SN) fetch('snd/' + k + '.mp3').then(r => r.arrayBuffer()).then(b => new Promise((o, x) => AC.decodeAudioData(b, o, x))).then(b => { buf[k] = b; if (k === 'viento') { amb = AC.createBufferSource(); amb.buffer = b; amb.loop = true; const g = AC.createGain(); g.gain.value = SN.viento[0]; amb.connect(g).connect(OUT); amb.start(); } }).catch(() => {});
}
function snd(k, v = 1, rate = 1) { if (!AC || !save.vol || !buf[k] || AC.state !== 'running') return; const n = performance.now(), [g0, gap] = SN[k]; if (n - (last[k] || 0) < gap) return; last[k] = n; const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = buf[k]; s.playbackRate.value = rate * (.94 + Math.random() * .12); g.gain.value = g0 * v; s.connect(g).connect(OUT); s.start(); }
const ARMA = { soldado: 'fusil', transporte: 'ametra', lancha: 'ametra', bunker: 'ametra', tanque: 'canon', destructor: 'canon', artilleria: 'obus', antiaereo: 'misil', helicoptero: 'misil', avion: 'misil', boom: 'explosion' };
const disparo = k => snd(ARMA[k] || 'impacto');

// ---------- Escena ----------
let BT = null, PT = null, ren, W = 1, H = 1, OX = 0, dpr = 1, q = 1; const ov = $('o'), cx = ov.getContext('2d'), scene = new T3.Scene(), camera = new T3.OrthographicCamera(-10, 10, 10, -10, -300, 400);
const YAW = TAB.YAW, P = .66, cam = { x: 0, z: 0, s: 12, tx: 0, tz: 0, ts: 12, shake: 0, k: 9 }, SX = Math.sin(YAW), CX = Math.cos(YAW), SP = Math.sin(P), CP = Math.cos(P);
try { ren = new T3.WebGLRenderer({ canvas: $('c'), antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { $('carga').textContent = 'Este navegador no puede mostrar gráficos 3D. Prueba con otro.'; return; }
ren.shadowMap.enabled = true; ren.shadowMap.autoUpdate = false; ren.shadowMap.type = T3.PCFSoftShadowMap; ren.toneMapping = T3.CustomToneMapping; ren.toneMappingExposure = 1; ren.setClearColor(0, 0);
{ // reflejo de cielo para el metal
  const s = new T3.Scene(), pm = new T3.PMREMGenerator(ren), m = new T3.Mesh(new T3.SphereGeometry(30, 16, 8), new T3.ShaderMaterial({ side: T3.BackSide, vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;void main(){vec3 d=normalize(p);vec3 c=mix(vec3(.34,.34,.26),vec3(.6,.76,.94),smoothstep(-.1,.35,d.y));c+=vec3(3.,2.7,2.2)*pow(max(dot(d,normalize(vec3(-.6,.7,.3))),0.),24.);gl_FragColor=vec4(c,1.);}' })); s.add(m); window.ENTORNO = pm.fromScene(s, .03).texture; pm.dispose(); m.geometry.dispose(); m.material.dispose(); }
function size() { const b = $('app').getBoundingClientRect(); W = b.width; H = b.height; OX = b.left; dpr = Math.min(2, devicePixelRatio || 1); ren.setPixelRatio(dpr * q); ren.setSize(W, H, false); ov.width = W * dpr; ov.height = H * dpr; MOD.tinta.w.value.set(2 / W, 2 / H); for (const o of [BT, PT]) if (o) { o.cam.aspect = W / H; o.cam.updateProjectionMatrix(); } }
addEventListener('resize', size); size();
const v3 = new T3.Vector3(), scr = (x, y, z) => { v3.set(x, y, z).project(camera); return [(v3.x + 1) / 2 * W, (1 - v3.y) / 2 * H]; }, perPx = () => 2 * cam.s / W;
function placeCam(dt) {
  const k = 1 - Math.exp(-dt * cam.k); cam.x += (cam.tx - cam.x) * k; cam.z += (cam.tz - cam.z) * k; cam.s += (cam.ts - cam.s) * k; cam.shake = Math.max(0, cam.shake - dt * 1.6); const j = () => (Math.random() - .5) * cam.shake * .5;
  const hw = cam.s, hh = hw * H / W; Object.assign(camera, { left: -hw, right: hw, top: hh, bottom: -hh }); camera.updateProjectionMatrix(); const x = cam.x + j(), z = cam.z + j(); camera.position.set(x + SX * CP * 90, SP * 90, z + CX * CP * 90); camera.lookAt(x, 0, z); camera.updateMatrixWorld(); MOD.tinta.k.value = clamp(13 / cam.s, .5, 1.5) * 1.15;
}
// la interfaz de abajo tapa parte del mapa: el foco se pone un poco más arriba del centro
function look(x, z, only) { if (only) { const a = scr(x, 0, z); if (a[0] > W * .16 && a[0] < W * .84 && a[1] > H * .2 && a[1] < H * .6) return false; } const d = clamp((H / 2 - libre()) * perPx() / SP, 2.2, 15); cam.tx = clamp(x + SX * d, -33, 33); cam.tz = clamp(z + CX * d, -37, 41); return true; }
// altura en pantalla del centro del mapa que no tapan los paneles
const libre = () => { if ($('hud').hidden) return H / 2; const y = $('app').getBoundingClientRect().top, a = $('top').getBoundingClientRect().bottom - y, b = $('bot').getBoundingClientRect().top - y; return b - a > 60 ? (a + b) / 2 : a + 40; };

// ---------- Retratos 3D de las unidades ----------
const RET = {}; let mSc;
function retrato(fac, k) {
  const key = fac + k; if (RET[key]) return RET[key]; if (!mSc) { mSc = new T3.Scene(); mSc.environment = window.ENTORNO; mSc.add(new T3.HemisphereLight('#dcecff', '#8a8a78', 1.7)); const d = new T3.DirectionalLight('#fff1d6', 2.8); d.position.set(-3, 6, 4); mSc.add(d); }
  const K = MOD.models(...FAC[fac].p)[k], g = new T3.Group(), m = MOD.acero(), ink = MOD.tinta(1.1), geos = []; const n = k === 'soldado' ? [[-.95, 0], [0, .5], [.95, -.1]] : [[0, 0]]; const L = K.L.map(([kit, , , pv]) => { const G2 = kit.geo(); geos.push(G2); return [G2, pv]; }); for (const [x, z] of n) { const h = new T3.Group(); h.position.set(x, 0, z); for (const [G2, pv] of L) { const o = new T3.Mesh(G2, m); if (pv) o.position.set(...pv); o.add(new T3.Mesh(G2, ink)); h.add(o); } g.add(h); } g.rotation.y = -.75; mSc.add(g);
  const b = new T3.Box3().setFromObject(g), c = b.getCenter(new T3.Vector3()), cm = new T3.OrthographicCamera(-1, 1, 1, -1, -50, 50); cm.position.set(c.x, c.y + 5, c.z + 9); cm.lookAt(c); cm.updateMatrixWorld(); let X = 0, Y = 0; for (let i = 0; i < 8; i++) { v3.set(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).applyMatrix4(cm.matrixWorldInverse); X = Math.max(X, Math.abs(v3.x)); Y = Math.max(Y, Math.abs(v3.y)); } const s = Math.max(X, Y * 4 / 3) * (k === 'destructor' || k === 'avion' ? .86 : .94); Object.assign(cm, { left: -s, right: s, top: s * .75, bottom: -s * .75 }); cm.updateProjectionMatrix();
  ren.setPixelRatio(1); ren.setSize(208, 156, false); MOD.tinta.w.value.set(2 / 156, 2 / 117); ren.render(mSc, cm); RET[key] = $('c').toDataURL('image/png'); mSc.remove(g); geos.forEach(x => x.dispose()); m.dispose(); ink.dispose(); size(); return RET[key];
}
const foto = (fac, k) => `<span class="ret ${U[k].med}"><img src="${retrato(fac, k)}" alt="" width="104" height="78"></span>`;
// plano pequeño de un mapa, pintado con los colores de su clima
const MINI = {};
function mini(k) {
  if (MINI[k]) return MINI[k]; const M = R.board(k), L = TAB.LOOK[MAPS[k].look], c = document.createElement('canvas'), w = c.width = 300, h = c.height = 236, x = c.getContext('2d'), e = 2.72, col = o => ({ w: L.shal, a: '#ff9d8a', u: L.noche ? '#aab2d8' : '#d9d2c4', v: '#4a3436', l: '#ff6a1c', b: '#cfcaba', r: L.road, f: L.pal.H1, h: L.h, m: L.pal.RO })[o.t] || L['.'], hex = (o, r) => { x.beginPath(); for (let i = 0; i < 6; i++) x.lineTo(w / 2 + (o.x + Math.sin(i * 1.0472) * r) * e, h / 2 + (o.z + Math.cos(i * 1.0472) * r) * e); x.fill(); };
  x.fillStyle = L.deep; x.fillRect(0, 0, w, h); x.fillStyle = L.shal; M.cells.forEach(o => o.t !== 'w' && hex(o, 3.7)); M.cells.forEach(o => { if (o.t === 'w') return; x.fillStyle = col(o); hex(o, 2.66); }); M.cells.filter(o => EDIF.includes(o.t)).forEach(o => { x.fillStyle = '#11171d'; hex(o, 3.5); x.fillStyle = o.t === 'c' ? '#fff3d0' : o.r > R.MR0 ? '#ff9a2e' : '#4aa3f5'; hex(o, 2.2); });
  return MINI[k] = c.toDataURL('image/png');
}

// ---------- Partida ----------
let G = null, B = null, pops = [], tm = [], spd = 1, turbo = 1;
const wait = s => new Promise(r => tm.push({ t: s, r })), tween = (d, f) => new Promise(r => tm.push({ t: d, d, f, r }));
function open(S, o) { // o: {me, camp, bat, net, lvl}
  close(); G = Object.assign({ S, me: 0, t: 0, lvl: 1, role: null, list: [], sel: null, plan: new Map(), bought: 0, hits: 0 }, o); for (const s of [0, 1]) for (const k of new Set([...BUY, ...S.units.filter(u => u.s === s).map(u => u.k)])) retrato(S.fac[s], k);
  B = new TAB.Board(scene, S); pops = []; tm = []; spd = 1; avisos.length = 0; $('log').innerHTML = ''; $('hint').hidden = $('buy').hidden = $('cinta').hidden = true; riel = '';
  colores(G); const c = base(G); cam.ts = 12; cam.s = 17; look(...c); cam.x = cam.tx; cam.z = cam.tz;
  $('ui').hidden = true; $('hud').hidden = false; fase(''); hud(); G.net ? netRun(G) : G.dos ? dosRun(G) : run(G);
}
function colores(g) { const m = g.me, rs = document.documentElement.style; rs.setProperty('--mio', B.col[m]); rs.setProperty('--el', B.col[1 - m]); }
const base = g => { const S = g.S, my = S.units.filter(u => u.s === g.me); return my.reduce((a, u) => { const o = S.M.cells[u.p]; return [a[0] + o.x / my.length, a[1] + o.z / my.length]; }, [0, 0]); };
const portada = () => { if (PT) return; PT = new BAT.Portada(); PT.cam.aspect = W / H; PT.cam.updateProjectionMatrix(); cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, ov.width, ov.height); }, sinPortada = () => { if (PT) PT.dispose(); PT = null; };
function close() { sinPortada(); if (!G) return; if (BT) endScene(); G = null; B.dispose(); B = null; tm = []; }
const mode = () => G.camp != null && CAMP[G.camp].ai === 'guardia' ? 'guardia' : 0;
// puntos que importan para ganar: se señalan en el mapa y se muestran al empezar
function metas(g) { const S = g.S, a = S.goal, M = S.M; if (a.k === 'tomar') return M.cells.filter(o => o.t === 'c' && S.own[o.i] !== g.me).map(o => o.i); if (a.k === 'resistir' || a.k === 'escolta') return [a.p]; if (a.k === 'fortin') return S.units.filter(u => u.k === 'bunker').map(u => u.p); if (a.k === 'eliminar') return S.units.filter(u => u.s !== g.me).map(u => u.p); return [M.hq[1 - g.me]]; }
async function intro(g) {
  await wait(.5); if (G !== g) return; const S = g.S, c = base(g), t = g.camp != null ? CAMP[g.camp].obj : 'Toma el cuartel enemigo'; cinta('Objetivo', t, 'meta', 0); const L = metas(g).map(p => S.M.cells[p]).sort((a, b) => Math.hypot(a.x - c[0], a.z - c[1]) - Math.hypot(b.x - c[0], b.z - c[1])).slice(0, S.goal.k === 'tomar' ? 3 : S.goal.k === 'eliminar' ? 2 : 1); cam.k = 3.2;
  for (const o of L) { look(o.x, o.z); await wait(1.7); if (G !== g) return; } look(...c); await wait(1.2); if (G !== g) return; cam.k = 9; $('cinta').hidden = true; spd = 1; await wait(.25);
}
async function ai(g, s, kind) { const ev = [], S = g.S, f = c => { const e = R.apply(S, s, c); if (e) ev.push(...e); return !!e; }; kind === 'a' ? R.aiAttack(S, s, g.lvl, f) : R.aiMove(S, s, g.lvl, f, mode()); fase('e'); if (ev.length) { await cinta(kind === 'a' ? 'El rival ataca' : 'El rival mueve', 'Toca el mapa para acelerar', 'rival', 1.3); if (G !== g) return; } await play(g, ev); }
async function run(g) { // contra la máquina: ella ataca antes de que muevas, y mueve después de que atacas
  await intro(g);
  while (G === g && !g.S.over) {
    const S = g.S, m = R.mover(S); spd = 1;
    if (m === g.me) { if (S.n) await ai(g, 1 - m, 'a'); if (G !== g) return; await turn(g, 'm'); }
    else { await turn(g, 'a'); if (G !== g) return; await ai(g, m, 'm'); }
    if (G !== g) return; const e = R.endPhase(g.S); await play(g, e); if (G !== g) return; B.sync(g.S); hud();
  }
  if (G === g) ending(g);
}
// dos personas en el mismo celular: cada quien mueve y ataca, y se lo pasa al otro
async function dosRun(g) {
  await intro(g);
  while (G === g && !g.S.over) {
    const m = R.mover(g.S);
    if (g.S.n) { await turn(g, 'a'); if (G !== g) return; if (!g.S.over) await pasa(g, m); if (G !== g) return; }
    if (!g.S.over) await turn(g, 'm'); if (G !== g) return; const e = R.endPhase(g.S); await play(g, e); if (G !== g) return; B.sync(g.S); hud();
  }
  if (G === g) ending(g);
}
async function pasa(g, s) {
  g.role = null; await wait(.5); if (G !== g) return; const f = FAC[g.S.fac[s]]; fase('');
  await new Promise(r => { g.paso = r; show(`<div class="gap"></div><h2 class="pasa" style="--f:${f.c}">Le toca a<br>${f.n}</h2><p style="font-size:19px">Pásale el celular. Toca el botón cuando lo tenga en la mano.</p><div class="menu"><button class="big or" data-go="recibido">Ya lo tengo</button><button class="big alt" data-go="inicio">Salir al menú</button></div>`); });
  if (G !== g) return; g.me = s; riel = ''; colores(g); B.sync(g.S); hud(); const c = base(g); look(...c);
}
async function ending(g) { g.role = null; fase(''); hud(); await wait(1.6); if (G !== g) return; finish(); }
const anyShot = g => g.S.units.some(u => u.s === g.me && shots(g.S, u).length), shots = (S, u) => R.canFire(S, u) ? S.units.filter(t => t.s !== u.s && R.inRange(S, u, t)) : [];
async function turn(g, role) {
  g.left = MIN; g.role = null; g.list = []; g.base = R.clone(g.S); g.sel = g.cell = g.baja = null; g.busy = false; g.bomb = false; g.seguro = 0; spd = 1; if (role === 'm') g.plan.clear(); fase(role); hud(); const rd = R.round(g.S);
  if (role === 'a' && !anyShot(g) && (g.S.cd[g.me] > 0 || !g.S.bomb[g.me])) { await cinta('Atacar', 'Nadie tiene un blanco a su alcance. Le toca al rival.', 'a', 2.1); return []; }
  if (role === 'm') { const c = base(g); look(...c, true); } snd(role === 'm' ? 'fase_mover' : 'fase_atacar'); if (g.net || g.dos) { g.left = MIN; g.aviso = 0; }
  await cinta(role === 'm' ? 'Mueve' : 'Ataca', role === 'm' ? (rd < 4 ? 'Lleva cada unidad a una casilla azul. En esta fase no se dispara.' : 'Coloca tus unidades') : rd < 5 ? 'Tus unidades ya no se mueven. Elige a quién dispara cada una.' : 'Elige a quién dispara cada una', role, rd < 4 ? 2.4 : 1.4); if (G !== g) return [];
  g.role = role; if (role === 'a') siguiente(true); marks(); hud();
  return new Promise(r => g.done = () => { g.done = null; g.role = null; g.sel = g.baja = null; g.bomb = false; marks(); $('buy').hidden = true; hud(); r(g.list); });
}
// en ataque pasa solo a la siguiente unidad con blanco, empezando por las que ya tenían plan
function siguiente(mira) { const g = G, S = g.S, l = S.units.filter(u => u.s === g.me && shots(S, u).length), u = l.find(o => { const t = R.byId(S, g.plan.get(o.id)); return t && R.inRange(S, o, t); }) || l[0]; g.sel = u ? u.id : null; g.cell = null; if (u && mira) { const o = S.M.cells[u.p]; look(o.x, o.z, true); } }
async function order(c) { const g = G; if (!g.role || g.busy) return false; const e = R.apply(g.S, g.me, c); if (!e) { snd('no'); return false; } g.list.push(c); g.busy = true; g.cola = null; g.sel = null; g.baja = null; g.bomb = false; g.seguro = 0; marks(); hud(); await play(g, e); if (G !== g) return; g.busy = false; if (c[0] === 'b') g.bought++; if (c[0] === 'a') g.hits++; if (g.role === 'a') siguiente(true); else { const t = R.byId(g.S, c[0] === 's' ? c[2] : c[0] === 'b' ? -1 : c[1]); if (t && t.car && t.car.length) { g.sel = t.id; g.corta = 1; } } const q = g.role === 'm' && g.cola != null && R.byId(g.S, g.cola); g.cola = null; if (q && q.s === g.me) { pick(q); g.rec = performance.now(); return true; } marks(); hud(); if (g.role === 'm' && g.sel != null) asoma(); return true; }
function undo() { const g = G; if (!g || g.role !== 'm' || g.busy || !g.list.length) return; const x = g.list.pop(); $('buy').hidden = true; if (x[0] === 'm') g.plan.delete(x[1]); g.S = R.clone(g.base); g.list.forEach(c => R.apply(g.S, g.me, c)); g.sel = g.baja = null; B.sync(g.S); marks(); snd('toque'); hud(); }

// ---------- Animación de los sucesos ----------
const pop = (v, t, c) => pops.push({ x: v.x, y: v.y + 1.9, z: v.z, t, c, a: 0 });
function shoot(v, t) {
  const k = v.k, m = B.muzzle(v), F = B.fx, j = n => (Math.random() - .5) * n, e = [t.x + j(.9), t.y + .45 + j(.3), t.z + j(.9)], flash = (r, l = .1) => F.add(...m, { l, r0: r, r1: r * 1.5, c0: '#fff8dc', c1: '#ffcf7a', c2: '#e08a3a', f: 1, k: 3 }); disparo(k);
  if (['soldado', 'transporte', 'lancha', 'bunker'].includes(k)) { F.fly(m, e, { v: 34, w: .05, len: .9, hit: .14, c: '#ffe2a0' }); flash(.2, .07); } else if (['antiaereo', 'helicoptero', 'avion'].includes(k)) { F.fly(m, e, { v: 13, w: .1, len: .5, mis: true, hit: .42, c: '#f4ead2' }); flash(.3); } else { F.fly(m, e, { v: k === 'tanque' ? 32 : 13, w: .13, len: .7, hit: k === 'tanque' ? .5 : .7, arc: k === 'tanque' ? 0 : 4.5, c: '#ffd58a' }); flash(.7, .13); v.sh = .06; }
}
const N = { soldado: 9, transporte: 9, carguero: 0, barcaza: 0, lancha: 9, bunker: 9, antiaereo: 4, helicoptero: 4, avion: 4, tanque: 2, artilleria: 2, destructor: 2, convoy: 0 };
async function volley(v, t) {
  const a = Math.atan2(t.x - v.x, t.z - v.z), tur = v.K.L.some(l => l[2] === 'tur') && v.k !== 'antiaereo'; const h0 = v.h, d = wrap(a - h0); if (tur) v.tt = wrap(a - v.h); else await tween(.3, k => v.h = h0 + d * k); if (tur) await wait(.4); const n = N[v.k]; for (let i = 0; i < n; i++) { if (!B) return; shoot(v, t); await wait(n > 5 ? .1 : .3); } await wait(Math.min(.9, Math.hypot(t.x - v.x, t.z - v.z) / (n > 5 ? 34 : 13)));
}
// escena de batalla: termina sola o al tocar la pantalla
function endScene() { const b = BT; if (!b) return; BT = null; b.dispose(); $('bat').hidden = true; $('hud').hidden = !G; b.done(); }
function combat(g, v, t, e) {
  const M = g.S.M, side = u => ({ s: u.s, k: u.k, hp: u.hp, t: M.cells[u.p].t }), a = side(v), b = side(t), help = M.cells[t.p].n.filter(p => [...B.u.values()].some(o => o.s === v.s && o !== v && o.p === p)).length;
  const fila = (q, x) => `<div class="lado" style="--c:${B.col[q.s]}">${foto(g.S.fac[q.s], q.k)}<div><strong>${U[q.k].n}</strong><span>${x}</span></div><b>${q.hp}</b></div>`, def = U[b.k].med === 'aire' ? 0 : T[b.t].def * (U[b.k].med === 'agua' ? .5 : 1);
  $('bat').innerHTML = fila(b, T[b.t].n + (def ? ', protege ' + def + '%' : ', sin protección')) + `<h3>${v.s === g.me ? 'Tu ataque' : 'Te atacan'}</h3>` + fila(a, T[a.t].n + (help ? ', apoyo +' + Math.min(3, help) * 10 + '%' : '')) + '<p>Toca para saltar</p>'; $('bat').hidden = false; $('hud').hidden = true;
  const box = $('bat').querySelectorAll('.lado'), h3 = $('bat').querySelector('h3'); return new Promise(done => { BT = new BAT.Battle(B, { a, b, dmg: e[3], back: e[4] }, disparo, (dir, hp) => { const x = box[dir > 0 ? 1 : 0]; x.lastChild.textContent = hp; x.classList.remove('golpe'); void x.offsetWidth; x.classList.add('golpe'); if (dir < 0 && e[4]) { h3.textContent = v.s === g.me ? 'Te responden' : 'Respondes'; h3.classList.remove('va'); void h3.offsetWidth; h3.classList.add('va'); } else if (dir < 0) h3.textContent = hp <= 0 ? 'Destruido' : ''; }); BT.done = done; BT.cam.aspect = W / H; BT.cam.updateProjectionMatrix(); });
}
const PASO = k => U[k].med === 'aire' ? .16 : k === 'soldado' ? .32 : .23;
// lleva una unidad por el camino w; devuelve false si la partida se cerró
async function camina(g, v, w) {
  const C = p => g.S.M.cells[p]; if (v.s !== g.me) { const o = C(w[0]); if (look(o.x, o.z, true)) await wait(.45); else await wait(.2); if (G !== g) return false; } v.mv = 1; B.rings(); if (w.length > 1) snd(v.k === 'soldado' ? 'pasos' : U[v.k].med === 'agua' ? 'remo' : v.k === 'avion' ? 'avion' : 'motor', v.s === g.me ? 1 : .6, U[v.k].med === 'aire' ? 1.5 : 1);
  for (let i = 1; i < w.length; i++) { const a = [v.x, v.y, v.z], o = i === w.length - 1 ? B.sitio(w[i]) : C(w[i]), y = B.py(w[i], v.k), h0 = v.h, d = wrap(Math.atan2(o.x - v.x, o.z - v.z) - h0); if (v.s !== g.me) look(o.x, o.z, true); await tween(PASO(v.k), k => { v.x = a[0] + (o.x - a[0]) * k; v.y = a[1] + (y - a[1]) * k; v.z = a[2] + (o.z - a[2]) * k; v.h = h0 + d * Math.min(1, k * 1.6); }); if (G !== g) return false; } return true;
}
async function play(g, ev) {
  for (const e of ev) {
    if (G !== g) return; const v = B.u.get(e[1]), C = p => g.S.M.cells[p];
    if (e[0] === 'mueve' && v) { if (!await camina(g, v, e[2])) return; v.p = e[2][e[2].length - 1]; v.mv = 0; v.tt = 0; B.rings(); await wait(v.s === g.me ? .1 : .3); }
    else if (e[0] === 'sube' && v) { const t = B.u.get(e[2]); if (!t) continue; if (!await camina(g, v, e[3])) return; const a = [v.x, v.y, v.z], h0 = v.h, d = wrap(Math.atan2(t.x - v.x, t.z - v.z) - h0); v.mv = 1; await tween(.55, k => { v.x = a[0] + (t.x - a[0]) * k; v.y = a[1] + (t.y + .3 - a[1]) * k; v.z = a[2] + (t.z - a[2]) * k; v.h = h0 + d * Math.min(1, k * 2); v.g.scale.setScalar(1 - .75 * k * k); }); if (G !== g) return; B.kill(v.id); const T0 = R.byId(g.S, t.id); t.car = T0 && T0.car || t.car; t.sh = .05; snd('orden', .8); B.rings(); await wait(.15); }
    else if (e[0] === 'baja' && v) { const u = R.byId(g.S, e[2]) || null, o = B.sitio(e[3]), T0 = R.byId(g.S, v.id); v.car = T0 && T0.car || null; if (!u || B.u.has(u.id)) continue; if (u.s !== g.me && look(o.x, o.z, true)) await wait(.35); if (G !== g) return; const n = B.make(u), a = [v.x, v.y, v.z], y = B.py(e[3], u.k); Object.assign(n, { x: a[0], y: a[1], z: a[2], p: e[3], mv: 1, h: Math.atan2(o.x - v.x, o.z - v.z) }); n.g.scale.setScalar(.25); B.u.set(u.id, n); snd(u.k === 'soldado' ? 'pasos' : 'motor', u.s === g.me ? 1 : .6); await tween(.8, k => { const q = k * k * (3 - 2 * k); n.x = a[0] + (o.x - a[0]) * q; n.y = a[1] + (y - a[1]) * Math.min(1, q * 1.6); n.z = a[2] + (o.z - a[2]) * q; n.g.scale.setScalar(Math.min(1, .25 + k * 1.3)); }); if (G !== g) return; n.g.scale.setScalar(1); n.mv = 0; B.rings(); await wait(.15); }
    else if (e[0] === 'ataca' && v) { const t = B.u.get(e[2]); if (!t) continue; look((v.x + t.x) / 2, (v.z + t.z) / 2, true); await wait(.4); if (G !== g) return;
      const quita = (o, n) => { o.hp -= n; pop(o, '−' + n, o.s === g.me ? '#ff8a70' : '#ffe08a'); o.sh = .16; }; if (save.esc) { await combat(g, v, t, e); if (G !== g) return; if (e[3]) quita(t, e[3]); if (e[4]) quita(v, e[4]); await wait(.7); continue; }
      await volley(v, t); if (G !== g) return; if (e[3]) { quita(t, e[3]); snd('impacto'); } if (e[4]) { await wait(.6); await volley(t, v); if (G !== g) return; quita(v, e[4]); snd('impacto'); } await wait(.7); v.tt = t.tt = 0; }
    else if (e[0] === 'muere' && v) { const k = v.k === 'soldado' ? .5 : v.k === 'destructor' || v.k === 'bunker' ? 1.5 : .95; B.fx.boom(v.x, v.y, v.z, k); if (k > .5) { cam.shake = .5 * k; setTimeout(() => B && B.fx.boom(v.x + .5, v.y + .2, v.z - .3, k * .7), 160); } snd('explosion', k > .5 ? 1 : .5); B.kill(v.id); B.rings(); say((e[4] === g.me ? 'Perdiste: ' : 'Destruiste: ') + U[e[3]].n + (e[5] ? ' con lo que llevaba' : ''), e[4] === g.me ? 'bad' : 'ok'); await wait(.9); }
    else if (e[0] === 'bomba') { const o = C(e[1]); look(o.x, o.z, true); snd('alarma'); for (let i = 0; i < 3; i++) { B.fx.ring(o.x, o.z, 4.6, '#ff4a2a', .5); await wait(.4); } if (G !== g) return; const s = 1 - R.mover(g.S), p = B.make({ s, k: 'avion', id: 0, p: e[1], hp: 10 }); p.g.scale.setScalar(1.35); snd('avion'); let hit = 0; await tween(1.7, k => { p.g.position.set(o.x - 26 + k * 52, 6, o.z + 9 - k * 18); p.g.rotation.set(0, Math.atan2(52, -18), 0); if (k > .46 && !hit) { hit = 1; [[0, 0], ...o.n.map(i => [C(i).x - o.x, C(i).z - o.z])].forEach(([x, z], i) => setTimeout(() => { if (B) { B.fx.boom(o.x + x * .7, .2, o.z + z * .7, .9); snd('explosion'); cam.shake = .8; } }, i * 80)); } }); if (G !== g) return; B.g.remove(p.g); for (const [id, d] of e[2]) { const t = B.u.get(id); if (t) { t.hp -= Math.min(t.hp, d); pop(t, '−' + d, t.s === g.me ? '#ff8a70' : '#ffe08a'); } } await wait(.9); }
    else if (e[0] === 'llega') { // sale del edificio y rueda hasta la casilla de al lado
      const u = R.byId(g.S, e[1]) || null; if (!u || B.u.has(u.id)) continue; const n = B.make(u), o = C(e[2]), y = B.py(e[2], u.k), d = e[3] != null ? C(e[3]) : null, a = d ? [d.x, U[u.k].med === 'aire' ? B.y(d.x, d.z) + .4 : B.py(e[3], u.k), d.z] : [o.x, y, o.z];
      Object.assign(n, { x: a[0], y: a[1], z: a[2], p: e[2], mv: d ? 1 : 0 }); if (d) n.h = Math.atan2(o.x - d.x, o.z - d.z); n.g.scale.setScalar(.2); B.u.set(u.id, n); if (u.s !== g.me) { look(o.x, o.z, true); await wait(.35); if (G !== g) return; }
      snd(!d ? 'orden' : u.k === 'soldado' ? 'pasos' : U[u.k].med === 'agua' ? 'remo' : u.k === 'avion' ? 'avion' : 'motor', u.s === g.me ? 1 : .6, u.k === 'helicoptero' ? 1.5 : 1);
      await tween(d ? 1.15 : .4, k => { const q = k * k * (3 - 2 * k); n.x = a[0] + (o.x - a[0]) * q; n.y = a[1] + (y - a[1]) * q; n.z = a[2] + (o.z - a[2]) * q; n.g.scale.setScalar(d ? Math.min(1, .3 + k * 1.5) : .2 + .8 * k); }); if (G !== g) return; n.g.scale.setScalar(1); n.mv = 0; B.rings(); await wait(.15); }
    else if (e[0] === 'captura' || e[0] === 'inicia') { const o = C(e[1]), f = B.flags.get(e[1]), done = e[0] === 'captura', mio = e[2] === g.me, t = T[o.t].n; { if (look(o.x, o.z, true)) await wait(.5); say(done ? (mio ? t + ' capturado: +40 por ronda' : 'El rival capturó: ' + t) : mio ? t + ' a medias: quédate un turno más' : 'El rival está capturando: ' + t, done ? mio ? 'ok' : 'bad' : mio ? '' : 'bad'); if (done) snd(mio ? 'captura' : 'pierde'); } if (G !== g) return; const y0 = f.f.position.y; if (done) { B.tint(e[1], B.col[e[2]]); B.fx.ring(o.x, o.z, 3.2, B.col[e[2]], .9); } await tween(.7, k => { f.f.position.y = done ? f.y + 1.1 + 1.5 * k : y0 + (f.y + 1.3 - y0) * k; }); await wait(.9); }
    else if (e[0] === 'repara' && v) { v.hp = Math.min(10, v.hp + 2); pop(v, '+2', '#9be39a'); }
    else if (e[0] === 'renta' && e[1] === g.me && e[2]) say('+' + e[2] + ' de fondos', 'ok'); else if (e[0] === 'oleada') { snd('alarma'); await cinta('Refuerzos enemigos', 'Llegaron más tropas del rival', 'rival', 1.8); }
  }
}

// ---------- Avisos: uno a la vez, con tiempo para leerlos ----------
const avisos = []; let avT = 0;
function say(t, c = '') { if (!G) return; avisos.push([t, c]); if (avisos.length > 4) avisos.shift(); }
function avisar(dt) { avT -= dt; const L = $('log'); for (const s of [...L.children]) { s.v -= dt; if (s.v < .3) s.className += ' sale'; if (s.v <= 0) s.remove(); } if (avT > 0 || !avisos.length) return; const [t, c] = avisos.shift(), s = document.createElement('span'); s.textContent = t; s.className = c; s.v = 4.4; L.prepend(s); while (L.children.length > 2) L.lastChild.remove(); avT = 1.1; }
let ciT = 0; function cinta(t, x, c, s) { const e = $('cinta'), n = ++ciT; e.className = c; e.innerHTML = `<b>${t}</b><span>${x}</span>`; e.hidden = false; void e.offsetWidth; e.classList.add('va'); return s ? wait(s).then(() => { if (ciT === n) e.hidden = true; }) : Promise.resolve(); }
function fase(r) { const a = $('app'); a.dataset.f = r; for (const l of $('pasos').children) l.className = l.dataset.p === r ? 'on' : r === 'a' && l.dataset.p === 'm' || r === 'e' ? l.dataset.p === 'e' ? 'on' : 'ya' : ''; if (r === 'e') { for (const l of $('pasos').children) l.className = l.dataset.p === 'e' ? 'on' : 'ya'; } }

// ---------- Marcas de alcance ----------
function peligro(S, me) { // casillas donde el rival podría pegar en su próximo ataque
  const z = new Set(); for (const u of S.units) { if (u.s === me || !U[u.k].r[1]) continue; const [a, b] = U[u.k].r, r = U[u.k].quieta || !U[u.k].mov ? [u.p] : R.reach(S, { ...u }).keys(); for (const p of r) for (const o of S.M.cells) { const d = R.hd(S.M, p, o.i); if (d >= a && d <= b) z.add(o.i); } } return z;
}
function mejor(S, u, t, RR) { let b = null, bv = -1e9; for (const [p, [c]] of RR) { if (!R.canStop(S, u, p) || (U[u.k].quieta && p !== u.p) || !R.inRange(S, u, t, p)) continue; const v = (U[u.k].med === 'aire' ? 0 : T[S.M.cells[p].t].def) + (R.hd(S.M, p, t.p) > 1 ? 35 : 0) - c * .8; if (v > bv) { bv = v; b = p; } } return b; }
function marks() {
  const g = G; if (!B) return; ['mov', 'bor', 'ris', 'atk', 'sel', 'rng', 'sub'].forEach(n => B.mark(n)); g.prev = null; g.R = null; g.ir = null; g.sub = null; if (!g.role) return; const S = g.S;
  if (g.baja) { const t = R.byId(S, g.baja[0]), l = R.bajadas(S, t, g.baja[1]); B.mark('sel', [t.p], '#ffffff', 1, .62, .8); B.mark('mov', l, '#4fc63f', .5, 0, .88); B.mark('bor', l, '#dcffd0', .95, .81, .9); return; }
  if (g.bomb) { B.mark('atk', S.units.filter(u => u.s !== g.me && U[u.k].med !== 'aire').map(u => u.p), '#ff4a2a', .5); return; }
  const u = g.sel != null && R.byId(S, g.sel); if (!u) { if (g.role === 'a') B.mark('sel', S.units.filter(o => o.s === g.me && shots(S, o).length).map(o => o.p), '#ff6a4a', .95, .68, .8); else B.mark('sel', S.units.filter(o => o.s === g.me && !o.mv && U[o.k].mov).map(o => o.p), '#6cc4ff', .95, .68, .8); return; }
  B.mark('sel', [u.p], '#ffffff', 1, .62, .8);
  if (u.s !== g.me) { const r = U[u.k].mov ? R.reach(S, { ...u }) : new Map([[u.p]]), z = new Set(), [a, b] = U[u.k].r; for (const [p] of r) { if (U[u.k].quieta && p !== u.p) continue; for (const o of S.M.cells) { const d = R.hd(S.M, p, o.i); if (b && d >= a && d <= b) z.add(o.i); } } z.delete(u.p); B.mark('rng', [...z], '#ff5a3c', .28); return; }
  if (g.role === 'm' && !u.mv) { g.sub = new Set(S.units.filter(t => t.s === g.me && R.sube(S, u, t)).map(t => t.id)); B.mark('sub', [...g.sub].map(i => R.byId(S, i).p), '#7be05c', 1, .72, .9); }
  if (g.role === 'm' && !u.mv && U[u.k].mov) { g.R = R.reach(S, u); g.pel = g.pel && g.peln === g.list.length + S.n * 100 ? g.pel : peligro(S, g.me); g.peln = g.list.length + S.n * 100; const l = [...g.R.keys()].filter(p => p !== u.p && R.canStop(S, u, p)); B.mark('mov', l, '#1583ff', .5, 0, .88); B.mark('bor', l.filter(p => !g.pel.has(p)), '#c4e9ff', .95, .83, .9); B.mark('ris', l.filter(p => g.pel.has(p)), '#ff981c', 1, .79, .9); g.ir = new Map(); for (const t of S.units) if (t.s !== g.me) { const p = mejor(S, u, t, g.R); if (p != null) g.ir.set(t.id, p); } }
  if (g.role === 'a') { g.prev = shots(S, u).map(t => [t, ...R.preview(S, u, t)]); B.mark('atk', g.prev.map(p => p[0].p), '#ff3b1f', .6, 0, .88); B.mark('bor', g.prev.map(p => p[0].p), '#ffd9c9', .95, .83, .9); const [a, b] = U[u.k].r; if (b > 1) B.mark('rng', S.M.cells.filter(o => { const d = R.hd(S.M, u.p, o.i); return d >= a && d <= b; }).map(o => o.i), '#ff8a5c', .16); }
}

// ---------- Capa 2D: fuerza, emblemas, daño previsto ----------
const F = s => `700 ${s}px "Saira Semi Condensed",sans-serif`;
function rr(x, y, w, h, r) { cx.beginPath(); cx.moveTo(x + r, y); cx.arcTo(x + w, y, x + w, y + h, r); cx.arcTo(x + w, y + h, x, y + h, r); cx.arcTo(x, y + h, x, y, r); cx.arcTo(x, y, x + w, y, r); cx.fill(); }
function mira(x, y, r, c) { cx.strokeStyle = '#14100c'; for (const [w, k] of [[6, '#14100c'], [3, c]]) { cx.lineWidth = w; cx.strokeStyle = k; cx.beginPath(); cx.arc(x, y, r, 0, 7); for (let i = 0; i < 4; i++) { const a = i * 1.5708; cx.moveTo(x + Math.cos(a) * r * .55, y + Math.sin(a) * r * .55); cx.lineTo(x + Math.cos(a) * r * 1.4, y + Math.sin(a) * r * 1.4); } cx.stroke(); } }
function draw(dt) {
  cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, H); if (!G) return; const g = G, S = g.S, k = clamp(1 / perPx() / 14, .7, 1.12), pul = .5 + .5 * Math.sin(g.t * 3.4), obj = S.goal.k === 'eliminar' ? [] : metas(g); cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.lineJoin = 'round';
  // emblemas de edificios: se vuelven transparentes si detrás hay una tropa
  const tropas = [...B.u.values()].map(v => [...scr(v.x, v.y + .8, v.z), v.p]);
  for (const [i, f] of B.flags) {
    const o = S.M.cells[i], w = S.own[i], occ = R.unitAt(S, i), a = scr(o.x - SX * .4, f.top + (occ ? .7 : .35), o.z - CX * .4), x = a[0], y = a[1]; if (x < -40 || x > W + 40 || y < -40 || y > H + 40) continue; const r = 14.5 * k, c = w === 0 || w === 1 ? B.col[w] : TAB.NEUTRO, meta = obj.includes(i); cx.globalAlpha = tropas.some(t => t[2] !== i && Math.abs(t[0] - x) < r + 13 && Math.abs(t[1] - y) < r + 13) ? .28 : 1;
    if (meta) { cx.strokeStyle = `rgba(255,205,70,${.35 + .6 * pul})`; cx.lineWidth = 4; cx.beginPath(); cx.arc(x, y, r + 5 + pul * 4, 0, 7); cx.stroke(); }
    cx.fillStyle = '#171a14'; cx.beginPath(); cx.arc(x, y, r + 2.5, 0, 7); cx.moveTo(x - 6 * k, y + r); cx.lineTo(x, y + r + 9 * k); cx.lineTo(x + 6 * k, y + r); cx.fill(); cx.fillStyle = c; cx.beginPath(); cx.arc(x, y, r, 0, 7); cx.fill(); cx.save(); cx.translate(x, y); cx.scale(k * .92, k * .92); cx.translate(-12, -12); cx.fillStyle = '#171a14'; cx.fill(EI[S.goal.k === 'resistir' && i === S.goal.p || S.M.key === 'serena' && o.c === 12 && o.r === 10 ? 'faro' : o.t], 'evenodd'); cx.restore();
    if (S.cap[i]) { const u = R.byId(S, S.cap[i]); cx.strokeStyle = u ? B.col[u.s] : '#fff'; cx.lineWidth = 5; cx.beginPath(); cx.arc(x, y, r + 1, -1.57, 1.57); cx.stroke(); }
    if (g.role === 'm' && w === g.me && T[o.t].hace && T[o.t].hace.some(n => !R.why(S, g.me, n, i))) { cx.fillStyle = '#171a14'; cx.beginPath(); cx.arc(x + r * .95, y - r * .8, 9, 0, 7); cx.fill(); cx.fillStyle = '#8be07a'; cx.beginPath(); cx.arc(x + r * .95, y - r * .8, 7.4, 0, 7); cx.fill(); cx.fillStyle = '#171a14'; cx.fillRect(x + r * .95 - 4, y - r * .8 - 1.2, 8, 2.4); cx.fillRect(x + r * .95 - 1.2, y - r * .8 - 4, 2.4, 8); }
    if (cam.s < 13.5 && !occ && (meta || w === -1)) { cx.font = F(14); const n = S.goal.k === 'resistir' && i === S.goal.p ? 'Faro' : T[o.t].n; cx.lineWidth = 4; cx.strokeStyle = '#171a14'; cx.strokeText(n, x, y - r - 11); cx.fillStyle = '#fff6dc'; cx.fillText(n, x, y - r - 11); }
  }
  cx.globalAlpha = 1;
  // fuerza de cada unidad
  for (const v of B.u.values()) { const u = R.byId(S, v.id), a = placa(v), x = Math.round(a[0]), y = Math.round(a[1]); if (x < -30 || x > W + 30 || y < -30 || y > H + 30) continue; const listo = u && u.s === g.me && (g.role === 'm' ? u.mv || !U[u.k].mov : g.role === 'a' ? !shots(S, u).length : false);
    const w = (v.hp > 9 ? 27 : 23) * k, h = 21 * k; cx.fillStyle = '#171a14'; rr(x - w / 2 - 2, y - h / 2 - 2, w + 4, h + 4, 5); cx.fillStyle = listo ? '#8d8f82' : B.col[v.s]; rr(x - w / 2, y - h / 2, w, h, 4); cx.fillStyle = '#171a14'; cx.font = F(17 * k); cx.fillText(Math.max(0, v.hp), x, y + 1); if (v.car && v.car.length) v.car.forEach((q, i) => { const X = x + w / 2 + 14 * k + i * 27 * k; cx.fillStyle = '#171a14'; rr(X - 14 * k, y - h / 2 - 2, 28 * k, h + 4, 5); cx.fillStyle = '#fff6dc'; rr(X - 12 * k, y - h / 2, 24 * k, h, 4); cx.save(); cx.translate(X - 10.5 * k, y - 8 * k); cx.scale(k * .66, k * .66); cx.fillStyle = '#171a14'; cx.fill(P2[q.k]); cx.restore(); });
    if (g.sub && g.sub.has(v.id)) { const b = scr(v.x, v.y + 2.1, v.z), yy = b[1] - 12 - pul * 4; cx.font = F(17); cx.fillStyle = '#171a14'; rr(b[0] - 28, yy - 13, 56, 25, 6); cx.fillStyle = '#9bee7c'; rr(b[0] - 26, yy - 11, 52, 21, 5); cx.fillStyle = '#171a14'; cx.fillText('Subir', b[0], yy + 1); }
    if (u && u.xp) { cx.fillStyle = '#ffe08a'; for (let i = 0; i < Math.min(3, u.xp); i++) { cx.beginPath(); cx.arc(x - 5 + i * 5, y - h / 2 - 5, 2.2, 0, 7); cx.fill(); } }
    if (g.role && u && u.s === g.me && !listo && !v.mv && g.sel !== u.id) { const b = scr(v.x, v.y + 2.5, v.z), yy = b[1] - 6 - pul * 5; cx.fillStyle = '#171a14'; cx.beginPath(); cx.moveTo(b[0] - 10, yy - 11); cx.lineTo(b[0] + 10, yy - 11); cx.lineTo(b[0], yy + 3); cx.fill(); cx.fillStyle = g.role === 'm' ? '#6cc4ff' : '#ff6a4a'; cx.beginPath(); cx.moveTo(b[0] - 7, yy - 9.500); cx.lineTo(b[0] + 7, yy - 9.500); cx.lineTo(b[0], yy); cx.fill(); } }
  // fase de mover: a quién podrías alcanzar; planes ya hechos
  if (g.ir) for (const id of g.ir.keys()) { const v = B.u.get(id); if (v) { const a = scr(v.x, v.y + 1, v.z); mira(a[0], a[1], 13 + pul * 2, '#ff6a4a'); const s = R.byId(S, g.sel), t = R.byId(S, id); if (s && t) { const d = Math.min(t.hp, R.damage(S, s, t, g.ir.get(id))), x = a[0], y = a[1] - 27, c = d >= t.hp || d >= 6 ? '#8be07a' : d >= 3 ? '#ffd24a' : '#ff9a86'; cx.font = F(19); cx.fillStyle = '#171a14'; rr(x - 17, y - 12, 34, 23, 4); cx.fillStyle = c; cx.fillText('−' + d, x, y + 1); } } }
  for (const [a, b] of g.plan) { const v = B.u.get(a), t = B.u.get(b); if (!v || !t || !g.role || v.mv) continue; const p = scr(v.x, v.y + .8, v.z), z = scr(t.x, t.y + .8, t.z); cx.strokeStyle = '#ff6a4a'; cx.lineWidth = 3; cx.setLineDash([8, 7]); cx.lineDashOffset = -g.t * 22; cx.beginPath(); cx.moveTo(p[0], p[1]); cx.lineTo(z[0], z[1]); cx.stroke(); cx.setLineDash([]); }
  if (g.prev) { // carteles de daño: se apartan entre sí y nunca se salen de la pantalla
    const cajas = [], L = g.prev.map(([t, d, c]) => { const v = B.u.get(t.id); if (!v) return null; const m = scr(v.x, v.y + .9, v.z); mira(m[0], m[1], 14 + pul * 2, '#ffd24a'); return { m, s: d >= t.hp ? 'Lo destruyes' : 'Le quitas ' + d, s2: c ? 'Te quita ' + c : 'No responde' }; }).filter(Boolean).sort((a, b) => b.m[1] - a.m[1]);
    for (const o of L) { cx.font = F(20); const w = Math.max(cx.measureText(o.s).width, 84) + 20, h = 46, x = clamp(o.m[0], w / 2 + 9, W - w / 2 - 9); let y = o.m[1] - 30; for (let i = 0; i < 8; i++) { const q = cajas.find(b => Math.abs(b.x - x) < (b.w + w) / 2 + 3 && Math.abs(b.y - y) < h + 5); if (!q) break; y = q.y - h - 6; } cajas.push({ x, y, w }); Object.assign(o, { x, y, w, h }); if (o.m[1] - y > 40) { cx.strokeStyle = '#fff6dc'; cx.lineWidth = 2.5; cx.beginPath(); cx.moveTo(x, y); cx.lineTo(o.m[0], o.m[1] - 15); cx.stroke(); } }
    for (const { x, y, w, h, s, s2 } of L) { cx.font = F(20); cx.fillStyle = '#171a14'; rr(x - w / 2 - 2, y - h - 2, w + 4, h + 4, 5); cx.fillStyle = '#fff6dc'; rr(x - w / 2, y - h, w, h, 4); cx.fillStyle = '#a32512'; cx.fillText(s, x, y - h + 15); cx.fillStyle = '#2c3029'; cx.font = F(15); cx.fillText(s2, x, y - 12); }
  }
  // flechas hacia el objetivo cuando queda fuera de la pantalla
  if (g.role) { const L = obj.map(p => { const o = S.M.cells[p]; return scr(o.x, 1, o.z); }), x0 = 26, x1 = W - 26, y0 = 150, y1 = H - 250, fuera = L.filter(a => a[0] < x0 || a[0] > x1 || a[1] < y0 || a[1] > y1), cxx = W / 2, cy = (y0 + y1) / 2; if (fuera.length === L.length) fuera.sort((a, b) => Math.hypot(a[0] - cxx, a[1] - cy) - Math.hypot(b[0] - cxx, b[1] - cy)).slice(0, 2).forEach(a => { const an = Math.atan2(a[1] - cy, a[0] - cxx), x = clamp(a[0], x0, x1), y = clamp(a[1], y0, y1); cx.save(); cx.translate(x, y); cx.rotate(an); for (const [s, c] of [[1.35, '#171a14'], [1, '#ffcd46']]) { cx.fillStyle = c; cx.beginPath(); cx.moveTo(15 * s, 0); cx.lineTo(-9 * s, -11 * s); cx.lineTo(-4 * s, 0); cx.lineTo(-9 * s, 11 * s); cx.fill(); } cx.restore(); }); }
  pops = pops.filter(p => (p.a += dt) < 1.9); for (const p of pops) { const a = scr(p.x, p.y + p.a * 1.1, p.z); cx.globalAlpha = Math.min(1, (1.9 - p.a) * 2.4); cx.font = F(30); cx.lineWidth = 6; cx.strokeStyle = '#171a14'; cx.strokeText(p.t, a[0], a[1]); cx.fillStyle = p.c; cx.fillText(p.t, a[0], a[1]); cx.globalAlpha = 1; }
}

// ---------- Ciclo ----------
let pt = performance.now(), slow = 0, fr = 0;
// si el celular va lento: primero quita los contornos del paisaje, después baja la definición
let pobre = false, ciego = false; // ciego: no dibuja, para las pruebas automáticas
function lento(dt) { if (++fr <= 60) return; slow = slow * .97 + dt * .03; if (slow < .034 || q <= .55) return; if (!pobre) pobre = true; else { q = Math.max(.55, q - .15); size(); if (q < .7) ren.shadowMap.type = T3.BasicShadowMap; } slow = .02; fr = 0; }
// con el tablero quieto se dibuja un cuadro sí y uno no, y las sombras uno de cada tres: gasta menos batería
let par = 0, acum = 0; const quieto = () => !tm.length && !pts.size && Math.abs(cam.tx - cam.x) + Math.abs(cam.tz - cam.z) + Math.abs(cam.ts - cam.s) < .02 && cam.shake <= 0;
function loop(n) {
  requestAnimationFrame(loop); const dt = Math.min(.08, Math.max(.001, (n - pt) / 1000)); pt = n; const tapado = !ui.hidden && ui.className === 'panel'; if (!G) { if (PT && !tapado) { PT.update(dt); MOD.tinta.k.value = 1.15; ren.shadowMap.needsUpdate = par++ % 3 === 0; ren.render(PT.scene, PT.cam); lento(dt); } return; } G.t += dt; avisar(dt); if (!tapado) lento(dt); par++;
  const v = [.7, 1, 1.7][save.vel] * turbo; if (BT) { if (BT.update(dt * v)) endScene(); else if (tapado) return; else { MOD.tinta.k.value = 1.15; ren.shadowMap.needsUpdate = true; ren.render(BT.scene, BT.cam); cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, ov.width, ov.height); return; } if (!G) return; }
  const d = dt * v * spd, cur = tm; tm = []; const keepT = []; for (const t of cur) { t.t -= d; if (t.f) t.f(Math.min(1, 1 - Math.max(0, t.t) / t.d)); if (t.t <= 0) t.r(); else keepT.push(t); } tm = keepT.concat(tm); if (!B) return;
  if (G.net || G.dos) { cuenta(G); if (!G) return; }
  acum += d; const calma = quieto(); if (calma && dt < .022 && par % 2) return; placeCam(dt); B.recorta(cam.x, cam.z, cam.s, cam.s * H / W, pobre); B.update(Math.min(.1, acum)); acum = 0; B.sun.target.position.set(cam.x, 0, cam.z); B.sun.position.set(cam.x + B.L.sd[0], B.L.sd[1], cam.z + B.L.sd[2]); if (tapado) return; if (!ciego) { ren.shadowMap.needsUpdate = !calma || par % 4 === 0; ren.render(scene, camera); } draw(dt);
}

// ---------- Reloj del duelo ----------
// Un minuto por fase para cada jugador. Cuenta tiempo real, aunque el juego quede en segundo plano, y se detiene mientras se ve una batalla propia.
const MIN = 60, mmss = s => { const n = Math.max(0, Math.ceil(s)); return (n / 60 | 0) + ':' + String(n % 60).padStart(2, '0'); };
function cuenta(g) {
  const now = Date.now(), d = Math.max(0, (now - (g.tic || now)) / 1000); g.tic = now; const run = !!g.role && !BT && (!!g.net || ui.hidden); if (run) g.left -= g.net ? d : Math.min(d, .5);
  if (g.net) { const c = g.S.n + '|' + (g.role ? 1 : 0) + (run ? 1 : 0); if (g.role && c !== g.corre && On.ch) On.ch.presence({ t: [On.match, g.S.n, Math.max(0, Math.round(g.left * 10) / 10), run ? 1 : 0] }); g.corre = c; }
  const o = On.d || {}; if (g.net && !g.S.over && o.k === On.match && o.tw === On.match) g.tarde = 1;
  if (run && !g.busy && g.done && (g.left <= 0 || g.tarde)) { $('buy').hidden = true; if (!g.tarde) say('Se acabó tu tiempo', 'bad'); g.done(); }
  if (run && g.left <= 10 && g.aviso !== Math.ceil(g.left) && g.left > 0) { g.aviso = Math.ceil(g.left); snd('toque'); }
  relojes(g);
}
// lo que le queda al rival, según lo que avisa su celular
function delRival(g) {
  const d = On.d || {}, n = g.S.n; if (d.k !== On.match) return [MIN, 0]; if (d.n === n || d.pn === n) return [0, 2]; const t = d.t; if (!Array.isArray(t) || t[0] !== On.match || t[1] !== n || !(t[2] >= 0)) return [MIN, 0];
  const k = t.join(); if (g.rt !== k) { g.rt = k; g.rd = Date.now(); } return [Math.min(MIN, t[3] ? t[2] - (Date.now() - g.rd) / 1000 : t[2]), 1];
}
// estado de cada reloj: 0 por empezar, 1 corriendo, 2 listo
function relojes(g) {
  const yo = [g.role ? g.left : MIN, g.role ? 1 : g.waiting ? 2 : 0], L = g.net ? [yo, delRival(g)] : g.me ? [[MIN, 0], yo] : [yo, [MIN, 0]], key = L.map(([t, e]) => (e === 2 ? 'x' : Math.ceil(t)) + '.' + e).join(); if (key === g.rk) return; g.rk = key;
  ['ra', 'rb'].forEach((id, i) => { const [t, e] = L[i], c = $(id); c.className = 'rl' + (e === 1 ? ' va' : '') + (e === 1 && t <= 10 ? ' poco' : ''); c.querySelector('b').textContent = e === 2 ? 'Listo' : mmss(t); c.querySelector('i').style.width = (e === 2 ? 0 : Math.max(0, Math.min(1, t / MIN)) * 100) + '%'; });
}

// ---------- Interfaz ----------
const X = '<button class="eq" data-x="cerrar" aria-label="Cerrar"><svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19"/></svg></button>';
const alc = k => U[k].r[0] === U[k].r[1] ? U[k].r[1] : U[k].r.join(' a '), fza = k => [['Tierra', 'tanque', 'soldado'], ['Aire', 'helicoptero', 'avion'], ['Mar', 'lancha', 'destructor']].map(([n, a, b]) => { const v = Math.round((DMG[k][a] + DMG[k][b]) / 2) || 0; return `<em>${n}<u>${'<s></s>'.repeat(Math.min(5, Math.ceil(v / 2)))}${'<i></i>'.repeat(5 - Math.min(5, Math.ceil(v / 2)))}</u></em>`; }).join('');
const pips = (a, n) => '<u class="pip">' + '<s></s>'.repeat(Math.min(a, n)) + '<i></i>'.repeat(Math.max(0, n - a)) + '</u>';
function goal() {
  const g = G, S = g.S, a = S.goal, rd = R.round(S), own = s => S.own.filter(o => o === s).length; $('fondos').textContent = S.cash[g.me];
  const rl = g.net || g.dos; $('rel').hidden = !rl; $('orden').hidden = !!rl; if (rl) { $('marca').innerHTML = `Edificios ${own(g.dos ? 0 : g.me)} a ${own(g.dos ? 1 : 1 - g.me)}<br>Ronda ${Math.min(rd, a.T || 99)} de ${a.T}`; [['ra', g.dos ? 0 : g.me, g.dos ? 'Jugador 1' : 'Tú'], ['rb', g.dos ? 1 : 1 - g.me, g.dos ? 'Jugador 2' : (On.g || {}).n || 'Rival']].forEach(([id, s, n]) => { const c = $(id); c.style.setProperty('--c', B.col[s]); c.querySelector('span').textContent = n; }); relojes(g); return; }
  $('ronda').textContent = `Ronda ${Math.min(rd, a.T || 99)}${a.T ? ' de ' + a.T : ''}`;
  $('meta').innerHTML = a.k === 'tomar' ? (() => { const n = S.M.cells.filter(o => o.t === 'c' && S.own[o.i] === g.me).length; return `Captura depósitos ${pips(n, a.c)}`; })() : a.k === 'eliminar' ? `Destruye ${S.units.filter(u => u.s !== g.me).length} enemigos` : a.k === 'resistir' ? 'Conserva el faro' : a.k === 'escolta' ? (() => { const c = S.units.find(u => u.k === 'convoy'); return c ? `Convoy: faltan ${Math.max(0, R.hd(S.M, c.p, a.p) - 1)} casillas` : 'Convoy perdido'; })() : a.k === 'fortin' ? (() => { const c = S.units.find(u => u.k === 'bunker'); return `Fortín ${pips(c ? c.hp : 0, 10)}`; })() : `Toma el cuartel. Edificios ${own(g.me)} a ${own(1 - g.me)}`;
}
const nom = L => L.map(o => U[o].n.toLowerCase()).join(', '), gana = k => BUY.filter(o => o !== k && DMG[k][o] >= 7).sort((a, b) => DMG[k][b] - DMG[k][a]).slice(0, 3);
// a quién le gana y con qué se le gana; en un enemigo, la segunda línea dice con qué atacarlo
const carga = k => k === 'barcaza' ? 'hasta 2 tropas de tierra' : 'una tropa de soldados';
const duelo = (k, foe, only) => { const w = gana(k), l = nom(R.debil(k, foe && only) || []) || nom(R.debil(k)), f = w.length ? `<b>Fuerte contra</b> ${nom(w)}` : k === 'soldado' ? '<b>Captura edificios</b>' : U[k].lleva && !U[k].r[1] ? `<b>Lleva</b> ${carga(k)}` : k === 'convoy' ? '<b>No ataca</b>' : k === 'transporte' ? `<b>Lleva</b> ${carga(k)}` : '<b>Se defiende de todo</b>'; return foe ? `<span class="ata"><b>Atácalo con</b> ${l}</span><span class="deb">${f}</span>` : `<span class="fue">${f}</span><span class="deb"><b>Débil contra</b> ${l}</span>`; };
let riel = '';
function hud() {
  const g = G; if (!g) return; goal(); const S = g.S, u = g.sel != null && R.byId(S, g.sel), my = S.units.filter(o => o.s === g.me), pend = o => g.role === 'm' ? !o.mv && U[o.k].mov : g.role === 'a' ? shots(S, o).length : 0, left = g.role ? my.filter(pend).length : 0;
  // riel de unidades: las que faltan por actuar van primero
  const L = my.slice().sort((a, b) => (pend(b) ? 1 : 0) - (pend(a) ? 1 : 0) || a.id - b.id), ene = u && u.s !== g.me ? R.debil(u.k, S.only) : [], key = L.map(o => [o.id, o.hp, pend(o) ? 1 : 0, (o.car || []).length, g.sel === o.id, ene.includes(o.k)].join()).join('|') + g.role; if (key !== riel) { riel = key; $('riel').innerHTML = L.map(o => `<button data-u="${o.id}" class="${pend(o) ? 'falta' : 'ya'}${g.sel === o.id ? ' sel' : ''}${ene.includes(o.k) ? ' bien' : ''}" aria-label="${U[o.k].n}, fuerza ${o.hp}${o.car && o.car.length ? ', lleva ' + (R.suma(o, () => 1) - 1) : ''}">${foto(S.fac[g.me], o.k)}${o.car && o.car.length ? `<em>+${R.suma(o, () => 1) - 1}</em>` : ''}<b>${o.hp}</b></button>`).join(''); }
  let h = ''; if (u) { const t = S.M.cells[u.p].t, m = u.s === g.me, av = m && g.role === 'a' && !shots(S, u).length ? (U[u.k].quieta && u.mv ? 'Se movió: no dispara este turno' : 'Sin blancos a su alcance') : m && g.role === 'm' && u.mv ? 'Ya se movió' : ''; h = !save.dat || g.corta ? `<div class="mini"><strong>${U[u.k].n}<i>${pips(u.hp, 10)}</i></strong><button class="ver" data-x="ver">Ver datos</button>${m ? `<span class="deb">${av || `<b>Débil contra</b> ${nom(R.debil(u.k))}`}</span>` : `<span class="ata"><b>Atácalo con</b> ${nom(R.debil(u.k, S.only) || []) || nom(R.debil(u.k))}</span>`}</div>` : `${X}${foto(S.fac[u.s], u.k)}<div><strong>${U[u.k].n}<i>${pips(u.hp, 10)}</i></strong><span>${av || R.nomT(S.M, u.p) + (m && g.role === 'm' && S.own[u.p] === g.me && T[t].hace ? ', tócala otra vez para producir' : T[t].def && U[u.k].med !== 'aire' ? ', protege ' + T[t].def + '%' : '')}</span>${duelo(u.k, !m, S.only)}</div><div class="dat"><em>Mueve <b>${Math.floor(U[u.k].mov / 2)}</b></em><em>Alcance <b>${U[u.k].r[1] ? alc(u.k) : 'no'}</b></em>${U[u.k].r[1] ? fza(u.k) : ''}</div>`; if (m && u.car && u.car.length) h += `${m && u.car && u.car.length ? `<div class="car">${u.car.map((c, i) => `<button data-d="${i}" class="${g.baja && g.baja[1] === i ? 'on' : ''}" ${g.role === 'm' && !g.busy && R.bajadas(S, u, i).length ? '' : 'disabled'}>${foto(S.fac[u.s], c.k)}<span>Bajar ${U[c.k].n.toLowerCase()}<small>${g.baja && g.baja[1] === i ? 'Toca una casilla verde' : 'Fuerza ' + c.hp + (c.car && c.car.length ? ', con ' + c.car.map(d => U[d.k].n.toLowerCase()).join(' y ') : '')}</small></span></button>`).join('')}</div>` : ''}`; }
  else if (g.cell != null) { const o = S.M.cells[g.cell], w = S.own[g.cell], ed = EDIF.includes(o.t); h = `${X}<div><strong>${R.nomT(S.M, g.cell)}</strong><span>${ed ? (w === g.me ? 'Es tuyo. Da 40 de fondos por ronda y repara 2 puntos.' : (w === 1 - g.me ? 'Es del rival.' : 'No tiene dueño.') + ' Captúralo: un soldado termina aquí dos turnos seguidos.') : o.t === 'v' || o.t === 'l' ? 'Solo se cruza por el aire.' : o.t === 'a' ? 'Los barcos pasan más lento.' : T[o.t].def ? 'Protege ' + T[o.t].def + '%' : 'Sin protección'}</span>${T[o.t].hace ? `<span>Produce: ${T[o.t].hace.map(k => U[k].n.toLowerCase()).join(', ')}</span>` : ''}</div>`; }
  $('info').innerHTML = h; $('info').hidden = !h || !$('buy').hidden; const f = $('fin'); f.disabled = (!g.role || g.busy) && !g.recla; f.innerHTML = g.recla ? 'Ganar por tiempo<small>El rival no responde</small>' : g.role === 'm' ? `Pasar a atacar<small>${left ? left + ' sin mover' : 'Todos se movieron'}</small>` : g.role === 'a' ? (g.seguro ? `Sí, terminar<small>${left > 1 ? left : 'Una'} sin disparar</small>` : `Terminar turno<small>${left ? left + (left > 1 ? ' aún pueden disparar' : ' aún puede disparar') : 'Nadie más puede disparar'}</small>`) : g.waiting ? 'Esperando al rival' : $('app').dataset.f === 'e' ? 'Turno del rival<small>Toca el mapa para acelerar</small>' : 'Un momento'; f.className = g.role && !left ? 'listo' : '';
  $('desh').hidden = g.role === 'a'; $('desh').disabled = g.role !== 'm' || !g.list.length || g.busy; $('bomb').hidden = !S.bomb[g.me] || g.role !== 'a'; $('bomb').disabled = S.cd[g.me] > 0; $('bomb').classList.toggle('on', !!g.bomb); $('bomb').querySelector('small').textContent = S.cd[g.me] > 0 ? 'En ' + S.cd[g.me] + (S.cd[g.me] > 1 ? ' rondas' : ' ronda') : 'Bombardeo'; hint();
}
const tutor = [
  ['Toca uno de tus <b>soldados</b>: en el mapa o en las fotos de abajo.', g => g.sel != null && (R.byId(g.S, g.sel) || {}).k === 'soldado' || g.list.length],
  ['Toca una casilla <b>azul</b> para moverlo hacia un depósito, los de emblema claro. Con borde <b>naranja</b>, el rival te puede atacar ahí.', g => g.list.length || g.S.n],
  ['Mueve los demás. Cuando termines, toca <b>Pasar a atacar</b>. Si te equivocas, está Deshacer.', g => g.S.n],
  ['Para capturar un edificio, un soldado termina <b>dos turnos seguidos</b> encima.', g => g.S.n >= 4 || g.role === 'a'],
  ['Toca un enemigo con <b>mira amarilla</b> para dispararle. El cartel dice cuánto daño harás y cuánto recibirás.', g => g.hits || g.S.n >= 8],
  ['Los edificios tuyos con un <b>+</b> verde producen tropas. Tócalos en la fase de mover.', g => g.bought || g.S.n >= 14]
];
function hint() { const g = G, h = $('hint'); let t = ''; const u = g.sel != null && R.byId(g.S, g.sel); if (g.baja) t = 'Toca una casilla <b>verde</b> para bajar ahí la tropa.'; else if (g.bomb) t = 'Toca el centro del <b>bombardeo</b>. Daña esa casilla y las seis de alrededor.'; else if (g.note) t = g.note; else if (g.camp != null && CAMP[g.camp].tut && (g.tu = g.tu || 0) < tutor.length) { while (g.tu < tutor.length && tutor[g.tu][1](g)) g.tu++; t = g.role && g.tu < tutor.length ? tutor[g.tu][0] : ''; } else if (g.role === 'm' && u && u.s === g.me && u.car && u.car.length && (save.vt || 0) < 6) t = u.mv ? 'Toca <b>Bajar</b>. La tropa sale a una casilla de al lado.' : u.car.length < U[u.k].cupo ? 'Cabe <b>una tropa más</b>: tócala y luego toca el transporte. O muévelo y toca <b>Bajar</b>.' : 'Mueve el transporte y luego toca <b>Bajar</b>. La tropa sale a una casilla de al lado.'; else if (g.sub && g.sub.size && (save.vt || 0) < 6) t = 'Toca un transporte con borde <b>verde</b> para subir esta tropa.'; else if (g.role === 'm' && u && g.ir && g.ir.size && (save.vis || 0) < 4) t = 'Las miras rojas son enemigos que puedes alcanzar. El número es el daño que le harás. Toca uno y tu unidad se acomoda para atacarlo.'; else if (g.camp != null && g.S.n < 2 && !g.list.length && g.role === 'm') t = CAMP[g.camp].tip; if (g.vistos && g.vistos.has(t)) t = ''; if (h.dataset.t !== t) { h.dataset.t = t; h.innerHTML = t + X; } h.hidden = !t; }
$('fin').onclick = () => { const g = G; if (g && g.recla && g.waiting && !g.S.over) { snd('orden'); On.ch.presence({ tw: On.match }); g.S.over = { w: g.me, y: 'Al rival se le acabó el tiempo' }; return; } if (!g || !g.done || g.busy) return; if (g.role === 'a' && !g.seguro && g.S.units.some(o => o.s === g.me && shots(g.S, o).length)) { g.seguro = 1; snd('toque'); return hud(); } snd('orden'); g.done(); }; $('desh').onclick = undo; $('pausa').onclick = () => { snd('toque'); pauseMenu(); };
$('bomb').onclick = () => { if (!G || G.role !== 'a' || G.busy) return; G.bomb = !G.bomb; G.sel = null; snd('toque'); marks(); hud(); };
// la X cierra la descripción y deja la tropa elegida: queda una barra pequeña con Ver datos, y así sigue con las demás
$('info').addEventListener('click', e => { const b = e.target.closest('[data-x]'), g = G; if (!b || !g) return; snd('toque'); if (g.sel != null) { save.dat = b.dataset.x === 'ver' ? 1 : 0; g.corta = 0; keep(); } else g.cell = null; hud(); if (g.sel != null) asoma(); });
$('hint').onclick = e => { const g = G, t = $('hint').dataset.t; if (!g || !t || !e.target.closest('[data-x]')) return; (g.vistos = g.vistos || new Set()).add(t); if (/transporte|Bajar/.test(t) && !g.baja) save.vt = 9; if (/miras rojas/.test(t)) save.vis = 9; keep(); snd('toque'); hint(); };
$('info').onclick = e => { const b = e.target.closest('[data-d]'), g = G; if (!b || b.disabled || !g || g.role !== 'm' || g.busy || g.sel == null) return; const i = +b.dataset.d; g.baja = g.baja && g.baja[1] === i ? null : [g.sel, i]; snd('toque'); marks(); hud(); };
// un panel que se abre bajo el dedo no recibe ese mismo toque: solo cuentan los que empiezan en los paneles
let abajo = false; document.addEventListener('pointerdown', e => { abajo = !!e.target.closest('#bot'); }, true); $('bot').addEventListener('click', e => { if (e.detail && !abajo) { e.stopPropagation(); e.preventDefault(); } }, true);
$('riel').onclick = e => { const b = e.target.closest('[data-u]'), g = G; if (!b || !g) return; const u = R.byId(g.S, +b.dataset.u); if (!u) return; if (g.role && !g.busy) pick(u); else if (g.role) cola(u); const o = g.S.M.cells[u.p]; look(o.x, o.z); };
$('todo').onclick = () => { snd('toque'); if (cam.ts > 20) cam.ts = 12; else { cam.ts = 36; cam.tx = 0; cam.tz = 4; } };
function pick(u) { G.corta = 0; G.sel = u.id; G.cell = null; G.baja = null; G.bomb = false; $('buy').hidden = true; snd('toque'); marks(); hud(); asoma(); }
// si un panel tapa la tropa elegida, mueve el mapa para que se vea
function asoma() { const u = G.sel != null && R.byId(G.S, G.sel); if (!u) return; const o = B.sitio(u.p), a = scr(o.x, B.py(u.p, u.k), o.z), y = $('app').getBoundingClientRect().top; if (a[1] > $('bot').getBoundingClientRect().top - y - (u.car ? 90 : 34) || a[1] < $('top').getBoundingClientRect().bottom - y + 24) look(o.x, o.z); }
function shop(p) { const S = G.S, b = $('buy'), o = S.M.cells[p]; b.innerHTML = `<h3>${T[o.t].n}<small>Tienes ${S.cash[G.me]}</small>${X}</h3><p class="cupo${R.tropas(S, G.me) >= R.CUPO ? ' lleno' : ''}">Tropas en el mapa: <b>${R.tropas(S, G.me)} de ${R.CUPO}</b>. Las que van en un transporte no cuentan.</p>` + T[o.t].hace.filter(k => !S.only || S.only.includes(k)).map(k => { const w = R.why(S, G.me, k, p); return `<button data-b="${k}" class="${w ? 'no' : ''}">${foto(S.fac[G.me], k)}<span><strong>${U[k].n}</strong><small>${duelo(k)}</small></span><b>${U[k].cost}</b></button>`; }).join(''); b.dataset.p = p; b.hidden = false; }
$('buy').onclick = async e => { if (e.target.closest('[data-x]')) { $('buy').hidden = true; G.cell = null; snd('toque'); return hud(); } const b = e.target.closest('[data-b]'); if (!b) return; const p = +$('buy').dataset.p, w = R.why(G.S, G.me, b.dataset.b, p); if (w) { snd('no'); return say({ cupo: `Ya tienes ${R.CUPO} tropas en el mapa, que es el máximo`, sitiado: 'El enemigo está encima: sácalo primero', turno: 'Ya produjo en este turno', salida: 'No hay por dónde salir: despeja una casilla de al lado' }[w] || 'No te alcanzan los fondos', 'bad'); } $('buy').hidden = true; G.cell = null; order(['b', b.dataset.b, p]); };

// ---------- Toques ----------
function cellAt(x, y) { let b = null, bd = 1e9; for (const o of G.S.M.cells) { const a = scr(o.x, Math.max(TAB.AGUA, B.y(o.x, o.z)), o.z), d = (a[0] - x) ** 2 + ((a[1] - y) / SP) ** 2; if (d < bd) { bd = d; b = o; } } for (const v of B.u.values()) if (U[v.k].med === 'aire') { const a = scr(v.x, v.y, v.z), d = ((a[0] - x) ** 2 + (a[1] - y) ** 2) * 1.5; if (d < bd) { bd = d; b = G.S.M.cells[v.p]; } } for (const [i, f] of B.flags) { if (R.unitAt(G.S, i)) continue; const o = G.S.M.cells[i], a = scr(o.x - SX * .4, f.top + .35, o.z - CX * .4), d = ((a[0] - x) ** 2 + (a[1] - y) ** 2) * 1.2; if (d < 420 && d < bd) { bd = d; b = o; } } return Math.sqrt(bd) * perPx() < 3.2 ? b : null; }
// dónde va el número de fuerza de cada unidad, y qué unidades quedan bajo el dedo
const placa = v => { const o = G.S.M.cells[v.p], gx = v.mv ? v.x : o.x, gz = v.mv ? v.z : o.z; return scr(gx + (CX * 1.2 + SX * 1.2), .1, gz + (-SX * 1.2 + CX * 1.2)); };
function bajoDedo(x, y) { const k = clamp(1 / perPx() / 14, .7, 1.12), L = []; for (const v of B.u.values()) { const n = placa(v), b = scr(v.x, v.y + .75, v.z), dn = Math.max(Math.abs(x - n[0]) - 15 * k, Math.abs(y - n[1]) - 12 * k, 0), db = Math.hypot(x - b[0], y - b[1]); if (dn < 5) L.push([dn - 40, v]); else if (db < 34 * k) L.push([db, v]); } return L.sort((a, b) => a[0] - b[0]); }
// tocar otra tropa mientras una va en camino: se recuerda y queda elegida al terminar
function cola(u) { if (!u || G.role !== 'm') return; G.cola = u.id; snd('toque'); }
let ult = null; // último toque: repetirlo en el mismo punto pasa a la unidad que está detrás
function tap(x, y) {
  x -= OX; const g = G; if (BT) return endScene(); if (!g) return; if (!g.role || g.busy) { if (!g.role) spd = 3; else cola((bajoDedo(x, y).find(l => l[1].s === g.me && R.byId(g.S, l[1].id)) || [0, 0])[1]); return; } const S = g.S, L = bajoDedo(x, y), an = ult; let o = cellAt(x, y); ult = [x, y, performance.now()];
  if (L[0] && L[0][0] < 0) o = S.M.cells[L[0][1].p];
  if (an && Math.hypot(x - an[0], y - an[1]) < 24 && ult[2] - an[2] < 5000 && !g.bomb && !g.baja) { const m = L.filter(l => l[1].s === g.me), i = m.findIndex(l => l[1].id === g.sel); if (i >= 0 && m.length > 1) return pick(R.byId(S, m[(i + 1) % m.length][1].id)); }
  $('buy').hidden = true; g.cell = null; g.seguro = 0; if (!o) { g.sel = null; g.bomb = false; marks(); return hud(); }
  if (g.baja) { const [t, i] = g.baja; g.baja = null; if (R.bajadas(S, R.byId(S, t), i).includes(o.i)) { save.vt = (save.vt || 0) + 1; keep(); snd('orden'); return void order(['d', t, i, o.i]); } }
  if (g.bomb) return void order(['p', o.i]); const u = R.unitAt(S, o.i), s = g.sel != null && R.byId(S, g.sel);
  if (s && s.s === g.me) {
    if (g.role === 'm' && !u && g.R && g.R.has(o.i)) { snd('orden'); return void order(['m', s.id, o.i]); }
    if (g.role === 'm' && u && g.sub && g.sub.has(u.id)) { save.vt = (save.vt || 0) + 1; keep(); snd('orden'); return void order(['s', s.id, u.id]); }
    if (g.role === 'm' && u && g.ir && g.ir.has(u.id)) { const p = g.ir.get(u.id); save.vis = (save.vis || 0) + 1; keep(); g.plan.set(s.id, u.id); say(U[s.k].n + ' atacará en la siguiente fase'); snd('orden'); if (p !== s.p) return void order(['m', s.id, p]); g.sel = null; marks(); return hud(); }
    if (g.role === 'm' && u && u.s !== g.me && !s.mv) { say(U[s.k].quieta ? 'La artillería dispara si no se mueve' : DMG[s.k][u.k] ? 'Está muy lejos para este turno' : U[s.k].n + ' no puede dañarlo', 'bad'); return pick(u); }
    if (g.role === 'a' && u && u.s !== g.me && R.canFire(S, s) && R.inRange(S, s, u)) return void order(['a', s.id, u.id]);
  }
  if (u) { if (s && u.id === s.id) { if (performance.now() - (g.rec || -9e9) < 1000) return; g.sel = null; if (S.own[o.i] === g.me) { g.cell = o.i; if (g.role === 'm' && T[o.t].hace) shop(o.i); } marks(); return hud(); } return pick(u); }
  g.sel = null; marks(); if (EDIF.includes(o.t) || !s) g.cell = o.i; if (g.role === 'm' && S.own[o.i] === g.me && T[o.t].hace) shop(o.i); else if (g.role === 'm' && s && s.s === g.me && !s.mv) snd('no'); snd('toque'); hud();
}
const pts = new Map(); let drag = 0, t0 = 0, two = null;
ov.addEventListener('pointerdown', e => { audio(); if (!G) return; if (BT) { pts.clear(); return endScene(); } if (e.isPrimary) pts.clear(); try { ov.setPointerCapture(e.pointerId); } catch (x) {} pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 1) { drag = 0; t0 = performance.now(); } else drag = 99; two = null; });
ov.addEventListener('pointermove', e => { const p = pts.get(e.pointerId); if (!p || !G) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; p[0] = e.clientX; p[1] = e.clientY; if (pts.size === 1) { drag += Math.abs(dx) + Math.abs(dy); if (drag > 9) pan(dx, dy); } else if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (two) { cam.ts = cam.s = clamp(cam.s * two / d, 7, 38); pan(dx / 2, dy / 2); } two = d; } });
function pan(dx, dy) { const k = perPx(); dx *= k; dy *= k / SP; cam.tx = clamp(cam.tx - dx * CX - dy * SX, -33, 33); cam.tz = clamp(cam.tz + dx * SX - dy * CX, -37, 41); cam.x = cam.tx; cam.z = cam.tz; }
const up = e => { if (!pts.delete(e.pointerId)) return; two = null; if (e.type === 'pointerup' && !pts.size && drag < 10 && performance.now() - t0 < 700) tap(e.clientX, e.clientY); };
ov.addEventListener('pointerup', up); ov.addEventListener('pointercancel', up); ov.addEventListener('contextmenu', e => e.preventDefault()); ov.addEventListener('wheel', e => { e.preventDefault(); cam.ts = clamp(cam.ts * (1 + e.deltaY * .001), 7, 38); }, { passive: false }); document.addEventListener('gesturestart', e => e.preventDefault());

// ---------- Menús ----------
const ui = $('ui'), show = (h, c = 'panel') => { ui.hidden = false; ui.className = c; ui.innerHTML = c === 'panel' ? `<div class="w">${h}</div>` : h; ui.scrollTop = 0; }, act = {};
ui.addEventListener('click', e => { audio(); const b = e.target.closest('[data-go]'); if (!b || b.disabled) return; const [f, ...a] = b.dataset.go.split(' '); snd('toque'); if (!['jugar', 'pelear', 'duo', 'repetir'].includes(f)) return act[f](...a); b.disabled = true; b.textContent = 'Desplegando tropas…'; requestAnimationFrame(() => setTimeout(() => act[f](...a), 30)); });
const st = n => `<span class="st" aria-label="${n || 0} de 3 estrellas">${'★'.repeat(n || 0)}<s>${'★'.repeat(3 - (n || 0))}</s></span>`, back = (t = 'Volver', g = 'inicio') => `<button class="back" data-go="${g}">‹ ${t}</button>`;
act.inicio = () => { limpia(); leave(); close(); $('hud').hidden = true; portada(); const n = save.st.filter(Boolean).length;
  show(`<h1><span>Frente</span><span>Istmo</span></h1><div class="menu"><button class="big con or" data-go="campana"><span>Campaña<small>${n} de ${CAMP.length} misiones</small></span>${foto('istmo', 'tanque')}</button><button class="big con" data-go="linea"><span>Duelo en línea<small>1 contra 1</small></span>${foto('norte', 'helicoptero')}</button><button class="big con" data-go="dos"><span>Dos en este celular<small>Sin internet</small></span>${foto('flota', 'soldado')}</button><div class="two"><button class="big alt" data-go="batalla">Batalla</button><button class="big alt" data-go="ejercito">Ejército</button></div><div class="two"><button class="big alt" data-go="ayuda">Reglas</button><button class="big alt" data-go="ajustes inicio">Ajustes</button></div></div>`, 'inicio'); };
const tira = (k, v, L) => `<div class="tira">${L.map((n, i) => `<button class="${v === i ? 'on' : ''}" data-go="${k} ${i}">${n}</button>`).join('')}</div>`; let volver = 'inicio';
act.ajustes = v => { if (v) volver = v; show(back('Volver', volver) + `<h2>Ajustes</h2><div class="lab">Sonido</div>${tira('vol', save.vol, ['Apagado', 'Bajo', 'Normal'])}<div class="lab">Velocidad de las animaciones</div>${tira('vel', save.vel, ['Lenta', 'Normal', 'Rápida'])}<div class="lab">Escenas de batalla</div>${tira('esc', save.esc, ['No', 'Sí'])}`); };
act.vol = i => { save.vol = +i; keep(); audio(); if (OUT) OUT.gain.value = [0, .4, .85][save.vol]; snd('orden'); act.ajustes(); }; act.vel = i => { save.vel = +i; keep(); act.ajustes(); }; act.esc = i => { save.esc = +i; keep(); act.ajustes(); };
act.campana = () => show(back() + `<h2>Campaña</h2><p>La Liga del Istmo contra quienes cerraron el canal. Gana estrellas y gástalas en tu ejército.</p>` + CAMP.map((m, i) => `<button class="mis" data-go="mision ${i}" ${i && !save.st[i - 1] ? 'disabled' : ''}><b>${i + 1}</b><div><strong>${m.t}</strong><span>${MAPS[m.map].n}</span></div>${st(save.st[i])}</button>`).join(''));
act.mision = i => { const m = CAMP[i = +i]; show(back('Campaña', 'campana') + `<h2>${m.t}</h2><p class="dim">${MAPS[m.map].n}</p><p>${m.txt}</p><div class="par"><img class="plano" src="${mini(m.map)}" alt=""><div class="orden"><b>Objetivo</b>${m.obj}</div></div><p>${m.tip}</p><div class="gap"></div><button class="big or" style="width:100%" data-go="jugar ${i}">Desplegar</button>`); };
act.jugar = i => open(R.mission(+i, save.up), { me: 0, camp: +i, lvl: CAMP[+i].lvl });
const facs = (v, g) => Object.entries(FAC).map(([k, f]) => `<button class="${v === k ? 'on' : ''}" data-go="${g} fac ${k}"><i style="background:${f.c}"></i>${f.n}<small>${f.d}</small></button>`).join(''), maps = (v, g) => `<div class="opt mp">${Object.entries(MAPS).map(([k, m]) => `<button class="${v === k ? 'on' : ''}" data-go="${g} map ${k}"><img src="${mini(k)}" alt=""><span>${m.n}<small>${m.nuevo ? 'Nuevo. ' : ''}${m.dock ? 'Con barcos' : 'Sin barcos'}</small></span></button>`).join('')}</div>`;
act.batalla = () => show(back() + `<h2>Batalla</h2><p>Toma el cuartel enemigo. Si nadie lo logra en 20 rondas, cuentan los edificios y las tropas en pie.</p><div class="lab">Mapa</div>${maps(save.map, 'pon')}<div class="lab">Tu bando</div><div class="opt">${facs(save.fac, 'pon')}</div><div class="lab">Dificultad</div>${tira('dif', +save.lvl, ['Recluta', 'Veterano', 'Implacable'])}<div class="gap"></div><button class="big or" style="width:100%" data-go="pelear">Empezar batalla</button>`);
act.recibido = () => { ui.hidden = true; const g = G, r = g && g.paso; if (r) { g.paso = null; r(); } };
act.dos = () => show(back() + `<h2>Dos en este celular</h2><p>Se turnan el celular y no hace falta internet. Cada jugador tiene un minuto para mover y otro para atacar. Gana quien tome el cuartel del otro.</p><div class="lab">Mapa</div>${maps(save.map, 'dospon')}<div class="lab">Jugador 1, abajo</div><div class="opt">${facs(save.fac, 'dospon')}</div><div class="lab">Jugador 2, arriba</div><div class="opt">${facs(save.fac2, 'dospon').replaceAll('dospon fac ', 'dospon fac2 ')}</div><div class="gap"></div><button class="big or" style="width:100%" data-go="duo">Empezar duelo</button>`);
act.dospon = (k, v) => { const y = ui.scrollTop, o = k === 'fac' ? 'fac2' : 'fac'; if (k !== 'map' && save[o] === v) save[o] = save[k]; save[k] = v; keep(); act.dos(); ui.scrollTop = y; };
act.duo = () => open(R.battle({ map: save.map, fac: [save.fac, save.fac2] }), { me: 0, dos: 1 });
act.dif = i => { const y = ui.scrollTop; save.lvl = +i; keep(); act.batalla(); ui.scrollTop = y; };
act.pon = (k, v) => { const y = ui.scrollTop; save[k] = v; keep(); act.batalla(); ui.scrollTop = y; };
act.pelear = () => open(R.battle({ map: save.map, fac: [save.fac, save.fac === 'norte' ? 'flota' : 'norte'], inc: [.7, 1, 1.15][save.lvl] }), { me: 0, bat: 1, lvl: +save.lvl });
act.ejercito = () => { const f = stars() - spent(); show(back() + `<h2>Ejército</h2><p>Tienes <b class="oro">${f} ★</b>. Cada nivel da 10% más de daño en la campaña. En línea todos juegan sin mejoras.</p>` + BUY.map(k => { const l = save.up[k] || 0; return `<div class="arm">${foto('istmo', k)}<div><strong>${U[k].n}</strong><span>Nivel ${l} de 3</span>${duelo(k)}</div><button data-go="mejora ${k}" ${l >= 3 || f < l + 1 ? 'disabled' : ''}>${l >= 3 ? 'Máximo' : l + 1 + ' ★'}</button></div>`; }).join('')); };
act.mejora = k => { const l = save.up[k] || 0; if (l < 3 && stars() - spent() >= l + 1) { save.up[k] = l + 1; keep(); snd('captura'); } const y = ui.scrollTop; act.ejercito(); ui.scrollTop = y; };
act.ayuda = () => show(back() + `<h2>Reglas</h2><ol class="fas"><li class="m"><b>Mover</b>Llevas tus unidades a las casillas azules. Con borde naranja, el rival te puede atacar ahí. Nadie dispara todavía.</li><li class="a"><b>Atacar</b>Eliges a quién dispara cada unidad. El cartel muestra el daño antes de disparar.</li><li class="e"><b>Rival</b>Él mueve y ataca. Después vuelves a mover.</li></ol><p><b>Atajo:</b> en la fase de mover, toca un enemigo con mira roja. Tu unidad se acomoda sola y queda lista para dispararle.</p><h3 class="qq">Quién le gana a quién</h3>` + BUY.map(k => `<div class="arm vs">${foto('istmo', k)}<div><strong>${U[k].n}</strong>${duelo(k)}<span>Cuesta ${U[k].cost}, mueve ${Math.floor(U[k].mov / 2)}, alcance ${alc(k)}</span></div></div>`).join('') + `<p class="gap2">Toca cualquier enemigo en el mapa para ver con qué atacarlo. Las tropas tuyas que le ganan se marcan en verde abajo.</p><p><b>Reloj del duelo:</b> cada jugador tiene un minuto para mover y otro para atacar. Arriba se ve cuánto le queda a cada uno. Si se acaba, pasa con lo que ya ordenaste. El reloj se detiene mientras ves una batalla tuya.</p><p><b>Más mapa a la vista:</b> la X cierra la descripción y la tropa sigue elegida. Ver datos la abre otra vez.</p><p><b>Edificios:</b> un soldado los captura si termina dos turnos seguidos encima. Cada uno da 40 de fondos por ronda y repara 2 puntos.</p><p><b>Producir:</b> toca un edificio tuyo con el + verde. Fábrica para tierra, aeródromo para aire, puerto para barcos. La tropa sale a una casilla libre de al lado y cada edificio produce una por turno.</p><p><b>Transportes:</b> el transporte y el carguero llevan una tropa de soldados; la barcaza lleva dos tropas de tierra, hasta tanques, y también un transporte con sus soldados. Puedes tener 12 tropas en el mapa; las que van dentro de un transporte no cuentan. Toca la tropa y luego el transporte con borde verde para subirla. Después toca el transporte y elige Bajar. Si lo destruyen, se pierde lo que lleva.</p><p><b>Tropas encimadas:</b> toca el número para elegir justo a esa. Si tocas otra vez el mismo punto, pasa a la que está detrás.</p><p><b>Terreno:</b> el bosque protege 30%, la colina 20%, la ciudad 35%, la montaña 45% y los edificios hasta 45%. La lava y el volcán solo se cruzan volando. Por carretera avanzas el doble.</p><p><b>Apoyo:</b> cada aliado junto al blanco suma 10% de daño.</p><p><b>Artillería:</b> dispara de 2 a 4 casillas, pero no si se movió.</p><p><b>Bombardeo:</b> cada 4 rondas, en la fase de atacar.</p>` + '<p class="dim" style="margin-top:18px;font-size:14px">Efectos de sonido hechos con grabaciones del proyecto Freedoom (licencia BSD).</p>');
function pauseMenu() { if (!G || G.S.over) return; show(`<h2>Pausa</h2><p>${G.net ? 'En línea tu reloj sigue corriendo.' : G.dos ? 'El reloj está detenido.' : G.camp != null ? CAMP[G.camp].obj + '.' : 'Toma el cuartel enemigo.'}</p><div class="menu"><button class="big or" data-go="seguir">Seguir</button><button class="big alt" data-go="ajustes pausa">Ajustes</button>${G.net ? '' : '<button class="big alt" data-go="repetir">Reiniciar</button>'}<button class="big alt" data-go="inicio">${G.net ? 'Rendirse y salir' : 'Salir al menú'}</button></div>`); }
act.pausa = () => pauseMenu(); act.seguir = () => { ui.hidden = true; }; act.repetir = () => G.dos ? act.duo() : G.camp != null ? act.jugar(G.camp) : act.pelear();
function finDos() {
  const S = G.S, f = FAC[S.fac[S.over.w]], y = /rondas/.test(S.over.y) ? S.over.y : /cuartel/.test(S.over.y) ? 'Tomó el cuartel enemigo' : 'El rival quedó sin unidades'; $('hud').hidden = true;
  show(`<div class="gap"></div><h2 class="pasa" style="--f:${f.c}">Gana<br>${f.n}</h2><p style="font-size:19px">${y}.</p><div class="res"><div><b>${R.round(S)}</b>Rondas</div><div><b>${S.kills[0]}</b>Destruyó J1</div><div><b>${S.kills[1]}</b>Destruyó J2</div></div><div class="menu"><button class="big or" data-go="repetir">Revancha</button><button class="big alt" data-go="inicio">Menú</button></div>`); snd('captura');
}
function finish() {
  if (G.dos) return finDos();
  const S = G.S, w = S.over.w === G.me, rd = R.round(S); let s = 0, extra = '';
  if (G.camp != null) { const m = CAMP[G.camp]; if (w) { s = 1 + (m.byLoss ? (S.lost[0] <= 5) + (S.lost[0] <= 2) : (rd <= m.par[1]) + (rd <= m.par[0])); if (s > (save.st[G.camp] || 0)) { save.st[G.camp] = s; keep(); } } extra = `<div class="st fin">${st(s)}</div><p>${s < 3 ? 'Para 3 estrellas: ' + (m.byLoss ? 'pierde 2 unidades o menos.' : 'gana en ' + m.par[0] + ' rondas o menos.') : 'Misión perfecta.'}</p>`; }
  const b = G.net ? `<button class="big or" data-go="revancha">Pedir revancha</button>` : G.camp != null ? (w && G.camp < CAMP.length - 1 ? `<button class="big or" data-go="mision ${G.camp + 1}">Siguiente misión</button><button class="big alt" data-go="ejercito">Mejorar ejército</button><button class="big alt" data-go="repetir">Repetir</button>` : `<button class="big or" data-go="repetir">${w ? 'Repetir' : 'Intentar de nuevo'}</button>`) : `<button class="big or" data-go="repetir">Otra batalla</button>`;
  const y = G.camp === CAMP.length - 1 && w ? 'El canal vuelve a ser de todos. Terminaste la campaña' : G.me === 1 ? (/cuartel$/.test(S.over.y) ? 'Cayó el cuartel ' + (w ? 'enemigo' : 'tuyo') : S.over.y) : S.over.y; $('hud').hidden = true; show(`<div class="gap"></div><h2 class="res0 ${w ? 'or' : ''}">${w ? 'Victoria' : 'Derrota'}</h2><p style="font-size:19px">${esc(y)}.</p>${extra}<div class="res"><div><b>${rd}</b>Rondas</div><div><b>${S.kills[G.me]}</b>Destruidas</div><div><b>${S.lost[G.me]}</b>Perdidas</div></div><div class="menu">${b}<button class="big alt" data-go="inicio">Menú</button></div>`); snd(w ? 'captura' : 'pierde');
}

// ---------- Duelo en línea ----------
const On = { net: null, ch: null, map: 'olmedo' };
const clean = p => ({ n: String((p && p.n) || 'Rival').slice(0, 14), f: FAC[p && p.f] ? p.f : 'norte', m: MAPS[p && p.m] ? p.m : 'olmedo', c: /^[a-z]{4}$/.test(p && p.c) ? p.c : '' });
async function conecta() { if (!On.net && !RED.enClaude && navigator.onLine === false) return null; if (!On.net) { On.net = await RED.connect(); if (On.net) On.net.onPeers(() => { if ($('abiertas')) abiertas(); if (On.fast) rapida(); }, () => { On.net = null; }); } return On.net; }
act.linea = async () => {
  show(back() + `<h2>Duelo en línea</h2><p>Uno contra uno, por turnos y en vivo. Mientras tú mueves, el otro ataca: nadie espera de más.</p><div class="lab">Tu nombre</div><input id="nick" maxlength="14" autocomplete="off" placeholder="Comandante" value="${esc(save.nick)}"><div class="lab">Tu bando</div><div class="opt">${facs(save.fac, 'linpon')}</div><div id="lin"><p class="lab">Conectando…</p></div>`);
  $('nick').oninput = e => { save.nick = e.target.value.slice(0, 14); keep(); };
  await conecta();
  const L = $('lin'); if (!L) return; if (!On.net) return L.innerHTML = `<div class="gap"></div><p>${RED.enClaude ? 'Aquí no se pudo abrir la conexión en línea. Entra al juego con tu sesión de Claude iniciada y vuelve a intentar.' : 'No hay conexión con el servidor. Sin internet puedes jugar la campaña, la batalla contra la máquina o dos en este celular.'}</p><div class="menu" style="max-width:none"><button class="big or" data-go="dos">Dos en este celular</button><button class="big alt" data-go="linea">Reintentar</button></div>`;
  L.innerHTML = `<div class="gap"></div><div class="menu" style="max-width:none"><button class="big or" data-go="rapida">Partida rápida</button><button class="big" data-go="crear">Crear sala<small>con código</small></button></div><div class="lab">Entrar con código</div><div style="display:grid;grid-template-columns:minmax(0,1fr) 110px;gap:8px"><input id="cod" maxlength="4" autocapitalize="characters" autocomplete="off" placeholder="ABCD"><button class="big alt" style="justify-content:center;min-height:50px" data-go="unirse">Entrar</button></div><div class="lab">Salas abiertas</div><div id="abiertas"></div>${RED.enClaude ? '<div class="gap"></div><claude-share hidden><button class="big alt" style="width:100%">Invitar a un amigo</button></claude-share>' : ''}`; abiertas();
};
act.linpon = (k, v) => { save[k] = v; keep(); const y = ui.scrollTop; act.linea(); ui.scrollTop = y; };
const rooms = () => On.net.peers().filter(p => !p.sameTab && p.presence.open && p.presence.open.v === R.V).map(p => ({ peer: p.peer, ...clean(p.presence.open) })).filter(o => o.c);
function abiertas() { const r = rooms(), k = JSON.stringify(r), e = $('abiertas'); if (e.dataset.k === k) return; e.dataset.k = k; e.innerHTML = r.length ? r.map(o => `<button class="mis" style="grid-template-columns:minmax(0,1fr) auto" data-go="unirse ${o.c}"><div><strong>${esc(o.n)}</strong><span>${MAPS[o.m].n}</span></div><span>Jugar ›</span></button>`).join('') : '<p class="dim">Todavía nadie espera rival. Crea una sala y comparte el código.</p>'; }
const nick = () => (save.nick || 'Comandante').slice(0, 14);
act.crear = () => { show(back('Duelo en línea', 'linea') + `<h2>Crear sala</h2><div class="lab">Mapa</div>${maps(On.map, 'crpon')}<div class="gap"></div><button class="big or" style="width:100%" data-go="abrir">Abrir sala</button>`); };
act.crpon = (k, v) => { On.map = v; act.crear(); };
act.abrir = () => host(false);
// invitación: el QR lleva a esta misma página con ?sala=código (dentro de Claude no hay enlace propio, ahí queda el código)
const enlace = c => RED.enClaude || !/^http/.test(location.protocol) ? '' : location.origin + location.pathname + '?sala=' + c;
function dibujaQR(t) { const q = qrcode(0, 'M'); q.addData(t); q.make(); const n = q.getModuleCount(); let d = ''; for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) { let w = 1; while (c + w < n && q.isDark(r, c + w)) w++; d += `M${c + 4} ${r + 4}h${w}v1h-${w}z`; c += w - 1; } return `<svg viewBox="0 0 ${n + 8} ${n + 8}" shape-rendering="crispEdges"><path fill="#fff" d="M0 0h${n + 8}v${n + 8}H0z"/><path fill="#12160f" d="${d}"/></svg>`; }
act.enviar = async () => {
  if (!On.code) return; const url = enlace(On.code), b = ui.querySelector('[data-go=enviar]'), dice = t => { if (b) b.innerHTML = t; };
  if (navigator.share) { try { return await navigator.share({ title: 'Frente Istmo', text: 'Te reto a un duelo en Frente Istmo. Entra aquí:', url }); } catch (e) { if (e.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(url); dice('Enlace copiado<small>pégalo en un mensaje</small>'); } catch (e) { dice(`<small style="user-select:text;-webkit-user-select:text">${url}</small>`); }
};
act.invitado = c => { On.inv = c; show(back() + `<h2>Te invitaron a un duelo</h2><div class="code">${c.toUpperCase()}</div><div class="lab">Tu nombre</div><input id="nick" maxlength="14" autocomplete="off" value="${esc(save.nick || '')}" placeholder="Comandante"><div class="lab">Tu ejército</div><div class="opt">${facs(save.fac, 'invpon')}</div><div class="gap"></div><button class="big or" style="width:100%" data-go="aceptar">Entrar al duelo</button><p id="jm"></p>`); $('nick').oninput = e => { save.nick = e.target.value.slice(0, 14); keep(); }; conecta(); };
act.invpon = (k, v) => { save[k] = v; keep(); const y = ui.scrollTop; act.invitado(On.inv); ui.scrollTop = y; };
const limpia = () => { if (/[?&]sala=/.test(location.search)) try { history.replaceState(null, '', location.pathname); } catch (e) {} };
act.aceptar = async () => { limpia(); const c = On.inv, b = ui.querySelector('[data-go=aceptar]'); if (b) { b.disabled = true; b.textContent = 'Conectando…'; } if (await conecta()) return join(c); if (b) { b.disabled = false; b.textContent = 'Entrar al duelo'; } if ($('jm')) $('jm').textContent = 'No hay conexión con el servidor. Revisa tu internet y toca otra vez.'; };
async function host(fast) {
  leave(); const A = 'abcdefghjkmnpqrstuvwxyz', code = Array.from({ length: 4 }, () => A[Math.random() * A.length | 0]).join(''); On.role = 'h'; On.code = code; On.fast = fast; if (fast) On.map = Object.keys(MAPS)[Math.random() * 4 | 0]; const link = fast ? '' : enlace(code);
  show(back('Cancelar', 'linea') + `<h2>${fast ? 'Buscando rival' : 'Sala abierta'}</h2><p>${fast ? 'En cuanto alguien toque Partida rápida, empieza el duelo.' : link ? 'Tu rival escanea este QR con la cámara del celular y entra directo.' : 'Dile este código a tu rival. Debe abrir el juego, entrar a Duelo en línea y escribirlo.'}</p>${link ? `<div class="qr" role="img" aria-label="Código QR para entrar a la sala ${code.toUpperCase()}">${dibujaQR(link)}</div><button class="big or" style="width:100%" data-go="enviar">Enviar enlace<small>por WhatsApp u otra app</small></button><p class="dim cod2">O que escriba este código en Duelo en línea:</p>` : ''}<div class="code">${code.toUpperCase()}</div><p class="dim">${MAPS[On.map].n}. Cada jugador tiene un minuto para mover y otro para atacar. Deja esta pantalla abierta.</p>`);
  try { const ch = await On.net.join('f' + R.V + '-' + code); if (On.code !== code) return ch.leave(); On.ch = ch; ch.presence({ r: 'h', n: nick(), f: save.fac, m: On.map }); On.net.presence({ open: { v: R.V, c: code, n: nick(), f: save.fac, m: On.map, q: fast ? 1 : 0 } }); ch.onPeers(c => fromPeers(c.peers), netLost); } catch (e) { netLost(); }
}
act.rapida = () => { const r = rooms(); r.length ? join(r[Math.random() * r.length | 0].c) : host(true); };
// si dos buscan a la vez, uno cierra su sala y entra en la del otro
function rapida() { if (!On.fast || On.role !== 'h' || G && G.net) return; const me = On.net.peers().find(p => p.sameTab); if (!me) return; const o = On.net.peers().find(p => !p.sameTab && p.presence.open && p.presence.open.v === R.V && p.presence.open.q && p.peer < me.peer); if (o) { const c = clean(o.presence.open).c; if (c) join(c); } }
act.unirse = c => { c = (c || $('cod').value).trim().toLowerCase(); if (!/^[a-z]{4}$/.test(c)) { snd('no'); return $('cod').focus(); } join(c); };
async function join(code) {
  leave(); On.role = 'g'; On.code = code; On.fast = false; show(back('Cancelar', 'linea') + `<h2>Entrando a la sala</h2><div class="code">${code.toUpperCase()}</div><p id="jm">Esperando al anfitrión…</p>`);
  try { const ch = await On.net.join('f' + R.V + '-' + code); if (On.code !== code) return ch.leave(); On.ch = ch; ch.presence({ r: 'g', n: nick(), f: save.fac }); ch.onPeers(c => fromPeers(c.peers), netLost); setTimeout(() => { if (On.code === code && $('jm') && !(G && G.net)) $('jm').textContent = 'No encuentro esa sala, o ya está ocupada. Revisa el código y que los dos hayan abierto el juego hace poco.'; }, 7000); } catch (e) { netLost(); }
}
function netLost() { if ($('jm')) $('jm').textContent = 'Se cortó la conexión. Vuelve a intentar.'; else if (!(G && G.net)) act.linea(); }
function leave() { On.fast = false; if (On.ch) { const c = On.ch; On.ch = null; c.presence({ bye: 1 }).catch(() => {}); setTimeout(() => c.leave().catch(() => {}), 250); } if (On.net) On.net.presence({ open: null }).catch(() => {}); On.code = null; On.role = null; On.rival = null; On.match = 0; On.rv = 0; On.bye = 0; On.prev = null; }
// Los dos celulares calculan la misma partida y solo se mandan las órdenes de cada fase.
function fromPeers(ps) {
  if (!On.ch) return;
  if (On.role === 'h') {
    const p = On.rival ? ps.find(o => o.peer === On.rival) : ps.find(o => !o.sameTab && o.presence.r === 'g' && !o.presence.bye); if (!p) return; const d = p.presence; On.d = d; if (d.bye) On.bye = 1;
    if (!On.rival) { On.rival = p.peer; On.bye = 0; On.net.presence({ open: null }); On.g = clean(d); begin(); } else if (d.rv === On.match && On.rv === On.match && G && G.net && G.S.over) begin();
  } else {
    const p = ps.find(o => o.presence.r === 'h' && (!On.rival || o.peer === On.rival)), me = ps.find(o => o.sameTab); if (!p || !me) return; const d = p.presence; if (d.bye) On.bye = 1; if (d.g && d.g !== me.peer) { if ($('jm')) $('jm').textContent = 'Esa sala ya está ocupada.'; return; } if (!d.g || !d.cfg) return; On.d = d; On.rival = p.peer;
    if (d.k !== On.match && Number.isInteger(d.k)) { On.match = d.k; On.rv = 0; On.bye = 0; On.prev = null; const c = d.cfg; On.g = clean({ n: c.h }); On.ch.presence({ rv: null, k: On.match, n: -1, L: [], pn: -2, pL: [], t: null, tw: null }); open(R.battle({ map: MAPS[c.m] ? c.m : 'olmedo', fac: [FAC[c.a] ? c.a : 'istmo', FAC[c.b] ? c.b : 'norte'] }), { me: 1, net: 1 }); say('Contra ' + On.g.n); }
  }
}
function begin() { On.match = (On.match || 0) + 1; On.rv = 0; On.bye = 0; On.prev = null; const cfg = { m: On.map, a: save.fac, b: On.g.f, h: nick() }; On.ch.presence({ g: On.rival, k: On.match, rv: null, cfg, n: -1, L: [], pn: -2, pL: [], t: null, tw: null }); open(R.battle({ map: cfg.m, fac: [cfg.a, cfg.b] }), { me: 0, net: 1 }); say('Contra ' + On.g.n); }
function send(n, L, h) { const p = On.prev || [-2, []]; On.prev = [n, L]; On.ch.presence({ k: On.match, n, L, h, pn: p[0], pL: p[1] }); }
async function rival(g) { // espera las órdenes del otro para esta fase
  const n = g.S.n, t0 = Date.now(); let gone = 0; g.waiting = 1; hud();
  const fin = o => { g.waiting = g.recla = 0; g.note = ''; g.S.over = o; return null; };
  for (;;) { if (G !== g) return null; if (g.S.over) return fin(g.S.over); const d = On.d || {}; if (g.tarde) return fin({ w: 1 - g.me, y: 'Se te acabó el tiempo' }); if (d.k === On.match) { if (d.n === n) { g.waiting = g.recla = 0; if (d.h !== g.h) g.bad = 1; return Array.isArray(d.L) ? d.L : []; } if (d.pn === n) { g.waiting = g.recla = 0; return Array.isArray(d.pL) ? d.pL : []; } }
    const here = On.ch && On.ch.peers().some(p => p.peer === On.rival); gone = here ? 0 : gone + .15; g.note = gone > 3 ? 'Se perdió la señal del rival. Esperando que vuelva…' : ''; if (On.bye || gone > 40) return fin({ w: g.me, y: 'El rival abandonó la partida' });
    const [q, e] = delRival(g), tope = e ? g.rd + (d.t[3] ? d.t[2] * 1000 : 0) + 25000 : t0 + 50000, rec = Date.now() > tope; if (rec !== !!g.recla) { g.recla = rec; hud(); } hint(); await wait(.15); }
}
async function netRun(g) {
  await intro(g);
  while (G === g && !g.S.over) {
    const base = R.clone(g.S), role = R.mover(g.S) === g.me ? 'm' : 'a'; g.h = R.hash(base); const L = (await turn(g, role)).slice(); if (G !== g) return; send(base.n, L, g.h); const O = await rival(g); if (G !== g) return; if (!O) break; if (g.bad) { g.S.over = { w: g.me, y: 'La partida perdió la sincronía y se cerró' }; break; }
    const r = R.resolve(base, role === 'a' ? L : O, role === 'm' ? L : O); hud(); if (role === 'm') { if (r.ea.length) { fase('e'); await cinta('El rival ataca', 'Toca el mapa para acelerar', 'rival', 1.3); } if (G !== g) return; await play(g, r.ea); } if (G !== g) return; g.S = r.S; if (role === 'a') { if (r.em.length) { fase('e'); await cinta('El rival mueve', 'Toca el mapa para acelerar', 'rival', 1.3); } if (G !== g) return; await play(g, r.em); } if (G !== g) return; B.sync(g.S); await play(g, r.ee); if (G !== g) return; B.sync(g.S); hud();
  }
  if (G === g) ending(g);
}
act.revancha = () => { if (!On.ch || On.bye) return act.linea(); On.rv = On.match; On.ch.presence({ rv: On.match }); const b = ui.querySelector('[data-go=revancha]'); if (b) { b.disabled = true; b.textContent = 'Esperando al rival…'; } fromPeers(On.ch.peers()); };
document.addEventListener('visibilitychange', () => { pt = performance.now(); });

window.JUEGO = { get ren() { return ren; }, set turbo(v) { turbo = v; }, get mem() { return ren.info.memory; }, set ciego(v) { ciego = v; }, ligero() { q = .25; ren.shadowMap.enabled = false; size(); }, get BT() { return BT; }, get G() { return G; }, get B() { return B; }, cam, On, scr, act, order };
{ const m = /[?&]sala=([a-z]{4})(?:&|$)/i.exec(location.search); if (m) { act.invitado(m[1].toLowerCase()); } else act.inicio(); } requestAnimationFrame(loop);
// guarda el juego en el celular para jugar sin internet; si llega una versión nueva, se recarga sola fuera de las partidas
if (!RED.enClaude && 'serviceWorker' in navigator && window.isSecureContext) {
  const antes = !!navigator.serviceWorker.controller; let nueva = false; navigator.serviceWorker.register('sw.js').then(r => antes && r.update()).catch(() => {}); navigator.serviceWorker.addEventListener('controllerchange', () => { if (antes) nueva = true; });
  setInterval(() => { if (nueva && !(G && G.me >= 0) && !On.code && document.activeElement?.tagName !== 'INPUT') { nueva = false; location.reload(); } }, 700); document.addEventListener('visibilitychange', () => { if (!document.hidden) navigator.serviceWorker.getRegistration().then(r => r && r.update()).catch(() => {}); });
}
})();
