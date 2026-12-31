// Frente Istmo - juego por turnos: cámara isométrica, toques, menús, campaña y duelo en línea
(function () {
'use strict';
const R = REG, { U, T, BUY, DMG, EDIF, FAC, MAPS, CAMP, BOMBA } = R, $ = id => document.getElementById(id), T3 = THREE, wrap = TAB.wrap, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const cir = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;
const IC = {
  soldado: 'M12 7a4 4 0 0 1 8 0v1.4h-8zM10.500 10.500h11v7h-2.200v5.500h-2.700v-4.500h-1.200v4.500h-2.700v-5.500h-2.200zM21 11.500l8-2.500v2.200l-8 3.800z',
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
let save = { st: [], up: {}, nick: '', fac: 'istmo', map: 'olmedo', lvl: 1, snd: 1, esc: 1 };
try { Object.assign(save, JSON.parse(localStorage.getItem('frente-istmo-2') || '{}')); } catch (e) {}
const keep = () => { try { localStorage.setItem('frente-istmo-2', JSON.stringify(save)); } catch (e) {} };
const stars = () => save.st.reduce((a, b) => a + (b || 0), 0), spent = () => Object.values(save.up).reduce((a, l) => a + l * (l + 1) / 2, 0);

// ---------- Sonido ----------
let AC, NB; const last = {};
function audio() { if (AC || !save.snd) return AC && AC.state === 'suspended' && AC.resume(); try { AC = new (window.AudioContext || window.webkitAudioContext)(); NB = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const d = NB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } catch (e) {} }
function hiss(v, f0, f1, l) { const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(), t = AC.currentTime; s.buffer = NB; s.loop = true; f.type = 'lowpass'; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + l); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + l); s.connect(f).connect(g).connect(AC.destination); s.start(t, Math.random() * .8, l); }
function tone(v, a, b, l, ty = 'square', d = 0) { const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + d; o.type = ty; o.frequency.setValueAtTime(a, t); o.frequency.exponentialRampToValueAtTime(b, t + l); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + l); o.connect(g).connect(AC.destination); o.start(t); o.stop(t + l); }
function snd(k) {
  if (!AC || !save.snd || AC.state !== 'running' || !G || G.me < 0) return; const n = performance.now(), gap = k === 'soldado' || k === 'lancha' ? 70 : 40; if (n - (last[k] || 0) < gap) return; last[k] = n;
  if (k === 'soldado' || k === 'lancha' || k === 'bunker') hiss(.1, 5200, 900, .06); else if (k === 'tanque' || k === 'destructor' || k === 'artilleria') { hiss(.3, 1500, 70, .45); tone(.18, 120, 36, .3, 'sine'); }
  else if (k === 'antiaereo' || k === 'helicoptero' || k === 'avion') hiss(.12, 700, 3400, .34); else if (k === 'boom') { hiss(.36, 1100, 40, .95); tone(.26, 85, 24, .7, 'sine'); } else if (k === 'golpe') hiss(.16, 1400, 120, .22);
  else if (k === 'toma') [392, 523, 659].forEach((f, i) => tone(.07, f, f, .18, 'triangle', i * .11)); else if (k === 'pierde') [392, 311, 233].forEach((f, i) => tone(.08, f, f, .2, 'triangle', i * .12)); else if (k === 'ui') tone(.045, 900, 640, .06, 'triangle'); else if (k === 'orden') { tone(.045, 620, 620, .05); tone(.045, 880, 880, .06, 'square', .06); } else if (k === 'no') tone(.06, 190, 140, .16); else if (k === 'turno') { tone(.06, 523, 523, .12, 'triangle'); tone(.06, 784, 784, .2, 'triangle', .12); } else if (k === 'alarma') { tone(.07, 700, 700, .13); tone(.07, 700, 700, .13, 'square', .24); } else if (k === 'paso') hiss(.035, 500, 160, .1);
}

// ---------- Escena ----------
let ren, W = 1, H = 1, dpr = 1, q = 1; const ov = $('o'), cx = ov.getContext('2d'), scene = new T3.Scene(), camera = new T3.OrthographicCamera(-10, 10, 10, -10, -300, 400);
const YAW = TAB.YAW, P = .66, cam = { x: 0, z: 0, s: 12, tx: 0, tz: 0, ts: 12, shake: 0 }, SX = Math.sin(YAW), CX = Math.cos(YAW), SP = Math.sin(P), CP = Math.cos(P);
try { ren = new T3.WebGLRenderer({ canvas: $('c'), antialias: true, powerPreference: 'high-performance' }); } catch (e) { $('carga').textContent = 'Este navegador no puede mostrar gráficos 3D. Prueba con otro.'; return; }
ren.shadowMap.enabled = true; ren.shadowMap.type = T3.PCFSoftShadowMap; ren.toneMapping = T3.ACESFilmicToneMapping; ren.toneMappingExposure = 1.3;
let OX = 0; function size() { const b = $('app').getBoundingClientRect(); W = b.width; H = b.height; OX = b.left; dpr = Math.min(2, devicePixelRatio || 1); ren.setPixelRatio(dpr * q); ren.setSize(W, H, false); ov.width = W * dpr; ov.height = H * dpr; }
addEventListener('resize', size); size();
const v3 = new T3.Vector3(), scr = (x, y, z) => { v3.set(x, y, z).project(camera); return [(v3.x + 1) / 2 * W, (1 - v3.y) / 2 * H]; }, perPx = () => 2 * (W < H ? cam.s : cam.s * .8 * W / H) / W;
function placeCam(dt) {
  if (G && G.me < 0) { cam.tx = Math.sin(G.t * .07) * 9; cam.tz = Math.cos(G.t * .05) * 13; cam.ts = 15; }
  const k = 1 - Math.exp(-dt * 9); cam.x += (cam.tx - cam.x) * k; cam.z += (cam.tz - cam.z) * k; cam.s += (cam.ts - cam.s) * k; cam.shake = Math.max(0, cam.shake - dt * 1.6); const j = () => (Math.random() - .5) * cam.shake * .5;
  const hw = W < H ? cam.s : cam.s * .8 * W / H, hh = hw * H / W; Object.assign(camera, { left: -hw, right: hw, top: hh, bottom: -hh }); camera.updateProjectionMatrix(); const x = cam.x + j(), z = cam.z + j(); camera.position.set(x + SX * CP * 90, SP * 90, z + CX * CP * 90); camera.lookAt(x, 0, z); camera.updateMatrixWorld();
}
function look(x, z, only) { if (only) { const a = scr(x, 0, z); if (a[0] > W * .14 && a[0] < W * .86 && a[1] > 130 && a[1] < H - 220) return; } cam.tx = clamp(x, -28, 28); cam.tz = clamp(z + (H > W ? 2.5 : 1.5), -30, 33); }

// ---------- Partida ----------
let G = null, B = null, pops = [], tm = [], spd = 1, BT = null, turbo = 1;
const wait = s => new Promise(r => tm.push({ t: s, r })), tween = (d, f) => new Promise(r => tm.push({ t: d, d, f, r }));
function open(S, o) { // o: {me, camp, bat, net, lvl, ai}
  close(); G = Object.assign({ S, me: 0, t: 0, lvl: 1, role: null, list: [], sel: null, undo: 0, bought: 0, hits: 0 }, o); B = new TAB.Board(scene, S); pops = []; tm = []; spd = 1; $('log').innerHTML = ''; $('hint').hidden = true; $('buy').hidden = true;
  const m = Math.max(0, G.me), rs = document.documentElement.style; rs.setProperty('--mio', FAC[S.fac[m]].c); rs.setProperty('--el', FAC[S.fac[1 - m]].c);
  const my = S.units.filter(u => u.s === m), c = my.reduce((a, u) => { const o = S.M.cells[u.p]; return [a[0] + o.x / my.length, a[1] + o.z / my.length]; }, [0, 0]); cam.ts = 12; cam.s = G.me < 0 ? 15 : 17; look(c[0], c[1] - (m ? -4 : 7)); cam.x = cam.tx; cam.z = cam.tz;
  if (G.me >= 0) { $('ui').hidden = true; $('hud').hidden = false; } hud(); G.net ? netRun(G) : run(G);
}
function close() { if (!G) return; if (BT) endScene(); G = null; B.dispose(); B = null; tm = []; }
const demo = () => { const ms = Object.keys(MAPS), S = R.battle({ map: ms[Math.random() * ms.length | 0], fac: ['istmo', Math.random() < .5 ? 'norte' : 'flota'] }); for (let i = 0; i < 6; i++) { const m = R.mover(S); R.aiAttack(S, 1 - m, 1, c => R.apply(S, 1 - m, c)); R.aiMove(S, m, 1, c => R.apply(S, m, c)); R.endPhase(S); } open(S, { me: -1 }); };
const mode = () => G.camp != null && CAMP[G.camp].ai === 'guardia' ? 'guardia' : 0;
async function ai(g, s, kind) { const ev = [], S = g.S, f = c => { const e = R.apply(S, s, c); if (e) ev.push(...e); return !!e; }; kind === 'a' ? R.aiAttack(S, s, g.lvl, f) : R.aiMove(S, s, g.lvl, f, g.me < 0 ? 0 : mode()); if (ev.length && g.me >= 0) say(kind === 'a' ? 'El enemigo ataca' : 'El enemigo se mueve', 'el'); await play(g, ev); }
async function run(g) { // contra la máquina: ella ataca antes de que muevas, y mueve después de que atacas
  await wait(g.me < 0 ? .3 : .7);
  while (G === g && !g.S.over) {
    const S = g.S, m = R.mover(S); spd = 1;
    if (g.me < 0) { await ai(g, 1 - m, 'a'); if (G !== g) return; await ai(g, m, 'm'); }
    else if (m === g.me) { if (S.n) await ai(g, 1 - m, 'a'); if (G !== g) return; await turn(g, 'm'); }
    else { await turn(g, 'a'); if (G !== g) return; await ai(g, m, 'm'); }
    if (G !== g) return; const e = R.endPhase(g.S); await play(g, e); if (G !== g) return; B.sync(g.S); hud();
  }
  if (G === g) ending(g);
}
async function ending(g) { g.role = null; hud(); await wait(1.3); if (G !== g) return; g.me < 0 ? demo() : finish(); }
function turn(g, role) {
  g.role = role; g.list = []; g.base = R.clone(g.S); g.sel = null; g.busy = false; g.bomb = false; spd = 1;
  if (role === 'a' && !anyShot(g) && (g.S.cd[g.me] > 0 || !g.S.bomb[g.me])) { g.role = null; hud(); return Promise.resolve([]); }
  say(role === 'm' ? 'Mueve tus tropas' : 'Elige tus ataques', 'mio'); snd('turno'); if (g.net) g.left = 90; hud(); return new Promise(r => g.done = () => { g.done = null; g.role = null; g.sel = null; g.bomb = false; marks(); $('buy').hidden = true; hud(); r(g.list); });
}
const anyShot = g => g.S.units.some(u => u.s === g.me && shots(g.S, u).length), shots = (S, u) => R.canFire(S, u) ? S.units.filter(t => t.s !== u.s && R.inRange(S, u, t)) : [];
async function order(c) { const g = G; if (!g.role || g.busy) return false; const e = R.apply(g.S, g.me, c); if (!e) { snd('no'); return false; } g.list.push(c); g.busy = true; g.sel = null; g.bomb = false; marks(); hud(); await play(g, e); if (G !== g) return; g.busy = false; if (c[0] === 'b') g.bought++; if (c[0] === 'a') g.hits++; hud(); return true; }
function undo() { const g = G; if (!g || g.role !== 'm' || g.busy || !g.list.length) return; g.list.pop(); g.S = R.clone(g.base); g.list.forEach(c => R.apply(g.S, g.me, c)); g.sel = null; B.sync(g.S); marks(); snd('ui'); hud(); }

// ---------- Animación de los sucesos ----------
const pop = (v, t, c) => pops.push({ x: v.x, y: v.y + 1.7, z: v.z, t, c, a: 0 });
function shoot(v, t) {
  const k = v.k, m = B.muzzle(v), F = B.fx, j = n => (Math.random() - .5) * n, e = () => [t.x + j(.9), t.y + .45 + j(.3), t.z + j(.9)], flash = (r, l = .1) => F.add(...m, { l, r0: r, r1: r * .5, c0: '#fff8dc', c1: '#ffcf7a', c2: '#e08a3a' }), smoke = () => F.add(...m, { l: .8, r0: .16, r1: .5, vy: .7, c0: '#b9b2a4', c1: '#968f83', c2: '#6f6a62' }); snd(k);
  if (['soldado', 'lancha', 'bunker'].includes(k)) { F.fly(m, e(), { v: 42, w: .05, len: .9, hit: .12, c: '#ffe2a0' }); flash(.12, .06); } else if (['antiaereo', 'helicoptero', 'avion'].includes(k)) { F.fly(m, e(), { v: 19, w: .1, len: .5, mis: true, hit: .42, c: '#f4ead2' }); flash(.2); } else { F.fly(m, e(), { v: k === 'tanque' ? 40 : 17, w: .13, len: .7, hit: k === 'tanque' ? .55 : .8, arc: k === 'tanque' ? 0 : 4.5, c: '#ffd58a' }); flash(.45); smoke(); v.sh = .06; }
}
const N = { soldado: 9, lancha: 9, bunker: 9, antiaereo: 4, helicoptero: 4, avion: 4, tanque: 2, artilleria: 2, destructor: 2, convoy: 0 };
async function volley(v, t) {
  const a = Math.atan2(t.x - v.x, t.z - v.z), tur = v.K.L.some(l => l[2] === 'tur') && v.k !== 'antiaereo'; const h0 = v.h, d = wrap(a - h0); if (tur) v.tt = wrap(a - v.h); else await tween(.16, k => v.h = h0 + d * k); if (tur) await wait(.22); const n = N[v.k]; for (let i = 0; i < n; i++) { if (!B) return; shoot(v, t); await wait(n > 5 ? .06 : .17); } await wait(Math.min(.55, Math.hypot(t.x - v.x, t.z - v.z) / (n > 5 ? 42 : 19)));
}
// escena de batalla: termina sola o al tocar la pantalla
function endScene() { const b = BT; if (!b) return; BT = null; b.dispose(); $('bat').hidden = true; $('hud').hidden = !G || G.me < 0; b.done(); }
function combat(g, v, t, e) {
  const M = g.S.M, side = u => ({ s: u.s, k: u.k, hp: u.hp, t: M.cells[u.p].t }), a = side(v), b = side(t), help = M.cells[t.p].n.filter(p => [...B.u.values()].some(o => o.s === v.s && o !== v && o.p === p)).length;
  const fila = (q, x) => `<div class="lado" style="--c:${B.col[q.s]}">${ico(q.k)}<div><strong>${U[q.k].n}</strong><span>${x}</span></div><b>${q.hp}</b></div>`, def = U[b.k].med === 'aire' ? 0 : T[b.t].def * (U[b.k].med === 'agua' ? .5 : 1);
  $('bat').innerHTML = fila(b, T[b.t].n + (def ? ', protege ' + def + '%' : ', sin protección')) + '<p>Toca para saltar</p>' + fila(a, T[a.t].n + (help ? ', apoyo +' + Math.min(3, help) * 10 + '%' : '')); $('bat').hidden = false; $('hud').hidden = true;
  const box = $('bat').querySelectorAll('.lado'); return new Promise(done => { BT = new BAT.Battle(B, { a, b, dmg: e[3], back: e[4] }, snd, (dir, hp) => { const x = box[dir > 0 ? 1 : 0]; x.lastChild.textContent = hp; x.classList.remove('golpe'); void x.offsetWidth; x.classList.add('golpe'); }); BT.done = done; BT.cam.aspect = W / H; BT.cam.updateProjectionMatrix(); });
}
async function play(g, ev) {
  const seen = g.me < 0;
  for (const e of ev) {
    if (G !== g) return; const v = B.u.get(e[1]), C = p => g.S.M.cells[p];
    if (e[0] === 'mueve' && v) { const w = e[2], fl = U[v.k].med === 'aire'; if (v.s !== g.me && !seen) look(C(w[w.length - 1]).x, C(w[w.length - 1]).z, true); v.mv = 1; B.rings(); for (let i = 1; i < w.length; i++) { const a = [v.x, v.y, v.z], o = C(w[i]), y = B.py(w[i], v.k), h0 = v.h, d = wrap(Math.atan2(o.x - v.x, o.z - v.z) - h0); if (!fl && v.s === g.me) snd('paso'); await tween(fl ? .085 : v.k === 'soldado' ? .17 : .125, k => { v.x = a[0] + (o.x - a[0]) * k; v.y = a[1] + (y - a[1]) * k; v.z = a[2] + (o.z - a[2]) * k; v.h = h0 + d * Math.min(1, k * 1.6); }); if (G !== g) return; } v.p = w[w.length - 1]; v.mv = 0; v.tt = 0; B.rings(); await wait(.06); }
    else if (e[0] === 'ataca' && v) { const t = B.u.get(e[2]); if (!t) continue; if (!seen) look((v.x + t.x) / 2, (v.z + t.z) / 2, true); await wait(.12); if (save.esc && !seen) { await combat(g, v, t, e); if (G !== g) return; if (e[3]) { t.hp -= e[3]; pop(t, '−' + e[3], t.s === g.me ? '#ff7d63' : '#ffe08a'); } if (e[4]) { v.hp -= e[4]; pop(v, '−' + e[4], v.s === g.me ? '#ff7d63' : '#ffe08a'); } await wait(.3); continue; } await volley(v, t); if (G !== g) return; if (e[3]) { t.hp -= e[3]; pop(t, '−' + e[3], t.s === g.me ? '#ff7d63' : '#ffe08a'); t.sh = .16; snd('golpe'); } if (e[4]) { await wait(.25); await volley(t, v); if (G !== g) return; v.hp -= e[4]; pop(v, '−' + e[4], v.s === g.me ? '#ff7d63' : '#ffe08a'); v.sh = .16; snd('golpe'); } await wait(.32); v.tt = t.tt = 0; }
    else if (e[0] === 'muere' && v) { const k = v.k === 'soldado' ? .5 : v.k === 'destructor' || v.k === 'bunker' ? 1.7 : 1; B.fx.boom(v.x, v.y, v.z, k); if (k > .5) { cam.shake = .5 * k; setTimeout(() => B && B.fx.boom(v.x + .5, v.y + .2, v.z - .3, k * .7), 130); } snd('boom'); B.kill(v.id); B.rings(); if (!seen) say(e[4] === g.me ? 'Perdiste ' + U[e[3]].n.toLowerCase() : U[e[3]].n + (e[3] === 'soldado' ? ' enemigos fuera' : ' enemigo fuera'), e[4] === g.me ? 'bad' : 'ok'); await wait(.45); }
    else if (e[0] === 'bomba') { const o = C(e[1]); if (!seen) look(o.x, o.z, true); snd('alarma'); for (let i = 0; i < 3; i++) { B.fx.ring(o.x, o.z, 4.6, '#ff4a2a', .4); await wait(.26); } if (G !== g) return; const s = R.mover(g.S) === g.me ? 1 - g.me : g.me, p = B.make({ s: s < 0 || s > 1 ? 0 : s, k: 'avion', id: 0, p: e[1], hp: 10 }); p.g.scale.setScalar(1.35); snd('avion'); let hit = 0; await tween(1.1, k => { p.g.position.set(o.x - 26 + k * 52, 6, o.z + 9 - k * 18); p.g.rotation.set(0, Math.atan2(52, -18), 0); if (k > .46 && !hit) { hit = 1; [[0, 0], ...o.n.map(i => [C(i).x - o.x, C(i).z - o.z])].forEach(([x, z], i) => setTimeout(() => { if (B) { B.fx.boom(o.x + x * .7, .2, o.z + z * .7, 1.05); if (i % 2 === 0) snd('boom'); cam.shake = .8; } }, i * 55)); } }); if (G !== g) return; B.g.remove(p.g); for (const [id, d] of e[2]) { const t = B.u.get(id); if (t) { t.hp -= Math.min(t.hp, d); pop(t, '−' + d, t.s === g.me ? '#ff7d63' : '#ffe08a'); } } await wait(.4); }
    else if (e[0] === 'llega') { const u = R.byId(g.S, e[1]) || null; if (!u || B.u.has(u.id)) continue; const n = B.make(u), o = C(e[2]); Object.assign(n, { x: o.x, z: o.z, y: B.py(e[2], u.k), p: e[2] }); B.u.set(u.id, n); if (u.s !== g.me && !seen) look(o.x, o.z, true); if (u.s === g.me) snd('orden'); await tween(.24, k => n.g.scale.setScalar(.2 + .8 * k)); if (G !== g) return; n.g.scale.setScalar(1); B.rings(); }
    else if (e[0] === 'captura' || e[0] === 'inicia') { const o = C(e[1]), f = B.flags.get(e[1]), done = e[0] === 'captura'; if (!seen) { look(o.x, o.z, true); const mine = e[2] === g.me, t = T[o.t].n; say(done ? (mine ? t + ' capturado' : 'El enemigo capturó ' + (o.t === 'F' ? 'una ' : 'un ') + t.toLowerCase()) : mine ? 'Capturando: aguanta ahí un turno más' : 'El enemigo está capturando', done ? mine ? 'ok' : 'bad' : mine ? '' : 'bad'); snd(done ? mine ? 'toma' : 'pierde' : 'ui'); } const y0 = f.f.position.y; await tween(.35, k => { f.f.position.y = done ? f.y + 1.2 + 1.4 * k : y0 + (f.y + 1.6 - y0) * k; if (done) f.f.material.color.set(B.col[e[2]]); }); await wait(.3); }
    else if (e[0] === 'repara' && v) { v.hp = Math.min(10, v.hp + 2); pop(v, '+2', '#9be39a'); }
    else if (e[0] === 'renta' && e[1] === g.me) say('Recibes ' + e[2] + ' de fondos', 'ok'); else if (e[0] === 'oleada' && !seen) { say('Llegan refuerzos enemigos', 'bad'); snd('alarma'); await wait(.5); }
  }
}
function say(t, c = '') { if (!G || G.me < 0) return; const s = document.createElement('span'); s.textContent = t; s.className = c; $('log').append(s); while ($('log').children.length > 2) $('log').firstChild.remove(); setTimeout(() => s.remove(), 2600); }

// ---------- Marcas de alcance ----------
function marks() {
  const g = G; if (!B) return; ['mov', 'atk', 'sel', 'rng'].forEach(n => B.mark(n)); g.prev = null; g.R = null; if (!g.role) return; const S = g.S;
  if (g.bomb) { const c = S.units.filter(u => u.s !== g.me && U[u.k].med !== 'aire').map(u => u.p); B.mark('atk', c, '#ff4a2a', .4); return; }
  const u = g.sel != null && R.byId(S, g.sel); if (!u) { if (g.role === 'a') B.mark('sel', S.units.filter(o => o.s === g.me && shots(S, o).length).map(o => o.p), '#ffffff', .95, .7, .8); else B.mark('sel', S.units.filter(o => o.s === g.me && !o.mv && U[o.k].mov).map(o => o.p), '#ffffff', .7, .73, .79); return; }
  B.mark('sel', [u.p], '#ffffff', 1, .66, .8);
  if (u.s !== g.me) { const r = R.reach({ ...S, units: S.units.map(o => ({ ...o })) }, { ...u, mv: 0 }), z = new Set(), [a, b] = U[u.k].r; for (const [p] of r) { if (U[u.k].quieta && p !== u.p) continue; for (const o of S.M.cells) { const d = R.hd(S.M, p, o.i); if (b && d >= a && d <= b) z.add(o.i); } } z.delete(u.p); B.mark('rng', [...z], '#ff5a3c', .2); return; }
  if (g.role === 'm' && !u.mv && U[u.k].mov) { g.R = R.reach(S, u); B.mark('mov', [...g.R.keys()].filter(p => p !== u.p && R.canStop(S, u, p)), '#dff1ff', .36); }
  if (g.role === 'a') { g.prev = shots(S, u).map(t => [t, ...R.preview(S, u, t)]); B.mark('atk', g.prev.map(p => p[0].p), '#ff4a2a', .55); const [a, b] = U[u.k].r; if (b > 1) B.mark('rng', S.M.cells.filter(o => { const d = R.hd(S.M, u.p, o.i); return d >= a && d <= b; }).map(o => o.i), '#ff8a5c', .12); }
}

// ---------- Capa 2D: fuerza, daño previsto ----------
const F = s => `700 ${s}px "Saira Semi Condensed",sans-serif`;
function rr(x, y, w, h, r) { cx.beginPath(); cx.moveTo(x + r, y); cx.arcTo(x + w, y, x + w, y + h, r); cx.arcTo(x + w, y + h, x, y + h, r); cx.arcTo(x, y + h, x, y, r); cx.arcTo(x, y, x + w, y, r); cx.fill(); }
function draw(dt) {
  cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, H); if (!G || G.me < 0) return; const g = G, S = g.S, k = clamp(1 / perPx() / 14, .72, 1.15); cx.textAlign = 'center'; cx.textBaseline = 'middle';
  for (const v of B.u.values()) { const u = R.byId(S, v.id), o = S.M.cells[v.p], gx = v.mv ? v.x : o.x, gz = v.mv ? v.z : o.z, a = scr(gx + (CX * 1.15 + SX * 1.15), .1, gz + (-SX * 1.15 + CX * 1.15)), x = Math.round(a[0]), y = Math.round(a[1]); if (x < -30 || x > W + 30 || y < -30 || y > H + 30) continue; const idle = u && u.s === g.me && (g.role === 'm' ? u.mv || !U[u.k].mov : g.role === 'a' ? !shots(S, u).length : false);
    const w = (v.hp > 9 ? 25 : 21) * k, h = 19 * k; cx.globalAlpha = idle ? .62 : 1; cx.fillStyle = '#101416'; rr(x - w / 2 - 2, y - h / 2 - 2, w + 4, h + 4, 5); cx.fillStyle = B.col[v.s]; rr(x - w / 2, y - h / 2, w, h, 4); cx.fillStyle = '#101416'; cx.font = F(16 * k); cx.fillText(Math.max(0, v.hp), x, y + 1); if (u && u.xp) { cx.fillStyle = '#ffe08a'; for (let i = 0; i < Math.min(3, u.xp); i++) { cx.beginPath(); cx.arc(x - 5 + i * 5, y - h / 2 - 5, 2, 0, 7); cx.fill(); } } cx.globalAlpha = 1; }
  if (g.prev) for (const [t, d, c] of g.prev) { const v = B.u.get(t.id); if (!v) continue; const a = scr(v.x, v.y + 2.3, v.z), y = a[1] - 10; cx.font = F(17); const s = '−' + d + (d >= t.hp ? ' cae' : ''), s2 = c ? 'recibes −' + c : ''; const w = Math.max(cx.measureText(s).width, s2 ? 78 : 0) + 14, h = s2 ? 39 : 23; cx.fillStyle = '#f3e9d2'; rr(a[0] - w / 2, y - h, w, h, 6); cx.fillStyle = '#a32512'; cx.fillText(s, a[0], y - h + 12); if (s2) { cx.fillStyle = '#23292b'; cx.font = F(14); cx.fillText(s2, a[0], y - 10); } }
  pops = pops.filter(p => (p.a += dt) < 1.1); for (const p of pops) { const a = scr(p.x, p.y + p.a * 1.5, p.z); cx.globalAlpha = Math.min(1, (1.1 - p.a) * 3); cx.font = F(26); cx.lineWidth = 5; cx.strokeStyle = '#101416'; cx.lineJoin = 'round'; cx.strokeText(p.t, a[0], a[1]); cx.fillStyle = p.c; cx.fillText(p.t, a[0], a[1]); cx.globalAlpha = 1; }
}

// ---------- Ciclo ----------
let pt = performance.now(), slow = 0, fr = 0;
function loop(n) {
  requestAnimationFrame(loop); const dt = Math.min(.08, Math.max(.001, (n - pt) / 1000)); pt = n; if (!G) return; G.t += dt;
  if (++fr > 60) { slow = slow * .97 + dt * .03; if (slow > .034 && q > .55) { q = Math.max(.55, q - .15); slow = .02; fr = 0; size(); if (q < .7) ren.shadowMap.type = T3.BasicShadowMap; } }
  const d = dt * spd * turbo; if (BT) { if (BT.update(d)) endScene(); else { ren.render(BT.scene, BT.cam); cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, ov.width, ov.height); return; } if (!G) return; } const cur = tm; tm = []; const keepT = []; for (const t of cur) { t.t -= d; if (t.f) t.f(Math.min(1, 1 - Math.max(0, t.t) / t.d)); if (t.t <= 0) t.r(); else keepT.push(t); } tm = keepT.concat(tm); if (!B) return;
  if (G.net && G.role && (G.left -= dt) < 0 && !G.busy) G.done(); if (G.net && G.role && (G.sec !== Math.ceil(G.left))) { G.sec = Math.ceil(G.left); goal(); }
  placeCam(dt); B.update(d); B.sun.target.position.set(cam.x, 0, cam.z); B.sun.position.set(cam.x + B.L.sd[0], B.L.sd[1], cam.z + B.L.sd[2]); ren.render(scene, camera); draw(dt);
}

// ---------- Interfaz ----------
const alc = k => U[k].r[0] === U[k].r[1] ? U[k].r[1] : U[k].r.join(' a '), fza = k => [['Tierra', 'tanque', 'soldado'], ['Aire', 'helicoptero', 'avion'], ['Mar', 'lancha', 'destructor']].map(([n, a, b]) => { const v = Math.round((DMG[k][a] + DMG[k][b]) / 2) || 0; return `<em>${n}<u><s style="width:${v * 10}%"></s></u></em>`; }).join('');
function goal() {
  const g = G, S = g.S, a = S.goal, rd = R.round(S), own = s => S.own.filter(o => o === s).length; $('fase').textContent = g.role === 'm' ? 'Mueves' : g.role === 'a' ? 'Atacas' : g.waiting ? 'Espera' : 'Enemigo'; $('fase').className = g.role ? 'on' : '';
  $('ronda').textContent = `Ronda ${Math.min(rd, a.T || 99)}${a.T ? ' de ' + a.T : ''}` + (g.net && g.role ? ` · ${Math.max(0, Math.ceil(g.left))} s` : ''); $('fondos').textContent = S.cash[g.me];
  $('meta').textContent = a.k === 'tomar' ? `Depósitos: ${S.M.cells.filter(o => o.t === 'c' && S.own[o.i] === 0).length} de ${a.c}` : a.k === 'eliminar' ? `Enemigos: ${S.units.filter(u => u.s !== g.me).length}` : a.k === 'resistir' ? 'Conserva el faro' : a.k === 'escolta' ? (() => { const c = S.units.find(u => u.k === 'convoy'); return c ? `Convoy a ${R.hd(S.M, c.p, a.p)} casillas` : 'Convoy perdido'; })() : a.k === 'fortin' ? (() => { const c = S.units.find(u => u.k === 'bunker'); return `Fortín: ${c ? c.hp : 0} de 10`; })() : `Edificios: ${own(g.me)} contra ${own(1 - g.me)}`;
}
const wins = k => BUY.filter(o => DMG[k][o] >= 7).map(o => U[o].n.toLowerCase()).join(', '), fuerte = k => U[k].cap ? 'Captura edificios' : wins(k) ? 'Fuerte contra: ' + wins(k) : k === 'convoy' ? 'No ataca' : 'Se defiende de todo';
function hud() {
  const g = G; if (!g || g.me < 0) return; goal(); const S = g.S, u = g.sel != null && R.byId(S, g.sel), left = g.role === 'm' ? S.units.filter(o => o.s === g.me && !o.mv && U[o.k].mov).length : g.role === 'a' ? S.units.filter(o => o.s === g.me && shots(S, o).length).length : 0;
  let h = ''; if (u) { const t = S.M.cells[u.p].t; h = `${ico(u.k)}<div><strong>${U[u.k].n} <i>${u.hp}/10</i></strong><span>${T[t].n}${T[t].def && U[u.k].med !== 'aire' ? ', protege ' + T[t].def + '%' : ''}${g.role === 'a' && u.s === g.me && !shots(S, u).length ? '. Sin blancos' : ''}</span><span>${fuerte(u.k)}</span></div><div class="dat"><em>Mueve <b>${Math.floor(U[u.k].mov / 2)}</b></em><em>Alcance <b>${U[u.k].r[1] ? alc(u.k) : 'no'}</b></em>${fza(u.k)}</div>`; }
  else if (g.cell != null) { const o = S.M.cells[g.cell], w = S.own[g.cell]; h = `<div><strong>${T[o.t].n}</strong><span>${EDIF.includes(o.t) ? (w === g.me ? 'Tuyo' : w === 1 - g.me ? 'Enemigo' : 'Sin dueño') + '. Da 40 de fondos y repara 2' : 'Protege ' + T[o.t].def + '%'}${T[o.t].hace ? '. Produce ' + T[o.t].hace.map(k => U[k].n.toLowerCase()).join(', ') : ''}</span></div>`; }
  $('info').innerHTML = h; $('info').hidden = !h; const f = $('fin'); f.disabled = !g.role || g.busy; f.innerHTML = g.role === 'm' ? `Terminar movimiento<small>${left ? 'Faltan ' + left : 'Todos listos'}</small>` : g.role === 'a' ? `Terminar ataque<small>${left ? left + (left > 1 ? ' pueden atacar' : ' puede atacar') : 'Nadie más puede atacar'}</small>` : g.waiting ? 'Esperando al rival…' : 'Turno enemigo<small>Toca el mapa para acelerar</small>'; f.className = 'big' + (g.role && !left ? ' or' : '');
  $('desh').hidden = g.role !== 'm'; $('desh').disabled = !g.list.length || g.busy; $('bomb').hidden = !S.bomb[g.me]; $('bomb').disabled = g.role !== 'a' || S.cd[g.me] > 0; $('bomb').classList.toggle('on', !!g.bomb); $('bomb').querySelector('small').textContent = S.cd[g.me] > 0 ? S.cd[g.me] + (S.cd[g.me] > 1 ? ' rondas' : ' ronda') : 'Listo'; $('sig').disabled = !left; hint();
}
const tutor = [
  ['Toca uno de tus <b>soldados</b>.', g => g.sel != null && (R.byId(g.S, g.sel) || {}).k === 'soldado' || g.list.length],
  ['Las casillas claras son su alcance. Acércalo a un <b>depósito</b> con bandera clara: los soldados los capturan.', g => g.list.length || g.S.n],
  ['Mueve los demás y toca <b>Terminar movimiento</b>. Si te equivocas, usa Deshacer.', g => g.S.n],
  ['Para capturar, un soldado termina <b>dos turnos seguidos</b> sobre el edificio.', g => g.S.n >= 4 || g.role === 'a'],
  ['Toca una unidad marcada y luego el blanco rojo. El daño se ve <b>antes</b> de atacar.', g => g.hits || g.S.n >= 8],
  ['Toca tu <b>fábrica</b> o tu <b>cuartel</b> para comprar tropas con tus fondos.', g => g.bought || g.S.n >= 14]
];
function hint() { const g = G, h = $('hint'); let t = ''; if (g.bomb) t = 'Toca el centro del <b>bombardeo</b>. Daña esa casilla y las seis de alrededor.'; else if (g.note) t = g.note; else if (g.camp != null && CAMP[g.camp].tut) { g.tu = g.tu || 0; while (g.tu < tutor.length && tutor[g.tu][1](g)) g.tu++; t = g.role && g.tu < tutor.length ? tutor[g.tu][0] : ''; } else if (g.camp != null && g.S.n < 2 && !g.list.length && g.role) t = CAMP[g.camp].tip; if (h.dataset.t !== t) { h.dataset.t = t; h.innerHTML = t; } h.hidden = !t; }
$('fin').onclick = () => { if (G && G.done && !G.busy) { snd('orden'); G.done(); } }; $('desh').onclick = undo; $('pausa').onclick = () => { snd('ui'); pauseMenu(); };
$('bomb').onclick = () => { if (!G || G.role !== 'a' || G.busy) return; G.bomb = !G.bomb; G.sel = null; snd('ui'); marks(); hud(); };
$('sig').onclick = () => { const g = G; if (!g || !g.role) return; const l = g.S.units.filter(o => o.s === g.me && (g.role === 'm' ? !o.mv && U[o.k].mov : shots(g.S, o).length)); if (!l.length) return; const i = l.findIndex(o => o.id === g.sel), u = l[(i + 1) % l.length]; pick(u); const o = g.S.M.cells[u.p]; look(o.x, o.z); };
$('todo').onclick = () => { snd('ui'); if (cam.ts > 20) cam.ts = 12; else { cam.ts = W < H ? 31 : 24; cam.tx = 0; cam.tz = 3; } };
function pick(u) { G.sel = u.id; G.cell = null; G.bomb = false; $('buy').hidden = true; snd('ui'); marks(); hud(); }
function shop(p) { const S = G.S, b = $('buy'); b.innerHTML = T[S.M.cells[p].t].hace.filter(k => !S.only || S.only.includes(k)).map(k => { const w = R.why(S, G.me, k, p); return `<button data-b="${k}" class="${w ? 'no' : ''}">${ico(k)}<span><strong>${U[k].n}</strong><small>${fuerte(k)}</small></span><b>${U[k].cost}</b></button>`; }).join(''); b.dataset.p = p; b.hidden = false; }
$('buy').onclick = async e => { const b = e.target.closest('[data-b]'); if (!b) return; const p = +$('buy').dataset.p, w = R.why(G.S, G.me, b.dataset.b, p); if (w) { snd('no'); return say(w === 'cupo' ? 'Máximo 10 unidades' : w === 'ocupado' ? 'La casilla está ocupada' : 'No alcanzan los fondos', 'bad'); } $('buy').hidden = true; G.cell = null; order(['b', b.dataset.b, p]); };

// ---------- Toques ----------
function cellAt(x, y) { let b = null, bd = 1e9; for (const o of G.S.M.cells) { const a = scr(o.x, Math.max(TAB.AGUA, B.y(o.x, o.z)), o.z), d = (a[0] - x) ** 2 + ((a[1] - y) / SP) ** 2; if (d < bd) { bd = d; b = o; } } for (const v of B.u.values()) if (U[v.k].med === 'aire') { const a = scr(v.x, v.y, v.z), d = ((a[0] - x) ** 2 + (a[1] - y) ** 2) * 1.5; if (d < bd) { bd = d; b = G.S.M.cells[v.p]; } } return Math.sqrt(bd) * perPx() < 3.2 ? b : null; }
function tap(x, y) {
  x -= OX; const g = G; if (BT) return endScene(); if (!g || g.me < 0) return; if (!g.role || g.busy) { if (!g.role) spd = 3.5; return; } const S = g.S, o = cellAt(x, y); $('buy').hidden = true; g.cell = null; if (!o) { g.sel = null; g.bomb = false; marks(); return hud(); }
  if (g.bomb) return void order(['p', o.i]); const u = R.unitAt(S, o.i), s = g.sel != null && R.byId(S, g.sel);
  if (s && s.s === g.me) { if (g.role === 'm' && !u && g.R && g.R.has(o.i)) return void order(['m', s.id, o.i]); if (g.role === 'a' && u && u.s !== g.me && R.canFire(S, s) && R.inRange(S, s, u)) return void order(['a', s.id, u.id]); }
  if (u) { if (s && u.id === s.id) { g.sel = null; if (S.own[o.i] === g.me) g.cell = o.i; marks(); return hud(); } return pick(u); }
  g.sel = null; marks(); if (EDIF.includes(o.t) || !s) g.cell = o.i; if (g.role === 'm' && S.own[o.i] === g.me && T[o.t].hace) { shop(o.i); snd('ui'); } hud();
}
const pts = new Map(); let drag = 0, t0 = 0, two = null;
ov.addEventListener('pointerdown', e => { audio(); if (!G || G.me < 0) return; if (BT) { pts.clear(); return endScene(); } ov.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 1) { drag = 0; t0 = performance.now(); } else drag = 99; two = null; });
ov.addEventListener('pointermove', e => { const p = pts.get(e.pointerId); if (!p || !G) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; p[0] = e.clientX; p[1] = e.clientY; if (pts.size === 1) { drag += Math.abs(dx) + Math.abs(dy); if (drag > 9) pan(dx, dy); } else if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (two) { cam.ts = cam.s = clamp(cam.s * two / d, 7, 32); pan(dx / 2, dy / 2); } two = d; } });
function pan(dx, dy) { const k = perPx(); dx *= k; dy *= k / SP; cam.tx = clamp(cam.tx - dx * CX - dy * SX, -28, 28); cam.tz = clamp(cam.tz + dx * SX - dy * CX, -30, 33); cam.x = cam.tx; cam.z = cam.tz; }
const up = e => { if (!pts.delete(e.pointerId)) return; two = null; if (e.type === 'pointerup' && !pts.size && drag < 10 && performance.now() - t0 < 700) tap(e.clientX, e.clientY); };
ov.addEventListener('pointerup', up); ov.addEventListener('pointercancel', up); ov.addEventListener('contextmenu', e => e.preventDefault()); ov.addEventListener('wheel', e => { e.preventDefault(); cam.ts = clamp(cam.ts * (1 + e.deltaY * .001), 7, 32); }, { passive: false }); document.addEventListener('gesturestart', e => e.preventDefault());

// ---------- Menús ----------
const ui = $('ui'), show = (h, c = 'panel') => { ui.hidden = false; ui.className = c; ui.innerHTML = c === 'panel' ? `<div class="w">${h}</div>` : h; ui.scrollTop = 0; }, act = {};
ui.addEventListener('click', e => { audio(); const b = e.target.closest('[data-go]'); if (!b || b.disabled) return; const [f, ...a] = b.dataset.go.split(' '); snd('ui'); act[f](...a); });
const st = n => `<span class="st" aria-label="${n || 0} de 3 estrellas">${'★'.repeat(n || 0)}<s>${'★'.repeat(3 - (n || 0))}</s></span>`, back = (t = 'Volver', g = 'inicio') => `<button class="back" data-go="${g}">‹ ${t}</button>`;
act.inicio = () => { leave(); $('hud').hidden = true; if (!G || G.me >= 0) demo(); const n = save.st.filter(Boolean).length;
  show(`<h1>Frente<br>Istmo</h1><div class="menu"><button class="big or" data-go="campana">Campaña<small>${n} de ${CAMP.length} misiones</small></button><button class="big" data-go="linea">Duelo en línea<small>1 contra 1</small></button><div class="two"><button class="big alt" data-go="batalla">Batalla</button><button class="big alt" data-go="ejercito">Ejército</button></div><div class="two"><button class="big alt" data-go="ayuda">Reglas</button><button class="big alt" data-go="sonido">Sonido: ${save.snd ? 'sí' : 'no'}</button></div></div>`, 'inicio'); };
act.sonido = () => { save.snd = save.snd ? 0 : 1; keep(); if (save.snd) audio(); act.inicio(); };
act.campana = () => show(back() + `<h2>Campaña</h2><p>La Liga del Istmo contra quienes cerraron el canal. Gana estrellas y gástalas en tu ejército.</p>` + CAMP.map((m, i) => `<button class="mis" data-go="mision ${i}" ${i && !save.st[i - 1] ? 'disabled' : ''}><b>${i + 1}</b><div><strong>${m.t}</strong><span>${MAPS[m.map].n}</span></div>${st(save.st[i])}</button>`).join(''));
act.mision = i => { const m = CAMP[i = +i]; show(back('Campaña', 'campana') + `<h2>${m.t}</h2><p class="dim">${MAPS[m.map].n}</p><p>${m.txt}</p><p><b class="or">Objetivo:</b> ${m.obj}.</p><p>${m.tip}</p><div class="gap"></div><button class="big or" style="width:100%" data-go="jugar ${i}">Desplegar</button>`); };
act.jugar = i => open(R.mission(+i, save.up), { me: 0, camp: +i, lvl: CAMP[+i].lvl });
const facs = (v, g) => Object.entries(FAC).map(([k, f]) => `<button class="${v === k ? 'on' : ''}" data-go="${g} fac ${k}"><i style="background:${f.c}"></i>${f.n}<small>${f.d}</small></button>`).join(''), maps = (v, g) => Object.entries(MAPS).map(([k, m]) => `<button class="${v === k ? 'on' : ''}" data-go="${g} map ${k}">${m.n}<small>${m.dock ? 'Con barcos' : 'Sin barcos'}</small></button>`).join('');
act.batalla = () => show(back() + `<h2>Batalla</h2><p>Toma el cuartel enemigo. Si nadie lo logra en 20 rondas, cuentan los edificios y las tropas en pie.</p><div class="lab">Mapa</div><div class="opt">${maps(save.map, 'pon')}</div><div class="lab">Tu bando</div><div class="opt">${facs(save.fac, 'pon')}</div><div class="lab">Dificultad</div><div class="opt">${['Recluta', 'Veterano', 'Implacable'].map((n, i) => `<button class="${+save.lvl === i ? 'on' : ''}" data-go="pon lvl ${i}">${n}</button>`).join('')}</div><div class="gap"></div><button class="big or" style="width:100%" data-go="pelear">Empezar batalla</button>`);
act.pon = (k, v) => { const y = ui.scrollTop; save[k] = k === 'lvl' ? +v : v; keep(); act.batalla(); ui.scrollTop = y; };
act.pelear = () => open(R.battle({ map: save.map, fac: [save.fac, save.fac === 'norte' ? 'flota' : 'norte'], inc: [.7, 1, 1.15][save.lvl] }), { me: 0, bat: 1, lvl: +save.lvl });
act.ejercito = () => { const f = stars() - spent(); show(back() + `<h2>Ejército</h2><p>Tienes <b class="oro">${f} ★</b>. Cada nivel da 10% más de daño en la campaña. En línea todos juegan sin mejoras.</p>` + BUY.map(k => { const l = save.up[k] || 0; return `<div class="arm">${ico(k)}<div><strong>${U[k].n}${l ? ' · nivel ' + l : ''}</strong><span>${fuerte(k)}</span></div><button data-go="mejora ${k}" ${l >= 3 || f < l + 1 ? 'disabled' : ''}>${l >= 3 ? 'Máximo' : l + 1 + ' ★'}</button></div>`; }).join('')); };
act.mejora = k => { const l = save.up[k] || 0; if (l < 3 && stars() - spent() >= l + 1) { save.up[k] = l + 1; keep(); snd('toma'); } const y = ui.scrollTop; act.ejercito(); ui.scrollTop = y; };
act.ayuda = () => show(back() + `<h2>Reglas</h2><p><b>Turno:</b> primero mueves todas tus tropas, luego atacas con todas.</p><p><b>Ataque:</b> el daño se muestra antes de confirmar. Quien queda en pie y está al lado responde. Cada aliado junto al blanco suma 10%.</p><p><b>Terreno:</b> bosque protege 30%, colina 20%, montaña 45%, edificios hasta 45%. Por carretera se avanza el doble.</p><p><b>Capturar:</b> un soldado termina dos turnos seguidos sobre el edificio. Cada edificio da 40 de fondos y repara 2 puntos.</p><p><b>Producir:</b> fábrica para tierra, aeródromo para aire, puerto para barcos.</p><p><b>Artillería:</b> dispara de 2 a 4 casillas, pero no si se movió.</p><p><b>Bombardeo:</b> cada 4 rondas, durante tu ataque.</p><div class="lab">Unidades</div>` + BUY.map(k => `<div class="arm">${ico(k)}<div><strong>${U[k].n}</strong><span>${fuerte(k)}. Mueve ${Math.floor(U[k].mov / 2)}, alcance ${alc(k)}</span></div><span class="oro">${U[k].cost}</span></div>`).join(''));
function pauseMenu() { if (!G || G.S.over) return; show(`<h2>Pausa</h2><p>${G.net ? 'En línea el tiempo sigue corriendo.' : G.camp != null ? CAMP[G.camp].obj + '.' : 'Toma el cuartel enemigo.'}</p><div class="menu"><button class="big or" data-go="seguir">Seguir</button>${G.net ? '' : '<button class="big alt" data-go="repetir">Reiniciar</button>'}<button class="big alt" data-go="escenas">Escenas de batalla: ${save.esc ? 'sí' : 'no'}</button><button class="big alt" data-go="inicio">${G.net ? 'Rendirse y salir' : 'Salir al menú'}</button></div>`); }
act.escenas = () => { save.esc = save.esc ? 0 : 1; keep(); pauseMenu(); }; act.seguir = () => { ui.hidden = true; }; act.repetir = () => G.camp != null ? act.jugar(G.camp) : act.pelear();
function finish() {
  const S = G.S, w = S.over.w === G.me, rd = R.round(S); let s = 0, extra = '';
  if (G.camp != null) { const m = CAMP[G.camp]; if (w) { s = 1 + (m.byLoss ? (S.lost[0] <= 5) + (S.lost[0] <= 2) : (rd <= m.par[1]) + (rd <= m.par[0])); if (s > (save.st[G.camp] || 0)) { save.st[G.camp] = s; keep(); } } extra = `<div class="st fin">${st(s)}</div><p>${s < 3 ? 'Para 3 estrellas: ' + (m.byLoss ? 'pierde 2 unidades o menos.' : 'gana en ' + m.par[0] + ' rondas o menos.') : 'Misión perfecta.'}</p>`; }
  const b = G.net ? `<button class="big or" data-go="revancha">Pedir revancha</button>` : G.camp != null ? (w && G.camp < CAMP.length - 1 ? `<button class="big or" data-go="mision ${G.camp + 1}">Siguiente misión</button><button class="big alt" data-go="ejercito">Mejorar ejército</button><button class="big alt" data-go="repetir">Repetir</button>` : `<button class="big or" data-go="repetir">${w ? 'Repetir' : 'Intentar de nuevo'}</button>`) : `<button class="big or" data-go="repetir">Otra batalla</button>`;
  const y = G.camp === CAMP.length - 1 && w ? 'El canal vuelve a ser de todos. Terminaste la campaña' : G.me === 1 ? (/cuartel$/.test(S.over.y) ? 'Cayó el cuartel ' + (w ? 'enemigo' : 'tuyo') : S.over.y) : S.over.y; $('hud').hidden = true; show(`<div class="gap"></div><h2 class="res0 ${w ? 'or' : ''}">${w ? 'Victoria' : 'Derrota'}</h2><p style="font-size:19px">${esc(y)}.</p>${extra}<div class="res"><div><b>${rd}</b>Rondas</div><div><b>${S.kills[G.me]}</b>Destruidas</div><div><b>${S.lost[G.me]}</b>Perdidas</div></div><div class="menu">${b}<button class="big alt" data-go="inicio">Menú</button></div>`); snd(w ? 'toma' : 'pierde');
}

// ---------- Duelo en línea ----------
const On = { net: null, ch: null, map: 'olmedo' };
const clean = p => ({ n: String((p && p.n) || 'Rival').slice(0, 14), f: FAC[p && p.f] ? p.f : 'norte', m: MAPS[p && p.m] ? p.m : 'olmedo', c: /^[a-z]{4}$/.test(p && p.c) ? p.c : '' });
act.linea = async () => {
  show(back() + `<h2>Duelo en línea</h2><p>Uno contra uno, por turnos y en vivo. Mientras tú mueves, el otro ataca: nadie espera de más.</p><div class="lab">Tu nombre</div><input id="nick" maxlength="14" autocomplete="off" placeholder="Comandante" value="${esc(save.nick)}"><div class="lab">Tu bando</div><div class="opt">${facs(save.fac, 'linpon')}</div><div id="lin"><p class="lab">Conectando…</p></div>`);
  $('nick').oninput = e => { save.nick = e.target.value.slice(0, 14); keep(); };
  if (!On.net) { On.net = await RED.connect(); if (On.net) On.net.onPeers(() => { if ($('abiertas')) abiertas(); if (On.fast) rapida(); }, () => { On.net = null; }); }
  const L = $('lin'); if (!L) return; if (!On.net) return L.innerHTML = `<div class="gap"></div><p>${RED.enClaude ? 'Aquí no se pudo abrir la conexión en línea. Entra al juego con tu sesión de Claude iniciada y vuelve a intentar.' : 'No hay conexión con el servidor del juego.'}</p><button class="big alt" data-go="linea">Reintentar</button>`;
  L.innerHTML = `<div class="gap"></div><div class="menu" style="max-width:none"><button class="big or" data-go="rapida">Partida rápida</button><button class="big" data-go="crear">Crear sala<small>con código</small></button></div><div class="lab">Entrar con código</div><div style="display:grid;grid-template-columns:minmax(0,1fr) 110px;gap:8px"><input id="cod" maxlength="4" autocapitalize="characters" autocomplete="off" placeholder="ABCD"><button class="big alt" style="justify-content:center;min-height:50px" data-go="unirse">Entrar</button></div><div class="lab">Salas abiertas</div><div id="abiertas"></div>${RED.enClaude ? '<div class="gap"></div><claude-share hidden><button class="big alt" style="width:100%">Invitar a un amigo</button></claude-share>' : ''}`; abiertas();
};
act.linpon = (k, v) => { save[k] = v; keep(); const y = ui.scrollTop; act.linea(); ui.scrollTop = y; };
const rooms = () => On.net.peers().filter(p => !p.sameTab && p.presence.open).map(p => ({ peer: p.peer, ...clean(p.presence.open) })).filter(o => o.c);
function abiertas() { const r = rooms(), k = JSON.stringify(r), e = $('abiertas'); if (e.dataset.k === k) return; e.dataset.k = k; e.innerHTML = r.length ? r.map(o => `<button class="mis" style="grid-template-columns:minmax(0,1fr) auto" data-go="unirse ${o.c}"><div><strong>${esc(o.n)}</strong><span>${MAPS[o.m].n}</span></div><span>Jugar ›</span></button>`).join('') : '<p class="dim">Todavía nadie espera rival. Crea una sala y comparte el código.</p>'; }
const nick = () => (save.nick || 'Comandante').slice(0, 14);
act.crear = () => { show(back('Duelo en línea', 'linea') + `<h2>Crear sala</h2><div class="lab">Mapa</div><div class="opt">${maps(On.map, 'crpon')}</div><div class="gap"></div><button class="big or" style="width:100%" data-go="abrir">Abrir sala</button>`); };
act.crpon = (k, v) => { On.map = v; act.crear(); };
act.abrir = () => host(false);
async function host(fast) {
  leave(); const A = 'abcdefghjkmnpqrstuvwxyz', code = Array.from({ length: 4 }, () => A[Math.random() * A.length | 0]).join(''); On.role = 'h'; On.code = code; On.fast = fast; if (fast) On.map = Object.keys(MAPS)[Math.random() * 4 | 0];
  show(back('Cancelar', 'linea') + `<h2>${fast ? 'Buscando rival' : 'Sala abierta'}</h2><p>${fast ? 'En cuanto alguien toque Partida rápida, empieza el duelo.' : 'Dile este código a tu rival. Debe abrir el juego, entrar a Duelo en línea y escribirlo.'}</p><div class="code">${code.toUpperCase()}</div><p class="dim">${MAPS[On.map].n}. Deja esta pantalla abierta.</p>`);
  try { const ch = await On.net.join('fi-' + code); if (On.code !== code) return ch.leave(); On.ch = ch; ch.presence({ r: 'h', n: nick(), f: save.fac, m: On.map }); On.net.presence({ open: { c: code, n: nick(), f: save.fac, m: On.map, q: fast ? 1 : 0 } }); ch.onPeers(c => fromPeers(c.peers), netLost); } catch (e) { netLost(); }
}
act.rapida = () => { const r = rooms(); r.length ? join(r[Math.random() * r.length | 0].c) : host(true); };
// si dos buscan a la vez, uno cierra su sala y entra en la del otro
function rapida() { if (!On.fast || On.role !== 'h' || G && G.net) return; const me = On.net.peers().find(p => p.sameTab); if (!me) return; const o = On.net.peers().find(p => !p.sameTab && p.presence.open && p.presence.open.q && p.peer < me.peer); if (o) { const c = clean(o.presence.open).c; if (c) join(c); } }
act.unirse = c => { c = (c || $('cod').value).trim().toLowerCase(); if (!/^[a-z]{4}$/.test(c)) { snd('no'); return $('cod').focus(); } join(c); };
async function join(code) {
  leave(); On.role = 'g'; On.code = code; On.fast = false; show(back('Cancelar', 'linea') + `<h2>Entrando a la sala</h2><div class="code">${code.toUpperCase()}</div><p id="jm">Esperando al anfitrión…</p>`);
  try { const ch = await On.net.join('fi-' + code); if (On.code !== code) return ch.leave(); On.ch = ch; ch.presence({ r: 'g', n: nick(), f: save.fac }); ch.onPeers(c => fromPeers(c.peers), netLost); setTimeout(() => { if (On.code === code && $('jm') && !(G && G.net)) $('jm').textContent = 'No encuentro esa sala, o ya está ocupada. Revisa el código.'; }, 7000); } catch (e) { netLost(); }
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
    if (d.k !== On.match && Number.isInteger(d.k)) { On.match = d.k; On.rv = 0; On.bye = 0; On.prev = null; On.g = clean({ n: d.n }); const c = d.cfg; On.ch.presence({ rv: null, k: On.match, n: -1, L: [], pn: -2, pL: [] }); open(R.battle({ map: MAPS[c.m] ? c.m : 'olmedo', fac: [FAC[c.a] ? c.a : 'istmo', FAC[c.b] ? c.b : 'norte'] }), { me: 1, net: 1 }); say('Contra ' + On.g.n); }
  }
}
function begin() { On.match = (On.match || 0) + 1; On.rv = 0; On.bye = 0; On.prev = null; const cfg = { m: On.map, a: save.fac, b: On.g.f }; On.ch.presence({ g: On.rival, k: On.match, rv: null, cfg, n: -1, L: [], pn: -2, pL: [] }); open(R.battle({ map: cfg.m, fac: [cfg.a, cfg.b] }), { me: 0, net: 1 }); say('Contra ' + On.g.n); }
function send(n, L, h) { const p = On.prev || [-2, []]; On.prev = [n, L]; On.ch.presence({ k: On.match, n, L, h, pn: p[0], pL: p[1] }); }
async function rival(g) { // espera las órdenes del otro para esta fase
  const n = g.S.n; let gone = 0; g.waiting = 1; hud();
  for (;;) { if (G !== g) return null; const d = On.d || {}; if (d.k === On.match) { if (d.n === n) { g.waiting = 0; if (d.h !== g.h) g.bad = 1; return Array.isArray(d.L) ? d.L : []; } if (d.pn === n) { g.waiting = 0; return Array.isArray(d.pL) ? d.pL : []; } }
    const here = On.ch && On.ch.peers().some(p => p.peer === On.rival); gone = here ? 0 : gone + .15; g.note = gone > 3 ? 'Se perdió la señal del rival. Esperando que vuelva…' : ''; if (On.bye || gone > 40) { g.waiting = 0; g.note = ''; g.S.over = { w: g.me, y: 'El rival abandonó la partida' }; return null; } hint(); await wait(.15); }
}
async function netRun(g) {
  await wait(.6);
  while (G === g && !g.S.over) {
    const base = R.clone(g.S), role = R.mover(g.S) === g.me ? 'm' : 'a'; g.h = R.hash(base); const L = (await turn(g, role)).slice(); if (G !== g) return; send(base.n, L, g.h); const O = await rival(g); if (G !== g) return; if (!O) break; if (g.bad) { g.S.over = { w: g.me, y: 'La partida perdió la sincronía y se cerró' }; break; }
    const r = R.resolve(base, role === 'a' ? L : O, role === 'm' ? L : O); hud(); if (role === 'm') { if (r.ea.length) say('El rival ataca', 'el'); await play(g, r.ea); } if (G !== g) return; g.S = r.S; if (role === 'a') { if (r.em.length) say('El rival se mueve', 'el'); await play(g, r.em); } if (G !== g) return; B.sync(g.S); await play(g, r.ee); if (G !== g) return; B.sync(g.S); hud();
  }
  if (G === g) ending(g);
}
act.revancha = () => { if (!On.ch || On.bye) return act.linea(); On.rv = On.match; On.ch.presence({ rv: On.match }); const b = ui.querySelector('[data-go=revancha]'); if (b) { b.disabled = true; b.textContent = 'Esperando al rival…'; } fromPeers(On.ch.peers()); };
document.addEventListener('visibilitychange', () => { pt = performance.now(); });

window.JUEGO = { set turbo(v) { turbo = v; }, ligero() { q = .25; ren.shadowMap.enabled = false; size(); }, get BT() { return BT; }, get G() { return G; }, get B() { return B; }, cam, On, scr, act, order };
act.inicio(); requestAnimationFrame(loop);
})();
