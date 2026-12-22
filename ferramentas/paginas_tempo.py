"""Página estática da linha do tempo (/linha-do-tempo/), a partir de data/timeline.json: as duas partes (na Bíblia e
na história da Igreja), cada era com os seus acontecimentos, as referências bíblicas como links para os capítulos e os
acontecimentos com página no Sola (campo "u") como links para ela. No app, a mesma linha do tempo abre no painel
(montarTempo); esta página existe para o Google achar e para mandar o link a alguém.

Chamado pelo gerar_paginas.py (não rode sozinho)."""
import json, re
from html import escape as e

from paginas_confissoes import TOPO_NEUTRO
from paginas_pais import ESTILO_PAIS
from paginas_versiculos import pagina_versiculo

CAMINHO = "/linha-do-tempo/"
DESC = ("A linha do tempo da Bíblia e da história da Igreja: da criação aos apóstolos, e dos Pais da Igreja à Reforma, às "
        "confissões e ao evangelho no Brasil até 1900, com os capítulos da Bíblia e as obras do Sola.")
ESTILO_TEMPO = ESTILO_PAIS + """<style>
.lt-saltos{display:flex;flex-wrap:wrap;gap:.45rem;margin:0 0 1.4rem}
.lt-saltos a{padding:.4rem .8rem;border:1px solid var(--borda);border-radius:999px;background:var(--painel);color:var(--tinta-2);
  font:600 .8rem/1.2 var(--ui);text-decoration:none}
.lt-saltos a:hover{border-color:var(--rubrica);color:var(--rubrica)}
.lt-secao{font:600 .78rem var(--ui);letter-spacing:.12em;text-transform:uppercase;color:var(--suave);margin:2.4rem 0 .2rem;
  padding-top:1rem;border-top:1px solid var(--fio);scroll-margin-top:4.5rem}
.lt-era{font:600 1.45rem/1.3 var(--titulo,"Cormorant Garamond",serif);color:var(--rubrica);margin:1.6rem 0 .5rem;scroll-margin-top:4.5rem}
.lt-eventos{list-style:none;margin:0;padding:0}
.lt-eventos li{display:flex;gap:1rem;padding:.55rem 0 .55rem 1.1rem;border-left:1px solid var(--fio);margin-left:.35rem;position:relative}
.lt-eventos li::before{content:"";position:absolute;left:-.25rem;top:1rem;width:.45rem;height:.45rem;border-radius:50%;background:var(--rubrica)}
.lt-data{flex:0 0 7.4rem;font:600 .74rem/1.5 var(--ui);letter-spacing:.03em;color:var(--suave);padding-top:.2rem}
.lt-corpo{font:400 1.06rem/1.6 var(--escritura);color:var(--tinta)}
.lt-corpo a.lt-pag{color:var(--tinta);text-decoration:underline;text-decoration-color:var(--ouro);text-underline-offset:.18em;
  text-decoration-thickness:1.5px}
.lt-corpo a.lt-pag:hover{color:var(--rubrica)}
.lt-refs{display:block;margin-top:.1rem;font:500 .82rem/1.5 var(--ui)}
.lt-refs a{color:var(--rubrica);text-decoration:none}
.lt-refs a:hover{text-decoration:underline}
@media (max-width:560px){.lt-eventos li{flex-direction:column;gap:.1rem}.lt-data{flex:none}}
</style>"""


def gerar(raiz, site, livros, slug_livro, cortar, cabeca_seo, css):
    dados = json.loads((raiz / "data" / "timeline.json").read_text(encoding="utf-8"))
    info = {b["id"]: b for b in livros}

    def ref(l, c):
        return f'<a href="/biblia/{slug_livro(info[l]["pt"])}/{c}/">{e(info[l]["pt"])} {c}</a>'

    eras = dados["eras"]
    secoes = [i for i, era in enumerate(eras) if era.get("secao")]
    saltos = "".join(f'<a href="#{"igreja" if eras[i].get("igreja") else "biblia"}">{e(eras[i]["secao"])}</a>' for i in secoes)
    corpo, n_eventos = [], 0
    for i, era in enumerate(eras):
        if era.get("secao"):
            corpo.append(f'<h2 class="lt-secao" id="{"igreja" if era.get("igreja") else "biblia"}">{e(era["secao"])}</h2>')
        ancora = re.sub(r"[^a-z0-9]+", "-", slug_livro(era["nome"].split(" (")[0])).strip("-")
        itens = []
        for ev in era["eventos"]:
            n_eventos += 1
            titulo = f'<a class="lt-pag" href="{ev["u"]}">{e(ev["t"])}</a>' if ev.get("u") else e(ev["t"])
            refs = ", ".join(ref(l, c) for l, c in ev.get("r", []))
            data = "" if ev["d"] == "—" else e(ev["d"])
            itens.append(f'<li><span class="lt-data">{data}</span><span class="lt-corpo">{titulo}'
                         + (f'<span class="lt-refs">{refs}</span>' if refs else "") + "</span></li>")
        corpo.append(f'<h3 class="lt-era" id="{ancora}">{e(era["nome"])}</h3><ol class="lt-eventos">{"".join(itens)}</ol>')
    heroi = (f'<header class="cf-heroi"><p class="lex-sobre">Da criação a 1900</p><h1>Linha do <em>tempo</em></h1>'
             f'<p class="cf-sub">{e(DESC)}</p><div class="cf-meta"><span>{len(eras)} eras</span><span>{n_eventos} acontecimentos</span>'
             f'</div></header>')
    rodape = ('<p class="fonte">Datas aproximadas (“c.”) seguem a cronologia mais usada nas bíblias de estudo; algumas são '
              'debatidas. Linha do tempo do Sola. Também no app, em Estudar › Linha do tempo.</p>')
    html = heroi + f'<nav class="lt-saltos">{saltos}</nav>' + "".join(corpo) + rodape
    seo = cabeca_seo(site + CAMINHO, "Linha do tempo da Bíblia e da história da Igreja", DESC, "article",
                     [("Sola", "/"), ("Linha do tempo", CAMINHO)]).replace("/og.png", "/og-confissoes.png")
    arq = raiz / CAMINHO.strip("/") / "index.html"
    arq.parent.mkdir(parents=True, exist_ok=True)
    arq.write_text(pagina_versiculo("Linha do tempo da Bíblia e da história da Igreja | Sola", DESC, css, html, seo,
                                    ESTILO_TEMPO, TOPO_NEUTRO, "cf-pag"), encoding="utf-8")
    return [site + CAMINHO]
