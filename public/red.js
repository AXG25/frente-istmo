// Frente Istmo - conexión en línea.
// Dentro de Claude usa la sala del artefacto; en un servidor propio usa WebSocket (server.js).
// Las dos dan lo mismo: presence(datos), peers(), onPeers(fn), join(nombre), leave().
(function () {
'use strict';
function wsNet(url) {
  return new Promise(ok => {
    let ws, me = '', open = false, first = true; const rooms = new Map(), cbs = [];
    const send = o => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); };
    class Room {
      constructor(name) { this.name = name; this.mine = {}; this.all = new Map(); this.fn = new Set(); this.t = 0; }
      peers() { return [...this.all].map(([peer, presence]) => ({ peer, presence, sameTab: peer === me, isMe: peer === me })); }
      onPeers(f) { this.fn.add(f); setTimeout(() => f({ peers: this.peers() }), 0); return () => this.fn.delete(f); }
      tell() { const c = { peers: this.peers() }; this.fn.forEach(f => f(c)); }
      presence(p) { for (const k in p) p[k] === null ? delete this.mine[k] : this.mine[k] = p[k]; if (me) this.all.set(me, { ...this.mine }); if (!this.t) this.t = setTimeout(() => { this.t = 0; send({ p: this.name, d: this.mine }); }, 30); return Promise.resolve(); }
      leave() { send({ l: this.name }); rooms.delete(this.name); this.fn.clear(); return Promise.resolve(); }
      join(name) { return Promise.resolve(get(name)); }
      connected() { return open; }
    }
    const get = n => { let r = rooms.get(n); if (!r) { r = new Room(n); rooms.set(n, r); send({ j: n }); } return r; };
    const lobby = new Room(''); rooms.set('', lobby);
    const go = () => {
      ws = new WebSocket(url);
      ws.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch (x) { return; }
        if (m.hi) { me = m.hi; open = true; rooms.forEach((r, n) => { r.all.clear(); send({ j: n }); r.all.set(me, { ...r.mine }); send({ p: n, d: r.mine }); }); if (first) { first = false; ok(lobby); } return; }
        const r = rooms.get(m.r); if (!r) return; if (m.a) m.a.forEach(([p, d]) => r.all.set(p, d || {})); if (m.u) r.all.set(m.u, m.d || {}); if (m.x) r.all.delete(m.x); r.tell(); };
      ws.onclose = () => { open = false; if (first) { first = false; ok(null); } else setTimeout(go, 1500); }; ws.onerror = () => {};
    };
    try { go(); } catch (e) { ok(null); }
    setTimeout(() => { if (first) { first = false; ok(null); } }, 9000);
  });
}
window.RED = {
  enClaude: !!(window.claude && window.claude.use),
  connect() {
    if (window.claude && window.claude.use) return Promise.race([window.claude.use('room').catch(() => null), new Promise(r => setTimeout(() => r(null), 25000))]);
    if (/^http/.test(location.protocol)) return wsNet((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/ws');
    return Promise.resolve(null);
  }
};
})();
