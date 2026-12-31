"""Edificios, puentes, árboles, rocas y utilería. El frente de los edificios mira a +z (hacia la cámara)."""
from taller import *
import random
H6 = PI / 6
def base(b, R=2.22):
    b.cil('CO2', R * .97, R, 1.3, 0, -.5, 0, 0, H6, 0, 6, .03); b.cil('T0', R * .985, R * .985, .1, 0, .13, 0, 0, H6, 0, 6, .02); b.cil('CO', R * .9, R * .92, .14, 0, .16, 0, 0, H6, 0, 6, .03)
    for i in range(6): a = i * PI / 3 + H6; b.caja('T2', .16, .09, .3, math.sin(a) * R * .95, .2, math.cos(a) * R * .95, 0, a, 0, b=.02)
def ventana(b, x, y, z, w=.24, h=.3, luz=False, ry=0): b.caja('MU2', w + .09, h + .09, .05, x, y, z, 0, ry, 0, b=.01).caja('E0' if luz else 'GL', w, h, .05, x + math.sin(ry) * .015, y, z + math.cos(ry) * .015, 0, ry, 0, b=0)
def farol(b, x, z, h=1.6, a=0): b.cil('MT', .03, .045, h, x, h / 2 + .2, z, n=8, b=0).caja('MT', .05, .05, .3, x + math.sin(a) * .13, h + .2, z + math.cos(a) * .13, 0, a, 0, b=.01).caja('E0', .12, .04, .2, x + math.sin(a) * .24, h + .17, z + math.cos(a) * .24, 0, a, 0, b=.01)
def conten(b, m, x, y, z, ry=0, l=1.15):
    b.caja(m, .5, .5, l, x, y + .25, z, 0, ry, 0, b=.02); c, s = math.cos(ry), math.sin(ry)
    for q in (-1, 1):
        for i in range(6): d = (i - 2.5) * l / 6.4; b.caja(m, .03, .4, .06, x + q * .255 * c + d * s, y + .25, z - q * .255 * s + d * c, 0, ry, 0, b=0)
def barril(b, m, x, z, y=.23): b.cil(m, .11, .11, .3, x, y + .15, z, n=12, b=.015).cil('DK', .114, .114, .03, x, y + .2, z, n=12, b=0)
def caja_m(b, x, y, z, s=.32, a=0): b.caja('MA', s, s, s, x, y + s / 2, z, 0, a, 0, b=.015).caja('MA2', s * 1.04, s * .14, s * 1.04, x, y + s * .85, z, 0, a, 0, b=0).caja('MA2', s * 1.04, s * .14, s * 1.04, x, y + s * .15, z, 0, a, 0, b=0)
def sacos(b, x, z, a, n=3, y=.23, filas=2):
    c, s = math.cos(a), math.sin(a)
    for f in range(filas):
        for i in range(n - f): d = (i - (n - f - 1) / 2) * .34; b.caja('PJ' if (i + f) % 2 else 'CA', .33, .16, .22, x + d * c, y + .08 + f * .15, z - d * s, 0, a, 0, b=.06, seg=2)

def cuartel():
    b = Capa(); base(b)
    # bloque inferior con muros inclinados, torres y portón
    b.loft('MU3', [[(-1.5, .2, -1.45), (1.5, .2, -1.45), (1.5, .2, .35), (-1.5, .2, .35)], [(-1.36, 1.3, -1.36), (1.36, 1.3, -1.36), (1.36, 1.3, .22), (-1.36, 1.3, .22)]], b=.04)
    b.caja('T0', 2.86, .16, 1.72, 0, 1.36, -.57, b=.04).caja('CO', 2.6, .06, 1.46, 0, 1.44, -.57, b=.02)
    b.loft('MU', [[(-.9, 1.4, -1.25), (.9, 1.4, -1.25), (.9, 1.4, -.1), (-.9, 1.4, -.1)], [(-.82, 2.3, -1.18), (.82, 2.3, -1.18), (.82, 2.3, -.18), (-.82, 2.3, -.18)]], b=.03); b.caja('T0', 1.84, .14, 1.2, 0, 2.36, -.68, b=.04).caja('T1', 1.5, .08, .86, 0, 2.45, -.68, b=.02)
    b.caja('GL', 1.44, .3, .06, 0, 1.98, -.125, -.08, b=0); [b.caja('MU', .05, .32, .09, x, 1.98, -.12, -.08, b=0) for x in (-.36, 0, .36)]
    for q in (-1, 1):
        b.loft('MU', [[(q * 1.58 - .32, .2, -.1), (q * 1.58 + .32, .2, -.1), (q * 1.58 + .32, .2, .62), (q * 1.58 - .32, .2, .62)], [(q * 1.56 - .26, 1.85, -.04), (q * 1.56 + .26, 1.85, -.04), (q * 1.56 + .26, 1.85, .54), (q * 1.56 - .26, 1.85, .54)]], b=.04).caja('T0', .66, .14, .72, q * 1.56, 1.9, .25, b=.04).caja('DK', .4, .16, .05, q * 1.56, 1.6, .56, b=.01)
        for dx in (-.2, .2): b.caja('T0', .16, .14, .16, q * 1.56 + dx, 2.0, .5, b=.03)
        ventana(b, q * .95, .82, .3, luz=q > 0); ventana(b, q * .62, .82, .3, luz=True); sacos(b, q * 1.05, 1.42, q * .35); farol(b, q * 1.45, 1.0, 1.4, PI)
    b.caja('CO2', .84, .9, .12, 0, .66, .3, b=.03).caja('DK', .62, .74, .1, 0, .57, .33, b=.02).caja('AM', .64, .06, .11, 0, .98, .335, b=.01).caja('T2', .5, .3, .04, 0, 1.2, .3, b=.02); b.caja('AS', .8, .03, 1.5, 0, .235, 1.15, b=0)
    b.cil('MT', .05, .08, 1.7, .5, 3.25, -.85, n=10).caja('LT', .7, .05, .05, .5, 3.7, -.85, b=.01).caja('LT', .46, .05, .05, .5, 3.4, -.85, b=.01).bola('E1', .07, .5, 4.13, -.85); b.torno('LT', [(.0, .0), (.18, .03), (.34, .12), (.42, .24), (.39, .25), (.3, .14), (.0, .05)], -.42, 2.62, -.7, 18, .7, .5).cil('MT', .05, .07, .24, -.42, 2.55, -.74, n=8)
    barril(b, 'VE', -1.0, .75); barril(b, 'VE', -.78, .82); caja_m(b, 1.0, .23, .72, .28, .3); exporta('cuartel', [b], dist=.9, piso=-1)

def fabrica():
    b = Capa(); base(b); b.caja('MU2', 3.2, 1.3, 1.75, 0, .85, -.75, b=.04).caja('T1', 3.24, .2, 1.79, 0, .32, -.75, b=.03)
    for i in range(4): x = -1.2 + i * .8; b.loft('T0', [[(x - .4, 1.5, -1.68), (x + .4, 1.5, -1.68), (x + .36, 2.02, -1.68), (x + .3, 2.04, -1.68)], [(x - .4, 1.5, .18), (x + .4, 1.5, .18), (x + .36, 2.02, .18), (x + .3, 2.04, .18)]], b=.02); b.caja('E0' if i % 2 else 'GL', .02, .3, 1.5, x + .395, 1.77, -.75, 0, 0, .08, b=0)
    for x, z, h in ((1.2, -1.35, 3.3), (.66, -1.42, 2.8)): b.cil('TE', .14, .22, h, x, h / 2 + .2, z, n=14, b=.01).cil('BL', .162, .168, .26, x, h - .35, z, n=14, b=0).cil('TE', .15, .156, .22, x, h - .1, z, n=14, b=0).cil('DK', .12, .12, .05, x, h + .2, z, n=14, b=0)
    for q in (-1, 1): b.caja('CO', 1.2, 1.0, .1, q * .78, .72, .12, b=.02).caja('DK', 1.02, .84, .08, q * .78, .65, .15, b=0).caja('E2', .96, .56, .03, q * .78, .5, .185, b=0).caja('MT', 1.04, .3, .06, q * .78, .95, .2, b=.02); [b.caja('AM' if i % 2 else 'DK', .1, .05, .03, q * .78 - .45 + i * .1, 1.13, .2, b=0) for i in range(10)]
    # grúa pórtico y un casco de tanque a medio armar
    for x in (-1.45, -.15): b.caja('AM', .09, 1.15, .09, x, .8, 1.25, b=.02)
    b.caja('AM', 1.5, .12, .14, -.8, 1.4, 1.25, b=.02).caja('DK', .2, .12, .22, -.6, 1.31, 1.25, b=.02).cil('DK', .012, .012, .35, -.6, 1.1, 1.25, n=6, b=0); b.perfil('MT', [(-.42, .0), (-.45, .16), (.3, .2), (.46, .08), (.36, .0)], .5, -.8, .42, 1.2, b=.03).caja('DK', .16, .2, .9, -1.1, .34, 1.2, b=.04).caja('DK', .16, .2, .9, -.5, .34, 1.2, b=.04).cil('T0', .2, .24, .16, -.8, .68, 1.15, n=12, b=.03)
    conten(b, 'AZ', 1.35, .23, .85, .4, .9); barril(b, 'RJ', .55, .75); barril(b, 'AM', .78, .68); caja_m(b, .55, .23, 1.35, .3, .2); caja_m(b, .9, .23, 1.45, .24, .7); farol(b, .2, 1.65, 1.5, PI); exporta('fabrica', [b], dist=.9, piso=-1)

def aerodromo():
    b = Capa(); base(b); b.caja('AS2', 1.25, .05, 3.7, .62, .24, 0, b=.01)
    for i in range(5): b.caja('BL', .08, .012, .36, .62, .272, -1.4 + i * .7, b=0)
    for q in (-1, 1): [b.caja('BL', .07, .012, .4, .62 + q * (.14 + j * .13), .272, 1.55, b=0) for j in range(3)]; [b.caja('E0', .05, .05, .05, .62 + q * .7, .27, -1.6 + i * .64, b=0) for i in range(6)]
    # hangar en arco
    n = 9; arco = lambda r, z, x0=-1.0: [(x0 + math.cos(PI * i / n) * r, .22 + math.sin(PI * i / n) * r * 1.05, z) for i in range(n + 1)]
    b.loft('T0', [arco(.84, -1.62), arco(.84, -.12)], b=.01, ang=60); [b.loft('T1', [arco(.87, z), arco(.87, z + .09)], b=0) for z in (-1.62, -1.13, -.64, -.2)]; b.loft('MU3', [arco(.8, -.14), arco(.8, -.08)], b=0).caja('DK', 1.08, .62, .04, -1.0, .53, -.07, b=0).caja('MT', .28, .62, .05, -1.62 + .08, .5, -.05, b=.01).caja('MT', .28, .62, .05, -.46, .5, -.05, b=.01).caja('AM', 1.1, .05, .05, -1.0, .87, -.06, b=0)
    # torre de control
    b.loft('MU', [[(-1.5 - .26, .2, .55), (-1.5 + .26, .2, .55), (-1.5 + .26, .2, 1.07), (-1.5 - .26, .2, 1.07)], [(-1.5 - .19, 1.95, .62), (-1.5 + .19, 1.95, .62), (-1.5 + .19, 1.95, 1.0), (-1.5 - .19, 1.95, 1.0)]], b=.03); oc = lambda r, y: [(-1.5 + math.sin(i / 8 * 2 * PI + .39) * r, y, .81 + math.cos(i / 8 * 2 * PI + .39) * r) for i in range(8)]
    b.loft('CO', [oc(.28, 1.85), oc(.44, 2.02), oc(.44, 2.1)], b=.01).loft('GL', [oc(.38, 2.1), oc(.46, 2.46)], b=0).loft('T0', [oc(.54, 2.44), oc(.52, 2.56), oc(.2, 2.7)], b=.02).cil('LT', .012, .02, .7, -1.5, 3.0, .81, n=6, b=0).bola('E1', .05, -1.5, 3.36, .81); [b.caja('MU', .035, .37, .035, -1.5 + math.sin(i / 8 * 2 * PI + .39) * .42, 2.28, .81 + math.cos(i / 8 * 2 * PI + .39) * .42, b=0) for i in range(8)]; ventana(b, -1.5, 1.2, 1.06, .16, .22, True)
    b.cil('LT', .02, .025, 1.0, -.35, .7, 1.5, n=6, b=0).cil('OR', .06, .11, .42, -.12, 1.16, 1.5, 0, 0, W - .15, 10, 0); barril(b, 'RJ', -.55, .55); barril(b, 'RJ', -.4, .72); caja_m(b, -.75, .23, 1.1, .26, .3); caja_m(b, -.5, .23, 1.15, .2, .8); exporta('aerodromo', [b], dist=.9, piso=-1)

def puerto():
    b = Capa(); base(b); b.caja('MU', 2.3, 1.0, 1.15, -.5, .7, -1.0, b=.03).loft('T0', [[(-1.75, 1.2, -1.68), (-1.75, 1.2, -.32), (-1.75, 1.66, -1.0)], [(.75, 1.2, -1.68), (.75, 1.2, -.32), (.75, 1.66, -1.0)]], b=.03); b.caja('DK', .7, .7, .05, -.9, .56, -.41, b=.01).caja('MT', .7, .2, .06, -.9, .8, -.4, b=.01); ventana(b, .1, .8, -.42, luz=True); ventana(b, .45, .8, -.42)
    # grúa de puerto
    for x in (.95, 1.45):
        for z in (-.55, -.05): b.caja('AM', .08, 1.7, .08, x, 1.05, z, b=.015)
    b.caja('AM', .62, .1, .62, 1.2, 1.9, -.3, b=.02).caja('T0', .46, .42, .46, 1.2, 2.16, -.3, b=.05).caja('GL', .36, .2, .03, 1.2, 2.2, -.06, b=0).caja('AM', .13, .13, 2.5, 1.2, 2.42, .45, -.12, b=.02).caja('DK', .3, .22, .34, 1.2, 2.32, -.75, b=.03).cil('DK', .012, .012, .9, 1.2, 2.05, 1.45, n=6, b=0); conten(b, 'RJ', 1.2, 1.12, 1.45, W, .7)
    conten(b, 'AZ', -1.45, .23, .45, .1); conten(b, 'OR', -1.42, .73, .5, .0); conten(b, 'VE', -.8, .23, .7, -.12); conten(b, 'T0', .1, .23, 1.0, 1.2, .95); barril(b, 'AM', .5, .35); caja_m(b, .25, .23, .2, .28, .3); farol(b, -.2, 1.65, 1.5, PI); exporta('puerto', [b], dist=.9, piso=-1)
    m = Capa(tess=.8)
    for i in range(9): m.caja('MA' if i % 2 else 'MA2', .84, .08, .28, 0, .1, .15 + i * .3, b=.015)
    for q in (-1, 1):
        m.caja('MA2', .1, .1, 2.7, q * .34, .02, 1.35, b=.01)
        for z in (.7, 1.6, 2.5): m.cil('MA2', .075, .085, 1.7, q * .4, -.5, z, n=10, b=.02).cil('BL', .08, .08, .06, q * .4, .3, z, n=10, b=0)
    m.torno('RB', [(.08, -.05), (.17, -.05), (.17, .05), (.08, .05)], .46, -.02, 1.15, 12, 0, 0, W).caja('DK', .1, .14, .1, -.28, .2, 2.4, b=.03); exporta('muelle', [m], suelo=False)

def deposito():
    b = Capa(); base(b); b.caja('MU', 2.5, 1.15, 1.35, -.45, .78, -.9, b=.03).caja('T1', 2.54, .16, 1.39, -.45, .3, -.9, b=.02)
    b.loft('T0', [[(-1.82, 1.34, -1.7), (-1.82, 1.34, -.1), (-1.82, 1.9, -.9)], [(.92, 1.34, -1.7), (.92, 1.34, -.1), (.92, 1.9, -.9)]], b=.03); [b.caja('T1', .07, .05, .95, -1.6 + i * .57, 1.64, -.5, .61, b=0) for i in range(5)]
    for x in (-1.05, .1): b.caja('CO', .92, .9, .07, x, .68, -.2, b=.02).caja('MT', .76, .74, .06, x, .62, -.17, b=.01); [b.caja('DK', .76, .02, .07, x, .36 + i * .15, -.165, b=0) for i in range(5)]
    b.caja('E0', .3, .1, .06, -.47, 1.15, -.2, b=0)
    for x, z, r, h in ((1.4, -.75, .44, 1.5), (1.5, .3, .36, 1.05)):
        b.cil('LT', r, r, h, x, h / 2 + .2, z, n=22, b=.02).domo('LT', r, x, h + .19, z, .3, 22, 4).cil('T0', r * 1.012, r * 1.012, .24, x, h * .78, z, n=22, b=0).cil('MT', .025, .025, h + .2, x + r * .8, h / 2 + .2, z + r * .68, n=6, b=0); b.torno('MT', [(r * .98, 0), (r * 1.04, 0), (r * 1.04, .03), (r * .98, .03)], x, h + .14, z, 22)
    b.cil('MT', .05, .05, .7, 1.45, .4, -.2, W, 0, 0, 8, 0); conten(b, 'AZ', -1.45, .23, .75, .1); conten(b, 'TE', -1.42, .73, .72, .06); conten(b, 'VE', -.75, .23, 1.05, -.25); caja_m(b, .15, .23, .75, .34, .3); caja_m(b, .5, .23, .95, .28, .8); caja_m(b, .22, .57, .78, .24, .1); [barril(b, m, x, z) for m, x, z in (('RJ', .85, 1.25), ('AM', .62, 1.4), ('RJ', .95, 1.5))]; farol(b, -.15, 1.65, 1.5, PI); exporta('deposito', [b], dist=.9, piso=-1)

def faro():
    b = Capa(); base(b); P = [(.86, .2), (.78, .8), (.7, 1.5), (.6, 2.3), (.52, 3.1), (.48, 3.7)]; b.torno('BL', P, -.35, 0, -.6, 24)
    for a, c in ((1, 2), (3, 4)): b.torno('T0', [(P[a][0] + .012, P[a][1]), (P[c][0] + .012, P[c][1])], -.35, 0, -.6, 24)
    b.cil('CO2', .74, .62, .14, -.35, 3.74, -.6, n=24, b=.02).torno('LT', [(.68, .3), (.71, .3), (.71, .33), (.68, .33)], -.35, 3.75, -.6, 24); [b.cil('LT', .014, .014, .3, -.35 + math.sin(i / 10 * 2 * PI) * .69, 3.93, -.6 + math.cos(i / 10 * 2 * PI) * .69, n=5, b=0) for i in range(10)]
    b.cil('E0', .3, .3, .5, -.35, 4.06, -.6, n=16, b=0); [b.caja('DK', .04, .55, .04, -.35 + math.sin(i / 8 * 2 * PI) * .36, 4.08, -.6 + math.cos(i / 8 * 2 * PI) * .36, b=0) for i in range(8)]; b.torno('T0', [(.5, 0), (.46, .08), (.2, .36), (.05, .46), (0, .47)], -.35, 4.34, -.6, 20).bola('AM', .07, -.35, 4.86, -.6)
    b.caja('MU', 1.3, .85, .95, 1.05, .64, -.35, b=.03).loft('T0', [[(.3, 1.05, -.92), (.3, 1.05, .22), (.3, 1.5, -.35)], [(1.8, 1.05, -.92), (1.8, 1.05, .22), (1.8, 1.5, -.35)]], b=.03); ventana(b, .75, .72, .14, luz=True); ventana(b, 1.4, .72, .14); b.caja('MA2', .3, .5, .05, 1.08, .48, .13, b=.01).caja('MA2', .3, .5, .06, -.35, .5, .24, b=.02); ventana(b, -.35, 1.9, .06, .18, .26); ventana(b, -.35, 2.9, -.07, .16, .22, True); sacos(b, -.9, 1.35, -.3); caja_m(b, .4, .23, .95, .3, .3); exporta('faro', [b], dist=.9, piso=-1)

def puente(L=4.76):
    b = Capa(tess=1.0); b.caja('CO', 1.7, .2, L, 0, .02, 0, b=.03).caja('AS', 1.24, .05, L + .01, 0, .13, 0, b=0); [b.caja('BL', .06, .012, .5, 0, .16, z, b=0) for z in (-1.62, -.54, .54, 1.62)]
    for q in (-1, 1):
        b.caja('CO', .16, .16, L, q * .74, .2, 0, b=.03).caja('T9' if False else 'MT', .06, .06, L, q * .76, .78, 0, b=.01)
        for i in range(5): z = -L / 2 + .43 + i * .865; b.caja('MT', .08, .56, .08, q * .76, .5, z, b=.01)
        for i in range(4): z = -L / 2 + .86 + i * .865; b.caja('MT', .035, .98, .045, q * .76, .5, z, (1 if i % 2 else -1) * 1.02, b=0)
    for z in (-1.1, 1.1): b.loft('CO2', [[(-.8, -1.7, z - .24), (.8, -1.7, z - .24), (.8, -1.7, z + .24), (-.8, -1.7, z + .24)], [(-.68, -.08, z - .15), (.68, -.08, z - .15), (.68, -.08, z + .15), (-.68, -.08, z + .15)]], b=.05)
    exporta('puente', [b], suelo=False, dist=.8)

def casa(nom, R, w, d, h, plano, tej):
    b = Capa(tess=.9); m = R.choice(['MU', 'MU2', 'MU3']); b.caja(m, w, h, d, 0, h / 2, 0, b=.03).caja('CO2', w + .08, .16, d + .08, 0, .06, 0, b=.02)
    if plano: b.caja('CO', w + .12, .12, d + .12, 0, h + .04, 0, b=.03).caja('AS', w - .1, .03, d - .1, 0, h + .11, 0, b=0).caja('LT', .34, .22, .34, w * .2, h + .22, -d * .15, b=.03).cil('LT', .14, .14, .3, -w * .25, h + .26, d * .1, n=12)
    else: b.loft(tej, [[(-w / 2 - .12, h - .03, -d / 2 - .14), (-w / 2 - .12, h - .03, d / 2 + .14), (-w / 2 - .12, h + d * .36, 0)], [(w / 2 + .12, h - .03, -d / 2 - .14), (w / 2 + .12, h - .03, d / 2 + .14), (w / 2 + .12, h + d * .36, 0)]], b=.03).caja('TE', .2, .5, .2, w * .25, h + d * .3, -d * .15, b=.02)
    nf = max(1, round(h / .7)); nx = max(2, round(w / .55))
    for f in range(nf):
        for i in range(nx):
            x = (i - (nx - 1) / 2) * w / nx; y = .42 + f * .7
            if f == 0 and i == nx // 2: b.caja('MA2', .26, .5, .05, x, .32, d / 2 + .01, b=.01)
            else: ventana(b, x, y + .06, d / 2 + .005, .2, .28, R.random() < .4)
        for i in range(max(1, round(d / .7))): z = (i - (max(1, round(d / .7)) - 1) / 2) * .7; [ventana(b, q * (w / 2 + .005), .48 + f * .7, z, .2, .28, R.random() < .4, q * W) for q in (-1, 1)]
    exporta(nom, [b], dist=.8)

def arbol(nom, R, k=6, alto=1.0, r=.5):
    b = Capa(tess=9); b.torno('TR', [(.13, -.1), (.085, .12), (.06, .5 * alto), (.045, .9 * alto)], 0, 0, 0, 8); cy = 1.12 * alto + .1
    for i in range(3): a = i * 2.1 + R.random(); b.miembro('TR', (0, .45 * alto, 0), (math.sin(a) * .22, .85 * alto, math.cos(a) * .22), .035, .02, 5)
    b.copa(R, r, 0, cy + .1, 0, .82, 3 if r > .5 else 2)
    for i in range(k): a = i / k * 2 * PI + R.random() * .6; q = R.uniform(.62, .78) * r; b.copa(R, q, math.sin(a) * r * .72, cy + R.uniform(-.24, .16) * r, math.cos(a) * r * .72, .85)
    b.copa(R, r * .6, r * .1, cy + r * .72, 0, .8); exporta(nom, [b], dist=.6, centro=(0, cy - .1, 0))

def pino(nom, R, capas=5, alto=2.1, r=.62):
    b = Capa(tess=9); b.torno('TR', [(.1, -.1), (.07, .1), (.05, .5)], 0, 0, 0, 8); n = 16
    for c in range(capas):
        t = c / capas; rr = r * (1 - t * .84); y = .3 + t * (alto - .55); h = alto / capas * 1.55; fa = R.random() * 6; bm = bmesh.new(); V = lambda ri, yy, w: [bm.verts.new((math.sin(i / n * 2 * PI + fa) * ri * (1 if i % 2 else w), yy - (.05 if i % 2 else 0), math.cos(i / n * 2 * PI + fa) * ri * (1 if i % 2 else w))) for i in range(n)]
        A = [V(rr, y, .72), V(rr * .62, y + h * .34, .84), V(rr * .28, y + h * .72, .95)]; top = bm.verts.new((0, y + h, 0)); bot = bm.verts.new((0, y + .1, 0))
        for i in range(n):
            j = (i + 1) % n; bm.faces.new((bot, A[0][j], A[0][i])); bm.faces.new((A[0][i], A[0][j], A[1][j], A[1][i])); bm.faces.new((A[1][i], A[1][j], A[2][j], A[2][i])); bm.faces.new((A[2][i], A[2][j], top))
        k = len(b.m); b._mete(bm, 'H1')
        for i in range(k, len(b.m)):
            f = [Vector(b.v[j]) for j in b.f[i]]; m = sum((p for p in f), Vector()) / len(f); q = math.hypot(m.x, m.z) / rr; b.m[i] = MI['H0' if m.y < y + .09 and q < .7 and len(f) == 3 and min(p.y for p in f) >= y - .06 and abs(sum(p.y for p in f) / 3 - y) < .09 else 'H3' if (m.y > y + h * .3 and q < .62) else 'H1' if (i % 3) else 'H2']
    exporta(nom, [b], dist=.6, centro=(0, .5, 0))

def palma(nom, R, alto=2.3, hojas=9):
    b = Capa(tess=9); lx, lz = R.uniform(-.35, .35), R.uniform(-.35, .35); P = lambda t: Vector((lx * t * t, alto * t, lz * t * t))
    for i in range(8): b.miembro('TR', P(i / 8), P((i + 1) / 8), .095 - i * .005, .075 - i * .005, 8)
    T = P(1)
    for i in range(hojas):
        a = i / hojas * 2 * PI + R.uniform(-.2, .2); L = R.uniform(.95, 1.25); up = R.uniform(.12, .42); A = []; ns = 6
        for j in range(ns + 1):
            t = j / ns; d = L * t; y = up * math.sin(t * 2.0) - .95 * t * t * L * .75; w = .2 * math.sin(min(1, t * 1.15 + .12) * PI * .93) + .015; cx, cz = math.sin(a), math.cos(a); C = T + Vector((cx * d, y + .04, cz * d)); S = Vector((cz, 0, -cx)); A.append([tuple(C - S * w + Vector((0, -w * .55, 0))), tuple(C + Vector((0, .02, 0))), tuple(C + S * w + Vector((0, -w * .55, 0))), tuple(C - Vector((0, .03, 0)))])
        b.loft('H1' if i % 3 else 'H2', A, b=0)
    [b.bola('TR', .075, T.x + math.sin(i * 2.1) * .1, T.y - .06, T.z + math.cos(i * 2.1) * .1, d=1) for i in range(3)]; exporta(nom, [b], dist=.6, centro=(T.x, T.y - .5, T.z))

def arbusto(nom, R):
    b = Capa(tess=9); [b.copa(R, R.uniform(.16, .26), math.sin(i * 1.9) * .2, .15, math.cos(i * 1.9) * .2, .85) for i in range(4)]; exporta(nom, [b], dist=.4, centro=(0, 0, 0))
def cactus(nom, R):
    b = Capa(tess=9); b.miembro('H1', (0, -.1, 0), (0, 1.2, 0), .13, .11, 10); [b.miembro('H1', (0, y, 0), (q * .34, y + .05, 0), .08, .08, 8).miembro('H2', (q * .34, y + .05, 0), (q * .36, y + .55, 0), .085, .07, 8) for q, y in ((-1, .5), (1, .72))]; b.bola('RJ', .05, 0, 1.33, 0, d=1); exporta(nom, [b], dist=.5)
def rocas():
    R = random.Random(5)
    for i, (n, r) in enumerate((('roca1', .5), ('roca2', .5), ('roca3', .5))):
        b = Capa(tess=9); b.piedra('RO', R, r, 0, r * .42, 0, 1, .8, .85, 18, .06, 'RO2')
        if i: b.piedra('RO', R, r * .55, r * .85, r * .22, r * .3, n=14, arriba='RO2').piedra('RO', R, r * .4, -r * .6, r * .14, r * .6, n=12, arriba='RO2')
        exporta(n, [b], dist=.6)
    for i in range(2): # peñascos
        b = Capa(tess=9); b.piedra('RO', R, 1.25, 0, .75, 0, .95, 1.35, .75, 24, .05, 'RO2', .6)
        for x, y, z, r, sy in ((-1.05, .4, .15, .8, 1.15), (1.1, .35, .1, .85, 1.1), (.5, .2, .75, .55, .9), (-.45, .2, .8, .5, .8), (1.75, .1, .35, .4, .8), (-1.7, .1, .4, .42, .9)): b.piedra('RO', R, r, x * (1 if i else -1) + R.uniform(-.1, .1), y, z + R.uniform(-.08, .08), .95, sy, .85, 18, .05, 'RO2', .6)
        exporta(f'pico{i + 1}', [b], dist=1.2)
def utileria():
    b = Capa(tess=9); [b.caja('MT', .12, .12, 1.5, 0, .5, 0, *r, b=.015) for r in ((.62, .0, 0), (-.62, 2.09, 0), (.62, 4.19, 0))]; exporta('erizo', [b], dist=.6)
    b = Capa(tess=9); sacos(b, 0, 0, 0, 6, 0, 3); exporta('sacos', [b], dist=.5)
    b = Capa(tess=9); caja_m(b, 0, 0, 0, .5, .2); caja_m(b, .55, 0, .1, .4, .7); barril(b, 'RJ', -.45, .1, 0); barril(b, 'AM', -.4, -.2, 0); exporta('cajas', [b], dist=.5)
def todo():
    cuartel(); fabrica(); aerodromo(); puerto(); deposito(); faro(); puente(); R = random.Random(3)
    casa('casa1', R, 1.5, 1.2, 1.0, False, 'TE'); casa('casa2', R, 1.7, 1.3, 1.6, False, 'TE2'); casa('casa3', R, 1.6, 1.4, 2.6, True, 'TE'); casa('casa4', R, 2.2, 1.3, 1.5, True, 'TE')
    arbol('arbol1', R, 5, 1.0, .5); arbol('arbol2', R, 5, 1.25, .46); arbol('arbol3', R, 4, .85, .42); pino('pino1', R); pino('pino2', R, 4, 1.6, .52); palma('palma1', R); palma('palma2', R, 1.8, 8); arbusto('mata', R); cactus('cactus', R); rocas(); utileria()
if __name__ == '__main__': prepara(); todo(); guarda('/tmp/m.bin')
