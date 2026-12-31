"""Os 24 desenhos do mapa da jornada de O Peregrino (um por capítulo), feitos em código, a traço de tinta, para combinar com as
gravuras antigas. desenho(slug) devolve o SVG (100 × 100, sem cor própria: o traço é currentColor e o fundo, var(--papel))."""
import math, random


class Traco:
    def __init__(self, semente):
        self.r = random.Random(semente)
        self.partes = []

    def _t(self, v, k=.45):
        return round(v + self.r.uniform(-k, k), 1)

    def linha(self, *pts, fecha=False, cheio=None, w=None, k=.45):
        """traço à mão por uma lista de pontos: cada trecho reto ganha uma leve curva"""
        d = f"M{self._t(pts[0][0], k)} {self._t(pts[0][1], k)}"
        seq = list(pts[1:]) + ([pts[0]] if fecha else [])
        ax, ay = pts[0]
        for x, y in seq:
            comp = math.hypot(x - ax, y - ay)
            j = min(1.1, comp * .03)
            d += f"Q{self._t((ax + x) / 2, j)} {self._t((ay + y) / 2, j)} {self._t(x, k)} {self._t(y, k)}"
            ax, ay = x, y
        return self.caminho(d + ("Z" if fecha else ""), cheio, w)

    def caminho(self, d, cheio=None, w=None):
        self.partes.append(f'<path d="{d}"' + (f' fill="{cheio}"' if cheio else "") + (f' stroke-width="{w}"' if w else "") + "/>")
        return self

    def forma(self, *pts, cheio="var(--papel)", w=None):
        return self.linha(*pts, fecha=True, cheio=cheio, w=w)

    def bola(self, x, y, r, cheio="var(--papel)", w=None):
        self.partes.append(f'<ellipse cx="{x}" cy="{y}" rx="{r}" ry="{round(r * .97, 1)}" fill="{cheio}"' + (f' stroke-width="{w}"' if w else "") + "/>")
        return self

    def hachura(self, x0, y0, x1, y1, n, dx=-4, w=.8):
        """n riscos entre a reta de cima (x0..x1 em y0) e a de baixo (y1), inclinados dx"""
        for i in range(n):
            x = x0 + (x1 - x0) * (i + .5) / n
            self.linha((x, y0 + self.r.uniform(0, 1.5)), (x + dx, y1 - self.r.uniform(0, 2.5)), w=w, k=.3)
        return self

    def chao(self, y=84, a=8, b=92):
        self.linha((a, y), ((a + b) / 2, y + 1), (b, y))
        for i in range(5):
            x = a + 8 + (b - a - 16) * i / 4 + self.r.uniform(-4, 4)
            self.linha((x, y + 4 + i % 2 * 2), (x + 8, y + 4 + i % 2 * 2), w=.8)
        return self

    def capim(self, x, y, h=6):
        for dx in (-2.5, 0, 2.5):
            self.linha((x + dx * .3, y), (x + dx, y - h + abs(dx)), w=.9, k=.2)
        return self

    def arvore(self, x, y, h=20, r=8):
        self.linha((x, y), (x, y - h + r))
        self.caminho(f"M{x - r} {y - h + r * .6}C{x - r * 1.5} {y - h - r * .4} {x - r * .4} {y - h - r * 1.2} {x} {y - h - r * .7}"
                     f"C{x + r * .7} {y - h - r * 1.2} {x + r * 1.5} {y - h - r * .3} {x + r} {y - h + r * .6}"
                     f"C{x + r * .4} {y - h + r * 1.1} {x - r * .4} {y - h + r * 1.1} {x - r} {y - h + r * .6}Z", "var(--papel)")
        return self.hachura(x + 1, y - h - r * .1, x + r * .9, y - h + r * .7, 4, -2)

    def raios(self, x, y, r0, r1, n=12, a0=0, a1=360):
        for i in range(n):
            a = math.radians(a0 + (a1 - a0) * i / (n if a1 - a0 == 360 else n - 1))
            f = r1 if i % 2 == 0 else (r0 + r1) / 2
            self.linha((x + r0 * math.cos(a), y + r0 * math.sin(a)), (x + f * math.cos(a), y + f * math.sin(a)), w=1, k=.2)
        return self

    def peregrino(self, x, y, h=26, fardo=False, espelho=False):
        """uma pessoa andando, com cajado; (x, y) é o pé"""
        s, e = h / 26, -1 if espelho else 1
        p = lambda a, b: (x + a * s * e, y - b * s)                      # noqa: E731
        self.linha(p(-4, 0), p(-1, 9), p(0, 10)).linha(p(4, 0), p(2, 6), p(0, 10))
        self.forma(p(-3.5, 8.5), p(3.5, 8.5), p(2.6, 19), p(-2.4, 19))
        self.hachura(x - 2 * s, y - 18 * s, x + 2 * s, y - 9 * s, 3, 0)
        if fardo:
            self.bola(round(x - 6 * s * e, 1), round(y - 16.5 * s, 1), round(5 * s, 1))
            self.linha(p(-10, 14), p(-4, 19), w=.8)
        self.bola(round(x + .6 * s * e, 1), round(y - 21.6 * s, 1), round(2.5 * s, 1))
        self.linha(p(-3.6, 23.3), p(5, 23.6)).forma(p(-1.8, 23.5), p(2.8, 23.7), p(1.8, 26.4), p(-1, 26.4), cheio="currentColor")
        self.linha(p(2, 17), p(7, 14)).linha(p(7.5, 22), p(8, 0), w=1.3)
        return self

    def torre(self, x, y, l, h, telhado=None):
        self.forma((x, y), (x, y - h), (x + l, y - h), (x + l, y))
        if telhado:
            self.forma((x - 1.5, y - h), (x + l / 2, y - h - telhado), (x + l + 1.5, y - h))
        else:
            for i in range(3):
                a = x + l * i / 2.5
                self.forma((a, y - h), (a, y - h - 3), (a + l / 5, y - h - 3), (a + l / 5, y - h))
        self.hachura(x + l * .62, y - h + 2, x + l - .5, y - 1, 3, 0)
        return self

    def arco(self, x, y, l, h, cheio="currentColor"):
        """porta em arco: (x, y) é o canto de baixo, à esquerda"""
        return self.caminho(f"M{x} {y}V{y - h + l / 2}A{l / 2} {l / 2} 0 0 1 {x + l} {y - h + l / 2}V{y}Z", cheio)

    def nuvem(self, x, y, l=22):
        return self.caminho(f"M{x} {y}c{l * .05} {-l * .22} {l * .3} {-l * .25} {l * .36} {-l * .08}c{l * .1} {-l * .22} {l * .4} {-l * .14} {l * .4} {l * .04}"
                            f"c{l * .14} {-l * .06} {l * .24} 0 {l * .24} {l * .06}", None, 1)

    def svg(self):
        return ('<svg class="dj" viewBox="0 0 100 100" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.35" '
                'stroke-linecap="round" stroke-linejoin="round">' + "".join(self.partes) + "</svg>")


def _cidade_destruicao(t):
    for i, (x, n) in enumerate(((22, 5), (45, 7), (68, 5))):              # fogo que desce do céu
        t.caminho(f"M{x} {12 + i % 2 * 5}c{n} 4 {-n} 8 0 13c{n - 1} 4 {-n + 2} 7 -1 11", None, 1.2)
        t.linha((x + 7, 14), (x + 5, 24), w=.8)
    t.torre(14, 84, 15, 24, 12).torre(56, 84, 14, 30, 13).torre(33, 84, 20, 20, 10).torre(74, 84, 14, 18, 9)
    t.arco(39, 84, 7, 11).chao()
    for x, y in ((19, 68), (61, 62), (78, 74)):
        t.forma((x, y), (x + 3.5, y), (x + 3.5, y + 5), (x, y + 5), cheio="currentColor")


def _pantano(t):
    for y, a, b in ((52, 20, 82), (60, 12, 90), (69, 8, 86), (78, 14, 92), (86, 24, 80)):
        d = f"M{a} {y}"
        x = a
        while x < b - 8:
            d += f"q4 {-2.6} 8 0t8 0"
            x += 16
        t.caminho(d, None, 1.1)
    # quem ficou preso
    t.bola(50, 44, 5).linha((44, 52), (45, 49), (55, 49), (56, 52)).linha((56, 51), (66, 38)).linha((44, 51), (33, 41))
    t.bola(39, 54.5, 6)
    for x, y, h in ((14, 56, 24), (19, 58, 30), (24, 57, 20), (82, 64, 28), (87, 66, 22), (77, 66, 18)):
        t.linha((x, y), (x + 1.5, y - h)).forma((x + .6, y - h), (x + 3, y - h), (x + 2.8, y - h - 7), (x + .8, y - h - 7), cheio="currentColor")
    t.nuvem(28, 20, 24).nuvem(56, 14, 20)


def _monte_lei(t):
    t.forma((10, 86), (24, 60), (30, 38), (26, 26), (44, 14), (66, 18), (82, 12), (74, 34), (62, 44), (56, 62), (58, 86))
    t.hachura(30, 30, 52, 60, 7, -6).hachura(56, 20, 74, 36, 6, -5)
    for x, y in ((70, 40), (84, 30)):
        t.forma((x, y), (x + 5, y), (x + 1, y + 10), (x + 6, y + 10), (x - 4, y + 25), (x - 1, y + 14), (x - 5, y + 14), cheio="currentColor", w=.8)
    t.peregrino(78, 86, 20, True, True).chao(87)


def _porta(t):
    t.raios(50, 52, 21, 34, 15, 180, 360)
    t.forma((8, 84), (8, 58), (32, 58), (32, 84)).forma((68, 84), (68, 58), (92, 58), (92, 84))
    for y in (66, 75):
        t.linha((8, y), (32, y), w=.9).linha((68, y), (92, y), w=.9)
    for x, y in ((18, 58), (25, 66), (15, 66), (20, 75), (78, 58), (84, 66), (74, 66), (80, 75)):
        t.linha((x, y), (x, y + 8.5), w=.9)
    t.arco(30, 84, 40, 48, "var(--papel)").arco(36, 84, 28, 38, "var(--papel)")
    for x in (43, 50, 57):
        t.linha((x, 48 if x == 50 else 50), (x, 83), w=1)
    t.linha((36, 64), (64, 64), w=1).bola(60, 70, 1.6, "currentColor").chao()


def _interprete(t):
    t.forma((20, 84), (20, 48), (74, 48), (74, 84)).forma((13, 49), (28, 26), (68, 26), (81, 49))
    for y, a, b in ((33, 24, 72), (40, 19, 76)):
        t.linha((a, y), (b, y), w=.8)
    t.hachura(30, 27, 66, 47, 12, 0, .7).forma((58, 27), (58, 14), (66, 14), (66, 27))
    t.caminho("M62 11c4 -3 -3 -5 1 -9", None, 1)
    for x in (27, 57):
        t.forma((x, 55), (x + 11, 55), (x + 11, 67), (x, 67)).linha((x + 5.5, 55), (x + 5.5, 67), w=1).linha((x, 61), (x + 11, 61), w=1)
        t.raios(x + 5.5, 61, 9, 12.5, 10)
    t.arco(42, 84, 11, 20).arvore(88, 84, 26, 8).chao()


def _cruz(t):
    t.raios(50, 27, 14, 27, 16)
    t.forma((47, 72), (47, 9), (53, 9), (53, 72)).forma((34, 21), (66, 21), (66, 27), (34, 27))
    t.hachura(50, 30, 53, 70, 2, 0)
    t.caminho("M6 86C20 74 36 70 50 70s32 4 44 16", "var(--papel)")
    t.arco(74, 88, 14, 12).bola(66, 75.5, 5).linha((62, 74), (70, 77), w=.9).linha((65, 71), (67, 80), w=.9)
    t.caminho("M56 74c2 -3 4 -4 6 -3", None, .9).capim(24, 82).capim(34, 78).capim(14, 86)
    t.peregrino(38, 74, 18)


def _colina(t):
    t.caminho("M6 87C22 80 28 26 52 18S82 76 95 87", "var(--papel)")
    t.caminho("M40 87C62 82 66 74 48 68S38 58 54 53S60 42 50 38S50 27 53 19", None, 1.3)
    t.caminho("M48 87C74 82 74 71 55 66S47 60 60 55S68 41 56 37S55 28 56 20", None, 1.3)
    t.hachura(66, 34, 84, 66, 8, -3).linha((29, 57), (29, 46), w=1.2).linha((40, 57), (40, 46), w=1.2)
    t.caminho("M26 47C28 38 41 38 43 47Z", "var(--papel)").hachura(29, 41, 40, 46, 5, 0).chao(88).nuvem(8, 28, 20).peregrino(61, 63, 13)


def _palacio(t):
    t.torre(16, 80, 13, 44, 16).torre(71, 80, 13, 44, 16).forma((29, 80), (29, 46), (71, 46), (71, 80))
    t.torre(42, 46, 16, 14, 15)
    t.arco(43, 80, 14, 22)
    for x in (34, 61):
        t.arco(x, 62, 5, 10)
    t.linha((22, 21), (22, 13)).forma((22, 13), (29, 15), (22, 17.5), cheio="currentColor").linha((78, 21), (78, 13)).forma((78, 13), (85, 15), (78, 17.5), cheio="currentColor")
    for x, e in ((30, 1), (70, -1)):                                      # os dois leões, sentados
        t.caminho(f"M{x - 5 * e} 90c{-2 * e} -6 {1 * e} -11 {5 * e} -12v12z", "var(--papel)")
        t.bola(x + 2 * e, 76, 4.6).bola(x + 2.6 * e, 76.4, 2.2).linha((x - 5 * e, 89), (x - 9 * e, 84))
        t.raios(x + 2 * e, 76, 4.6, 6.4, 11)
    t.linha((6, 91), (94, 91)).linha((46, 81), (40, 96), w=1).linha((54, 81), (60, 96), w=1)


def _apoliom(t):
    t.caminho("M50 30C40 14 24 8 6 14C14 20 14 28 12 36C18 32 24 34 27 42C32 38 38 42 41 50Z", "var(--papel)")
    t.caminho("M50 30C60 14 76 8 94 14C86 20 86 28 88 36C82 32 76 34 73 42C68 38 62 42 59 50Z", "var(--papel)")
    for a, b in (((46, 30), (12, 36)), ((44, 34), (27, 42)), ((54, 30), (88, 36)), ((56, 34), (73, 42))):
        t.linha(a, b, w=.9)
    t.caminho("M50 38C58 42 66 42 70 40C71 62 64 78 50 88C36 78 29 62 30 40C34 42 42 42 50 38Z", "var(--papel)", 1.8)
    t.forma((47, 48), (53, 48), (53, 57), (62, 57), (62, 63), (53, 63), (53, 78), (47, 78), (47, 63), (38, 63), (38, 57), (47, 57), cheio="currentColor")
    t.linha((84, 88), (62, 34), w=2).linha((74, 73), (84, 69), w=2)
    for x, y in ((8, 56), (12, 68), (90, 54)):                            # dardos inflamados
        e = 1 if x < 50 else -1
        t.linha((x, y), (x + 14 * e, y + 4)).linha((x + 14 * e, y + 4), (x + 10 * e, y + 1)).linha((x + 14 * e, y + 4), (x + 9 * e, y + 5))
        t.caminho(f"M{x} {y}c{-4 * e} -2 {-1 * e} -5 {-5 * e} -6", None, 1)


def _vale_sombra(t):
    t.forma((4, 92), (4, 14), (18, 10), (26, 26), (22, 40), (34, 56), (32, 72), (44, 92), cheio="currentColor")
    t.forma((96, 92), (96, 18), (84, 8), (76, 24), (80, 40), (68, 52), (70, 72), (56, 92), cheio="currentColor")
    t.caminho("M58 12a9 9 0 1 0 6 14a8 8 0 0 1 -6 -14z", "var(--papel)")
    t.linha((44, 92), (49, 60)).linha((56, 92), (51, 60)).peregrino(50, 80, 17)
    for y in (64, 70):
        t.linha((49, y), (51, y), w=.8)
    t.nuvem(36, 42, 20)


def _companheiros(t):
    t.peregrino(38, 82, 48).peregrino(64, 82, 48, espelho=True).chao(83).arvore(12, 82, 24, 7).nuvem(10, 22, 22).nuvem(68, 16, 22)


def _deserto(t):
    t.bola(74, 24, 8).raios(74, 24, 11, 16, 12)
    t.caminho("M4 66C20 54 34 54 48 64S78 74 96 60V88H4Z", "var(--papel)").caminho("M4 80C24 68 44 70 60 80S84 84 96 76", None, 1.1)
    t.linha((28, 72), (27, 46), (19, 34), w=2).linha((27, 52), (38, 40), (37, 32), w=1.6).linha((38, 40), (45, 38)).linha((22, 39), (14, 38)).linha((27, 46), (29, 34))
    for x, y in ((56, 70), (68, 76), (76, 70)):
        t.linha((x, y), (x + 9, y + 2), w=.8)
    t.linha((60, 86), (66, 83), (71, 86), w=1).linha((8, 87), (92, 87))


def _feira(t):
    for x, y, l in ((8, 84, 26), (66, 84, 26), (34, 84, 34)):
        h = l * .95
        t.forma((x + 2, y), (x + 2, y - h * .55), (x + l - 2, y - h * .55), (x + l - 2, y))
        t.forma((x - 1, y - h * .5), (x + l / 2, y - h * 1.25), (x + l + 1, y - h * .5))
        for i in range(1, 4):
            t.linha((x + l / 2, y - h * 1.25), (x - 1 + (l + 2) * i / 4, y - h * .5), w=.9)
        d = f"M{x - 1} {round(y - h * .5, 1)}"
        for i in range(4):
            d += f"q{round((l + 2) / 8, 1)} 5 {round((l + 2) / 4, 1)} 0"
        t.caminho(d, "var(--papel)")
        t.linha((x + l / 2, y - h * 1.25), (x + l / 2, y - h * 1.25 - 9)).forma((x + l / 2, y - h * 1.25 - 9), (x + l / 2 + 8, y - h * 1.25 - 6.5), (x + l / 2, y - h * 1.25 - 4), cheio="currentColor")
        t.forma((x + l * .38, y), (x + l / 2, y - h * .42), (x + l * .62, y), cheio="currentColor")
    t.chao().caminho("M4 22Q26 32 48 24T96 20", None, .9)
    for x, y in ((14, 25.4), (26, 27.4), (38, 26.6), (60, 22), (72, 21.8), (84, 22)):
        t.forma((x, y), (x + 5, y), (x + 2.5, y + 6), cheio="currentColor", w=.6)


def _julgamento(t):
    t.linha((50, 14), (50, 78), w=2.2).linha((16, 28), (84, 28), w=1.8).bola(50, 14, 3, "currentColor")
    for x in (16, 84):
        t.linha((x, 28), (x - 10, 54), w=1).linha((x, 28), (x + 10, 54), w=1)
        t.caminho(f"M{x - 12} 54H{x + 12}C{x + 9} 64 {x - 9} 64 {x - 12} 54Z", "var(--papel)")
    t.linha((44, 40), (50, 34), (56, 40)).forma((34, 84), (38, 78), (62, 78), (66, 84)).chao(85)
    t.caminho("M84 53c-6 -5 -2 -9 0 -15c2 5 6 9 0 15z", "currentColor", 1)


def _interesse(t):
    t.linha((49, 86), (50, 22), w=2.4)
    t.forma((50, 26), (78, 24), (85, 30), (78, 36), (50, 36)).forma((50, 42), (22, 40), (15, 46), (22, 52), (50, 52))
    t.linha((57, 31), (74, 30), w=1).linha((25, 46), (43, 47), w=1)
    t.caminho("M4 87C28 78 40 88 50 86S80 78 96 84", None).caminho("M49 86C36 80 22 76 8 74", None, 1).caminho("M51 86C64 78 76 74 92 71", None, 1)
    t.capim(30, 88).capim(70, 86).capim(84, 80).nuvem(10, 24, 20).arvore(90, 72, 14, 5)


def _mina(t):
    t.caminho("M6 86C14 56 28 34 50 30S88 58 94 86Z", "var(--papel)").hachura(62, 42, 82, 70, 8, 5).hachura(20, 52, 32, 66, 5, -4)
    t.arco(34, 86, 30, 32).linha((31, 86), (33, 56), w=2.2).linha((67, 86), (65, 56), w=2.2).linha((29, 55), (69, 55), w=2.6)
    t.linha((72, 88), (88, 62), w=2).caminho("M78 60C86 56 94 62 95 70", None, 2)
    for x, y in ((16, 84), (22, 86), (19, 80)):
        t.forma((x - 3, y), (x, y - 4), (x + 3.5, y - 1), (x + 1, y + 2)).raios(x, y - 6, 2, 4, 5, 200, 340)
    t.chao(88)


def _castelo(t):
    t.torre(12, 84, 16, 54).torre(72, 84, 16, 54).torre(30, 84, 40, 34).torre(41, 50, 18, 20)
    t.hachura(31, 52, 40, 82, 5, 0).hachura(60, 52, 69, 82, 5, 0).hachura(13, 34, 20, 82, 4, 0)
    t.arco(42, 84, 16, 24)
    for x, y in ((18, 48), (78, 48), (48, 40)):
        t.forma((x, y), (x + 5, y), (x + 5, y + 9), (x, y + 9), cheio="currentColor")
    t.partes.append('<g stroke="var(--papel)"><path d="M46 63V83M50 61V83M54 63V83M43 70H57M43 77H57"/></g>')
    t.chao().linha((8, 18), (12, 15), (16, 18), w=1).linha((84, 14), (88, 11), (92, 14), w=1).nuvem(26, 16, 22)


def _montes(t):
    t.bola(66, 24, 8).raios(66, 24, 11, 17, 14)
    t.forma((40, 84), (68, 32), (97, 84)).forma((4, 84), (34, 24), (66, 84))
    t.linha((26, 40), (31, 44), (35, 39), (40, 45), (44, 43), w=1).hachura(38, 36, 56, 74, 8, 4).hachura(70, 40, 86, 74, 7, 4)
    t.caminho("M2 86C24 72 52 74 98 86Z", "var(--papel)")
    for x, y in ((34, 82), (47, 84), (60, 82)):                           # ovelhas
        t.caminho(f"M{x - 5} {y}c-2 -4 2 -6 4 -5c2 -2 6 -1 6 1c3 0 3 4 0 5z", "var(--papel)", 1.1).bola(x + 7, y - 3, 1.7, "currentColor")
        t.linha((x - 3, y), (x - 3, y + 3), w=1).linha((x + 3, y), (x + 3, y + 3), w=1)
    t.linha((78, 87), (78, 66)).caminho("M78 66c0 -5 6 -5 6 -1", None).chao(89)


def _pequena_fe(t):
    # a vereda torta que entra no caminho reto
    t.linha((44, 90), (50, 34)).linha((60, 90), (53, 34)).caminho("M6 62C20 52 22 72 34 64S42 56 47 62", None).caminho("M6 70C18 62 24 80 36 72S44 68 46 70", None)
    t.raios(51.5, 28, 5, 11, 9, 180, 360).linha((30, 34), (74, 34), w=1)
    t.arvore(80, 72, 34, 11).arvore(16, 50, 20, 7).arvore(89, 84, 22, 6)
    t.peregrino(52, 82, 18).capim(74, 86).capim(24, 86).capim(12, 82)


def _rede(t):
    t.caminho("M8 26C28 36 72 36 92 26C90 56 74 82 50 90C26 82 10 56 8 26Z", "var(--papel)")
    for i in range(1, 7):
        x = 8 + 84 * i / 7
        t.caminho(f"M{round(x, 1)} {round(26 + 9 * math.sin(math.pi * i / 7), 1)}Q{round(x + (50 - x) * .25, 1)} 62 50 90", None, 1)
    for y, a in ((44, 80), (56, 66), (68, 50), (79, 28)):
        t.caminho(f"M{50 - a / 2} {y}Q50 {y + 9} {50 + a / 2} {y}", None, 1)
    for x, y in ((8, 26), (92, 26)):
        t.linha((x, y), (x + (-3 if x < 50 else 3), 10), w=1.6).bola(x, y, 2, "currentColor")
    t.linha((40, 58), (46, 50), (52, 58)).bola(46, 46, 3.4).linha((54, 62), (60, 54), (65, 60)).bola(60, 50, 3.4)


def _encantada(t):
    t.caminho("M70 10a13 13 0 1 0 11 20a11 11 0 0 1 -11 -20z", "var(--papel)")
    t.arvore(20, 80, 44, 13).arvore(82, 80, 30, 10)
    # papoulas do sono
    for x, h in ((38, 22), (47, 30), (57, 20), (66, 26)):
        t.linha((x, 84), (x + 1, 84 - h)).caminho(f"M{x - 4} {84 - h}c-1 -7 11 -7 10 0c-2 4 -8 4 -10 0z", "var(--papel)").bola(x + 1, 84 - h, 1.3, "currentColor")
        t.linha((x, 80), (x - 5, 74), w=1)
    for x, y, s in ((40, 34, 5), (48, 24, 6.5), (57, 12, 8)):
        t.linha((x, y), (x + s, y), (x, y + s), (x + s, y + s), w=1.2)
    t.chao()


def _lanterna(t):
    t.raios(50, 52, 27, 38, 18)
    t.forma((36, 72), (36, 38), (64, 38), (64, 72)).forma((31, 78), (34, 72), (66, 72), (69, 78)).forma((33, 38), (50, 24), (67, 38))
    t.caminho("M43 24C43 12 57 12 57 24", None, 1.6).linha((43, 38), (43, 72), w=.9).linha((57, 38), (57, 72), w=.9)
    t.caminho("M50 66c-8 -4 -4 -11 0 -18c4 7 8 14 0 18z", "currentColor").forma((47, 72), (47, 66), (53, 66), (53, 72)).chao(84)


def _rio(t):
    t.caminho("M4 40C22 28 40 34 52 30S82 24 96 32", None).arvore(16, 36, 14, 6).arvore(30, 33, 12, 5)
    t.raios(74, 26, 6, 15, 11, 180, 360).torre(68, 27, 5, 7).torre(75, 27, 5, 9)
    for y in (44, 51, 58, 65, 72):
        d, x = f"M{5 + y % 3 * 3} {y}", 8
        while x < 82:
            d += "q5 -3 10 0t10 0"
            x += 20
        t.caminho(d, None, 1.1)
    for x in (40, 52):
        t.bola(x, 53, 3.6).linha((x - 6, 61), (x - 4, 58), (x + 4, 58), (x + 6, 61))
    t.linha((44, 59), (48, 59))
    t.caminho("M4 82C26 74 50 86 96 78V92H4Z", "var(--papel)")
    for x, y in ((14, 86), (28, 88), (70, 88), (84, 86)):
        t.linha((x, y), (x, y - 6), w=1)
        for dx, dy in ((-2, -7), (2, -7), (0, -9)):
            t.bola(x + dx, y + dy, 1.5, w=.9)


def _celestial(t):
    t.raios(50, 40, 32, 47, 21, 180, 360)
    t.torre(20, 62, 10, 20, 9).torre(70, 62, 10, 20, 9).torre(31, 62, 11, 28, 12).torre(58, 62, 11, 28, 12).torre(42, 62, 16, 34, 15)
    t.arco(45, 62, 10, 16, "var(--papel)").raios(50, 57, 2, 5, 7, 180, 360)
    t.caminho("M4 90C22 70 34 62 50 62S80 70 96 90", "var(--papel)")
    t.caminho("M36 90C60 82 42 74 48 63", None, 1.2).caminho("M50 90C68 82 48 74 53 63", None, 1.2)
    t.hachura(66, 69, 84, 84, 6, 4).hachura(18, 78, 32, 84, 4, -4).nuvem(4, 54, 18).nuvem(80, 52, 17).peregrino(47, 86, 11).peregrino(54, 85, 11)


DESENHOS = {"o-homem-do-fardo": _cidade_destruicao, "pantano-do-desanimo": _pantano, "sabio-segundo-o-mundo": _monte_lei,
            "porta-estreita": _porta, "casa-do-interprete": _interprete, "a-cruz": _cruz, "colina-da-dificuldade": _colina,
            "palacio-belo": _palacio, "apoliom": _apoliom, "vale-da-sombra-da-morte": _vale_sombra, "fiel": _companheiros,
            "tagarela": _deserto, "feira-da-vaidade": _feira, "julgamento-de-fiel": _julgamento, "interesse-proprio": _interesse,
            "mina-de-prata": _mina, "castelo-da-duvida": _castelo, "montes-das-delicias": _montes, "pequena-fe": _pequena_fe,
            "rede-do-adulador": _rede, "terra-encantada": _encantada, "esperanca-de-ignorancia": _lanterna, "o-rio": _rio,
            "cidade-celestial": _celestial}


def desenho(slug):
    t = Traco(slug)
    DESENHOS[slug](t)
    return t.svg()
