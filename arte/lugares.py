"""Lugares propios de cada mapa: ciudad, volcán, templo, molinos, refinería, barcos y detalles de paisaje.
Las capas con rig se mueven solas: gz gira de frente, gy gira en el piso, nod cabecea."""
from taller import *
from mundo import ventana, farol, conten, barril, caja_m, sacos
import random

def torre(nom, R, w, d, h, estilo):
    """rascacielos: cuerpo con franjas de ventanas, algunas prendidas"""
    b = Capa(tess=1.4); m = {'v': 'GL', 'c': 'MU', 'l': 'MU2'}[estilo]; b.caja('CO2', w + .16, .22, d + .16, 0, .06, 0, b=.03)
    pisos = max(3, round(h / .5)); ph = h / pisos
    b.caja(m if estilo != 'v' else 'AS2', w * (.94 if estilo == 'v' else 1), h, d * (.94 if estilo == 'v' else 1), 0, h / 2, 0, b=.04)
    for f in range(pisos):
        y = ph * (f + .55)
        if estilo == 'v':
            b.caja('MU3', w + .02, ph * .16, d + .02, 0, ph * (f + .06), 0, b=0)
            for q, l in ((0, w), (1, d)):
                n = max(2, round(l / .38))
                for i in range(n): x = (i - (n - 1) / 2) * l / n; e = 'E0' if R.random() < .3 else 'AZ' if R.random() < .5 else 'GL'; b.caja(e, l / n * .86, ph * .74, .04, *((x, y, d * .47 + .01) if q == 0 else (w * .47 + .01, y, x)), 0, q * W, 0, b=0)
        else:
            for q, l in ((0, w), (1, d)):
                n = max(2, round(l / .42))
                for i in range(n): x = (i - (n - 1) / 2) * l / n; b.caja('E0' if R.random() < .4 else 'GL', l / n * .56, ph * .5, .05, *((x, y, d / 2) if q == 0 else (w / 2, y, x)), 0, q * W, 0, b=0)
            if estilo == 'l' and f: b.caja('CO', w * .9, .05, .22, 0, ph * f + .06, d / 2 + .1, b=0).caja('LT', w * .9, .14, .02, 0, ph * f + .16, d / 2 + .2, b=0)
    if estilo == 'v': b.caja('MU3', w * .7, .3, d * .7, 0, h + .12, 0, b=.04).cil('LT', .02, .04, 1.0, w * .12, h + .75, 0, n=8, b=0).bola('E1', .06, w * .12, h + 1.28, 0, d=1)
    else: b.caja('CO', w + .1, .14, d + .1, 0, h + .04, 0, b=.03).caja('AS', w - .12, .03, d - .12, 0, h + .115, 0, b=0).caja('LT', .3, .2, .4, -w * .2, h + .22, -d * .15, b=.03).cil('TE' if estilo == 'l' else 'MT', .15, .15, .32, w * .22, h + .28, d * .1, n=12).cono('TE' if estilo == 'l' else 'MT', .18, .14, w * .22, h + .5, d * .1, n=12)
    b.caja('DK', .34, .36, .05, 0, .3, d / 2 + .02, b=.01).caja('T9' if False else 'AM', .5, .07, .24, 0, .52, d / 2 + .1, b=.01); exporta(nom, [b], dist=1.2)
def coche(nom, m):
    b = Capa(tess=9); b.loft(m, [[(-.17, .09, z), (.17, .09, z), (.18, h, z), (-.18, h, z)] for z, h in ((-.4, .2), (-.36, .25), (.36, .23), (.42, .16))], b=.02).loft('GL', [[(-.155, .23, z), (.155, .23, z), (.12, h, z), (-.12, h, z)] for z, h in ((-.27, .26), (-.17, .38), (.06, .38), (.2, .25))], b=.01).caja(m, .24, .02, .22, 0, .385, -.055, b=0)
    for q in (-1, 1): [b.cil('RB', .08, .08, .06, q * .16, .08, z, 0, 0, W, 12, 0) for z in (-.24, .25)]; b.caja('E0', .07, .04, .02, q * .11, .17, .42, b=0).caja('E1', .07, .04, .02, q * .11, .19, -.41, b=0)
    exporta(nom, [b], dist=.4)
def semaforo():
    b = Capa(tess=9); farol(b, 0, 0, 1.25, 0); farol(b, 0, 0, 1.25, PI); exporta('farola', [b], suelo=False)
def noria():
    b = Capa(tess=2); g = Capa('aro', 'gz', (0, 2.25, 0), tess=2); b.caja('CO', 1.9, .2, 1.1, 0, .08, 0, b=.04).caja('RJ', .6, .5, .5, .85, .42, .55, b=.04).loft('AM', [[(.5, .68, .2), (1.2, .68, .2), (1.2, .68, .9), (.5, .68, .9)], [(.84, .95, .54), (.86, .95, .54), (.86, .95, .56), (.84, .95, .56)]], b=0)
    for z in (-.34, .34): b.miembro('LT', (-.75, .15, z), (0, 2.25, z * .8), .06, .05, 8).miembro('LT', (.75, .15, z), (0, 2.25, z * .8), .06, .05, 8)
    n = 10; C = ['RJ', 'AM', 'AZ', 'VE', 'OR']; g.cil('RJ', .16, .16, .62, 0, 0, 0, W, 0, 0, 14, .03)
    for z in (-.2, .2):
        for i in range(20): a0, a1 = i / 20 * 2 * PI, (i + 1) / 20 * 2 * PI; g.miembro('NI', (math.sin(a0) * 1.8, math.cos(a0) * 1.8, z), (math.sin(a1) * 1.8, math.cos(a1) * 1.8, z), .04, .04, 5)
        for i in range(n): a = i / n * 2 * PI; g.miembro('LT', (0, 0, z), (math.sin(a) * 1.8, math.cos(a) * 1.8, z), .022, .022, 5)
    for i in range(n): a = i / n * 2 * PI; g.bola(C[i % 5], .19, math.sin(a) * 1.94, math.cos(a) * 1.94, 0, 1, 1, 1.05, 1).bola('E0', .055, math.sin(a) * 1.62, math.cos(a) * 1.62, .25, d=1)
    exporta('noria', [b, g], dist=.9)
def molino():
    b = Capa(tess=2); g = Capa('aspas', 'gz', (0, 4.05, .42), tess=2); b.cil('CO', .5, .56, .2, 0, .05, 0, n=16, b=.03).cil('NI', .1, .19, 4.0, 0, 2.05, 0, n=14, b=0).cil('RJ', .137, .143, .3, 0, 2.6, 0, n=14, b=0).loft('NI', [[(-.15, 3.9, z), (.15, 3.9, z), (.15, 4.22, z), (-.15, 4.22, z)] for z in (-.42, .3)], b=.05, seg=2).caja('MA2', .02, .02, .02, 0, 4, 0, b=0).bola('E1', .05, 0, 4.28, -.2, d=1)
    g.bola('RJ', .16, 0, 0, 0, 1, 1, 1.2, 2)
    for i in range(3): g.loft('NI', [[(-.05, .08, -.02), (.07, .08, -.02), (.07, .08, .03), (-.05, .08, .03)], [(-.06, .55, -.02), (.17, .55, .0), (.17, .55, .03), (-.06, .55, .03)], [(-.02, 1.85, 0), (.05, 1.85, 0), (.05, 1.85, .02), (-.02, 1.85, .02)]], 0, 0, 0, 0, 0, i * 2.0944, b=0)
    exporta('molino', [b, g], dist=.9)
def radar():
    b = Capa(tess=1.6); g = Capa('plato', 'gy', (.85, 1.05, .35), tess=2); b.caja('CO', 3.0, .24, 2.5, 0, .06, 0, b=.04).cil('MU3', .95, 1.0, .5, -.6, .4, -.35, n=20, b=.03).bola('NI', .98, -.6, 1.0, -.35, 1, 1, 1, 2).caja('MU', 1.1, .66, .8, .85, .5, -.75, b=.03).caja('TE2', 1.22, .1, .92, .85, .87, -.75, b=.02); ventana(b, .6, .5, -.34, .2, .24, True); ventana(b, 1.05, .5, -.34, .2, .24); b.cil('MT', .14, .2, .8, .85, .55, .35, n=12); [b.miembro('LT', (1.35, .9, -1.0), (1.35 + q * .0, 2.5, -1.0), .035, .02, 6) for q in (0,)]; b.bola('E1', .06, 1.35, 2.54, -1.0, d=1)
    g.cil('MT', .13, .13, .16, 0, 0, 0, n=12).torno('LT', [(.0, .0), (.3, .05), (.56, .2), (.72, .42), (.69, .43), (.52, .25), (.0, .06)], 0, .28, .12, 18, .95).miembro('MT', (0, .3, .1), (0, .62, .55), .025, .02, 6).bola('RJ', .06, 0, .62, .56, d=1); exporta('radar', [b, g], dist=.9)
def templo():
    b = Capa(tess=1.2); P = [(2.1, 0, .62), (1.66, .62, .6), (1.24, 1.2, .56), (.84, 1.74, .5)]
    for i, (r, y, h) in enumerate(P): b.loft('RO' if i % 2 else 'MU2', [[(-r, y, -r), (r, y, -r), (r, y, r), (-r, y, r)], [(-r * .92, y + h, -r * .92), (r * .92, y + h, -r * .92), (r * .92, y + h, r * .92), (-r * .92, y + h, r * .92)]], b=.05).caja('CA', r * 1.9, .1, r * 1.9, 0, y + h - .02, 0, b=.03)
    for i in range(12): b.caja('CA', .9, .2, .22, 0, .1 + i * .185, 2.32 - i * .13, b=.02)
    for q in (-1, 1): b.loft('MU2', [[(q * .58 - .11, 0, 2.5), (q * .58 + .11, 0, 2.5), (q * .58 + .11, .16, 2.5), (q * .58 - .11, .16, 2.5)], [(q * .58 - .11, 2.1, .78), (q * .58 + .11, 2.1, .78), (q * .58 + .11, 2.4, .78), (q * .58 - .11, 2.4, .78)]], b=.02).caja('CO', .3, .34, .34, q * .6, .2, 2.56, b=.06).caja('H1', .36, .06, .4, q * 1.5, .66, 1.72 - .2, b=.02).caja('H2', .5, .05, .3, q * 1.0, 1.24, -.3 * q + .9, b=.02)
    b.caja('MU2', 1.25, .62, 1.05, 0, 2.58, -.1, b=.04).caja('DK', .36, .46, .06, 0, 2.5, .44, b=0).caja('TE', 1.42, .16, 1.2, 0, 2.95, -.1, b=.04).loft('CA', [[(-.55, 3.0, -.3), (.55, 3.0, -.3), (.55, 3.0, .0), (-.55, 3.0, .0)], [(-.38, 3.55, -.24), (.38, 3.55, -.24), (.38, 3.55, -.06), (-.38, 3.55, -.06)]], b=.03); [b.caja('DK', .12, .16, .05, x, 3.24, .0, b=0) for x in (-.24, 0, .24)]
    R = random.Random(2); [b.copa(R, .2, x, y, z, .6) for x, y, z in ((-1.2, .66, 1.4), (1.35, .64, -.4), (-.7, 1.25, .95), (.95, 1.8, .1), (-1.9, .1, 1.7), (1.95, .1, 1.5))]; exporta('templo', [b], dist=1.2)
def fuerte():
    b = Capa(tess=1.4); b.loft('CA', [[(math.sin(a) * r, y, math.cos(a) * r) for a in [i / 6 * 2 * PI + H6_ for i in range(6)]] for r, y in ((2.1, -.4), (1.92, 1.1))], b=.05).loft('MU2', [[(math.sin(a) * r, y, math.cos(a) * r) for a in [i / 6 * 2 * PI + H6_ for i in range(6)]] for r, y in ((2.0, 1.08), (2.0, 1.22))], b=.03)
    for i in range(6):
        a = i / 6 * 2 * PI + H6_; x, z = math.sin(a) * 1.92, math.cos(a) * 1.92; b.cil('CA', .28, .34, 1.5, x, .6, z, n=12, b=.02).cil('MU2', .33, .33, .1, x, 1.36, z, n=12, b=.02).domo('TE', .3, x, 1.4, z, .95, 14, 4)
        c = a + PI / 6
        for d in (-.5, 0, .5): b.caja('CA', .3, .24, .2, math.sin(c) * 1.66 + math.cos(c) * d, 1.32, math.cos(c) * 1.66 - math.sin(c) * d, 0, c, 0, b=.03)
        if i in (0, 5, 4): b.cil('DK', .07, .1, .75, math.sin(c) * 1.75, 1.36 - .0, math.cos(c) * 1.75, W, c, 0, 12, .01)
    b.caja('MU', 1.5, .8, 1.1, 0, 1.6, -.2, b=.03).loft('TE', [[(-.85, 1.98, -.85), (-.85, 1.98, .45), (-.85, 2.42, -.2)], [(.85, 1.98, -.85), (.85, 1.98, .45), (.85, 2.42, -.2)]], b=.03); ventana(b, -.4, 1.6, .36, .2, .3, True); ventana(b, .4, 1.6, .36, .2, .3); b.caja('MA2', .3, .5, .05, 0, 1.5, .36, b=.01).caja('MA2', .6, .8, .08, 0, .4, 1.86, b=.02); b.cil('LT', .02, .03, 1.4, .6, 2.9, -.5, n=6, b=0).caja('RJ', .6, .34, .02, .92, 3.4, -.5, b=0); exporta('fuerte', [b], dist=1.0, piso=-.3)
H6_ = PI / 6
def refineria():
    b = Capa(tess=1.5); b.caja('CO', 3.3, .2, 2.7, 0, .04, 0, b=.03)
    for x, z in ((-1.0, -.6), (.15, -.85)): b.bola('LT', .62, x, 1.15, z, d=2).torno('TE', [(.63, -.05), (.655, -.05), (.655, .05), (.63, .05)], x, 1.15, z, 20); [b.miembro('MT', (x + math.sin(a) * .55, .1, z + math.cos(a) * .55), (x + math.sin(a) * .5, 1.05, z + math.cos(a) * .5), .045, .045, 6) for a in (.4, 1.45, 2.5, 3.55, 4.6, 5.65)]
    for x, h, m in ((1.15, 3.0, 'LT'), (1.45, 2.2, 'MU')): b.cil(m, .2, .22, h, x, h / 2 + .1, -.75 + (x - 1.15), n=16).domo(m, .2, x, h + .08, -.75 + (x - 1.15), .7, 16, 4); [b.torno('AM', [(.22, 0), (.32, 0), (.32, .04), (.22, .04)], x, y, -.75 + (x - 1.15), 16) for y in (h * .4, h * .75)]
    b.cil('MT', .05, .08, 3.6, -1.5, 1.9, .75, n=10, b=0).cil('DK', .1, .07, .2, -1.5, 3.75, .75, n=10, b=0); [b.miembro('MT', (-1.5 + math.sin(a) * .45, .1, .75 + math.cos(a) * .45), (-1.5, 2.6, .75), .02, .02, 5) for a in (.5, 2.6, 4.7)]
    for i, m in enumerate(('AM', 'MT', 'RJ')): b.cil(m, .06, .06, 2.7, -.1, .32 + i * .15, .35 + i * .14, 0, 0, W, 10, 0); 
    for x in (-1.2, -.1, 1.0): b.caja('MT', .06, .75, .5, x, .45, .5, b=.01)
    b.caja('MU2', .8, .55, .6, .9, .4, .95, b=.03).caja('TE2', .9, .08, .7, .9, .7, .95, b=.02); ventana(b, .75, .42, 1.26, .18, .2, True); barril(b, 'RJ', -.5, 1.05, .12); barril(b, 'AM', -.25, 1.12, .12); exporta('refineria', [b], dist=1.0)
def bomba():
    b = Capa(tess=2); g = Capa('viga', 'nod', (0, 1.5, 0), tess=2); b.caja('CO', .9, .14, 2.6, 0, .05, 0, b=.02)
    for q in (-1, 1): b.miembro('RJ', (q * .34, .1, .45), (q * .06, 1.5, 0), .05, .05, 6).miembro('RJ', (q * .34, .1, -.45), (q * .06, 1.5, 0), .05, .05, 6)
    b.caja('AZ', .5, .4, .6, 0, .32, -.95, b=.04).cil('DK', .3, .3, .1, .3, .5, -.95, 0, 0, W, 16, .02).cil('MT', .06, .06, .6, 0, .35, 1.2, n=8); g.caja('AM', .16, .2, 2.3, 0, .04, .05, b=.03).loft('AM', [[(-.09, -.35, 1.18), (.09, -.35, 1.18), (.09, .3, 1.18), (-.09, .3, 1.18)], [(-.09, -.2, 1.42), (.09, -.2, 1.42), (.09, .22, 1.38), (-.09, .22, 1.38)]], b=.02).caja('DK', .3, .34, .3, 0, -.05, -1.05, b=.03).cil('LT', .02, .02, .85, 0, -.6, 1.25, n=6, b=0); exporta('bomba', [b, g], dist=.7)
def volcan():
    b = Capa(tess=1.1); R = random.Random(8); n = 36; F = lambda a: 1 + .1 * math.sin(a * 5 + 1) + .07 * math.sin(a * 11 + 2) + .05 * math.sin(a * 17); P = [(6.9, -.3), (5.7, .45), (4.5, 1.6), (3.45, 3.1), (2.6, 4.7), (1.95, 6.0), (1.62, 6.35), (1.35, 6.0), (1.05, 5.4), (0, 5.35)]; bm = bmesh.new(); A = []
    for j, (r, y) in enumerate(P):
        if r < .01: A.append([bm.verts.new((0, y, 0))]); continue
        L = []
        for i in range(n): a = i / n * 2 * PI; k = F(a) if j < 6 else 1 + (F(a) - 1) * .5; q = R.uniform(-.09, .09) * (1 if 0 < j < 6 else .3); L.append(bm.verts.new((math.sin(a) * (r * k + q), y + (R.uniform(-.12, .12) if 0 < j < 7 else 0), math.cos(a) * (r * k + q))))
        A.append(L)
    for u, c in zip(A, A[1:]):
        for i in range(n): f = [u[i], u[(i + 1) % n]] + ([c[(i + 1) % n], c[i]] if len(c) > 1 else [c[0]]); bm.faces.new(f)
    k = len(b.m); b._mete(bm, 'RO')
    for i in range(k, len(b.m)):
        p = sum((Vector(b.v[j]) for j in b.f[i]), Vector()) / len(b.f[i]); r = math.hypot(p.x, p.z); b.m[i] = MI['E3' if r < 1.3 else 'RO2' if p.y > 4.4 else 'RO']
    # coladas de lava que bajan del cráter
    for a0, l, w in ((.0, 1.0, .42), (PI, 1.0, .42), (.5, .62, .3), (2.5, .55, .26), (-.85, .7, .3), (4.1, .6, .28)):
        S = []; m = 14
        for i in range(m + 1):
            t = i / m * l; r = 1.45 + t * 5.6; a = a0 + math.sin(t * 7 + a0) * .1; Q = [(1.45, 6.32)] + [(q[0] * F(a), q[1]) for q in P[5::-1]]; y = next((y0 + (y1 - y0) * (r - r0) / (r1 - r0) for (r0, y0), (r1, y1) in zip(Q, Q[1:]) if r0 <= r <= r1), Q[-1][1]); ww = w * (.55 + .6 * t) * (1 if t < l - .04 else .4); c, s = math.sin(a), math.cos(a); S.append([(c * r - s * ww, y - .12, s * r + c * ww), (c * r - s * ww * .6, y + .13, s * r + c * ww * .6), (c * r + s * ww * .6, y + .13, s * r - c * ww * .6), (c * r + s * ww, y - .12, s * r - c * ww)])
        b.loft('E3', S, b=0)
    for i in range(16): a = R.random() * 6.28; r = R.uniform(5.6, 6.7); b.piedra('RO', R, R.uniform(.3, .7), math.sin(a) * r, .2, math.cos(a) * r, n=12, arriba='RO2')
    exporta('volcan', [b], dist=1.8, piso=-.4)
def buque():
    from unidades import barco
    b = Capa(tess=1.6); S = [(-6.2, .9, -.5, 1.35, 1.0), (-3, 1.3, -.7, 1.6, 1.0), (3, 1.3, -.7, 1.6, 1.0), (5.2, .7, -.6, 1.25, 1.3), (6.6, .05, -.2, .16, 1.65)]; barco(b, S, 'TE2', 'BL', 'CO'); R = random.Random(4); C = ['RJ', 'AZ', 'VE', 'AM', 'OR', 'TE', 'MU3', 'LT']
    for i in range(6):
        for j in range(5):
            for k in range(R.choice((2, 3, 3, 4))): b.caja(R.choice(C), .53, .5, 1.24, (j - 2) * .57, 1.3 + k * .52, -2.4 + i * 1.32, b=.02)
    b.caja('MU', 2.5, 2.9, 1.1, 0, 2.4, -4.4, b=.05).caja('GL', 2.3, .34, .05, 0, 3.5, -3.84, b=0).caja('MU', 3.1, .16, .8, 0, 3.92, -4.2, b=.03); [b.caja('GL', .2, .22, .04, (i - 3.5) * .3, y, -3.84, b=0) for i in range(8) for y in (2.9,)]; b.cil('TE', .34, .4, 1.3, 0, 4.3, -5.2, n=16).cil('BL', .37, .38, .24, 0, 4.4, -5.2, n=16, b=0).cil('LT', .03, .05, 1.2, 0, 4.6, -4.2, n=6, b=0).miembro('MT', (0, 1.4, 5.4), (0, 2.9, 5.4), .05, .03, 6); exporta('buque', [b], suelo=False, dist=1.4)
def velero():
    b = Capa(tess=3); b.loft('NI', [[(-w * .4, -.18, z), (w * .4, -.18, z), (w, .22, z), (-w, .22, z)] for z, w in ((-.9, .26), (0, .36), (.7, .22), (1.15, .03))], b=.02, ang=30).loft('MA', [[(-w, .21, z), (w, .21, z), (w, .25, z), (-w, .25, z)] for z, w in ((-.85, .22), (0, .31), (.7, .18))], b=0).caja('NI', .3, .16, .6, 0, .32, -.05, b=.04).cil('MA2', .02, .03, 2.5, 0, 1.4, .15, n=6, b=0); V = lambda A, m: b.loft(m, [[(x - .008, y, z) for x, y, z in A], [(x + .008, y, z) for x, y, z in A]], b=0); V([(0, .5, .1), (.16, .52, -.95), (0, 2.55, .12)], 'NI'); V([(0, .45, .22), (.1, .42, 1.05), (0, 2.2, .2)], 'RJ'); exporta('velero', [b], suelo=False)
def plataforma():
    b = Capa(tess=2); [b.cil('AM', .2, .24, 2.6, x, .2, z, n=12, b=.02) for x in (-1.2, 1.2) for z in (-1.0, 1.0)]; b.caja('MT', 3.0, .24, 2.6, 0, 1.55, 0, b=.03).caja('CO', 3.2, .12, 2.8, 0, 1.75, 0, b=.02)
    for a, c in (((-1.2, -.6, 1), (1.2, 1.2, 1)), ((1.2, -.6, 1), (-1.2, 1.2, 1)), ((1.2, -.6, -1), (1.2, 1.2, 1)), ((1.2, -.6, 1), (1.2, 1.2, -1))): b.miembro('AM', a, c, .05, .05, 6)
    for x in (-.35, .35):
        for z in (-.75, -.05): b.miembro('RJ', (x, 1.8, z), (x * .25, 4.6, -.4), .05, .035, 6)
    for i in range(4): t = i / 4; r = .35 * (1 - t * .75); b.caja('RJ', r * 2, .05, .05, 0, 2.1 + i * .65, -.05 - t * .3, b=0).caja('RJ', .05, .05, r * 2, r, 2.1 + i * .65, -.4, b=0)
    b.caja('MU', .9, .7, .8, -1.0, 2.15, -.7, b=.03).caja('TE2', 1.0, .08, .9, -1.0, 2.54, -.7, b=.02).cil('VE', .75, .75, .06, .85, 2.0, .75, n=20, b=0).torno('BL', [(.5, 0), (.58, 0), (.58, .02), (.5, .02)], .85, 2.03, .75, 20).cil('MT', .1, .1, .3, .85, 1.9, .75, n=8); ventana(b, -1.0, 2.2, -.29, .24, .22, True); b.cil('MT', .04, .05, 1.7, 1.45, 2.5, -1.2, 0, 0, -.35, 8, 0); conten(b, 'AZ', -.9, 1.8, .5, .2, .8); exporta('plataforma', [b], suelo=False, dist=1.0)
def pecio():
    b = Capa(tess=1.6); b.loft('TE', [[(-w * .5, -.5, z), (w * .5, -.5, z), (w, .5, z), (-w, .5, z)] for z, w in ((-1.9, .5), (-.4, .72), (.9, .6), (2.0, .05))], 0, .1, 0, -.22, 0, .38, b=.03, ang=30).caja('MA2', .9, .7, .8, .1, .75, -.7, -.22, 0, .38, b=.03).cil('MA2', .05, .06, 2.0, .2, 1.3, .5, -.3, 0, .5, 8, 0); R = random.Random(6); [b.piedra('RO', R, .4, x, -.35, z, n=12, arriba='RO2') for x, z in ((-.9, .4), (.8, -1.2), (.7, 1.2))]; exporta('pecio', [b], suelo=False)
def coral():
    for k in range(2):
        b = Capa(tess=9); R = random.Random(9 + k); [b.piedra('CA', R, R.uniform(.3, .55), R.uniform(-1.1, 1.1), R.uniform(-.3, -.12), R.uniform(-1.0, 1.0), 1, .7, 1, 12, arriba='RO2') for _ in range(5)]
        for i in range(6):
            x, z = R.uniform(-1.2, 1.2), R.uniform(-1.1, 1.1); m = ('CR1', 'CR2', 'CR3')[(i + k) % 3]
            for j in range(4): a = R.random() * 6.28; h = R.uniform(.22, .4); b.miembro(m, (x, -.3, z), (x + math.sin(a) * h * .7, h - .22, z + math.cos(a) * h * .7), .05, .06, 6)
        exporta(f'coral{k + 1}', [b], suelo=False, dist=.5)
def palafito():
    b = Capa(tess=2); [b.cil('MA2', .05, .06, 1.2, x, .0, z, n=6, b=0) for x in (-.6, .6) for z in (-.5, .5)]; b.caja('MA', 1.6, .1, 1.5, 0, .55, 0, b=.02).caja('MU2', 1.1, .6, .9, 0, .88, -.12, b=.03).caja('DK', .26, .44, .05, .1, .8, .34, b=0); ventana(b, -.3, .92, .335, .2, .22, True)
    for r, y, h in ((1.0, 1.32, .5), (.72, 1.62, .4)): b.loft('PJ', [[(math.sin(i / 8 * 2 * PI + .39) * r, y - .2, math.cos(i / 8 * 2 * PI + .39) * r - .12) for i in range(8)], [(math.sin(i / 8 * 2 * PI + .39) * .12, y + h * .7, math.cos(i / 8 * 2 * PI + .39) * .12 - .12) for i in range(8)]], b=.02)
    [b.caja('MA', .5, .06, .2, 0, .5, .9 + i * .28, b=.01) for i in range(5)]; exporta('palafito', [b], suelo=False)
def campo():
    R = random.Random(12); b = Capa(tess=9)
    for i in range(6):
        b.caja('TR', .34, .08, 2.7, (i - 2.5) * .48, .0, 0, b=.02)
        for j in range(8): b.copa(R, R.uniform(.13, .18), (i - 2.5) * .48, .13, (j - 3.5) * .34 + R.uniform(-.04, .04), .9, 1, ('H0', 'H1', 'H2') if i % 2 else ('H1', 'H2', 'H3'))
    exporta('cultivo', [b], dist=.4)
    b = Capa(tess=9)
    for i in range(5):
        for j in range(9): b.bola('PJ' if (i + j) % 3 else 'AM', .12, (i - 2) * .5, .16, (j - 4) * .3 + R.uniform(-.04, .04), .9, 1.5, .9, 1)
    exporta('trigo', [b], dist=.4)
    b = Capa(tess=2); b.cil('PJ', .28, .28, .46, 0, .27, 0, 0, 0, W, 16, .03).cil('CA', .285, .285, .05, .1, .27, 0, 0, 0, W, 16, 0); b.cil('PJ', .28, .28, .46, .3, .27, .62, 0, .5, W, 16, .03); exporta('heno', [b], dist=.5)
    b = Capa(tess=1.5); b.caja('RJ', 1.5, .95, 1.7, 0, .5, 0, b=.03); pr = [(-.86, .9), (-.62, 1.4), (0, 1.72), (.62, 1.4), (.86, .9)]; b.loft('RJ', [[(x * .92, y - .05, z) for x, y in pr] for z in (-.84, .84)], b=0).loft('MU3', [[(x, y, z) for x, y in pr] + [(x * .93, y - .1, z) for x, y in pr[::-1]] for z in (-.98, .98)], b=0).caja('NI', .72, .72, .05, 0, .4, .86, b=.01).caja('MA2', .6, .62, .06, 0, .38, .87, b=0).caja('NI', .06, .8, .07, 0, .4, .88, 0, 0, .75, b=0).caja('NI', .06, .8, .07, 0, .4, .88, 0, 0, -.75, b=0).caja('NI', .34, .3, .05, 0, 1.2, .86, b=.01).caja('DK', .24, .2, .06, 0, 1.2, .865, b=0); b.cil('LT', .36, .36, 1.9, 1.15, .95, -.35, n=18, b=.02).domo('TE2', .37, 1.15, 1.88, -.35, .9, 18, 5); exporta('granero', [b], dist=.8)
    b = Capa(tess=2); [b.cil('MA2', .04, .05, .5, x, .2, 0, n=6, b=0) for x in (-.9, 0, .9)]; [b.caja('MA', 1.95, .07, .04, 0, y, .05, b=.01) for y in (.2, .36)]; exporta('cerca', [b], dist=.3)
def playa():
    b = Capa(tess=9); b.cil('NI', .02, .02, 1.0, 0, .45, 0, .12, 0, 0, 6, 0); n = 10
    for i in range(n): a0, a1 = i / n * 2 * PI, (i + 1) / n * 2 * PI; b.loft('RJ' if i % 2 else 'NI', [[(math.sin(a0) * .62, .8, math.cos(a0) * .62), (math.sin(a1) * .62, .8, math.cos(a1) * .62), (math.sin(a1) * .3, .98, math.cos(a1) * .3), (math.sin(a0) * .3, .98, math.cos(a0) * .3)], [(math.sin(a0) * .3, .98, math.cos(a0) * .3), (math.sin(a1) * .3, .98, math.cos(a1) * .3), (.01 * math.sin(a1), 1.05, .01 * math.cos(a1)), (.01 * math.sin(a0), 1.05, .01 * math.cos(a0))]], b=0)
    b.caja('AZ', .36, .03, .85, .45, .04, .3, 0, .2, 0, b=.01).caja('AM', .36, .03, .85, -.5, .04, .25, 0, -.15, 0, b=.01); exporta('sombrilla', [b], dist=.5)
    b = Capa(tess=2); b.loft('MA', [[(-w * .3, -.08, z), (w * .3, -.08, z), (w, .16, z), (-w, .16, z)] for z, w in ((-.8, .03), (-.4, .22), (.4, .22), (.8, .03))], b=.01, ang=30).loft('DK', [[(-w, .165, z), (w, .165, z), (w, .17, z), (-w, .17, z)] for z, w in ((-.55, .08), (-.3, .16), (.3, .16), (.55, .08))], b=0).caja('MA2', .4, .04, .1, 0, .16, 0, b=0); exporta('canoa', [b], suelo=False)
def frio():
    b = Capa(tess=2); w, d, h = 1.5, 1.15, .75; [b.miembro('MA2' if i % 2 else 'MA', (-w / 2 - .1, .12 + i * .15, d / 2), (w / 2 + .1, .12 + i * .15, d / 2), .085, .085, 7) for i in range(5)]; [b.miembro('MA2' if i % 2 else 'MA', (w / 2, .12 + i * .15, -d / 2 - .1), (w / 2, .12 + i * .15, d / 2 + .1), .085, .085, 7) for i in range(5)]; b.caja('MA2', w - .05, h, d - .05, 0, h / 2, 0, b=0).loft('NI', [[(-w / 2 - .2, h, -d / 2 - .2), (-w / 2 - .2, h, d / 2 + .2), (-w / 2 - .2, h + .72, 0)], [(w / 2 + .2, h, -d / 2 - .2), (w / 2 + .2, h, d / 2 + .2), (w / 2 + .2, h + .72, 0)]], b=.06, seg=2).caja('RO', .26, .9, .26, .45, h + .5, -.25, b=.03).caja('NI', .32, .08, .32, .45, h + .97, -.25, b=.03).caja('MA', .28, .5, .06, -.3, .32, d / 2 + .08, b=.01); ventana(b, .32, .45, d / 2 + .07, .24, .22, True); exporta('cabana', [b], dist=.7)
    b = Capa(tess=9); b.bola('NI', .3, 0, .25, 0, d=2).bola('NI', .21, 0, .64, 0, d=2).bola('NI', .15, 0, .92, 0, d=2).cono('OR', .035, .18, 0, .92, .2, W, 0, 0, 8).cil('DK', .16, .16, .03, 0, 1.04, 0, n=12, b=0).cil('DK', .1, .11, .18, 0, 1.12, 0, n=12, b=0).torno('RJ', [(.12, -.03), (.18, -.03), (.18, .04), (.12, .04)], 0, .78, 0, 12); [b.bola('DK', .022, x, y, z, d=1) for x, y, z in ((-.05, .96, .135), (.05, .96, .135), (0, .7, .2), (0, .6, .21))]; [b.miembro('MA2', (q * .16, .68, 0), (q * .45, .85, .05), .015, .01, 5) for q in (-1, 1)]; exporta('muneco', [b], dist=.4)
def arido():
    b = Capa(tess=2); b.loft('CAF', [[(-.6, 0, z), (.6, 0, z), (0, .8, z)] for z in (-.75, .75)], b=.02).loft('CA', [[(-.68, -.02, z), (-.62, -.02, z), (0, .8, z), (.62, -.02, z), (.68, -.02, z), (0, .9, z)] for z in (-.8, .8)], b=0).loft('DK', [[(-.2, 0, .76), (.2, 0, .76), (0, .55, .76)], [(-.2, 0, .77), (.2, 0, .77), (0, .55, .77)]], b=0); exporta('carpa', [b], dist=.6)
    b = Capa(tess=9); [b.miembro('MU', (0, .05, z * .22), (0, .16 + .3 * math.sin((z + 2.5) / 5 * PI), z * .22), .03, .03, 5) for z in range(-2, 3)]
    for q in (-1, 1): [b.miembro('MU', (0, .4, z * .24), (q * .28, .28, z * .24), .035, .03, 5).miembro('MU', (q * .28, .28, z * .24), (q * .2, -.02, z * .24), .03, .015, 5) for z in range(-2, 3)]
    b.miembro('MU', (0, .4, -.6), (0, .38, .75), .05, .05, 6).bola('MU', .18, 0, .3, .95, .8, .8, 1.2, 1); exporta('huesos', [b], dist=.4)
def quemado():
    b = Capa(tess=9); R = random.Random(3); b.miembro('CZ', (0, -.1, 0), (.05, .7, 0), .1, .07, 7)
    for i in range(5): a = i * 1.35; y = .5 + i * .09; p = (.05, y, 0); q = (math.sin(a) * .42, y + .38, math.cos(a) * .42); b.miembro('CZ', p, q, .045, .025, 5).miembro('CZ', q, (q[0] * 1.35, q[1] + .28, q[2] * 1.1), .025, .01, 4)
    b.miembro('CZ', (.05, .7, 0), (.0, 1.35, .05), .06, .015, 6); exporta('tronco', [b], dist=.4)
def bote():
    b = Capa(tess=2); b.torno('OR', [(.0, -.2), (.3, -.18), (.34, .02), (.16, .1), (.1, .55), (.0, .56)], 0, 0, 0, 14).torno('NI', [(.13, .24), (.15, .24), (.125, .42), (.11, .42)], 0, 0, 0, 14).bola('E1', .07, 0, .64, 0, d=1); exporta('boya', [b], suelo=False)
def todo():
    R = random.Random(21)
    torre('torre1', R, 1.35, 1.2, 3.9, 'v'); torre('torre2', R, 1.15, 1.15, 2.9, 'c'); torre('torre3', R, 1.5, 1.05, 2.2, 'l'); torre('torre4', R, 1.05, 1.0, 4.7, 'v'); coche('coche1', 'RJ'); coche('coche2', 'AZ'); coche('coche3', 'AM'); semaforo()
    noria(); molino(); radar(); templo(); fuerte(); refineria(); bomba(); volcan(); buque(); velero(); plataforma(); pecio(); coral(); palafito(); campo(); playa(); frio(); arido(); quemado(); bote()
