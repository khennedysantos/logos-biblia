"""Pais da Igreja: importa da CCEL (domínio público) as obras dos pais para data/pais/<obra>.json.

Por enquanto, as Confissões de Agostinho na tradução de J. G. Pilkington revista por Philip Schaff (Nicene and
Post-Nicene Fathers, série 1, vol. 1, 1886; https://www.ccel.org/ccel/schaff/npnf101.xml, baixado para
ferramentas/fontes/ccel/pais/): 13 livros, 276 capítulos, com as seções numeradas da tradição (1, 2, 3… em cada livro).

As notas de fim da edição são de dois tipos. As que só dizem de onde vem a citação bíblica ("Ps. cxlv. 3") viram
marcadores [n] no texto, como os textos de prova das confissões, e as referências vão para "provas" (formato
[livro, cap, v1, v2] da Bíblia Livre, por converter() do confissoes.py). As notas de comentário dos editores (Schaff,
Pusey, Watts…) ficam de fora: são longas, citam outros autores e não são do Agostinho.

A tradução em português ("titulo" do livro e do capítulo e "pt" de cada seção) é preservada quando o importador roda
de novo, desde que o inglês da seção não mude. Ela vem de ferramentas/tradutor/gemini_pais.py (ou da sessão do agente).

uso: python3 ferramentas/pais_ccel.py          (depois: python3 ferramentas/gerar_paginas.py)"""
import json, re, sys, urllib.request
import xml.etree.ElementTree as ET
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from confissoes import bl, converter                     # noqa: E402

RAIZ = Path(__file__).resolve().parents[1]
FONTES = RAIZ / "ferramentas" / "fontes" / "ccel" / "pais"
DESTINO = RAIZ / "data" / "pais"
ROMANOS = {"I": 1, "V": 5, "X": 10, "L": 50, "C": 100}
# o que pode sobrar numa nota de citação além das referências ("Comp.", "and", "See also", "ver.")
SOBRA_CITACAO = re.compile(r"^(?:[\s.,;:()\[\]—–-]|and|also|see|comp|cf|ver|vers|ibid|marg|lxx|vulg|ch|chap|&)*$", re.I)

# seções com o número errado na edição (livro, capítulo, número impresso) -> número certo; o Livro IX pula a seção 30
NUMERO_ERRADO = {(11, 17, "2"): "22"}
# referências que a CCEL leu errado (texto impresso da referência -> OSIS certo)
CORRECOES = {"1 Cor. v. 17": "2Cor.5.17", "Ps. cxxxix. 8": "Ps.139.8", "Ps. cxxiv. 5": "Ps.124.5", "Ps. cxxxvi. 6": "Ps.136.6"}

OBRAS = {
    "agostinho-confissoes": {
        "arquivo": "npnf101.xml", "url": "https://www.ccel.org/ccel/schaff/npnf101.xml", "div1": "vi",
        "autor": "Agostinho de Hipona", "autor_id": "agostinho", "obra_id": "confissoes",
        "titulo": "Confissões", "titulo_en": "The Confessions", "ano": "c. 397–400",
        "fonte": "Agostinho de Hipona, Confissões (c. 397–400), na tradução inglesa de J. G. Pilkington revista por Philip "
                 "Schaff (Nicene and Post-Nicene Fathers, série 1, vol. 1, 1886), domínio público. Texto da CCEL: "
                 "https://www.ccel.org/ccel/schaff/npnf101.vi.html",
    },
    # o sermão de Natal de Gregório de Nazianzo (25/12/380), em 18 seções (I–XVIII); um capítulo só, página única
    "gregorio-nazianzeno-natal": {
        "arquivo": "npnf207.xml", "url": "https://www.ccel.org/ccel/schaff/npnf207.xml", "div": ("div2", "iii.xxi"),
        "leitor": "sermao", "autor": "Gregório de Nazianzo", "autor_id": "gregorio-nazianzeno", "obra_id": "natal",
        "titulo": "Sermão 38: Sobre o Natal de Cristo", "titulo_en": "Oration XXXVIII. On the Theophany, or Birthday of Christ",
        "ano": "380",
        "fonte": "Gregório de Nazianzo, Sermão 38, Sobre a Teofania, ou o Nascimento de Cristo (Constantinopla, 380), na "
                 "tradução inglesa de C. G. Browne e J. E. Swallow (Nicene and Post-Nicene Fathers, série 2, vol. 7, 1894), "
                 "domínio público. Texto da CCEL: https://www.ccel.org/ccel/schaff/npnf207.iii.xxi.html",
    },
    # primeira leva de dez/2026: obras curtas numa página só (os capítulos viram seções com título)
    "diogneto": {
        "arquivo": "anf01.xml", "url": "https://www.ccel.org/ccel/schaff/anf01.xml", "id": "iii.ii", "leitor": "curta",
        "autor": "Carta a Diogneto", "autor_id": "diogneto", "obra_id": "carta", "titulo": "Carta a Diogneto",
        "titulo_en": "The Epistle of Mathetes to Diognetus", "ano": "séc. II",
        "fonte": "Carta a Diogneto (autor anônimo, século II), na tradução inglesa de Alexander Roberts e James Donaldson "
                 "(Ante-Nicene Fathers, vol. 1, 1885), domínio público. Texto da CCEL: https://www.ccel.org/ccel/schaff/anf01.iii.ii.html",
    },
    "didaque": {
        "arquivo": "anf07.xml", "url": "https://www.ccel.org/ccel/schaff/anf07.xml", "id": "viii.iii", "leitor": "curta",
        "autor": "Didaquê", "autor_id": "didaque", "obra_id": "ensino-dos-doze-apostolos",
        "titulo": "Didaquê: o ensino dos doze apóstolos", "titulo_en": "The Teaching of the Twelve Apostles", "ano": "c. 100",
        "fonte": "Didaquê, ou Ensino dos Doze Apóstolos (fim do século I ou começo do II), na tradução inglesa de M. B. Riddle "
                 "(Ante-Nicene Fathers, vol. 7, 1886), domínio público. Texto da CCEL: https://www.ccel.org/ccel/schaff/anf07.viii.iii.html",
    },
    # obras maiores: um livro só, um capítulo por página (/pais/<autor>/<obra>/<cap>/)
    "atanasio-encarnacao": {
        "arquivo": "npnf204.xml", "url": "https://www.ccel.org/ccel/schaff/npnf204.xml", "id": "vii.ii", "leitor": "capitulos",
        "cab": r"§\s*(\d+)\.\s*(.+)", "autor": "Atanásio de Alexandria", "autor_id": "atanasio", "obra_id": "encarnacao",
        "titulo": "Sobre a Encarnação do Verbo", "titulo_en": "On the Incarnation of the Word", "ano": "c. 318–335",
        "fonte": "Atanásio de Alexandria, Sobre a Encarnação do Verbo (c. 318–335), na tradução inglesa de Archibald Robertson "
                 "(Nicene and Post-Nicene Fathers, série 2, vol. 4, 1892), domínio público. Texto da CCEL: "
                 "https://www.ccel.org/ccel/schaff/npnf204.vii.ii.html",
    },
    "agostinho-enquiridio": {
        "arquivo": "npnf103.xml", "url": "https://www.ccel.org/ccel/schaff/npnf103.xml", "id": "iv.ii", "leitor": "capitulos",
        "cab": r"Chapter\s+(\d+)\.\s*[—–-]+\s*(.+)", "autor": "Agostinho de Hipona", "autor_id": "agostinho",
        "obra_id": "enquiridio", "titulo": "Enquirídio: sobre a fé, a esperança e o amor",
        "titulo_en": "The Enchiridion, on Faith, Hope, and Love", "ano": "c. 420",
        "fonte": "Agostinho de Hipona, Enquirídio a Laurêncio, sobre a fé, a esperança e o amor (c. 420), na tradução inglesa "
                 "de J. F. Shaw (Nicene and Post-Nicene Fathers, série 1, vol. 3, 1887), domínio público. Texto da CCEL: "
                 "https://www.ccel.org/ccel/schaff/npnf103.iv.ii.html",
    },
    "agostinho-espirito-letra": {
        "arquivo": "npnf105.xml", "url": "https://www.ccel.org/ccel/schaff/npnf105.xml", "id": "xi", "leitor": "capitulos",
        "cab": r"Chapter\s+(\d+)\s*(?:\[[^\]]*\])?\.?\s*[—–-]+\s*(.+)", "autor": "Agostinho de Hipona", "autor_id": "agostinho",
        "obra_id": "espirito-e-letra", "titulo": "O Espírito e a Letra", "titulo_en": "On the Spirit and the Letter",
        "ano": "412",
        "fonte": "Agostinho de Hipona, O Espírito e a Letra (412), na tradução inglesa de Peter Holmes e Robert E. Wallis, "
                 "revista por B. B. Warfield (Nicene and Post-Nicene Fathers, série 1, vol. 5, 1887), domínio público. Texto da "
                 "CCEL: https://www.ccel.org/ccel/schaff/npnf105.xi.html",
    },
    # segunda leva de dez/2026: os Pais apostólicos e clássicos curtos
    "clemente-corintios": {
        "arquivo": "anf01.xml", "url": "https://www.ccel.org/ccel/schaff/anf01.xml", "id": "ii.ii", "leitor": "capitulos",
        "cab_div": r"Chapter ([IVXL]+)\.\s*[—–-]+\s*(.+)", "autor": "Clemente de Roma", "autor_id": "clemente-de-roma",
        "obra_id": "carta-aos-corintios", "titulo": "Carta aos Coríntios", "titulo_en": "The First Epistle of Clement to the Corinthians",
        "ano": "c. 96",
        "fonte": "Clemente de Roma, Primeira Carta aos Coríntios (c. 96), na tradução inglesa de Alexander Roberts e James "
                 "Donaldson (Ante-Nicene Fathers, vol. 1, 1885), domínio público. Texto da CCEL: https://www.ccel.org/ccel/schaff/anf01.ii.ii.html",
    },
    "inacio-cartas": {
        "arquivo": "anf01.xml", "url": "https://www.ccel.org/ccel/schaff/anf01.xml", "id": "v", "leitor": "cartas", "curta": True,
        "cartas": [("v.ii", "To the Ephesians"), ("v.iii", "To the Magnesians"), ("v.iv", "To the Trallians"), ("v.v", "To the Romans"),
                   ("v.vi", "To the Philadelphians"), ("v.vii", "To the Smyrnaeans"), ("v.viii", "To Polycarp")],
        "autor": "Inácio de Antioquia", "autor_id": "inacio-de-antioquia", "obra_id": "cartas", "titulo": "As sete cartas",
        "titulo_en": "The Epistles of Ignatius", "ano": "c. 107–110",
        "fonte": "Inácio de Antioquia, as sete cartas (c. 107–110), na recensão curta e na tradução inglesa de Alexander Roberts "
                 "e James Donaldson (Ante-Nicene Fathers, vol. 1, 1885), domínio público. Texto da CCEL: https://www.ccel.org/ccel/schaff/anf01.v.html",
    },
    "policarpo": {
        "arquivo": "anf01.xml", "url": "https://www.ccel.org/ccel/schaff/anf01.xml", "id": "iv", "leitor": "cartas",
        "cartas": [("iv.ii", "The Epistle of Polycarp to the Philippians"), ("iv.iv", "The Martyrdom of Polycarp")],
        "autor": "Policarpo de Esmirna", "autor_id": "policarpo", "obra_id": "carta-e-martirio",
        "titulo": "Carta aos Filipenses e o Martírio de Policarpo", "titulo_en": "Polycarp: Epistle and Martyrdom", "ano": "c. 110–156",
        "fonte": "Policarpo de Esmirna, Carta aos Filipenses (c. 110), e o Martírio de Policarpo, da igreja de Esmirna (c. 156), "
                 "na tradução inglesa de Alexander Roberts e James Donaldson (Ante-Nicene Fathers, vol. 1, 1885), domínio público. "
                 "Texto da CCEL: https://www.ccel.org/ccel/schaff/anf01.iv.html",
    },
    "justino-apologia": {
        "arquivo": "anf01.xml", "url": "https://www.ccel.org/ccel/schaff/anf01.xml", "id": "viii.ii", "leitor": "capitulos",
        "cab_div": r"Chapter ([IVXL]+)\.\s*[—–-]+\s*(.+)", "autor": "Justino Mártir", "autor_id": "justino-martir",
        "obra_id": "primeira-apologia", "titulo": "Primeira Apologia", "titulo_en": "The First Apology", "ano": "c. 155",
        "fonte": "Justino Mártir, Primeira Apologia (c. 155), na tradução inglesa de Marcus Dods e George Reith (Ante-Nicene "
                 "Fathers, vol. 1, 1885), domínio público. Texto da CCEL: https://www.ccel.org/ccel/schaff/anf01.viii.ii.html",
    },
    "vicente-commonitorio": {
        "arquivo": "npnf211.xml", "url": "https://www.ccel.org/ccel/schaff/npnf211.xml", "id": "iii", "leitor": "capitulos",
        "cab_div": r"Chapter ([IVXL]+)\.\s*(.+)", "autor": "Vicente de Lérins", "autor_id": "vicente-de-lerins",
        "obra_id": "commonitorio", "paragrafo_numerado": True, "titulo": "Commonitório", "titulo_en": "The Commonitory", "ano": "434",
        "fonte": "Vicente de Lérins, Commonitório (434), na tradução inglesa de C. A. Heurtley (Nicene and Post-Nicene Fathers, "
                 "série 2, vol. 11, 1894), domínio público. Texto da CCEL: https://www.ccel.org/ccel/schaff/npnf211.iii.html",
    },
    "leao-tomo": {
        "arquivo": "npnf212.xml", "url": "https://www.ccel.org/ccel/schaff/npnf212.xml", "id": "ii.iv.xxviii", "leitor": "tomo",
        "autor": "Leão Magno", "autor_id": "leao-magno", "obra_id": "tomo-a-flaviano", "titulo": "Tomo a Flaviano",
        "titulo_en": "Letter XXVIII. To Flavian, commonly called “the Tome”", "ano": "449",
        "fonte": "Leão Magno, Carta 28, a Flaviano, chamada o Tomo (449), na tradução inglesa de Charles Lett Feltoe (Nicene and "
                 "Post-Nicene Fathers, série 2, vol. 12, 1895), domínio público. Texto da CCEL: https://www.ccel.org/ccel/schaff/npnf212.ii.iv.xxviii.html",
    },
    "basilio-espirito-santo": {
        "arquivo": "npnf208.xml", "url": "https://www.ccel.org/ccel/schaff/npnf208.xml", "id": "vii", "leitor": "capitulos",
        "cab": r"Chapter ([IVXL]+)\.\s*$()", "autor": "Basílio de Cesareia", "autor_id": "basilio", "obra_id": "sobre-o-espirito-santo",
        "titulo": "Sobre o Espírito Santo", "titulo_en": "On the Holy Spirit", "ano": "375",
        "fonte": "Basílio de Cesareia, Sobre o Espírito Santo (375), na tradução inglesa de Blomfield Jackson (Nicene and "
                 "Post-Nicene Fathers, série 2, vol. 8, 1895), domínio público. Texto da CCEL: https://www.ccel.org/ccel/schaff/npnf208.vii.html",
    },
    # leituras clássicas fora dos Pais (data/leituras/, páginas em /leituras/)
    "edwards-pecadores": {
        "arquivo": "edwards-sermons.xml", "url": "https://www.ccel.org/ccel/edwards/sermons.xml", "div": ("div1", "sinners"),
        "leitor": "spurgeon", "destino": "leituras", "texto_ini": "Their foot shall slide",
        "autor": "Jonathan Edwards", "autor_id": "jonathan-edwards", "obra_id": "pecadores-nas-maos-de-um-deus-irado",
        "titulo": "Pecadores nas mãos de um Deus irado", "titulo_en": "Sinners in the Hands of an Angry God", "ano": "1741",
        "fonte": "Jonathan Edwards, Sinners in the Hands of an Angry God, sermão pregado em Enfield, Connecticut, em 8 de "
                 "julho de 1741, domínio público. Texto da CCEL: https://www.ccel.org/ccel/edwards/sermons.sinners.html",
    },
    "spurgeon-graca-soberana": {
        "arquivo": "spurgeon-sermons04.xml", "url": "https://www.ccel.org/ccel/spurgeon/sermons04.xml", "div": ("div1", "xliii"),
        "leitor": "spurgeon", "destino": "leituras", "texto_ini": "“But Esaias is very bold",
        "autor": "Charles H. Spurgeon", "autor_id": "spurgeon", "obra_id": "graca-soberana-e-responsabilidade-humana",
        "titulo": "Graça soberana e responsabilidade humana", "titulo_en": "Sovereign Grace and Man’s Responsibility",
        "ano": "1858",
        "fonte": "Charles H. Spurgeon, Sovereign Grace and Man’s Responsibility, sermão nº 207, pregado na manhã de domingo, "
                 "1º de agosto de 1858, no Music Hall dos Royal Surrey Gardens, Londres (The New Park Street Pulpit, vol. 4), "
                 "domínio público. Texto da CCEL: https://www.ccel.org/ccel/spurgeon/sermons04.xliii.html",
    },
    "spurgeon-encarnacao": {
        "arquivo": "spurgeon-sermons02.xml", "url": "https://www.ccel.org/ccel/spurgeon/sermons02.xml", "div": ("div1", "iv"),
        "leitor": "spurgeon", "destino": "leituras", "autor": "Charles H. Spurgeon", "autor_id": "spurgeon",
        "obra_id": "encarnacao-e-nascimento-de-cristo", "titulo": "A encarnação e o nascimento de Cristo",
        "titulo_en": "The Incarnation and Birth of Christ", "ano": "1855",
        "fonte": "Charles H. Spurgeon, The Incarnation and Birth of Christ, sermão nº 57, pregado na manhã de domingo, "
                 "23 de dezembro de 1855, na New Park Street Chapel, Southwark (The New Park Street Pulpit, vol. 2), "
                 "domínio público. Texto da CCEL: https://www.ccel.org/ccel/spurgeon/sermons02.iv.html",
    },
    # as Institutas de Calvino (edição final, 1559), na tradução inglesa de Henry Beveridge (1845): 4 livros, 80
    # capítulos e as seções numeradas de cada capítulo (Inst. 1.1.1); as referências bíblicas entre parênteses no texto
    # viram marcadores [n] (como na Segunda Helvética) e as notas do tradutor ficam de fora
    "calvino-institutas": {
        "arquivo": "calvin-institutes.xml", "url": "https://www.ccel.org/ccel/calvin/institutes.xml",
        "leitor": "institutas", "destino": "leituras", "secoes_numeradas": True,
        "autor": "João Calvino", "autor_id": "calvino", "obra_id": "institutas",
        "titulo": "Institutas da Religião Cristã", "titulo_en": "Institutes of the Christian Religion", "ano": "1559",
        "fonte": "João Calvino, Institutas da Religião Cristã (edição final latina, Genebra, 1559), na tradução inglesa de "
                 "Henry Beveridge (Edimburgo, Calvin Translation Society, 1845), domínio público. Texto da CCEL: "
                 "https://www.ccel.org/ccel/calvin/institutes.html",
    },
    # Thomas Watson, A Body of Divinity: sermões sobre o Breve Catecismo (perguntas 1 a 38), na edição revista de 1890
    # com a memória de Spurgeon; as referências da CCEL vêm estragadas e são consertadas pelo watson_refs.py
    "watson-corpo-de-divindade": {
        "arquivo": "watson-divinity.xml", "url": "https://ccel.org/ccel/watson/divinity.xml",
        "leitor": "watson", "destino": "leituras",
        "autor": "Thomas Watson", "autor_id": "thomas-watson", "obra_id": "corpo-de-divindade",
        "titulo": "Corpo de Divindade", "titulo_en": "A Body of Divinity", "ano": "1692",
        "fonte": "Thomas Watson, A Body of Divinity, sermões sobre o Breve Catecismo de Westminster (Londres, 1692; edição "
                 "revista de 1890, com a memória de C. H. Spurgeon), domínio público. Texto da CCEL: "
                 "https://ccel.org/ccel/watson/divinity.html; as referências bíblicas, que a digitalização estragou, foram "
                 "conferidas com a edição de Nova York de 1855 (The Select Works of the Rev. Thomas Watson).",
    },
}
# nomes que ficam com maiúscula quando o título do capítulo das Institutas (todo em maiúsculas na edição) é passado
# para minúsculas
NOMES_INSTITUTAS = {"god": "God", "christ": "Christ", "christ's": "Christ's", "adam": "Adam", "spirit": "Spirit",
                    "holy": "Holy", "scripture": "Scripture", "scriptures": "Scriptures", "lord": "Lord", "jews": "Jews",
                    "gospel": "Gospel", "church": "Church", "pope": "Pope", "papists": "Papists", "papacy": "Papacy",
                    "rome": "Rome", "roman": "Roman", "romish": "Romish", "trinity": "Trinity", "father": "Father",
                    "son": "Son", "mediator": "Mediator", "redeemer": "Redeemer", "creator": "Creator", "osiander": "Osiander",
                    "servetus": "Servetus", "anabaptists": "Anabaptists", "pelagians": "Pelagians", "manichees": "Manichees",
                    "lord's": "Lord's", "supper": "Supper", "testament": "Testament", "testaments": "Testaments",
                    "old": "Old", "new": "New", "law": "Law", "decalogue": "Decalogue", "apostles": "Apostles",
                    "schoolmen": "Schoolmen", "sophists": "Sophists", "israel": "Israel"}


def romano(s):
    n = 0
    for a, b in zip(s, s[1:] + " "):
        v = ROMANOS[a]
        n += -v if ROMANOS.get(b, 0) > v else v
    return n


def limpo(t):
    t = re.sub(r"\s+", " ", t).strip()
    return re.sub(r"\s+([,.;:!?])", r"\1", t)


def nota_de_citacao(nota):
    """as referências de uma nota que só aponta a Escritura (senão, None)"""
    refs = list(nota.iter("scripRef"))
    if not refs:
        return None
    resto = "".join(_texto_fora_de_refs(nota))
    return refs if SOBRA_CITACAO.match(resto) else None


def _texto_fora_de_refs(el):
    if el.tag != "scripRef":
        yield el.text or ""
        for f in el:
            yield from _texto_fora_de_refs(f)
    yield el.tail or "" if el.tag != "note" else ""


def secao_com_marcas(p, biblia, problemas):
    """texto de um <p> com as notas de citação trocadas por [n] e as outras notas tiradas -> (texto, provas)"""
    partes, provas = [], {}

    def andar(el):
        for f in el:
            if f.tag == "note":
                refs = nota_de_citacao(f)
                lista = []
                for sr in refs or []:
                    impresso = re.sub(r"\s+", " ", "".join(sr.itertext())).strip()
                    for osis in (CORRECOES.get(impresso) or sr.get("osisRef") or "").replace("Bible:", "").split():
                        if ":" in osis:
                            continue                    # Bible.vul:… (numeração da Vulgata) ou apócrifos
                        lista += [r for r in converter(osis, biblia, problemas) if r not in lista]
                if lista:
                    n = str(len(provas) + 1)
                    provas[n] = lista
                    partes.append(f"[{n}]")
            else:
                partes.append(f.text or "")
                andar(f)
            partes.append(f.tail or "")

    partes.append(p.text or "")
    andar(p)
    texto = limpo("".join(partes))
    texto = re.sub(r"\s*\[(\d+)\]", r"[\1]", texto)          # marcador colado na palavra (como nas confissões)
    return texto, provas


def baixar(obra):
    arq = FONTES / obra["arquivo"]
    if not arq.exists():
        FONTES.mkdir(parents=True, exist_ok=True)
        req = urllib.request.Request(obra["url"], headers={"User-Agent": "Mozilla/5.0 (Sola)"})
        arq.write_bytes(urllib.request.urlopen(req, timeout=120).read())
    s = arq.read_text(encoding="utf-8")
    if obra.get("id"):                                  # o arquivo inteiro, e o elemento pelo id (os volumes da ANF não
        s = re.sub(r"<!DOCTYPE[^>]*>", "", s).replace("&nbsp;", " ")   # cortam bem pelo texto)
        s = re.sub(r"&(?!amp;|lt;|gt;|quot;|apos;|#)\w+;", " ", s)
        return next(x for x in ET.fromstring(s.encode()).iter() if x.get("id") == obra["id"])
    tag, ident = obra.get("div", ("div1", obra.get("div1")))
    i = s.index(f'id="{ident}"')
    i = s.rindex(f"<{tag} ", 0, i)
    j = s.find(f"<{tag} ", i + 10)
    return ET.fromstring(s[i:j if j > 0 else None].replace("&nbsp;", " "))


def confissoes(obra, biblia, problemas):
    raiz = baixar(obra)
    livros = []
    for d2 in raiz.findall("div2"):
        m = re.fullmatch(r"Book ([IVXL]+)", d2.get("shorttitle", ""))
        if not m:
            continue                                    # prefácio do tradutor, opinião de Agostinho
        livro = {"n": romano(m.group(1)), "resumo_en": limpo(d2.get("title", "")), "caps": []}
        for d3 in d2.findall("div3"):
            cap = {"n": romano(d3.get("n")), "titulo_en": limpo(d3.get("title", "")).rstrip("."), "secoes": []}
            for p in d3.findall("p"):
                txt, provas = secao_com_marcas(p, biblia, problemas)
                if re.match(r"Chapter [IVXL]+\.\s*—", txt):
                    continue                            # o título do capítulo, repetido no texto
                m2 = re.match(r"(\d+)\.\s*(.*)", txt, re.S)
                if m2:
                    n = NUMERO_ERRADO.get((livro["n"], cap["n"], m2.group(1)), m2.group(1))
                    cap["secoes"].append({"n": n, "en": m2.group(2), "provas": provas})
                elif txt and cap["secoes"]:                 # outro parágrafo da mesma seção
                    sec = cap["secoes"][-1]
                    base = len(sec["provas"])
                    sec["en"] += "\n\n" + re.sub(r"\[(\d+)\]", lambda x: f"[{int(x.group(1)) + base}]", txt)
                    sec["provas"].update({str(int(k) + base): v for k, v in provas.items()})
                elif txt:
                    problemas.append(f"texto antes da 1ª seção (livro {livro['n']}, cap. {cap['n']}): {txt[:60]}")
            if not cap["secoes"]:
                problemas.append(f"livro {livro['n']}, capítulo {cap['n']} sem texto")
            livro["caps"].append(cap)
        livros.append(livro)
    assert [l["n"] for l in livros] == list(range(1, 14)), "esperava os livros I a XIII"
    return livros


def sermao(obra, biblia, problemas):
    """um sermão dos Pais numerado em romanos (I., II., …): um livro, um capítulo, as seções; a introdução do editor fica de fora"""
    raiz = baixar(obra)
    cap = {"n": 1, "titulo_en": obra["titulo_en"], "secoes": []}
    for p in raiz.iter("p"):
        if "endnote" in (p.get("class") or "") or (p.get("class") or "") in ("c27", "c51", "c52", "c39"):
            continue
        txt, provas = secao_com_marcas(p, biblia, problemas)
        m = re.match(r"([IVXL]+)\.\s+(.*)", txt, re.S)
        if m:
            cap["secoes"].append({"n": str(romano(m.group(1))), "en": m.group(2), "provas": provas})
        elif txt and cap["secoes"]:
            sec = cap["secoes"][-1]
            base = len(sec["provas"])
            sec["en"] += "\n\n" + re.sub(r"\[(\d+)\]", lambda x: f"[{int(x.group(1)) + base}]", txt)
            sec["provas"].update({str(int(k) + base): v for k, v in provas.items()})
    assert [int(x["n"]) for x in cap["secoes"]] == list(range(1, len(cap["secoes"]) + 1)), "seções fora de ordem"
    return [{"n": 1, "resumo_en": "", "caps": [cap]}]


def spurgeon(obra, biblia, problemas):
    """um sermão (Spurgeon, Edwards): o texto bíblico do título fica em "texto_en" e cada parágrafo vira uma seção
    numerada; os itens de lista (<li>, os pontos numerados de Edwards) levam o número na frente"""
    raiz = baixar(obra)
    cap = {"n": 1, "titulo_en": obra["titulo_en"], "secoes": []}
    verso = False                                       # a linha anterior era de um hino (linhas curtas seguidas)
    pai = {f: el for el in raiz.iter() for f in el}
    for p in raiz.iter("p"):
        txt, provas = secao_com_marcas(p, biblia, problemas)
        if not txt or re.match(r"(\(No\. \d+\)|A Sermon|Delivered on|At New Park|at the Music Hall|"
                               r"(by the )?REV\. C\.H\.)", txt, re.I) or txt == obra["titulo_en"]:
            continue
        if not cap["secoes"] and txt.startswith(obra.get("texto_ini", "“But thou, Beth")):
            cap["texto_en"] = txt                         # o texto bíblico do sermão
            continue
        li = pai.get(p)
        if li is not None and li.tag == "li" and li.find("p") is p:
            lista = pai[li]
            txt = f"{[x for x in lista if x.tag == 'li'].index(li) + 1}. {txt}"
        linha_de_hino = len(txt) < 70
        if linha_de_hino and verso:
            cap["secoes"][-1]["en"] += "\n" + txt          # as estrofes citadas ficam juntas, linha a linha
        else:
            cap["secoes"].append({"n": str(len(cap["secoes"]) + 1), "en": txt, "provas": provas})
            if linha_de_hino:
                cap["secoes"][-1]["hino"] = True
        verso = linha_de_hino
    return [{"n": 1, "resumo_en": "", "caps": [cap]}]


def _paragrafos(div, biblia, problemas):
    """os parágrafos de texto de uma div, com os marcadores das citações (texto, provas), sem os vazios e os fios"""
    for p in div.findall("p"):
        txt, provas = secao_com_marcas(p, biblia, problemas)
        if txt and not re.fullmatch(r"[—–\-_\s.]+", txt):
            yield txt, provas


def _juntar(pars):
    """vários parágrafos num texto só, renumerando os marcadores [n]"""
    en, provas = [], {}
    for txt, pr in pars:
        base = len(provas)
        en.append(re.sub(r"\[(\d+)\]", lambda x: f"[{int(x.group(1)) + base}]", txt))
        provas.update({str(int(k) + base): v for k, v in pr.items()})
    return "\n\n".join(en), provas


def curta(obra, biblia, problemas):
    """obra curta numa página só: cada capítulo ("Chapter I.—…") vira uma seção com título"""
    cap = {"n": 1, "titulo_en": obra["titulo_en"], "secoes": []}
    for d in baixar(obra):
        m = re.match(r"Chapter ([IVXL]+)\.\s*[—–-]+\s*(.+)", limpo(d.get("title", "")))
        if not m:
            continue
        en, provas = _juntar(_paragrafos(d, biblia, problemas))
        en = re.sub(r"^Chapter [IVXL]+\.\s*[—–-]+[^\n]*\n\n", "", en)     # o título repetido no texto
        cap["secoes"].append({"n": str(romano(m.group(1))), "titulo_en": m.group(2).rstrip("."), "en": en, "provas": provas})
    assert [int(x["n"]) for x in cap["secoes"]] == list(range(1, len(cap["secoes"]) + 1)), "capítulos fora de ordem"
    return [{"n": 1, "resumo_en": "", "caps": [cap]}]


def capitulos(obra, biblia, problemas):
    """um livro só, um capítulo por div: o 1º parágrafo que casa com obra["cab"] dá o número e o título; o que vem
    antes (título da obra, fios) fica de fora, e cada parágrafo depois vira uma seção"""
    caps = []
    for d in baixar(obra).iter():
        if not d.tag.startswith("div") or not d.findall("p"):
            continue
        pars, cab = list(_paragrafos(d, biblia, problemas)), None
        if obra.get("cab_div"):                         # número e título no título da div (Vicente de Lérins)
            m = re.match(obra["cab_div"], limpo(d.get("title", "")))
            if m:
                titulo = m.group(2).strip().rstrip(".")
                corpo = [x for x in pars if limpo(RE_SEM_MARCA.sub("", x[0])).rstrip(".") != titulo]
                # o título repetido no 1º parágrafo, às vezes com outra pontuação (Vicente: os parágrafos começam com "[n.]")
                if obra.get("paragrafo_numerado") and len(corpo) > 1 and not corpo[0][0].startswith("[") and len(corpo[0][0]) < 250:
                    corpo = corpo[1:]
                cab = (_num(m.group(1)), titulo, corpo)
        else:
            for i, (txt, _) in enumerate(pars):
                m = re.match(obra["cab"], RE_SEM_MARCA.sub("", txt), re.S)
                if m:
                    titulo = (m.group(2) or "").strip()
                    resto = pars[i + 1:]
                    if not titulo and resto:            # "Chapter I." e o título no parágrafo seguinte (Basílio)
                        titulo, resto = RE_SEM_MARCA.sub("", resto[0][0]), resto[1:]
                    cab = (_num(m.group(1)), titulo.rstrip("."), resto)
                    break
        if not cab:
            continue                                    # nota introdutória, argumento, retratações
        n, titulo, corpo = cab
        caps.append({"n": n, "titulo_en": titulo,
                     "secoes": [{"n": str(k), "en": t, "provas": pr} for k, (t, pr) in enumerate(corpo, 1)]})
        if not corpo:
            problemas.append(f"{obra['obra_id']}: capítulo {n} sem texto")
    assert [c["n"] for c in caps] == list(range(1, len(caps) + 1)), f"{obra['obra_id']}: capítulos fora de ordem"
    return [{"n": 1, "resumo_en": "", "caps": caps}]


RE_SEM_MARCA = re.compile(r"\[\d+\]")


def _num(x):
    return int(x) if x.isdigit() else romano(x)


def cartas(obra, biblia, problemas):
    """um livro de cartas (Inácio, Policarpo): cada carta é um capítulo (uma página) e os capítulos dela viram seções
    com título; a saudação, antes do capítulo I, é a 1ª seção. Com "curta", fica só o 1º parágrafo de cada capítulo
    (nas cartas de Inácio, a edição traz a recensão curta e a longa uma depois da outra)."""
    raiz = baixar(obra)
    caps = []
    for k, (ident, titulo_en) in enumerate(obra["cartas"], 1):
        div = next(x for x in raiz.iter() if x.get("id") == ident)
        secoes = []
        sauda = list(_paragrafos(div, biblia, problemas))
        if sauda:
            en, provas = _juntar(sauda[:1] if obra.get("curta") else sauda)
            secoes.append({"n": "1", "en": en, "provas": provas})
        for d in div:
            m = re.match(r"Chapter ([IVXL]+)\.\s*[—–-]+\s*(.+)", limpo(d.get("title", ""))) if d.tag.startswith("div") else None
            if not m:
                continue
            pars = list(_paragrafos(d, biblia, problemas))
            en, provas = _juntar(pars[:1] if obra.get("curta") else pars)
            secoes.append({"n": str(len(secoes) + 1), "rot": m.group(1), "titulo_en": m.group(2).rstrip("."), "en": en, "provas": provas})
        caps.append({"n": k, "titulo_en": titulo_en, "secoes": secoes})
    return [{"n": 1, "resumo_en": "", "caps": caps}]


def tomo(obra, biblia, problemas):
    """uma carta numa página só, com as seções que a edição abre com um resumo em romanos ("I. Eutyches has been…")"""
    cap = {"n": 1, "titulo_en": obra["titulo_en"], "secoes": []}
    for txt, provas in _paragrafos(baixar(obra), biblia, problemas):
        m = re.match(r"([IVX]+)\.\s+(.+)", RE_SEM_MARCA.sub("", txt), re.S)
        if m and len(txt) < 260:
            cap["secoes"].append({"n": str(romano(m.group(1))), "titulo_en": m.group(2).strip().rstrip("."), "en": "", "provas": {}})
        elif cap["secoes"]:
            sec = cap["secoes"][-1]
            en, pr = _juntar(([(sec["en"], sec["provas"])] if sec["en"] else []) + [(txt, provas)])
            sec["en"], sec["provas"] = en, pr
    return [{"n": 1, "resumo_en": "", "caps": [cap]}]


def _titulo_institutas(t):
    """'CHAPTER 2. - WHAT IT IS TO KNOW GOD,—TENDENCY…' -> 'What it is to know God,—tendency…'"""
    t = limpo(re.sub(r"^CHAPTER \d+\.?\s*-\s*", "", t)).rstrip(".")
    pal = re.split(r"(\W+)", t.lower())
    pal = [NOMES_INSTITUTAS.get(p, p) for p in pal]
    t = "".join(pal)
    return t[:1].upper() + t[1:]


def institutas(obra, biblia, problemas):
    """as Institutas: os 4 livros (div1), os capítulos (div2 "CHAPTER N.") e as seções ("1. …" no começo do parágrafo);
    o resumo das seções da edição (p.intro) e o "Argument" de cada livro ficam de fora"""
    arq = FONTES / obra["arquivo"]
    if not arq.exists():
        FONTES.mkdir(parents=True, exist_ok=True)
        req = urllib.request.Request(obra["url"], headers={"User-Agent": "Mozilla/5.0 (Sola)"})
        arq.write_bytes(urllib.request.urlopen(req, timeout=120).read())
    s = arq.read_text(encoding="utf-8")
    s = re.sub(r"<!DOCTYPE[^>]*>", "", s).replace("&nbsp;", " ")
    s = re.sub(r"&(?!amp;|lt;|gt;|quot;|apos;|#)\w+;", " ", s)
    raiz = ET.fromstring(s.encode())
    corpo = raiz.find("ThML.body")
    livros = []
    for d1 in corpo.findall("div1"):
        m = re.match(r"BOOK (FIRST|SECOND|THIRD|FOURTH)\.\s*(.*)", d1.get("title", ""))
        if not m:
            continue
        n = ["FIRST", "SECOND", "THIRD", "FOURTH"].index(m.group(1)) + 1
        livro = {"n": n, "resumo_en": _titulo_institutas(m.group(2)), "caps": []}
        for d2 in d1.findall("div2"):
            mc = re.match(r"CHAPTER (\d+)\.?\s*-", d2.get("title", ""))
            if not mc:
                continue                                    # o "Argument" do livro
            cap = {"n": int(mc.group(1)), "titulo_en": _titulo_institutas(d2.get("title", "")), "secoes": []}
            ps = [p for p in d2.findall("p") if not p.get("class")]       # sem o título, o resumo e as notas
            # o texto começa na seção 1 com a primeira palavra em versalete; antes vem o resumo das seções, que em
            # alguns capítulos não tem a classe "intro"
            ini = next((i for i, p in enumerate(ps) if re.match(r"\s*1\.", p.text or "")
                        and any(f.get("class") == "sc" for f in p)), 0)
            antes = ""                                      # título em maiúsculas (os mandamentos): vai com a seção seguinte
            for p in ps[ini:]:
                txt, provas = secao_institutas(p, biblia, problemas)
                if not txt:
                    continue
                letras = [ch for ch in re.sub(r"\[\d+\]", "", txt) if ch.isalpha()]
                if len(txt) < 400 and len(letras) > 8 and sum(ch.isupper() for ch in letras) > .85 * len(letras):
                    antes += txt + "\n\n"
                    continue
                m2 = re.match(r"(\d+)\.\s+(.*)", txt, re.S)
                if m2 and (not cap["secoes"] or int(m2.group(1)) in (int(cap["secoes"][-1]["n"]) + 1, int(cap["secoes"][-1]["n"]) + 2)):
                    if cap["secoes"] and int(m2.group(1)) != int(cap["secoes"][-1]["n"]) + 1:
                        problemas.append(f"Institutas {n}.{cap['n']}: a edição pula a seção {int(m2.group(1)) - 1}")
                    cap["secoes"].append({"n": m2.group(1), "en": antes + m2.group(2), "provas": provas})
                    antes = ""
                    continue
                if antes:
                    txt, antes = antes + txt, ""
                if txt and cap["secoes"]:                 # outro parágrafo da mesma seção
                    sec = cap["secoes"][-1]
                    base = len(sec["provas"])
                    sec["en"] += "\n\n" + re.sub(r"\[(\d+)\]", lambda x: f"[{int(x.group(1)) + base}]", txt)
                    sec["provas"].update({str(int(k) + base): v for k, v in provas.items()})
                elif txt:
                    problemas.append(f"Institutas {n}.{cap['n']}: texto antes da 1ª seção: {txt[:60]}")
            if not cap["secoes"]:
                problemas.append(f"Institutas {n}.{cap['n']} sem texto")
            livro["caps"].append(cap)
        livros.append(livro)
    assert [l["n"] for l in livros] == [1, 2, 3, 4], "esperava os livros 1 a 4"
    return livros


# um grupo entre parênteses feito só de referências (as do texto viram [n]): "(Ps. 104:4)", "(Rom. 3:23; Gal. 3:10)",
# "(see Mt. 5:3)"; o que tem outras palavras ("see Calvin on John 4:10", "August. in Ps. 98") fica como está
RE_GRUPO_REFS = re.compile(r"\s*\((?:\s*(?:see|and|also|cf\.|comp\.|compare|chap\.)?\s*\x00\d+\x00\s*[;,.]?\s*)+\)")


def secao_institutas(p, biblia, problemas):
    """o texto de um <p> das Institutas: referências entre parênteses -> [n] (com as provas), notas tiradas"""
    partes, refs = [], []

    def andar(el):
        for f in el:
            if f.tag == "note":
                pass
            elif f.tag == "scripRef":
                impresso = re.sub(r"\s+", " ", "".join(f.itertext())).strip()
                lista = []
                for osis in (CORRECOES.get(impresso) or f.get("osisRef") or "").replace("Bible:", "").split():
                    if ":" not in osis:
                        lista += [r for r in converter(osis, biblia, problemas) if r not in lista]
                refs.append((impresso, lista))
                partes.append(f"\x00{len(refs) - 1}\x00")
            else:
                partes.append(f.text or "")
                andar(f)
            partes.append(f.tail or "")

    partes.append(p.text or "")
    andar(p)
    texto = re.sub(r"\s+", " ", "".join(partes)).strip()
    provas = {}

    def grupo(m):
        lista = []
        for k in re.findall(r"\x00(\d+)\x00", m.group(0)):
            lista += [r for r in refs[int(k)][1] if r not in lista]
        if not lista:
            return re.sub(r"\x00(\d+)\x00", lambda x: refs[int(x.group(1))][0], m.group(0))
        n = str(len(provas) + 1)
        provas[n] = lista
        return f"[{n}]"

    texto = RE_GRUPO_REFS.sub(grupo, texto)
    texto = re.sub(r"\x00(\d+)\x00", lambda x: refs[int(x.group(1))][0], texto)   # as soltas no meio da frase
    return limpo(texto), provas


def _xml_inteiro(obra):
    """o corpo (ThML.body) de um arquivo da CCEL, baixado se ainda não estiver em ferramentas/fontes/"""
    arq = FONTES / obra["arquivo"]
    if not arq.exists():
        FONTES.mkdir(parents=True, exist_ok=True)
        req = urllib.request.Request(obra["url"], headers={"User-Agent": "Mozilla/5.0 (Sola)"})
        arq.write_bytes(urllib.request.urlopen(req, timeout=120).read())
    s = arq.read_text(encoding="utf-8")
    s = re.sub(r"<!DOCTYPE[^>]*>", "", s).replace("&nbsp;", " ")
    s = re.sub(r"&(?!amp;|lt;|gt;|quot;|apos;|#)\w+;", " ", s)
    return ET.fromstring(s.encode()).find("ThML.body")


# referências da CCEL consertadas pela edição de 1855 ({id do scripRef: "OSIS" ou ""}), do ferramentas/watson_refs.py
WATSON_REFS = RAIZ / "ferramentas" / "watson_refs.json"
# palavra antes da referência que pede o nome no texto ("as in Rom 8:28", "see John 3"): ali ela não vira [n]
RE_ANTES_INLINE = re.compile(r"\b(?:(?:in|see|compare|from|of|to|with|by|unto|read|chapter|verse)|(?:cf|chap|ver)\.?)\s*$", re.I)


def watson(obra, biblia, problemas):
    """A Body of Divinity: as 7 partes (div1 "N. Título"), os sermões (div2) e cada parágrafo como uma seção; as
    referências viram [n] com as provas, consertadas pelo watson_refs.json"""
    corr = json.loads(WATSON_REFS.read_text(encoding="utf-8"))
    nomes = {b["id"]: b["en"] for b in json.loads((RAIZ / "data" / "books.json").read_text(encoding="utf-8"))["books"]}
    corpo = _xml_inteiro(obra)
    livros = []
    for d1 in corpo.findall("div1"):
        m = re.match(r"(\d+)\.\s*(.+)", d1.get("title", "").strip())
        if not m:
            continue                                    # a folha de rosto, a memória de Spurgeon e os índices
        livro = {"n": int(m.group(1)), "resumo_en": m.group(2).strip(), "caps": []}
        divs = d1.findall("div2") or [d1]               # o Discurso preliminar não tem sermões dentro
        for k, d2 in enumerate(divs, 1):
            mc = re.match(r"(\d+)\.\s*(.+)", d2.get("title", "").strip())
            cap = {"n": int(mc.group(1)) if mc and d2 is not d1 else k,
                   "titulo_en": (mc.group(2) if mc else d2.get("title", "")).strip(), "secoes": []}
            for p in d2.findall("p"):
                if p.get("class") not in (None, "Body"):
                    continue
                txt, provas = secao_watson(p, corr, nomes, biblia, problemas)
                if txt:
                    cap["secoes"].append({"n": str(len(cap["secoes"]) + 1), "en": txt, "provas": provas})
            if not cap["secoes"]:
                problemas.append(f"Watson {livro['n']}.{cap['n']} sem texto")
            livro["caps"].append(cap)
        livros.append(livro)
    assert [l["n"] for l in livros] == list(range(1, 8)), "esperava as partes 1 a 7"
    catecismo_watson(livros, problemas)
    return livros


def catecismo_watson(livros, problemas):
    """as perguntas e respostas do Breve Catecismo que abrem os sermões ("Q-I: WHAT IS THE CHIEF END OF MAN?" e
    "A: Man's chief end…") ficam com a tradução do próprio Sola (data/confissoes/breve-catecismo.json), achadas pelo
    texto (a numeração da CCEL tem erros: "Q-35" é a 25); a pergunta, em maiúsculas como na edição"""
    itens = json.loads((RAIZ / "data" / "confissoes" / "breve-catecismo.json").read_text(encoding="utf-8"))["itens"]

    def pal(t):
        return set(re.findall(r"[a-z]{3,}", re.sub(r"\[\d+\]", "", t).lower().replace("hath", "has").replace("doth", "does")))
    usados = 0
    for l in livros:
        for c in l["caps"]:
            anterior = None
            for s in c["secoes"]:
                mq = re.fullmatch(r"Q[-–.]?\s*[IVXLivxl\d]+[:.]\s*([A-Z0-9 ,'’;-]+\?)", s["en"])
                ma = re.fullmatch(r"A:\s*([^\[\]]+)", s["en"])
                if mq:
                    q = pal(mq.group(1).replace("1S", "IS").replace("1N", "IN"))
                    nota, it = max((len(q & pal(i["p_en"])) / max(1, len(q | pal(i["p_en"]))), i["n"]) for i in itens)
                    it = next(i for i in itens if i["n"] == it)
                    if nota >= .6:
                        s["pt"] = f"P. {it['n']}: {it['p'].upper()}"
                        anterior, usados = it, usados + 1
                        continue
                    problemas.append(f"Watson {l['n']}.{c['n']}: pergunta sem par no Breve Catecismo: {s['en'][:60]}")
                elif ma and anterior:
                    r = pal(ma.group(1))
                    if len(r & pal(anterior["r_en"])) >= .8 * len(r | pal(anterior["r_en"])):   # resumida por Watson: tradução
                        s["pt"] = "R.: " + re.sub(r"\[\d+\]", "", anterior["r"])
                        usados += 1
                anterior = None
    return usados


def secao_watson(p, corr, nomes, biblia, problemas):
    """o texto de um parágrafo do Watson: as referências (seguidas, "Psa 23:1, Isa 40:11") viram um [n]"""
    partes, refs = [], []

    def andar(el):
        for f in el:
            if f.tag == "scripRef":
                impresso = re.sub(r"\s+", " ", "".join(f.itertext())).strip().rstrip(".,;:")
                osis = corr.get(f.get("id"))
                if osis is None:
                    osis = (f.get("osisRef") or "").replace("Bible:", "")
                lista = []
                for x in osis.split():
                    lista += [r for r in converter(x, biblia, problemas) if r not in lista]
                refs.append((impresso, lista))
                partes.append(f" \x00{len(refs) - 1}\x00 ")
            elif f.tag != "note":
                partes.append(f.text or "")
                andar(f)
            partes.append(f.tail or "")

    partes.append(p.text or "")
    andar(p)
    texto = re.sub(r"\s+", " ", "".join(partes)).strip()
    texto = re.sub(r"\[(\d+)\]", r"(\1)", texto)      # a numeração do próprio Watson ("[1] The glory…"): não é marcador
    provas = {}

    def rotulo(r):
        l, c, a, b = r[:4]
        return f"{nomes[l]} {c}" + (f":{a}" + (f"-{b}" if b and b != a else "") if a else "")

    def grupo(m):
        ks = [int(k) for k in re.findall(r"\x00(\d+)\x00", m.group(0))]
        lista = []
        for k in ks:
            lista += [r for r in refs[k][1] if r not in lista]
        if not lista:                                   # sem prova: a referência como está impressa
            return " " + ", ".join(refs[k][0] for k in ks) + " "
        n = str(len(provas) + 1)
        provas[n] = lista
        if RE_ANTES_INLINE.search(texto[:m.start()]):   # "as in Rom 8:28": o nome fica no texto (consertado), com o [n]
            return " " + "; ".join(rotulo(r) for r in lista) + f"[{n}] "
        return f"[{n}]"

    texto = re.sub(r"\x00\d+\x00(?:\s*(?:[,;&]|and)?\s*\x00\d+\x00)*", grupo, texto)
    texto = re.sub(r"\(\s*(\[\d+\])\s*\)", r"\1", texto)               # "Cyrus ([1])" -> "Cyrus[1]"
    texto = re.sub(r"(\[\d+\])\s+I\.\s+(?=[A-Z‘'“])", r"\1 ", texto)     # "joy.[4] I. ‘The Lord…": o "I." é lixo da digitalização
    texto = re.sub(r"\s*[,;]?\s*(\[\d+\])", r"\1", texto)            # marcador colado na palavra
    texto = re.sub(r"([.!?][’'”\"]?)(\[\d+\])\s*[.:,;]", r"\1\2", texto)   # "actions.[2]. ‘Whether" -> "actions.[2] ‘Whether"
    texto = re.sub(r"(\[\d+\])\s*[.,;]?\s*:", r"\1:", texto)         # "God[1] : ‘That" -> "God[1]: ‘That"
    texto = re.sub(r"(\[\d+\])\s*\.\s*(?=[‘“'\"])", r"\1: ", texto)  # "God[1]. ‘That" -> "God[1]: ‘That"
    return limpo(texto), provas


def preservar(novo, antigo):
    """traz a tradução já feita (títulos e seções cujo inglês não mudou)"""
    if not antigo:
        return
    velhos = {l["n"]: l for l in antigo.get("livros", [])}
    for l in novo["livros"]:
        vl = velhos.get(l["n"])
        if not vl:
            continue
        if vl.get("resumo") and vl.get("resumo_en") == l["resumo_en"]:
            l["resumo"] = vl["resumo"]
        vcaps = {c["n"]: c for c in vl["caps"]}
        for c in l["caps"]:
            vc = vcaps.get(c["n"])
            if not vc:
                continue
            if vc.get("titulo") and vc.get("titulo_en") == c["titulo_en"]:
                c["titulo"] = vc["titulo"]
            if vc.get("texto") and vc.get("texto_en") == c.get("texto_en"):
                c["texto"] = vc["texto"]
            vsec = {s["n"]: s for s in vc["secoes"]}
            for s in c["secoes"]:
                vs = vsec.get(s["n"])
                if vs and vs.get("pt") and vs["en"] == s["en"]:
                    s["pt"] = vs["pt"]
                if vs and vs.get("titulo") and vs.get("titulo_en") == s.get("titulo_en"):
                    s["titulo"] = vs["titulo"]


def main():
    biblia, problemas = bl(), []
    for oid, obra in OBRAS.items():
        leitor = {"sermao": sermao, "spurgeon": spurgeon, "curta": curta, "capitulos": capitulos, "cartas": cartas, "tomo": tomo,
                  "institutas": institutas, "watson": watson}.get(obra.get("leitor"), confissoes)
        livros = leitor(obra, biblia, problemas)
        destino = RAIZ / "data" / obra.get("destino", "pais")
        destino.mkdir(parents=True, exist_ok=True)
        doc = {"id": oid, **{k: obra[k] for k in ("autor", "autor_id", "obra_id", "titulo", "titulo_en", "ano", "fonte")},
               **({"secoes_numeradas": True} if obra.get("secoes_numeradas") else {}), "livros": livros}
        arq = destino / f"{oid}.json"
        preservar(doc, json.loads(arq.read_text(encoding="utf-8")) if arq.exists() else None)
        arq.write_text(json.dumps(doc, ensure_ascii=False, indent=1), encoding="utf-8")
        secs = [s for l in livros for c in l["caps"] for s in c["secoes"]]
        provas = sum(len(s["provas"]) for s in secs)
        print(f"{oid}: {len(livros)} livros, {sum(len(l['caps']) for l in livros)} capítulos, {len(secs)} seções, "
              f"{provas} citações bíblicas, {sum(len(s['en']) for s in secs) / 1e3:.0f} mil caracteres, "
              f"{sum(1 for s in secs if s.get('pt'))} seções traduzidas")
    for p in sorted(set(problemas)):
        print("  !", p)


if __name__ == "__main__":
    main()
