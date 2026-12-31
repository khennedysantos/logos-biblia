"""Páginas estáticas dos Pais da Igreja (data/pais/<obra>.json, importadas por ferramentas/pais_ccel.py): /pais/, a obra
(/pais/agostinho/confissoes/) e um capítulo por página (/pais/agostinho/confissoes/1/1/), e das
leituras clássicas (data/leituras/, /leituras/<autor>/<obra>/), todas na Sala de leitura (a moldura do paginas_livros.py e o
leitor/). A lista das leituras fica em /livros/ (SECOES), e /leituras/ leva para lá.

Só ganham página os capítulos já traduzidos (todas as seções com "pt"); os outros aparecem no índice da obra como
"em tradução". Os marcadores [n] das citações bíblicas viram números que levam à lista logo abaixo da seção, com o
versículo da Bíblia Livre. Devolve as páginas e o índice inverso (versículo -> onde a obra o cita), usado nas páginas de
versículo ("Nos Pais e clássicos"), e grava o mesmo índice em data/pais/citacoes/<LIVRO>.json ({cap: {v: [[rótulo,
endereço, trecho]]}}), que a Estante do app mostra.

Chamado pelo gerar_paginas.py (não rode sozinho)."""
import json, re, shutil
from html import escape as e

from contexto import caixa, linha
from contexto import CSS as CSS_CONTEXTO
from desenhos_pais import desenho_pais
from paginas_confissoes import ESTILO, OUVIR, TOPO_NEUTRO
from paginas_livros import PPM, TOPO_GERAL, estante_pais, minutos, pagina_sala, tempo, topo_leitura
from paginas_versiculos import pagina_versiculo
from traducao import TEXTO_PT

RE_MARCA = re.compile(r"\s?\[(\d+)\]")
ROMANOS = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV"]
AVISO = ("Texto de domínio público (tradução inglesa do Nicene and Post-Nicene Fathers, 1886); tradução para o português "
         "feita pelo Sola com IA (pode conter imprecisões). As citações bíblicas indicadas são as das notas da edição "
         "inglesa, no texto da Bíblia Livre.")
SOBRE = {"lutero-catecismo-menor": "O pequeno manual de fé de Lutero (1529), em perguntas e respostas simples, para ensinar "
                                  "os Dez Mandamentos, o Credo, o Pai-Nosso e os sacramentos em casa.",
         "lutero-catecismo-maior": "A explicação longa de Lutero aos Dez Mandamentos, ao Credo, ao Pai Nosso e aos sacramentos, para pastores e pais ensinarem a fé em casa.",
         "confissao-de-augsburgo": "A confissão de fé apresentada ao imperador Carlos V em 1530, que resume o que as igrejas "
                                   "da Reforma ensinavam e o que pediam para corrigir.",
         "lutero-galatas": "O comentário de Lutero à carta aos Gálatas (1535), versículo por versículo, sobre a justificação "
                           "pela fé e a liberdade do cristão.",
         "gregorio-nazianzeno-natal": "O sermão de Natal pregado em Constantinopla em 380: “Cristo nasce: glorificai-o!” — "
                                      "a encarnação do Verbo, da criação do homem à manjedoura de Belém.",
         "edwards-pecadores": "Sermão pregado em Enfield, Connecticut, em 8 de julho de 1741, no Grande Despertamento, "
                              "sobre Deuteronômio 32:35: só o beneplácito de Deus segura o pecador sobre o abismo — e a "
                              "porta da misericórdia ainda está aberta.",
         "spurgeon-graca-soberana": "Sermão de 1º de agosto de 1858, sobre Romanos 10:20-21: a graça soberana que salva e a "
                                    "responsabilidade do homem que rejeita, “duas linhas” que se encontram junto ao trono de Deus.",
         "calvino-institutas": "A obra-prima da Reforma: o conhecimento de Deus Criador, de Deus Redentor em Cristo, o modo "
                               "de receber a graça de Cristo pelo Espírito e os meios externos da graça — a Igreja, os "
                               "sacramentos e o governo civil — na edição final de 1559.",
         "calvino-natal": "Sermão pregado em Genebra no domingo, 25 de dezembro de 1552, dia de Natal e de Ceia, sobre Lucas "
                          "2:1-14: a manjedoura, os pastores, o cântico dos anjos e a paz com Deus, de onde vem a alegria.",
         "watson-corpo-de-divindade": "Sermões do puritano Thomas Watson sobre o Breve Catecismo de Westminster, da "
                                      "pergunta 1 à 38: o fim principal do homem, a Escritura, Deus, a queda, o pacto da "
                                      "graça, Cristo e a aplicação da redenção, até a morte e a ressurreição.",
         "spurgeon-encarnacao": "Sermão pregado na New Park Street Chapel, em Londres, em 23 de dezembro de 1855, sobre "
                                "Miqueias 5:2: quem enviou Cristo, aonde veio, para que veio e as suas saídas desde a eternidade.",
         "agostinho-confissoes": "O livro em que Agostinho conta a Deus, em forma de oração, a história da sua vida — a "
                                 "infância, os erros da juventude, os maniqueus, a conversão no jardim de Milão e a morte "
                                 "de Mônica — e depois medita sobre a memória, o tempo e a criação.",
         "clemente-corintios": "A carta da igreja de Roma à igreja de Corinto, dividida por uma revolta contra os "
                               "presbíteros: humildade, ordem e amor, escrita quando ainda vivia quem tinha ouvido os apóstolos.",
         "inacio-cartas": "Escritas a caminho do martírio em Roma: a unidade da igreja, a verdadeira humanidade de Cristo e o "
                          "desejo de ser “trigo de Deus, moído pelos dentes das feras”.",
         "policarpo": "A carta do discípulo de João aos filipenses e o relato do seu martírio: “oitenta e seis anos eu o sirvo, "
                      "e ele nunca me fez mal; como posso blasfemar do meu Rei, que me salvou?”",
         "justino-apologia": "A defesa dos cristãos diante do imperador, com o retrato mais antigo de um culto de domingo: a "
                             "leitura dos apóstolos e profetas, a pregação, a oração e a ceia.",
         "vicente-commonitorio": "Como distinguir a fé verdadeira das novidades das heresias: “o que foi crido em toda parte, "
                                 "sempre e por todos”, sempre sob a autoridade da Escritura.",
         "leao-tomo": "A carta sobre as duas naturezas de Cristo, verdadeiro Deus e verdadeiro homem numa só pessoa, que o "
                      "Concílio de Calcedônia (451) recebeu: “Pedro falou por Leão”.",
         "basilio-espirito-santo": "A defesa da divindade do Espírito Santo, que deve ser adorado e glorificado com o Pai e o "
                                   "Filho; base do que o Credo Niceno diz do Espírito em 381.",
         "diogneto": "Um cristão do século II explica a um pagão quem são os cristãos: “o que a alma é no corpo, os "
                     "cristãos são no mundo”.",
         "didaque": "O manual mais antigo das igrejas cristãs: os dois caminhos, o batismo, o jejum, a oração e a ceia.",
         "atanasio-encarnacao": "Por que o Verbo se fez carne: a criação, a queda, a morte e a ressurreição de Cristo, na "
                                "obra clássica do defensor de Niceia.",
         "agostinho-enquiridio": "O essencial da fé, pelo próprio Agostinho: o Credo, o Pai-Nosso e as virtudes da fé, da "
                                 "esperança e do amor.",
         "agostinho-espirito-letra": "A letra mata, mas o Espírito vivifica: a lei, a graça e a justificação contra "
                                     "Pelágio — a obra de Agostinho que os reformadores mais citam."}
ESTILO_PAIS = ESTILO + """<style>
.cf-blocos li.pa-resumo{grid-column:1/-1;margin:-.1rem 0 .2rem;font:italic 400 1rem/1.55 var(--escritura);color:var(--tinta-2)}
.cf-blocos .pa-falta{display:flex;gap:.7rem;align-items:flex-start;padding:.65rem .8rem;border:1px dashed var(--borda);
  border-radius:.5rem;color:var(--suave);font-size:.92rem;line-height:1.4;height:100%}
.cf-blocos .pa-falta b{flex:0 0 auto;min-width:1.9rem;height:1.9rem;display:grid;place-items:center;border-radius:50%;
  background:var(--hover);font:700 .78rem/1 var(--ui)}
.cf-blocos .pa-falta small{font-style:italic}
.cf-cartao .cf-cab{display:flex;justify-content:space-between;align-items:baseline;gap:.6rem}
.cf-n.pa-cap{font:600 1.35rem/1.3 var(--titulo, "Cormorant Garamond", serif);margin-top:2rem}
.pa-resumo-cap{margin:-.3rem 0 .6rem;font:italic 400 1.08rem/1.55 var(--escritura);color:var(--tinta-2)}
.pa-epigrafe{margin:1.2rem 0 1.6rem;padding:.9rem 1.1rem;border-left:3px solid var(--ouro);background:var(--painel);
  font:italic 400 1.08rem/1.6 var(--escritura);color:var(--tinta-2)}
.pa-hino{margin:.6rem 0 1rem 1.2rem;padding-left:.9rem;border-left:2px solid var(--borda);font:italic 400 1.05rem/1.65 var(--escritura);
  color:var(--tinta-2)}
</style>"""
# as coleções: a pasta de data/ e as páginas (os Pais da Igreja e as leituras clássicas de outros autores)
COLECOES = {
    "pais": {"sala": True, "url": "/pais/", "nome": "Pais da Igreja", "chapeu": "Os primeiros séculos", "h1": "Pais da <em>Igreja</em>",
             "edicao": "Nicene and Post-Nicene Fathers",
             "desc": "Os Pais da Igreja em português: as obras dos primeiros séculos do cristianismo, em tradução do Sola a "
                     "partir de textos em domínio público, com as citações bíblicas ligadas à Bíblia.",
             "nota": "São obras de mil anos antes da Reforma, herança de toda a Igreja que os reformadores "
                     "reivindicaram e citavam muito, mas sempre abaixo da Escritura. A Confissão Belga (art. 7) diz que não se "
                     "deve igualar escrito humano nenhum à Escritura, e a Confissão de Westminster (1.10), que o juiz supremo "
                     "é o Espírito falando na Escritura, e não as opiniões dos escritores antigos. Por isso cada obra tem, no "
                     "quadro “Para entender”, uma leitura reformada: o que aproveitar e o que pesar."},
    "leituras": {"sala": True, "url": "/leituras/", "volta": ("/livros/", "Sala de leitura"), "nome": "Leituras clássicas", "edicao": "edição original", "sem_numero": True,
                 "desc": "Sermões e escritos clássicos da tradição reformada e evangélica, em tradução do Sola a partir de "
                         "textos em domínio público."},
}
# a ordem das obras nas páginas das coleções: pela data
ORDEM = ["clemente-corintios", "didaque", "inacio-cartas", "policarpo", "diogneto", "justino-apologia",
         "atanasio-encarnacao", "basilio-espirito-santo", "gregorio-nazianzeno-natal", "agostinho-confissoes",
         "agostinho-espirito-letra", "agostinho-enquiridio", "vicente-commonitorio", "leao-tomo",
         "lutero-catecismo-menor", "lutero-catecismo-maior", "confissao-de-augsburgo", "lutero-galatas",
         "calvino-natal", "calvino-institutas", "watson-corpo-de-divindade", "edwards-pecadores", "spurgeon-encarnacao", "spurgeon-graca-soberana"]
NATAL = ["natal", "sermao-de-natal", "encarnacao-e-nascimento-de-cristo"]      # obra_id das leituras de Natal, mostradas em /natal/
DESC_NATAL = ("Para o Advento e o Natal: o plano de leitura com Calvino, os sermões de Natal de Gregório de Nazianzo (380) "
              "e de Calvino (1552) e o sermão de Spurgeon sobre Miqueias 5:2 (1855), em tradução do Sola a partir de textos em domínio público.")
DESC_PAIS = ("Os Pais da Igreja em português: as obras dos primeiros séculos do cristianismo, em tradução do Sola a partir "
             "de textos em domínio público, com as citações bíblicas ligadas à Bíblia.")


def obras_pais(raiz, col="pais"):
    """[(obra, endereço, resumo)] da coleção que já têm algum capítulo em português, em ordem de data"""
    obras = [json.loads(p.read_text(encoding="utf-8")) for p in (raiz / "data" / col).glob("*.json")]
    return [(o, f"/{col}/{o['autor_id']}/{o['obra_id']}/", SOBRE.get(o["id"], "")) for o in sorted(obras, key=lambda o: ORDEM.index(o["id"]) if o["id"] in ORDEM else len(ORDEM))
            if any(traduzido(c) for l in o["livros"] for c in l["caps"])]


def traduzido(cap):
    return bool(cap.get("titulo")) and all(s.get("pt") and (s.get("titulo") or not s.get("titulo_en")) for s in cap["secoes"])


# como chamar as divisões de cada obra (o padrão é livro e capítulo)
UNIDADES = {"watson-corpo-de-divindade": ("parte", "partes", "sermão", "sermões"),
            "confissao-de-augsburgo": ("parte", "partes", "artigo", "artigos"),
            "lutero-catecismo-menor": ("livro", "livros", "parte", "partes"),
            "lutero-catecismo-maior": ("parte", "partes", "capítulo", "capítulos")}


def gerar(raiz, site, livros, slug_livro, cortar, cabeca_seo, css, citacoes_livros=None, busca_livros=None):
    info = {b["id"]: b for b in livros}
    biblia = {}

    def texto(l, c, a):
        if l not in biblia:
            biblia[l] = json.loads((TEXTO_PT / f"{l}.json").read_text(encoding="utf-8"))
        try:
            return biblia[l][c - 1][a - 1] or ""
        except IndexError:
            return ""

    def rotulo(r):
        l, c, a, b = r[:4]
        if not a:
            return f"{info[l]['pt']} {c}"
        fim = f"-{r[4]}:{b}" if len(r) > 4 else (f"-{b}" if b != a else "")
        return f"{info[l]['pt']} {c}:{a}{fim}"

    def link(r):
        l, c, a = r[:3]
        return f'<a href="/biblia/{slug_livro(info[l]["pt"])}/{c}/{f"{a}/" if a else ""}">{e(rotulo(r))}</a>'

    def secao(sec, ancora):
        corpo = RE_MARCA.sub(lambda m: f'<sup><a href="#{ancora}-{m.group(1)}">{m.group(1)}</a></sup>', e(sec["pt"]))
        pars = "".join(f'<p class="cf-texto">{p}</p>' for p in corpo.split("\n\n"))
        itens = []
        for n in sorted(sec["provas"], key=int):
            refs = sec["provas"][n]
            r0 = refs[0]
            trecho = texto(r0[0], r0[1], r0[2]) if r0[2] else ""
            itens.append(f'<li id="{ancora}-{n}"><b>{n}</b> ' + "; ".join(link(r) for r in refs) +
                         (f'<span>{e(cortar(trecho, 160))}</span>' if trecho else "") + "</li>")
        return pars + (f'<ol class="cf-provas">{"".join(itens)}</ol>' if itens else "")

    urls, citacoes = [], {k: list(v) for k, v in (citacoes_livros or {}).items()}   # começa com as da sala de leitura (paginas_livros.py)

    def frase(txt, n):
        """a frase que termina no marcador [n] (a que faz a citação)"""
        m = re.search(rf"\[{n}\]", txt)
        if not m:
            return txt
        ini = max(txt.rfind(x, 0, m.start() - 1) for x in (". ", "? ", "! ", "; ", "\n"))
        fim = m.start()
        trecho = txt[ini + 1:fim].strip(" —\n")
        if len(trecho) < 40:                             # frase curta: junta a anterior
            ini2 = max(txt.rfind(x, 0, max(ini, 0)) for x in (". ", "? ", "! ", "\n"))
            trecho = txt[ini2 + 1:fim].strip(" —\n")
        return trecho

    def citar(provas, rot, url, txt):
        for n, refs in provas.items():
            item = (rot, url, cortar(re.sub(r"\s+", " ", RE_MARCA.sub("", frase(txt, n))).strip(), 240))
            for r in refs:
                l, c, a, b = r[:4]
                if not a:
                    continue
                texto(l, 1, 1)
                fim = len(biblia[l][c - 1]) if len(r) > 4 else b
                for v in range(a, fim + 1):
                    lista = citacoes.setdefault((l, c, v), [])
                    if not any(x[:2] == item[:2] for x in lista):
                        lista.append(item)

    def gravar_sala(caminho, titulo, desc, corpo, migalhas, classe, topo, extra=""):
        arq = raiz / caminho.strip("/") / "index.html"
        arq.parent.mkdir(parents=True, exist_ok=True)
        arq.write_text(pagina_sala(titulo, desc, cabeca_seo(site + caminho, titulo.split(" | ")[0], desc, "article", migalhas), corpo, classe, topo, css, extra), encoding="utf-8")
        urls.append(site + caminho)

    def notas_sala(sec):
        """os versículos citados na seção, para a folha que abre ao tocar no número"""
        return "".join(f'<li id="v{sec["n"]}-{n}">' + "".join(
            f"<p>{link(r)}" + (f" <span>{e(cortar(' '.join(x for x in (texto(r[0], r[1], v) for v in range(r[2], (min(r[3], r[2] + 2) if len(r) == 4 else r[2] + 2) + 1)) if x), 330))}</span>" if r[2] else "") + "</p>"
            for r in sec["provas"][n]) + "</li>" for n in sorted(sec["provas"], key=int))

    def gravar(caminho, titulo, desc, corpo, migalhas):
        seo = cabeca_seo(site + caminho, titulo.split(" | ")[0], desc, "article", migalhas)
        seo = seo.replace("/og.png", "/og-confissoes.png")
        arq = raiz / caminho.strip("/") / "index.html"
        arq.parent.mkdir(parents=True, exist_ok=True)
        arq.write_text(pagina_versiculo(titulo, desc, css, corpo, seo, ESTILO_PAIS + OUVIR, TOPO_NEUTRO, "cf-pag"), encoding="utf-8")
        urls.append(site + caminho)

    busca, nomes_busca, urls_busca = [], {}, {}   # o texto de todas as obras, para a aba Pais da busca do app

    def capa_sala(obra, col, base, prontos, palavras, so_caps, url_cap, sobre, nome, fonte, nomes):
        """a capa de uma obra dos Pais na sala de leitura: o desenho, o começo ou a continuação e os capítulos"""
        ul, uls, uc, ucs = nomes
        minut = {id(c): p for (_, c), p in zip(prontos, palavras)}
        n_caps = sum(len(l["caps"]) for l in obra["livros"])
        partes = []
        for l in obra["livros"]:
            itens = "".join(
                f'<li data-cap="{c["n"] if so_caps else f"{l["n"]}-{c["n"]}"}"' + (f' data-rot="{f"{uc.capitalize()} {c["n"]}" if so_caps else f"{ul.capitalize()} {ROMANOS[l["n"]]}, {uc} {c["n"]}"}"' if len(c.get("titulo") or "") > 55 else "") + ">" + (
                    f'<a href="{url_cap(l, c)}"><em>{c["n"]}</em><span class="lv-nome"><b>{e(c["titulo"])}</b></span><small>{tempo(minut[id(c)])}</small></a>' if id(c) in minut else
                    f'<span class="lv-falta"><em>{c["n"]}</em><span class="lv-nome"><b>{e(c.get("titulo") or c["titulo_en"])}</b></span><small>em tradução</small></span>') + "</li>"
                for c in l["caps"])
            itens = f'<ol class="lv-sumario">{itens}</ol>'
            partes.append(itens if so_caps else
                          f'<details class="lv-parte"{" open" if l is obra["livros"][0] else ""}><summary><b>{ul.capitalize()} {ROMANOS[l["n"]]}</b>'
                          f'<span>{e(l.get("resumo") or "")}</span></summary>{itens}</details>')
        horas = sum(palavras) / PPM / 60
        medida = ([] if so_caps else [f"{len(obra['livros'])} {uls}"]) + [f"{n_caps} {ucs}", f"umas {round(horas)} horas de leitura" if horas >= 1.75 else tempo(sum(palavras))]
        corpo = (f'<main class="lex lv-livro" data-livro="{obra["id"]}" data-total="{n_caps}"><header class="lv-capa lv-tracada"><figure>{desenho_pais(obra["id"])}</figure><div>'
                 f'<h1>{e(obra["titulo"])}</h1><p class="lv-autor">{e(obra["autor"])}, {e(obra["ano"])}</p><p class="lv-sobre">{e(sobre)}</p>'
                 f'<p class="lv-medida">{", ".join(medida)}</p><p class="lv-ir"><a class="lv-botao" id="lvIr" href="{url_cap(*prontos[0])}">Começar a ler</a></p></div></header>'
                 f'<h2 class="lv-h2">{ucs.capitalize()}</h2><p class="lv-dica" id="lvDica">O Sola vai marcando os que você já leu.</p>{"".join(partes)}{caixa("obra:" + obra["id"])}{fonte}</main>')
        gravar_sala(base, f"{nome}, em português | Sola", cortar(f"{nome} em português. {sobre}", 158), corpo,
                    [("Sola", "/"), col.get("volta") or (col["nome"], col["url"]), (obra["titulo"], base)], "lv-indice", TOPO_GERAL, f"<style>{CSS_CONTEXTO}</style>")

    def obra_paginas(obra, col):
        """as páginas de uma obra: um capítulo por página e o índice; obra de capítulo único (um sermão) numa página só"""
        base = f"{col['url']}{obra['autor_id']}/{obra['obra_id']}/"
        autor_curto = obra["autor"].split(" de ")[0]
        unica = sum(len(l["caps"]) for l in obra["livros"]) == 1
        ul, uls, uc, ucs = UNIDADES.get(obra["id"], ("livro", "livros", "capítulo", "capítulos"))
        so_caps = len(obra["livros"]) == 1 and not unica          # um livro só: /pais/<autor>/<obra>/<cap>/
        sem_numero = (col.get("sem_numero") and not obra.get("secoes_numeradas")) or so_caps   # as Institutas: § 1, § 2…

        def url_cap(l, c):
            return f"{base}{c['n']}/" if so_caps else f"{base}{l['n']}/{c['n']}/"

        def rot_cap(l, c):
            return str(c["n"]) if so_caps else f"{ROMANOS[l['n']]}.{c['n']}"
        nome = obra["titulo"] if obra["autor"] in obra["titulo"] else f"{obra['titulo']}, de {autor_curto}"
        tem_provas = any(s["provas"] for l in obra["livros"] for c in l["caps"] for s in c["secoes"])
        fonte = (f'<p class="fonte">{e(obra["fonte"])} Tradução para o português feita pelo Sola com IA (pode conter '
                 f'imprecisões).{" As citações bíblicas indicadas são as das notas da edição inglesa, no texto da Bíblia Livre." if tem_provas else ""}</p>')
        topo = (f'<p class="lex-sobre"><a href="{col["url"]}">{e(col["nome"])}</a>'
                + ("" if unica else f' · <a href="{base}">{e(obra["titulo"])}</a>') + "</p>"
                + ("" if unica else linha("obra:" + obra["id"], base)))
        prontos = [(l, c) for l in obra["livros"] for c in l["caps"] if traduzido(c)]
        if not prontos:                                # obra ainda sem nenhum capítulo traduzido: não aparece
            return ""
        nomes_busca[obra["id"]] = f"{autor_curto}, {obra['titulo']}" if obra["autor"] not in obra["titulo"] else obra["titulo"]
        urls_busca[obra["id"]] = base              # a busca acha a obra pelo nome ("Institutas") e leva à página dela
        sala, n_total = col.get("sala"), sum(len(l["caps"]) for l in obra["livros"])
        palavras = [sum(len((s.get("pt") or s["en"]).split()) for s in c["secoes"]) for l, c in prontos]
        total = sum(palavras)
        for i, (l, c) in enumerate(prontos):
            caminho = base if unica else url_cap(l, c)
            rot_cit = (f"{obra['autor']}, {obra['titulo']}" if unica or obra["autor"] == obra["titulo"]
                       else f"{autor_curto}, {obra['titulo']}") + ("" if unica else f" {rot_cap(l, c)}")
            blocos, notas = [], []
            epigrafe = f'<p class="pa-epigrafe">{e(c["texto"])}</p>' if c.get("texto") else ""
            if c.get("texto") and not sala:
                blocos.append(f'<p class="pa-epigrafe">{e(c["texto"])}</p>')
            for s in c["secoes"]:
                if s.get("hino"):
                    hino = '<blockquote class="pa-hino">' + e(s["pt"]).replace("\n", "<br>") + "</blockquote>"
                    blocos.append(f'<section id="s{s["n"]}">{hino}</section>' if sala else hino)
                    continue
                if s.get("titulo"):                   # obra curta: cada capítulo é uma seção com título
                    num = s.get("rot") or (ROMANOS[int(s["n"])] if int(s["n"]) < len(ROMANOS) else s["n"])
                    cab = f'<h2 class="cf-n pa-cap" id="s{s["n"]}">{num}. {e(s["titulo"])}</h2>'
                else:
                    cab = "" if sem_numero else (
                        f'<h2 class="cf-n" id="s{s["n"]}">{ROMANOS[int(s["n"])] if unica and int(s["n"]) < len(ROMANOS) else "§ " + s["n"]}</h2>')
                if sala:
                    txt = RE_MARCA.sub(lambda m: f'<sup><a class="lv-ref" href="#v{s["n"]}-{m.group(1)}" aria-label="Versículo citado">{m.group(1)}</a></sup>', e(s["pt"]))
                    blocos.append(f'<section id="s{s["n"]}">' + cab.replace(f' id="s{s["n"]}"', "") + "".join(f'<p class="cf-texto">{p}</p>' for p in txt.split("\n\n")) + "</section>")
                    notas.append(notas_sala(s))
                else:
                    blocos.append(cab + secao(s, f"s{s['n']}"))
                rot_b = ((s.get("titulo") or "") if unica else f"{'cap. ' if so_caps else ''}{rot_cap(l, c)}"
                         + (f" — {c['titulo']}" if so_caps and len(c["titulo"]) <= 40 else ""))   # as cartas: "cap. 4 — Aos Romanos"
                busca.append([obra["id"], rot_b, caminho + (f"#s{s['n']}" if cab or sala else ""),
                              re.sub(r"\s+", " ", RE_MARCA.sub("", s["pt"])).strip()])
                citar(s["provas"], rot_cit, f"{caminho}#s{s['n']}", s["pt"])
            pref = "cap. " if so_caps else ""
            ant = (f'<span>‹ <a href="{url_cap(*prontos[i - 1])}">{pref}{rot_cap(*prontos[i - 1])}</a></span>') if i else "<span></span>"
            pro = (f'<span><a href="{url_cap(*prontos[i + 1])}">{pref}{rot_cap(*prontos[i + 1])}</a> ›</span>'
                   ) if i + 1 < len(prontos) else "<span></span>"
            original = (f'<details class="acv-original"><summary>Texto inglês ({e(col["edicao"])})</summary>'
                        f'<p><b>{e(c["titulo_en"])}</b></p>' + (f'<p>{e(c["texto_en"])}</p>' if c.get("texto_en") else "") +
                        "".join((f"<p><b>{e(s['titulo_en'])}</b></p>" if p_i == 0 and s.get("titulo_en") else "") +
                                f"<p>{e(RE_MARCA.sub('', p)).replace(chr(10), '<br>')}</p>"
                                for s in c["secoes"] for p_i, p in enumerate(s["en"].split("\n\n"))) + "</details>")
            sub = (f"{e(obra['autor'])}, {e(obra['ano'])}" if unica else
                   f"{e(obra['autor'])}, {e(obra['titulo'])}, capítulo {c['n']}" if so_caps else
                   f"{e(obra['autor'])}, {e(obra['titulo'])}, {ul} {ROMANOS[l['n']]}, {uc} {c['n']}")
            nav = "" if unica else f'<nav class="lex-viz">{ant}{pro}</nav>'
            # título longo (os resumos de Atanásio): "Capítulo N" no h1 e o resumo logo abaixo
            h1 = (f'<h1>Capítulo {c["n"]}</h1><p class="pa-resumo-cap">{e(c["titulo"])}</p>' if so_caps and len(c["titulo"]) > 90
                  else f'<h1>{e(c["titulo"])}</h1>')
            corpo = (f'{topo}{h1}<p class="lex-translit">{sub}</p>' + (caixa("obra:" + obra["id"]) if unica else "")
                     + "".join(blocos) + original +
                     nav + fonte)
            primeiro = RE_MARCA.sub("", c["secoes"][0]["pt"])
            if sala:
                comprido = so_caps and len(c["titulo"]) > 90
                titulo = f"Capítulo {c['n']}" if comprido else c["titulo"]

                def nome_cap(par):                                    # o título na navegação; o resumo longo vira "Capítulo N"
                    return f"Capítulo {par[1]['n']}" if so_caps and len(par[1]["titulo"]) > 90 else par[1]["titulo"]
                onde = (f"{e(obra['autor'])}, {e(obra['ano'])}, {tempo(palavras[i])}<br><a href='#contexto'>Para entender ›</a>" if unica else
                        f"{e(obra['titulo'])}, {c['n']} de {n_total}, {tempo(palavras[i])}" if so_caps else
                        f"{ul.capitalize()} {ROMANOS[l['n']]}, {uc} {c['n']} de {len(l['caps'])}, {tempo(palavras[i])}")
                seg = prontos[i + 1] if i + 1 < len(prontos) else None
                ant = f'<span>‹ <a href="{url_cap(*prontos[i - 1])}">{e(nome_cap(prontos[i - 1]))}</a></span>' if i else "<span></span>"
                pro = (f'<span class="lv-prox"><small>{f"Próxim{"a" if uc == "parte" else "o"} {uc}" if so_caps or seg[0] is l else f"{ul.capitalize()} {ROMANOS[seg[0]["n"]]}"}, {tempo(palavras[i + 1])}</small>'
                       f'<a href="{url_cap(*seg)}"{" class=lv-longo" if len(nome_cap(seg)) > 55 else ""}>{e(nome_cap(seg))}</a> ›</span>' if seg else
                       f'<span class="lv-prox">{desenho_pais(obra["id"])}<small>Fim</small><a href="{(col.get("volta") or (col["url"],))[0] if unica else base}">{"Outros livros" if unica else "Voltar à capa"}</a></span>')
                # título que é um resumo (Agostinho, Atanásio): letra menor na página, e "Livro VIII, capítulo 12" onde ele não cabe
                longo = len(titulo) > 55
                curto = titulo if not longo else f"Capítulo {c['n']}" if so_caps else f"{ul.capitalize()} {ROMANOS[l['n']]}, {uc} {c['n']}"
                chave = "inteira" if unica else f"{c['n']}" if so_caps else f"{l['n']}-{c['n']}"
                mae = col.get("volta") or (col["url"], col["nome"])
                volta = mae if unica else (base, obra["titulo"])
                corpo = (f'<main class="lex lv-leitura" data-livro="{obra["id"]}" data-nome="{e(obra["titulo"])}" data-base="{base}" data-cap="{chave}" data-n="{i + 1}" '
                         f'data-titulo="{e(curto)}" data-min="{minutos(palavras[i])}" data-antes="{sum(palavras[:i])}" data-pal="{palavras[i]}" data-total="{total}">'
                         f'<header class="lv-cab">{desenho_pais(obra["id"]) if unica or i == 0 else ""}<p>{onde}</p><h1{" class=lv-longo" if longo else ""}>{e(titulo)}</h1>'
                         + (f'<p class="pa-resumo-cap">{e(c["titulo"])}</p>' if comprido else "") + epigrafe + "</header>"
                         f'<div class="lv-texto">{"".join(blocos)}</div><nav class="lex-viz lv-viz">{pro}{ant}</nav>'
                         + (f'<details class="lv-mais"><summary>{"Versículos citados" if unica else "Versículos deste capítulo"}</summary><ul class="cf-provas lv-versos">{"".join(notas)}</ul></details>' if any(notas) else "")
                         + original.replace('<details class="acv-original"><summary>', '<details class="lv-mais" lang="en"><summary lang="pt-BR">')
                         + (caixa("obra:" + obra["id"]) if unica else linha("obra:" + obra["id"], base)) + fonte
                         + '</main><div class="lv-pe" aria-hidden="true"><i></i><span></span></div>')
                migalha = [] if unica else [(f"Capítulo {c['n']}" if so_caps else f"{ul.capitalize()} {ROMANOS[l['n']]}, {uc} {c['n']}", caminho)]
                gravar_sala(caminho, f"{c['titulo']} — " + (f"{obra['autor']} | Sola" if unica else f"{nome}, cap. {c['n']} | Sola" if so_caps else f"{nome}, {ROMANOS[l['n']]}.{c['n']} | Sola"),
                            cortar((f"{obra['autor']} ({obra['ano']}): " if unica else f"{nome}, cap. {c['n']}: " if so_caps else f"{nome}, {ul} {ROMANOS[l['n']]}, {uc} {c['n']}: ") + primeiro, 158),
                            corpo, [("Sola", "/"), mae, (obra["titulo"], base)] + migalha, "lv-cap", topo_leitura(*volta, curto), OUVIR + f"<style>{CSS_CONTEXTO}</style>")
                continue
            if unica:
                gravar(caminho, f"{c['titulo']} — {obra['autor']} | Sola", cortar(f"{obra['autor']} ({obra['ano']}): {primeiro}", 158),
                       corpo, [("Sola", "/"), (col["nome"], col["url"]), (c["titulo"], caminho)])
            elif so_caps:
                gravar(caminho, f"{c['titulo']} — {nome}, cap. {c['n']} | Sola",
                       cortar(f"{nome}, cap. {c['n']}: {primeiro}", 158),
                       corpo, [("Sola", "/"), (col["nome"], col["url"]), (obra["titulo"], base), (f"Capítulo {c['n']}", caminho)])
            else:
                gravar(caminho, f"{c['titulo']} — {nome}, {ROMANOS[l['n']]}.{c['n']} | Sola",
                       cortar(f"{nome}, {ul} {ROMANOS[l['n']]}, {uc} {c['n']}: {primeiro}", 158),
                       corpo, [("Sola", "/"), (col["nome"], col["url"]), (obra["titulo"], base),
                               (f"{ul.capitalize()} {ROMANOS[l['n']]}, {uc} {c['n']}", caminho)])
        sobre = SOBRE.get(obra["id"], "")
        n_caps = sum(len(l["caps"]) for l in obra["livros"])
        if sala:
            if not unica:
                capa_sala(obra, col, base, prontos, palavras, so_caps, url_cap, sobre, nome, fonte, (ul, uls, uc, ucs))
            return (f'<a class="cf-cartao" href="{base}"><div class="cf-cab"><h3>{e(obra["titulo"])}</h3>'       # o cartão de /natal/
                    f'<span class="cf-ano">{e(obra["ano"])}</span></div><p>{e(obra["autor"])}. {e(sobre)}</p><span class="cf-ler">Ler ›</span></a>')
        if unica:
            ler = "Ler ›" if prontos else "Em tradução"
            return (f'<a class="cf-cartao" href="{base}"><div class="cf-cab"><h3>{e(obra["titulo"])}</h3>'
                    f'<span class="cf-ano">{e(obra["ano"])}</span></div><p>{"" if obra["autor"] in obra["titulo"] else e(obra["autor"]) + ". "}{e(sobre)}</p>'
                    f'<span class="cf-ler">{ler}</span></a>') if prontos else ""
        # índice da obra: os livros com o resumo e os capítulos (os ainda sem tradução, sem link)
        lista = []
        for l in obra["livros"]:
            if not so_caps:
                lista.append(f'<li class="cf-domingo">{ul.capitalize()} {ROMANOS[l["n"]]}</li>')
            if l.get("resumo"):
                lista.append(f'<li class="pa-resumo">{e(l["resumo"])}</li>')
            for c in l["caps"]:
                if traduzido(c):
                    lista.append(f'<li><a href="{url_cap(l, c)}"><b>{c["n"]}</b><span>{e(c["titulo"])}</span></a></li>')
                else:
                    lista.append(f'<li><span class="pa-falta"><b>{c["n"]}</b><span>{e(c.get("titulo") or c["titulo_en"])}'
                                 f' <small>(em tradução)</small></span></span></li>')
        meta = [obra["ano"]] + ([] if so_caps else [f"{len(obra['livros'])} {uls}"]) + [f"{n_caps} {ucs}"]
        if len(prontos) < n_caps:
            meta.append(f"{len(prontos)} traduzidos")
        gravar(base, f"{nome}, em português | Sola", cortar(f"{nome} em português. {sobre}", 158),
               f'<header class="cf-heroi"><p class="lex-sobre"><a href="{col["url"]}">{e(col["nome"])}</a> · {e(obra["autor"])}</p>'
               f'<h1>{e(obra["titulo"])}</h1><p class="cf-sub">{e(sobre)}</p><div class="cf-meta">' +
               "".join(f"<span>{e(str(x))}</span>" for x in meta) +
               f'</div></header>{caixa("obra:" + obra["id"])}<ol class="cf-blocos">{"".join(lista)}</ol>{fonte}',
               [("Sola", "/"), (col["nome"], col["url"]), (obra["titulo"], base)])
        return (f'<a class="cf-cartao" href="{base}"><div class="cf-cab"><h3>{e(obra["titulo"])}</h3>'
                f'<span class="cf-ano">{e(obra["ano"])}</span></div><p>{"" if obra["autor"] in obra["titulo"] else e(obra["autor"]) + ". "}{e(sobre)}</p>'
                f'<span class="cf-ler">{len(prontos)} de {n_caps} {ucs} · Ler ›</span></a>')

    cartoes_col = {}
    for pasta_dados, col in COLECOES.items():
        if (raiz / col["url"].strip("/")).is_dir():      # página que deixou de existir não fica para trás
            shutil.rmtree(raiz / col["url"].strip("/"))
        obras = [json.loads(p.read_text(encoding="utf-8")) for p in sorted((raiz / "data" / pasta_dados).glob("*.json"))]
        obras.sort(key=lambda o: ORDEM.index(o["id"]) if o["id"] in ORDEM else len(ORDEM))
        cartoes = [x for x in (obra_paginas(o, col) for o in obras) if x]
        cartoes_col[pasta_dados] = cartoes
        if col.get("volta"):                               # /leituras/ virou parte de /livros/: o endereço antigo leva para lá
            arq = raiz / col["url"].strip("/") / "index.html"
            arq.write_text(f'<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8"><title>Sala de leitura | Sola</title><meta http-equiv="refresh" content="0; url={col["volta"][0]}">'
                           f'<link rel="canonical" href="{site}{col["volta"][0]}"></head><body><a href="{col["volta"][0]}">Sala de leitura</a></body></html>\n', encoding="utf-8")
            continue
        if col.get("sala"):
            gravar_sala(col["url"], f"{col['nome']} em português | Sola", col["desc"],
                        f'<main class="lex lv-estante"><h1>{e(col["nome"])}</h1><p class="lv-sobre">{e(col["desc"])}</p>'
                        f'{estante_pais(obras_pais(raiz))}<h2 class="lv-h2">Como ler os Pais</h2><p class="lv-sobre">{e(col["nota"])}</p></main>',
                        [("Sola", "/"), (col["nome"], col["url"])], "lv-indice", TOPO_GERAL)
            continue
        gravar(col["url"], f"{col['nome']} em português | Sola", col["desc"],
               f'<header class="cf-heroi"><p class="lex-sobre">{e(col["chapeu"])}</p><h1>{col["h1"]}</h1>'
               f'<p class="cf-sub">{e(col["desc"])}</p></header>'
               + (f'<p class="pa-epigrafe">{e(col["nota"])}</p>' if col.get("nota") else "") +
               f'<div class="cf-cartoes">{"".join(cartoes)}</div>',
               [("Sola", "/"), (col["nome"], col["url"])])
    # /natal/: o plano do Advento e as leituras de Natal (os Pais e as leituras clássicas)
    natal = [c for cs in cartoes_col.values() for c in cs if any(f"/{x}/" in c for x in NATAL)]
    if (raiz / "natal").is_dir():
        shutil.rmtree(raiz / "natal")
    gravar("/natal/", "Natal e Advento: leituras clássicas em português | Sola", DESC_NATAL,
           '<header class="cf-heroi"><p class="lex-sobre">Advento e Natal</p><h1>O Verbo se fez <em>carne</em></h1>'
           f'<p class="cf-sub">{e(DESC_NATAL)}</p></header><div class="cf-cartoes">'
           '<a class="cf-cartao" href="/planos/advento/"><div class="cf-cab"><h3>Advento com Calvino</h3>'
           '<span class="cf-ano">29/11 a 25/12</span></div><p>Plano de leitura do 1º Domingo do Advento ao Natal: as promessas, '
           'os profetas e o nascimento de Cristo, com o comentário de Calvino no versículo-chave de cada dia.</p>'
           '<span class="cf-ler">Abrir o plano ›</span></a>' + "".join(natal) + "</div>",
           [("Sola", "/"), ("Natal", "/natal/")])
    # o texto de todas as obras (Pais e leituras), para a aba Pais da busca do app: o mesmo formato de
    # data/confissoes/busca.json, em data/pais/busca/indice.json ({docs: {id: nome}, itens: [[id, rótulo, endereço, texto]]})
    if busca_livros:                                              # e os da sala de leitura (/livros/)
        nomes_busca.update(busca_livros["docs"]); urls_busca.update(busca_livros["urls"]); busca += busca_livros["itens"]
    (raiz / "data" / "pais" / "busca").mkdir(exist_ok=True)       # numa pasta: data/pais/*.json são as obras
    (raiz / "data" / "pais" / "busca" / "indice.json").write_text(
        json.dumps({"docs": nomes_busca, "urls": urls_busca, "itens": busca}, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    # o índice também em data/, por livro, para a Estante do app
    pasta = raiz / "data" / "pais" / "citacoes"
    if pasta.exists():
        for f in pasta.glob("*.json"):
            f.unlink()
    pasta.mkdir(parents=True, exist_ok=True)
    por_livro = {}
    for (l, c, v), lista in sorted(citacoes.items()):
        por_livro.setdefault(l, {}).setdefault(str(c), {})[str(v)] = [list(x) for x in lista]
    for l, caps in por_livro.items():
        (pasta / f"{l}.json").write_text(json.dumps(caps, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    return urls, citacoes
