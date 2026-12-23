#!/usr/bin/env python3
"""A escola do Sola: as aulas do "Seu caminho", em etapas (Começar, Fundamentos, Aprofundar, Avançado).

As aulas ficam em ferramentas/escola/<etapa>.py. Cada uma tem três partes: "aprenda" (texto curto), "faca" (a pessoa
trabalha com o próprio texto bíblico) e "confira" (perguntas com a resposta explicada), mais um "mais" (opcional) e o
"leva" (a frase do fim). Este script confere tudo e monta a versão que o app lê; ele para com erro se uma citação não
estiver igual no acervo, se uma atividade não cobrir o versículo ou se uma pergunta não tiver resposta.

Blocos de texto:
  "frase"                                     parágrafo (**negrito**)
  {"v": "ROM.8.28", "trecho": "..."}          versículo da tradução padrão; o trecho é opcional
  {"f": "breve-catecismo", "n": "3"}          confissão ou catecismo ("1.5" = capítulo.parágrafo; "par" = parte do credo)
  {"c": "calvin", "ref": "GEN.3.15", "trecho": "..."}   comentário
  {"abas": [[nome, texto, bloco?], ...]}      partes que se abrem com um toque
  {"lista": ["...", ...]}
Atividades:
  {"abrir": "GEN.3" ou "/endereço/", "texto"} abre o capítulo ou a página
  {"marcar": "GEN.3.15", "pede", "partes", "certas", "erro", "certo"}   tocar nos trechos certos (as partes somam o texto)
  {"ligar": pergunta, "opcoes", "itens": [[bloco, nº da opção]], "erro", "certo"}
  {"escrever": pergunta, "exemplo"}           resposta própria, com um exemplo para comparar
  {"lembrar": "PSA.119.11", "some": [palavras], "pede", "certo"}        completar de memória

O progresso de quem estuda é guardado pelo número da aula (est.progresso["aula-comecar"][0]): depois de publicada, uma
aula não muda de lugar; aula nova entra no fim da etapa.

O gerar_paginas.py chama gerar(): grava data/escola.json (o que o app lê), /comece/ e /comece/<aula>/ (o app com o texto
da aula já no HTML, para o Google). Sozinho, este arquivo só confere: python3 ferramentas/escola.py [--rascunho etapa] [--json arquivo]
O --rascunho confere uma etapa que ainda não está em ETAPAS, isto é, que o mantenedor ainda não aprovou."""
import html, importlib.util, json, re, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from traducao import TRAD

RAIZ = Path(__file__).resolve().parent.parent
DATA = RAIZ / "data"
ETAPAS = ["comecar"]
# as etapas que ainda não têm aulas: aparecem no mapa como "em preparo" (títulos aprovados pelo mantenedor no protótipo)
PROXIMAS = [
    {"id": "fundamentos", "titulo": "Fundamentos", "para": "A fé cristã em ordem, e como ler cada tipo de livro.",
     "titulos": ["Deus, a criação e a queda", "As alianças, de Adão a Cristo", "Cristo: profeta, sacerdote e rei", "Como Deus salva",
                 "Os Dez Mandamentos hoje", "A oração do Senhor", "Ler a lei e as histórias", "Ler salmos e provérbios", "Ler os profetas", "Ler as cartas"]},
    {"id": "aprofundar", "titulo": "Aprofundar", "para": "Estudar uma passagem inteira, com as ferramentas do Sola.",
     "titulos": ["O contexto vem primeiro", "A Escritura explica a Escritura", "Usar o original sem exagerar", "Ler Calvino com proveito",
                 "A Confissão de Westminster por dentro", "As Três Formas de Unidade", "A história da Igreja, dos Pais à Reforma", "Um estudo completo: Romanos 8:28–30"]},
    {"id": "avancado", "titulo": "Avançado", "para": "Grego, hebraico e os grandes livros da fé reformada.",
     "titulos": ["Grego: as primeiras letras", "Grego: o alfabeto inteiro", "Hebraico: as letras e a direção", "Estudar uma palavra do começo ao fim",
                 "As Institutas de Calvino, com guia", "Dort e as doutrinas da graça", "Agostinho e os Pais", "Preparar um estudo para ensinar"]},
]
LIVROS = {b["id"]: b for b in json.loads((DATA / "books.json").read_text())["books"]}
_cache = {}


class Erro(Exception):
    pass


def ler(caminho):
    if caminho not in _cache:
        _cache[caminho] = json.loads((DATA / caminho).read_text(encoding="utf-8"))
    return _cache[caminho]


def nome_livro(l):
    return "Salmo" if l == "PSA" else LIVROS[l]["pt"]


def versos(ref):
    """'GEN.3.15' ou '1CO.15.3-4' → (nome por extenso, texto)."""
    l, c, v = ref.split(".")
    a, _, b = v.partition("-")
    cap = ler(f"bibles/{TRAD}/{l}.json")[int(c) - 1]
    texto = " ".join(cap[i - 1] for i in range(int(a), int(b or a) + 1))
    return f"{nome_livro(l)} {c}:{a}" + (f"–{b}" if b else ""), texto


def exigir(trecho, texto, onde):
    limpo = lambda s: re.sub(r"\s+", " ", s).strip()
    if limpo(trecho) not in limpo(texto):
        raise Erro(f"{onde}: o trecho não está no texto: {trecho[:80]}")


def sem_titulo_salmo(ref, texto):
    # na Bíblia Livre o título do salmo vem no versículo 1 ("Salmo de Davi: O SENHOR é meu pastor")
    return re.sub(r"^(Salmo|Cântico)[^:]*:\s*", "", texto) if ref.startswith("PSA.") and ref.split(".")[2].split("-")[0] == "1" else texto


def confissao(b):
    doc, n = ler(f"confissoes/{b['f']}.json"), b["n"]
    if b["f"] == "credos":
        it = next(i for i in doc["itens"] if i["id"] == n)
        return it["titulo"], it["texto"][b["par"]], f"/confissoes/credos/{n}/"
    if "." in n:
        c, p = n.split(".")
        it = next(i for i in next(x for x in doc["partes"] if x["n"] == c)["itens"] if i["n"] == p)
        return f"{doc['titulo']} {n}", it["pt"], f"/confissoes/{b['f']}/{c}/"
    itens = doc["itens"] if "itens" in doc else [i for p in doc["partes"] for i in p["itens"]]
    it = next(i for i in itens if i["n"] == n)
    return f"{doc['titulo']}, pergunta {n}", it["r"], f"/confissoes/{b['f']}/{n}/"


def bloco(b, onde):
    if isinstance(b, str):
        return b
    if "v" in b:
        nome, texto = versos(b["v"])
        texto = sem_titulo_salmo(b["v"], texto)
        if "trecho" in b:
            exigir(b["trecho"], texto, onde)
        return {"cita": b.get("trecho", texto), "de": nome, "ref": b["v"]}
    if "f" in b:
        nome, texto, url = confissao(b)
        texto = re.sub(r"\[\d+\]", "", texto)
        if "trecho" in b:
            exigir(b["trecho"], texto, onde)
        return {"cita": f"…{b['trecho']}…" if "trecho" in b else texto, "de": nome, "url": url}
    if "c" in b:
        l, c, v = b["ref"].split(".")
        cap = ler(f"commentaries/{b['c']}/pt/{l}/{c}.json")
        exigir(b["trecho"], cap[v], onde)
        return {"cita": f"…{b['trecho'].rstrip('.')}…", "de": f"João Calvino, sobre {nome_livro(l)} {c}:{v}", "ref": b["ref"], "coment": 1}
    if "abas" in b:
        return {"abas": [[a[0], a[1], *[bloco(x, onde) for x in a[2:]]] for a in b["abas"]]}
    if "lista" in b:
        return b
    if "abrir" in b:
        return atividade(b, onde)
    raise Erro(f"{onde}: bloco desconhecido {list(b)}")


def atividade(a, onde):
    if "abrir" in a:
        alvo = a["abrir"]
        if alvo.startswith("/"):
            if not (RAIZ / alvo.strip("/") / "index.html").exists():
                raise Erro(f"{onde}: a página {alvo} não existe")
            return a
        l, c = alvo.split(".")
        cap = ler(f"bibles/{TRAD}/{l}.json")[int(c) - 1]
        palavras = sum(len(v.split()) for v in cap)
        nome = ("o " if l == "PSA" else "") + nome_livro(l) + " " + c
        return {**a, "titulo": nome, "min": max(1, round(palavras / 190))}
    if "marcar" in a:
        nome, texto = versos(a["marcar"])
        if " ".join(a["partes"]) != re.sub(r"\s+", " ", texto).strip():
            raise Erro(f"{onde}: as partes não somam o texto de {nome}:\n   {texto}\n   {' '.join(a['partes'])}")
        if not a["certas"] or max(a["certas"]) >= len(a["partes"]):
            raise Erro(f"{onde}: respostas certas fora das partes")
        return {**a, "de": nome}
    if "ligar" in a:
        if any(not 0 <= n < len(a["opcoes"]) for _, n in a["itens"]):
            raise Erro(f"{onde}: opção que não existe")
        return {**a, "itens": [[bloco(b, onde), n] for b, n in a["itens"]]}
    if "escrever" in a:
        return {**a, **({"ver": bloco({"v": a["ver"]}, onde)} if "ver" in a else {})}
    if "lembrar" in a:
        nome, texto = versos(a["lembrar"])
        pos = -1
        for p in a["some"]:
            pos = texto.find(p, pos + 1)
            if pos < 0:
                raise Erro(f"{onde}: “{p}” fora de ordem ou fora de {nome}")
        return {**a, "de": nome, "texto": texto}
    raise Erro(f"{onde}: atividade desconhecida {list(a)}")


def montar(etapas=None):
    saida, erros = [], []
    for id_ in etapas or ETAPAS:
        spec = importlib.util.spec_from_file_location(id_, Path(__file__).parent / "escola" / f"{id_}.py")
        m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
        aulas = []
        for n, a in enumerate(m.AULAS, 1):
            onde = f"{id_} {n} ({a['id']})"
            nova = {"id": a["id"], "titulo": a["titulo"], "min": a["min"], "leva": a["leva"], "confira": a["confira"]}
            for q in a["confira"]:
                if not 0 <= q["c"] < len(q["o"]) or not (q["e"] and q["d"]):
                    erros.append(f"{onde}: pergunta incompleta: {q['p']}")
            for parte, f in (("aprenda", bloco), ("faca", atividade)):
                nova[parte] = []
                for b in a[parte]:
                    try:
                        nova[parte].append(f(b, onde))
                    except (Erro, KeyError, StopIteration, IndexError) as e:
                        erros.append(str(e) if isinstance(e, Erro) else f"{onde}: {type(e).__name__} {e} em {str(b)[:90]}")
            if a.get("mais"):
                try:
                    nova["mais"] = [a["mais"][0], [bloco(b, onde) for b in a["mais"][1]]]
                except (Erro, KeyError, StopIteration) as e:
                    erros.append(f"{onde}: {e}")
            aulas.append(nova)
        saida.append({**m.ETAPA, "aulas": aulas})
    return saida, erros


# ---------- as páginas (/comece/ e /comece/<aula>/) ----------
e_ = html.escape


def t_(s):
    return re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", e_(s, quote=False))


def html_bloco(b, slug):
    """O mesmo desenho do blocoAula() do app.js (que assume quando carrega)."""
    if isinstance(b, str):
        return f"<p>{t_(b)}</p>"
    if "cita" in b:
        if "url" in b:
            fonte = f'<a href="{b["url"]}">{e_(b["de"])}</a>'
        else:
            l, c, v = b["ref"].split(".")
            fonte = f'<a href="/biblia/{slug[l]}/{c}/#v{v.split("-")[0]}">{e_(b["de"])}</a>'
        return f'<blockquote class="ec-cita">{e_(b["cita"], quote=False)}<cite>{fonte}</cite></blockquote>'
    if "lista" in b:
        return '<ul class="ec-lista">' + "".join(f"<li>{t_(x)}</li>" for x in b["lista"]) + "</ul>"
    if "abas" in b:
        bts = "".join(f'<button type="button"{" class=on" if not i else ""}>{e_(a[0])}</button>' for i, a in enumerate(b["abas"]))
        # sem JavaScript, as abas aparecem todas abertas
        return f'<noscript><style>.ec-aba[hidden]{{display:block!important}}</style></noscript><div class="ec-abas">{bts}</div>' + "".join(
            f'<div class="ec-aba"{" hidden" if i else ""}>' + (f"<p>{t_(a[1])}</p>" if a[1] else "") + "".join(html_bloco(x, slug) for x in a[2:]) + "</div>"
            for i, a in enumerate(b["abas"]))
    if "abrir" in b:
        alvo = b["abrir"]
        if not alvo.startswith("/"):
            l, c = alvo.split(".")
            alvo = f"/biblia/{slug[l]}/{c}/"
        return f'<p><a href="{alvo}">{"Abrir" if b["abrir"].startswith("/") else "Ler"} {e_(b["titulo"])}</a>. {t_(b["texto"])}</p>'
    return ""


def gerar(raiz, site, slug, cortar, cabeca_seo, montar_pagina):
    """Grava data/escola.json e as páginas; devolve os endereços. Para com erro se alguma citação não conferir."""
    import shutil
    etapas, erros = montar()
    if erros:
        raise SystemExit("ferramentas/escola: " + "\n  ".join(erros))
    (raiz / "data" / "escola.json").write_text(json.dumps({"etapas": etapas + PROXIMAS}, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    if (raiz / "comece").is_dir():
        shutil.rmtree(raiz / "comece")
    urls = []

    def gravar(caminho, titulo, desc, conteudo, trilha):
        url, desc = site + caminho, cortar(desc)
        destino = raiz / caminho.strip("/") / "index.html"
        destino.parent.mkdir(parents=True, exist_ok=True)
        destino.write_text(montar_pagina(vista="escola", rotulo="Bíblia", conteudo=conteudo, titulo=f"{titulo} — Sola", desc=desc,
                                         seo=cabeca_seo(url, f"{titulo} — Sola", desc, "website", trilha)), encoding="utf-8")
        urls.append(url)

    mapa = "".join(f'<section class="ec-etapa"><h2>{e_(et["titulo"])}</h2><p class="ec-para">{e_(et["para"])}</p><ol class="ec-lista-aulas">' + "".join(
        f'<li><a href="/comece/{a["id"]}/"><span class="ec-n">{n}</span><span class="ec-t">{e_(a["titulo"])}</span><span class="ec-m">{a["min"]} min</span></a></li>'
        for n, a in enumerate(et["aulas"], 1)) + f'</ol><p class="ec-fim-etapa">{e_(et["fim"])}</p></section>' for et in etapas) + "".join(
        f'<section class="ec-etapa ec-preparo"><h2>{e_(et["titulo"])}</h2><p class="ec-para">{e_(et["para"])}</p></section>' for et in PROXIMAS)
    gravar("/comece/", "Aprenda a estudar a Bíblia, do começo", "Aulas curtas e gratuitas para aprender a ler e estudar a Bíblia: você aprende, "
           "faz na própria Bíblia e confere se entendeu. Sem cadastro.",
           '<div class="escola"><h1>Da primeira leitura até ensinar outros</h1><p class="ec-intro">Quatro etapas, no seu ritmo. Cada aula leva uns dez '
           f'minutos: você aprende, faz na própria Bíblia e confere se entendeu.</p><div class="ec-etapas">{mapa}</div></div>',
           [("Sola", "/"), ("Seu caminho", "/comece/")])
    for et in etapas:
        for n, a in enumerate(et["aulas"], 1):
            primeira = next(b for b in a["aprenda"] if isinstance(b, str))
            depois = "".join(f"<li>{t_(x.get('pede') or x.get('ligar') or x.get('escrever') or ('Ler ' + x['titulo'] + '. ' + x['texto']))}</li>" for x in a["faca"])
            gravar(f"/comece/{a['id']}/", a["titulo"], f"{primeira.rstrip(':')} Aula {n} de {len(et['aulas'])} da etapa {et['titulo']}, gratuita.",
                   f'<div class="escola ec-aula"><a class="ec-volta" href="/comece/">‹ Todas as aulas</a><p class="ec-onde">{e_(et["titulo"])}, aula {n} de {len(et["aulas"])}</p>'
                   f'<h1>{e_(a["titulo"])}</h1><ol class="ec-partes"><li class="on">Aprenda</li><li>Faça</li><li>Confira</li></ol>'
                   + "".join(html_bloco(b, slug) for b in a["aprenda"])
                   + f'<h2>Faça</h2><ul class="ec-lista">{depois}</ul><h2>Confira</h2><ul class="ec-lista">'
                   + "".join(f"<li>{t_(q['p'])}</li>" for q in a["confira"]) + "</ul></div>",
                   [("Sola", "/"), ("Seu caminho", "/comece/"), (a["titulo"], f"/comece/{a['id']}/")])
    return urls


if __name__ == "__main__":
    etapas, erros = montar([sys.argv[sys.argv.index("--rascunho") + 1]] if "--rascunho" in sys.argv else None)
    for e in erros:
        print("  !", e)
    if "--json" in sys.argv:
        Path(sys.argv[sys.argv.index("--json") + 1]).write_text(json.dumps(etapas, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print("; ".join(f"{e['titulo']}: {len(e['aulas'])} aulas" for e in etapas) + (f"; {len(erros)} erros" if erros else "; citações conferidas"))
    sys.exit(1 if erros else 0)
