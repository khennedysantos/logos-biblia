"""Caminho de estudo ("Seu caminho", /comece/): os objetivos, as trilhas e as lições -> data/trilhas.json.

A pessoa marca o que quer aprender e quanto tempo tem por dia; o app (abrirCaminho em app.js) junta as trilhas
escolhidas num estudo diário, sem IA e sem servidor. Cada trilha é uma lista de passos feitos com o acervo que já existe
(capítulos da Bíblia Livre, o Breve Catecismo, a Confissão de Westminster e Dort, os credos, Agostinho, as palavras no
original e os versículos com o comentário de Calvino), com o tempo estimado de cada passo. As lições são textos curtos
do Sola que ensinam a usar uma ferramenta na primeira vez que ela aparece (revisadas pelo mantenedor).

O script confere que cada passo existe: o capítulo na Bíblia Livre, a palavra no interlinear do versículo, o comentário
de Calvino em português (fora dos livros provisórios), a pergunta, o capítulo da confissão e o capítulo de Agostinho.

uso:  python3 ferramentas/gerar_trilhas.py      (depois: python3 ferramentas/gerar_paginas.py)"""
import json, re
from pathlib import Path
from traducao import TEXTO_PT

RAIZ = Path(__file__).resolve().parent.parent
DATA = RAIZ / "data"

OBJETIVOS = [
    ("biblia", "✦", "Ler a Bíblia com constância", "Um pouco por dia, começando pelos Evangelhos"),
    ("fe", "†", "Entender a fé cristã", "O Credo e o Breve Catecismo, pergunta por pergunta"),
    ("reformada", "❖", "Conhecer a teologia reformada", "A Confissão de Westminster e os Cânones de Dort"),
    ("original", "α", "Conhecer o grego e o hebraico", "Palavra por palavra, sem precisar saber a língua"),
    ("fundo", "¶", "Estudar um texto a fundo", "Comentário de Calvino, referências e confissões"),
    ("familia", "♥", "Ler com a família", "Promessa do dia e Luz diária, todos os dias"),
    ("historia", "◈", "Conhecer a história da Igreja", "Os credos e os Pais da Igreja, do século I ao V"),
]

# (lição, objetivo ou tipo de passo que a mostra, título, parágrafos, botão, ação)
# ação: ["ir", livro, cap, v, aba] abre o versículo no app; ["url", endereço] abre a página
LICOES = [
    ("ler", "cap", "Como ler um capítulo no Sola",
     ["Toque em qualquer versículo para ver o que dá para fazer com ele: ver o original, ler o comentário, achar "
      "outros textos sobre o mesmo assunto, marcar com uma cor ou escrever uma anotação.",
      "Quando terminar o capítulo, toque em “Marcar como lido”, no fim da página. O Sola guarda o que você leu, e o passo "
      "de leitura do seu estudo se marca sozinho."],
     "Abrir Marcos 1", ["ir", "MRK", 1, 0, ""]),
    ("catecismo", "cat", "O que é um catecismo",
     ["Um catecismo ensina a fé em perguntas e respostas curtas, para aprender e guardar de memória. O Breve Catecismo de "
      "Westminster (1647) foi escrito para ensinar as crianças e os que estavam começando, e ainda hoje é usado nas "
      "igrejas e nas famílias.",
      "Cada resposta vem com os textos da Bíblia que a provam, marcados com números. No Sola, o botão Memorizar esconde "
      "as respostas para você tentar lembrar antes de ver."],
     "Abrir a pergunta 1", ["url", "/confissoes/breve-catecismo/1/"]),
    ("original", "palavra", "O original palavra por palavra",
     ["O Antigo Testamento foi escrito em hebraico, e o Novo, em grego. No Sola, o botão Original de cada versículo "
      "mostra o texto nessas línguas, palavra por palavra, com a pronúncia e o sentido em português embaixo.",
      "Você não precisa saber grego nem hebraico: basta comparar a palavra original com a tradução para perceber "
      "detalhes que se perdem."],
     "Ver João 1:1 no original", ["ir", "JHN", 1, 1, "original"]),
    ("strong", "palavra", "O que é o número de Strong",
     ["Cada palavra hebraica e grega da Bíblia recebeu um número no dicionário de James Strong (1890). Com ele você acha "
      "a mesma palavra em todos os lugares em que aparece, mesmo quando a tradução usa palavras diferentes.",
      "Toque numa palavra do original e o Sola abre o léxico: o sentido, como ela costuma ser traduzida e todos os "
      "versículos em que aparece."],
     "Ver “lógos” em João 1:1", ["ir", "JHN", 1, 1, "original"]),
    ("comentario", "verso", "Os comentários clássicos",
     ["João Calvino (1509–1564), o reformador de Genebra, comentou quase toda a Bíblia, versículo por versículo; nos "
      "livros que ele não comentou, o Sola mostra Matthew Henry (1662–1714).",
      "Os comentários estão em português numa tradução automática revisada aos poucos; o original inglês fica junto, "
      "para conferir. Leia o comentário depois de ler o texto: primeiro a Escritura, depois os mestres."],
     "Calvino sobre Romanos 8:28", ["ir", "ROM", 8, 28, "comentario"]),
    ("referencias", "verso", "A Escritura interpreta a Escritura",
     ["Um texto difícil fica mais claro quando lido ao lado de outros que falam do mesmo assunto. As referências "
      "cruzadas do Sola mostram esses textos, e a aba CFW & Refs mostra também onde as confissões e catecismos citam o "
      "versículo.",
      "Esse é um princípio da Reforma: a regra infalível para interpretar a Escritura é a própria Escritura."],
     "Referências de João 3:16", ["ir", "JHN", 3, 16, "referencias"]),
    ("confissao", "cfw", "O que é uma confissão de fé",
     ["Uma confissão de fé é um resumo do que a Igreja crê, escrito para ensinar e para guardar a verdade. Ela não está "
      "acima da Bíblia: cada parágrafo vem com os textos de prova, para que você confira na Escritura.",
      "A Confissão de Westminster (1647) é o padrão das igrejas presbiterianas; os Cânones de Dort (1619) respondem às "
      "perguntas sobre a graça de Deus na salvação."],
     "Abrir a Confissão de Westminster", ["url", "/confissoes/westminster/"]),
    ("reformada", "reformada", "O que é a teologia reformada",
     ["É a teologia redescoberta e ensinada pelos reformadores do século XVI, como Calvino, e resumida nas confissões "
      "das igrejas reformadas e presbiterianas.",
      "Ela costuma ser lembrada pelos “solas”: só a Escritura é a regra de fé e de vida; a salvação é só pela graça, só "
      "por meio da fé, só por causa de Cristo; e tudo é só para a glória de Deus. Ela também lê a Bíblia como a "
      "história da aliança de Deus com o seu povo."],
     "Ler o capítulo 1 da Confissão", ["url", "/confissoes/westminster/1/"]),
    ("credo", "credo", "Os credos da Igreja antiga",
     ["Os credos são as confissões mais antigas e mais curtas da Igreja. O Credo Apostólico resume a fé em Deus Pai, "
      "Filho e Espírito Santo, e foi usado por séculos no batismo e no culto.",
      "Os outros credos antigos, como o Niceno e a Definição de Calcedônia, defenderam a verdade sobre a Trindade e "
      "sobre Cristo, verdadeiro Deus e verdadeiro homem."],
     "Abrir o Credo Apostólico", ["url", "/confissoes/credos/apostolico/"]),
    ("pais", "pais", "Quem foram os Pais da Igreja",
     ["São os pastores e mestres dos primeiros séculos do cristianismo, de Clemente de Roma, que ainda conheceu os "
      "apóstolos, a Agostinho de Hipona (354–430) e Leão Magno. A trilha passa por eles em ordem de data, com os credos "
      "no meio do caminho.",
      "Os reformadores liam muito os Pais, sobretudo Agostinho, mas sempre os conferiam com a Escritura. Por isso cada "
      "obra tem, no quadro “Para entender”, uma leitura reformada: o que aproveitar e o que pesar."],
     "Ver os Pais da Igreja", ["url", "/pais/"]),
    ("familia", "familia", "O culto em família",
     ["Não precisa ser longo nem solene: leiam em voz alta a promessa e os versículos do dia, deixem cada um dizer uma "
      "frase que chamou a atenção e terminem orando juntos.",
      "Se houver crianças, façam uma pergunta do catecismo; a constância vale mais do que a duração."],
     "Leitura em família de hoje", ["url", "/familia/"]),
    ("marcar", "cap", "Marcações e anotações",
     ["Toque num versículo e escolha uma das quatro cores para marcá-lo, ou escreva uma anotação. Tudo fica em Meu "
      "estudo › Anotações, no seu aparelho; com uma conta, sincroniza entre os aparelhos."],
     "Abrir o Salmo 23", ["ir", "PSA", 23, 1, ""]),
]

# a ordem da trilha "Ler a Bíblia": os Evangelhos, Atos e Romanos, e depois o começo do Antigo Testamento e os Salmos
LEITURA = [("MRK", None), ("JHN", None), ("GEN", (1, 25)), ("ACT", None), ("PSA", (1, 30)), ("ROM", None),
           ("GEN", (26, 50)), ("LUK", None), ("EXO", (1, 24)), ("PSA", (31, 60)), ("EPH", None), ("PHP", None),
           ("1SA", None), ("MAT", None), ("PRO", (1, 10)), ("HEB", None), ("ISA", (40, 55)), ("1JN", None)]
# palavras no original (Strong, versículo em que aparece)
PALAVRAS = [("G3056", "JHN", 1, 1), ("G5485", "EPH", 2, 8), ("H2617", "PSA", 136, 1), ("G26", "1CO", 13, 4),
            ("G4102", "HEB", 11, 1), ("H1285", "GEN", 17, 7), ("G3340", "MRK", 1, 15), ("H7965", "NUM", 6, 26),
            ("G1343", "ROM", 3, 22), ("H7307", "GEN", 1, 2), ("G2222", "JHN", 14, 6), ("H539", "GEN", 15, 6),
            ("G1515", "JHN", 14, 27), ("G5547", "MAT", 16, 16), ("H3444", "ISA", 12, 2), ("G2962", "ROM", 10, 9),
            ("G3875", "JHN", 14, 16), ("G1680", "ROM", 5, 5), ("G4991", "EPH", 1, 13), ("H6918", "ISA", 6, 3)]
# versículos para estudar a fundo (Calvino comenta em português, fora dos livros provisórios)
A_FUNDO = [("GEN", 3, 15), ("JHN", 1, 14), ("JHN", 3, 16), ("ROM", 8, 28), ("EPH", 2, 8), ("ROM", 5, 1),
           ("GAL", 2, 20), ("PHP", 2, 7), ("HEB", 11, 1), ("JHN", 14, 6), ("MAT", 5, 3), ("MAT", 6, 9),
           ("ROM", 12, 1), ("2CO", 5, 17), ("JHN", 10, 11), ("GEN", 12, 3), ("ISA", 40, 31), ("ROM", 3, 24),
           ("COL", 1, 15), ("1PE", 1, 3), ("HEB", 4, 15), ("JAS", 1, 22), ("1JN", 1, 9)]


ROM = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII"]


def ler(p):
    return json.loads(Path(p).read_text(encoding="utf-8"))


def minutos(palavras, ritmo=170):
    return max(2, round(palavras / ritmo))


def main():
    livros = {b["id"]: b for b in ler(DATA / "books.json")["books"]}
    problemas = []
    biblia = {}

    def bl(l):
        if l not in biblia:
            biblia[l] = ler(TEXTO_PT / f"{l}.json")
        return biblia[l]

    trilhas = {}
    # 1. ler a Bíblia
    passos = []
    for l, faixa in LEITURA:
        caps = bl(l)
        for c in range(faixa[0] if faixa else 1, (faixa[1] if faixa else len(caps)) + 1):
            pal = sum(len(v.split()) for v in caps[c - 1] if v)
            passos.append({"t": "cap", "l": l, "c": c, "min": minutos(pal, 190)})
    trilhas["biblia"] = passos
    # 2. a fé cristã: o Credo Apostólico e o Breve Catecismo
    credos = ler(DATA / "confissoes" / "credos.json")["itens"]
    bc = ler(DATA / "confissoes" / "breve-catecismo.json")["itens"]
    passos = [{"t": "credo", "id": "apostolico", "tit": "O Credo Apostólico", "sub": "A fé da Igreja em poucas linhas",
               "url": "/confissoes/credos/apostolico/", "min": 3}]
    for q in bc:
        passos.append({"t": "cat", "n": int(q["n"]), "tit": f"Breve Catecismo, pergunta {q['n']}", "sub": q["p"],
                       "url": f"/confissoes/breve-catecismo/{q['n']}/", "min": 2 + len(q["r"].split()) // 60})
    trilhas["fe"] = passos
    # 3. teologia reformada: a Confissão de Westminster, com Dort depois do capítulo dos decretos
    wf = ler(DATA / "confissoes" / "westminster.json")["partes"]
    dort = ler(DATA / "confissoes" / "canones-de-dort.json")["partes"]
    nomes_dort = {"1": "Primeira", "2": "Segunda", "3-4": "Terceira e quarta", "5": "Quinta"}
    passos = []
    for p in wf:
        pal = sum(len(i.get("pt", "").split()) for i in p["itens"])
        passos.append({"t": "cfw", "n": p["n"], "tit": f"Confissão de Westminster, capítulo {p['n']}", "sub": p["titulo"],
                       "url": f"/confissoes/westminster/{p['n']}/", "min": minutos(pal, 150)})
        if p["n"] == "3":
            for d, url in zip(dort, ["1", "2", "3-4", "5"]):         # as páginas numeram como o original: 1, 2, 3-4, 5
                d = {**d, "n": url}
                if not (RAIZ / "confissoes" / "canones-de-dort" / url / "index.html").exists():
                    problemas.append(f"Dort {d['n']}: sem página")
                pal = sum(len(i.get("pt", "").split()) for i in d["itens"])
                passos.append({"t": "cfw", "n": "dort-" + d["n"],
                               "tit": f"Cânones de Dort, {nomes_dort.get(d['n'], d['n'])} doutrina",
                               "sub": d["titulo"], "url": f"/confissoes/canones-de-dort/{d['n']}/",
                               "min": min(25, minutos(pal, 150))})
    trilhas["reformada"] = passos
    # 4. o original: palavras que aparecem no versículo (conferido no interlinear)
    strongs = {**ler(DATA / "strongs" / "G.json"), **ler(DATA / "strongs" / "H.json")}
    passos = []
    for s, l, c, v in PALAVRAS:
        inter = ler(DATA / "interlinear" / l / f"{c}.json")
        palavras = inter.get(str(v)) if isinstance(inter, dict) else inter[v - 1]
        if s not in strongs or not palavras or not any(str(w[2]).split("+")[0].rstrip("abcdefgh") == s
                                                       or str(w[2]).startswith(s) for w in palavras if len(w) > 2):
            problemas.append(f"palavra {s} não está em {l} {c}:{v}")
            continue
        e = strongs[s]
        passos.append({"t": "palavra", "s": s, "l": l, "c": c, "v": v, "lema": e["lemma"], "tr": e["translit"],
                       "sub": (e.get("defpt") or "")[:90], "min": 5})
    trilhas["original"] = passos
    # 5. a fundo: versículos com o comentário de Calvino
    prov = set(ler(DATA / "commentaries" / "calvin" / "manifest.json").get("provisorio", []))
    passos = []
    for l, c, v in A_FUNDO:
        arq = DATA / "commentaries" / "calvin" / "pt" / l / f"{c}.json"
        com = ler(arq) if arq.exists() else {}
        if l in prov or not any(com.get(str(x), "").strip() for x in range(v, 0, -1)):
            problemas.append(f"a fundo: Calvino não comenta {l} {c}:{v} em pt")
            continue
        passos.append({"t": "verso", "l": l, "c": c, "v": v, "min": 10})
    trilhas["fundo"] = passos
    # 6. família: um passo por dia (o app usa a data); 7. história: os credos e os Pais da Igreja
    trilhas["familia"] = []
    # em ordem de data: os Pais (capítulos curtos juntados até ~8 min, sem passar de um livro para outro) e os credos
    # no tempo deles (o Apostólico antes de tudo; o Niceno antes de Atanásio; Calcedônia e o Atanasiano no fim)
    cred = {x["id"]: x for x in credos}
    passos = []

    def credo(i):
        x = cred[i]
        passos.append({"t": "credo", "id": i, "tit": x["titulo"], "sub": "Credo da Igreja antiga",
                       "url": f"/confissoes/credos/{i}/", "min": 4})

    def obra(o):
        d = ler(DATA / "pais" / f"{o}.json")
        base = f"/pais/{d['autor_id']}/{d['obra_id']}/"
        caps = [(l, c) for l in d["livros"] for c in l["caps"]
                if c.get("titulo") and all(s.get("pt") for s in c["secoes"])]
        nome = d["titulo"] if d["autor"] in d["titulo"] else f"{d['autor'].split(' de ')[0]}, {d['titulo']}"
        if sum(len(l["caps"]) for l in d["livros"]) == 1:
            pal = sum(len(s["pt"].split()) for _, c in caps for s in c["secoes"])
            passos.append({"t": "pais", "tit": nome, "sub": d["ano"], "url": base, "min": minutos(pal, 160)})
            return
        so_caps = len(d["livros"]) == 1
        rot = (lambda l, c: str(c["n"])) if so_caps else (lambda l, c: f"{ROM[l['n']]}.{c['n']}")
        grupo = []

        def fechar():
            if not grupo:
                return
            (l0, c0), (_, c1) = grupo[0], grupo[-1]
            pal = sum(len(s["pt"].split()) for _, c in grupo for s in c["secoes"])
            faixa = rot(l0, c0) + ("" if len(grupo) == 1 else f"–{c1['n']}")
            carta = o in ("inacio-cartas", "policarpo")          # cada capítulo é uma carta: o título dela no lugar do número
            tit = (f"{d['autor'].split(' de ')[0]}: {c0['titulo'].replace(' de Policarpo', '')}" if carta
                   else f"{nome}, cap. {faixa}" if so_caps else f"{nome} {faixa}")
            passos.append({"t": "pais", "tit": tit, "sub": d["ano"] if carta or len(c0["titulo"]) > 90 else c0["titulo"],
                           "url": f"{base}{c0['n']}/" if so_caps else f"{base}{l0['n']}/{c0['n']}/",
                           "min": minutos(pal, 160)})
            grupo.clear()
        for l, c in caps:
            if grupo and grupo[-1][0]["n"] != l["n"]:
                fechar()
            grupo.append((l, c))
            if minutos(sum(len(s["pt"].split()) for _, x in grupo for s in x["secoes"]), 160) >= 8:
                fechar()
        fechar()

    credo("apostolico")
    for o in ["didaque", "clemente-corintios", "inacio-cartas", "policarpo", "diogneto", "justino-apologia"]:
        obra(o)
    credo("niceno")
    for o in ["atanasio-encarnacao", "basilio-espirito-santo", "gregorio-nazianzeno-natal", "agostinho-confissoes",
              "agostinho-espirito-letra", "agostinho-enquiridio", "vicente-commonitorio", "leao-tomo"]:
        obra(o)
    credo("calcedonia")
    credo("atanasio")
    trilhas["historia"] = passos

    doc = {"objetivos": [{"id": i, "ic": ic, "nome": n, "desc": d, "passos": len(trilhas[i])} for i, ic, n, d in OBJETIVOS],
           "trilhas": trilhas,
           "licoes": [{"id": i, "quando": q, "tit": t, "pars": p, "botao": b, "acao": a} for i, q, t, p, b, a in LICOES]}
    (DATA / "trilhas.json").write_text(json.dumps(doc, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print("trilhas: " + ", ".join(f"{k} {len(v)}" for k, v in trilhas.items()) + f"; {len(LICOES)} lições")
    for p in problemas:
        print("  !", p)


if __name__ == "__main__":
    main()
