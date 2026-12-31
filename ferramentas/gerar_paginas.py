"""Gera as páginas estáticas do Sola: a página inicial (dentro do index.html), uma página por livro
(/biblia/joao/), uma por capítulo (/biblia/joao/3/), uma por versículo (/biblia/joao/3/16/, em paginas_versiculos.py), as do léxico de Strong (/lexico/..., em paginas_lexico.py), as do dicionário e dos temas (/dicionario/, /temas/,
em paginas_acervo.py),
o sitemap.xml (índice de sitemap-biblia/lexico/acervo.xml), o robots.txt e o 404.html.

Cada página é o próprio index.html com título, descrição, endereço canônico e o conteúdo já escritos
no HTML. O Google lê o texto direto; para o visitante, o app assume e funciona igual.

RODE DE NOVO SEMPRE QUE index.html, app.js, style.css OU sw.js MUDAREM (as páginas copiam o index.html,
e o index.html carrega app.js/style.css com a versão no endereço):
    python3 ferramentas/gerar_paginas.py
Rodar duas vezes seguidas não muda nada: o GitHub Actions usa isso para conferir se alguém esqueceu.
"""
import hashlib, html, json, re, shutil, unicodedata
from pathlib import Path
from traducao import TEXTO_PT, TRAD, credito_curto, credito_painel

RAIZ = Path(__file__).resolve().parent.parent
SITE = "https://solabiblia.com.br"
ORNAMENTO = '<div class="ornamento" aria-hidden="true"><i></i></div>'
# os mesmos grupos estão no app.js (GRUPOS)
GRUPOS = [
    ("AT", "Pentateuco", "GEN EXO LEV NUM DEU"),
    ("AT", "Históricos", "JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST"),
    ("AT", "Poéticos e sapienciais", "JOB PSA PRO ECC SNG"),
    ("AT", "Profetas maiores", "ISA JER LAM EZK DAN"),
    ("AT", "Profetas menores", "HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL"),
    ("NT", "Evangelhos e Atos", "MAT MRK LUK JHN ACT"),
    ("NT", "Cartas de Paulo", "ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM"),
    ("NT", "Cartas gerais e Apocalipse", "HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV"),
]
TESTAMENTO = {"AT": "Antigo Testamento", "NT": "Novo Testamento"}
e = html.escape


def ler(caminho):
    return json.loads((RAIZ / caminho).read_text(encoding="utf-8"))


def slug(nome):
    s = unicodedata.normalize("NFD", nome)
    s = "".join(ch for ch in s if unicodedata.category(ch) != "Mn")
    return re.sub(r"\s+", "-", s.lower())


def cortar(texto, n=155):
    if len(texto) <= n:
        return texto
    return texto[:n].rsplit(" ", 1)[0].rstrip(",;:") + "…"


def carimbar_versoes():
    """Põe ?v=<hash> no style.css, no app.js, no ouvir.js e no leitor/conta.js do index.html: quando o arquivo muda, o endereço muda,
    e o navegador baixa a versão nova na hora em vez de usar a guardada em cache (10 min no GitHub Pages)."""
    idx = RAIZ / "index.html"
    texto = idx.read_text(encoding="utf-8")
    for arq in ("style.css", "app.js", "ouvir.js", "leitor/conta.js"):
        h = hashlib.sha1((RAIZ / arq).read_bytes()).hexdigest()[:10]
        texto = re.sub(rf'"/{re.escape(arq)}(\?v=[0-9a-f]+)?"', f'"/{arq}?v={h}"', texto)
    idx.write_text(texto, encoding="utf-8")


def carimbar_sw():
    """O service worker guarda o app com o nome da versão: mudou qualquer arquivo do app, muda a versão,
    e o navegador troca o que tinha guardado."""
    h = hashlib.sha1(b"".join((RAIZ / a).read_bytes() for a in ("index.html", "app.js", "style.css", "ouvir.js", "leitor/conta.js"))).hexdigest()[:10]
    sw = RAIZ / "sw.js"
    texto, n = re.subn(r'const VERSAO = "[^"]*";', f'const VERSAO = "{h}";', sw.read_text(encoding="utf-8"), count=1)
    assert n == 1, "linha VERSAO ausente no sw.js"
    sw.write_text(texto, encoding="utf-8")


def carimbar_dados():
    """data/versoes.json: a versão (hash) de cada grupo de arquivos de data/, que o app põe no endereço (?v=).
    Grupo = a pasta do arquivo, ou o próprio arquivo nos dois primeiros níveis (a mesma regra de urlDados no app.js).
    Roda por último, depois de tudo o que este script grava em data/."""
    grupos = {}
    for f in sorted((RAIZ / "data").rglob("*")):
        rel = f.relative_to(RAIZ / "data").as_posix()
        if not f.is_file() or rel == "versoes.json":
            continue
        p = rel.split("/")
        g = "/".join(p[:-1]) if len(p) >= 3 else rel
        grupos.setdefault(g, hashlib.sha1()).update(rel.encode() + b"\0" + f.read_bytes())
    versoes = {g: h.hexdigest()[:8] for g, h in sorted(grupos.items())}
    (RAIZ / "data" / "versoes.json").write_text(json.dumps(versoes, separators=(",", ":")) + "\n", encoding="utf-8")
    return len(versoes)


def cabeca_seo(url, titulo, desc, tipo, migalhas):
    """Bloco entre <!--SEO--> e <!--/SEO-->: canônico, Open Graph e o caminho da página para o Google."""
    trilha = {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": i, "name": nome, "item": SITE + caminho}
        for i, (nome, caminho) in enumerate(migalhas, 1)]}
    return f"""<link rel="canonical" href="{url}">
<meta property="og:type" content="{tipo}">
<meta property="og:site_name" content="Sola">
<meta property="og:locale" content="pt_BR">
<meta property="og:title" content="{e(titulo)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{SITE}/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">{json.dumps(trilha, ensure_ascii=False)}</script>"""


def montar(modelo, *, vista, conteudo, rotulo, titulo=None, desc=None, seo=None):
    pagina = re.sub(r"<!--CONTEUDO-->.*?<!--/CONTEUDO-->", lambda _: f"<!--CONTEUDO-->{conteudo}<!--/CONTEUDO-->",
                    modelo, count=1, flags=re.S)
    pagina = re.sub(r'<body data-vista="[a-z]+">', f'<body data-vista="{vista}">', pagina, count=1)
    pagina = re.sub(r'<span id="lblLivroAtual">[^<]*</span>', f'<span id="lblLivroAtual">{e(rotulo)}</span>', pagina, count=1)
    if seo:
        pagina = re.sub(r"<!--SEO-->.*?<!--/SEO-->", lambda _: f"<!--SEO-->\n{seo}\n<!--/SEO-->", pagina, count=1, flags=re.S)
    if titulo:
        pagina = re.sub(r"<title>.*?</title>", lambda _: f"<title>{e(titulo)}</title>", pagina, count=1)
    if desc:
        pagina = re.sub(r'<meta name="description" content="[^"]*">',
                        lambda _: f'<meta name="description" content="{e(desc)}">', pagina, count=1)
    return pagina


def abrev_curta():
    """as abreviações dos blocos de livros da página inicial: as mesmas do app (ABREV_CURTA no app.js)"""
    m = re.search(r"const ABREV_CURTA = \{(.*?)\};", (RAIZ / "app.js").read_text(encoding="utf-8"), re.S)
    return dict(re.findall(r'"?([0-9A-Z]{3})"?:"([^"]+)"', m.group(1)))


MESES_CURTOS = ["jan.", "fev.", "mar.", "abr.", "mai.", "jun.", "jul.", "ago.", "set.", "out.", "nov.", "dez."]


def novidades_html():
    """a seção Novidades da página inicial, de data/novidades.json (o app a refaz com o mesmo arquivo)"""
    lista = json.loads((RAIZ / "data" / "novidades.json").read_text(encoding="utf-8"))[:4]
    if not lista:
        return ""
    itens = "".join(
        f'<a class="novidade" href="{html.escape(n["url"])}"><span class="novidade-data">{int(n["data"][8:])} de '
        f'{MESES_CURTOS[int(n["data"][5:7]) - 1]}</span><span class="novidade-t">{html.escape(n["titulo"])}</span>'
        f'<span class="novidade-x">{html.escape(n["texto"])}</span></a>' for n in lista)
    return (f'<section class="inicio-sec novidades" id="novidadesInicio"><h2>Novidades no Sola</h2>'
            f'<div class="novidades-lista">{itens}</div></section>\n')


def pagina_inicial(livros):
    """a página inicial como a vê quem chega pela primeira vez (o app a refaz ao carregar, com o "Para hoje").
    Dez/2026: o topo mostra o próprio leitor (João 1 na Bíblia Livre, com a Estante no λόγος), como o renderizarInicio do app."""
    ab = abrev_curta()
    jo = json.loads((TEXTO_PT / "JHN.json").read_text(encoding="utf-8"))[0][:3]
    versos = "".join(f'<span class="pv-verso"><sup>{i + 1}</sup>{e(v).replace("Palavra", "<mark>Palavra</mark>", 1) if i == 0 else e(v)}</span>'
                     for i, v in enumerate(jo))
    blocos = lambda t: "".join(
        f'<a href="/biblia/{slug(b["pt"])}/" title="{e(b["pt"])}"><span aria-hidden="true">{e(ab.get(b["id"], b["id"]))}</span>'
        f'<span class="vh">{e(b["pt"])}</span></a>' for b in livros if b["t"] == t)
    return f"""<div class="inicio">
<section class="mesa-cabeca"><div class="mesa-topo mesa-novo"><div>
<h1>A Escritura, em profundidade</h1>
<p class="mesa-texto">A Bíblia completa com o grego e o hebraico palavra por palavra, léxico de Strong, comentários de Calvino e Matthew Henry, doutrinas reformadas, referências cruzadas e atlas. Gratuito, sem anúncios, em português.</p>
<div class="mesa-acao-col"><div class="mesa-acoes"><a class="btn-ouro" href="/biblia/joao/1/">Começar por João 1</a></div></div>
</div><a class="inicio-previa" href="/biblia/joao/1/1/" aria-label="Abrir João 1:1 com o original"><span class="pv-texto"><span class="pv-cab"><b>João 1</b><small>Bíblia Livre</small></span>{versos}</span>
<span class="pv-estante" aria-hidden="true"><span class="pv-abas"><span class="atual">Original</span><span>Comentário</span><span>Refs</span></span><span class="pv-corpo"><span class="pv-lema" lang="grc">λόγος</span><span class="pv-translit">lógos · G3056</span><span class="pv-glosa">Algo dito, incluindo o pensamento. Em João, com o artigo, a Expressão Divina, isto é, Cristo.</span><span class="pv-abrir">Abrir com o original</span></span></span></a>
</div></section>
<section class="inicio-comece"><article class="cartao-mesa cm-caminho comece"><div><h2 class="cm-titulo">Quer estudar a Bíblia e não sabe por onde começar?</h2>
<p class="cm-nota">Comece pelas aulas: são curtas, de uns dez minutos. Você aprende, faz na própria Bíblia e confere se entendeu.</p></div>
<div class="cm-rodape"><span>Gratuito · sem cadastro · fica no seu aparelho</span><a class="cm-acao" href="/comece/">Ver as aulas ›</a></div></article></section>
""" + novidades_html() + f"""<section class="inicio-sec inicio-livros"><h2>Livros da Bíblia</h2>
<h3>Antigo Testamento · 39</h3><nav class="livros-blocos" aria-label="Antigo Testamento">{blocos("AT")}</nav>
<h3>Novo Testamento · 27</h3><nav class="livros-blocos" aria-label="Novo Testamento">{blocos("NT")}</nav>
</section>
<section class="conf-inicio"><div class="conf-cabeca"><div><h2>Confissões e catecismos</h2><p>Os símbolos de fé da Igreja, em português, por tradição.</p></div><a class="cm-acao" href="/confissoes/">Todas as confissões</a></div><div class="conf-grupos">
<div class="conf-grupo"><h3>Igreja antiga</h3><a href="/confissoes/credos/">Credos antigos<span>IV–VIII</span></a><a href="/pais/agostinho/confissoes/">Confissões de Agostinho<span>c. 400</span></a></div>
<div class="conf-grupo"><h3>Padrões de Westminster</h3><a href="/confissoes/westminster/">Confissão de Fé<span>1647</span></a><a href="/confissoes/catecismo-maior/">Catecismo Maior<span>1647</span></a><a href="/confissoes/breve-catecismo/">Breve Catecismo<span>1647</span></a></div>
<div class="conf-grupo"><h3>Três Formas de Unidade</h3><a href="/confissoes/confissao-belga/">Confissão Belga<span>1561</span></a><a href="/confissoes/heidelberg/">Catecismo de Heidelberg<span>1563</span></a><a href="/confissoes/canones-de-dort/">Cânones de Dort<span>1619</span></a></div>
<div class="conf-grupo"><h3>Outras reformadas</h3><a href="/confissoes/confissao-escocesa/">Confissão Escocesa<span>1560</span></a><a href="/confissoes/segunda-helvetica/">Segunda Helvética<span>1566</span></a></div>
<div class="conf-grupo"><h3>Batista reformada</h3><a href="/confissoes/confissao-batista-1644/">1ª Confissão de Londres<span>1644</span></a><a href="/confissoes/confissao-batista-1689/">2ª Confissão de Londres<span>1689</span></a><a href="/confissoes/catecismo-batista/">Catecismo Batista<span>1693</span></a></div>
<div class="conf-grupo"><h3>Luterana</h3><a href="/leituras/lutero/catecismo-menor/">Catecismo Menor de Lutero<span>1529</span></a><a href="/leituras/lutero/catecismo-maior/">Catecismo Maior de Lutero<span>1529</span></a><a href="/leituras/melanchthon/confissao-de-augsburgo/">Confissão de Augsburgo<span>1530</span></a></div>
</div></section></div>"""


def pagina_livro(b, ant, pro, grupo, ctx, autor):
    nome, s = b["pt"], slug(b["pt"])
    ficha = ""
    if ctx:
        ficha = f"""<div class="livro-ficha"><dl class="ctx-grade">
<dt>Autor</dt><dd>{e(ctx["a"])}</dd>
<dt>Data</dt><dd>{e(ctx["d"])}</dd>
<dt>Local</dt><dd>{e(ctx["l"])}</dd>
<dt>Público</dt><dd>{e(ctx["p"])}</dd>
<dt>Tema</dt><dd>{e(ctx["t"])}</dd>
</dl></div>"""
    caps = "".join(f'<a href="/biblia/{s}/{c}/">{c}</a>' for c in range(1, b["ch"] + 1))
    viz = (f'<a href="/biblia/{slug(ant["pt"])}/">‹ {e(ant["pt"])}</a>' if ant else "<span></span>") + \
          (f'<a href="/biblia/{slug(pro["pt"])}/">{e(pro["pt"])} ›</a>' if pro else "<span></span>")
    return f"""<div class="livro-pagina">
<header class="cap-cabeca">
<p class="cap-sobre"><a href="/">{TESTAMENTO[b["t"]]}</a> · {grupo}</p>
<h1 class="titulo-cap">{e(nome)}</h1>{ORNAMENTO}
<p class="sub-cap">{b["ch"]} capítulos{f" · Comentário: {autor}" if autor else ""}</p>
</header>
{ficha}
<h2>capítulos</h2>
<nav class="caps" aria-label="capítulos">{caps}</nav>
<div class="livro-vizinhos">{viz}</div>
</div>"""


def pagina_capitulo(b, cap, versos, nome_trad, grupo, anterior, proximo):
    s = slug(b["pt"])
    corpo = [f"""<header class="cap-cabeca">
<p class="cap-sobre"><a href="/">{TESTAMENTO[b["t"]]}</a> · <a href="/biblia/{s}/">{grupo}</a></p>
<h1 class="titulo-cap">{e(b["pt"])} {cap}</h1>{ORNAMENTO}
<p class="sub-cap"><span>{e(nome_trad)}</span> <a class="btn-contexto" href="/biblia/{s}/">Todos os capítulos</a></p>
</header>"""]
    for n, v in enumerate(versos, 1):
        if v:
            corpo.append(f'<div class="verso" id="v{n}" data-v="{n}"><p class="escritura"><sup><a href="/biblia/{s}/{cap}/{n}/">{n}</a></sup>{e(v)}</p></div>')
    links = []
    if anterior:
        pb, pc = anterior
        links.append(f'<a href="/biblia/{slug(pb["pt"])}/{pc}/">‹ {e(pb["pt"])} {pc}</a>')
    if proximo:
        nb, nc = proximo
        links.append(f'<a href="/biblia/{slug(nb["pt"])}/{nc}/">{e(nb["pt"])} {nc} ›</a>')
    corpo.append(f'<nav class="seo-nav">{"".join(links)}</nav>')
    return "\n".join(corpo)


def pagina_de_texto(modelo, arq):
    """Página de texto avulsa (privacidade): HTML próprio, sem o app. O conteúdo fica em ferramentas/paginas/."""
    corpo = arq.read_text(encoding="utf-8")
    titulo = re.search(r"<!-- titulo: (.*?) -->", corpo).group(1)
    desc = re.search(r"<!-- descricao: (.*?) -->", corpo).group(1)
    corpo = re.sub(r"<!-- (titulo|descricao): .*? -->\n", "", corpo)
    estilo = re.search(r'<link rel="stylesheet" href="(/style\.css[^"]*)">', modelo).group(1)
    tema = re.search(r"<script>/\* tema antes.*?</script>", modelo, re.S).group(0)
    url = f"{SITE}/{arq.stem}/"
    logo = ('<svg class="ico ico-marca" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="3.4" r="1.7" fill="currentColor" stroke="none"/>'
            '<path d="M3 8c3-1.8 6-1.8 9 0c3-1.8 6-1.8 9 0v12c-3-1.8-6-1.8-9 0c-3-1.8-6-1.8-9 0z"/><path d="M12 8v12"/></svg>')
    return url, f"""<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{e(titulo)} — Sola</title>
<meta name="description" content="{e(desc)}">
<meta name="theme-color" content="#FAF7F0">
{tema}
<link rel="stylesheet" href="{estilo}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="canonical" href="{url}">
</head>
<body data-vista="texto">
<header class="topo"><a class="marca" href="/" aria-label="Sola — página inicial">{logo}<span class="nome">Sola</span></a></header>
<main class="texto-pagina">
<header class="cap-cabeca">
<p class="cap-sobre"><a href="/">Sola</a></p>
<h1 class="titulo-cap">{e(titulo)}</h1>{ORNAMENTO}
</header>
{corpo}
<p class="texto-voltar"><a class="btn-ouro" href="/">Voltar ao Sola</a></p>
</main>
<footer class="rodape"><p class="rodape-legal"><em>Sola Scriptura</em> · Estudo bíblico gratuito e em português · <a href="/" style="display:inline">solabiblia.com.br</a></p></footer>
<script src="/contar.js" defer></script>
</body>
</html>
"""


def main():
    carimbar_versoes()
    meta = ler("data/books.json")
    livros = meta["books"]
    nome_trad = next(t["name"] for t in meta["translations"] if t["id"] == TRAD)
    contexto = ler("data/context.json")
    autores = {i: nome for pasta, nome in (("henry", "Matthew Henry"), ("calvin", "João Calvino"))
               for i in ler(f"data/commentaries/{pasta}/manifest.json")["books"]}
    grupo_de = {i: g for _, g, ids in GRUPOS for i in ids.split()}
    assert set(grupo_de) == {b["id"] for b in livros}, "GRUPOS não cobre os 66 livros"
    slugs = {slug(b["pt"]) for b in livros}
    assert len(slugs) == len(livros), "dois livros com o mesmo endereço"

    # página inicial: fica dentro do próprio index.html (que é também o modelo das outras)
    idx = RAIZ / "index.html"
    modelo = idx.read_text(encoding="utf-8")
    for marca in ("<!--SEO-->", "<!--/SEO-->", "<!--CONTEUDO-->", "<!--/CONTEUDO-->", 'id="lblLivroAtual"', '<body data-vista="'):
        assert marca in modelo, f"marcador ausente no index.html: {marca}"
    # o crédito das traduções sai das fichas de data/books.json (ferramentas/traducao.py)
    for marca, texto in (("TRADUCOES", credito_painel()), ("CREDITO", credito_curto(versao=True))):
        assert f"<!--{marca}-->" in modelo, f"marcador ausente no index.html: {marca}"
        modelo = re.sub(rf"<!--{marca}-->.*?<!--/{marca}-->", lambda _: f"<!--{marca}-->{texto}<!--/{marca}-->", modelo, flags=re.S)
    modelo = montar(modelo, vista="inicio", conteudo=pagina_inicial(livros), rotulo="Livros")
    idx.write_text(modelo, encoding="utf-8")
    carimbar_sw()

    if (RAIZ / "biblia").is_dir():   # apaga as páginas geradas antes
        shutil.rmtree(RAIZ / "biblia")
    urls = [f"{SITE}/"]
    ordem = [(b, c) for b in livros for c in range(1, b["ch"] + 1)]
    for n, b in enumerate(livros):
        s, nome = slug(b["pt"]), b["pt"]
        url = f"{SITE}/biblia/{s}/"
        urls.append(url)
        ctx = contexto.get(b["id"])
        desc = cortar(f"{nome}: {ctx['t']}. {b['ch']} capítulos com o texto original, léxico de Strong, comentário e referências cruzadas."
                      if ctx else f"{nome}: {b['ch']} capítulos com o texto original, léxico de Strong, comentário e referências cruzadas.")
        pagina = montar(modelo, vista="livro", rotulo=nome,
                        conteudo=pagina_livro(b, livros[n - 1] if n else None, livros[n + 1] if n + 1 < len(livros) else None,
                                              grupo_de[b["id"]], ctx, autores.get(b["id"])),
                        titulo=f"{nome} — capítulos, autor, data e contexto | Sola", desc=desc,
                        seo=cabeca_seo(url, f"{nome} — Sola", desc, "website", [("Sola", "/"), (nome, f"/biblia/{s}/")]))
        destino = RAIZ / "biblia" / s / "index.html"
        destino.parent.mkdir(parents=True, exist_ok=True)
        destino.write_text(pagina, encoding="utf-8")

    textos = {}
    for i, (b, cap) in enumerate(ordem):
        if b["id"] not in textos:
            textos = {b["id"]: ler(f"data/bibles/{TRAD}/{b['id']}.json")}
        versos = textos[b["id"]][cap - 1]
        s, nome = slug(b["pt"]), f"{b['pt']} {cap}"
        url = f"{SITE}/biblia/{s}/{cap}/"
        urls.append(url)
        desc = cortar(f"{nome}: " + " ".join(v for v in versos[:3] if v))
        pagina = montar(modelo, vista="cap", rotulo=nome,
                        conteudo=pagina_capitulo(b, cap, versos, nome_trad, grupo_de[b["id"]],
                                                 ordem[i - 1] if i else None, ordem[i + 1] if i + 1 < len(ordem) else None),
                        titulo=f"{nome} — Bíblia de estudo com grego, hebraico e comentários | Sola", desc=desc,
                        seo=cabeca_seo(url, f"{nome} — Sola", desc, "article",
                                       [("Sola", "/"), (b["pt"], f"/biblia/{s}/"), (nome, f"/biblia/{s}/{cap}/")]))
        destino = RAIZ / "biblia" / s / str(cap) / "index.html"
        destino.parent.mkdir(parents=True, exist_ok=True)
        destino.write_text(pagina, encoding="utf-8")

    # planos (/planos/ e /planos/heidelberg/): o início com o painel de planos aberto no plano (o app lê o endereço);
    # /planos/heidelberg/2/ não tem página própria: cai no 404.html, que é o próprio app
    if (RAIZ / "planos").is_dir():
        shutil.rmtree(RAIZ / "planos")
    inicio_html = pagina_inicial(livros)
    planos = [(None, "Planos de leitura", "Planos de leitura da Bíblia e do Catecismo de Heidelberg, com o progresso guardado no aparelho.")] + \
        [(pl["id"], pl["nome"]["pt"], (pl.get("desc") or {}).get("pt") or f"{pl['nome']['pt']}: plano com {len(pl['dias'])} dias no Sola.")
         for pl in ler("data/plans.json")]
    for pid, nome, d in planos:
        caminho = f"/planos/{pid}/" if pid else "/planos/"
        url, desc = SITE + caminho, cortar(d)
        pagina = montar(modelo, vista="inicio", rotulo="Livros", conteudo=inicio_html, titulo=f"{nome} — Sola", desc=desc,
                        seo=cabeca_seo(url, f"{nome} — Sola", desc, "website",
                                       [("Sola", "/"), ("Planos", "/planos/")] + ([(nome, caminho)] if pid else [])))
        destino = RAIZ / caminho.strip("/") / "index.html"
        destino.parent.mkdir(parents=True, exist_ok=True)
        destino.write_text(pagina, encoding="utf-8")
        urls.append(url)
    # endereços antigos de páginas avulsas: uma página mínima que leva ao novo (fora do sitemap)
    for antigo, novo in {"numeros": "transparencia"}.items():
        (RAIZ / antigo).mkdir(exist_ok=True)
        (RAIZ / antigo / "index.html").write_text(
            f'<!doctype html><html lang="pt-BR"><meta charset="utf-8"><title>Sola</title><link rel="canonical" href="{SITE}/{novo}/">'
            f'<meta http-equiv="refresh" content="0; url=/{novo}/"><p><a href="/{novo}/">solabiblia.com.br/{novo}</a></p></html>\n',
            encoding="utf-8")

    # /comece/ e /comece/<aula>/: a escola do Sola (ferramentas/escola.py), com o data/escola.json que o app lê
    from escola import gerar as gerar_escola
    urls += gerar_escola(RAIZ, SITE, {b["id"]: slug(b["pt"]) for b in livros}, cortar, cabeca_seo, lambda **k: montar(modelo, **k))

    # uma página por versículo (/biblia/joao/3/16/): leves e avulsas (ferramentas/paginas_versiculos.py)
    from paginas_versiculos import gerar as gerar_versiculos
    css_leve = "/lexico.css?v=" + hashlib.sha1((RAIZ / "lexico.css").read_bytes()).hexdigest()[:10]
    # confissões e catecismos (ferramentas/paginas_confissoes.py); o índice de citações vai para as páginas de versículo
    from paginas_confissoes import gerar as gerar_confissoes
    confissoes, citacoes = gerar_confissoes(RAIZ, SITE, livros, slug, cortar, cabeca_seo, css_leve)
    # sala de leitura (ferramentas/paginas_livros.py): /livros/, a capa e os capítulos de cada livro
    from paginas_livros import gerar as gerar_livros
    sala, citacoes_livros, busca_livros = gerar_livros(RAIZ, SITE, livros, slug, cortar, cabeca_seo, css_leve)
    confissoes += sala
    # Pais da Igreja (ferramentas/paginas_pais.py): /pais/ e um capítulo por página, com o mesmo índice de citações
    from paginas_pais import gerar as gerar_pais
    pais, citacoes_pais = gerar_pais(RAIZ, SITE, livros, slug, cortar, cabeca_seo, css_leve, citacoes_livros, busca_livros)
    confissoes += pais
    # leituras em família (ferramentas/paginas_familia.py): /familia/ e uma página por dia do ano
    from paginas_familia import gerar as gerar_familia
    confissoes += gerar_familia(RAIZ, SITE, livros, slug, cortar, cabeca_seo, css_leve)
    # linha do tempo da Bíblia e da história da Igreja (ferramentas/paginas_tempo.py): /linha-do-tempo/
    from paginas_tempo import gerar as gerar_tempo
    confissoes += gerar_tempo(RAIZ, SITE, livros, slug, cortar, cabeca_seo, css_leve)
    # a área 3D (ferramentas/paginas_3d.py): /3d/ e uma página por cena
    from paginas_3d import gerar as gerar_3d
    confissoes += gerar_3d(RAIZ, SITE, livros, slug, cortar, cabeca_seo, css_leve)
    # palavras da Bíblia (ferramentas/paginas_palavras.py): /palavras/ e uma página por palavra dos vídeos de quarta
    from paginas_palavras import gerar as gerar_palavras_pag
    confissoes += gerar_palavras_pag(RAIZ, SITE, livros, slug, cortar, cabeca_seo, css_leve)
    # lutas e consolo (ferramentas/paginas_estudos.py): /estudos/ e uma página por tema, só com citações do acervo
    from paginas_estudos import gerar as gerar_estudos
    confissoes += gerar_estudos(RAIZ, SITE, livros, slug, cortar, cabeca_seo, css_leve)
    versiculos = gerar_versiculos(RAIZ, SITE, livros, slug, cortar, css_leve, citacoes, citacoes_pais)
    urls += versiculos

    # páginas de texto avulsas (cada arquivo de ferramentas/paginas/ vira /nome/)
    for arq in sorted((RAIZ / "ferramentas" / "paginas").glob("*.html")):
        url, pagina = pagina_de_texto(modelo, arq)
        destino = RAIZ / arq.stem / "index.html"
        destino.parent.mkdir(exist_ok=True)
        destino.write_text(pagina, encoding="utf-8")
        urls.append(url)
    # endereços antigos de páginas avulsas: uma página mínima que leva ao novo (fora do sitemap)
    for antigo, novo in {"numeros": "transparencia"}.items():
        (RAIZ / antigo).mkdir(exist_ok=True)
        (RAIZ / antigo / "index.html").write_text(
            f'<!doctype html><html lang="pt-BR"><meta charset="utf-8"><title>Sola</title><link rel="canonical" href="{SITE}/{novo}/">'
            f'<meta http-equiv="refresh" content="0; url=/{novo}/"><p><a href="/{novo}/">solabiblia.com.br/{novo}</a></p></html>\n',
            encoding="utf-8")

    # léxico de Strong: páginas avulsas e leves (ferramentas/paginas_lexico.py)
    from paginas_lexico import gerar as gerar_lexico
    lexico = gerar_lexico(RAIZ, SITE, livros, slug, cortar, cabeca_seo)
    urls += lexico
    # dicionário de Easton e temas de Nave: mesmo esquema (ferramentas/paginas_acervo.py)
    from paginas_acervo import gerar as gerar_acervo
    acervo = gerar_acervo(RAIZ, SITE, livros, slug, cortar, cabeca_seo) + confissoes
    # Atlas: uma página por lugar bíblico, com o mapa da região (ferramentas/paginas_atlas.py)
    from paginas_atlas import gerar as gerar_atlas
    atlas = gerar_atlas(RAIZ, SITE, livros, slug, cortar, cabeca_seo, css_leve)
    acervo += atlas
    urls += acervo

    # 404: o próprio app (endereços desconhecidos abrem na página inicial), fora do Google
    erro = modelo.replace('<meta name="viewport"', '<meta name="robots" content="noindex">\n<meta name="viewport"', 1)
    (RAIZ / "404.html").write_text(erro, encoding="utf-8")

    # o protocolo aceita no máximo 50 mil endereços por arquivo: sitemap.xml vira o índice de três sitemaps
    partes = {"biblia": [u for u in urls if u not in lexico and u not in acervo], "lexico": lexico, "acervo": acervo}
    for nome, lista in partes.items():
        assert len(lista) < 50000, f"sitemap-{nome}.xml passou de 50 mil endereços: divida em mais partes"
        itens = "\n".join(f"  <url><loc>{u}</loc></url>" for u in lista)
        (RAIZ / f"sitemap-{nome}.xml").write_text(
            f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n{itens}\n</urlset>\n',
            encoding="utf-8")
    indice = "\n".join(f"  <sitemap><loc>{SITE}/sitemap-{nome}.xml</loc></sitemap>" for nome in partes)
    (RAIZ / "sitemap.xml").write_text(
        f'<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n{indice}\n</sitemapindex>\n',
        encoding="utf-8")
    (RAIZ / "robots.txt").write_text(f"User-agent: *\nAllow: /\nSitemap: {SITE}/sitemap.xml\n", encoding="utf-8")
    n_versoes = carimbar_dados()
    print(f"página inicial, {len(livros)} páginas de livro, {len(ordem)} de capítulo, {len(versiculos)} de versículo, {len(lexico)} do léxico, {len(acervo) - len(confissoes) - len(atlas)} do dicionário e dos temas, {len(confissoes) - len(pais)} das confissões, {len(pais)} dos Pais da Igreja, {len(atlas)} do Atlas, "
          f"sitemap com {len(urls)} endereços, robots.txt, 404.html e versões de {n_versoes} grupos de dados")


if __name__ == "__main__":
    main()
