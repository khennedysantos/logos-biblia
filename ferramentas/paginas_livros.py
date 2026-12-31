"""A sala de leitura (/livros/): livros inteiros em português, para ler com conforto (dez/2026, pedido do mantenedor).

Cada livro é um data/livros/<id>.json (o formato está no importador dele: ferramentas/peregrino.py). Saem daqui /livros/ (a
estante), /livros/<id>/ (a capa, o mapa da jornada, que é o índice, e o “Para entender”) e /livros/<id>/<capítulo>/ (a leitura). O
estilo e o comportamento ficam em leitor/leitor.css e leitor/leitor.js: letra, tamanho e fundo ao gosto de quem lê, versículo
num toque, tempo que falta, e o lugar onde a pessoa parou (logos_livros; com conta, leitor/conta.js leva aos outros aparelhos). As gravuras antigas vêm do
ferramentas/gravuras_peregrino.py, e os desenhos do mapa, do ferramentas/desenhos_peregrino.py.

Os parágrafos usam as classes .cf-texto e .pa-hino, as mesmas das outras páginas de leitura, para o /ouvir.js e o sola-audio os
acharem. Capítulo sem tradução completa aparece no mapa como "em tradução", sem link.
Devolve os endereços e as citações da Bíblia, para as páginas de versículo. Chamado pelo gerar_paginas.py (não rode sozinho)."""
import hashlib, json, re, shutil, struct
from html import escape as e
from pathlib import Path

from contexto import CSS as CSS_CONTEXTO, caixa
from desenhos_pais import desenho_pais
from desenhos_peregrino import desenho
from gravuras_peregrino import GRAVURAS
from paginas_confissoes import ESTILO, OUVIR, TOPO_NEUTRO
from paginas_lexico import TEMA
from traducao import TEXTO_PT, credito_curto

RE_MARCA = re.compile(r"\[(\d+)\]")
LIVROS = {"o-peregrino": {
    "sobre": "Um homem com um fardo nas costas deixa a Cidade da Destruição e caminha até a Cidade Celestial. No caminho há um "
             "pântano, uma cruz, um castelo de gigante e uma feira onde tudo está à venda. É a vida cristã contada como viagem.",
    "capa": "a-cruz", "gravuras": GRAVURAS,
    "creditos": "Gravuras inglesas do século XIX, de Frederick Barnard, Paolo Priolo e outros, em domínio público (Projeto Gutenberg "
                "nº 39452 e 43886). O mapa da jornada foi desenhado pelo Sola."}}
# as seções da estante com as leituras clássicas (data/leituras/): título, nota e ids
SECOES = [("A Reforma e os puritanos", "Lutero, Augsburgo, Calvino e Watson, em ordem de data.",
           ["lutero-catecismo-menor", "lutero-catecismo-maior", "confissao-de-augsburgo", "lutero-galatas", "calvino-institutas", "watson-corpo-de-divindade"]),
          ("Sermões", "Para ler de uma vez.", ["calvino-natal", "edwards-pecadores", "spurgeon-encarnacao", "spurgeon-graca-soberana"])]
PPM = 200                                                            # palavras por minuto
SETA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5.5 8 12l6.5 6.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'


def medidas(arq):
    """largura e altura de um .webp (VP8 com perdas), para a página não pular quando a gravura chega"""
    b = arq.read_bytes()[:30]
    return tuple(v & 0x3FFF for v in struct.unpack("<HH", b[26:30]))


def versao(arq):
    return hashlib.sha1(arq.read_bytes()).hexdigest()[:8]


def minutos(n):
    return max(1, round(n / PPM))


def tempo(n):
    m = minutos(n)
    return f"{m} min" if m < 60 else f"{m // 60} h" + (f" {m % 60} min" if m % 60 and m < 180 else "")


def limpo(t):
    """o português sem as marcas de fala, de verso e de narração"""
    return re.sub(r"^(?:@[^:]+: |> )", "", t, flags=re.M).replace("¦", "")


# o menu é o mesmo do resto do site (o topo e as abas de baixo do paginas_confissoes.py), com o estilo dele em leitor/topo.css, que
# é GERADO aqui (não edite). Na estante e nas capas, o "Aa" fica no lugar do botão de tema; no capítulo, o menu vem acima da faixa
# de leitura e some com ela quando a pessoa desce lendo
AJUSTES = '<button type="button" class="%s" id="lvAjustes" aria-label="Letra, tamanho e fundo" title="Letra, tamanho e fundo">Aa</button>'
TOPO_CSS = ("/* GERADO pelo ferramentas/paginas_livros.py a partir do ESTILO do paginas_confissoes.py: não edite */\n"
            + ESTILO[ESTILO.index("\n") + 1:ESTILO.index(".cf-pag *{")].replace(".cf-pag", ".lv"))
MENU = TOPO_NEUTRO.replace('<a href="/livros/">', '<a class="ativa" href="/livros/" aria-current="page">')
TOPO_GERAL = MENU.replace('<button class="btn-icone" id="cfTema"', AJUSTES % "btn-icone lv-aat" + '<button class="btn-icone" id="cfTema"')
assert 'aria-current' in MENU and 'lvAjustes' in TOPO_GERAL


def topo_leitura(volta, nome, titulo):
    return (MENU + f'<header class="lv-topo"><a class="lv-volta" href="{volta}">{SETA}<span>{e(nome)}</span></a>'
            f'<span class="lv-onde" aria-hidden="true">{e(titulo)}</span>{AJUSTES % "lv-aa"}</header>')


def pagina_sala(titulo, desc, seo, corpo, classe, topo, css, extra=""):
    """a página inteira da sala de leitura (também a dos Pais da Igreja, no paginas_pais.py)"""
    leitor = Path(__file__).resolve().parent.parent / "leitor"
    return (
        f'<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, '
        f'initial-scale=1.0, viewport-fit=cover"><title>{e(titulo)}</title><meta name="description" content="{e(desc)}">'
        f'<meta name="theme-color" content="#FAF7F0">{TEMA}'
        '<script>try{var l=JSON.parse(localStorage.getItem("logos_leitor"))||{};var h=document.documentElement;if(l.fundo==="sepia"&&'
        'h.dataset.tema==="claro")h.dataset.fundo="sepia";if(l.letra)h.dataset.letra=l.letra;if(l.espaco)h.dataset.espaco=l.espaco;'
        'if(l.tam)h.style.setProperty("--lv-tam",l.tam+"px");}catch(x){}</script>'
        f'<link rel="stylesheet" href="{css}"><link rel="stylesheet" href="/leitor/topo.css?v={hashlib.sha1(TOPO_CSS.encode()).hexdigest()[:8]}"><link rel="stylesheet" href="/leitor/leitor.css?v={versao(leitor / "leitor.css")}">'
        f'<link rel="icon" href="/favicon.svg" type="image/svg+xml">{seo}{extra}</head><body class="lv {classe}">{topo}{corpo}'
        f'<footer class="rodape">{credito_curto()}<br><em>Sola Scriptura</em> · Estudo bíblico gratuito e em português · '
        f'<a href="/">solabiblia.com.br</a></footer><script src="/leitor/leitor.js?v={versao(leitor / "leitor.js")}" defer></script>'
        f'<script src="/leitor/conta.js?v={versao(leitor / "conta.js")}" defer></script>'
        '<script src="/contar.js" defer></script></body></html>\n')


def estante_pais(obras):
    """as obras dos Pais e as leituras clássicas na estante, com o desenho de cada uma"""
    return '<div class="lv-obras">' + "".join(
        f'<a class="lv-obra" href="{u}">{desenho_pais(o["id"])}<span><b>{e(o["titulo"])}</b><i>{e(o["ano"] if o["autor"] in o["titulo"] else o["autor"] + ", " + o["ano"])}</i>'
        f'<span>{e(sobre)}</span></span></a>' for o, u, sobre in obras) + "</div>"


def gerar(raiz, site, livros, slug_livro, cortar, cabeca_seo, css):
    info = {b["id"]: b for b in livros}
    biblia, urls, citacoes, busca = {}, [], {}, {"docs": {}, "urls": {}, "itens": []}
    recursos = raiz / "leitor"
    (recursos / "topo.css").write_text(TOPO_CSS, encoding="utf-8")

    def versos(l, c, a, b):
        if l not in biblia:
            biblia[l] = json.loads((TEXTO_PT / f"{l}.json").read_text(encoding="utf-8"))
        return " ".join(x for x in biblia[l][c - 1][a - 1:b] if x)

    def rotulo(r):
        l, c, a, b = r[:4]
        return f"{info[l]['pt']} {c}" + (f":{a}" + (f"-{b}" if b != a else "") if a else "")

    def link(r):
        return f'<a href="/biblia/{slug_livro(info[r[0]]["pt"])}/{r[1]}/{f"{r[2]}/" if r[2] else ""}">{e(rotulo(r))}</a>'

    def gravar(caminho, titulo, desc, corpo, migalhas, classe, topo, extra="", imagem=None):
        seo = cabeca_seo(site + caminho, titulo.split(" | ")[0], desc, "article", migalhas)
        if imagem:
            seo = seo.replace("/og.png", imagem)
        arq = raiz / caminho.strip("/") / "index.html"
        arq.parent.mkdir(parents=True, exist_ok=True)
        arq.write_text(pagina_sala(titulo, desc, seo, corpo, classe, topo, css, extra), encoding="utf-8")
        urls.append(site + caminho)

    def figura(livro, nome, retrato, pasta):
        _, _, _, _, legenda, _ = LIVROS[livro["id"]]["gravuras"][nome]
        arq = pasta / f"{nome}.webp"
        w, h = medidas(arq)
        jeito = "lv-ret" if retrato else "lv-cena" + (" alta" if h > w else "")
        return (f'<figure class="{jeito}"><img src="/leitor/gravuras/{livro["id"]}/{nome}.webp" width="{w}" height="{h}" loading="lazy" '
                f'decoding="async" alt="Gravura antiga: {e(legenda)}"><figcaption>{e(legenda)}</figcaption></figure>')

    def paragrafo(p, vozes, ancora):
        """um parágrafo do português: fala (@CHR: …), versos (> …) ou narração"""
        def corpo(t):
            t = e(t, quote=False)
            return RE_MARCA.sub(lambda m: f'<sup><a class="lv-ref" href="#{ancora}-{m[1]}" aria-label="Versículo citado">{m[1]}</a></sup>', t)
        if p.startswith("> "):
            return '<blockquote class="pa-hino">' + "<br>".join(corpo(x[2:]) for x in p.split("\n")) + "</blockquote>"
        if m := re.match(r"@([^:]+): ", p):
            fala, *narra = p[m.end():].split("¦")                       # "¦": dali em diante é narração, sem o nome de quem fala
            return ((f'<p class="cf-texto lv-fala"><b class="lv-voz">{e(vozes[m[1]])}<span>:</span></b> {corpo(fala.strip())}</p>' if fala.strip() else "")
                    + "".join(f'<p class="cf-texto">{corpo(x.strip())}</p>' for x in narra))
        return "".join(f'<p class="cf-texto">{corpo(x.strip())}</p>' for x in p.split("¦"))

    def livro_paginas(livro):
        lid, cfg = livro["id"], LIVROS[livro["id"]]
        base, pasta = f"/livros/{lid}/", recursos / "gravuras" / lid
        caps = livro["caps"]
        pal = [sum(len((s.get("pt") or s["en"]).split()) for s in c["secoes"]) for c in caps]
        total = sum(pal)
        pronto = [all(s.get("pt") for s in c["secoes"]) for c in caps]
        por_secao = {}
        for nome, (_, _, _, sec, _, retrato) in cfg["gravuras"].items():
            por_secao.setdefault(sec, []).append((nome, retrato))
        busca["docs"][lid] = f'{livro["autor"]}, {livro["titulo"]}'
        busca["urls"][lid] = base
        for i, c in enumerate(caps):
            if not pronto[i]:
                continue
            url = f"{base}{c['slug']}/"
            blocos, notas = [], []
            for s in c["secoes"]:
                figs = por_secao.get(s["n"], [])
                pars = "".join(paragrafo(p, livro["vozes"], f"v{s['n']}") for p in s["pt"].split("\n\n"))
                blocos.append(f'<section id="s{s["n"]}">' + "".join(figura(livro, n, True, pasta) for n, r in figs if r) + pars
                              + "".join(figura(livro, n, False, pasta) for n, r in figs if not r) + "</section>")
                for n, refs in s["provas"].items():
                    notas.append(f'<li id="v{s["n"]}-{n}">' + "".join(
                        f'<p>{link(r)}' + (f' <span>{e(cortar(versos(r[0], r[1], r[2], min(r[3], r[2] + 2)), 330))}</span>' if r[2] else "") + "</p>"
                        for r in refs) + "</li>")
                    trecho = re.sub(r"\s+", " ", RE_MARCA.sub("", limpo(s["pt"])))
                    for r in refs:
                        if r[2]:
                            for v in range(r[2], r[3] + 1):
                                item = (f'Bunyan, {livro["titulo"]}, cap. {c["n"]}', f'{url}#s{s["n"]}', cortar(trecho, 240))
                                lista = citacoes.setdefault((r[0], r[1], v), [])
                                if not any(x[0] == item[0] for x in lista):
                                    lista.append(item)
                busca["itens"].append([lid, f'cap. {c["n"]} — {c["titulo"]}', f'{url}#s{s["n"]}', re.sub(
                    r"\s+", " ", RE_MARCA.sub("", limpo(s["pt"]))).strip()])
            original = "".join(f"<p>{e(re.sub(r'^@([^:]+): ', lambda m: m[1] + '. ', RE_MARCA.sub('', p))).replace(chr(10), '<br>').replace('&gt; ', '')}</p>"
                               for s in c["secoes"] for p in s["en"].split("\n\n"))
            ant = f'<span>‹ <a href="{base}{caps[i - 1]["slug"]}/">{e(caps[i - 1]["titulo"])}</a></span>' if i and pronto[i - 1] else "<span></span>"
            prox = caps[i + 1] if i + 1 < len(caps) else None
            pro = (f'<span class="lv-prox">{desenho(prox["slug"])}<small>Próximo capítulo, {tempo(pal[i + 1])}</small>'
                   f'<a href="{base}{prox["slug"]}/">{e(prox["titulo"])}</a> ›</span>' if prox and pronto[i + 1] else
                   f'<span class="lv-prox"><small>{"O próximo capítulo está em tradução" if prox else "Fim do livro"}</small><a href="{base}">Voltar ao mapa</a></span>')
            topo = topo_leitura(base, livro["titulo"], c["titulo"])
            corpo = (f'<main class="lex lv-leitura" data-livro="{lid}" data-cap="{c["slug"]}" data-n="{c["n"]}" data-titulo="{e(c["titulo"])}" data-nome="{e(livro["titulo"])}" data-base="{base}" '
                     f'data-min="{minutos(pal[i])}" data-antes="{sum(pal[:i])}" data-pal="{pal[i]}" data-total="{total}">'
                     f'<header class="lv-cab">{desenho(c["slug"])}<p>Capítulo {c["n"]} de {len(caps)}, {tempo(pal[i])}</p><h1>{e(c["titulo"])}</h1></header>'
                     f'<div class="lv-texto">{"".join(blocos)}</div><nav class="lex-viz lv-viz">{pro}{ant}</nav>'
                     + (f'<details class="lv-mais"><summary>Versículos deste capítulo</summary><ol class="cf-provas lv-versos">{"".join(notas)}</ol></details>' if notas else "")
                     + f'<details class="lv-mais" lang="en"><summary lang="pt-BR">Texto inglês de {e(livro["ano"])}</summary>{original}</details>'
                     f'<p class="fonte">{e(livro["fonte"])} Tradução do Sola com IA (pode conter imprecisões). {e(cfg["creditos"])}</p></main>'
                     '<div class="lv-pe" aria-hidden="true"><i></i><span></span></div>')
            primeiro = re.sub(r"\s+", " ", RE_MARCA.sub("", limpo(c["secoes"][0]["pt"])))
            gravar(url, f'{c["titulo"]} — {livro["titulo"]}, cap. {c["n"]} | Sola', cortar(f'{livro["titulo"]}, de {livro["autor"]}: {primeiro}', 158), corpo,
                   [("Sola", "/"), ("Livros", "/livros/"), (livro["titulo"], base), (c["titulo"], url)], "lv-cap", topo, OUVIR)
        # a capa e o mapa da jornada
        paradas = []
        for i, c in enumerate(caps):
            estrada = ('<svg class="lv-estrada" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="'
                       + ("M17 0C17 78 83 22 83 100" if i % 2 == 0 else "M83 0C83 78 17 22 17 100") + '"/></svg>') if i + 1 < len(caps) else ""
            nome = f'<b>{e(c["titulo"])}</b><small>{f"{tempo(pal[i])}" if pronto[i] else "em tradução"}</small>'
            meio = f'<i class="lv-des">{desenho(c["slug"])}</i><span class="lv-nome"><em>{c["n"]}</em>{nome}</span>'
            paradas.append(f'<li data-cap="{c["slug"]}">{estrada}' + (f'<a href="{base}{c["slug"]}/">{meio}</a>' if pronto[i] else f'<span class="lv-falta">{meio}</span>') + "</li>")
        w, h = medidas(pasta / f'{cfg["capa"]}.webp')
        n_grav = len(cfg["gravuras"])
        corpo = (f'<main class="lex lv-livro" data-livro="{lid}" data-total="{len(caps)}"><header class="lv-capa"><figure><img src="/leitor/gravuras/{lid}/{cfg["capa"]}.webp" '
                 f'width="{w}" height="{h}" alt="Gravura antiga: Cristão diante da cruz, com o fardo caído atrás dele"></figure><div>'
                 f'<h1>{e(livro["titulo"])}</h1><p class="lv-autor">{e(livro["autor"])}, {e(livro["ano"])}</p><p class="lv-sobre">{e(cfg["sobre"])}</p>'
                 f'<p class="lv-medida">{len(caps)} capítulos, {n_grav} gravuras, umas {round(total / PPM / 60)} horas de leitura</p>'
                 f'<p class="lv-ir"><a class="lv-botao" id="lvIr" href="{base}{caps[0]["slug"]}/">Começar a ler</a></p></div></header>'
                 f'<h2 class="lv-h2">O mapa da jornada</h2><p class="lv-dica" id="lvDica">Cada parada é um capítulo. O caminho vai ficando marcado conforme você lê.</p>'
                 f'<ol class="lv-mapa">{"".join(paradas)}</ol>{caixa("livro:" + lid)}'
                 f'<p class="fonte">{e(livro["fonte"])} Tradução do Sola com IA (pode conter imprecisões). {e(cfg["creditos"])}</p></main>')
        gravar(base, f'{livro["titulo"]}, de {livro["autor"]}: ler completo em português | Sola',
               cortar(f'{livro["titulo"]}, de {livro["autor"]}, completo, grátis e ilustrado, em português. {cfg["sobre"]}', 158), corpo,
               [("Sola", "/"), ("Livros", "/livros/"), (livro["titulo"], base)], "lv-indice", TOPO_GERAL, f"<style>{CSS_CONTEXTO}</style>")
        return (f'<a class="lv-destaque" href="{base}"><img src="/leitor/gravuras/{lid}/{cfg["capa"]}.webp" width="{w}" height="{h}" alt="">'
                f'<span><b>{e(livro["titulo"])}</b><i>{e(livro["autor"])}, {e(livro["ano"])}</i><span>{e(cfg["sobre"])}</span>'
                f'<small>{len(caps)} capítulos, {n_grav} gravuras</small></span></a>')

    if (raiz / "livros").is_dir():
        shutil.rmtree(raiz / "livros")
    destaques = [livro_paginas(json.loads((raiz / "data" / "livros" / f"{lid}.json").read_text(encoding="utf-8"))) for lid in LIVROS]
    from paginas_pais import obras_pais                               # aqui dentro: o paginas_pais.py usa a moldura deste arquivo
    classicos = {o[0]["id"]: o for o in obras_pais(raiz, "leituras")}
    fora = set(classicos) - {i for _, _, ids in SECOES for i in ids}
    assert not fora, f"leituras fora da estante (SECOES do paginas_livros.py): {fora}"
    desc = "Livros cristãos clássicos inteiros, em português, grátis e sem anúncios: O Peregrino, as Institutas, Lutero, Spurgeon e os Pais da Igreja, numa página feita para ler com conforto."
    gravar("/livros/", "Livros: sala de leitura | Sola", desc,
           '<main class="lex lv-estante" id="lvEstante"><h1>Sala de leitura</h1><p class="lv-sobre">Livros inteiros, para ler sem pressa. Escolha a letra, o tamanho e o '
           f'fundo no botão Aa; o Sola guarda a página onde você parou.</p>{"".join(destaques)}'
           + "".join(f'<h2 class="lv-h2">{e(tit)}</h2><p class="lv-dica">{e(nota)}</p>{estante_pais([classicos[i] for i in ids if i in classicos])}' for tit, nota, ids in SECOES)
           + '<h2 class="lv-h2">Os Pais da Igreja</h2><p class="lv-dica">Do ano 90 a 450, em ordem de data. <a href="/pais/">Como ler os Pais</a></p>'
           f'{estante_pais(obras_pais(raiz))}<p class="lv-dica lv-tambem">Os credos, as confissões e os catecismos ficam em <a href="/confissoes/">Confissões</a>.</p></main>',
           [("Sola", "/"), ("Livros", "/livros/")], "lv-indice", TOPO_GERAL)
    return urls, citacoes, busca
