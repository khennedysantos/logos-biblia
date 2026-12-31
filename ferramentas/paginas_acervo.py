"""Páginas estáticas do Dicionário Bíblico de Easton (/dicionario/<verbete>/) e do índice temático de Nave
(/temas/<tema>/), com índices por letra (/dicionario/letra/a/, /temas/letra/a/).

Chamado pelo gerar_paginas.py (não rode sozinho). Mesmo esquema das páginas do léxico (paginas_lexico.py): HTML avulso
e leve, sem o app, com a folha /lexico.css; as referências bíblicas ("GEN 3:15; 4:1") viram links para o capítulo no
Sola, como o linkarRefs do app.js, e as remissões ("Veja FERRO") viram links para a página do outro verbete.

Endereço: o título em português (titulos_pt.json), ou o nome em inglês quando não há título. Se dois verbetes caem no
mesmo endereço, o mais completo fica com o endereço simples e os outros ganham um número no fim (abutre-2; até
dez/2026 era o nome em inglês, abutre-gier-eagle, que hoje redireciona); essas exceções
vão para data/dictionary/enderecos.json e data/topics/enderecos.json ({nome em inglês: endereço}), que o app
consulta (gerados aqui, não edite).

Endereços antigos: quando um título muda (como na revisão de nov/2026, ferramentas/titulos_revisao.py), o endereço
velho continua levando ao verbete. ferramentas/enderecos_acervo.json guarda todo endereço que já existiu ({pasta:
{endereço: nome em inglês}}; o começo veio do histórico do git, e cada execução acrescenta os de agora), e cada
endereço que não é mais usado ganha uma página mínima que redireciona para o atual (meta refresh + canonical, que o
Google trata como redirecionamento permanente). Essas páginas não entram no sitemap."""
import json, re, shutil, unicodedata
from html import escape as e

from contexto import caixa

from paginas_lexico import mil, pagina
from traducao import TEXTO_PT

RE_REF = re.compile(r"(?:\b([1-3]?[A-Z]{2,3}) )?(\d+)(?::(\d+))?((?:[-–]\d+(?::\d+)?)?(?:, ?\d+(?:[-–]\d+)?(?![\dA-Z]))*)")
RE_VEJA = re.compile(r"\b(Veja(?: também)?,? )([A-ZÀ-Ú][A-ZÀ-Ú0-9 ,'()\-]*[A-ZÀ-Ú)])")
ACERVOS = {
    # pasta de dados, endereço, nome, nome curto, fonte, maiúsculas nos nomes em inglês
    "dictionary": ("dicionario", "Dicionário Bíblico", "Dicionário",
                   "Dicionário Bíblico de Easton (1897), domínio público. Tradução automática do original em inglês (Claude); "
                   "pode conter imprecisões. Texto bíblico: Bíblia Livre."),
    "topics": ("temas", "Temas bíblicos", "Temas",
               "Índice temático de Nave (Nave's Topical Bible, 1897), domínio público. Tradução automática do original em "
               "inglês (Claude); pode conter imprecisões."),
}


def slug_url(nome):
    """o mesmo do app.js (slugAcervo): sem acento, minúsculas, o resto vira hífen"""
    s = unicodedata.normalize("NFD", nome)
    s = "".join(ch for ch in s if unicodedata.category(ch) != "Mn")
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")


def titulo_de(chave, tit):
    if tit.get(chave):
        return tit[chave]
    return chave.title() if chave.isupper() else chave       # "BATH-SHEBA" -> "Bath-Sheba"


def linkar(txt, livros_info, slug_livro):
    """port do linkarRefs do app.js: "GEN 3:15; 4:1" -> links com o nome do livro em português"""
    saida, fim, livro = [], 0, None
    for m in RE_REF.finditer(txt):
        cod, c, v, resto = m.group(1), m.group(2), m.group(3), m.group(4) or ""
        seguida = livro and re.fullmatch(r"\s*;\s*", txt[fim:m.start()])
        l = (cod if cod in livros_info else None) if cod else (livro if seguida else None)
        if not l or not 1 <= int(c) <= livros_info[l]["ch"]:
            if cod:
                livro = None
            continue
        nome = livros_info[l]["pt"] + " " if cod and not (seguida and cod == livro) else ""
        alvo = f"/biblia/{slug_livro(livros_info[l]['pt'])}/{int(c)}/" + (f"#v{int(v)}" if v else "")
        saida += [e(txt[fim:m.start()]), f'<a href="{alvo}">{e(nome + c + (":" + v if v else "") + resto)}</a>']
        fim, livro = m.end(), l
    return "".join(saida) + e(txt[fim:])


def refs_por_extenso(txt, info):
    """ "GEN 1:1; 2" -> "Gênesis 1:1; 2": para a descrição que o Google mostra, onde link não existe."""
    return re.sub(r"\b([1-3]?[A-Z]{2,3})(?= \d)", lambda m: info[m.group(1)]["pt"] if m.group(1) in info else m.group(0), txt)


_COMUNS = set()
MANTER_MAIUSCULA = {"deus", "senhor", "espírito", "santo", "cristo", "jesus", "igreja", "bíblia"}


def palavras_comuns(raiz):
    """as palavras escritas mais vezes com minúscula do que com maiúscula na Bíblia Livre e no Easton (para saber
    se o título é nome próprio: 'fé' e 'furor' são comuns; 'Ana' e 'Arão', não)"""
    if not _COMUNS:
        cont = {}
        for arq in [*TEXTO_PT.glob("*.json"), *(raiz / "data" / "dictionary" / "pt").glob("[A-Z].json")]:
            for w in re.findall(r"(?<![\w-])[^\W\d_]{2,}", arq.read_text(encoding="utf-8")):
                c = cont.setdefault(w.lower(), [0, 0])
                c[w[:1].isupper()] += 1
        _COMUNS.update(w for w, (mi, ma) in cont.items() if mi and mi * 2 >= ma)
    return _COMUNS


def natural(titulo):
    """'Siloé, Tanque de' -> 'Tanque de Siloé'; 'Ester, Livro de' -> 'Livro de Ester' (a ordem de dicionário desfeita)"""
    m = re.fullmatch(r"([^,]+), ((?:\w+ ){0,3}(?:de|da|do|das|dos|a|o))", titulo)
    return f"{m.group(2)[:1].upper()}{m.group(2)[1:]} {m.group(1)}" if m else titulo


def no_meio(titulo, raiz):
    """o título no meio da frase: em minúscula quando é palavra comum ('fé', 'furor'), como está quando é nome
    ('Abraão', 'Espírito Santo'). Devolve (texto, é_nome)."""
    t = natural(titulo)
    ws = re.findall(r"[^\W\d_]+", t)
    comuns = palavras_comuns(raiz)
    if ws and not any(w.lower() in MANTER_MAIUSCULA for w in ws) and all(w.lower() in comuns or len(w) <= 3 for w in ws) \
            and ws[0].lower() in comuns:
        return t[:1].lower() + t[1:], False
    return t, True


def descricao_dicionario(titulo, texto, info, raiz):
    """'O que significa furor na Bíblia? Quando atribuído a Deus, é…' — sem as listas de referências entre
    parênteses, que ocupavam o espaço que o Google mostra."""
    meio, nome = no_meio(titulo, raiz)
    corpo = re.sub(r"\s*\([^()]*\d+:\d+[^()]*\)", "", texto).strip()
    corpo = refs_por_extenso(corpo, info)
    corpo = corpo[:1].upper() + corpo[1:]
    return (f"{natural(titulo)} na Bíblia: " if nome else f"O que significa {meio} na Bíblia? ") + corpo


GENERICOS = {"textos gerais", "miscelânea de subtópicos menores", "exemplos", "exemplos de", "exemplificado",
             "ordenado", "instâncias de", "casos de"}


def descricao_tema(titulo, linhas, info, raiz):
    """'O que a Bíblia diz sobre fé: 412 referências — textos gerais, ordenado, exemplificado… Veja também: …'"""
    meio, _ = no_meio(titulo, raiz)
    n, subs, vejas = 0, [], []
    for x in linhas:
        m = re.match(r"(?i)veja(?: também)?\s+(.+)", x)
        if m:
            vejas.append(m.group(1).strip(" .,;").capitalize())
            continue
        n += len(re.findall(r"\d+:\d+", x)) + len(re.findall(r",\s?\d+\b(?!:)", x))
        rot = re.sub(r"\s+(?:sobre|de|da|do|em|a|o|por)$", "", re.split(r"\b[1-3]?[A-Z]{2,3} \d", x)[0].strip(" :;,.-"))
        if rot and "veja" not in rot.lower() and not rot.isupper() and rot.lower() not in GENERICOS and rot not in subs:
            w = re.match(r"[^\W\d_]*", rot).group(0).lower()
            subs.append(rot[:1].lower() + rot[1:] if len(w) <= 2 or w in palavras_comuns(raiz) else rot)
    txt = f"O que a Bíblia diz sobre {meio}"
    if subs:
        txt += f": {n} referência{'s' if n > 1 else ''} — " + "; ".join(subs) + "."
    elif n:
        corpo = refs_por_extenso("; ".join(linhas[:1]), info)
        txt += f": {n} referência{'s' if n > 1 else ''} — {corpo}."
    else:
        txt += "."
    if vejas:
        txt += " Veja também: " + ", ".join(vejas[:6]) + "."
    return txt


def gerar(raiz, site, livros, slug_livro, cortar, cabeca_seo):
    css = re.search(r'href="(/lexico\.css\?v=[0-9a-f]+)"', (raiz / "lexico" / "index.html").read_text(encoding="utf-8")).group(1)
    info = {b["id"]: b for b in livros}
    urls = []

    def gravar(caminho, conteudo):
        arq = raiz / caminho.strip("/") / "index.html"
        arq.parent.mkdir(parents=True, exist_ok=True)
        arq.write_text(conteudo, encoding="utf-8")
        urls.append(site + caminho)

    arq_hist = raiz / "ferramentas" / "enderecos_acervo.json"
    historico = json.loads(arq_hist.read_text(encoding="utf-8")) if arq_hist.exists() else {}
    for pasta_dados, (pasta, nome_acervo, curto, fonte_txt) in ACERVOS.items():
        destino = raiz / pasta
        if destino.is_dir():
            shutil.rmtree(destino)
        tit = json.loads((raiz / "data" / pasta_dados / "titulos_pt.json").read_text(encoding="utf-8"))
        pt, en = {}, {}
        for arq in sorted((raiz / "data" / pasta_dados / "pt").glob("[A-Z].json")):     # só as letras (A.json…Z.json)
            pt.update({k: v for k, v in json.loads(arq.read_text(encoding="utf-8")).items() if k != "__pt"})
            en.update(json.loads((raiz / "data" / pasta_dados / arq.name).read_text(encoding="utf-8")))
        # endereços: o verbete mais completo fica com o endereço simples; os outros de mesmo título, com número
        # (abutre-2), nunca com o nome em inglês (os antigos, abutre-gier-eagle, redirecionam pelo histórico)
        grupos = {}
        for k in pt:
            grupos.setdefault(slug_url(titulo_de(k, tit)) or slug_url(k), []).append(k)
        enderecos, excecoes = {}, {}
        for s, ks in grupos.items():
            ks.sort(key=lambda k: (-sum(len(x) for x in pt[k]), k))
            for i, k in enumerate(ks):
                n = i + 1
                final = s if i == 0 else f"{s}-{n}"
                while final in enderecos.values() or final == "letra" or (final != s and final in grupos):
                    n += 1
                    final = f"{s}-{n}"
                enderecos[k] = final
                if final != s:
                    excecoes[k] = final
        assert len(set(enderecos.values())) == len(enderecos)
        # remissões "Veja FERRO": pelo título em português ou pelo nome em inglês, em maiúsculas
        por_nome = {}
        for k in pt:
            por_nome.setdefault(k.upper(), k)
        for k in pt:
            por_nome.setdefault(titulo_de(k, tit).upper(), k)

        def remissoes(html_txt):
            def troca(m):
                alvo = m.group(2).rstrip(" ,")
                k = por_nome.get(alvo) or por_nome.get(alvo.split(",")[0].strip())
                if not k:
                    return m.group(0)
                return f'{m.group(1)}<a href="/{pasta}/{enderecos[k]}/">{alvo}</a>' + m.group(2)[len(alvo):]
            return RE_VEJA.sub(troca, html_txt)

        ordem = sorted(pt, key=lambda k: (slug_url(titulo_de(k, tit)), k))
        chave_ctx = "easton" if pasta_dados == "dictionary" else "nave"
        fonte = (f'<p class="fonte">{e(fonte_txt)} <a href="/{pasta}/#contexto">'
                 f'{"Quem foi Easton?" if chave_ctx == "easton" else "Quem foi Nave?"}</a></p>')
        # estudos do Sola (/estudos/) que tratam do mesmo assunto: o campo "temas" de data/estudos/estudos.json
        estudo_de = {k: x for x in json.loads((raiz / "data/estudos/estudos.json").read_text(encoding="utf-8"))
                     for k in x["temas"][pasta_dados]}
        faltam = [k for k in estudo_de if k not in pt]
        if faltam:
            raise SystemExit(f"estudos.json: tema que não existe em data/{pasta_dados}/pt: {faltam}")
        for n, k in enumerate(ordem):
            titulo = titulo_de(k, tit)
            caminho = f"/{pasta}/{enderecos[k]}/"
            linhas = [x.lstrip("-").strip() for x in pt[k] if x.strip()]
            texto_plano = re.sub(r"\s+", " ", " ".join(linhas))
            nome_en = f' · em inglês: {e(k.title() if k.isupper() else k)}' if titulo.lower() != k.lower() else ""
            corpo = [f'<p class="lex-sobre"><a href="/{pasta}/">{nome_acervo}</a> · '
                     f'<a href="/{pasta}/letra/{slug_url(titulo)[:1] or "outros"}/">{e(titulo[:1].upper())}</a></p>',
                     f'<h1>{e(titulo)}</h1>',
                     f'<p class="lex-translit">{"Easton" if pasta_dados == "dictionary" else "Nave"}{nome_en}</p>']
            if k in estudo_de:
                x = estudo_de[k]
                corpo.append(f'<p class="lex-resumo"><b>Estudo no Sola:</b> <a href="/estudos/{x["id"]}/">{e(x["titulo"])}</a><br>'
                             f'<small>{e(x["resumo"])}</small></p>')
            if pasta_dados == "dictionary":
                corpo += [f'<p class="acv-def">{remissoes(linkar(x, info, slug_livro))}</p>' for x in linhas]
                originais = [x for x in en.get(k, []) if x.strip()]
                if originais:
                    corpo.append('<details class="acv-original"><summary>Texto original (inglês)</summary>' +
                                 "".join(f"<p>{e(x)}</p>" for x in originais) + "</details>")
                desc = cortar(descricao_dicionario(titulo, texto_plano, info, raiz), 158)
                tipo_titulo = f"{natural(titulo)}: significado bíblico e versículos | Sola"
                termo = {"@context": "https://schema.org", "@type": "DefinedTerm", "name": titulo,
                         "description": cortar(texto_plano, 300), "inDefinedTermSet": f"{site}/{pasta}/"}
                extra = f'\n<script type="application/ld+json">{json.dumps(termo, ensure_ascii=False)}</script>'
            else:
                corpo.append('<ul class="acv-linhas">' +
                             "".join(f"<li>{remissoes(linkar(x, info, slug_livro))}</li>" for x in linhas) + "</ul>")
                desc = cortar(descricao_tema(titulo, linhas, info, raiz), 158)
                if k in estudo_de and not re.search(r"\d+:\d+", texto_plano):   # o tema só remete a outro: a descrição fala do estudo
                    desc = cortar(f"O que a Bíblia diz sobre {no_meio(titulo, raiz)[0]}. {estudo_de[k]['resumo']}", 158)
                tipo_titulo = f"{natural(titulo)} na Bíblia: versículos sobre {no_meio(titulo, raiz)[0]} | Sola"
                extra = ""
            ant, pro = (ordem[n - 1] if n else None), (ordem[n + 1] if n + 1 < len(ordem) else None)
            corpo.append('<nav class="lex-viz">' +
                         (f'<a href="/{pasta}/{enderecos[ant]}/">‹ {e(titulo_de(ant, tit))}</a>' if ant else "<span></span>") +
                         (f'<a href="/{pasta}/{enderecos[pro]}/">{e(titulo_de(pro, tit))} ›</a>' if pro else "<span></span>") +
                         "</nav>")
            corpo.append(fonte)
            seo = cabeca_seo(site + caminho, f"{titulo} — {nome_acervo} | Sola", desc, "article",
                             [("Sola", "/"), (curto, f"/{pasta}/"), (titulo, caminho)]) + extra
            gravar(caminho, pagina(titulo=tipo_titulo, desc=desc, css=css, corpo="\n".join(corpo), seo=seo))

        # índices: por letra e geral
        letras = {}
        for k in ordem:
            letras.setdefault(slug_url(titulo_de(k, tit))[:1] or "outros", []).append(k)
        nav_letras = '<ul class="lex-faixas">' + "".join(
            f'<li><a href="/{pasta}/letra/{l}/">{l.upper()}</a></li>' for l in letras) + "</ul>"
        for l, ks in letras.items():
            caminho = f"/{pasta}/letra/{l}/"
            itens = "".join(f'<li><a href="/{pasta}/{enderecos[k]}/">{e(titulo_de(k, tit))}</a></li>' for k in ks)
            desc = f"{nome_acervo}: os {mil(len(ks))} verbetes com a letra {l.upper()}, em português, com as referências bíblicas."
            gravar(caminho, pagina(titulo=f"{nome_acervo}: letra {l.upper()} | Sola", desc=desc, css=css,
                                   corpo=f'<p class="lex-sobre"><a href="/{pasta}/">{nome_acervo}</a></p><h1>{curto}: {l.upper()}</h1>'
                                         f'{nav_letras}<ul class="lex-lista">{itens}</ul>{fonte}',
                                   seo=cabeca_seo(site + caminho, f"{nome_acervo}: {l.upper()}", desc, "website",
                                                  [("Sola", "/"), (curto, f"/{pasta}/"), (l.upper(), caminho)])))
        if pasta_dados == "dictionary":
            intro = (f"Os {mil(len(pt))} verbetes do Dicionário Bíblico de Easton em português: pessoas, lugares, objetos, "
                     "costumes e termos da Bíblia, com as referências que levam direto ao texto.")
            destaques = ["Covenant", "Atonement", "Justification", "Grace", "Elijah", "Jerusalem", "Passover", "Tabernacle"]
        else:
            intro = (f"Os {mil(len(pt))} temas do índice temático de Nave em português: cada assunto da Bíblia com os "
                     "versículos que tratam dele, organizados por tópico.")
            destaques = ["FAITH", "GRACE", "PRAYER", "JESUS, THE CHRIST", "LOVE", "REPENTANCE", "SIN", "HOLY SPIRIT"]
        destaques = [k for k in destaques if k in pt]
        caminho = f"/{pasta}/"
        gravar(caminho, pagina(titulo=f"{nome_acervo} em português — {mil(len(pt))} verbetes | Sola", desc=intro, css=css,
                               corpo=f'<h1>{nome_acervo}</h1><p class="lex-resumo">{e(intro)}</p>{caixa(chave_ctx, estilo=True)}<h2>Por letra</h2>{nav_letras}'
                                     '<h2>Para começar</h2><ul class="lex-lista">' +
                                     "".join(f'<li><a href="/{pasta}/{enderecos[k]}/">{e(titulo_de(k, tit))}</a></li>' for k in destaques)
                                     + f"</ul>{fonte}",
                               seo=cabeca_seo(site + caminho, nome_acervo, intro, "website", [("Sola", "/"), (curto, caminho)])))
        # endereços antigos → página que redireciona para o atual
        hist = historico.setdefault(pasta, {})
        hist.update({s: k for k, s in enderecos.items()})
        usados = set(enderecos.values()) | {"letra"}
        for s, k in hist.items():
            if s in usados or k not in enderecos:
                continue
            alvo = f"/{pasta}/{enderecos[k]}/"
            arq = destino / s / "index.html"
            arq.parent.mkdir(parents=True, exist_ok=True)
            arq.write_text(f'<!doctype html><html lang="pt-BR"><meta charset="utf-8"><title>{e(titulo_de(k, tit))} | Sola</title>'
                           f'<link rel="canonical" href="{site}{alvo}"><meta http-equiv="refresh" content="0; url={alvo}">'
                           f'<p>Este verbete mudou de endereço: <a href="{alvo}">{e(titulo_de(k, tit))}</a>.</p></html>\n',
                           encoding="utf-8")
        (raiz / "data" / pasta_dados / "enderecos.json").write_text(json.dumps(excecoes, ensure_ascii=False, sort_keys=True, indent=0) + "\n",
                                                encoding="utf-8")
    arq_hist.write_text(json.dumps(historico, ensure_ascii=False, indent=0, sort_keys=True) + "\n", encoding="utf-8")
    return urls
