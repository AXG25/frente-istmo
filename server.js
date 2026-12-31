// Frente Istmo - servidor propio: entrega el juego y conecta a los jugadores por WebSocket.
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto'), { WebSocketServer } = require('ws');
const zlib = require('zlib'), PORT = process.env.PORT || 3000, DIR = path.join(__dirname, 'public');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json', '.txt': 'text/plain; charset=utf-8' };
// los archivos se leen una vez al arrancar y quedan en memoria, los de texto también comprimidos
const files = new Map(), put = (p, d) => files.set(p, { d, z: /\.(html|js|webmanifest)$/.test(p) ? zlib.gzipSync(d) : null, t: MIME[path.extname(p)] || 'application/octet-stream' });
const walk = (d, b) => fs.readdirSync(d, { withFileTypes: true }).forEach(e => e.isDirectory() ? walk(path.join(d, e.name), b + e.name + '/') : put(b + e.name, fs.readFileSync(path.join(d, e.name)))); walk(DIR, '/');
put('/index.html', Buffer.from(String(files.get('/index.html').d).replace('<meta name="apple-mobile-web-app-capable"', '<link rel="manifest" href="manifest.webmanifest">\n<link rel="apple-touch-icon" href="icono-180.png">\n$&')));
const list = [...files.keys()].filter(p => !['/sw.js', '/estado.html', '/lib/OFL.txt'].includes(p)).sort(), ver = crypto.createHash('sha256'); for (const p of [...list, '/sw.js']) ver.update(p).update(files.get(p).d);
put('/sw.js', Buffer.from(String(files.get('/sw.js').d).replace('__VERSION__', ver.digest('hex').slice(0, 12)).replace('__ARCHIVOS__', JSON.stringify(list.map(p => p === '/index.html' ? '/' : p)))));
const srv = http.createServer((q, r) => {
  let p; try { p = decodeURIComponent(q.url.split('?')[0]); } catch (e) { r.writeHead(400); return r.end(); }
  if (p === '/salud') return r.end('ok'); const f = files.get(p === '/' ? '/index.html' : p); if (!f) { r.writeHead(404); return r.end('No existe'); }
  const z = f.z && /\bgzip\b/.test(q.headers['accept-encoding'] || ''), h = { 'Content-Type': f.t, 'Cache-Control': /\.(mp3|png|woff2)$/.test(p) ? 'max-age=86400' : 'no-cache', Vary: 'Accept-Encoding' }; if (z) h['Content-Encoding'] = 'gzip'; r.writeHead(200, h); r.end(z ? f.z : f.d);
});
const rooms = new Map(), wss = new WebSocketServer({ server: srv, path: '/ws', maxPayload: 8192 });
const say = (c, o) => { if (c.readyState === 1 && c.bufferedAmount < 262144) c.send(JSON.stringify(o)); };
const cast = (n, o, but) => { const R = rooms.get(n); if (R) for (const c of R.keys()) if (c !== but) say(c, o); };
const out = (c, n) => { const R = rooms.get(n); if (!R || !R.delete(c)) return; c.in.delete(n); if (!R.size) rooms.delete(n); else cast(n, { r: n, x: c.id }); };
wss.on('connection', c => {
  c.id = crypto.randomBytes(8).toString('hex'); c.in = new Set(); c.live = true; c.n = 0; c.on('pong', () => c.live = true); c.on('error', () => {}); say(c, { hi: c.id });
  c.on('message', b => {
    if (++c.n > 120) return; let m; try { m = JSON.parse(b); } catch (e) { return; }
    const n = m && (m.j ?? m.l ?? m.p); if (typeof n !== 'string' || !/^[a-z0-9-]{0,24}$/.test(n)) return;
    if ('j' in m) { if (c.in.size > 4 && !c.in.has(n)) return; let R = rooms.get(n); if (!R) rooms.set(n, R = new Map()); say(c, { r: n, a: [...R].filter(([o]) => o !== c).map(([o, d]) => [o.id, d]) }); if (!R.has(c)) { R.set(c, {}); c.in.add(n); cast(n, { r: n, u: c.id, d: {} }, c); } }
    else if ('l' in m) out(c, n);
    else if (c.in.has(n) && m.d && typeof m.d === 'object') { rooms.get(n).set(c, m.d); cast(n, { r: n, u: c.id, d: m.d }, c); }
  });
  c.on('close', () => { for (const n of [...c.in]) out(c, n); });
});
setInterval(() => { for (const c of wss.clients) c.n = 0; }, 1000);
setInterval(() => { for (const c of wss.clients) { if (!c.live) c.terminate(); else { c.live = false; c.ping(); } } }, 20000);
srv.listen(PORT, () => console.log('Frente Istmo en el puerto ' + PORT));
