"""Páginas "Lutas e consolo" (/estudos/ e /estudos/<id>/): o que a Bíblia diz sobre ansiedade, medo, pornografia…, a partir de
data/estudos/estudos.json. Pedido do mantenedor (dez/2026): não escrever estudo com texto de IA, e sim montar com o que o
acervo já tem. O texto do Sola é só o título, o resumo, as perguntas (os "h") e o aviso do fim; a resposta é sempre citação.

Toda citação é conferida com a fonte: se um pedaço não estiver lá, na ordem, o gerador para com erro. "[…]" marca o corte.

Blocos do corpo: ["h", pergunta], ["v", ref, trecho?] (Bíblia Livre), ["t", fonte, trecho]. Fontes: "calvino/MAT 6:25",
"heidelberg/28" (qualquer documento de data/confissoes/), "westminster/15.4", "familia/03-30" (Spurgeon do dia) e as obras de
data/pais/ e data/leituras/ pelo número: "agostinho-confissoes/8.11.27", "calvino-institutas/3.8.10".
Em "ler": as mesmas fontes (a da obra pode parar no capítulo: "calvino-institutas/3.8"), uma ref ou "estudo:<id>".

Chamado pelo gerar_paginas.py (não rode sozinho)."""
import json, re
from html import escape as e

from paginas_confissoes import TOPO_NEUTRO
from paginas_familia import MESES, SLUG_MES
from paginas_palavras import ENVIAR_JS, ESTILO as ESTILO_PALAVRAS
from paginas_versiculos import pagina_versiculo
from traducao import TRAD

BASE = "/estudos/"
TITULO = "O que a Bíblia diz sobre as nossas lutas"
DESC = ("Ansiedade, medo, sofrimento, culpa, pornografia, esperança: o que a Bíblia diz, com as respostas de Agostinho, Calvino, "
        "Spurgeon e dos catecismos da Reforma.")
ESTILO = ESTILO_PALAVRAS + """<style>
.pl-cit.es-autor{border-left-color:var(--borda)}
.pl-cit cite b{font-weight:600}
.es-lista a{display:block}
.es-lista b,.es-lista span{display:block}
.es-lista span{margin-top:.2rem}
.es-aviso{margin:2.4rem 0 0;padding:1rem 1.15rem;border:1px solid var(--borda);border-radius:.5rem;background:var(--painel)}
.pl .es-aviso p{margin:0;font:400 1.02rem/1.55 var(--ui);color:var(--tinta)}
</style>"""
# documento de data/confissoes/ → (nome na citação, palavra antes do número)
DOCS = {"heidelberg": ("Catecismo de Heidelberg", "pergunta"), "catecismo-maior": ("Catecismo Maior de Westminster", "pergunta"),
        "breve-catecismo": ("Breve Catecismo de Westminster", "pergunta"), "westminster": ("Confissão de Westminster", "capítulo")}
OBRAS = {"agostinho-confissoes": ("pais", "Agostinho", "Confissões"), "calvino-institutas": ("leituras", "João Calvino", "Institutas")}


def gerar(raiz, site, livros, slug_livro, cortar, cabeca_seo, css):
    estudos = json.loads((raiz / "data" / "estudos" / "estudos.json").read_text(encoding="utf-8"))
    # data/estudos/temas.json: verbete do Nave ou do Easton → estudo, para o app (as páginas de verbete leem o campo "temas")
    temas = {p: {k: [x["id"], x["titulo"]] for x in estudos for k in x["temas"][p]} for p in ("topics", "dictionary")}
    (raiz / "data" / "estudos" / "temas.json").write_text(json.dumps(temas, ensure_ascii=False, indent=0) + "\n", encoding="utf-8")
    info = {b["id"]: b for b in livros}
    guardado = {}

    def ler(caminho):
        if caminho not in guardado:
            guardado[caminho] = json.loads((raiz / "data" / caminho).read_text(encoding="utf-8"))
        return guardado[caminho]

    def erro(msg):
        raise SystemExit(f"estudos: {msg}")

    def partes(ref):
        m = re.fullmatch(r"([1-3A-Z]{3}) (\d+):(\d+)(?:-(\d+))?", ref)
        return (m[1], int(m[2]), int(m[3]), int(m[4] or m[3])) if m else erro(f"referência inválida: {ref}")

    def nome_ref(ref):
        l, c, a, b = partes(ref)
        return f'{info[l]["pt"]} {c}:{a}' + (f"-{b}" if b > a else "")

    def url_ref(ref):
        l, c, a, _ = partes(ref)
        return f'/biblia/{slug_livro(info[l]["pt"])}/{c}/#v{a}'

    def fonte(f):
        """(texto inteiro, autor, onde, endereço) de uma fonte"""
        tipo, _, lugar = f.partition("/")
        if tipo == "calvino":
            l, c, v, _ = partes(lugar)
            texto = ler(f"commentaries/calvin/pt/{l}/{c}.json").get(str(v)) or erro(f"sem comentário: {f}")
            return texto, "João Calvino", f"comentário de {nome_ref(lugar)}", f'/biblia/{slug_livro(info[l]["pt"])}/{c}/{v}/'
        if tipo == "familia":
            mes, dia = map(int, lugar.split("-"))
            d = next((d for d in ler("familia/spurgeon.json")["dias"] if d["d"] == lugar), None) or erro(f"dia que não existe: {f}")
            return d["pt"], "Charles Spurgeon", f"leitura de {dia} de {MESES[mes - 1]}", f"/familia/{SLUG_MES[mes - 1]}/{dia}/"
        if tipo in DOCS:
            doc, (nome, antes) = ler(f"confissoes/{tipo}.json"), DOCS[tipo]
            if doc.get("partes"):
                cap, _, item = lugar.partition(".")
                p = next(p for p in doc["partes"] if str(p["n"]) == cap)
                texto = " ".join(i["pt"] for i in p["itens"] if not item or str(i["n"]) == item)
                return texto, nome, lugar, f"/confissoes/{tipo}/{cap}/"
            texto = next(i["r"] for i in doc["itens"] if str(i["n"]) == lugar)
            return texto, nome, f"{antes} {lugar}", f"/confissoes/{tipo}/{lugar}/"
        if tipo in OBRAS:
            pasta, autor, titulo = OBRAS[tipo]
            obra, n = ler(f"{pasta}/{tipo}.json"), lugar.split(".")
            livro = next(x for x in obra["livros"] if str(x["n"]) == n[0])
            cap = next(x for x in livro["caps"] if str(x["n"]) == n[1])
            texto = " ".join(s["pt"] for s in cap["secoes"] if len(n) < 3 or str(s["n"]) == n[2])
            return texto, autor, f"{titulo} {lugar}", f'/{pasta}/{obra["autor_id"]}/{obra["obra_id"]}/{n[0]}/{n[1]}/'
        erro(f"fonte desconhecida: {f}")

    def conferir(trecho, inteiro, onde):
        inteiro, i = re.sub(r"\s+", " ", re.sub(r"\s?\[\d+\]", "", inteiro)), 0
        for pedaco in trecho.split("[…]"):
            i = inteiro.find(pedaco.strip(), i)
            if i < 0:
                erro(f"o trecho “{pedaco.strip()}” não está (ou está fora de ordem) em {onde}")
            i += len(pedaco.strip())
        t = trecho.strip()
        return (t if t[0].isupper() or t[0] in "“‘" else "… " + t) + ("" if t[-1] in ".!?”" else " …")

    def bloco(b):
        if b[0] == "h":
            return f"<h2>{e(b[1])}</h2>"
        if b[0] == "v":
            l, c, a, z = partes(b[1])
            inteiro = " ".join(ler(f"bibles/{TRAD}/{l}.json")[c - 1][a - 1:z])
            return (f'<blockquote class="pl-cit"><p>{e(conferir(b[2] if len(b) > 2 else inteiro, inteiro, b[1]))}</p>'
                    f'<cite><a href="{url_ref(b[1])}">{nome_ref(b[1])}</a></cite></blockquote>')
        if b[0] == "t":
            texto, autor, onde, url = fonte(b[1])
            return (f'<blockquote class="pl-cit es-autor"><p>{e(conferir(b[2], texto, b[1]))}</p>'
                    f'<cite><a href="{url}"><b>{e(autor)}</b>, {e(onde)}</a></cite></blockquote>')
        erro(f"bloco desconhecido: {b[0]}")

    def para_ler(f, texto):
        if f.startswith("estudo:"):
            outro = next(x for x in estudos if x["id"] == f[7:])
            return f'{BASE}{outro["id"]}/', outro["nome"], texto
        if "/" not in f:
            return url_ref(f), nome_ref(f), texto
        _, autor, onde, url = fonte(f)
        return url, f"{autor}, {onde}", texto

    def gravar(caminho, titulo, desc, corpo, seo):
        arq = raiz / caminho.strip("/") / "index.html"
        arq.parent.mkdir(parents=True, exist_ok=True)
        arq.write_text(pagina_versiculo(titulo, desc, css, corpo, seo, ESTILO, TOPO_NEUTRO, "cf-pag"), encoding="utf-8")
        return site + caminho

    urls = []
    for i, p in enumerate(estudos):
        caminho = f'{BASE}{p["id"]}/'
        lista = "".join(f'<li><a href="{u}"><b>{e(a)}</b><span>{e(t)}</span></a></li>' for u, a, t in (para_ler(*x) for x in p["ler"]))
        ant, pro = estudos[i - 1] if i else None, estudos[i + 1] if i + 1 < len(estudos) else None
        corpo = (f'<article class="pl"><header class="pl-cabeca"><h1>{e(p["titulo"])}</h1><p class="pl-resumo">{e(p["resumo"])}</p></header>'
                 f'<div class="pl-corpo">{"".join(bloco(b) for b in p["corpo"])}'
                 f'<aside class="es-aviso"><p>{e(p["aviso"])}</p></aside>'
                 f'<h2>Para ler inteiro</h2><ul class="pl-ler">{lista}</ul></div>'
                 f'<div class="pl-enviar"><button type="button" id="plEnviar" data-t="{e(p["titulo"])}">Enviar para alguém</button>'
                 '<small id="plAviso" role="status"></small></div><nav class="lex-viz">'
                 + (f'<a href="{BASE}{ant["id"]}/">‹ {e(ant["nome"])}</a>' if ant else f'<a href="{BASE}">‹ Todos os temas</a>')
                 + (f'<a href="{BASE}{pro["id"]}/">{e(pro["nome"])} ›</a>' if pro else f'<a href="{BASE}">Todos os temas ›</a>')
                 + '</nav><p class="fonte">As respostas são citações da Bíblia Livre e das obras indicadas; o Sola só escolheu, ordenou e '
                 'escreveu as perguntas. As obras estão em tradução automática, feita a partir do inglês. “…” e “[…]” marcam cortes; o link '
                 'leva ao texto inteiro. Encontrou um erro? Escreva para '
                 '<a href="mailto:projetosolabiblia@gmail.com">projetosolabiblia@gmail.com</a>.</p></article>' + ENVIAR_JS)
        seo = cabeca_seo(site + caminho, p["titulo"], p["resumo"], "article", [("Sola", "/"), ("Lutas e consolo", BASE), (p["nome"], caminho)])
        urls.append(gravar(caminho, f'{p["titulo"]} | Sola', cortar(p["resumo"]), corpo, seo))
    itens = "".join(f'<li><a href="{BASE}{p["id"]}/"><b>{e(p["nome"])}</b><span>{e(p["chamada"])}</span></a></li>' for p in estudos)
    corpo = (f'<div class="pl"><header class="pl-cabeca"><h1>{TITULO}</h1><p class="pl-resumo">Perguntas que a gente faz hoje, respondidas pela '
             'Escritura e por quem passou por elas antes de nós: Agostinho, Calvino, Spurgeon e os catecismos da Reforma.</p></header>'
             f'<ul class="pl-lista es-lista">{itens}</ul></div>')
    urls.insert(0, gravar(BASE, f"{TITULO} | Sola", DESC, corpo,
                          cabeca_seo(site + BASE, TITULO, DESC, "website", [("Sola", "/"), ("Lutas e consolo", BASE)])))
    return urls
