"""Páginas "Palavras da Bíblia" (/palavras/ e /palavras/<id>/): o que significam palavras como amém, Emanuel e Messias, a
partir de data/significados/palavras.json. É o conteúdo dos vídeos de quarta ("palavra da semana"), para quem viu o vídeo
ou procurou "o que significa amém" no Google ter onde ler, com o original, os versículos, Calvino e os catecismos.

Todo trecho citado é conferido: o da Bíblia tem de estar na Bíblia Livre, o de Calvino no comentário daquele versículo e o
dos catecismos na resposta. Se não estiver, o gerador para com erro. Também grava data/significados/indice.json
({strong: [id, título]}), que o cartão do léxico do app usa, e devolve o mesmo índice para as páginas de /lexico/.

Blocos do corpo: ["h", título], ["p", texto], ["v", ref, trecho?], ["c", ref, trecho] (Calvino), ["d", documento, pergunta,
trecho] (catecismo). No texto: [GEN 15:6] vira link, <aman|H539> leva ao léxico, {H2617}, {H2617:PSA:136} = quantas vezes.

Chamado pelo gerar_paginas.py (não rode sozinho). As imagens de compartilhar (og.png) são do ferramentas/fotos_palavras.cjs."""
import json, re
from html import escape as e

from paginas_confissoes import TOPO_NEUTRO
from paginas_lexico import url_de
from paginas_pais import ESTILO_PAIS
from paginas_versiculos import pagina_versiculo
from traducao import TRAD

BASE = "/palavras/"
DESC = ("O que significam as palavras da Bíblia: amém, Emanuel, Messias, Belém e outras, explicadas a partir do hebraico e do "
        "grego, com os versículos em que aparecem.")
RE_REF = re.compile(r"\[([1-3A-Z]{3}) (\d+):(\d+)(?:-(\d+))?\]")
ESTILO = ESTILO_PAIS + """<style>
.pl{max-width:42rem;margin:0 auto}
.pl-cabeca{text-align:center;padding:1.6rem 0 1.4rem}
.pl-original{display:block;font:400 clamp(4.2rem,19vw,6.6rem)/1.15 var(--escritura);color:var(--rubrica)}
.pl-som{margin:.1rem 0 1.1rem;font:italic 400 1.1rem var(--escritura);color:var(--suave)}
.pl-cabeca h1{margin:0 0 .7rem;font:600 clamp(2rem,7.6vw,2.9rem)/1.1 var(--titulo);text-wrap:balance}
.pl .pl-resumo{margin:0 auto;max-width:34rem;font:400 1.24rem/1.55 var(--escritura);color:var(--tinta);text-wrap:pretty}
.pl-pecas{display:flex;justify-content:center;gap:.6rem;margin:1.6rem 0 .4rem;padding:0;list-style:none}
.pl-pecas li{flex:1 1 0;min-width:0;max-width:12.5rem;padding:.8rem .5rem .75rem;border-top:2px solid var(--ouro);background:var(--painel);text-align:center}
.pl-pecas b{display:block;font:400 1.75rem/1.3 var(--escritura);color:var(--tinta)}
.pl-pecas b.pt{font-size:1.25rem;line-height:1.82}
.pl-pecas i{display:block;font:italic 400 .95rem/1.3 var(--escritura);color:var(--suave)}
.pl-pecas span{display:block;margin-top:.2rem;font:500 .84rem/1.35 var(--ui);color:var(--tinta-2);text-wrap:balance}
.pl-legenda{margin:.5rem 0 0;text-align:center;font:400 .84rem/1.4 var(--ui);color:var(--suave)}
.pl-corpo{margin-top:2.2rem}
.pl-corpo p{margin:0 0 1rem;font:400 1.17rem/1.7 var(--escritura);color:var(--tinta);text-wrap:pretty}
.pl-corpo h2{margin:2.3rem 0 .7rem;font:600 1.6rem/1.2 var(--titulo);color:var(--tinta);text-wrap:balance;border:0;padding:0;font-variant-numeric:lining-nums}
.pl-corpo p a,.pl-cit a{color:var(--rubrica);text-decoration:none}
.pl-corpo p a{text-decoration:underline;text-decoration-color:var(--ouro);text-underline-offset:.18em}
.pl-cit{margin:0 0 1.3rem;padding:.1rem 0 .1rem 1.1rem;border-left:3px solid var(--ouro)}
.pl-cit p{margin:0;font-size:1.2rem;line-height:1.6}
.pl-cit cite{display:block;margin-top:.35rem;font:600 .84rem/1.4 var(--ui);font-style:normal}
.pl-cit.de-calvino{border-left-color:var(--borda)}
.pl-cit.de-calvino p{font-style:italic}
.pl-ler{list-style:none;margin:0;padding:0}
.pl-ler li{border-top:1px solid var(--borda)}
.pl-ler li:last-child{border-bottom:1px solid var(--borda)}
.pl-ler a{display:flex;flex-wrap:wrap;gap:.1rem .8rem;align-items:baseline;padding:.75rem .1rem;color:var(--tinta);text-decoration:none}
.pl-ler b{flex:0 0 8.2rem;font:600 .95rem/1.4 var(--ui);color:var(--rubrica)}
.pl-ler span{flex:1 1 14rem;font:400 1.05rem/1.45 var(--escritura)}
.pl-ler a:hover span{text-decoration:underline;text-decoration-color:var(--ouro);text-underline-offset:.18em}
.pl-enviar{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:.6rem 1rem;margin:2.2rem 0 0;text-align:center}
.pl-enviar button{padding:.75rem 1.4rem;border:0;border-radius:999px;background:var(--rubrica);color:#fff;font:600 .98rem/1.2 var(--ui);cursor:pointer}
[data-tema="escuro"] .pl-enviar button{color:#171613}
.pl-enviar small{font:400 .88rem/1.4 var(--ui);color:var(--suave)}
.pl-lista{list-style:none;margin:1.6rem 0 0;padding:0}
.pl-lista li{border-top:1px solid var(--borda)}
.pl-lista li:last-child{border-bottom:1px solid var(--borda)}
.pl-lista a{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:.1rem 1rem;align-items:center;padding:1.05rem .2rem;color:var(--tinta);text-decoration:none}
.pl-lista b{font:600 1.6rem/1.15 var(--titulo)}
.pl-lista span{font:400 1.05rem/1.45 var(--escritura);color:var(--tinta-2)}
.pl-lista i{grid-column:2;grid-row:1/3;font:400 2.3rem/1.2 var(--escritura);color:var(--rubrica);white-space:nowrap}
.pl-lista a:hover b{color:var(--rubrica)}
@media (max-width:420px){.pl-lista i{font-size:1.8rem}.pl-pecas{gap:.4rem}.pl-pecas b{font-size:1.5rem}.pl-pecas b.pt{font-size:1.05rem;line-height:1.95}}
</style>"""
ENVIAR_JS = """<script>(function(){var b=document.getElementById("plEnviar"),a=document.getElementById("plAviso");if(!b)return;
b.onclick=function(){var d={title:document.querySelector("h1").textContent,text:b.dataset.t,url:location.origin+location.pathname};
if(window.SolaContar)SolaContar("ferr:enviar");
if(navigator.share){navigator.share(d).catch(function(){});return}
navigator.clipboard.writeText(d.text+" "+d.url).then(function(){a.textContent="Texto e link copiados."},function(){a.textContent=d.url})}})()</script>"""


def gerar(raiz, site, livros, slug_livro, cortar, cabeca_seo, css):
    pasta = raiz / "data" / "significados"
    palavras = json.loads((pasta / "palavras.json").read_text(encoding="utf-8"))
    info = {b["id"]: b for b in livros}
    guardado = {}

    def ler(caminho):
        if caminho not in guardado:
            guardado[caminho] = json.loads((raiz / "data" / caminho).read_text(encoding="utf-8"))
        return guardado[caminho]

    def partes(ref):
        m = re.fullmatch(r"([1-3A-Z]{3}) (\d+):(\d+)(?:-(\d+))?", ref)
        if not m:
            raise SystemExit(f"palavras: referência inválida: {ref}")
        return m[1], int(m[2]), int(m[3]), int(m[4] or m[3])

    def nome_ref(ref):
        l, c, a, b = partes(ref)
        return f'{info[l]["pt"]} {c}:{a}' + (f"-{b}" if b > a else "")

    def url_ref(ref):
        l, c, a, _ = partes(ref)
        return f'/biblia/{slug_livro(info[l]["pt"])}/{c}/#v{a}'

    def texto(ref, trecho):
        l, c, a, b = partes(ref)
        cap = ler(f"bibles/{TRAD}/{l}.json")[c - 1]
        inteiro = " ".join(cap[v - 1] for v in range(a, b + 1))
        if trecho and trecho not in inteiro:
            raise SystemExit(f"palavras: o trecho “{trecho}” não está em {ref}: {inteiro}")
        return trecho or inteiro

    def calvino(ref, trecho):
        l, c, v, _ = partes(ref)
        if trecho not in ler(f"commentaries/calvin/pt/{l}/{c}.json").get(str(v), ""):
            raise SystemExit(f"palavras: o trecho “{trecho}” não está no Calvino de {ref}")
        return trecho

    def vezes(strong, livro=None, cap=None):
        if livro:
            return (raiz / "data" / "interlinear" / livro / f"{cap}.json").read_text(encoding="utf-8").count(f'"{strong}"')
        if "vezes" not in guardado:
            soma = dict.fromkeys(re.findall(r"\{([GH]\d+)\}", json.dumps(palavras)), 0)
            for arq in (raiz / "data" / "interlinear").glob("*/*.json"):
                bruto = arq.read_text(encoding="utf-8")
                for s in soma:
                    soma[s] += bruto.count(f'"{s}"')
            guardado["vezes"] = soma
        return guardado["vezes"][strong]

    def em_linha(t):
        t = re.sub(r"\{([GH]\d+):(\w{3}):(\d+)\}", lambda m: str(vezes(m[1], m[2], m[3])), t)
        t = re.sub(r"\{([GH]\d+)\}", lambda m: str(vezes(m[1])), t)
        t = re.sub(r"<([^|<>]+)\|([GH]\d+)>", lambda m: f'<a href="{url_de(m[2])}"><i>{m[1]}</i></a>', t)
        return RE_REF.sub(lambda m: f'<a href="{url_ref(m[0][1:-1])}">{nome_ref(m[0][1:-1])}</a>', t)

    def bloco(p, b):
        tipo = b[0]
        if tipo == "h":
            return f"<h2>{e(b[1])}</h2>"
        if tipo == "p":
            return f"<p>{em_linha(b[1])}</p>"
        if tipo == "v":
            t = texto(b[1], b[2] if len(b) > 2 else "")
            return f'<blockquote class="pl-cit"><p>{e(t)}</p><cite><a href="{url_ref(b[1])}">{nome_ref(b[1])}</a></cite></blockquote>'
        if tipo == "c":
            t = calvino(b[1], b[2])
            t = t if t[0].isupper() else "… " + t
            t = t if t[-1] in ".!?" else t + "…"
            return (f'<blockquote class="pl-cit de-calvino"><p>{e(t)}</p><cite><a href="{url_ref(b[1])}">João Calvino, em '
                    f'{nome_ref(b[1])}</a></cite></blockquote>')
        if tipo == "d":
            doc = ler(f"confissoes/{b[1]}.json")
            resposta = re.sub(r"\s?\[\d+\]", "", next(i["r"] for i in doc["itens"] if str(i["n"]) == str(b[2])))
            if b[3] not in resposta:
                raise SystemExit(f"palavras: o trecho “{b[3]}” não está em {b[1]} {b[2]}: {resposta}")
            t = b[3] if b[3][-1] in ".!?" else b[3] + "…"
            return (f'<blockquote class="pl-cit"><p>{e(t)}</p><cite><a href="/confissoes/{b[1]}/{b[2]}/">Catecismo de Heidelberg, '
                    f'pergunta {b[2]}</a></cite></blockquote>')
        raise SystemExit(f"palavras: bloco desconhecido em {p['id']}: {tipo}")

    def gravar(caminho, titulo, desc, corpo, seo):
        arq = raiz / caminho.strip("/") / "index.html"
        arq.parent.mkdir(parents=True, exist_ok=True)
        arq.write_text(pagina_versiculo(titulo, desc, css, corpo, seo, ESTILO, TOPO_NEUTRO, "cf-pag"), encoding="utf-8")
        return site + caminho

    urls, indice = [], {}
    ordem = sorted(palavras, key=lambda p: p["data"], reverse=True)      # a mais nova primeiro
    for i, p in enumerate(ordem):
        caminho = f"{BASE}{p['id']}/"
        for s in p["strong"]:
            indice[s] = [p["id"], p["titulo"]]
        hebraico = lambda t: ' lang="he" dir="rtl"' if re.search("[\u0590-\u05ff]", t) else (' lang="grc"' if re.search("[\u0370-\u03ff\u1f00-\u1fff]", t) else ' class="pt"')
        pecas = "".join(f'<li><b{hebraico(o)}>{e(o)}</b>' + (f"<i>{e(s)}</i>" if s else "") + f"<span>{e(q)}</span></li>"
                        for o, s, q in p["pecas"])
        ler_mais = [(url_ref(r), nome_ref(r), t) for r, t in p["ler"]] + [tuple(x) for x in p.get("mais", [])]
        for s in p["strong"]:
            lema = ler(f"strongs/{s[0]}.json")[s]["lemma"]
            ler_mais.append((url_de(s), f"Léxico {s}", f"{lema}, com todos os versículos em que aparece"))
        lista = "".join(f'<li><a href="{u}"><b>{e(a)}</b><span>{e(t)}</span></a></li>' for u, a, t in ler_mais)
        ant, pro = (ordem[i - 1] if i else None), (ordem[i + 1] if i + 1 < len(ordem) else None)
        corpo = (f'<article class="pl"><header class="pl-cabeca"><span class="pl-original" lang="{p["lingua"]}"'
                 f'{" dir=rtl" if p["lingua"] == "he" else ""}>{e(p["original"])}</span>'
                 f'<p class="pl-som">{e(p["som"])}, em {e(p["idioma"])}</p><h1>{e(p["titulo"])}</h1>'
                 f'<p class="pl-resumo">{e(p["resumo"])}</p></header>'
                 f'<ul class="pl-pecas">{pecas}</ul>' + (f'<p class="pl-legenda">{e(p["legenda"])}</p>' if p.get("legenda") else "") +
                 f'<div class="pl-corpo">{"".join(bloco(p, b) for b in p["corpo"])}<h2>Para ler no Sola</h2>'
                 f'<ul class="pl-ler">{lista}</ul></div>'
                 f'<div class="pl-enviar"><button type="button" id="plEnviar" data-t="{e(p["resumo"])}">Enviar para alguém</button>'
                 '<small id="plAviso" role="status"></small></div>'
                 '<nav class="lex-viz">' + (f'<a href="{BASE}{ant["id"]}/">‹ {e(ant["nome"])}</a>' if ant else f'<a href="{BASE}">‹ Todas as palavras</a>')
                 + (f'<a href="{BASE}{pro["id"]}/">{e(pro["nome"])} ›</a>' if pro else f'<a href="{BASE}">Todas as palavras ›</a>') + "</nav>"
                 '<p class="fonte">Texto do Sola, a partir do léxico de Strong, do interlinear (STEPBible, CC BY), da Bíblia Livre e dos '
                 'comentários de João Calvino, em tradução automática. Encontrou um erro? Escreva para '
                 '<a href="mailto:projetosolabiblia@gmail.com">projetosolabiblia@gmail.com</a>.</p></article>' + ENVIAR_JS)
        titulo = f'{p["titulo"]} | Sola'
        seo = cabeca_seo(site + caminho, p["titulo"], p["resumo"], "article", [("Sola", "/"), ("Palavras", BASE), (p["nome"], caminho)])
        if (raiz / caminho.strip("/") / "og.png").exists():
            seo = seo.replace("/og.png", f"{caminho}og.png")
        urls.append(gravar(caminho, titulo, cortar(p["resumo"]), corpo, seo))
    itens = "".join(f'<li><a href="{BASE}{p["id"]}/"><b>{e(p["nome"])}</b><i lang="{p["lingua"]}"'
                    f'{" dir=rtl" if p["lingua"] == "he" else ""}>{e(p["original"])}</i><span>{e(p["chamada"])}</span></a></li>' for p in ordem)
    corpo = ('<div class="pl"><header class="pl-cabeca"><h1>Palavras da Bíblia</h1><p class="pl-resumo">O que elas queriam dizer em '
             'hebraico e em grego, e o que muda na leitura quando a gente sabe. Uma palavra nova por semana.</p></header>'
             f'<ul class="pl-lista">{itens}</ul>'
             '<p class="fonte">São as palavras dos vídeos de quarta-feira do <a href="https://www.instagram.com/projetosolabiblia/">'
             '@projetosolabiblia</a>. Para procurar qualquer outra, use o <a href="/lexico/">léxico</a>, com as 14.197 palavras do '
             'hebraico e do grego.</p></div>')
    urls.insert(0, gravar(BASE, "Palavras da Bíblia: o que significam | Sola", DESC, corpo,
                          cabeca_seo(site + BASE, "Palavras da Bíblia: o que significam", DESC, "website", [("Sola", "/"), ("Palavras", BASE)])))
    (pasta / "indice.json").write_text(json.dumps(indice, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    return urls

