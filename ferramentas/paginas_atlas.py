"""Páginas estáticas do Atlas: uma por lugar bíblico (/atlas/belem/, /atlas/jerusalem/) e o índice /atlas/.

Cada página tem o mapa da região desenhado em SVG (a base do Natural Earth de data/mapa/base.json, recortada em volta do
lugar, com o relevo sombreado de mapa/relevo/ por baixo: nada de mapa de terceiros), os lugares próximos com a distância
e a direção, o verbete do Dicionário de Easton quando existe, quantas vezes e em que livros o lugar aparece e todos os
versículos (data/atlas/versiculos.json, do ferramentas/atlas_versiculos.py), os primeiros com o texto da Bíblia Livre.
O visual e o topo são os de /confissoes/. Chamado pelo gerar_paginas.py.

Endereço: o nome em português sem o número ("Belém 1" -> /atlas/belem/); quando há vários lugares com o mesmo nome,
o mais citado fica com o endereço simples e os outros levam o número (/atlas/belem-2/)."""
import hashlib, json, math, re, shutil
from html import escape as e

from contexto import caixa
from paginas_acervo import slug_url, titulo_de, linkar
from paginas_confissoes import TOPO_NEUTRO
from paginas_pais import ESTILO_PAIS
from paginas_versiculos import pagina_versiculo
from traducao import TEXTO_PT

TIPOS = {"cidade": "Cidade", "regiao": "Região", "agua": "Rio, mar ou fonte", "monte": "Monte", "outro": "Lugar"}
DIRECOES = ["norte", "nordeste", "leste", "sudeste", "sul", "sudoeste", "oeste", "noroeste"]
COM_TEXTO = 30           # versículos mostrados com o texto da Bíblia Livre; os outros, só a referência
ESTILO_ATLAS = ESTILO_PAIS + """<style>
.at-mapa{margin:1.2rem 0 .4rem;border:1px solid var(--borda);border-radius:.7rem;overflow:hidden;background:var(--at-mar)}
.at-mapa svg{display:block;width:100%;height:auto}
.at-mapa .terra{fill:var(--at-terra)}.at-mapa .lago{fill:var(--at-mar);stroke:var(--at-costa);stroke-width:.35}
.at-mapa .costa{fill:none;stroke:var(--at-costa);stroke-width:.45}.at-mapa .rio{fill:none;stroke:var(--at-rio);stroke-width:.7;stroke-linecap:round}
.at-mapa .rel{opacity:var(--at-relevo)}
.at-mapa .viz circle{fill:var(--tinta);opacity:.7}.at-mapa .viz text{font:600 6.4px var(--ui);fill:var(--tinta);paint-order:stroke;stroke:var(--at-terra);stroke-width:1.8px;stroke-linejoin:round}
.at-mapa .eu circle.a{fill:var(--rubrica);stroke:#fff;stroke-width:1.4}.at-mapa .eu circle.b{fill:none;stroke:var(--rubrica);stroke-width:.8;opacity:.45}
.at-mapa .eu text{font:700 10px var(--titulo);fill:var(--rubrica);paint-order:stroke;stroke:var(--at-terra);stroke-width:2.6px;stroke-linejoin:round}
.at-mapa .esc text{font:600 5.5px var(--ui);fill:var(--suave)}.at-mapa .esc path{stroke:var(--suave);stroke-width:.8;fill:none}
.at-legenda{font:400 .78rem/1.4 var(--ui);color:var(--suave);margin:0 0 1.2rem}
.at-dados{display:flex;flex-wrap:wrap;gap:.5rem;margin:.9rem 0 .2rem}
.at-dados span{display:inline-flex;gap:.35rem;align-items:baseline;padding:.4rem .75rem;border-radius:999px;background:var(--hover);font:500 .86rem/1.2 var(--ui)}
.at-dados b{font-weight:700;color:var(--rubrica)}
.at-abrir{display:inline-flex;align-items:center;gap:.4rem;margin:.9rem 0 0;padding:.6rem 1.1rem;border-radius:999px;background:var(--rubrica);
  color:#FAF7F0;font:700 .92rem/1 var(--ui);text-decoration:none}
.at-aviso{margin:1rem 0;padding:.75rem 1rem;border:1px dashed var(--borda);border-radius:.5rem;color:var(--suave);font:400 .92rem/1.5 var(--ui)}
.at-sec{margin:2rem 0 .7rem;font:600 .78rem/1.2 var(--ui);letter-spacing:.16em;text-transform:uppercase;color:var(--rubrica)}
.at-perto{display:grid;grid-template-columns:repeat(auto-fill,minmax(10.5rem,1fr));gap:.5rem;padding:0;margin:0;list-style:none}
.at-perto a{display:flex;flex-wrap:wrap;justify-content:space-between;gap:.1rem .6rem;padding:.6rem .8rem;border:1px solid var(--borda);border-radius:.5rem;
  text-decoration:none;color:var(--tinta);font:600 1.02rem/1.25 var(--titulo)}
.at-perto a small{font:500 .78rem/1.4 var(--ui);color:var(--suave);white-space:nowrap}
.at-perto a:hover{border-color:var(--rubrica)}
.at-letras{display:flex;flex-wrap:wrap;gap:.3rem;margin:1.6rem 0 0}
.at-letras a{display:grid;place-items:center;min-width:2rem;height:2rem;border-radius:.4rem;background:var(--hover);color:var(--tinta);
  font:600 .9rem var(--ui);text-decoration:none}
.at-livros{display:grid;grid-template-columns:auto 1fr auto;gap:.35rem .7rem;align-items:center;margin:.4rem 0 1rem;font:500 .88rem/1.2 var(--ui)}
.at-livros i{display:block;height:.55rem;border-radius:99px;background:linear-gradient(90deg,var(--rubrica),var(--ouro))}
.at-livros b{font-weight:700;color:var(--suave);text-align:right}
.at-vv{margin:0;padding:0;list-style:none}
.at-vv li{padding:.65rem 0;border-bottom:1px solid var(--borda);font:400 1.04rem/1.6 var(--escritura)}
.at-vv li a{font:600 .82rem/1.3 var(--ui);color:var(--rubrica);text-decoration:none;margin-right:.45rem;white-space:nowrap}
.at-vv mark{background:linear-gradient(transparent 58%,rgba(201,168,106,.45) 58%);color:inherit}
.at-refs{font:500 .9rem/1.9 var(--ui)}.at-refs a{color:var(--rubrica);text-decoration:none;white-space:nowrap}
.at-dic p{font:400 1.02rem/1.65 var(--escritura);margin:0 0 .8rem}
.at-dic p a{color:var(--rubrica)}
.at-mesmo{font:400 .95rem/1.5 var(--ui);margin:.6rem 0 0}
:root{--at-mar:#C9D8DC;--at-terra:#F3EEE3;--at-costa:#8FA6AD;--at-rio:#7FA3B3;--at-relevo:.55}
[data-tema="escuro"]{--at-mar:#1E2A30;--at-terra:#2A2621;--at-costa:#4B5E66;--at-rio:#4F7383;--at-relevo:.75}
</style>"""


def mil(n):
    return f"{n:,}".replace(",", ".")


def sem_num(nome):
    """ "Belém 1" -> "Belém" """
    return re.sub(r" \d+$", "", nome)


def mercator(lon, lat, z):
    n = 256 * 2 ** z
    y = math.log(math.tan(math.pi / 4 + math.radians(max(-85, min(85, lat))) / 2))
    return (lon + 180) / 360 * n, (1 - y / math.pi) / 2 * n


def km(a, b):
    la1, lo1, la2, lo2 = map(math.radians, (a["la"], a["lo"], b["la"], b["lo"]))
    h = math.sin((la2 - la1) / 2) ** 2 + math.cos(la1) * math.cos(la2) * math.sin((lo2 - lo1) / 2) ** 2
    return 6371 * 2 * math.asin(math.sqrt(h))


def direcao(a, b):
    ang = math.degrees(math.atan2(b["lo"] - a["lo"], b["la"] - a["la"])) % 360       # 0 = norte, sentido horário
    return DIRECOES[int((ang + 22.5) // 45) % 8]


def recortar(pontos, x0, y0, x1, y1):
    """Sutherland–Hodgman: o polígono recortado pelo retângulo"""
    def corta(pts, dentro, cruza):
        saida = []
        for i, p in enumerate(pts):
            q = pts[i - 1]
            if dentro(p):
                if not dentro(q):
                    saida.append(cruza(q, p))
                saida.append(p)
            elif dentro(q):
                saida.append(cruza(q, p))
        return saida
    def em_x(xc):
        return lambda q, p: (xc, q[1] + (p[1] - q[1]) * (xc - q[0]) / ((p[0] - q[0]) or 1e-9))
    def em_y(yc):
        return lambda q, p: (q[0] + (p[0] - q[0]) * (yc - q[1]) / ((p[1] - q[1]) or 1e-9), yc)
    for dentro, cruza in ((lambda p: p[0] >= x0, em_x(x0)), (lambda p: p[0] <= x1, em_x(x1)),
                          (lambda p: p[1] >= y0, em_y(y0)), (lambda p: p[1] <= y1, em_y(y1))):
        pontos = corta(pontos, dentro, cruza)
        if not pontos:
            break
    return pontos


def caminho(pts, fechar):
    if len(pts) < 2:
        return ""
    s = "M" + " ".join(f"{x:.1f} {y:.1f}" for x, y in pts)
    return s + ("Z" if fechar else "")


_CAIXAS = {}


def caixas(base, nome):
    """os anéis e linhas do nível, cada um com a sua caixa [lon0, lat0, lon1, lat1] (feito uma vez só)"""
    if nome not in _CAIXAS:
        nivel, saida = base["niveis"][nome], {}
        def cx(flat):
            xs, ys = flat[0::2], flat[1::2]
            return [min(xs), min(ys), max(xs), max(ys)]
        for k in ("terra", "lagos"):
            saida[k] = [(anel, cx(anel)) for poli in nivel.get(k, []) for anel in (poli if isinstance(poli[0], list) else [poli])]
        for k in ("costa", "rios"):
            saida[k] = [(linha, cx(linha)) for linha in nivel.get(k, [])]
        _CAIXAS[nome] = saida
    return _CAIXAS[nome]


def mapa_svg(lugar, todos, base, relevo):
    """O mapa da região em volta do lugar: 300×225 px no zoom mais próximo que o relevo tem (8 na Terra Santa)."""
    W, H = 300, 225
    # região (Egito, Galileia, Assíria): o quadro mais aberto; cidade, monte e água: o mais perto que o relevo tem
    for z in ((6, 5, 4) if lugar["t"] == "regiao" else (8, 7, 6, 5, 4)):
        cx, cy = mercator(lugar["lo"], lugar["la"], z)
        x0, y0 = cx - W / 2, cy - H / 2
        tx = range(int(x0 // 256), int((x0 + W) // 256) + 1)
        ty = range(int(y0 // 256), int((y0 + H) // 256) + 1)
        caixa = relevo.get(str(z))
        if caixa and all(caixa[0] <= x <= caixa[2] for x in tx) and all(caixa[1] <= y <= caixa[3] for y in ty):
            break
    else:
        z, caixa = 6, None
        cx, cy = mercator(lugar["lo"], lugar["la"], z)
        x0, y0 = cx - W / 2, cy - H / 2
    nivel = caixas(base, "detalhe" if z >= 6 else "geral")
    m = 6
    # a caixa do quadro em graus, para pular os polígonos que nem passam perto
    def graus(x, y):
        n = 256 * 2 ** z
        return x / n * 360 - 180, math.degrees(math.atan(math.sinh(math.pi * (1 - 2 * y / n))))
    g0, g1 = graus(x0 - 20, y0 + H + 20), graus(x0 + W + 20, y0 - 20)
    perto = lambda c: not (c[2] < g0[0] or c[0] > g1[0] or c[3] < g0[1] or c[1] > g1[1])
    def pt(lon, lat):
        x, y = mercator(lon, lat, z)
        return x - x0, y - y0
    def pares(flat):
        return [pt(flat[i], flat[i + 1]) for i in range(0, len(flat) - 1, 2)]
    partes = []
    for nome, cls in (("terra", "terra"), ("lagos", "lago")):
        for anel, c in nivel[nome]:
            if not perto(c):
                continue
            if True:
                p = recortar(pares(anel), -m, -m, W + m, H + m)
                if len(p) > 2:
                    partes.append(f'<path class="{cls}" d="{caminho(p, True)}"/>')
    for nome, cls in (("costa", "costa"), ("rios", "rio")):
        for linha, c in nivel[nome]:
            if not perto(c):
                continue
            p = pares(linha)
            trechos, atual = [], []
            for q in p:
                if -m <= q[0] <= W + m and -m <= q[1] <= H + m:
                    atual.append(q)
                elif atual:
                    trechos.append(atual); atual = []
            if atual:
                trechos.append(atual)
            partes += [f'<path class="{cls}" d="{caminho(t, False)}"/>' for t in trechos if len(t) > 1]
    rel = ""
    if caixa:
        rel = "".join(f'<image class="rel" href="/mapa/relevo/{z}/{x}/{y}.png" x="{x * 256 - x0:.1f}" y="{y * 256 - y0:.1f}" width="256" height="256"/>'
                      for x in tx for y in ty)
    # vizinhos no quadro: os mais citados primeiro, sem encostar os rótulos
    viz, ocupados = [], [(W / 2 - 40, H / 2 - 22, W / 2 + 40, H / 2 + 10)]
    for o in sorted(todos, key=lambda o: -o["tot"]):
        if o is lugar or o["t"] == "outro" or o["c"] < 300:
            continue
        x, y = pt(o["lo"], o["la"])
        if not (8 < x < W - 8 and 10 < y < H - 6):
            continue
        nome = sem_num(o["p"])
        larg = len(nome) * 3.4 + 6
        caixa_r = (x - larg / 2, y - 11, x + larg / 2, y + 3)
        if any(not (caixa_r[2] < a[0] or caixa_r[0] > a[2] or caixa_r[3] < a[1] or caixa_r[1] > a[3]) for a in ocupados):
            continue
        ocupados.append(caixa_r)
        viz.append(f'<g class="viz"><circle cx="{x:.1f}" cy="{y:.1f}" r="1.7"/><text x="{x:.1f}" y="{y - 4:.1f}" text-anchor="middle">{e(nome)}</text></g>')
        if len(viz) >= 9:
            break
    # escala: quantos km cabem em 50 px nessa latitude
    km_px = 40075 * math.cos(math.radians(lugar["la"])) / (256 * 2 ** z)
    passo = next(s for s in (1, 2, 5, 10, 20, 50, 100, 200, 500, 1000) if s / km_px >= 30)
    lx = passo / km_px
    escala = (f'<g class="esc"><path d="M10 {H - 10} v-3 h{lx:.1f} v3"/><text x="{10 + lx / 2:.1f}" y="{H - 15}" text-anchor="middle">{passo} km</text></g>')
    nome = sem_num(lugar["p"])
    eu = (f'<g class="eu"><circle class="b" cx="{W / 2}" cy="{H / 2}" r="7"/><circle class="a" cx="{W / 2}" cy="{H / 2}" r="3.6"/>'
          f'<text x="{W / 2}" y="{H / 2 - 10}" text-anchor="middle">{e(nome)}</text></g>')
    return (f'<svg viewBox="0 0 {W} {H}" role="img" aria-label="Mapa da região de {e(nome)}">'
            f'{"".join(partes)}{rel}{"".join(viz)}{eu}{escala}</svg>')


def gerar(raiz, site, livros, slug_livro, cortar, cabeca_seo, css, so=None):
    """Grava /atlas/ e devolve os endereços para o sitemap. so: só o lugar com esse nome (para prévias)."""
    lugares = json.loads((raiz / "data" / "places.json").read_text(encoding="utf-8"))
    versos = json.loads((raiz / "data" / "atlas" / "versiculos.json").read_text(encoding="utf-8"))
    base = json.loads((raiz / "data" / "mapa" / "base.json").read_text(encoding="utf-8"))
    relevo = json.loads((raiz / "data" / "mapa" / "relevo.json").read_text(encoding="utf-8"))
    info = {b["id"]: b for b in livros}
    ordem = {b["id"]: i for i, b in enumerate(livros)}
    bl = {}

    def texto(l, c, v):
        if l not in bl:
            bl[l] = json.loads((TEXTO_PT / f"{l}.json").read_text(encoding="utf-8"))
        cap = bl[l][c - 1] if c <= len(bl[l]) else []
        return cap[v - 1] if v <= len(cap) else ""

    def url_verso(l, c, v):
        return f"/biblia/{slug_livro(info[l]['pt'])}/{c}/" + (f"{v}/" if texto(l, c, v) else "")

    # endereços: o mais citado de cada nome fica com o simples
    grupos = {}
    for l in lugares:
        grupos.setdefault(slug_url(sem_num(l["p"])) or slug_url(l["n"]), []).append(l)
    enderecos = {}
    for s, ls in grupos.items():
        ls.sort(key=lambda l: (-l["tot"], l["n"]))
        usados = {s}
        for i, l in enumerate(ls):
            if i == 0:
                enderecos[l["n"]] = s
                continue
            num = re.search(r" (\d+)$", l["p"])                       # "Belém 2" -> belem-2, como no Atlas
            k = int(num.group(1)) if num else i + 1
            while f"{s}-{k}" in usados:
                k += 1
            enderecos[l["n"]] = f"{s}-{k}"; usados.add(f"{s}-{k}")
    # Easton: o verbete do nome em inglês, e a parte "(2.)" quando o lugar é o segundo do mesmo nome
    dic_pt, dic_tit = {}, json.loads((raiz / "data" / "dictionary" / "titulos_pt.json").read_text(encoding="utf-8"))
    for arq in sorted((raiz / "data" / "dictionary" / "pt").glob("[A-Z].json")):
        dic_pt.update({k: v for k, v in json.loads(arq.read_text(encoding="utf-8")).items() if k != "__pt"})
    dic_exc = json.loads((raiz / "data" / "dictionary" / "enderecos.json").read_text(encoding="utf-8"))

    destino = raiz / "atlas"
    if so is None and destino.is_dir():
        shutil.rmtree(destino)
    # o estilo num arquivo só (/atlas/estilo.css, com a versão no endereço): dentro de cada página seriam 16 KB × 1.336
    estilo = re.sub(r"</?style>", "", ESTILO_ATLAS)
    destino.mkdir(exist_ok=True)
    (destino / "estilo.css").write_text(estilo, encoding="utf-8")
    cabeca = f'<link rel="stylesheet" href="/atlas/estilo.css?v={hashlib.sha1(estilo.encode()).hexdigest()[:10]}">'
    urls = []
    fonte = ('<p class="fonte">Lugares, coordenadas e versículos: Bible Geocoding Data do openbible.info (CC BY). Mapa: Natural '
             'Earth (domínio público) e relevo do Terrain Tiles (AWS Open Data). Verbete: Dicionário Bíblico de Easton (1897), '
             'domínio público, em tradução do Sola. Texto bíblico: Bíblia Livre.</p>')
    for l in lugares:
        if so and l["n"] != so:
            continue
        nome = sem_num(l["p"])
        cam = f"/atlas/{enderecos[l['n']]}/"
        vv = sorted(versos.get(l["n"], []), key=lambda r: (ordem.get(r[0], 99), r[1], r[2]))
        vv = [r for r in vv if r[0] in info]
        tipo = TIPOS.get(l["t"], "Lugar")
        incerto = l["c"] < 300 or l["t"] == "outro"
        # no mesmo ponto (a menos de 1,5 km: outros nomes do lugar ou lugares junto dele) e próximos (até 8, a menos de 60 km)
        juntos, vistos = [], {sem_num(l["p"])}
        for o in sorted((o for o in lugares if o is not l and km(l, o) < 1.5), key=lambda o: -o["tot"]):
            if sem_num(o["p"]) not in vistos:
                vistos.add(sem_num(o["p"])); juntos.append(o)
        perto = sorted((o for o in lugares if o is not l and o["t"] != "outro" and o["c"] >= 300 and km(l, o) >= 1.5),
                       key=lambda o: km(l, o))
        perto = [o for o in perto[:8] if km(l, o) < 60]
        # mesmo nome
        mesmos = [o for o in grupos[slug_url(nome) or slug_url(l["n"])] if o is not l]
        # Easton
        chave_en = sem_num(l["n"])
        dic = ""
        if chave_en in dic_pt:
            linhas = [x for x in dic_pt[chave_en] if x.strip()]
            # verbete com vários sentidos ("(1.) Cidade de Judá… (2.) Cidade de Zebulom"): fica a parte que cita os
            # capítulos em que o lugar aparece (o número do Easton nem sempre é o do openbible)
            pedacos = re.split(r"\((\d+)\.\)\s*", "\n".join(linhas))
            if len(pedacos) > 3:
                caps = {f"{r[0]} {r[1]}:" for r in versos.get(l["n"], [])}
                partes = [pedacos[i + 1] for i in range(1, len(pedacos) - 1, 2)]
                notas = [sum(1 for c in caps if c in pt) + sum(1 for c in caps if re.search(re.escape(c.split()[0]) + r" " + c.split()[1].rstrip(":") + r"\b", pt))
                         for pt in partes]
                if max(notas) > 0:
                    melhor = partes[notas.index(max(notas))]
                    linhas = [x for x in (pedacos[0].strip() + " " + melhor.strip()).split("\n") if x.strip()]
            end_dic = dic_exc.get(chave_en) or slug_url(titulo_de(chave_en, dic_tit))
            dic = ('<h2 class="at-sec">No Dicionário Bíblico</h2><div class="at-dic">' +
                   "".join(f"<p>{linkar(x, info, slug_livro)}</p>" for x in linhas[:4]) +
                   f'<p class="at-mesmo"><a href="/dicionario/{end_dic}/">Abrir o verbete “{e(titulo_de(chave_en, dic_tit))}” no dicionário ›</a></p></div>')
        # por livro
        por_livro = {}
        for r in vv:
            por_livro[r[0]] = por_livro.get(r[0], 0) + 1
        maior = max(por_livro.values() or [1])
        barras = "".join(f'<span>{e(info[k]["pt"])}</span><i style="width:{max(4, 100 * n / maior):.0f}%"></i><b>{n}</b>'
                         for k, n in sorted(por_livro.items(), key=lambda x: ordem[x[0]]))
        # versículos
        rot = lambda r: f"{info[r[0]]['pt']} {r[1]}:{r[2]}"
        alvo = re.compile(r"\b(" + re.escape(nome) + r")\b", re.I)
        marcar = lambda txt: alvo.sub(lambda mm: f"<mark>{mm.group(1)}</mark>", e(txt))
        lista = "".join(f'<li><a href="{url_verso(*r)}">{e(rot(r))}</a>{marcar(texto(*r))}</li>'
                        for r in vv[:COM_TEXTO] if texto(*r))
        resto = vv[COM_TEXTO:] + [r for r in vv[:COM_TEXTO] if not texto(*r)]
        refs = (f'<p class="at-refs">E também: ' + " · ".join(f'<a href="{url_verso(*r)}">{e(rot(r))}</a>' for r in resto) + "</p>") if resto else ""
        primeiro, ultimo = (rot(vv[0]), rot(vv[-1])) if vv else ("", "")
        dados = (f'<div class="at-dados"><span><b>{len(vv)}</b> versículo{"s" if len(vv) != 1 else ""}</span>'
                 + (f'<span>de <b>{e(primeiro)}</b> a <b>{e(ultimo)}</b></span>' if len(vv) > 1 else "")
                 + f'<span>{l["la"]:.3f}° N, {l["lo"]:.3f}° L</span></div>')
        corpo = (f'<p class="lex-sobre"><a href="/atlas/">Atlas bíblico</a> · {e(tipo)}</p><h1>{e(nome)}</h1>'
                 f'<p class="lex-translit">{e(tipo)} · em inglês: {e(sem_num(l["n"]))}</p>' + dados +
                 (f'<p class="at-aviso">Localização incerta: o ponto no mapa é só uma estimativa dos estudiosos.</p>' if incerto else "") +
                 f'<figure class="at-mapa">{mapa_svg(l, lugares, base, relevo)}</figure>'
                 f'<p class="at-legenda">Mapa do Sola: litoral, rios e relevo de hoje; os nomes são os da Bíblia.</p>'
                 f'<a class="at-abrir" href="/?abrir=atlas&amp;lugar={e(l["n"])}">Ver no Atlas interativo ›</a>' +
                 (('<p class="at-mesmo">No mesmo lugar, ou junto dele: ' + ", ".join(
                     f'<a href="/atlas/{enderecos[o["n"]]}/">{e(sem_num(o["p"]))}</a>' for o in juntos) + "</p>") if juntos else "") +
                 (('<h2 class="at-sec">Lugares próximos</h2><ul class="at-perto">' + "".join(
                     f'<li><a href="/atlas/{enderecos[o["n"]]}/">{e(sem_num(o["p"]))}{" (outro lugar)" if sem_num(o["p"]) == nome else ""}<small>{km(l, o):.0f} km a {direcao(l, o)}</small></a></li>'
                     for o in perto) + "</ul>") if perto else "") +
                 dic +
                 (f'<h2 class="at-sec">Onde {e(nome)} aparece</h2><div class="at-livros">{barras}</div>' if vv else "") +
                 (f'<h2 class="at-sec">Os versículos</h2><ul class="at-vv">{lista}</ul>{refs}' if vv else "") +
                 (('<p class="at-mesmo">Outros lugares com este nome: ' + ", ".join(
                     f'<a href="/atlas/{enderecos[o["n"]]}/">{e(nome)} ({len(versos.get(o["n"], []))} versículo{"s" if len(versos.get(o["n"], [])) != 1 else ""})</a>'
                     for o in mesmos) + "</p>") if mesmos else "") + fonte)
        titulo = f"{nome} na Bíblia: onde fica, mapa e versículos | Sola"
        desc = cortar(f"{nome}, {tipo.lower()} da Bíblia" + (f", citada em {len(vv)} versículos, de {primeiro} a {ultimo}" if len(vv) > 1 else
                      (f", citada em {primeiro}" if vv else "")) + ". Mapa, lugares próximos" + (" e o verbete do Dicionário de Easton." if dic else "."), 158)
        lugar_ld = {"@context": "https://schema.org", "@type": "Place", "name": nome, "geo": {"@type": "GeoCoordinates",
                    "latitude": l["la"], "longitude": l["lo"]}, "url": site + cam}
        seo = (cabeca_seo(site + cam, titulo.split(" | ")[0], desc, "article", [("Sola", "/"), ("Atlas bíblico", "/atlas/"), (nome, cam)])
               .replace("/og.png", "/og-confissoes.png") +
               f'<script type="application/ld+json">{json.dumps(lugar_ld, ensure_ascii=False)}</script>')
        arq = raiz / cam.strip("/") / "index.html"
        arq.parent.mkdir(parents=True, exist_ok=True)
        arq.write_text(pagina_versiculo(titulo, desc, css, corpo, seo, cabeca, TOPO_NEUTRO, "cf-pag"), encoding="utf-8")
        urls.append(site + cam)
    if so is not None:
        return urls
    # endereços que o app não deduz do nome (os nomes repetidos): o link "Página do lugar" da ficha do Atlas
    exc = {l["n"]: enderecos[l["n"]] for l in lugares if enderecos[l["n"]] != slug_url(sem_num(l["p"]))}
    (raiz / "data" / "atlas" / "enderecos.json").write_text(json.dumps(exc, ensure_ascii=False, sort_keys=True, indent=0) + "\n",
                                                           encoding="utf-8")
    # índice: os mais citados e todos por letra
    mais = sorted(lugares, key=lambda l: -l["tot"])[:36]
    letras = {}
    for l in sorted(lugares, key=lambda l: (slug_url(sem_num(l["p"])), -l["tot"])):
        letras.setdefault((slug_url(sem_num(l["p"])) or "?")[0].upper(), []).append(l)
    item = lambda l: (f'<li><a href="/atlas/{enderecos[l["n"]]}/">{e(sem_num(l["p"]))}'
                      f'<small>{e(TIPOS.get(l["t"], "Lugar").lower())} · {l["tot"]}</small></a></li>')
    corpo = ('<p class="lex-sobre"><a href="/">Sola</a></p><h1>Atlas bíblico</h1>'
             f'<p class="lex-translit">{mil(len(lugares))} lugares da Bíblia: onde ficam, o mapa da região e todos os versículos</p>' +
             '<a class="at-abrir" href="/?abrir=atlas">Abrir o Atlas interativo ›</a>' + caixa("atlas") +
             '<h2 class="at-sec">Os mais citados</h2><ul class="at-perto">' + "".join(item(l) for l in mais) + "</ul>" +
             '<nav class="at-letras">' + "".join(f'<a href="#letra-{k}">{k}</a>' for k in letras) + "</nav>" +
             "".join(f'<h2 class="at-sec" id="letra-{k}">{k}</h2><ul class="at-perto">' + "".join(item(l) for l in ls) + "</ul>"
                     for k, ls in letras.items()) + fonte)
    titulo = "Atlas bíblico: os lugares da Bíblia no mapa | Sola"
    desc = (f"Os {mil(len(lugares))} lugares da Bíblia em português: onde ficam, o mapa da região, os lugares próximos e todos os "
            "versículos em que aparecem. Gratuito e sem anúncios.")
    seo = cabeca_seo(site + "/atlas/", titulo.split(" | ")[0], desc, "website", [("Sola", "/"), ("Atlas bíblico", "/atlas/")]).replace("/og.png", "/og-confissoes.png")
    (destino / "index.html").write_text(pagina_versiculo(titulo, desc, css, corpo, seo, cabeca, TOPO_NEUTRO, "cf-pag"), encoding="utf-8")
    return [site + "/atlas/"] + urls
