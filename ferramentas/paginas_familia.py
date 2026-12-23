"""Páginas estáticas das leituras em família (data/familia/, importadas por ferramentas/devocionais.py): /familia/ e uma
página por dia do ano (/familia/novembro/28/) com a promessa do dia de Spurgeon ("Talão de cheques do banco da fé",
1888) e o "Luz diária" (Bagster, 1875: só versículos, no texto da Bíblia Livre). Chamado pelo gerar_paginas.py; o visual
e o topo são os de /confissoes/ (ESTILO_PAIS do paginas_pais.py). Também grava data/familia/dias.json, o resumo de cada
dia que o cartão "Leitura diária" da página inicial do app usa."""
import datetime, json, re, shutil
from html import escape as e

from contexto import caixa, linha

from paginas_confissoes import TOPO_NEUTRO
from paginas_pais import ESTILO_PAIS
from paginas_confissoes import OUVIR
from paginas_versiculos import pagina_versiculo
from traducao import TEXTO_PT

MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro",
         "dezembro"]
SLUG_MES = ["janeiro", "fevereiro", "marco", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro",
            "novembro", "dezembro"]
DESC = ("Para ler todo dia, sozinho ou em família: uma promessa da Bíblia com um comentário curto de Spurgeon e o “Luz diária”, só "
        "versículos da Escritura juntos por assunto. Clássicos em domínio público, gratuitos e sem anúncios.")
ESTILO_FAMILIA = ESTILO_PAIS + """<style>
.fa-bloco{margin:1.4rem 0 1.8rem}
.fa-bloco > h2{font:600 .78rem/1.2 var(--ui);letter-spacing:.16em;text-transform:uppercase;color:var(--rubrica);margin:0 0 .5rem}
.fa-tit{font:600 1.7rem/1.15 var(--titulo);margin:0 0 .7rem}
.fa-verso{margin:0 0 1rem;padding:.9rem 1.1rem;border-left:3px solid var(--ouro);background:var(--painel);border-radius:0 .5rem .5rem 0}
.fa-verso p{margin:0;font:italic 400 1.12rem/1.6 var(--escritura)}
.fa-verso a,.fa-ref{display:inline-block;margin-top:.4rem;font:600 .82rem/1.3 var(--ui);color:var(--rubrica);text-decoration:none}
.fa-luz p{margin:0 0 .9rem;font:400 1.08rem/1.65 var(--escritura)}
.fa-luz .fa-ref{margin:0 .1rem 0 .35rem;font-size:.74rem;color:var(--suave);white-space:nowrap}
.fa-lema{font:italic 400 1.25rem/1.5 var(--escritura)!important;color:var(--tinta)}
.fa-falta{padding:.8rem 1rem;border:1px dashed var(--borda);border-radius:.5rem;color:var(--suave);font-size:.95rem}
.fa-dica{margin:1.6rem 0 0;padding:.9rem 1.1rem;border-radius:.6rem;background:var(--hover);font:400 .95rem/1.55 var(--ui);color:var(--tinta-2)}
.fa-hoje{display:inline-flex;align-items:center;gap:.4rem;margin-top:1rem;padding:.6rem 1.1rem;border-radius:999px;
  background:var(--ouro);color:#1D1B18;font:700 .95rem/1 var(--ui);text-decoration:none}
.fa-meses{display:grid;grid-template-columns:repeat(auto-fill,minmax(15rem,1fr));gap:1rem;margin:1.4rem 0}
.fa-mes{border:1px solid var(--borda);border-radius:.6rem;padding:.8rem .9rem}
.fa-mes h3{margin:0 0 .5rem;font:600 1.15rem var(--titulo);text-transform:capitalize}
.fa-mes div{display:grid;grid-template-columns:repeat(7,1fr);gap:.25rem}
.fa-mes a{display:grid;place-items:center;height:1.9rem;border-radius:.35rem;font:500 .82rem var(--ui);color:var(--tinta);
  text-decoration:none;background:var(--hover)}
.fa-mes a.sem{opacity:.55}
.fa-mes a:hover{background:var(--ouro);color:#1D1B18}
</style>"""
HOJE_JS = """<script>(function(){var d=new Date(),m=["janeiro","fevereiro","marco","abril","maio","junho","julho","agosto",
"setembro","outubro","novembro","dezembro"][d.getMonth()],a=document.getElementById("faHoje");
if(a)a.href="/familia/"+m+"/"+d.getDate()+"/";})();</script>"""


# o título do salmo vem no começo do v. 1 da Bíblia Livre ("Salmo de Davi, para o regente…: Tem misericórdia…") e o Sl 119 abre cada
# estrofe com a letra hebraica; na leitura do dia fica só o texto (a mesma regra do semTituloSalmo do app.js)
TITULO_SALMO = re.compile(r"(salmo|c[âa]ntico|can[çc][ãa]o|ora[çc][ãa]o|instru[çc][ãa]o|masquil|mict|regente|davi|asafe|cor[ée]|salom[ãa]o|mois[ée]s|hem[ãa]|et[ãa]|instrumento|sigai|neginote|gitite|seminite|alamote|degraus|louvor|memorial|s[áa]bado)", re.I)


def sem_titulo_salmo(l, c, v, t):
    if l != "PSA" or not t:
        return t
    if c == 119 and v % 8 == 1:
        return re.sub(r"^[^\s:]{2,12}:\s*", "", t)
    m = re.match(r"([^:]{3,400}?):\s*(?=\S)", t) if v == 1 else None
    return t[m.end():] if m and TITULO_SALMO.search(m.group(1)) else t


def gerar(raiz, site, livros, slug_livro, cortar, cabeca_seo, css):
    pasta = raiz / "data" / "familia"
    if not (pasta / "spurgeon.json").exists():
        return []
    sp = {d["d"]: d for d in json.loads((pasta / "spurgeon.json").read_text(encoding="utf-8"))["dias"]}
    luz = {d["d"]: d for d in json.loads((pasta / "luz-diaria.json").read_text(encoding="utf-8"))["dias"]}
    for s in sp.values():
        s["verso"] = sem_titulo_salmo(*s["refs"][0][:3], s["verso"]) if s.get("refs") else s["verso"]
    info = {b["id"]: b for b in livros}
    biblia = {}

    def texto(l, c, a, b):
        if l not in biblia:
            biblia[l] = json.loads((TEXTO_PT / f"{l}.json").read_text(encoding="utf-8"))
        cap = biblia[l][c - 1]
        return " ".join(sem_titulo_salmo(l, c, v, cap[v - 1]) for v in range(a, b + 1) if v <= len(cap) and cap[v - 1])

    def rotulo(r):
        l, c, a, b = r[:4]
        return f"{info[l]['pt']} {c}:{a}{f'-{b}' if b != a else ''}"

    def link(r, classe=""):
        l, c, a = r[:3]
        return (f'<a{f" class={chr(34)}{classe}{chr(34)}" if classe else ""} '
                f'href="/biblia/{slug_livro(info[l]["pt"])}/{c}/{a}/">{e(rotulo(r))}</a>')

    if (raiz / "familia").is_dir():
        shutil.rmtree(raiz / "familia")
    urls, resumo = [], {}
    dias = [datetime.date(2024, 1, 1) + datetime.timedelta(days=i) for i in range(366)]

    def caminho(dt):
        return f"/familia/{SLUG_MES[dt.month - 1]}/{dt.day}/"

    def gravar(cam, titulo, desc, corpo, migalhas):
        seo = cabeca_seo(site + cam, titulo.split(" | ")[0], desc, "article", migalhas).replace("/og.png", "/og-confissoes.png")
        arq = raiz / cam.strip("/") / "index.html"
        arq.parent.mkdir(parents=True, exist_ok=True)
        arq.write_text(pagina_versiculo(titulo, desc, css, corpo, seo, ESTILO_FAMILIA + OUVIR, TOPO_NEUTRO, "cf-pag"), encoding="utf-8")
        urls.append(site + cam)

    for i, dt in enumerate(dias):
        d, data = dt.strftime("%m-%d"), f"{dt.day} de {MESES[dt.month - 1]}"
        s, lz = sp.get(d), luz.get(d)
        blocos = []
        if s and s.get("pt"):
            blocos.append(
                f'<section class="fa-bloco"><h2>Promessa do dia · Spurgeon</h2><h3 class="fa-tit">{e(s["titulo"])}</h3>'
                f'<blockquote class="fa-verso"><p>“{e(s["verso"])}”</p>{" · ".join(link(r) for r in s["refs"])}</blockquote>'
                + "".join(f'<p class="cf-texto">{e(p)}</p>' for p in s["pt"].split("\n\n")) +
                f'<details class="acv-original"><summary>Texto original (inglês, 1888)</summary><p><b>{e(s["titulo_en"])}</b></p>'
                f'<p><i>{e(s["verso_en"])}</i></p>' + "".join(f"<p>{e(p)}</p>" for p in s["en"].split("\n\n")) +
                "</details></section>")
        elif s:
            blocos.append(
                f'<section class="fa-bloco"><h2>Promessa do dia · Spurgeon</h2>'
                f'<blockquote class="fa-verso"><p>“{e(s["verso"])}”</p>{" · ".join(link(r) for r in s["refs"])}</blockquote>'
                '<p class="fa-falta">O comentário de Spurgeon para este dia ainda está em tradução.</p></section>')
        if lz:
            pars = []
            for j, g in enumerate(lz["grupos"]):
                if j:                                     # o versículo-tema às vezes volta no começo do texto
                    g = [r for r in g if r != lz["grupos"][0][0]]
                    if not g:
                        continue
                partes = " ".join(f'{e(texto(*r[:4]))}{link(r, "fa-ref")}' for r in g)
                pars.append(f'<p{" class=" + chr(34) + "fa-lema" + chr(34) if j == 0 else ""}>{partes}</p>')
            blocos.append('<section class="fa-bloco fa-luz"><h2>Luz diária · só a Escritura</h2>' + "".join(pars) + "</section>")
        ant, pro = dias[i - 1] if i else dias[-1], dias[(i + 1) % len(dias)]
        nav = (f'<nav class="lex-viz"><span>‹ <a href="{caminho(ant)}">{ant.day} de {MESES[ant.month - 1]}</a></span>'
               f'<span><a href="{caminho(pro)}">{pro.day} de {MESES[pro.month - 1]}</a> ›</span></nav>')
        fonte = ('<p class="fonte">C. H. Spurgeon, <i>Faith’s Checkbook</i> (1888), e <i>Daily Light on the Daily Path</i> '
                 '(Samuel Bagster, 1875), em domínio público. Versículos da Bíblia Livre; tradução do comentário de Spurgeon '
                 'feita pelo Sola com IA (pode conter imprecisões).</p>')
        dica = ('<p class="fa-dica">Com a família: leiam a promessa e os versículos em voz alta, conversem sobre uma frase que '
                'chamou a atenção de cada um e terminem orando juntos.</p>')
        corpo = (f'<p class="lex-sobre"><a href="/familia/">Leitura diária</a></p><h1>{data}</h1>'
                 + linha("familia", "/familia/") + "".join(blocos) + dica + nav + fonte)
        tit = f"{s['titulo']} — " if s and s.get("titulo") and s.get("pt") else ""
        desc = cortar(f"{data}: " + (f"{s['titulo']}. “{s['verso']}”" if s and s.get("pt") else
                                      (f"“{s['verso']}”" if s else "Leitura diária.")), 158)
        gravar(caminho(dt), f"{tit}{data} — leitura diária | Sola", desc, corpo,
               [("Sola", "/"), ("Leitura diária", "/familia/"), (data, caminho(dt))])
        lema = lz["grupos"][0][0] if lz else None
        resumo[d] = [s.get("titulo", "") if s and s.get("pt") else "", " · ".join(rotulo(r) for r in s["refs"]) if s else "",
                     cortar(s["verso"], 260) if s else "", rotulo(lema) if lema else "",
                     cortar(texto(*lema[:4]), 260) if lema else ""]

    meses = []
    for m in range(12):
        dd = [dt for dt in dias if dt.month == m + 1]
        cel = "".join(f'<a href="{caminho(dt)}"{"" if sp.get(dt.strftime("%m-%d"), {}).get("pt") else " class=" + chr(34) + "sem" + chr(34)}'
                      f'>{dt.day}</a>' for dt in dd)
        meses.append(f'<section class="fa-mes"><h3>{MESES[m]}</h3><div>{cel}</div></section>')
    feitos = sum(1 for x in sp.values() if x.get("pt"))
    corpo = ('<header class="cf-heroi"><p class="lex-sobre">Devocional</p><h1>Leitura <em>diária</em></h1>'
             f'<p class="cf-sub">{e(DESC)}</p><a class="fa-hoje" id="faHoje" href="/familia/">Leitura de hoje ›</a></header>' + caixa("familia") +
             '<div class="cf-cartoes"><div class="cf-cartao"><div class="cf-cab"><h3>Promessa do dia</h3><span class="cf-ano">1888</span>'
             '</div><p>C. H. Spurgeon, “Talão de cheques do banco da fé”: para cada dia, uma promessa da Bíblia e um comentário '
             'curto e caloroso, para ler em voz alta em uns três minutos.</p>'
             f'<span class="cf-ler">{feitos} de 366 dias traduzidos</span></div>'
             '<div class="cf-cartao"><div class="cf-cab"><h3>Luz diária</h3><span class="cf-ano">1875</span></div>'
             '<p>Samuel Bagster: um versículo-tema e outros versículos juntos pelo mesmo assunto, sem comentário — só a '
             'Escritura, no texto da Bíblia Livre.</p><span class="cf-ler">366 dias</span></div></div>'
             f'<h2 class="cf-n">O ano inteiro</h2><div class="fa-meses">{"".join(meses)}</div>'
             '<p class="fonte">Os dias mais claros ainda esperam a tradução do comentário de Spurgeon; o “Luz diária” está '
             'completo.</p>' + HOJE_JS)
    gravar("/familia/", "Leitura diária — devocional | Sola", DESC, corpo,
           [("Sola", "/"), ("Leitura diária", "/familia/")])
    (pasta / "dias.json").write_text(json.dumps(resumo, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    return urls
