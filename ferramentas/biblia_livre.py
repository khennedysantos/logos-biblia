"""Importa o Novo Testamento da Bíblia Livre na edição do Textus Receptus (lançamento 2018.2.0, fevereiro de 2018) para
data/bibles/blivre/. O Antigo Testamento é o mesmo nas duas edições da Bíblia Livre (Textus Receptus e Nestle 1904) e fica
o da edição de 2017, com duas mudanças: o Salmo 46:3, que vinha junto do 46:2, e os erros evidentes, de digitação e de português, um
a um, em correcoes_at.json ([{l, c, v, de, para}]: "de" é a grafia da edição de 2017; dá erro se o versículo não tiver nem
uma nem outra). Nenhuma palavra da tradução é trocada fora disso.

Fonte: github.com/blivre/BibliaLivre, textos/f4/tr (CC BY 3.0 BR; © Diego Santos, Mario Sérgio e Marco Teles), baixada para
ferramentas/fontes/blivre-<versão>/. O formato "f4" tem um "\\v Jo.1.18" por versículo e os trechos marcados em linhas
próprias (\\added, \\fn nota, \\ref referência). As notas, as referências e as marcas ficam de fora.

O que o importador ajusta, sem mexer nas palavras da tradução:
  - a numeração do Sola (3Jo 1:15 e Ap 12:18 vêm juntos do versículo vizinho na fonte), para que marcações, notas, planos e
    links dos leitores continuem no lugar;
  - espaços e pontuação: palavras coladas na quebra de linha, "levaram -no", "isto,maravilhou-se";
  - erros de digitação evidentes, um a um, em CORRECOES (com a grafia da fonte, para dar erro se ela mudar);
  - as notas de fim de carta do Textus Receptus ("Escrita de Roma…"), que não são versículo, ficam de fora (SUBSCRICAO).

uso:  python3 ferramentas/biblia_livre.py              (grava; idempotente)
      python3 ferramentas/biblia_livre.py --conferir   (só diz o que mudaria e o que parece erro)
      python3 ferramentas/biblia_livre.py --at         (só o Antigo Testamento, que não precisa da fonte baixada)
depois: interlinear_tr.py aplicar, corrigir_glosas.py aplicar, gerar_palavras.py, gerar_trilhas.py, devocionais.py versos e
gerar_paginas.py"""
import json, re, sys, urllib.request

from traducao import DATA, TEXTO_PT

VERSAO = "2018.2.0"
FONTE = DATA.parent / "ferramentas" / "fontes" / f"blivre-{VERSAO}"
URL = f"https://raw.githubusercontent.com/blivre/BibliaLivre/{VERSAO}/textos/f4/tr/"
ARQUIVOS = {"MAT": "mat", "MRK": "mar", "LUK": "luc", "JHN": "joao", "ACT": "atos", "ROM": "rom", "1CO": "1cor", "2CO": "2cor",
            "GAL": "gal", "EPH": "efes", "PHP": "fil", "COL": "col", "1TH": "1tes", "2TH": "2tes", "1TI": "1tim", "2TI": "2tim",
            "TIT": "tito", "PHM": "flm", "HEB": "heb", "JAS": "tiag", "1PE": "1ped", "2PE": "2ped", "1JN": "1joao",
            "2JN": "2joao", "3JN": "3joao", "JUD": "jud", "REV": "apo"}
LETRA = r"[A-Za-zÀ-ÿ]"
# (livro, cap, v): [(como está na fonte, como fica)]
CORRECOES = {
    ("MAT", 7, 17): [("arvore", "árvore")],
    ("MAT", 18, 33): [("sevo", "servo")],
    # na fonte falta um pedaço da frase; completada com as palavras da edição de 2025 da própria Bíblia Livre
    ("MAT", 22, 7): [("Quando o rei Então enviou", "Quando o rei ouviu isso, ficou indignado. Então enviou")],
    ("MAT", 23, 5): [("filactérios,)", "filactérios,")],
    ("MRK", 6, 11): [("contra eles Em verdade", "contra eles. Em verdade"), ("será a os de", "será aos de"), ("que a os daquela", "que aos daquela")],
    ("MRK", 7, 31): [("Galilea", "Galileia")],
    ("MRK", 11, 8): [("caminho..", "caminho.")],
    ("MRK", 14, 16): [("seusdiscípulos", "seus discípulos")],
    ("MRK", 16, 7): [("adiante de para", "adiante de vós para")],          # προάγει ὑμᾶς; falta o "vós" na fonte
    ("LUK", 1, 2): [("viram que desde", "viram desde"), ("das palavra", "da palavra")],
    ("LUK", 2, 38): [("agradeci ao", "agradecia ao")],
    ("LUK", 2, 48): [("ficarm", "ficaram")],
    ("LUK", 4, 40): [("troxeram", "trouxeram"), ("varias", "várias")],
    ("LUK", 6, 1): [("sábadodepois", "sábado depois")],
    ("LUK", 9, 33): [("saíndo", "saindo")],
    ("LUK", 11, 8): [("seu seu", "seu")],
    ("LUK", 12, 28): [("amanhá", "amanhã")],
    ("LUK", 21, 15): [("posam", "possam")],
    ("LUK", 21, 18): [("parecerá", "perecerá")],
    ("LUK", 23, 47): [("vendo o o que", "vendo o que")],
    ("JHN", 2, 6): [("metretas.)", "metretas.")],
    ("JHN", 2, 7): [("até encima", "até em cima")],
    ("JHN", 10, 15): [("também também", "também")],
    ("JHN", 15, 2): [("que da fruto", "que dá fruto")],
    ("ACT", 10, 31): [("tura", "tua")],
    ("ACT", 13, 2): [("Espirito", "Espírito")],
    ("ACT", 14, 16): [("os os", "os")],
    ("ACT", 16, 29): [("termendo", "tremendo")],
    ("ACT", 17, 24): [("em tempos feitos", "em templos feitos")],                 # ἐν χειροποιήτοις ναοῖς
    ("ACT", 21, 27): [("quase quase", "quase")],
    ("ACT", 22, 23): [("lançavm", "lançavam")],
    ("ACT", 25, 5): [("com igo", "comigo")],
    ("ACT", 25, 20): [("duvida", "dúvida")],
    ("ACT", 23, 27): [("a ponte de", "a ponto de")],
    ("ROM", 8, 36): [("entreges", "entregues")],
    ("ROM", 15, 19): [("Espíritode", "Espírito de")],
    ("1CO", 10, 15): [("jugai", "julgai")],
    ("1CO", 10, 23): [("licitas", "lícitas")],
    ("1CO", 11, 8): [("provem", "provém")],
    ("1CO", 15, 17): [("é vá,", "é vã,")],
    ("1CO", 15, 52): [("ultima", "última")],
    ("1CO", 16, 2): [("à pate", "à parte")],
    ("1CO", 16, 20): [("uns as outros", "uns aos outros")],
    ("GAL", 2, 2): [("eu eu", "eu")],
    ("GAL", 3, 8): [("Todas nas nações", "Todas as nações")],
    ("GAL", 3, 24): [("fossemos", "fôssemos")],
    ("EPH", 1, 3): [("espirituis", "espirituais")],
    ("EPH", 5, 13): [("se se torna", "se torna")],
    ("2TI", 2, 16): [("inútes", "inúteis")],
    ("2TI", 3, 3): [("dominio", "domínio")],
    ("PHM", 1, 25): [("Cirsto", "Cristo")],
    ("HEB", 10, 29): [("menosprezou)", "menosprezou")],
    ("HEB", 11, 34): [("tonaram", "tornaram")],
    ("HEB", 12, 17): [("benção", "bênção")],
    ("HEB", 13, 3): [("prisoneiros", "prisioneiros")],
    ("JAS", 3, 10): [("benção", "bênção")],
    ("2PE", 1, 14): [("meu meu", "meu")],
    ("2PE", 3, 16): [("em duas as suas cartas", "em todas as suas cartas")],       # ἐν πάσαις ταῖς ἐπιστολαῖς
    ("REV", 1, 13): [("a o Filho", "ao Filho")],
    ("REV", 2, 8): [("o o primeiro", "o primeiro")],
    ("REV", 2, 24): [("dourina", "doutrina")],
    ("REV", 6, 1): [("Coreiro", "Cordeiro")],
    ("REV", 6, 5): [("celo", "selo")],
    ("REV", 6, 15): [("rigos", "ricos")],
    ("REV", 9, 18): [("pela fogo", "pelo fogo")],
    ("REV", 17, 14): [("reis);", "reis;")],
    ("REV", 20, 8): [("numero", "número")],
    ("REV", 21, 1): [("e e já", "e já")],
    ("REV", 22, 13): [("principio", "princípio")],
}
SUBSCRICAO = re.compile(r"(?<=[.!]) \(?(?:Escrita? (?:de|em|da) |A (?:primeira|segunda|carta) .{0,120}escrita|Para os filipenses\. Escrita).*$", re.I)
CARTAS = list(ARQUIVOS)[5:-1]                    # as notas ficam no último versículo das cartas


def ler(p):
    return json.loads(p.read_text(encoding="utf-8"))


def baixar(nome):
    arq = FONTE / f"{nome}.txt"
    if not arq.exists():
        FONTE.mkdir(parents=True, exist_ok=True)
        with urllib.request.urlopen(f"{URL}{nome}.txt", timeout=60) as r:
            arq.write_bytes(r.read())
    return arq.read_text(encoding="utf-8-sig").replace("\r", "")


def limpar(bruto):
    """o texto de um versículo, sem as marcas do f4"""
    t = re.sub(r"\\(name-long|name-short|abbreviation|ubs-code|fn|ref)\n.*?\\\*\1(?:\n|$)", "", bruto, flags=re.S)
    assert "\\fn" not in t and "\\ref" not in t, f"nota aberta: {bruto[:80]}"
    t = re.sub(r"\\\*?[a-z-]+(?:\n|$)", "", t).rstrip("\n")
    linhas = t.split("\n")
    r = linhas[0]
    for x in linhas[1:]:                         # duas palavras que a quebra de linha deixou coladas
        r += (" " if re.search(LETRA + "$", r) and re.match(LETRA, x) else "") + x
    r = re.sub(r"\s+", " ", r)
    r = re.sub(r"\b([dnDN]) (?=[aeiou])|(?<=[ao]) (?=s\b)", r"\1", r)                                 # "d aquela", "palavra s"
    r = re.sub(r"(?<=\w) ?- ?(?=(?:l|n)?[oa]s?\b|lhes?\b|me\b|te\b|se\b|nos\b|vos\b)", "-", r)       # "levaram -no", "dá- la"
    r = re.sub(r"\s+([,;.:!?)])", r"\1", r)
    r = re.sub(r"([,;:.!?])(?=[A-Za-zÀ-ÿ(])", r"\1 ", r)
    r = re.sub(r'"([^"]*)"', r"“\1”", r)
    return re.sub(r"\( ", "(", r).strip()


def importar(livro):
    texto = baixar(ARQUIVOS[livro])
    assert re.search(r"\\ubs-code\n(\w+)", texto)[1].upper() == livro, livro
    v = {}
    for parte in re.split(r"\\v ", texto)[1:]:
        cab, _, bruto = parte.partition("\n")
        c, n = map(int, re.match(r"\S+?\.(\d+)\.(\d+)\s*$", cab).groups())
        assert (c, n) not in v, (livro, c, n)
        t = limpar(bruto)
        for de, para in CORRECOES.get((livro, c, n), []):
            assert t.count(de) == 1, f"{livro} {c}:{n}: a fonte não tem mais {de!r}"
            t = t.replace(de, para)
        v[c, n] = t
    if livro in CARTAS:
        v[max(v)] = SUBSCRICAO.sub("", v[max(v)])
    if livro == "3JN":
        a, b = v[1, 14].split(" Paz seja contigo.", 1)
        v[1, 14], v[1, 15] = a, "Paz seja contigo." + b
    if livro == "REV":
        a, b = v[13, 1].split(" E vi subir ", 1)
        v[12, 18], v[13, 1] = a, "E vi subir " + b
    return v


def corrigir_at():
    """As correções de correcoes_at.json no texto que está em data/: [(arquivo, capítulos)] e quantos versículos mudam"""
    livros, mudaram = {"PSA": salmo_46()}, set()
    for x in ler(DATA.parent / "ferramentas" / "correcoes_at.json"):
        l, c, v, de, para = x["l"], x["c"], x["v"], x["de"], x["para"]
        assert l not in ARQUIVOS, f"{l} é do Novo Testamento: use CORRECOES"
        if l not in livros:
            livros[l] = (TEXTO_PT / f"{l}.json", ler(TEXTO_PT / f"{l}.json"))
        t = livros[l][1][c - 1][v - 1]
        if para in t and (de in para or de not in t):
            continue                                    # já corrigido
        assert t.count(de) == 1, f"{l} {c}:{v}: o versículo não tem {de!r} uma vez só"
        livros[l][1][c - 1][v - 1] = t.replace(de, para)
        mudaram.add((l, c, v))
    return list(livros.values()), len(mudaram)


def salmo_46():
    """46:2 e 46:3 vinham juntos no 46:2 (o 46:3 ficava vazio)"""
    arq = TEXTO_PT / "PSA.json"
    caps = ler(arq)
    if not caps[45][2]:
        a, b = caps[45][1].split("; Ainda que suas águas", 1)
        caps[45][1], caps[45][2] = a + ";", "Ainda que suas águas" + b
    return arq, caps


def main():
    conferir = "--conferir" in sys.argv
    (saidas, mudam_at), mudam, estranhos = corrigir_at(), 0, []
    for livro in ARQUIVOS if "--at" not in sys.argv else ():
        arq = TEXTO_PT / f"{livro}.json"
        antes, novo = ler(arq), importar(livro)
        depois = [[novo.pop((c, n)) for n in range(1, len(cap) + 1)] for c, cap in enumerate(antes, 1)]
        assert not novo, f"{livro}: versículos fora da numeração do Sola: {list(novo)}"
        for c, cap in enumerate(depois, 1):
            for n, t in enumerate(cap, 1):
                mudam += t != antes[c - 1][n - 1]
                if (not re.search(LETRA, t) or re.search(r"[^\w\s,;:.!?()“”‘’\"'\-—\[\]]|\d| -|- |\b(\w+) \1\b(?! (?:que|qual|separar))|[,;:.]{2}|\(\s|_", t)
                        or t.count("(") != t.count(")") or t.count('"') % 2):
                    estranhos.append(f"{livro} {c}:{n} {t}")
        saidas.append((arq, depois))
    if not conferir:
        for arq, caps in saidas:
            arq.write_text(json.dumps(caps, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"Antigo Testamento: {mudam_at} versículos {'mudariam' if conferir else 'mudaram'}")
    if "--at" in sys.argv:
        return
    print(f"Novo Testamento da Bíblia Livre {VERSAO} (Textus Receptus): {mudam} versículos {'mudariam' if conferir else 'mudaram'}")
    for x in estranhos:
        print("  confira:", x)


if __name__ == "__main__":
    main()
