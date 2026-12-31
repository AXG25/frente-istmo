"""Frente Istmo - taller de modelado. Construye piezas en Blender (módulo bpy), les hornea sombra de
contacto y las exporta a un binario compacto que lee public/modelos.js.
Coordenadas del juego: x derecha, y arriba, z hacia el frente de la unidad."""
import bpy, bmesh, math, json, struct
import numpy as np
from mathutils import Matrix, Vector
PI = math.pi; W = PI / 2
# materiales: los P* se pintan con el color del bando, T con el color del dueño del edificio, E* alumbran
MATS = ['P0', 'P1', 'P2', 'P3', 'BL', 'DK', 'RB', 'MT', 'LT', 'GL', 'SK', 'BO', 'GN', 'OR', 'RJ', 'T0', 'T1', 'T2', 'E0', 'E1', 'E2',
        'CO', 'CO2', 'MU', 'MU2', 'MU3', 'TE', 'TE2', 'MA', 'MA2', 'AS', 'AS2', 'TR', 'H0', 'H1', 'H2', 'H3', 'RO', 'RO2', 'NI', 'CA', 'CAF', 'AZ', 'VE', 'AM', 'PJ', 'E3', 'CZ', 'CR1', 'CR2', 'CR3']
MI = {m: i for i, m in enumerate(MATS)}
def rot(rx, ry, rz): return Matrix.Rotation(rx, 3, 'X') @ Matrix.Rotation(ry, 3, 'Y') @ Matrix.Rotation(rz, 3, 'Z')
class Capa:
    def __init__(s, nombre='base', rig=None, pv=(0, 0, 0), sombra=True, tess=.55): s.n = nombre; s.rig = rig; s.pv = pv; s.v = []; s.f = []; s.m = []; s.sm = []; s.sombra = sombra; s.tess = tess
    # agrega un bmesh ya armado en coordenadas del juego
    def _mete(s, bm, m, x=0, y=0, z=0, rx=0, ry=0, rz=0, b=0, seg=1, ang=40, suave=True, tapa=None):
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        if b:
            E = [e for e in bm.edges if len(e.link_faces) == 2 and e.calc_face_angle(0) > math.radians(ang)]
            if E: bmesh.ops.bevel(bm, geom=E, offset=b, segments=seg, profile=.5, affect='EDGES', clamp_overlap=True)
        R = rot(rx, ry, rz); T = Vector((x, y, z)); n = len(s.v); bm.verts.index_update()
        for v in bm.verts: s.v.append(tuple(R @ v.co + T))
        for f in bm.faces: s.f.append([n + v.index for v in f.verts]); s.m.append(MI[m] if tapa is None or abs((R @ f.normal).y) < .9 else MI[tapa]); s.sm.append(suave)
        bm.free(); return s
    def caja(s, m, w, h, d, x=0, y=0, z=0, rx=0, ry=0, rz=0, b=.035, seg=1, tapa=None):
        bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
        for v in bm.verts: v.co = Vector((v.co.x * w, v.co.y * h, v.co.z * d))
        return s._mete(bm, m, x, y, z, rx, ry, rz, min(b, min(w, h, d) * .32), seg, tapa=tapa)
    # cilindro parado en y; r1 arriba, r2 abajo
    def cil(s, m, r1, r2, h, x=0, y=0, z=0, rx=0, ry=0, rz=0, n=18, b=.02, tapa=None):
        bm = bmesh.new(); A = [bm.verts.new((math.sin(i / n * 2 * PI) * r1, h / 2, math.cos(i / n * 2 * PI) * r1)) for i in range(n)]; B = [bm.verts.new((math.sin(i / n * 2 * PI) * r2, -h / 2, math.cos(i / n * 2 * PI) * r2)) for i in range(n)]
        bm.faces.new(A); bm.faces.new(B[::-1])
        for i in range(n): bm.faces.new((B[i], B[(i + 1) % n], A[(i + 1) % n], A[i]))
        return s._mete(bm, m, x, y, z, rx, ry, rz, min(b, h * .3, max(r1, r2) * .3) if b else 0, 1, 50, tapa=tapa)
    def cono(s, m, r, h, x=0, y=0, z=0, rx=0, ry=0, rz=0, n=16): return s.cil(m, .012, r, h, x, y, z, rx, ry, rz, n, 0)
    def bola(s, m, r, x=0, y=0, z=0, sx=1, sy=1, sz=1, d=2, rx=0, ry=0, rz=0, f=None):
        bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=d, radius=r)
        for v in bm.verts:
            if f: v.co = Vector(f(v.co))
            v.co = Vector((v.co.x * sx, v.co.y * sy, v.co.z * sz))
        return s._mete(bm, m, x, y, z, rx, ry, rz)
    def domo(s, m, r, x=0, y=0, z=0, sy=1, n=20, k=6, a=W):
        P = [(math.sin(a * i / k) * r, math.cos(a * i / k) * r * sy) for i in range(k + 1)]; return s.torno(m, P[::-1], x, y, z, n)
    # perfil (r, y) girado alrededor de y
    def torno(s, m, P, x=0, y=0, z=0, n=20, rx=0, ry=0, rz=0, b=0):
        bm = bmesh.new(); R = []
        for r, yy in P: R.append([bm.verts.new((0, yy, 0))] if r < .005 else [bm.verts.new((math.sin(i / n * 2 * PI) * r, yy, math.cos(i / n * 2 * PI) * r)) for i in range(n)])
        for a, c in zip(R, R[1:]):
            for i in range(n):
                q = [a[i % len(a)], a[(i + 1) % len(a)], c[(i + 1) % len(c)], c[i % len(c)]]; u = []
                for v in q:
                    if v not in u: u.append(v)
                if len(u) > 2: bm.faces.new(u)
        if len(P) == 4 and P[0][0] == P[3][0] and P[1][0] == P[2][0] and P[0][0] > .01: # aro cerrado, sin tapas
            for i in range(n): bm.faces.new((R[-1][i], R[-1][(i + 1) % n], R[0][(i + 1) % n], R[0][i]))
        else:
            for a in (R[0], R[-1]):
                if len(a) > 1: bm.faces.new(a)
        return s._mete(bm, m, x, y, z, rx, ry, rz, b, 1, 50)
    # anillos con el mismo número de puntos, unidos en orden
    def loft(s, m, A, x=0, y=0, z=0, rx=0, ry=0, rz=0, b=.03, seg=1, ang=25):
        bm = bmesh.new(); R = [[bm.verts.new(p) for p in a] for a in A]; n = len(A[0])
        for a, c in zip(R, R[1:]):
            for i in range(n): bm.faces.new((a[i], a[(i + 1) % n], c[(i + 1) % n], c[i]))
        bm.faces.new(R[0]); bm.faces.new(R[-1]); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.002); return s._mete(bm, m, x, y, z, rx, ry, rz, b, seg, ang)
    # casco: secciones [z, medio ancho abajo, y abajo, medio ancho arriba, y arriba]
    def casco(s, m, S, x=0, y=0, z=0, rx=0, ry=0, rz=0, b=.05, seg=1): return s.loft(m, [[(-w0, y0, zz), (w0, y0, zz), (w1, y1, zz), (-w1, y1, zz)] for zz, w0, y0, w1, y1 in S], x, y, z, rx, ry, rz, b, seg)
    # perfil lateral (z, y) con ancho en x
    def perfil(s, m, P, w, x=0, y=0, z=0, rx=0, ry=0, rz=0, b=.04, seg=1): return s.loft(m, [[(-w / 2, py, pz) for pz, py in P], [(w / 2, py, pz) for pz, py in P]], x, y, z, rx, ry, rz, b, seg)
    # miembro redondeado entre dos puntos
    def miembro(s, m, p, q, r0, r1, n=10):
        p, q = Vector(p), Vector(q); d = q - p; l = d.length; bm = bmesh.new(); k = 3; P = [(math.sin(W * i / k) * r0, -math.cos(W * i / k) * r0) for i in range(k + 1)] + [(math.cos(W * i / k) * r1, l + math.sin(W * i / k) * r1) for i in range(k + 1)]; R = []
        for r, yy in P: R.append([bm.verts.new((0, yy, 0))] if r < .004 else [bm.verts.new((math.sin(i / n * 2 * PI) * r, yy, math.cos(i / n * 2 * PI) * r)) for i in range(n)])
        for a, c in zip(R, R[1:]):
            for i in range(n):
                u = []
                for v in (a[i % len(a)], a[(i + 1) % len(a)], c[(i + 1) % len(c)], c[i % len(c)]):
                    if v not in u: u.append(v)
                if len(u) > 2: bm.faces.new(u)
        Q = Vector((0, 1, 0)).rotation_difference(d).to_matrix()
        for v in bm.verts: v.co = Q @ v.co + p
        return s._mete(bm, m)
    def rueda(s, r, w, x, y, z, m='RB', aro='MT', n=20):
        lado = 1 if x > 0 else -1; s.torno(m, [(r * .55, -w / 2), (r * .9, -w / 2), (r, -w * .3), (r, w * .3), (r * .9, w / 2), (r * .55, w / 2)], x, y, z, n, 0, 0, W)
        s.torno(aro, [(0, 0), (r * .16, 0), (r * .2, -.03), (r * .5, -.05), (r * .58, 0), (r * .58, -.1)], x + lado * w * .52, y, z, 14, 0, 0, -W * lado); return s
    # oruga: cinta con eslabones alrededor de ruedas
    def oruga(s, x, z0, z1, h, w, ch=.3, paso=.21, ruedas=3, y=0):
        r = h / 2; P = []; L = z1 - z0; rec = max(.05, L - 2 * r); a0 = z0 + r; per = 2 * rec + 2 * PI * r; n = max(10, round(per / paso))
        def pt(t):
            t = (t % 1) * per
            if t < rec: return a0 + t, 0., 0.
            t -= rec
            if t < PI * r: q = t / r; return a0 + rec + math.sin(q) * r, r - math.cos(q) * r, q
            t -= PI * r
            if t < rec: return a0 + rec - t, 2 * r, PI
            q = (t - rec) / r + PI; return a0 + math.sin(q) * r, r - math.cos(q) * r, q
        for i in range(n): zz, yy, q = pt((i + .5) / n); s.caja('RB' if i % 2 else 'DK', w, .085, per / n * .8, x, y + yy + math.cos(q) * .04, zz - math.sin(q) * .04, -q, 0, 0, 0)
        A = [(a0 + math.sin(PI * i / 6) * (r - .07) * 1. + (rec if i <= 6 else 0), 0) for i in range(1)]
        s.perfil('DK', [(a0 + rec + math.sin(PI * i / 6) * (r - .09), r - math.cos(PI * i / 6) * (r - .09)) for i in range(7)] + [(a0 - math.sin(PI * i / 6) * (r - .09), r + math.cos(PI * i / 6) * (r - .09)) for i in range(7)], w * .62, x, y, 0, b=0)
        for i in range(ruedas):
            zz = a0 + rec * (i / (ruedas - 1) if ruedas > 1 else .5); lado = 1 if x > 0 else -1; rr = r - .12
            s.cil('MT', rr, rr, w * .9, x, y + r, zz, 0, 0, W, 16, .03); s.cil('P1', rr * .62, rr * .62, .05, x + lado * w * .46, y + r, zz, 0, 0, W, 14, .015); s.cil('DK', rr * .2, rr * .2, .05, x + lado * w * .49, y + r, zz, 0, 0, W, 8, 0)
        return s
    # piedra: envolvente de puntos al azar, con el lado de arriba en otro material
    def piedra(s, m, R, r, x=0, y=0, z=0, sx=1, sy=.8, sz=1, n=15, b=.05, arriba=None, lim=.72):
        bm = bmesh.new()
        for i in range(n): u = Vector((R.gauss(0, 1), R.gauss(0, 1), R.gauss(0, 1))).normalized() * r * R.uniform(.82, 1); bm.verts.new((u.x * sx, u.y * sy, u.z * sz))
        h = bmesh.ops.convex_hull(bm, input=bm.verts); bmesh.ops.delete(bm, geom=list({g for g in h['geom_interior'] + h['geom_unused'] if isinstance(g, bmesh.types.BMVert)}), context='VERTS'); bmesh.ops.dissolve_limit(bm, angle_limit=.12, verts=bm.verts, edges=bm.edges); k = len(s.m); s._mete(bm, m, x, y, z, b=b * r, ang=14, suave=True)
        if arriba:
            for i in range(k, len(s.m)):
                f = [Vector(s.v[j]) for j in s.f[i]]; nn = (f[1] - f[0]).cross(f[2] - f[0]); 
                if nn.length and nn.normalized().y > lim: s.m[i] = MI[arriba]
        return s
    # bola con bultos para copas de árbol: claro arriba, oscuro abajo
    def copa(s, R, r, x, y, z, sy=.85, d=2, tonos=('H0', 'H1', 'H2')):
        bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=d, radius=r); a, c, e = R.random() * 9, R.random() * 9, R.random() * 9
        for v in bm.verts: q = 1 + .13 * math.sin(v.co.x * 5 / r + a) * math.sin(v.co.y * 4 / r + c) + .1 * math.sin(v.co.z * 6 / r + e) + R.uniform(-.05, .05); v.co *= q; v.co.y *= sy
        k = len(s.m); s._mete(bm, tonos[1], x, y, z, 0, R.random() * 6, 0)
        for i in range(k, len(s.m)):
            f = [Vector(s.v[j]) for j in s.f[i]]; h = sum(p.y for p in f) / len(f) - y; s.m[i] = MI[tonos[2] if h > r * sy * .38 else tonos[0] if h < -r * sy * .25 else tonos[1]]
        return s
    def malla(s):
        me = bpy.data.meshes.new(s.n); me.from_pydata([(v[0] + s.pv[0], -(v[2] + s.pv[2]), v[1] + s.pv[1]) for v in s.v], [], s.f); a = me.attributes.new('mat', 'INT', 'FACE'); a.data.foreach_set('value', s.m); me.validate(); bm = bmesh.new(); bm.from_mesh(me)
        for _ in range(3): # caras grandes en trozos, para que la sombra horneada tenga dónde caer
            E = [e for e in bm.edges if e.calc_length() > s.tess]
            if not E: break
            bmesh.ops.subdivide_edges(bm, edges=E, cuts=1, use_grid_fill=True)
        bmesh.ops.triangulate(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); me.shade_smooth(); me.set_sharp_from_angle(angle=math.radians(38)); o = bpy.data.objects.new(s.n, me); bpy.context.scene.collection.objects.link(o); return o
SAL = []
def limpia():
    for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
    for m in list(bpy.data.meshes): bpy.data.meshes.remove(m)
def prepara():
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.samples = 96; s.world = bpy.data.worlds.new('w'); s.render.bake.target = 'VERTEX_COLORS'
def exporta(nombre, capas, suelo=True, dist=1.1, esc=1.0, piso=0.0, centro=None):
    """Hornea la sombra de contacto y guarda cada capa."""
    limpia(); s = bpy.context.scene; s.world.light_settings.distance = dist; O = [(c, c.malla()) for c in capas]
    if suelo: me = bpy.data.meshes.new('suelo'); me.from_pydata([(-30, -30, piso), (30, -30, piso), (30, 30, piso), (-30, 30, piso)], [], [(0, 1, 2, 3)]); g = bpy.data.objects.new('suelo', me); s.collection.objects.link(g)
    for c, o in O: o.hide_render = not c.sombra
    tot = 0; L = []
    for c, o in O:
        o.hide_render = False; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; a = o.data.color_attributes.new('ao', 'FLOAT_COLOR', 'CORNER'); o.data.color_attributes.active_color = a; bpy.ops.object.bake(type='AO'); o.hide_render = not c.sombra
        me = o.data; n = len(me.loops); vi = np.empty(n, int); me.loops.foreach_get('vertex_index', vi); co = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3)[vi]; no = np.empty(n * 3); me.corner_normals.foreach_get('vector', no); no = no.reshape(-1, 3); ao = np.empty(n * 4); me.color_attributes['ao'].data.foreach_get('color', ao); ao = ao.reshape(-1, 4)[:, 0]; mt = np.empty(len(me.polygons), int); me.attributes['mat'].data.foreach_get('value', mt); mt = np.repeat(mt, 3)
        # promedio de la sombra por vértice y normal: quita el grano
        P = np.stack([co[:, 0] - c.pv[0], co[:, 2] - c.pv[1], -co[:, 1] - c.pv[2]], 1) * esc; N = np.stack([no[:, 0], no[:, 2], -no[:, 1]], 1); 
        if centro is not None: hj = np.array([MATS[v][0] == 'H' for v in mt]); D = P / esc - np.array(centro); D /= np.linalg.norm(D, axis=1, keepdims=True) + 1e-6; Q = N * .55 + D * .75; Q /= np.linalg.norm(Q, axis=1, keepdims=True); N[hj] = Q[hj]
        k1 = np.concatenate([np.round(P * 500), np.round(N * 20), mt[:, None]], 1).astype(int); u, ix, inv = np.unique(k1, axis=0, return_index=True, return_inverse=True); inv = inv.reshape(-1); A = np.bincount(inv, ao) / np.bincount(inv)
        L.append(dict(n=c.n, rig=c.rig, pv=[round(v * esc, 4) for v in c.pv], P=P[ix], N=N[ix], A=A, M=mt[ix], I=inv.reshape(-1, 3))); tot += len(inv) // 3
    SAL.append((nombre, L)); print(f'{nombre:14s} {tot:6d} triángulos {sum(len(l["P"]) for l in L):6d} vértices', flush=True)
def guarda(ruta):
    H = {'mats': MATS, 'm': {}}; D = bytearray()
    def pon(a):
        while len(D) % 4: D.append(0)
        o = len(D); D.extend(a.tobytes()); return o
    for nombre, L in SAL:
        R = []
        for l in L:
            P = l['P']; lo = P.min(0); hi = P.max(0); q = np.maximum(hi - lo, 1e-4); p = np.round((P - lo) / q * 65535).astype('<u2'); n = np.round(l['N'] * 127).astype('i1'); am = np.stack([np.clip(l['A'] * 255, 0, 255), l['M']], 1).astype('u1'); assert len(P) < 65536, nombre
            R.append(dict(n=l['n'], r=l['rig'], pv=l['pv'], v=len(P), i=int(l['I'].size), lo=[round(float(v), 4) for v in lo], q=[round(float(v), 4) for v in q], p=pon(p), no=pon(n), am=pon(am), ix=pon(l['I'].astype('<u2'))))
        H['m'][nombre] = R
    h = json.dumps(H, separators=(',', ':')).encode(); h += b' ' * (-len(h) % 4); open(ruta, 'wb').write(b'ISTM' + struct.pack('<I', len(h)) + h + bytes(D)); print('guardado', ruta, (len(h) + len(D)) // 1024, 'KB')
def guarda_js(ruta):
    """El binario va en base64 dentro de un .js: carga igual en el servidor, sin internet y dentro de Claude."""
    import base64, os
    guarda('/tmp/arte.bin'); b = base64.b64encode(open('/tmp/arte.bin', 'rb').read()).decode(); open(ruta, 'w').write('// Modelos 3D de Frente Istmo. Generado por arte/genera.py, no editar a mano.\nwindow.ARTE_DATOS="' + b + '";\n'); print(ruta, os.path.getsize(ruta) // 1024, 'KB')
