"""O sermão de Natal de Calvino (Lucas 2:1-14, domingo, 25 de dezembro de 1552), na tradução inglesa de Thomas Stocker
(Divers Sermons of Master Iohn Caluin, Londres, 1581, domínio público), pela transcrição da EEBO-TCP (CC0):
https://github.com/textcreationpartnership/A17690, arquivo A17690.xml em ferramentas/fontes/tcp/.

Grava data/leituras/calvino-natal.json no formato das outras leituras. O inglês fica com a grafia de 1581, só com as
abreviaturas desfeitas (ye, yt, o til de nasal). O original é um texto quase corrido: a divisão em 32 seções é do Sola
(INICIOS). As referências da margem viram marcadores [n]. A tradução é do Sola e é preservada quando o script roda de novo.

uso: python3 ferramentas/calvino_natal.py"""
import html, json, re
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1]
FONTE = RAIZ / "ferramentas/fontes/tcp/A17690.xml"
SAIDA = RAIZ / "data/leituras/calvino-natal.json"
TITULO, TITULO_EN = "O nascimento de nosso Senhor Jesus Cristo", "A Sermon of the birth of our Lorde Iesus Christ"
TEXTO = ("“E o anjo lhes disse: Não temais; pois eis que vos dou notícias de grande alegria, que será para todo o povo: que hoje na "
         "cidade de Davi vos nasceu o Salvador, que é Cristo, o Senhor.” (Lucas 2:10-11; o sermão é sobre Lucas 2:1-14)")
TEXTO_EN = ("Then the Angell saide vnto them be not afraide, for behold I bring you tydinges of great ioy that shall be to all people. "
            "That is, that vnto you is borne this day, in the Citie of Dauid, a Sauiour which is Christ the Lord. Luke 2:10-11")
# o começo de cada seção, no texto já limpo
INICIOS = ["WE knowe (beloued", "And therefore as often as", "Since then it is thus", "Wée haue moreouer to note",
           "And heere in the first place, an Angell", "And here we sée, that our Lord", "Howbeit on the other side, we sée him marked",
           "Moreouer let vs learn of them", "Moreouer, let vs consider of the faith", "Seeing then these Shepheardes",
           "And surely this is an admonition", "We sée then howe we must", "As for example, when any man", "So then, wée somewhat better",
           "Moreouer, let vs heere note, that the holy", "For this is certaine and sure", "And therefore by the way, Let vs for our part",
           "Moreouer, although wée sée not", "In verie déede there was good occasion", "And héere wee sée howe wée must applye",
           "In the first place, The Angell", "Nowe, peace and ioy", "But if wee had but one droppe", "Moreouer, héereon wée haue",
           "Moreouer, wée cannot but", "But as wée cannot possibly", "For the spéeche, which Saint Luke", "And therefore wée sée why the holy Table",
           "Let vs therefore (I say) acknowledge", "But and if wée will be partakers", "And besides, let vs beséeche him that wée take",
           "Let vs nowe fall downe"]
# a margem de 1581 → a referência certa (a edição erra Romanos 5:2 e João 6:35; João 17 vem sem versículo)
MARGEM = {"Micheah. 5.2": [["MIC", 5, 2, 2]], "Colos. 2.3.": [["COL", 2, 3, 3]],
          "Matth. 2.1.": [["MAT", 2, 1, 1]], "1. Cor. 3.18.": [["1CO", 3, 18, 18]], "Iohn. 17.": [["JHN", 17, 0, 0]],
          "Iohn. 1.16.": [["JHN", 1, 16, 16]], "Coloss. 2.9.": [["COL", 2, 9, 9]], "Rom. 5.2.": [["ROM", 5, 1, 1]],
          "Iohn. 3.16.": [["JHN", 3, 16, 16]], "Iohn. 6.35.": [["JHN", 6, 55, 55]], "Philip. 4.7.": [["PHP", 4, 7, 7]]}
# (texto da fonte, texto certo): erros de impressão, e o lugar do marcador quando a margem o põe longe da citação
CORRECOES = [("selfe fame", "selfe same"), ("noworldly", "no worldly"), ("béere spoken", "héere spoken"), ("siege king", "liege king"),
             ("glofiyng", "glorifiyng"),             (" {1. Tim. 2.5. Isaiah. 7.14. Math. 1.23.}", ""), ("betwéene God and man:", "betwéene God and man:{TIM}"),
             ("to say, as God with vs.", "to say, as God with vs.{EMA}"),
             (" {Micheah. 5.2}", ""), ("haue béen from euerlasting.", "haue béen from euerlasting.{Micheah. 5.2}"),
             (" {Colos. 2.3.}", ""), ("worlde lie hid.", "worlde lie hid.{Colos. 2.3.}"),
             (" {Matth. 2.1.}", ""), ("vnto our Lord Iesus Christ but it so fell", "vnto our Lord Iesus Christ{Matth. 2.1.} but it so fell"),
             (" {1. Cor. 3.18.}", ""), ("a foole héere in this world.", "a foole héere in this world.{1. Cor. 3.18.}"),
             (" {Iohn. 17.}", ""), ("Chapter of Saint Iohn)", "Chapter of Saint Iohn){Iohn. 17.}"),
             (" {Iohn. 1.16.}", ""), ("out of his fulnesse,", "out of his fulnesse,{Iohn. 1.16.}"),
             (" {Coloss. 2.9.}", ""), ("in our Lorde Iesus Christe. And therefore when", "in our Lorde Iesus Christe.{Coloss. 2.9.} And therefore when"),
             (" {Rom. 5.2.}", ""), ("exhorteth vs to be at peace with God:", "exhorteth vs to be at peace with God:{Rom. 5.2.}"),
             (" {Iohn. 3.16.}", ""), ("Sonne to death for vs.", "Sonne to death for vs.{Iohn. 3.16.}"),
             (" {Iohn. 6.35.}", ""), ("his blood, drinke in déede.", "his blood, drinke in déede.{Iohn. 6.35.}"),
             (" {Philip. 4.7.}", ""), ("surpasseth all mans reason", "surpasseth all mans reason{Philip. 4.7.}")]
JUNTAR = ["defen|d", "arrogan|cie", "Man|ger", "com|ming", "con|fessing"]
PROVAS = {**MARGEM, "TIM": [["1TI", 2, 5, 5]], "EMA": [["ISA", 7, 14, 14], ["MAT", 1, 23, 23]]}


def texto():
    x = FONTE.read_text(encoding="utf-8")
    a = x.index('<div type="sermon_on_the_Nativity">')
    t = x[a:x.index('<div n="1" type="sermon">', a)]
    t = re.sub(r"<note[^>]*>(.*?)</note>", lambda m: " {" + re.sub(r"<[^>]+>", "", m.group(1)).strip() + "} ", t, flags=re.S)
    t = re.sub(r'<g ref="char:EOLhyphen"/>|<pb[^>]*/>', "", t)
    t = re.sub(r'\by<hi rend="sup">e</hi>', "the", t)
    t = re.sub(r'\by<hi rend="sup">t</hi>', "that", t)
    t = re.sub(r'\bw<hi rend="sup">t</hi>', "with", t)
    # o til de nasal: "whē" = when, "frō" = from; a palavra quebrada no fim da linha se junta de novo (JUNTAR)
    t = re.sub(r'(\w*[aeiou])<g ref="char:cmbAbbrStroke">.</g>',
               lambda m: m[1] + ("m" if m[1] in ("fro", "who", "Bethlehe", "co") else "n") + "~", t)
    t = re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", "", t)).replace("ſ", "s"))
    for junto in JUNTAR:
        t = re.sub(junto.replace("|", r"~\s*"), junto.replace("|", ""), t)
    t = re.sub(r"~(?=\w)", " ", t).replace("~", "").replace("make then to be", "make them to be")
    for de, para in CORRECOES:
        if t.count(de) != 1:
            raise SystemExit(f"{t.count(de)}x no texto: {de!r}")
        t = t.replace(de, para)
    return re.sub(r"\s+", " ", t).strip()


def principal():
    antes = json.loads(SAIDA.read_text(encoding="utf-8")) if SAIDA.exists() else None
    trad = {s["n"]: s["pt"] for s in antes["livros"][0]["caps"][0]["secoes"] if s.get("pt")} if antes else {}
    t = texto()
    pos = []
    for ini in INICIOS:
        if t.count(ini) != 1:
            raise SystemExit(f"{t.count(ini)}x o começo de seção {ini!r}")
        pos.append(t.index(ini))
    if pos != sorted(pos):
        raise SystemExit("seções fora de ordem")
    secoes = []
    for i, a in enumerate(pos):
        en, provas = t[a:pos[i + 1] if i + 1 < len(pos) else len(t)].strip(), {}

        def marcar(m):
            provas[str(len(provas) + 1)] = PROVAS[m[1]]
            return f"[{len(provas)}]"
        n = str(i + 1)
        secoes.append({"n": n, "en": re.sub(r"\{(.*?)\}", marcar, en), "provas": provas, "pt": trad.get(n, "")})
        if sorted(re.findall(r"\[(\d+)\]", trad.get(n, ""))) != sorted(provas):
            print(f"seção {n}: os marcadores da tradução não batem com os do inglês")
    cap = {"n": 1, "titulo_en": TITULO_EN, "secoes": secoes, "texto_en": TEXTO_EN, "titulo": TITULO, "texto": TEXTO}
    obra = {"id": "calvino-natal", "autor": "João Calvino", "autor_id": "calvino", "obra_id": "sermao-de-natal",
            "titulo": TITULO, "titulo_en": TITULO_EN, "ano": "1552",
            "fonte": "João Calvino, sermão sobre Lucas 2:1-14, pregado em Genebra no domingo, 25 de dezembro de 1552. Traduzido da "
                     "versão inglesa de Thomas Stocker (Divers Sermons of Master Iohn Caluin, Londres, 1581), domínio público, na "
                     "transcrição da EEBO-TCP (CC0): https://github.com/textcreationpartnership/A17690. A divisão em seções é do Sola.",
            "livros": [{"n": 1, "resumo_en": "", "caps": [cap]}]}
    SAIDA.write_text(json.dumps(obra, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"{len(secoes)} seções, {sum(len(s['provas']) for s in secoes)} notas, {sum(bool(s['pt']) for s in secoes)} traduzidas")


if __name__ == "__main__":
    principal()
