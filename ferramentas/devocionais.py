"""Leituras diárias para a família (/familia/): importa dois devocionais clássicos em domínio público para data/familia/.

1. "Faith's Checkbook" de C. H. Spurgeon (1888, "Talão de cheques do banco da fé"): uma promessa da Bíblia e um
   comentário curto para cada dia do ano (366, com o 29 de fevereiro). Lido do checkbook.xml da CCEL
   (https://ccel.org/ccel/spurgeon/checkbook.xml, baixado para ferramentas/fontes/devocionais/). O versículo do dia vem
   da Bíblia Livre (pela referência da edição); o título e o comentário são traduzidos pelo Gemini
   (ferramentas/tradutor/gemini_familia.py), e a tradução é preservada quando o importador roda de novo.
   -> data/familia/spurgeon.json

2. "Daily Light on the Daily Path" (Bagster, 1875; edição de Louis Klopsch, Nova York, 1906): para cada dia, um
   versículo-tema e três ou quatro parágrafos feitos só de versículos, juntos por assunto. O livro é só a Escritura, então
   guardamos só as referências (lidas do rodapé de cada dia, no OCR do Internet Archive, item dailylightondail00klop,
   baixado para ferramentas/fontes/devocionais/dailylight.txt), e o texto é o da Bíblia Livre. No rodapé, o travessão
   liga versículos do mesmo parágrafo; ponto e o nome do livro abrem parágrafo novo.
   -> data/familia/luz-diaria.json

uso:  python3 ferramentas/devocionais.py            (depois: python3 ferramentas/gerar_paginas.py)
      python3 ferramentas/devocionais.py versos     (só refaz o texto das promessas, quando a Bíblia Livre muda)"""
import datetime, difflib, json, re, sys, unicodedata
from html import unescape
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(RAIZ / "ferramentas"))
from confissoes import bl, converter                     # noqa: E402

FONTES = RAIZ / "ferramentas" / "fontes" / "devocionais"
DESTINO = RAIZ / "data" / "familia"
MESES_EN = ["Jan", "Feb", "Mar", "Apr", "May", "June", "July", "Aug", "Sept", "Oct", "Nov", "Dec"]
MESES_CAIXA = ["JANUARY", "FEBRUARY", "MARCH", "APRIL", "MAY", "JUNE", "JULY", "AUGUST", "SEPTEMBER", "OCTOBER",
               "NOVEMBER", "DECEMBER"]
# erros do OCR nos nomes dos livros e referências que não existem na Bíblia Livre (a numeração dela é a da KJV)
OCR = {"psahns": "psalms", "psalm": "psalms", "pslams": "psalms", "pro": "proverbs", "prov": "proverbs",
       "eccles": "ecclesiastes", "rev": "revelation", "revela": "revelation", "song of solomon": "song of songs",
       "canticles": "song of songs", "phil": "philippians", "thess": "thessalonians", "cor": "corinthians",
       "psa": "psalms", "isa": "isaiah", "heb": "hebrews", "sam": "samuel", "titxis": "titus", "joshiia": "joshua",
       "nahima": "nahum"}
# erros de leitura do OCR nas referências (conferidos com o texto do dia) e o livro de um capítulo só ("Jude 24")
CORRECOES = {"Psalms 17: 23": "Psalms 37: 23", "Lamentations 13:": "Lamentations 3:", "Zephaniah 8: 17": "Zephaniah 3: 17",
             "CORINTmANS": "CORINTHIANS", "Ill PETER": "II PETER", "Luke 24: 4.-3.": "Luke 24: 4, 5.",
             "I  JOIC;  2:": "I JOHN 2:", "I  John  3:   G,": "I John 3: 6,", "11  CORINTHIANS": "II CORINTHIANS",
             "-  NUMBERS  10": "NUMBERS 10", ".JOHN  17": "JOHN 17", "proverbs  1:  33": "PROVERBS 1: 33",
             "GALATIAXS": "GALATIANS", "Ephe^ \nsians": "Ephesians", "Psa'ms": "Psalms", "8.- R<Kiiaiia": "8.— Romans",
             "Psalms  161:": "Psalms 141:", "— Timothy  2:  19": "— II Timothy 2: 19", "II  John  2:  6": "I John 2: 6",
             "I  Peter  4:  13.  Hebrews  7:": "I Peter 4: 13. Hebrews 7:"}


def ler(p, padrao=None):
    try:
        return json.loads(Path(p).read_text(encoding="utf-8"))
    except FileNotFoundError:
        return padrao


def gravar(nome, doc):
    DESTINO.mkdir(parents=True, exist_ok=True)
    (DESTINO / nome).write_text(json.dumps(doc, ensure_ascii=False, indent=1), encoding="utf-8")


def limpo(t):
    t = re.sub(r"<[^>]+>", "", t)
    return re.sub(r"\s+", " ", unescape(t)).strip()


def texto_bl(biblia, refs):
    """o texto da Bíblia Livre das referências [l, c, a, b] (os versículos juntos, sem números)"""
    partes = []
    for l, c, a, b, *_ in refs:
        caps = biblia[l]
        partes += [caps[c - 1][v - 1] for v in range(a, (b or a) + 1) if v <= len(caps[c - 1]) and caps[c - 1][v - 1]]
    return " ".join(partes)


def spurgeon(biblia, problemas):
    x = (FONTES / "checkbook.xml").read_text(encoding="utf-8")
    x = x[x.find('<div1 id="iii"'):x.find('<div1 id="xv"')]
    antigo = {d["d"]: d for d in (ler(DESTINO / "spurgeon.json", {}) or {}).get("dias", [])}
    dias = []
    for bloco in re.split(r'<p class="Date"[^>]*>', x)[1:]:
        m = re.match(r"\s*([A-Za-z]+)\.?\s+(\d+)\s*</p>", bloco)
        mes = [x[:3] for x in MESES_EN].index(m.group(1)[:3]) + 1
        d = f"{mes:02d}-{int(m.group(2)):02d}"
        titulo_en = limpo(re.search(r"<h3[^>]*>(.*?)</h3>", bloco, re.S).group(1))
        vq = re.search(r'<p class="VerseQuote"[^>]*>(.*?)</p>', bloco, re.S).group(1)
        refs = [r for o in re.findall(r'osisRef="Bible:([^"]+)"', vq) for r in converter(o, biblia, problemas)]
        verso_en = limpo(re.sub(r"<scripRef.*?</scripRef>", "", vq, flags=re.S))
        pars = [limpo(p) for p in re.findall(r'<p id="[^"]*"[^>]*>(.*?)</p>', bloco, re.S)]
        en = "\n\n".join(p for p in pars if p)
        if not refs:
            problemas.append(f"Spurgeon {d}: sem referência")
        dia = {"d": d, "titulo_en": titulo_en, "refs": refs, "verso": texto_bl(biblia, refs), "verso_en": verso_en,
               "en": en}
        velho = antigo.get(d, {})
        if velho.get("titulo"):
            dia["titulo"] = velho["titulo"]
        if velho.get("pt") and velho.get("en") == en:
            dia["pt"] = velho["pt"]
        dias.append(dia)
    if len(dias) != 366:
        problemas.append(f"Spurgeon: {len(dias)} dias (esperava 366)")
    return {"id": "spurgeon", "titulo": "Talão de cheques do banco da fé", "titulo_en": "Faith's Checkbook",
            "autor": "C. H. Spurgeon", "ano": 1888,
            "fonte": "C. H. Spurgeon, Faith's Checkbook (1888), domínio público. Texto da CCEL: "
                     "https://ccel.org/ccel/spurgeon/checkbook. Versículos da Bíblia Livre; tradução do comentário "
                     "feita pelo Sola com IA (pode conter imprecisões).",
            "dias": dias}


def nomes_livros():
    livros = json.loads((RAIZ / "data" / "books.json").read_text(encoding="utf-8"))["books"]
    nomes = {}
    for b in livros:
        en = b["en"].lower()
        nomes[en] = b["id"]
        m = re.match(r"([123]) (.+)", en)
        if m:                                             # "1 Samuel" -> "i samuel", "first samuel"
            nomes[f"{'i' * int(m.group(1))} {m.group(2)}"] = b["id"]
    nomes.update({"song of songs": "SNG", "psalms": "PSA", "psalm": "PSA"})
    return nomes


def sem_acento(t):
    return "".join(c for c in unicodedata.normalize("NFD", t) if unicodedata.category(c) != "Mn")


def luz_diaria(biblia, problemas):
    t = (FONTES / "dailylight.txt").read_text(encoding="utf-8")
    nomes = nomes_livros()
    cab = re.compile(r"^\s*(" + "|".join(MESES_CAIXA) + r")\s+(\d{1,2})\s*$", re.M)
    achados = list(cab.finditer(t))
    dias = {}
    # o rodapé de referências: começa no nome do livro em caixa-alta seguido de "cap: v"
    rodape = re.compile(r"^\s*((?:I{1,3} |Ill |[123] )?[A-Z][A-Za-z ]{2,}?)\.?\s+(\d+)\s*[:.\s]", re.M)
    anterior = None
    for i, m in enumerate(achados):
        d = f"{MESES_CAIXA.index(m.group(1)) + 1:02d}-{int(m.group(2)):02d}"
        if anterior and d <= anterior:                    # cabeçalho lido errado no OCR ("NOVEMBER 23" duas vezes)
            d = (datetime.date(2024, int(anterior[:2]), int(anterior[3:])) + datetime.timedelta(days=1)).strftime("%m-%d")
        anterior = d
        corpo = t[m.end():achados[i + 1].start() if i + 1 < len(achados) else len(t)]
        corpo = corpo.split("THE  FAMILY")[0]
        for a, b in CORRECOES.items():
            corpo = corpo.replace(a.replace(" ", "  "), b).replace(a, b)
        inicios = []
        for r in rodape.finditer(corpo):
            nome = re.sub(r"\s+", " ", r.group(1)).strip()
            if nome.isupper() and (nome.lower() in nomes or nome.lower() in OCR or nome.lower().split(" ")[-1] in nomes
                                   or re.sub(r"^(I{1,3}|ILL) ", "", nome).lower() in
                                   {"samuel", "kings", "chronicles", "corinthians", "thessalonians", "timothy", "peter", "john"}):
                inicios.append(r.start())
        if not inicios:
            problemas.append(f"Luz Diária {d}: rodapé não encontrado")
            continue
        if len(inicios) > 1:                              # o dia seguinte, sem cabeçalho no OCR
            seguinte = (datetime.date(2024, int(d[:2]), int(d[3:])) + datetime.timedelta(days=1)).strftime("%m-%d")
            fim2 = corpo[inicios[1]:]
            g2 = analisar(normalizar(fim2), nomes, biblia, problemas, seguinte)
            if g2 and seguinte not in dias:
                dias[seguinte] = g2
            corpo = corpo[:corpo.rfind("\n\n", 0, inicios[1]) if False else inicios[1]]
            # o texto do dia seguinte fica entre os dois rodapés: o primeiro rodapé termina na primeira linha em branco
        r_ini = inicios[0]
        refs_txt = corpo[r_ini:]
        fim_rod = re.search(r"\n\s*\n", refs_txt.strip("\n"))
        if fim_rod:
            refs_txt = refs_txt.strip("\n")[:fim_rod.start()]
        grupos = analisar(normalizar(refs_txt), nomes, biblia, problemas, d)
        if grupos:
            dias[d] = grupos
    lista = [{"d": d, "grupos": g} for d, g in sorted(dias.items())]
    if len(lista) < 366:
        faltam = [f"{mm:02d}-{dd:02d}" for mm in range(1, 13) for dd in range(1, 32)
                  if f"{mm:02d}-{dd:02d}" not in dias]
        problemas.append(f"Luz Diária: {len(lista)} dias; sem: {', '.join(faltam[:40])}")
    return {"id": "luz-diaria", "titulo": "Luz diária", "titulo_en": "Daily Light on the Daily Path",
            "autor": "Samuel Bagster", "ano": 1875,
            "fonte": "Daily Light on the Daily Path (Samuel Bagster, 1875; edição de Louis Klopsch, Nova York, 1906), "
                     "domínio público: a seleção e a ordem dos versículos são do livro; o texto é o da Bíblia Livre.",
            "dias": lista}


def normalizar(refs_txt):
    refs_txt = re.sub(r"-\s*\n\s*", "", refs_txt)                # "Revela-\ntion", "Mat-\nthew"
    refs_txt = re.sub(r"\n\s*\d{1,3}\s*$", "", refs_txt.strip())   # número de página solto no fim
    refs_txt = re.sub(r"\s+", " ", refs_txt).replace("—", " — ").replace(".John", "John")
    refs_txt = re.sub(r"\.\s*-\s*1\s+(?=[A-Z][a-z])", ". — I ", refs_txt)              # "3.-1 Peter" = "3.— I Peter"
    refs_txt = re.sub(r"(?<![A-Za-z])(?:H|IL|Il|Ill|11|ll)\s+(?=[A-Z][a-z]|[A-Z]{3})", "II ", refs_txt)  # "H Corinthians"
    refs_txt = re.sub(r"\b(Jude|JUDE|Philemon|PHILEMON|Obadiah|OBADIAH)\s+(\d)", r"\1 1: \2", refs_txt)
    return refs_txt


RE_REF = re.compile(r"((?:(?:I{1,3}|[123])\s+)?[A-Za-z][A-Za-z]+(?:\s+of\s+[A-Za-z]+)?)\.?\s+(\d+)\s*:\s*([\d,\s.\-–]+?)"
                    r"(?=\s*(?:—|\.?\s+(?:(?:I{1,3}|[123])\s+)?[A-Za-z]{3,}\.?\s+\d+\s*:|\.?\s*$))")


def analisar(txt, nomes, biblia, problemas, d):
    """'HEBREWS 4: 8. Jeremiah 9: 5.— Romans 7: 23. 24. ...' -> grupos de parágrafos [[l, c, a, b], ...]"""
    grupos, atual, pos = [], [], 0
    for m in RE_REF.finditer(txt):
        antes = txt[pos:m.start()]
        pos = m.end()
        nome = re.sub(r"\s+", " ", m.group(1)).strip().lower()
        nome = OCR.get(nome, nome)
        num = re.match(r"(i{1,3}|[123]) (.+)", nome)
        if num:
            n = num.group(1)
            n = len(n) if n.startswith("i") else int(n)
            nome = f"{n} {OCR.get(num.group(2), num.group(2))}"
        l = nomes.get(nome)
        if not l:                                         # erro de OCR no nome ("PhiHppians"): o nome mais parecido
            parecido = difflib.get_close_matches(nome, list(nomes), n=1, cutoff=.8)
            l = nomes[parecido[0]] if parecido else None
        if not l:
            problemas.append(f"Luz Diária {d}: livro não entendido: {m.group(0)!r}")
            continue
        c = int(m.group(2))
        trechos = []                                      # "3-5, 7, 8" -> [3, 5], [7, 8]; "11, 7" -> [11, 11], [7, 7]
        for parte in re.findall(r"\d+\s*[-–]\s*\d+|\d+", m.group(3)):
            ab = [int(x) for x in re.findall(r"\d+", parte)]
            a, b = ab[0], ab[-1]
            if trechos and a == trechos[-1][1] + 1:
                trechos[-1][1] = b
            else:
                trechos.append([a, b])
        def cabe(l):
            caps = biblia[l]
            return all(1 <= c <= len(caps) and 1 <= a <= b <= len(caps[c - 1]) for a, b in trechos)
        base = re.sub(r"^\d ", "", nome)
        if not cabe(l):                                   # número do livro perdido ou lido errado no OCR ("II John 2:6")
            outros = [nomes[f"{n} {base}"] for n in (1, 2, 3) if f"{n} {base}" in nomes]
            l = next((x for x in outros if cabe(x)), l)
        caps = biblia[l]
        validos = [[l, c, a, b] for a, b in trechos if 1 <= c <= len(caps) and 1 <= a <= b <= len(caps[c - 1])]
        if len(validos) < len(trechos):
            problemas.append(f"Luz Diária {d}: fora da Bíblia Livre: {m.group(0)!r}")
        if not validos:
            continue
        novo = "—" not in antes and atual
        if novo:
            grupos.append(atual)
            atual = []
        atual += validos
    if atual:
        grupos.append(atual)
    return grupos


def versos(biblia):
    """o texto das promessas do Spurgeon de novo, a partir da Bíblia Livre de agora"""
    doc, mudou = ler(DESTINO / "spurgeon.json"), 0
    for d in doc["dias"]:
        novo = texto_bl(biblia, d["refs"])
        mudou += novo != d["verso"]
        d["verso"] = novo
    gravar("spurgeon.json", doc)
    print(f"Spurgeon: {mudou} promessas atualizadas")


def main():
    if "versos" in sys.argv:
        return versos(bl())
    biblia, problemas = bl(), []
    sp = spurgeon(biblia, problemas)
    gravar("spurgeon.json", sp)
    luz = luz_diaria(biblia, problemas)
    gravar("luz-diaria.json", luz)
    feitos = sum(1 for x in sp["dias"] if x.get("pt"))
    print(f"Spurgeon: {len(sp['dias'])} dias ({feitos} traduzidos); Luz Diária: {len(luz['dias'])} dias, "
          f"{sum(len(r) for x in luz['dias'] for g in x['grupos'] for r in [g])} referências")
    for p in problemas:
        print("  !", p)


if __name__ == "__main__":
    main()
