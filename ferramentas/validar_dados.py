"""Confere os dados do site antes de publicar. Sai com erro se algo essencial estiver quebrado.
    python3 ferramentas/validar_dados.py
Roda em segundos; o GitHub Actions (.github/workflows/verificar.yml) roda a cada envio."""
import json, re, sys, unicodedata
from pathlib import Path
from traducao import FICHAS, TEXTO_PT, TRAD

DATA = Path(__file__).resolve().parent.parent / "data"
erros, avisos = [], []


def ler(p):
    try:
        return json.loads(Path(p).read_text(encoding="utf-8"))
    except Exception as ex:   # arquivo ausente ou JSON inválido
        erros.append(f"{Path(p).relative_to(DATA)}: {ex.__class__.__name__}")
        return None


def conferir_recados():
    """Recado do tradutor automático gravado como se fosse o texto ("o texto que você enviou está em inglês…")."""
    recado = re.compile(r"texto que você (?:me )?(?:enviou|mandou|forneceu)|fidelidade ao texto|versões prontas|Vou traduzi-lo"
                        r"|modelo de linguagem|[Aa]qui está a tradução|não há texto para traduzir|citações bíblicas são traduzidas")
    arqs = list((DATA / "commentaries").glob("*/pt/*/*.json"))
    for pasta in ("dictionary/pt", "topics/pt", "pais", "leituras", "livros", "familia", "confissoes"):
        arqs += (DATA / pasta).glob("*.json")
    for arq in arqs:
        for m in recado.finditer(arq.read_text(encoding="utf-8")):
            erros.append(f"{arq.relative_to(DATA)}: recado do tradutor no texto: “{m.group()}”")


def conferir_apelidos():
    """As regras do apelido da página pública estão no app.js (aviso na hora) e no supabase.sql (quem decide):
    as listas têm de ser as mesmas nos dois."""
    js = (DATA.parent / "app.js").read_text(encoding="utf-8")
    sql = (DATA.parent / "ferramentas" / "supabase.sql").read_text(encoding="utf-8")
    palavras = lambda txt: sorted(re.findall(r"'([a-z0-9-]+)'", txt) or re.findall(r'"([a-z0-9-]+)"', txt))
    js_listas = [palavras(re.search(r"const APELIDO_%s = \[(.*?)\];" % n, js, re.S).group(1)) for n in ("RESERVADOS", "PROIBIDOS")]
    sql_listas = [palavras(re.search(r"%s \(array\[(.*?)\]\)" % op, sql, re.S).group(1)) for op in ("<> all", "= any")]
    js_regex = [re.search(r"const APELIDO_%s = /(.*?)/;" % n, js).group(1) for n in ("RAIZES", "SEMPRE")]
    sql_regex = [re.search(r"s ~ '(.*?)'\)", sql).group(1), re.search(r"!~ '(.*?)';", sql).group(1)]
    if js_listas != sql_listas or js_regex != sql_regex:
        erros.append("as regras do apelido (APELIDO_* no app.js) diferem das de apelido_permitido() em ferramentas/supabase.sql")


def conferir_safari():
    """Regex com lookbehind ((?<= e (?<!) só funciona no Safari do iOS 16.4 em diante: nos iPhones mais antigos o
    arquivo inteiro deixa de carregar e o site fica sem nenhum botão (dez/2026, num iPhone 11). Fora do JS do site."""
    nomes = ["app.js", "sw.js", "ouvir.js", "contar.js", "leitor/leitor.js", "leitor/conta.js"] + [f"cenas/{a.name}" for a in sorted((DATA.parent / "cenas").glob("*.js"))]
    for nome in nomes + ["vendor/three/three.min.js"]:
        for n, linha in enumerate((DATA.parent / nome).read_text(encoding="utf-8").splitlines(), 1):
            if re.search(r"\(\?<[=!]", linha):
                erros.append(f"{nome}:{n}: regex com lookbehind ((?<= ou (?<!) quebra o site inteiro no Safari antes do iOS 16.4")
    for arq in sorted((DATA.parent / "ferramentas" / "paginas").glob("*.html")):
        if re.search(r"\(\?<[=!]", arq.read_text(encoding="utf-8")):
            erros.append(f"ferramentas/paginas/{arq.name}: regex com lookbehind quebra o script no Safari antes do iOS 16.4")


def conferir_conta():
    """o endereço e a chave pública do Supabase estão no app.js e no leitor/conta.js (a sala de leitura não carrega o app)"""
    pares = [re.search(r'CONTA = \{ url: ?"([^"]+)", chave: ?"([^"]+)"', (DATA.parent / a).read_text(encoding="utf-8")).groups() for a in ("app.js", "leitor/conta.js")]
    if pares[0] != pares[1]:
        erros.append("a constante CONTA do leitor/conta.js difere da do app.js")


def main():
    conferir_apelidos()
    conferir_conta()
    conferir_safari()
    meta = ler(DATA / "books.json")
    livros = meta["books"]
    assert len(livros) == 66, "books.json deveria ter 66 livros"
    # as fichas das traduções (ferramentas/traducao.py): uma padrão por idioma, com licença; a que tem direitos, com os autores
    for lang in ("pt", "en", "es"):
        if sum(1 for f in FICHAS if f["lang"] == lang and f.get("padrao")) != 1:
            erros.append(f"books.json: o idioma {lang} precisa de exatamente uma tradução com \"padrao\"")
    for f in FICHAS:
        falta = [k for k in ("name", "voz", "licenca", "edicao") + (() if "domínio público" in f.get("licenca", "") else
                 ("autores", "licenca_url", "url", "ajustes")) if not f.get(k)]
        if falta:
            erros.append(f"books.json: a tradução {f['id']} está sem {', '.join(falta)}")
    lexico = {l: ler(DATA / "strongs" / f"{l}.json") or {} for l in "GH"}
    autores = {a: set((ler(DATA / "commentaries" / a / "manifest.json") or {}).get("books", [])) for a in ("calvin", "henry")}
    palavras = sem_lexico = em_ingles = 0

    for b in livros:
        i, at = b["id"], b["t"] == "AT"
        # texto bíblico: todas as traduções com o número certo de capítulos
        textos = {}
        for tr in [f["id"] for f in FICHAS] + ["orig"] + ([] if at else ["byz"]):
            t = textos[tr] = ler(DATA / "bibles" / tr / f"{i}.json")
            if t is not None and len(t) != b["ch"]:
                erros.append(f"bibles/{tr}/{i}: {len(t)} capítulos, esperados {b['ch']}")
        base = textos.get(TRAD) or []   # a tradução em português
        for cap in range(1, b["ch"] + 1):
            # interlinear: um arquivo por capítulo, alinhado com a numeração das traduções
            arq = DATA / "interlinear" / i / f"{cap}.json"
            if not arq.exists():
                erros.append(f"interlinear/{i}/{cap}.json não existe")
                continue
            inter = ler(arq) or []
            esperado = len(base[cap - 1]) if len(base) >= cap else 0
            if len(inter) != esperado:
                erros.append(f"interlinear/{i}/{cap}: {len(inter)} versículos, a tradução tem {esperado}")
            if any(not verso and base[cap - 1][n] for n, verso in enumerate(inter[:esperado])):
                erros.append(f"interlinear/{i}/{cap}: versículo com texto na tradução e sem palavras no original")
            for verso in inter:
                for p in verso:
                    palavras += 1
                    if len(p) != 4:
                        erros.append(f"interlinear/{i}/{cap}: palavra com {len(p)} campos")
                    elif p[2] and p[2] not in lexico.get(p[2][0], {}):
                        sem_lexico += 1
            if not (DATA / "crossrefs" / i / f"{cap}.json").exists():
                erros.append(f"crossrefs/{i}/{cap}.json não existe")
        # comentário: quem está no manifesto tem pasta, e a tradução não cobre capítulo que não existe
        for autor, lista in autores.items():
            if i in lista and not (DATA / "commentaries" / autor / i).is_dir():
                erros.append(f"commentaries/{autor}/{i}: está no manifesto mas a pasta não existe")

    for autor in autores:
        for sub_pt in ("pt", "pt-v2"):
            pasta_pt = DATA / "commentaries" / autor / sub_pt
            if not pasta_pt.is_dir():
                continue
            for arq in pasta_pt.glob("*/*.json"):
                ler(arq)
                if not (DATA / "commentaries" / autor / arq.parent.name / arq.name).exists():
                    erros.append(f"commentaries/{autor}/{sub_pt}/{arq.parent.name}/{arq.name}: tradução sem o original")
    conferir_recados()
    # os autores que ficam no Cloudflare: cada capítulo que o índice promete tem de existir no livro
    extras = (ler(DATA / "commentaries" / "autores.json") or {}).get("autores", {})
    for autor, obra in extras.items():
        for i, d in obra.items():
            total = next((b["ch"] for b in livros if b["id"] == i), 0)
            if not d.get("v") or any(not 1 <= c <= total for c in d.get("pt", []) + d.get("en", [])):
                erros.append(f"commentaries/autores.json: {autor} em {i} sem versão ou com capítulo que não existe")
    sem_comentario = [b["id"] for b in livros if b["id"] not in autores["calvin"] | autores["henry"]]
    for tipo in ("dictionary", "topics"):
        indice = ler(DATA / tipo / "index.json") or []
        letras = {n[0].upper() for n in indice}
        for letra in letras:
            for pasta in ("", "pt/"):
                if not (DATA / tipo / f"{pasta}{letra}.json").exists():
                    erros.append(f"{tipo}/{pasta}{letra}.json não existe")
        # na pasta pt/ só ficam as letras: outro .json ali (como um enderecos.json perdido) era lido como verbetes
        for arq in (DATA / tipo / "pt").glob("*.json"):
            if not re.fullmatch(r"[A-Z]\.json", arq.name):
                erros.append(f"{tipo}/pt/{arq.name}: só A.json…Z.json devem ficar nesta pasta")
            else:
                for k, v in (ler(arq) or {}).items():
                    if k != "__pt" and not isinstance(v, list):
                        erros.append(f"{tipo}/pt/{arq.name}: o verbete {k} não é uma lista de linhas")
    for nome in ("context.json", "plans.json", "timeline.json", "places.json", "journeys.json"):
        ler(DATA / nome)
    # linha do tempo: um evento com "u" leva a uma página do Sola (confissão, Pais, leituras), que precisa existir
    for era in (ler(DATA / "timeline.json") or {}).get("eras", []):
        for ev in era["eventos"]:
            u = ev.get("u")
            if u and not (u.startswith("/") and u.endswith("/") and (DATA.parent / u.strip("/") / "index.html").exists()):
                erros.append(f"timeline.json: {ev['d']} {ev['t'][:40]}: a página {u} não existe")
            if not (ev.get("r") or u) and not era.get("igreja"):
                erros.append(f"timeline.json: {ev['d']} {ev['t'][:40]}: sem referência nem página")

    # Confissão de Westminster (doutrinas.json, gerado de data/confissoes/ por gerar_doutrinas.py): cada prova existe
    # na Bíblia Livre ("b" = 999 é até o fim do capítulo)
    textos_bl = {}
    for d in ler(DATA / "topics" / "doutrinas.json") or []:
        for s in d["sec"]:
            for l, c, a, b in s["v"]:
                if l not in textos_bl:
                    textos_bl[l] = ler(TEXTO_PT / f"{l}.json") or []
                caps = textos_bl[l]
                if not (1 <= c <= len(caps) and 1 <= a <= len(caps[c - 1]) and (b == 999 or a <= b <= len(caps[c - 1]))):
                    erros.append(f"doutrinas.json {d['id']}: {l} {c}:{a}-{b} não existe")
    for arq in sorted((DATA / "confissoes").glob("*.json")):
        if arq.name == "busca.json":                     # o índice da busca (gerado), não é um documento
            continue
        doc = ler(arq)
        itens = doc.get("itens", []) + [i for p in doc.get("partes", []) for i in p["itens"]]
        for it in itens:
            en, pt = it.get("en") or it.get("r_en", ""), it.get("pt") or it.get("r", "")
            if pt and sorted(re.findall(r"\[\d+\]", en)) != sorted(re.findall(r"\[\d+\]", pt)):
                erros.append(f"confissoes/{arq.name} {it['n']}: marcadores de prova diferentes no português")
    ids = {b["id"] for b in livros}
    caps_livro = {b["id"]: b["ch"] for b in livros}
    for plano in ler(DATA / "plans.json") or []:
        if plano.get("doc"):   # plano de catecismo: cada dia são números de perguntas do documento
            doc = ler(DATA / "confissoes" / f"{plano['doc']}.json") or {"itens": []}
            numeros = {int(i["n"]) for i in doc["itens"]}
            usados = [n for dia in plano["dias"] for n in dia]
            if any(n not in numeros for n in usados) or sorted(usados) != sorted(numeros):
                erros.append(f"plans.json {plano['id']}: as perguntas dos dias não batem com confissoes/{plano['doc']}.json")
            continue
        grupos = plano.get("grupos")
        if grupos and (len(grupos) != len(plano["dias"]) or any(sum(g) != len(d) for g, d in zip(grupos, plano["dias"]))):
            erros.append(f"plans.json {plano['id']}: grupos não batem com as leituras dos dias")
        for dia in plano["dias"]:
            for item in dia:
                l, c = item[0], item[1]
                if l not in ids:
                    erros.append(f"plans.json: livro desconhecido {l}")
                elif not 1 <= c <= caps_livro[l] or len(item) not in (2, 4) or (len(item) == 4 and not 1 <= item[2] <= item[3]):
                    erros.append(f"plans.json {plano['id']}: leitura inválida {item}")

    # as aulas do "Seu caminho" (ferramentas/escola/): cada citação confere com a Bíblia Livre, os catecismos e Calvino
    import escola
    etapas, falhas = escola.montar()
    erros.extend(f"escola: {f}" for f in falhas)
    publicadas = {e["id"]: [a["id"] for a in e.get("aulas", [])] for e in (ler(DATA / "escola.json") or {"etapas": []})["etapas"]}
    for e in etapas:
        if publicadas.get(e["id"]) != [a["id"] for a in e["aulas"]]:
            erros.append(f"escola.json: a etapa {e['id']} está diferente de ferramentas/escola/ (rode o gerar_paginas.py)")

    # palavras-chave sublinhadas: posições dentro do versículo da Bíblia Livre, sem sobreposição, com palavra no índice
    # e em cima de uma das formas da palavra (se o texto da Bíblia mudar sem rodar o gerar_palavras.py, a marca escorrega)
    import gerar_palavras as gp
    formas = {s: [gp.padrao(l["formas"])] for s, l in gp.LEMAS.items()}
    for (_, s, _), c in gp.CONTEXTOS.items():
        if c["formas"]:
            formas[s].append(gp.padrao(c["formas"]))
    for tm in gp.TERMOS:
        formas["v:" + (tm["id"] or gp.slug(tm["palavra"]))] = [gp.padrao(tm["formas"])]
    indice = ler(DATA / "palavras" / "indice.json")
    sublinhadas = 0
    if indice:
        for arq in (DATA / "palavras").glob("*.json"):
            if arq.stem != "indice" and arq.stem not in indice["livros"]:
                erros.append(f"palavras/{arq.name}: não está no índice")
        for i in indice["livros"]:
            texto, do_livro = ler(TEXTO_PT / f"{i}.json") or [], ler(DATA / "palavras" / f"{i}.json") or {}
            for cap, versos in do_livro.items():
                for v, marcas in versos.items():
                    try:
                        verso = texto[int(cap) - 1][int(v) - 1]
                    except (IndexError, ValueError):
                        erros.append(f"palavras/{i} {cap}:{v}: versículo não existe na Bíblia Livre")
                        continue
                    fim = 0
                    for m in marcas:
                        sublinhadas += 1
                        if not (fim <= m[0] < m[1] <= len(verso)) or not verso[m[0]:m[1]].strip():
                            erros.append(f"palavras/{i} {cap}:{v}: posição {m[:2]} fora do versículo ou sobreposta")
                        elif not any(r.match(verso, m[0]) for r in formas.get(m[2], [])):
                            erros.append(f"palavras/{i} {cap}:{v}: “{verso[m[0]:m[1]]}” não é uma forma de {m[2]} (rode o gerar_palavras.py)")
                        if str(m[2]).startswith("v:"):         # vocabulário: [início, fim, "v:id", strong?]
                            if m[2] not in indice.get("termos", {}):
                                erros.append(f"palavras/{i} {cap}:{v}: {m[2]} não está no índice")
                            if len(m) > 3 and m[3] not in indice.get("orig", {}):
                                erros.append(f"palavras/{i} {cap}:{v}: {m[3]} sem a palavra original no índice")
                        elif m[2] not in indice["lemas"]:
                            erros.append(f"palavras/{i} {cap}:{v}: {m[2]} não está no índice")
                        fim = m[1]
        avisos.append(f"{sublinhadas} palavras-chave sublinhadas")

    # Pais da Igreja (data/pais/, ferramentas/pais_ccel.py): marcadores [n] da tradução iguais aos do inglês, provas na Bíblia
    ids = {b["id"] for b in livros}
    for arq in sorted((DATA / "pais").glob("*.json")):
        obra, traduzidas = ler(arq), 0
        for l in obra["livros"]:
            for c in l["caps"]:
                for sc in c["secoes"]:
                    onde = f"pais/{arq.stem} {l['n']}.{c['n']} §{sc['n']}"
                    marcas = sorted(set(re.findall(r"\[(\d+)\]", sc["en"])), key=int)
                    if marcas != sorted(sc["provas"], key=int):
                        erros.append(f"{onde}: marcadores do inglês {marcas} ≠ provas {sorted(sc['provas'], key=int)}")
                    if sc.get("pt"):
                        traduzidas += 1
                        if sorted(re.findall(r"\[\d+\]", sc["pt"])) != sorted(re.findall(r"\[\d+\]", sc["en"])):
                            erros.append(f"{onde}: marcadores [n] da tradução diferentes dos do inglês")
                    for refs in sc["provas"].values():
                        for r in refs:
                            if r[0] not in ids:
                                erros.append(f"{onde}: livro {r[0]} desconhecido")
        avisos.append(f"pais/{arq.stem}: {traduzidas} seções traduzidas")

    # o grego do interlinear é o mesmo do texto grego (Textus Receptus), palavra por palavra. A comparação é pelo livro
    # inteiro porque a divisão dos versículos difere em alguns lugares (o interlinear segue a da Bíblia Livre)
    letras = lambda s: "".join(c for c in unicodedata.normalize("NFD", s.lower()) if "α" <= c <= "ω")
    for b in livros:
        if b["t"] != "NT":
            continue
        caps = [ler(DATA / "interlinear" / b["id"] / f"{c}.json") or [] for c in range(1, b["ch"] + 1)]
        do_inter = [x for c in caps for v in c for x in [letras(p[0]) for p in v] if x]
        do_texto = [x for c in ler(DATA / "bibles" / "orig" / f"{b['id']}.json") or [] for v in c for x in map(letras, v.split()) if x]
        if do_inter != do_texto:
            k = next((k for k, (x, y) in enumerate(zip(do_inter, do_texto)) if x != y), min(len(do_inter), len(do_texto)))
            erros.append(f"interlinear/{b['id']}: o grego difere do texto de bibles/orig na palavra {k + 1} "
                         f"({' '.join(do_inter[k:k + 3])} × {' '.join(do_texto[k:k + 3])})")

    # sala de leitura (data/livros/, ferramentas/tradutor/livro_openai.py): marcas, falas e parágrafos do português iguais aos do
    # inglês, provas na Bíblia, e toda gravura do livro na pasta
    sys.path.insert(0, str(DATA.parent / "ferramentas" / "tradutor"))
    from livro_openai import problemas_secao
    from gravuras_peregrino import GRAVURAS
    for arq in sorted((DATA / "livros").glob("*.json")):
        secoes = {s["n"]: s for c in (ler(arq) or {"caps": []})["caps"] for s in c["secoes"]}
        for n, s in secoes.items():
            for p in problemas_secao(s["en"], s["pt"]) if s.get("pt") else []:
                erros.append(f"livros/{arq.name} § {n}: {p}")
            for k, refs in s["provas"].items():
                if f"[{k}]" not in s["en"]:
                    erros.append(f"livros/{arq.name} § {n}: a prova {k} não tem marca no texto")
                for l, c, a, b in refs:
                    if l not in textos_bl:
                        textos_bl[l] = ler(DATA / "bibles" / TRAD / f"{l}.json") or []
                    if not (1 <= c <= len(textos_bl[l]) and (not a or a <= b <= len(textos_bl[l][c - 1]))):
                        erros.append(f"livros/{arq.name} § {n}: prova {l} {c}:{a}-{b} não existe na Bíblia Livre")
        if arq.stem == "o-peregrino":
            for nome, g in GRAVURAS.items():
                if g[3] not in secoes or not (DATA.parent / "leitor" / "gravuras" / arq.stem / f"{nome}.webp").exists():
                    erros.append(f"gravuras_peregrino.py: {nome}: sem a seção {g[3]} ou sem o arquivo .webp")
    # leituras em família (data/familia/, ferramentas/devocionais.py): 366 dias, referências na Bíblia Livre
    if (DATA / "familia" / "spurgeon.json").exists():
        from devocionais import texto_bl
        biblia_pt = {b["id"]: ler(TEXTO_PT / f"{b['id']}.json") or [] for b in livros}
        for nome in ("spurgeon", "luz-diaria"):
            doc = ler(DATA / "familia" / f"{nome}.json")
            if len(doc["dias"]) != 366 or len({d["d"] for d in doc["dias"]}) != 366:
                erros.append(f"familia/{nome}: {len(doc['dias'])} dias (esperava 366, um por data)")
            if nome == "spurgeon":
                velhas = [d["d"] for d in doc["dias"] if d["verso"] != texto_bl(biblia_pt, d["refs"])]
                if velhas:
                    erros.append(f"familia/spurgeon: promessa diferente da Bíblia Livre em {velhas[:5]} (rode devocionais.py versos)")
            for d in doc["dias"]:
                refs = d.get("refs") or [r for g in d.get("grupos", []) for r in g]
                if not refs:
                    erros.append(f"familia/{nome} {d['d']}: sem referências")
                for r in refs:
                    if r[0] not in ids:
                        erros.append(f"familia/{nome} {d['d']}: livro {r[0]} desconhecido")
                if d.get("pt") and len(d["pt"].split("\n\n")) != len(d["en"].split("\n\n")):
                    erros.append(f"familia/{nome} {d['d']}: parágrafos da tradução diferentes dos do inglês")
        avisos.append(f"familia/spurgeon: {sum(1 for d in ler(DATA / 'familia' / 'spurgeon.json')['dias'] if d.get('pt'))} dias traduzidos")

    if sem_lexico > palavras * 0.002:
        erros.append(f"{sem_lexico} palavras do interlinear apontam para um Strong que não está no léxico")
    elif sem_lexico:
        avisos.append(f"{sem_lexico} palavras do interlinear com Strong fora do léxico")
    avisos.append(f"livros sem comentário: {', '.join(sem_comentario) or 'nenhum'}")
    print(f"{palavras} palavras no interlinear, {len(livros)} livros")
    for a in avisos:
        print("aviso:", a)
    for x in erros[:40]:
        print("ERRO:", x)
    if erros:
        sys.exit(f"{len(erros)} erro(s) nos dados")
    print("dados íntegros")


if __name__ == "__main__":
    main()
