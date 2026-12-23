"""O interlinear do Novo Testamento no Textus Receptus, o texto grego que a tradução do site segue.

A fonte das palavras, glosas e gramática (STEPBible, TAGNT) segue o texto crítico, mas marca em cada palavra as
edições que a trazem e, à parte, a forma das outras edições. O texto do Textus Receptus vem de Maurice Robinson
(byztxt/greektext-textus-receptus, domínio público), que separa as duas edições com `| Estêvão 1550 | Scrivener 1894 |`
e traz Strong e gramática de cada palavra. Vale a de SCRIVENER (1894): é a base da King James e a que a Bíblia Livre
segue (Rm 12:11 "Servi ao Senhor", 1Jo 2:23, Ap 16:5).

Cada palavra do Textus Receptus é procurada no mesmo versículo do TAGNT: (1) a mesma palavra; (2) a mesma com outra
grafia (Δαυίδ/Δαβίδ, εἶπαν/εἶπον), que sai na grafia do Textus Receptus; (3) a forma que o TAGNT dá para as outras
edições; (4) a que só existe no Textus Receptus entra com o Strong e a gramática de Robinson, acentuada como nas
outras vezes em que aparece no Novo Testamento.

fonte_tr() é o que o stepbible.fonte_nt() devolve; daí o corrigir_glosas.py e os outros scripts trabalham com o
mesmo texto. Comandos (na raiz do repositório):

  python3 ferramentas/interlinear_tr.py relatorio    # o que casou, o que é grafia, o que é novo (não grava)
  python3 ferramentas/interlinear_tr.py aplicar      # grava data/interlinear (NT), data/bibles/orig (NT) e leva as
                                                     # correções de glosas_llm.json e glosas_manuais.json para o novo
                                                     # lugar de cada palavra; idempotente
Depois: python3 ferramentas/corrigir_glosas.py aplicar, até o --conferir dar 0 capítulos."""
import collections, difflib, functools, json, re, sys, unicodedata, urllib.parse, urllib.request
from pathlib import Path

AQUI = Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI))
import stepbible as sb   # noqa: E402

PASTA = sb.FONTES / "textus-receptus"
URL = "https://raw.githubusercontent.com/byztxt/greektext-textus-receptus/master/parsed/"
URL_TAGNT = "https://raw.githubusercontent.com/STEPBible/STEPBible-Data/master/Translators%20Amalgamated%20OT%2BNT/"
ARQUIVOS = {"MAT": "MT", "MRK": "MR", "LUK": "LU", "JHN": "JOH", "ACT": "AC", "ROM": "RO", "1CO": "1CO", "2CO": "2CO",
            "GAL": "GA", "EPH": "EPH", "PHP": "PHP", "COL": "COL", "1TH": "1TH", "2TH": "2TH", "1TI": "1TI",
            "2TI": "2TI", "TIT": "TIT", "PHM": "PHM", "HEB": "HEB", "JAS": "JAS", "1PE": "1PE", "2PE": "2PE",
            "1JN": "1JO", "2JN": "2JO", "3JN": "3JO", "JUD": "JUDE", "REV": "RE"}
BETA = str.maketrans("abgdezhqiklmnxoprsvtufcyw", "αβγδεζηθικλμνξοπρσςτυφχψω")

# A divisão dos versículos é a da Bíblia Livre: (livro, cap, v de onde, palavra que começa, v para onde, "fim"|"começo").
# None = até o fim do versículo.
MUDA = [
    ("LUK", 22, 66, "λεγοντες", None, 67, "começo"),
    ("ROM", 3, 26, "εν", "θεου", 25, "fim"),
    ("2CO", 1, 6, "και η ελπις", None, 7, "começo"),
    ("2CO", 8, 13, "αλλ εξ", None, 14, "começo"),
    ("3JN", 1, 14, "ειρηνη", None, 15, "começo"),
    ("REV", 13, 1, "και εσταθην", "θαλασσης", (12, 18), "fim"),
]
# Palavras do Textus Receptus que o TAGNT não traz em lugar nenhum: a forma acentuada
ACENTOS = {
    "μηγε": "μήγε", "αραγε": "ἄραγε", "εννενηκονταεννεα": "ἐννενηκονταεννέα", "σιμεων": "Σιμεών", "σιχεμ": "Σιχέμ",
    "λυδδαν": "Λύδδαν", "ειπως": "εἴπως", "βεελζεβουβ": "Βεελζεβούβ", "βαρ": "Βὰρ", "επεκαθισαν": "ἐπεκάθισαν",
    "ογδοηκοντατεσσαρων": "ὀγδοηκοντατεσσάρων", "ιαννα": "Ἰαννά", "σεμει": "Σεμεΐ", "μεναμ": "Μενάμ",
    "ελπιζητε": "ἐλπίζητε", "αντιπεραν": "ἀντιπέραν", "εταρασσεν": "ἐτάρασσεν", "ερευνατε": "ἐρευνᾶτε",
    "εικοσιπεντε": "εἰκοσιπέντε", "πεντηκοντατριων": "πεντηκοντατριῶν", "εικοσιν": "εἴκοσιν",
    "ακελδαμα": "Ἀκελδαμά", "σαπφειρη": "Σαπφείρη", "εμορ": "Ἐμόρ", "περιεπεπατηκει": "περιεπεπατήκει",
    "πραττουσιν": "πράττουσιν", "προβαλλοντων": "προβαλλόντων", "κων": "Κῶν", "απηγαγεν": "ἀπήγαγεν",
    "εβδομηκονταεξ": "ἑβδομηκονταέξ", "συγγενη": "συγγενῆ", "εθυθη": "ἐθύθη", "εικοσιτρεις": "εἰκοσιτρεῖς",
    "μαραν": "Μαρὰν", "αθα": "ἀθά", "βελιαλ": "Βελιάλ", "πραοτης": "πραότης", "οικοδομιαν": "οἰκοδομίαν",
    "φελονην": "φελόνην", "τιμιωτερον": "τιμιώτερον", "αμελησω": "ἀμελήσω", "εσομενος": "ἐσόμενος",
    "εννατος": "ἔννατος",
}
STRONG = {"σιμεων": "G4826", "μεναμ": "G3104"}     # os que Robinson não numera
Item = collections.namedtuple("Item", "grego en gram es translit strong antigo novo")   # antigo = posição no TAGNT


# ---------------------------------------------------------------- o texto de Robinson
def baixar(livro):
    destino = PASTA / f"{ARQUIVOS[livro]}.UTR"
    if not destino.exists():
        PASTA.mkdir(parents=True, exist_ok=True)
        with urllib.request.urlopen(URL + destino.name, timeout=120) as r:
            destino.write_bytes(r.read())
    return destino.read_text(encoding="utf-8")


def _palavras(s):
    s = re.sub(r"\[[^\]]*\]|\(\d+:\d+\)", " ", s)             # notas de fim de carta e numeração de outras edições
    return [(m[1].translate(BETA), "G" + m[2].split()[0] if m[2] else "", (re.findall(r"\{([^}]*)\}", m[3]) or [""])[0])
            for m in re.finditer(r"([a-z]+)((?: \d+)*)((?: \{[^}]*\})*)", s)]


def texto_tr(livro):
    """{(cap, v): [(palavra sem acento, Strong, gramática)]}, na divisão de versículos da Bíblia Livre"""
    ps = re.split(r"(?:^| )(\d+):(\d+)(?= )", re.sub(r"\s+", " ", baixar(livro)))
    versos = {}
    for i in range(1, len(ps), 3):
        partes = ps[i + 2].split("|")                          # comum | Estêvão | Scrivener | comum | ...
        assert len(partes) % 3 == 1, (livro, ps[i], ps[i + 1])
        ws = versos[int(ps[i]), int(ps[i + 1])] = []
        for j, p in enumerate(partes):
            if j % 3 == 1:
                continue
            m = re.match(r"\s*(\d+)[\d ]*(?:\{([^}]*)\})?", p)   # "| nazaret | nazareq | 3478 {N-PRI}": vale para as duas
            if m and ws and not ws[-1][1]:
                ws[-1] = (ws[-1][0], "G" + m[1], m[2] or "")
            ws += _palavras(p)
        ws[:] = [(p, STRONG.get(p, st), g) for p, st, g in ws]
    for l, c, v, ini, fim, para, onde in MUDA:
        if l != livro:
            continue
        ws, alvo = versos[c, v], para if isinstance(para, tuple) else (c, para)
        formas = [w[0] for w in ws]
        a = next(i for i in range(len(ws)) if formas[i:i + len(ini.split())] == ini.split())
        b = len(ws) if fim is None else formas.index(fim, a) + 1
        velho = versos.get(alvo, [])
        versos[alvo] = ws[a:b] + velho if onde == "começo" else velho + ws[a:b]
        versos[c, v] = ws[:a] + ws[b:]
    return versos


# ---------------------------------------------------------------- as opções do TAGNT
Op = collections.namedtuple("Op", "i forma tr en strong gram tipo es")


def chave(s):
    s = "".join(c for c in unicodedata.normalize("NFD", s.lower()) if c.isalpha() and unicodedata.category(c) != "Mn")
    return s.replace("ς", "σ")


@functools.lru_cache(None)
def frouxa(k):
    """a palavra sem as diferenças de grafia mais comuns entre as edições"""
    k = re.sub(r"(ουτω)σ$", r"\1", re.sub(r"ν$", "", k))
    for a, b in (("ει", "ι"), ("η", "ι"), ("υι", "ι"), ("αι", "ε"), ("ω", "ο"), ("νσ", "σ"), ("νμ", "μμ"), ("νκ", "γκ"),
                 ("νγ", "γγ"), ("νπ", "μπ"), ("νβ", "μβ"), ("νλ", "λλ"), ("νχ", "γχ"), ("μψ", "ψ"), ("μφθ", "φθ"),
                 ("λλ", "λ"), ("νν", "ν"), ("ρρ", "ρ"), ("ττ", "τ"), ("σσ", "σ"), ("μμ", "μ"), ("γγ", "γ"), ("υ", "ι")):
        k = k.replace(a, b)
    return k


def baixar_tagnt():
    for a in ("Mat-Jhn", "Act-Rev"):
        destino = sb.FONTES / f"TAGNT-{a}.txt"
        if not destino.exists():
            destino.parent.mkdir(parents=True, exist_ok=True)
            nome = f"TAGNT {a} - Translators Amalgamated Greek NT - STEPBible.org CC-BY.txt"
            with urllib.request.urlopen(URL_TAGNT + urllib.parse.quote(nome), timeout=300) as r:
                destino.write_bytes(r.read())


@functools.lru_cache(None)
def tagnt():
    """{(livro, cap, v): [([opções da palavra], grafia do TR ou ""), ...]}"""
    baixar_tagnt()
    versos = collections.defaultdict(list)
    base = lambda s: "G" + m[1] if (m := re.match(r"G0*(\d+)", s)) else ""
    for a in ("Mat-Jhn", "Act-Rev"):
        for linha in (sb.FONTES / f"TAGNT-{a}.txt").read_text(encoding="utf-8").split("\n"):
            c = linha.split("\t")
            m = sb.REF_NT.match(c[0])
            if not m or len(c) < 9:
                continue
            k = (m[1].upper(), int(m[2]), int(m[3]))
            if m[4] == "[" and k not in sb.PRINCIPAL:
                k = (k[0], int(m[5]), int(m[6]))
            g, i = sb.GREGO.match(c[1]), len(versos[k])
            eds = c[5].split("+")
            tipo = "tr" if any(re.match(r"(TR|KJV)\b", x) for x in eds) else "outra"
            ops = [Op(i, g[1] if g else c[1], g[2] if g else "", sb.MARCA.sub("", c[2]), base(c[3]),
                      c[3].split("=", 1)[1] if "=" in c[3] else "", tipo, c[8])]
            for x in c[6].split(" ¦ "):
                n = re.match(r"^(.*?) \((\w)=(.*?)\) (.*?) ?- (G\d+\w*)=(.*?) in: (.*)$", x.strip())
                if n:
                    ops.append(Op(i, n[1], n[3], n[4], base(n[5]), n[6], "tr" if re.search(r"\bTR\b", n[7]) else "outra", ""))
            grafia = [re.sub(r"\s", "", y.split(": ", 1)[1]) for y in c[7].split(";")
                      if ": " in y and re.search(r"\bTR\b", y.split(": ")[0])]
            versos[k].append((ops, grafia[0] if grafia else ""))
    return versos


# ---------------------------------------------------------------- acento e transliteração
CONS = dict(zip("βγδζθκλμνξπρσςτφχψ", "b g d z th k l m n x p r s s t ph ch ps".split()))
VOGAIS = dict(zip("αεηιουω", "a e ē i o u ō".split()))


def so_palavra(s):
    return re.sub(r"[^\w᾽’'\u0300-\u036f]", "", s)


def translitera(f):
    f = unicodedata.normalize("NFD", so_palavra(f))
    letras = [c for c in f if c.lower() in CONS or c.lower() in VOGAIS or c in "᾽’'"]
    r = ""
    for i, c in enumerate(letras):
        b, prox = c.lower(), letras[i + 1].lower() if i + 1 < len(letras) else ""
        r += "n" if b == "γ" and prox and prox in "γκχξ" else VOGAIS.get(b) or CONS.get(b) or "’"
    m = re.match(r"^\w[^\w]*(?:\w[^\w]*)?", f)
    if "\u0314" in m[0]:                                       # espírito áspero, na 1ª ou na 2ª vogal
        r = "rh" + r[1:] if f[0].lower() == "ρ" else "h" + r
    return r[:1].upper() + r[1:] if f[:1].isupper() else r


@functools.lru_cache(None)
def acentuadas():
    """{palavra sem acento, e também (palavra, Strong): Counter(forma acentuada)} de tudo o que o TAGNT traz"""
    d = collections.defaultdict(collections.Counter)
    for ws in tagnt().values():
        for ops, grafia in ws:
            for f, st in [(o.forma, o.strong) for o in ops] + ([(grafia, ops[0].strong)] if grafia else []):
                f = so_palavra(unicodedata.normalize("NFC", f))
                d[chave(f)][f] += 1
                d[chave(f), st][f] += 1
    return d


FALTAM = collections.Counter()


def acentuar(palavra, strong="", maiuscula=False):
    k = chave(palavra)
    f = ACENTOS.get(palavra)
    formas = acentuadas().get((k, strong)) or acentuadas().get(k)
    if not f and formas:
        juntas = collections.Counter()                         # "Καὶ" e "καὶ" contam juntas; vale a maiúscula se for a regra
        for x, n in formas.items():
            juntas[x.lower()] += n
        f = min(juntas.items(), key=lambda x: (-x[1], x[0]))[0]
        if sum(n for x, n in formas.items() if x[:1].isupper()) * 2 > sum(formas.values()):
            f = f[0].upper() + f[1:]
    if not f:
        FALTAM[palavra, strong] += 1
        f = palavra
    return f[0].upper() + f[1:] if maiuscula else f


# ---------------------------------------------------------------- o alinhamento
CRASE = {"καγω": "καιεγω", "καμοι": "καιεμοι", "καμε": "καιεμε", "κακει": "καιεκει", "κακεινοσ": "καιεκεινοσ"}


def alinhar_verso(verso, tr):
    """para cada palavra do TR: (tipo, [opções do TAGNT]); tipo: igual, grafia, junta, metade, nova"""
    K, usados, res = [chave(w[0]) for w in tr], set(), [None] * len(tr)
    cands = [o for ops, _ in verso for o in ops]
    base = {i: next((o for o in ops if o.tipo == "tr"), ops[0]) for i, (ops, _) in enumerate(verso)}
    grafia = {i: g for i, (_, g) in enumerate(verso) if g}

    def perto(j, i):
        viz = [res[x][1][0].i for x in (j - 1, j + 1) if 0 <= x < len(res) and res[x] and res[x][1]]
        return min([abs(i - x) for x in viz] or [abs(i - j)])

    def casa(f, quais, tipo):
        livres = [j for j, r in enumerate(res) if r is None]
        cs = [o for o in cands if o.i not in usados and quais(o)]
        fk = [f(chave(o.forma)) for o in cs]
        for t in difflib.SequenceMatcher(None, [f(K[j]) for j in livres], fk, autojunk=False).get_matching_blocks():
            for x in range(t.size):                            # as que estão na mesma ordem
                o = cs[t.b + x]
                if o.i not in usados:
                    res[livres[t.a + x]] = (tipo, [o])
                    usados.add(o.i)
        for j in livres:                                       # e as que o TR põe em outro lugar da frase
            if res[j] is None:
                p = [o for o, k in zip(cs, fk) if o.i not in usados and k == f(K[j])]
                if p:
                    o = min(p, key=lambda o: perto(j, o.i))
                    res[j] = (tipo, [o])
                    usados.add(o.i)

    igual, tr_ = (lambda k: k), (lambda o: o.tipo == "tr")
    casa(igual, tr_, "igual")
    for j, r in enumerate(res):                                # grafia do TR anotada na fonte
        if r is None:
            i = min((i for i, g in grafia.items() if i not in usados and chave(g) == K[j]), key=lambda i: perto(j, i), default=None)
            if i is not None:
                res[j] = ("grafia", [base[i]._replace(forma=grafia[i], tr=translitera(grafia[i]))])
                usados.add(i)
    casa(frouxa, tr_, "grafia")
    casa(igual, lambda o: True, "igual")
    casa(frouxa, lambda o: True, "grafia")
    crase = lambda k: frouxa(CRASE.get(k, k))
    for j, r in enumerate(res):
        if r is not None:
            continue
        for i in range(len(verso) - 1):                        # duas palavras no TAGNT, uma no TR
            if i not in usados and i + 1 not in usados and crase(chave(base[i].forma) + chave(base[i + 1].forma)) == crase(K[j]):
                res[j] = ("junta", [base[i], base[i + 1]])
                usados |= {i, i + 1}
                break
        if res[j] is None and j + 1 < len(res) and res[j + 1] is None:
            for i, o in base.items():                          # uma no TAGNT, duas no TR
                if i not in usados and crase(chave(o.forma)) == crase(K[j] + K[j + 1]):
                    res[j], res[j + 1] = ("metade", [o]), ("metade", [o])
                    usados.add(i)
                    break
    for j, r in enumerate(res):                                # o mesmo Strong no mesmo lugar: outra forma da palavra
        if r is None:
            p = [o for i, o in base.items() if i not in usados and o.strong == tr[j][1] and perto(j, i) <= 3
                 and (o.gram == tr[j][2] or difflib.SequenceMatcher(None, K[j], chave(o.forma)).ratio() > .7)]
            if p:
                o = min(p, key=lambda o: perto(j, o.i))
                res[j] = ("grafia" if o.gram.split("-P")[0].split("-L")[0] == tr[j][2] else "forma", [o])
                usados.add(o.i)
    return [r or ("nova", []) for r in res]


@functools.lru_cache(None)
def ingles():
    """{(Strong, gramática): a glosa em inglês mais comum}"""
    d = collections.defaultdict(collections.Counter)
    for ws in tagnt().values():
        for ops, _ in ws:
            for o in ops:
                d[o.strong, o.gram][o.en] += 1
    return {k: c.most_common(1)[0][0] for k, c in d.items()}


@functools.lru_cache(None)
def _tr_do_novo_testamento():
    """{(livro, cap, v): [(tipo, Item, palavra do TR)]}"""
    saida = {}
    for livro in ARQUIVOS:
        for (c, v), tr in texto_tr(livro).items():
            itens = []
            for j, (w, (tipo, ops)) in enumerate(zip(tr, alinhar_verso(tagnt().get((livro, c, v), []), tr))):
                pal, strong, gram = w
                if tipo in ("igual",) or (tipo == "grafia" and chave(ops[0].forma) == chave(pal)):
                    o = ops[0]
                    itens.append((tipo, Item(o.forma, o.en, o.gram, o.es, o.tr, o.strong, (o.i,), False), pal))
                elif tipo in ("grafia", "junta"):
                    o = ops[0]
                    g = acentuar(pal, strong, o.forma[:1].isupper())
                    fim = re.search(r"[^\w᾽’'\u0300-\u036f]*$", ops[-1].forma)[0]
                    itens.append((tipo, Item(g + fim, " ".join(x.en for x in ops), o.gram, " ".join(x.es for x in ops),
                                             translitera(g), o.strong or strong, tuple(x.i for x in ops), False), pal))
                else:
                    g = acentuar(pal, strong, bool(ops) and ops[0].forma[:1].isupper() and j == 0)
                    itens.append((tipo, Item(g, ingles().get((strong, gram), ""), gram, "", translitera(g), strong, tuple(x.i for x in ops), True), pal))
            saida[livro, c, v] = itens
    return saida


def fonte_tr():
    """{(livro, cap, v): [(grego, en, gramática, es), ...]}, na ordem do interlinear do site"""
    return {k: [(it.grego, it.en, it.gram, it.es) for _, it, _ in itens] for k, itens in _tr_do_novo_testamento().items()}


def glosas(gravar=False):
    """as glosas em português do texto novo: a palavra que não mudou leva a que tem; a forma nova, a mais comum da mesma
    palavra (Strong, gramática e glosa em inglês) no Novo Testamento. Devolve (capítulos, chaves novas, sem glosa)."""
    velhos, indices = {}, [collections.defaultdict(collections.Counter) for _ in range(4)]
    for livro in ARQUIVOS:
        for arq in (sb.DATA / "interlinear" / livro).glob("*.json"):
            for v, verso in enumerate(sb.ler(arq), 1):
                velhos[livro, int(arq.stem), v] = verso
    novo = _tr_do_novo_testamento()
    if all([w[0] for w in velhos.get(k, [])] == [it.grego for _, it, _ in itens] for k, itens in novo.items()):
        return None
    def chaves(o, k):
        return (k, o.strong, o.gram, o.en), (o.strong, o.gram, o.en), (k, o.strong, o.gram), (o.strong, o.gram)
    for k, ws in tagnt().items():
        if [w[0] for w in velhos[k]] != [ops[0].forma for ops, _ in ws]:          # Ap 19:10: palavra a mais no site
            print("diferente da fonte:", k, [w[0] for w in velhos[k]], [ops[0].forma for ops, _ in ws])
            pares = difflib.SequenceMatcher(None, [w[0] for w in velhos[k]], [ops[0].forma for ops, _ in ws], autojunk=False)
            certo = {t.b + x: velhos[k][t.a + x] for t in pares.get_matching_blocks() for x in range(t.size)}
            velhos[k] = [certo.get(i, [ops[0].forma, "", "", ""]) for i, (ops, _) in enumerate(ws)]
        for (ops, _), w in zip(ws, velhos[k]):
            for d, c in zip(indices, chaves(ops[0], chave(w[0]))):
                d[c][w[3]] += 1
    saida, mapa, duvida = {}, {}, []
    for k, itens in novo.items():
        verso = []
        for j, (tipo, it, _) in enumerate(itens):
            a = it.antigo[0] if it.antigo else None
            principal = a is not None and not it.novo and tagnt()[k][a][0][0]
            if principal and principal.strong == it.strong and \
                    principal.en.lower() == it.en.lower() and principal.gram.split("-")[-1] == it.gram.split("-")[-1]:
                pt, onde = velhos[k][a][3], 0
                mapa[k + (a,)] = k + (j,)
            else:
                cs = chaves(it, chave(it.grego))
                onde = next((n + 1 for n, (d, c) in enumerate(zip(indices, cs)) if c in d and (n != 3 or it.strong == "G3588")), 9)
                pt = indices[onde - 1][cs[onde - 1]].most_common(1)[0][0] if onde < 9 else ""
                duvida.append((k, j, tipo, onde, it, pt, velhos[k][a][3] if a is not None else ""))
            verso.append([it.grego, it.translit, it.strong, pt])
        saida[k] = verso
    return saida, mapa, duvida


def relatorio():
    n, tl, er = collections.Counter(), collections.Counter(), []
    for k, itens in _tr_do_novo_testamento().items():
        for tipo, it, pal in itens:
            n[tipo] += 1
            assert chave(it.grego) == chave(pal), (k, it, pal)
            if tipo == "igual":
                ok = translitera(it.grego) == re.sub(r"[^\w’']", "", it.translit)
                tl[ok] += 1
                er += [] if ok else [(it.grego, it.translit, translitera(it.grego))]
    print(dict(n), "transliteração confere:", dict(tl), er[::max(1, len(er) // 25)])
    print("sem acento conhecido:", len(FALTAM), FALTAM.most_common())
    for t in ("forma", "nova", "metade", "junta"):
        print("\n==", t)
        print("; ".join(f"{k[0]} {k[1]}:{k[2]} {it.grego} {it.strong} {it.gram}" + (f" <- {tagnt()[k][it.antigo[0]][0][0].forma}" if it.antigo else "")
                        for k, itens in _tr_do_novo_testamento().items() for tipo, it, _ in itens if tipo == t))


def aplicar(novas=None):
    """novas: {(Strong, gramática, glosa em inglês): português} das formas que não estavam no interlinear"""
    r = glosas()
    if r is None:
        print("interlinear: já está no Textus Receptus")
    else:
        versos, mapa, duvida = r
        fixas, faltam = {}, []
        for k, j, tipo, onde, it, pt, _ in duvida:
            if onde >= 3:
                g = (novas or {}).get((it.strong, it.gram, it.en, pt))
                if g is None:
                    faltam.append((k, it))
                    continue
                versos[k][j][3] = g
                fixas["|".join(map(str, k + (j,)))] = {"de": g, "para": g}       # as regras não mexem nelas
        assert not faltam, faltam[:20]
        por_cap = collections.defaultdict(dict)
        for (livro, c, v), verso in versos.items():
            por_cap[livro, c][v] = verso
        for (livro, c), vs in por_cap.items():
            assert sorted(vs) == list(range(1, len(vs) + 1)), (livro, c)
            sb.gravar_capitulo(livro, c, [vs[v] for v in sorted(vs)])
        chave_ = lambda k: "|".join(map(str, k))
        lugar = {chave_(a): chave_(b) for a, b in mapa.items()}
        for nome in ("glosas_llm.json", "glosas_manuais.json"):
            arq = AQUI / nome
            velhas = sb.ler(arq)
            certas = {lugar.get(k, k): x for k, x in velhas.items() if k.split("|")[0] not in ARQUIVOS or k in lugar}
            print(f"{nome}: {len(certas)} de {len(velhas)} correções levadas para o novo lugar")
            if nome == "glosas_manuais.json":
                certas.update(fixas)
            arq.write_text("{\n" + ",\n".join(f"{json.dumps(k)}: {json.dumps(certas[k], ensure_ascii=False)}"
                                              for k in sorted(certas)) + "\n}\n", encoding="utf-8")
        print(f"interlinear: {len(por_cap)} capítulos gravados; {len(duvida)} palavras com glosa nova, {len(fixas)} à mão")
    n = 0
    for livro in ARQUIVOS:                                      # data/bibles/orig: o mesmo texto, sem acentos
        arq = sb.DATA / "bibles" / "orig" / f"{livro}.json"
        tr, velho = texto_tr(livro), arq.read_text(encoding="utf-8")
        caps = [[" ".join(w[0] for w in tr[c, v]) for v in range(1, 1 + max(y for x, y in tr if x == c))]
                for c in range(1, 1 + max(c for c, _ in tr))]
        n += sum(a != b for x, y in zip(caps, json.loads(velho)) for a, b in zip(x, y))
        arq.write_text(json.dumps(caps, ensure_ascii=False, separators=(",", ":") if '","' in velho else None), encoding="utf-8")
    print(f"data/bibles/orig: {n} versículos mudaram")


if __name__ == "__main__":
    {"relatorio": relatorio, "aplicar": aplicar}[sys.argv[1]]()
