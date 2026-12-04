"""Thomas Watson, A Body of Divinity: conserta as referências bíblicas da CCEL, que a digitalização estragou.

O texto da CCEL (https://ccel.org/ccel/watson/divinity.xml, a edição revista de 1890 com a memória de Spurgeon, domínio
público) é bom, mas cerca de metade das referências tem algarismos trocados ("I Chron 16:69" no lugar de 16:29,
"Phil 1:10" no lugar de 1:20). Para consertar, este script lê a edição de 1855 (The Select Works of the Rev. Thomas
Watson, Nova York, Robert Carter; OCR do Internet Archive, `selectworksofrev00wats`, baixado de
https://archive.org/stream/selectworksofrev00wats/selectworksofrev00wats_djvu.txt para
ferramentas/fontes/ia/watson-1855.txt), em que as referências vêm em romanos ("1 Pet. iv. 11") e estão certas, e alinha
as duas sequências de referências pelo livro (difflib). Para cada referência da CCEL:
  - se a de 1855 alinhada diz o mesmo, fica;
  - se diz outra coisa, vale a que bate com a citação que vem depois (‘…’, comparada com a KJV); sem citação, vale a de
    1855 quando ela existe na Bíblia;
  - sem par em 1855 e com citação que não bate, procura a citação no mesmo livro da KJV;
  - sem par e sem citação que confirme, a referência "suspeita" (o 1º algarismo do versículo repete o último do
    capítulo, 16:69: 82% das conferidas assim estavam erradas) e a que não existe viram só o capítulo, que quase sempre
    está certo; o que nem o capítulo existe fica sem prova (o texto mostra a referência como está).
Grava ferramentas/watson_refs.json ({id do scripRef: "OSIS" ou ""}), que o pais_ccel.py usa. Rode de novo só se a
fonte mudar; --relatorio mostra as trocas.

uso: python3 ferramentas/watson_refs.py [--relatorio]"""
import difflib, json, re, sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from confissoes import OSIS                              # noqa: E402

RAIZ = Path(__file__).resolve().parents[1]
CCEL = RAIZ / "ferramentas" / "fontes" / "ccel" / "pais" / "watson-divinity.xml"
ED1855 = RAIZ / "ferramentas" / "fontes" / "ia" / "watson-1855.txt"
SAIDA = RAIZ / "ferramentas" / "watson_refs.json"
# consertos à mão, conferidos no texto (valem por cima do alinhamento)
MANUAL = {"v.i-p25.4": "Neh.9.33"}   # "chap 9:93" (Ne 9:33, "Thou art just in all that is brought upon us"), o livro faltava

# abreviações da edição de 1855 (e algumas grafias do OCR) -> OSIS
ABREV = {
    "gen": "Gen", "exod": "Exod", "ex": "Exod", "lev": "Lev", "numb": "Num", "num": "Num", "deut": "Deut", "josh": "Josh",
    "judg": "Judg", "judges": "Judg", "ruth": "Ruth", "1sam": "1Sam", "2sam": "2Sam", "1kings": "1Kgs", "2kings": "2Kgs",
    "1chron": "1Chr", "2chron": "2Chr", "ezra": "Ezra", "neh": "Neh", "esth": "Esth", "esther": "Esth", "job": "Job",
    "ps": "Ps", "psal": "Ps", "psalm": "Ps", "psa": "Ps", "prov": "Prov", "eccl": "Eccl", "eccles": "Eccl", "cant": "Song",
    "song": "Song", "isa": "Isa", "jer": "Jer", "lam": "Lam", "ezek": "Ezek", "dan": "Dan", "hos": "Hos", "hosea": "Hos",
    "joel": "Joel", "amos": "Amos", "obad": "Obad", "jonah": "Jonah", "mic": "Mic", "micah": "Mic", "nah": "Nah",
    "nahum": "Nah", "hab": "Hab", "zeph": "Zeph", "hag": "Hag", "zech": "Zech", "mal": "Mal", "matt": "Matt", "mat": "Matt",
    "mark": "Mark", "luke": "Luke", "john": "John", "acts": "Acts", "rom": "Rom", "1cor": "1Cor", "2cor": "2Cor",
    "gal": "Gal", "eph": "Eph", "phil": "Phil", "col": "Col", "1thess": "1Thess", "2thess": "2Thess", "1tim": "1Tim",
    "2tim": "2Tim", "tit": "Titus", "titus": "Titus", "philem": "Phlm", "heb": "Heb", "james": "Jas", "jam": "Jas",
    "1pet": "1Pet", "2pet": "2Pet", "1john": "1John", "2john": "2John", "3john": "3John", "jude": "Jude", "rev": "Rev",
}
ROM = {"i": 1, "v": 5, "x": 10, "l": 50, "c": 100}


def romano(s):
    s = s.lower().replace("j", "i")
    n = 0
    for i, ch in enumerate(s):
        v = ROM[ch]
        n += -v if i + 1 < len(s) and ROM[s[i + 1]] > v else v
    return n


def suspeita(c, v):
    """o estrago típico da digitalização: o 1º algarismo do versículo repete o último do capítulo (16:29 -> 16:69)"""
    return bool(c and v) and str(v)[0] == str(c)[-1]


def palavras(t):
    return {w for w in re.findall(r"[a-z]+", t.lower()) if len(w) > 2}


def main():
    kjv = {o: json.loads((RAIZ / "data" / "bibles" / "kjv" / f"{u}.json").read_text(encoding="utf-8")) for o, u in OSIS.items()}

    def existe(o, c, v):
        """o versículo (ou, com v = 0, o capítulo) existe na KJV"""
        return o in kjv and 1 <= c <= len(kjv[o]) and (v == 0 or 1 <= v <= len(kjv[o][c - 1]))

    def valida(x):
        m = re.match(r"([1-3]?[A-Za-z]+)\.(\d+)(?:\.(\d+))?(?:-|$)", x)
        return bool(m) and existe(m.group(1), int(m.group(2)), int(m.group(3) or 0))

    def nota(o, c, v, cit):
        if not cit or not existe(o, c, v):
            return 0
        return len(cit & palavras(kjv[o][c - 1][v - 1])) / len(cit)

    # 1. as referências da CCEL, em ordem, com a citação que vem depois
    s = CCEL.read_text(encoding="utf-8")
    s = s[s.find("<ThML.body>"):s.find('title="Indexes"')]
    ccel = []
    for m in re.finditer(r'<scripRef([^>]*)>(.*?)</scripRef>(?=(.{0,260}))', s, re.S):
        attrs, impresso, depois = m.groups()
        rid = re.search(r'\bid="([^"]+)"', attrs).group(1)
        osis = re.search(r'osisRef="([^"]*)"', attrs).group(1).replace("Bible:", "").split()
        depois = re.sub(r"<[^>]+>", "", depois).replace("\n", " ")
        q = re.match(r"\s*[.:;,]?\s*[‘'“\"](.{8,220}?)[’'”\"]", depois)
        m0 = re.match(r"([1-3]?[A-Za-z]+)\.(\d+)(?:\.(\d+))?", osis[0]) if osis else None
        ccel.append({"id": rid, "impresso": re.sub(r"\s+", " ", impresso).strip(), "osis": osis,
                     "livro": m0.group(1) if m0 else "", "c": int(m0.group(2)) if m0 else 0,
                     "v": int(m0.group(3) or 0) if m0 else 0, "cit": palavras(q.group(1)) if q else set()})

    # 2. as da edição de 1855 (do Discurso preliminar até antes dos Dez Mandamentos)
    t = ED1855.read_text(encoding="utf-8")
    t = re.sub(r"\s+", " ", t)
    t = t[t.find("PRELIMINARY"):t.find("TEN COMMANDMENTS")]
    ed = []
    for m in re.finditer(r"\b((?:[1-3Il] ?)?[A-Z][a-z]{1,7})\.? ([ivxlcj]{1,9})\.,? ?(\d{1,3})\b", t):
        nome = re.sub(r"^[Il] ?", "1", m.group(1)).replace(" ", "").lower()
        if nome in ABREV:
            ed.append((ABREV[nome], romano(m.group(2)), int(m.group(3))))

    # 3. alinha pelo livro
    a = [r["livro"] for r in ccel]
    b = [x[0] for x in ed]
    par = {}
    for bloco in difflib.SequenceMatcher(None, a, b, autojunk=False).get_matching_blocks():
        for k in range(bloco.size):
            par[bloco.a + k] = ed[bloco.b + k]

    saida, trocas, contagem = {}, [], {"igual": 0, "1855": 0, "kjv": 0, "busca": 0, "fora": 0, "mantida": 0}
    for i, r in enumerate(ccel):
        o, c, v = r["livro"], r["c"], r["v"]
        novo = None
        p = par.get(i)
        if p and (p[1], p[2]) == (c, v):
            contagem["igual"] += 1
            continue
        if p and existe(*p) and (p[1] == c or p[2] == v or nota(*p, r["cit"]) >= .5):
            if r["cit"] and nota(o, c, v, r["cit"]) > nota(*p, r["cit"]):
                contagem["kjv"] += 1                      # a da CCEL bate com a citação e a de 1855 não
                continue
            novo, como = p, "1855"
        elif r["cit"] and nota(o, c, v, r["cit"]) < .5 and o in kjv:
            melhor = max(((nota(o, cc, vv, r["cit"]), cc == c or vv == v, cc, vv) for cc in range(1, len(kjv[o]) + 1)
                          for vv in range(1, len(kjv[o][cc - 1]) + 1)), default=(0, 0, 0, 0))
            if melhor[0] >= .7 and (melhor[1] or melhor[0] >= .85):
                novo, como = (o, melhor[2], melhor[3]), "busca"
        if not novo:
            # sem par em 1855 e sem citação que confirme: a referência "suspeita" (16:69) quase sempre está errada
            # (82% das conferidas), a outra quase sempre certa (88%); a suspeita e a que não existe ficam sem prova
            confirma = r["cit"] and nota(o, c, v, r["cit"]) >= .5
            primeira = bool(r["osis"]) and valida(r["osis"][0]) and (confirma or not suspeita(c, v))
            resto = [x for x in r["osis"][1:] if valida(x)]
            if primeira and len(resto) == len(r["osis"]) - 1:
                contagem["mantida"] += 1
            else:
                # o capítulo quase sempre está certo (98,6% das consertadas): sem o versículo, a prova é o capítulo
                cap = [f"{o}.{c}"] if not primeira and not resto and existe(o, c, 0) else []
                saida[r["id"]] = " ".join(([r["osis"][0]] if primeira else cap) + resto)
                contagem["fora" if not saida[r["id"]] else "em parte"] = contagem.get("fora" if not saida[r["id"]] else "em parte", 0) + 1
                trocas.append((r["impresso"], saida[r["id"]] or "—", "fora" if not saida[r["id"]] else "em parte"))
            continue
        contagem[como] += 1
        o2, c2, v2 = novo
        partes = [f"{o2}.{c2}.{v2}"]
        for x in r["osis"][1:]:                           # os outros versículos do mesmo grupo: o capítulo conserta
            m2 = re.match(r"([1-3]?[A-Za-z]+)\.(\d+)(?:\.(\d+))?$", x)
            if m2 and m2.group(1) == o and int(m2.group(2)) == c and m2.group(3) and existe(o2, c2, int(m2.group(3))):
                partes.append(f"{o2}.{c2}.{m2.group(3)}")
        saida[r["id"]] = " ".join(partes)
        trocas.append((r["impresso"], saida[r["id"]], como))

    saida.update(MANUAL)
    SAIDA.write_text(json.dumps(saida, ensure_ascii=False, indent=0, sort_keys=True), encoding="utf-8")
    print(f"{len(ccel)} referências na CCEL, {len(ed)} na edição de 1855, {len(par)} alinhadas: {contagem}")
    if "--relatorio" in sys.argv:
        for x in trocas:
            print(" ", *x)


if __name__ == "__main__":
    main()
