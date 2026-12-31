"""Importa O Peregrino (The Pilgrim's Progress, Parte 1, 1678), de John Bunyan, para data/livros/o-peregrino.json, o
primeiro livro da sala de leitura (/livros/, ferramentas/paginas_livros.py).

Fonte: Projeto Gutenberg nº 131 (domínio público), baixado para ferramentas/fontes/gutenberg/. A edição divide o texto em
trechos numerados ({10}, {11}…), que aqui são as seções; os 24 capítulos, com os títulos, são divisão do Sola (o original
corre sem capítulos). Ficam de fora a apologia em versos do começo e as rubricas de margem soltas no meio do texto.

Formato de cada seção, no inglês ("en") e no português ("pt"): parágrafos separados por linha em branco; "@CHR: " no começo
do parágrafo diz quem fala (os nomes estão em "vozes"); linhas começadas por "> " são versos; [n] são as referências bíblicas
da edição, em "provas" ([livro, cap, v, v]). Só no português, "¦" marca onde a fala vira narração (ou, no começo da fala, um
parágrafo que é todo narração): dali em diante a página abre outro parágrafo, sem o nome de quem fala.

A tradução é do Sola (ferramentas/tradutor/livro_openai.py), e este script a preserva quando roda de novo.
Uso: python3 ferramentas/peregrino.py"""
import json, re, sys, urllib.request
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from confissoes import bl, converter                               # noqa: E402

RAIZ = Path(__file__).resolve().parent.parent
FONTE = RAIZ / "ferramentas" / "fontes" / "gutenberg" / "pg131.txt"
ARQUIVO = RAIZ / "data" / "livros" / "o-peregrino.json"
# primeira seção de cada capítulo, endereço, título, lugar no mapa da jornada
CAPS = [(10, "o-homem-do-fardo", "O homem do fardo", "Cidade da Destruição"),
        (25, "pantano-do-desanimo", "O Pântano do Desânimo", "Pântano do Desânimo"),
        (37, "sabio-segundo-o-mundo", "O conselho do Sábio-segundo-o-Mundo", "Monte da Lei"),
        (60, "porta-estreita", "A Porta Estreita", "Porta Estreita"),
        (70, "casa-do-interprete", "A casa do Intérprete", "Casa do Intérprete"),
        (92, "a-cruz", "A Cruz", "A Cruz"),
        (103, "colina-da-dificuldade", "A Colina da Dificuldade", "Colina da Dificuldade"),
        (112, "palacio-belo", "O Palácio Belo", "Palácio Belo"),
        (141, "apoliom", "A luta com Apoliom", "Vale da Humilhação"),
        (155, "vale-da-sombra-da-morte", "O Vale da Sombra da Morte", "Vale da Sombra da Morte"),
        (169, "fiel", "Fiel, o companheiro", "O caminho com Fiel"),
        (185, "tagarela", "Tagarela", "O deserto"),
        (209, "feira-da-vaidade", "A Feira da Vaidade", "Feira da Vaidade"),
        (226, "julgamento-de-fiel", "O julgamento de Fiel", "Feira da Vaidade"),
        (244, "interesse-proprio", "O senhor Interesse-Próprio", "Planície do Sossego"),
        (266, "mina-de-prata", "A mina de prata", "Colina do Lucro"),
        (276, "castelo-da-duvida", "O Castelo da Dúvida", "Castelo da Dúvida"),
        (295, "montes-das-delicias", "Os Montes das Delícias", "Montes das Delícias"),
        (307, "pequena-fe", "Ignorância e Pequena-Fé", "País da Presunção de Si"),
        (328, "rede-do-adulador", "A rede do Adulador", "Rede do Adulador"),
        (336, "terra-encantada", "A Terra Encantada", "Terra Encantada"),
        (353, "esperanca-de-ignorancia", "A esperança de Ignorância", "Terra Encantada"),
        (382, "o-rio", "Beulá e o rio", "Terra de Beulá"),
        (394, "cidade-celestial", "A Cidade Celestial", "Cidade Celestial")]
VOZES = {"CHR": "Cristão", "HOPE": "Esperançoso", "FAITH": "Fiel", "IGNOR": "Ignorância", "TALK": "Tagarela",
         "PLI": "Flexível", "EVAN": "Evangelista", "INTER": "Intérprete", "BY-ENDS": "Interesse-Próprio",
         "WORLD": "Sábio-segundo-o-Mundo", "GOOD-WILL": "Boa Vontade", "APOL": "Apoliom", "MAN": "O homem",
         "PIETY": "Piedade", "SHEP": "Os pastores", "CHAR": "Caridade", "OBST": "Obstinado", "POR": "O porteiro",
         "PRUD": "Prudência", "MEN": "Os homens", "DEMAS": "Demas", "ATHEIST": "Ateu", "JUDGE": "O juiz",
         "MONEY-LOVE": "Amor-ao-Dinheiro", "HELP": "Auxílio", "ENVY": "Inveja", "SAVE-ALL": "Guarda-Tudo",
         "SUPER": "Superstição", "PICK": "Bajulador", "HOLD-THE-WORLD": "Agarra-o-Mundo", "FORMHYP": "Formalista e Hipocrisia"}
LIVROS = {"1 Cor": "1Cor", "1 John": "1John", "1 Pet": "1Pet", "1 Peter": "1Pet", "1 Sam": "1Sam", "1 Thes": "1Thess",
          "1 Thess": "1Thess", "1 Tim": "1Tim", "2 Chron": "2Chr", "2 Cor": "2Cor", "2 Kings": "2Kgs", "2 Pet": "2Pet",
          "2 Thes": "2Thess", "2 Tim": "2Tim", "Col": "Col", "Acts": "Acts", "Amos": "Amos", "Dan": "Dan", "Deut": "Deut", "Eccl": "Eccl",
          "Eph": "Eph", "Ex": "Exod", "Exo": "Exod", "Eze": "Ezek", "Ezek": "Ezek", "Gal": "Gal", "Gen": "Gen", "Hab": "Hab",
          "Heb": "Heb", "Hos": "Hos", "Isa": "Isa", "James": "Jas", "Jer": "Jer", "Job": "Job", "John": "John", "Jude": "Jude",
          "Lev": "Lev", "Luke": "Luke", "Mal": "Mal", "Mark": "Mark", "Matt": "Matt", "Micah": "Mic", "Num": "Num",
          "Phil": "Phil", "Pro": "Prov", "Prov": "Prov", "Ps": "Ps", "Rev": "Rev", "Rom": "Rom", "Song of Solomon": "Song",
          "Song": "Song", "Titus": "Titus", "Zech": "Zech"}
RE_LIVRO = re.compile(r"(" + "|".join(sorted(map(re.escape, LIVROS), key=len, reverse=True)) + r")\b\.?\s*")
# referências mal impressas na edição do Gutenberg -> a certa
CORRECOES = {"John vi.37": "John 6:37", "Matt. 13, 25": "Matt. 13; 25",
             "James 1:27; see vv. 22-26": "James 1:27; 1:22-26",
             "Eccl. 1; 2:11,17; 11:8; Isa. 11:17": "Eccl. 1; 2:11,17; 11:8; Isa. 40:17"}
# versos que a edição imprime em prosa: o começo do parágrafo
VERSOS = ['CHRISTIAN no sooner leaves', '"He that will enter in must', "How Talkative at first", "Behold ye how these crystal", '"Who\'s this? the Pilgrim']

# defeitos da edição: fala sem a sigla em maiúsculas, linha em branco no meio da frase, verso em prosa e as notas soltas com *
TROCAS = [("\nChr. No; the place", "\nCHR. No; the place"), ("\nHope. Take heed", "\nHOPE. Take heed"),
          ("own things,\n\nChristian's choice\n\nI would choose", "own things,\nI would choose"),
          ("A more unequal match can hardly be,--CHRISTIAN must fight an\nAngel; but you see,\n\n",
           " A more unequal match can hardly be,--\n CHRISTIAN must fight an Angel; but you see,\n"),
          ("age to age*.\n\n*In the New Heaven and New Earth. {footnote from one edition}", "age to age."),
          ("[1 Cor. 15:51,52] The Pilgrims then", "[1 Cor. 15:51,52] [Rev. 20:4-6] The Pilgrims then"),
          ("*In the Resurrection of the Righteous. [Rev. 20:4-6]\n", "")]


def ler_refs(nota, biblia, problemas):
    nota = CORRECOES.get(nota, nota)
    refs, livro, cap = [], None, None
    for t in re.split(r";|,(?=\s*(?:[1-3] )?[A-Z])|(?<=\d),(?=\s*\d+[:.])", nota):
        t = t.strip().rstrip(".")
        if m := RE_LIVRO.match(t):
            livro, t, cap = LIVROS[m[1]], t[m.end():], None
        if m := re.fullmatch(r"(\d+)(?:-(\d+))?", t):
            if livro == "Jude" and not cap:
                refs += converter(f"Jude.1.{m[1]}", biblia, problemas)
            elif cap is None:
                refs += converter(f"{livro}.{m[1]}", biblia, problemas)
            continue
        if not (m := re.fullmatch(r"(\d+)[:.]\s*([\d,\s\-]+)", t)):
            problemas.append(f"referência não entendida: {nota!r} ({t!r})"); continue
        cap = m[1]
        faixas = []
        for v in re.findall(r"\d+(?:\s*-\s*\d+)?", m[2]):
            a, _, b = v.partition("-"); a, b = int(a), int(b or a)
            if faixas and a == faixas[-1][1] + 1:
                faixas[-1][1] = b                                     # 13,14 -> 13-14
            else:
                faixas.append([a, b])
        for a, b in faixas:
            refs += converter(f"{livro}.{cap}.{a}-{livro}.{cap}.{b}", biblia, problemas)
    return refs


def paragrafos(bruto):
    """[(fala, em versos?, texto)] de uma seção."""
    for p in re.split(r"\n\s*\n", bruto.strip("\n")):
        linhas = p.split("\n")
        p1 = re.sub(r"\s+", " ", p).strip()
        if not p1 or (len(p1) < 90 and not re.search(r"[.!?:;,\-\"')\]]$", p1)):
            continue                                                  # rubrica de margem ("Christian's bedchamber")
        if len(linhas) > 1 and all(re.match(r"\s+\S", x) for x in linhas):
            yield None, True, "\n".join("> " + x.strip() for x in linhas); continue
        if p1.startswith(tuple(VERSOS)):
            yield None, True, "> " + p1; continue
        fala, p1 = None, p1.replace("FORM. and HYP.", "FORMHYP.")
        if m := re.match(r"(" + "|".join(sorted(map(re.escape, VOZES), key=len, reverse=True)) + r")[.:]? (?=\S)", p1):
            fala, p1 = m[1], p1[m.end():]
        yield fala, False, p1


def main():
    if not FONTE.exists():
        FONTE.parent.mkdir(parents=True, exist_ok=True)
        FONTE.write_bytes(urllib.request.urlopen("https://www.gutenberg.org/cache/epub/131/pg131.txt", timeout=60).read())
    t = FONTE.read_text(encoding="utf-8-sig").replace("\r\n", "\n")
    t = t[t.index("{10} As I walked"):t.index("*** END OF")]
    for de, para in TROCAS:
        assert t.count(de) == 1, de
        t = t.replace(de, para)
    t = re.sub(r"\n+\s*The End\.?\s*$", "\n", t, flags=re.I)
    pedacos = re.split(r"^\{(\d+)\} ?", t, flags=re.M)[1:]
    antigo = json.loads(ARQUIVO.read_text(encoding="utf-8")) if ARQUIVO.exists() else {"caps": []}
    pt = {s["n"]: s["pt"] for c in antigo["caps"] for s in c["secoes"] if s.get("pt")}
    biblia, problemas, caps, vistos = bl(), [], [], set()
    for num, bruto in zip(pedacos[::2], pedacos[1::2]):
        num = int(num)
        if num in dict((c[0], 1) for c in CAPS) and num not in vistos:
            _, slug, titulo, lugar = next(c for c in CAPS if c[0] == num)
            caps.append({"n": len(caps) + 1, "slug": slug, "titulo": titulo, "lugar": lugar, "secoes": []})
        chave = f"{num}b" if num in vistos else str(num)               # a edição repete o número 260
        vistos.add(num)
        provas, pars = {}, []
        bruto = re.sub(r"^\s*The Conclusion\.\s*\n", "\n", bruto) if num == 404 else bruto

        def marca(m):
            nota = re.sub(r"\s+", " ", m[1]).strip()
            if refs := ler_refs(nota, biblia, problemas):
                provas[str(len(provas) + 1)] = refs
                return f"[{len(provas)}]"
            return ""
        for fala, verso, p in paragrafos(re.sub(r"\[([^\]]*\d[^\]]*)\]", marca, bruto)):
            p = re.sub(r"\s+(\[\d+\])", r"\1", p) if not verso else p
            pars.append((f"@{fala}: " if fala else "") + p.replace(" --", "--").replace("--", " — ").replace("  ", " "))
        sec = {"n": chave, "en": "\n\n".join(pars), "provas": provas}
        if chave in pt:
            sec["pt"] = pt[chave]
        caps[-1]["secoes"].append(sec)
    livro = {"id": "o-peregrino", "titulo": "O Peregrino", "titulo_en": "The Pilgrim’s Progress", "autor": "John Bunyan", "ano": "1678",
             "fonte": "John Bunyan, The Pilgrim’s Progress from This World to That Which Is to Come, Parte 1 (1678), domínio público. "
                      "Texto inglês do Projeto Gutenberg, nº 131.",
             "vozes": VOZES, "caps": caps}
    ARQUIVO.parent.mkdir(exist_ok=True)
    ARQUIVO.write_text(json.dumps(livro, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    secs = [s for c in caps for s in c["secoes"]]
    print(len(caps), "capítulos,", len(secs), "seções,", sum(len(s["en"]) for s in secs), "letras,", sum(len(s["provas"]) for s in secs),
          "marcas,", sum(1 for s in secs if s.get("pt")), "traduzidas")
    print("\n".join(problemas) or "sem problemas nas referências")


if __name__ == "__main__":
    main()
