"""Textos luteranos clássicos (dez/2026, pedido de um leitor): o Catecismo Menor de Lutero (1529) e a Confissão de
Augsburgo (1530), no inglês de Philip Schaff, The Creeds of Christendom, vol. 3 (1877), na CCEL (o mesmo creeds3.xml
das Três Formas de Unidade, em ferramentas/fontes/ccel/), e o Comentário à Epístola aos Gálatas (1535), na tradução
inglesa de Theodore Graebner (1939; Projeto Gutenberg nº 1549, domínio público nos EUA; o prefácio do tradutor fica de
fora), baixado para ferramentas/fontes/gutenberg/galatas-1549.txt.

Grava em data/leituras/ no formato das outras obras (livros → capítulos → seções com "en"), para traduzir com o
manual.py (Muse) ou o gemini_pais.py. A tradução que já existir ("pt", "titulo", "resumo") é preservada.

uso: python3 ferramentas/luteranos.py"""
import html, json, re
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1]
SCHAFF = RAIZ / "ferramentas/fontes/ccel/creeds3.xml"
GALATAS = RAIZ / "ferramentas/fontes/gutenberg/galatas-1549.txt"
MAIOR = RAIZ / "ferramentas/fontes/gutenberg/maior-1722.txt"
SAIDA = RAIZ / "data/leituras"


def limpo(t):
    t = re.sub(r"<note.*?</note>", "", t, flags=re.S)
    t = re.sub(r"<[^>]+>", "", t)
    return html.unescape(re.sub(r"\s+", " ", t)).strip()


def linhas_schaff(titulo_ini, titulo_fim):
    """o inglês de uma obra do Schaff: a última coluna de cada linha das tabelas (a primeira é o latim/alemão);
    cabeçalhos (<th>) vêm marcados com '# '"""
    x = SCHAFF.read_text(encoding="utf-8")
    a, b = x.index(f'title="{titulo_ini}'), x.index(f'title="{titulo_fim}')
    out = []
    for tr in re.findall(r"<tr[^>]*>(.*?)</tr>", x[a:b], re.S):
        th = re.findall(r"<th[^>]*>(.*?)</th>", tr, re.S)
        td = re.findall(r"<td[^>]*>(.*?)</td>", tr, re.S)
        if th:
            t = limpo(th[-1]).rstrip(",")
            if t:
                out.append("# " + t)
        elif td:
            t = limpo(td[-1])
            if t:
                out.append(t)
    return out


def juntar(linhas):
    """a edição corta os parágrafos na troca de página: junta a linha que continua a frase da anterior"""
    out = []
    for l in linhas:
        if out and not l.startswith("# ") and not out[-1].startswith("# ") and (
                not re.search(r"[.:;!?'”\])]$", out[-1]) or re.match(r"[a-z(]", l)):
            out[-1] += " " + l
        else:
            out.append(l)
    return out


def secoes(textos):
    return [{"n": i, "en": t, "provas": {}} for i, t in enumerate(textos, 1)]


def augsburgo():
    ls = juntar(linhas_schaff("The Augsburg Confession", "Luther's Small Catechism"))
    ls = [l for l in ls if l != "————" and not l.startswith("# ")]
    livros, atual = [], None

    def novo_livro(resumo_en):
        livros.append({"n": len(livros) + 1, "resumo_en": resumo_en, "caps": []})

    def novo_cap(titulo_en):
        livros[-1]["caps"].append({"n": len(livros[-1]["caps"]) + 1, "titulo_en": titulo_en, "secoes": []})

    novo_livro("Preface"); novo_cap("Preface to the Emperor Charles V.")
    for l in ls:
        m = re.match(r"Art\. ([IVXL]+)\.—(.*)", l)
        if m:
            if m.group(1) == "I":
                novo_livro("Chief Articles of Faith" if len(livros) == 1 else "Articles in which are reviewed the Abuses which have been corrected")
            novo_cap(m.group(2).strip())
            continue
        if l == "Conclusion.":
            novo_livro("Conclusion"); novo_cap("Conclusion")
            continue
        if l == "Preface to the Emperor Charles V.":
            continue
        if l.startswith("Touching repentance,"):      # o título do art. XII se perde na troca de página
            novo_cap("Of Repentance.")
        livros[-1]["caps"][-1]["secoes"].append(l)
    # a dedicatória e as assinaturas (linhas curtas no fim) ficam num parágrafo só
    fim = livros[-1]["caps"][-1]["secoes"]
    k = next((i for i, t in enumerate(fim) if t.startswith("Your Imperial Majesty's")), None)
    if k is not None:
        fim[k:] = ["\n".join(fim[k:])]
    for l in livros:
        for c in l["caps"]:
            c["secoes"] = secoes(c["secoes"])
    return {"id": "confissao-de-augsburgo", "autor": "Filipe Melanchthon", "autor_id": "melanchthon",
            "obra_id": "confissao-de-augsburgo", "titulo": "Confissão de Augsburgo", "titulo_en": "The Augsburg Confession",
            "ano": "1530", "livros": livros,
            "fonte": "Confissão de Augsburgo (1530), apresentada ao imperador Carlos V na Dieta de Augsburgo. Tradução inglesa "
                     "do texto latino em Philip Schaff, The Creeds of Christendom, vol. 3 (Nova York, 1877), domínio público. "
                     "Texto da CCEL: https://ccel.org/ccel/schaff/creeds3.html."}


def catecismo():
    """capítulos = as partes ("# Part I." + "# THE TEN COMMANDMENTS"); seções = cada mandamento, artigo, pedido ou
    pergunta (o subtítulo "# The First Commandment." abre a seção, com o texto, "O que isso quer dizer?" e a resposta)"""
    ls = juntar(linhas_schaff("Luther's Small Catechism", "The Formula of Concord"))
    caps, esperando_titulo = [], False
    for l in ls:
        if l.startswith("Dr. Martin Luther"):
            continue
        if l == "Part V.":                                # a edição não pôs este num cabeçalho
            l = "# Part V."
        if l == "HOW THE UNLEARNED SHOULD BE TAUGHT TO CONFESS.":   # a confissão (3ª edição) vem entre a parte IV e a V
            caps.append({"n": len(caps) + 1, "titulo_en": "How the unlearned should be taught to confess", "blocos": []})
            continue
        if re.match(r"# Part\.? [IVX]+\.?$", l):
            caps.append({"n": len(caps) + 1, "titulo_en": "", "blocos": []}); esperando_titulo = True
            continue
        if not caps:
            continue
        if l.startswith("# ") and esperando_titulo:
            caps[-1]["titulo_en"] = l[2:].strip().capitalize(); esperando_titulo = False
            continue
        if l.startswith("# "):
            caps[-1]["blocos"].append(l[2:].strip())
        elif caps[-1]["blocos"]:
            caps[-1]["blocos"][-1] += "\n\n" + l
        else:
            caps[-1]["blocos"].append(l)
    for c in caps:
        c["secoes"] = secoes(c.pop("blocos"))
    return {"id": "lutero-catecismo-menor", "autor": "Martinho Lutero", "autor_id": "lutero", "obra_id": "catecismo-menor",
            "titulo": "Catecismo Menor", "titulo_en": "The Small Catechism", "ano": "1529",
            "livros": [{"n": 1, "resumo_en": "", "caps": caps}],
            "fonte": "Martinho Lutero, Catecismo Menor (Enchiridion, 1529). Tradução inglesa em Philip Schaff, The Creeds "
                     "of Christendom, vol. 3 (Nova York, 1877), domínio público. Texto da CCEL: https://ccel.org/ccel/schaff/creeds3.html."}


def galatas():
    t = GALATAS.read_text(encoding="utf-8")
    t = t[t.index("\nCHAPTER 1\n"):t.index("*** END OF THE PROJECT GUTENBERG")]
    caps = []
    for bloco in re.split(r"\n\s*\n", t):
        b = re.sub(r"\s+", " ", bloco).strip()
        if not b:
            continue
        m = re.fullmatch(r"CHAPTER (\d+)", b)
        if m:
            caps.append({"n": int(m.group(1)), "titulo_en": f"Chapter {m.group(1)}", "secoes": []})
            continue
        caps[-1]["secoes"].append(b)
    for c in caps:
        c["secoes"] = secoes(c["secoes"])
    return {"id": "lutero-galatas", "autor": "Martinho Lutero", "autor_id": "lutero", "obra_id": "comentario-a-galatas",
            "titulo": "Comentário à Epístola aos Gálatas", "titulo_en": "Commentary on the Epistle to the Galatians",
            "ano": "1535", "livros": [{"n": 1, "resumo_en": "", "caps": caps}],
            "fonte": "Martinho Lutero, Comentário à Epístola aos Gálatas (1535), na tradução inglesa resumida de Theodore "
                     "Graebner (Grand Rapids, 1939), domínio público nos EUA. Texto do Projeto Gutenberg (nº 1549): "
                     "https://www.gutenberg.org/ebooks/1549. O prefácio do tradutor fica de fora."}


def maior():
    """Catecismo Maior (1529), na tradução de Bente e Dau (Concordia Triglotta, 1921), do Projeto Gutenberg nº 1722:
    livros = os prefácios e as cinco partes; capítulos = cada mandamento, artigo, pedido ou sacramento (o texto de uma
    parte antes do primeiro deles fica num capítulo "Introdução"); seções = os parágrafos"""
    t = MAIOR.read_text(encoding="utf-8").replace("\r", "")
    t = t[t.index("We have no slight reasons"):t.index("This text was converted to ASCII")]
    paragrafos = [re.sub(r"\s+", " ", b).strip() for b in re.split(r"\n\s*\n", t)]
    PARTES = {"Part First. The Ten Commandments.": "The Ten Commandments", "Part Second. OF THE CREED.": "The Creed",
              "Part Third. OF PRAYER.": "Prayer", "Part Fourth.": "Baptism", "OF THE SACRAMENT OF THE ALTAR.": "The Sacrament of the Altar"}
    CAP = re.compile(r"(SHORT PREFACE OF DR\. MARTIN LUTHER\.|The \w+ Commandment\.|The Ninth and Tenth Commandments|"
                     r"Conclusion of the Ten Commandments\.|Article I+\.|The \w+ Petition\.|The Seventh and Last Petition\.|"
                     r"Conclusion)$")
    livros = [{"n": 1, "resumo_en": "Prefaces", "caps": [{"n": 1, "titulo_en": "A Christian and necessary preface", "secoes": []}]}]
    for p in paragrafos:
        if not p or p in ("OF BAPTISM.", "[Part Fifth.]"):
            continue
        p = p.replace("Sacrament of the Altar!", "Sacrament of the Altar?")    # erro de digitalização
        if p in PARTES:
            livros.append({"n": len(livros) + 1, "resumo_en": PARTES[p], "caps": []})
            continue
        caps = livros[-1]["caps"]
        if CAP.match(p):
            titulo = p.rstrip(".")
            titulo = "Short preface" if titulo.startswith("SHORT") else titulo
            caps.append({"n": len(caps) + 1, "titulo_en": titulo, "secoes": []})
            continue
        if not caps:
            caps.append({"n": 1, "titulo_en": "Introduction" if livros[-1]["resumo_en"] not in ("Baptism", "The Sacrament of the Altar")
                         else livros[-1]["resumo_en"], "secoes": []})
        caps[-1]["secoes"].append(p)
    # no breve prefácio, as listas (mandamentos, artigos, pedidos) vêm uma linha por parágrafo: junta as linhas curtas
    junto = []
    for s in livros[0]["caps"][1]["secoes"]:
        if junto and len(s) < 90 and len(junto[-1].split("\n")[-1]) < 90:
            junto[-1] += "\n" + s
        else:
            junto.append(s)
    livros[0]["caps"][1]["secoes"] = junto
    for l in livros:
        for c in l["caps"]:
            c["secoes"] = secoes(c["secoes"])
    return {"id": "lutero-catecismo-maior", "autor": "Martinho Lutero", "autor_id": "lutero", "obra_id": "catecismo-maior",
            "titulo": "Catecismo Maior", "titulo_en": "The Large Catechism", "ano": "1529", "livros": livros,
            "fonte": "Martinho Lutero, Catecismo Maior (1529). Tradução inglesa de F. Bente e W. H. T. Dau, Concordia "
                     "Triglotta (St. Louis, 1921), domínio público. Texto do Projeto Wittenberg no Projeto Gutenberg (nº 1722): "
                     "https://www.gutenberg.org/ebooks/1722."}


def preservar(novo):
    """mantém a tradução já feita (por seção, se o inglês não mudou)"""
    arq = SAIDA / f"{novo['id']}.json"
    if not arq.exists():
        return novo
    velho = json.loads(arq.read_text(encoding="utf-8"))
    for lv, ln in zip(velho["livros"], novo["livros"]):
        if lv.get("resumo"):
            ln["resumo"] = lv["resumo"]
        for cv, cn in zip(lv["caps"], ln["caps"]):
            if cv.get("titulo"):
                cn["titulo"] = cv["titulo"]
            for sv, sn in zip(cv["secoes"], cn["secoes"]):
                if sv.get("pt") and sv["en"] == sn["en"]:
                    sn["pt"] = sv["pt"]
    return novo


def main():
    for obra in (catecismo(), augsburgo(), galatas(), maior()):
        obra = preservar(obra)
        (SAIDA / f"{obra['id']}.json").write_text(json.dumps(obra, ensure_ascii=False, indent=1), encoding="utf-8")
        n = sum(len(c["secoes"]) for l in obra["livros"] for c in l["caps"])
        chars = sum(len(s["en"]) for l in obra["livros"] for c in l["caps"] for s in c["secoes"])
        print(f"{obra['id']}: {len(obra['livros'])} livros, {sum(len(l['caps']) for l in obra['livros'])} capítulos, "
              f"{n} seções, {chars / 1000:.0f} mil caracteres")


if __name__ == "__main__":
    main()
