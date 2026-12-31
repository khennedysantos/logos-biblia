"""Um desenho a traço para cada obra dos Pais da Igreja e das leituras clássicas na Sala de leitura, com a mesma mão do mapa de O Peregrino (Traco, do
desenhos_peregrino.py). Cada um mostra uma imagem da própria obra. Não se desenha Deus, Cristo nem a pomba do Espírito.
desenho_pais(id) devolve o SVG."""
import math

from desenhos_peregrino import Traco


def _carta(t):                                    # 1 Clemente: a carta selada de Roma a Corinto
    t.forma((22, 20), (74, 16), (79, 74), (27, 79)).caminho("M22 20C15 21 15 30 23 29", "var(--papel)").caminho("M79 74C86 73 86 64 78 65", "var(--papel)")
    for i in range(7):
        y = 30 + i * 5.4
        t.linha((31 + i * .5, y), ((69 if i % 3 else 60) + i * .5, y - 3), w=1.1)
    t.bola(62, 72, 7.5, "currentColor").raios(62, 72, 8, 11, 14)
    t.caminho("M58 78L54 90L60 86L63 92L65 79", "var(--papel)")


def _dois_caminhos(t):                            # Didaquê: "há dois caminhos, um da vida e um da morte"
    t.caminho("M38 92C44 74 42 66 22 50C14 44 14 38 20 34", None).caminho("M58 92C56 76 52 70 34 50C28 43 28 38 30 34", None)
    t.caminho("M58 92C58 78 62 70 74 60C82 54 82 48 80 44", None).caminho("M52 74C56 66 60 62 68 55C74 50 74 46 73 43", None)
    t.raios(25, 27, 5, 13, 11, 180, 360).linha((16, 28), (34, 28))
    for x, h in ((66, 13), (76, 17), (87, 12)):
        t.linha((x, 42), (x + 1, 42 - h)).linha((x, 42 - h * .55), (x - 5, 42 - h * .95), w=1).linha((x, 42 - h * .6), (x + 6, 42 - h), w=1)
    t.linha((48, 70), (48, 40), w=2).forma((47, 42), (30, 42), (26, 46), (30, 50), (47, 50)).forma((49, 52), (66, 52), (70, 56), (66, 60), (49, 60))
    t.capim(18, 74).capim(26, 84).capim(74, 80).capim(84, 72).arvore(12, 62, 15, 6)


def _trigo(t):                                    # Inácio: "sou trigo de Deus"
    for i, dx in enumerate((-26, -17, -8, 0, 9, 18, 27)):
        x, y = 50 + dx, 20 + abs(dx) * .34
        t.caminho(f"M{50 + dx * .12} 62Q{50 + dx * .35} 46 {x} {y + 14}", None, 1.2)
        a = math.atan2(-14, dx * .5)
        for k in range(5):
            cx, cy = x + math.cos(a) * k * 3.6, y + 14 + math.sin(a) * k * 3.6
            for lado in (-1, 1):
                bx, by = cx + math.cos(a + lado * .85) * 5, cy + math.sin(a + lado * .85) * 5
                t.caminho(f"M{cx:.1f} {cy:.1f}Q{(cx + bx) / 2 + lado * 1.6:.1f} {(cy + by) / 2:.1f} {bx:.1f} {by:.1f}Q{(cx + bx) / 2 - lado:.1f} {(cy + by) / 2 + 1:.1f} {cx:.1f} {cy:.1f}Z", "var(--papel)", 1)
    for dx in (-15, -9, -3, 3, 9, 15):
        t.linha((50 + dx * .3, 66), (50 + dx, 88), w=1.2)
    t.forma((43, 58), (57, 58), (58, 66), (42, 66)).linha((43, 62), (57, 62), w=1).caminho("M57 62C66 58 68 68 60 70", None, 1.2).chao(89, 18, 82)


def _fogueira(t):                                 # Policarpo: as chamas em volta, "como a vela de um navio ao vento"
    t.caminho("M50 12C58 26 74 34 72 54C71 68 62 76 50 76C38 76 28 68 28 54C28 44 34 40 36 30C41 34 42 38 42 42C48 34 52 24 50 12Z", "var(--papel)")
    t.caminho("M51 36C56 46 62 50 61 60C60 68 56 72 50 72C44 72 39 68 39 60C39 54 43 52 44 47C47 50 48 52 48 54C51 49 52 43 51 36Z", "var(--papel)", 1.2)
    t.caminho("M22 60C18 50 24 46 23 38C30 44 30 50 28 56", None, 1.1).caminho("M78 60C83 51 76 47 78 40C70 46 71 51 73 56", None, 1.1)
    for a, b in (((20, 88), (74, 76)), ((26, 76), (80, 88)), ((18, 81), (82, 81))):
        t.forma((a[0], a[1] - 2.6), (b[0], b[1] - 2.6), (b[0], b[1] + 2.6), (a[0], a[1] + 2.6))
        t.bola(b[0], b[1], 2.6, w=1)
    t.chao(92, 14, 86)
    for x, y in ((40, 14), (62, 18), (70, 26), (32, 22)):
        t.bola(x, y, .8, "currentColor")


def _viajante(t, x, y, h):
    """de túnica e manto, com cajado; (x, y) é o pé"""
    s = h / 30
    t.forma((x - 5 * s, y), (x - 3 * s, y - 20 * s), (x + 3 * s, y - 20 * s), (x + 5 * s, y)).bola(x, y - 24.5 * s, round(3.6 * s, 1))
    t.linha((x - 3 * s, y - 18 * s), (x + 4 * s, y - 6 * s), w=1).linha((x + 2 * s, y - 15 * s), (x + 8 * s, y - 13 * s)).linha((x + 8 * s, y - 22 * s), (x + 8.5 * s, y), w=1.2)


def _forasteiros(t):                              # Diogneto: "toda terra estranha lhes é pátria, e toda pátria, terra estranha"
    t.torre(60, 66, 9, 22, 9).torre(70, 66, 11, 30, 12).torre(82, 66, 9, 20, 8).torre(50, 66, 9, 15, 7)
    t.arco(73, 66, 5, 9).caminho("M4 82C24 62 44 74 56 66S86 68 97 66", None).caminho("M18 92C36 82 40 78 66 67", None, 1.2).caminho("M38 92C52 82 60 76 76 67", None, 1.2)
    _viajante(t, 30, 86, 30), _viajante(t, 45, 80, 24)
    t.nuvem(12, 30, 24).nuvem(54, 20, 18).capim(12, 88).capim(80, 82).capim(66, 88)


def _mesa(t):                                     # Justino: o pão e o cálice do domingo
    t.forma((12, 62), (88, 62), (84, 68), (16, 68)).linha((22, 68), (20, 90)).linha((27, 68), (26, 90)).linha((78, 68), (80, 90)).linha((73, 68), (74, 90)).chao(90, 10, 90)
    t.caminho("M22 62C20 46 30 40 40 41S57 47 55 62Z", "var(--papel)").linha((31, 45), (35, 53), w=1.1).linha((39, 43), (42, 51), w=1.1).linha((46, 46), (48, 53), w=1.1)
    t.caminho("M62 32H82C82 44 78 49 72 49S62 44 62 32Z", "var(--papel)").linha((72, 49), (72, 58)).caminho("M64 62C65 57 79 57 80 62Z", "var(--papel)")
    t.linha((63, 37), (81, 37), w=1).hachura(74, 38, 80, 46, 4, -2)


def _porta_cidade(t):                             # Atanásio: o rei que entra numa das casas da cidade, e a cidade inteira é honrada
    t.torre(12, 80, 18, 44).torre(70, 80, 18, 44).forma((30, 44), (70, 44), (70, 80), (30, 80))
    for x in (32, 41, 50, 59):
        t.forma((x, 44), (x + 6, 44), (x + 6, 39), (x, 39))
    t.arco(39, 80, 22, 28, "var(--papel)").raios(50, 72, 5, 14, 13, 180, 360).caminho("M30 95C40 88 44 84 44 80", None, 1.2).caminho("M70 95C60 88 56 84 56 80", None, 1.2)
    t.linha((50, 39), (50, 12)).caminho("M50 13C60 9 64 18 74 13V25C64 30 60 21 50 25Z", "var(--papel)").chao(81, 4, 38).linha((62, 81), (96, 81))
    t.hachura(72, 48, 86, 74, 6, -3)


def _lampada(t):                                  # Basílio: a luz que nos faz ver a luz
    t.raios(74, 30, 9, 22, 18).caminho("M74 18C80 26 79 33 74 35C69 33 68 27 74 18Z", "var(--papel)")
    t.caminho("M14 48C20 42 30 40 44 40C58 40 64 40 72 36L80 38C78 52 66 62 46 62C30 62 18 58 14 48Z", "var(--papel)")
    t.caminho("M16 46C4 42 4 58 20 56", None).bola(43, 43, 5).linha((36, 62), (34, 68)).linha((56, 61), (58, 68)).forma((28, 68), (64, 68), (68, 74), (24, 74))
    t.hachura(40, 50, 66, 59, 8, -4).linha((46, 74), (46, 84)).forma((30, 84), (62, 84), (66, 90), (26, 90))


def _belem(t):                                    # Gregório: a noite de Belém
    t.raios(66, 20, 3, 14, 16).linha((66, 34), (64, 52), w=.9)
    for x, y in ((14, 16), (32, 10), (44, 22), (88, 12), (24, 30), (90, 34)):
        t.raios(x, y, .6, 2.6, 5)
    t.torre(14, 74, 12, 16).torre(28, 74, 14, 24).torre(74, 74, 13, 18).torre(44, 74, 10, 13)
    t.forma((56, 74), (56, 60), (64, 53), (73, 60), (73, 74)).arco(61, 74, 8, 9).arco(33, 74, 5, 9).arco(78, 74, 5, 8)
    t.caminho("M2 78C24 68 70 72 98 77V94H2Z", "var(--papel)").caminho("M46 94C58 88 58 82 65 75", None, 1.2).capim(18, 88).capim(32, 86).capim(82, 88)


def _figueira(t):                                 # Confissões: a figueira do jardim de Milão, e o livro: "toma e lê"
    t.caminho("M44 78C47 66 45 58 40 48M54 78C52 66 55 58 62 47", None).caminho("M46 60C44 54 50 50 50 42", None, 1.2)
    t.caminho("M22 48C10 44 14 28 26 28C26 14 44 8 52 16C62 6 80 14 77 28C90 30 90 46 78 48C74 56 62 54 58 49C52 56 44 55 41 49C36 55 26 54 22 48Z", "var(--papel)")
    for x, y in ((26, 38), (36, 24), (48, 32), (60, 22), (70, 36), (40, 42), (60, 42)):
        t.caminho(f"M{x} {y + 5}C{x - 5} {y + 2} {x - 5} {y - 2} {x - 2} {y - 2}C{x - 2} {y - 6} {x + 2} {y - 6} {x + 2} {y - 2}C{x + 5} {y - 2} {x + 5} {y + 2} {x} {y + 5}Z", None, 1)
    for x, y in ((32, 46), (54, 45), (68, 27)):
        t.caminho(f"M{x} {y - 3}C{x + 4} {y + 1} {x + 3} {y + 5} {x} {y + 5}S{x - 4} {y + 1} {x} {y - 3}Z", "currentColor", 1)
    t.chao(80, 6, 94).caminho("M62 82C68 78 74 78 78 81C82 78 88 78 94 82V91C88 88 82 88 78 91C74 88 68 88 62 91Z", "var(--papel)").linha((78, 81), (78, 91))
    for y in (83, 86):
        t.linha((66, y), (74, y), w=.8).linha((82, y), (90, y), w=.8)


def _tabuas(t):                                   # O Espírito e a Letra: a lei em pedra, e a vida que brota
    t.caminho("M16 80V34C16 18 46 18 46 34V80Z", "var(--papel)").caminho("M46 80V34C46 18 76 18 76 34V80Z", "var(--papel)")
    for i in range(5):
        y = 38 + i * 7.4
        t.linha((23, y), (39 - i % 2 * 5, y), w=1.3).linha((53, y), (69 - (i + 1) % 2 * 5, y), w=1.3)
    t.chao(80, 6, 94)
    t.caminho("M82 80C82 66 78 60 84 46", None).caminho("M83 64C92 64 95 57 95 52C87 52 83 57 83 64Z", "var(--papel)").caminho("M81 72C72 72 70 65 70 61C78 61 81 66 81 72Z", "var(--papel)").caminho("M84 47C78 41 80 34 84 30C89 35 90 42 84 47Z", "var(--papel)")


def _tres_velas(t):                               # Enquirídio: a fé, a esperança e o amor
    for x, y in ((26, 40), (50, 30), (74, 40)):
        t.forma((x - 5, y), (x + 5, y), (x + 5, 70), (x - 5, 70)).linha((x, y), (x, y - 4), w=1.2).raios(x, y - 9, 7, 13, 11)
        t.caminho(f"M{x} {y - 17}C{x + 5} {y - 10} {x + 4} {y - 5} {x} {y - 4}C{x - 4} {y - 5} {x - 5} {y - 10} {x} {y - 17}Z", "var(--papel)")
        t.linha((x + 2, y + 5), (x + 2, 66), w=.8).caminho(f"M{x - 5} {y + 1}C{x - 6} {y + 6} {x - 2} {y + 7} {x - 2} {y + 1}", None, 1)
    t.forma((14, 70), (86, 70), (84, 76), (16, 76)).forma((20, 76), (80, 76), (80, 88), (20, 88)).caminho("M20 76C14 78 14 86 20 88", None)
    for y in (79, 82, 85):
        t.linha((23, y), (79, y), w=.7)


def _ilha(t):                                     # Vicente: o mosteiro na ilha de Lérins
    t.torre(40, 58, 12, 32).torre(52, 58, 22, 16).forma((50, 42), (63, 33), (76, 42)).arco(60, 58, 6, 9).arco(44, 44, 4, 7)
    t.caminho("M18 66C26 54 38 58 50 57S78 54 86 66Z", "var(--papel)").arvore(28, 60, 18, 7).arvore(82, 62, 15, 6)
    for y in (68, 75, 82, 89):
        d, x = f"M{4 + y % 3 * 3} {y}", 8
        while x < 84:
            d += "q5 -3 10 0t10 0"
            x += 20
        t.caminho(d, None, 1.1)
    t.nuvem(8, 24, 22).nuvem(68, 18, 22)


def _pena(t):                                     # Leão: a carta a Flaviano
    t.forma((10, 46), (66, 40), (74, 84), (18, 90))
    for i in range(6):
        t.linha((18 + i, 53 + i * 5.6), ((58 if i % 2 else 50) + i, 49 + i * 5.6), w=1.1)
    t.caminho("M52 72C58 48 68 24 90 8C92 28 82 48 60 62Z", "var(--papel)").caminho("M52 74C62 50 74 28 88 12", None, 1.1)
    for a, b, c, d in ((64, 49, 60, 38), (70, 39, 67, 28), (76, 30, 75, 20), (68, 43, 78, 44), (75, 33, 85, 32)):
        t.linha((a, b), (c, d), w=.9)
    t.forma((78, 70), (94, 70), (96, 86), (76, 86)).forma((81, 64), (91, 64), (91, 70), (81, 70)).hachura(86, 72, 94, 84, 5, -2)


def _casa(t):                                     # Catecismo Menor: a fé ensinada em casa, à noite
    t.forma((20, 84), (20, 46), (50, 20), (80, 46), (80, 84)).linha((14, 51), (50, 20), (86, 51), w=1.8).forma((64, 33), (64, 18), (72, 18), (72, 40))
    t.caminho("M68 14C63 9 74 7 68 2", None, 1)
    t.forma((28, 52), (50, 52), (50, 72), (28, 72)).linha((39, 52), (39, 72), w=1).linha((28, 62), (50, 62), w=1).raios(39, 62, 13, 18, 14)
    t.arco(58, 84, 14, 28).chao(84, 6, 94).capim(12, 84).capim(90, 84)


def _pulpito(t):                                  # Catecismo Maior: o púlpito e o livro aberto
    t.forma((26, 44), (74, 44), (68, 66), (32, 66)).forma((44, 66), (56, 66), (60, 88), (40, 88)).linha((42, 48), (44, 63), w=1).linha((58, 48), (56, 63), w=1).forma((22, 40), (78, 40), (76, 45), (24, 45))
    t.caminho("M28 38C36 28 44 29 50 34C56 29 64 28 72 38L72 40C64 33 56 34 50 39C44 34 36 33 28 40Z", "var(--papel)").linha((50, 34), (50, 39))
    t.caminho("M28 16L50 6L72 16L68 21H32Z", "var(--papel)").linha((50, 6), (50, 2)).linha((31, 21), (31, 38), w=1).linha((69, 21), (69, 38), w=1).chao(89, 16, 84)


def _coroa(t):                                    # Augsburgo: a confissão lida diante do imperador
    t.caminho("M26 40L20 16L36 28L50 10L64 28L80 16L74 40Z", "var(--papel)").forma((26, 40), (74, 40), (74, 47), (26, 47))
    for x, y in ((20, 15), (50, 9), (80, 15)):
        t.bola(x, y, 2.4)
    for x in (34, 50, 66):
        t.bola(x, 43.5, 1.5, "currentColor")
    t.forma((22, 56), (76, 54), (79, 90), (24, 92))
    for i in range(5):
        t.linha((31 + i * .4, 63 + i * 5.6), ((70 if i % 2 == 0 else 60) + i * .4, 62 + i * 5.6), w=1.1)


def _corrente(t):                                 # Gálatas: "para a liberdade Cristo nos libertou"
    def elo(x, y, a):
        t.partes.append(f'<g transform="rotate({a} {x} {y})"><rect x="{x - 11}" y="{y - 6.5}" width="22" height="13" rx="6.5" fill="var(--papel)"/><rect x="{x - 7}" y="{y - 2.8}" width="14" height="5.6" rx="2.8" fill="var(--papel)" stroke-width="1"/></g>')
    elo(13, 58, 24), elo(28, 63, 6), elo(87, 58, -24), elo(72, 63, -6)
    t.caminho("M37 58C43 52 48 54 49 58M38 69C44 72 47 70 49 67", None, 1.8).caminho("M63 58C57 52 52 54 52 57M62 69C56 72 53 70 52 68", None, 1.8)
    t.raios(50, 48, 5, 18, 11, 190, 350).chao(82, 10, 90)
    for x, y in ((46, 76), (55, 78), (51, 72)):
        t.forma((x, y), (x + 3, y - 1), (x + 2, y + 2), w=1)


def _ovelha(t, x, y, e=1):
    t.caminho(f"M{x - 9} {y - 6}c-4 -1 -3 -7 1 -7c0 -5 7 -5 8 -2c3 -3 8 -1 8 3c4 1 3 7 -1 7c-3 3 -13 3 -16 -1Z", "var(--papel)")
    t.linha((x - 5, y - 4), (x - 5, y)).linha((x + 4, y - 4), (x + 4, y)).caminho(f"M{x + 8 * e} {y - 13}q{6 * e} 0 {6 * e} 5q{-3 * e} 2 {-6 * e} 0Z", "currentColor", 1)


def _pastores(t):                                 # Calvino no Natal: os pastores no campo, de noite
    t.raios(72, 18, 3, 13, 16)
    for x, y in ((14, 14), (34, 8), (50, 20), (90, 36), (24, 30)):
        t.raios(x, y, .6, 2.6, 5)
    t.caminho("M2 68C22 54 46 66 62 60S88 54 98 60V94H2Z", "var(--papel)")
    _viajante(t, 30, 82, 34)
    t.caminho("M39.4 57C39 50 46 50 45 56", None, 1.2)
    _ovelha(t, 58, 80), _ovelha(t, 80, 74, -1), _ovelha(t, 74, 90)
    t.capim(12, 80).capim(46, 90).capim(92, 86)


def _quatro_livros(t):                            # Institutas: os quatro livros
    for i, (x, l) in enumerate(((16, 66), (20, 62), (14, 64), (22, 56))):
        y = 88 - i * 14
        t.forma((x, y - 13), (x + l, y - 13), (x + l, y), (x, y)).caminho(f"M{x} {y - 13}C{x - 5} {y - 10} {x - 5} {y - 3} {x} {y}", None)
        t.linha((x + 9, y - 13), (x + 9, y), w=1).linha((x + 14, y - 13), (x + 14, y), w=1)
        for k in (3.5, 6.5, 9.5):
            t.linha((x + l - 16, y - k), (x + l - 2, y - k), w=.7)
    t.forma((44, 33), (56, 33), (55, 31), (45, 31)).forma((47, 31), (53, 31), (53, 18), (47, 18)).caminho("M50 3C54 9 53 14 50 15C47 14 46 9 50 3Z", "var(--papel)").raios(50, 10, 9, 15, 12).chao(89, 6, 94)


def _ampulheta(t):                                # Watson: a ampulheta do púlpito puritano, e o livro
    t.forma((14, 14), (46, 14), (46, 19), (14, 19)).forma((14, 72), (46, 72), (46, 77), (14, 77)).linha((17, 19), (17, 72)).linha((43, 19), (43, 72))
    t.caminho("M21 19C21 36 28 40 29 45.5C28 51 21 56 21 72H39C39 56 32 51 31 45.5C32 40 39 36 39 19Z", "var(--papel)").caminho("M24 31C29 33 33 29 37 31C35 38 31 40 30 45C29 40 25 38 24 31Z", "currentColor", 1)
    t.linha((30, 46), (30, 64), w=.9).caminho("M22.5 72C24 65 28 63 30 62C32 63 36 65 37.5 72Z", "currentColor", 1)
    t.caminho("M50 72C58 64 66 65 72 70C78 65 86 64 94 72V80C86 73 78 74 72 79C66 74 58 73 50 80Z", "var(--papel)").linha((72, 70), (72, 79))
    for k in (0, 3):
        t.linha((56, 69 + k), (66, 69 + k), w=.7).linha((78, 69 + k), (88, 69 + k), w=.7)
    t.forma((8, 80), (96, 80), (92, 86), (12, 86)).caminho("M72 62V44M72 54C64 54 62 48 62 44C69 44 72 48 72 54ZM72 50C80 50 82 44 82 40C75 40 72 44 72 50Z", "var(--papel)")


def _aranha(t):                                   # Edwards: a aranha suspensa sobre o fogo por um fio
    t.linha((50, 2), (50, 34), w=1).bola(50, 43, 6, "currentColor").bola(50, 35.5, 3.4, "currentColor")
    for lado in (-1, 1):
        for a, b, c, d in ((6, 28, 11, 34), (9, 34, 15, 41), (9, 45, 15, 53), (6, 52, 9, 60)):
            t.linha((50 + lado * 3, 38 + (b - 28) * .2), (50 + lado * a * 1.35, b), (50 + lado * c * 1.35, d), w=1.1)
    for x, h, l in ((20, 20, 9), (35, 15, 8), (50, 19, 9), (65, 14, 8), (80, 21, 9)):
        t.caminho(f"M{x} {88 - h}C{x + l * .7} {90 - h * .55} {x + l} {90 - h * .3} {x + l} {90}H{x - l}C{x - l} {90 - h * .3} {x - l * .2} {90 - h * .5} {x} {88 - h}Z", "var(--papel)")
        t.caminho(f"M{x} {90 - h * .45}C{x + l * .4} {90 - h * .2} {x + l * .4} 88 {x} 90C{x - l * .4} 88 {x - l * .3} {90 - h * .2} {x} {90 - h * .45}Z", None, 1)
    t.chao(91, 6, 94)


def _alvorada(t):                                 # Spurgeon em Miqueias 5:2: Belém, e o sol que nasce desde os dias antigos
    t.raios(50, 50, 21, 42, 25, 180, 360).caminho("M31 52A19 19 0 0 1 69 52", "var(--papel)")
    t.caminho("M2 60C24 46 40 52 52 51S82 48 98 58V92H2Z", "var(--papel)")
    t.torre(36, 62, 9, 12).torre(47, 62, 8, 17).forma((57, 62), (57, 53), (63, 48), (69, 53), (69, 62)).arco(61, 62, 4, 6).arco(49, 62, 4, 7)
    t.caminho("M4 74C28 62 60 70 96 66", None).caminho("M34 92C44 82 60 80 63 64", None, 1.2).caminho("M50 92C58 84 70 80 67 64", None, 1.2)
    _ovelha(t, 22, 84), _ovelha(t, 82, 82, -1)
    t.capim(10, 90).capim(92, 90)


def _duas_linhas(t):                              # Spurgeon: "duas linhas" que se encontram na eternidade
    t.raios(50, 40, 7, 20, 13, 180, 360).caminho("M43 41A7 7 0 0 1 57 41", "var(--papel)").linha((4, 41), (96, 41))
    t.linha((18, 94), (48.6, 42), w=2.2).linha((82, 94), (51.4, 42), w=2.2)
    y, passo = 91, 9.5
    while y > 46:
        m = (y - 42) / 52 * 32
        t.linha((50 - m - m * .22, y), (50 + m + m * .22, y), w=round(.8 + m / 26, 1))
        y -= passo
        passo *= .84
    t.arvore(12, 58, 15, 6).arvore(88, 60, 16, 6).arvore(27, 50, 9, 4).nuvem(8, 20, 20).nuvem(72, 16, 20).capim(8, 80).capim(92, 82)


DESENHOS = {"clemente-corintios": _carta, "didaque": _dois_caminhos, "inacio-cartas": _trigo, "policarpo": _fogueira, "diogneto": _forasteiros,
            "justino-apologia": _mesa, "atanasio-encarnacao": _porta_cidade, "basilio-espirito-santo": _lampada,
            "gregorio-nazianzeno-natal": _belem, "agostinho-confissoes": _figueira, "agostinho-espirito-letra": _tabuas,
            "agostinho-enquiridio": _tres_velas, "vicente-commonitorio": _ilha, "leao-tomo": _pena,
            "lutero-catecismo-menor": _casa, "lutero-catecismo-maior": _pulpito, "confissao-de-augsburgo": _coroa, "lutero-galatas": _corrente,
            "calvino-natal": _pastores, "calvino-institutas": _quatro_livros, "watson-corpo-de-divindade": _ampulheta,
            "edwards-pecadores": _aranha, "spurgeon-encarnacao": _alvorada, "spurgeon-graca-soberana": _duas_linhas}


def desenho_pais(obra):
    t = Traco(obra)
    DESENHOS[obra](t)
    return t.svg()
