"""Retraduz pelo Gemini (API do Google, cota gratuita) os livros de Calvino que estão com a tradução provisória do NLLB.

Os livros são os do campo "provisorio" de data/commentaries/calvin/manifest.json (Salmos, 1 e 2 Timóteo, Tito, Zacarias e
Malaquias). Cada versículo vai com as mesmas regras de tradução do calvino_llm.py (PROMPT_SISTEMA: citações bíblicas
traduzidas das palavras do próprio Calvino, nunca da ARA; grego, hebraico e latim intactos; sem Markdown).

A cota gratuita limita PEDIDOS por dia (na 1ª execução, só ~20 no gemini-3-flash-preview), não o tamanho de cada um:
por isso os versículos vão em lotes de até ~24 mil caracteres num pedido só (um objeto JSON {chave: texto}, e a resposta
volta no mesmo formato), e quando a cota do dia de um modelo acaba o script passa ao seguinte de MODELOS (cada modelo tem
cota própria). Versículo que falha no lote é refeito sozinho; versículo maior que o lote vai em pedaços entre parágrafos.

Cada resposta passa pelas checagens (validar): tamanho perto do inglês, o número do versículo no começo, o grego e o
hebraico preservados, sem inglês sobrando e sem marcação. Se falhar, tenta de novo (outro modelo na 2ª vez); se falhar
sempre, o versículo fica com a tradução antiga e entra na lista de recusados.

Roda devagar, para caber na cota gratuita: espera entre pedidos, respeita o "tente de novo em N s" do Google e, quando a
cota do dia acaba (ou o tempo dado em --minutos), grava o que fez e sai; a próxima execução continua de onde parou.
O que já foi feito fica em ferramentas/tradutor/entradas/gemini_calvino_feitos.json (só as chaves), e as traduções vão
direto para data/commentaries/calvin/pt/<LIVRO>/<cap>.json. Quando um livro termina inteiro, ele sai do "provisorio".

uso:  GEMINI_API_KEY=... python3 ferramentas/tradutor/gemini_calvino.py [--livros PSA,1TI] [--minutos 330] [--max N]
      python3 ferramentas/tradutor/gemini_calvino.py --situacao        (quanto falta, sem chamar a API)
Roda sozinho no GitHub Actions: .github/workflows/traduzir-gemini.yml (o secret GEMINI_API_KEY guarda a chave)."""
import argparse, http.client, json, os, re, sys, time, urllib.error, urllib.request
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from calvino_llm import PROMPT_SISTEMA                    # noqa: E402

RAIZ = Path(__file__).resolve().parents[2]
CALVINO = RAIZ / "data" / "commentaries" / "calvin"
FEITOS = Path(__file__).resolve().parent / "entradas" / "gemini_calvino_feitos.json"
MODELOS = ["gemini-3-flash-preview", "gemini-3.5-flash", "gemini-3.8-flash"]
LOTE = 24000             # caracteres de inglês por pedido (a resposta cabe folgada no limite de saída do modelo)
PEDACO = LOTE
INTERVALO = 7            # segundos entre pedidos (a cota gratuita limita pedidos por minuto)
# erros que o modelo comete às vezes e que dá para consertar sem perguntar de novo
CORRECOES = [(re.compile(r"\bmalmente\b"), "mal"), (re.compile(r"\bMalmente\b"), "Mal")]
GREGO_HEBRAICO = re.compile(r"[Ͱ-Ͽἀ-῿֐-׿]+")
INGLES = re.compile(r"\b(the|and|which|that|of|is|with|from|this|they|were|have|been|shall|unto)\b", re.I)


class CotaDoDia(Exception):
    pass


SISTEMA = PROMPT_SISTEMA  # as regras de tradução (o gemini_pais.py troca pelas dele)
ESGOTADOS = set()        # modelos cuja cota do dia já acabou nesta execução
PEDIDOS = {}             # pedidos aceitos pelo Google, por modelo

INSTRUCAO_LOTE = ("Traduza cada texto do objeto JSON abaixo seguindo todas as regras. Responda SOMENTE com um objeto JSON "
                  "com exatamente as mesmas chaves, em que cada valor é a tradução completa do texto daquela chave (texto "
                  "puro; parágrafos separados por linha em branco, como no original).\n\n")


def ler(p, padrao):
    try:
        return json.loads(Path(p).read_text(encoding="utf-8"))
    except FileNotFoundError:
        return padrao


def gravar(p, dados, compacto=True):
    Path(p).parent.mkdir(parents=True, exist_ok=True)
    txt = json.dumps(dados, ensure_ascii=False, separators=(",", ":")) if compacto else json.dumps(dados, ensure_ascii=False, indent=0)
    Path(p).write_text(txt, encoding="utf-8")


def pedacos(texto):
    """corta entre parágrafos em blocos de até PEDACO caracteres (um parágrafo maior que isso vai sozinho)"""
    blocos, atual = [], ""
    for par in texto.split("\n\n"):
        if atual and len(atual) + len(par) + 2 > PEDACO:
            blocos.append(atual); atual = par
        else:
            atual = f"{atual}\n\n{par}" if atual else par
    if atual:
        blocos.append(atual)
    return blocos


def pedir(texto, modelo, chave, em_json=False):
    config = {"temperature": 0.2}
    if em_json:
        config["responseMimeType"] = "application/json"
    corpo = json.dumps({"systemInstruction": {"parts": [{"text": SISTEMA}]},
                        "contents": [{"parts": [{"text": texto}]}],
                        "generationConfig": config}).encode()
    req = urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{modelo}:generateContent",
                                 data=corpo, headers={"Content-Type": "application/json", "x-goog-api-key": chave})
    for tentativa in range(6):
        try:
            r = json.load(urllib.request.urlopen(req, timeout=480))
            PEDIDOS[modelo] = PEDIDOS.get(modelo, 0) + 1
            uso = r.get("usageMetadata", {})
            print(f"    gemini · {modelo} · {uso.get('promptTokenCount', 0)} + "
                  f"{uso.get('candidatesTokenCount', 0) + uso.get('thoughtsTokenCount', 0)} tokens · cota gratuita")
            partes = r.get("candidates", [{}])[0].get("content", {}).get("parts", [])
            return "".join(p.get("text", "") for p in partes).strip()
        except urllib.error.HTTPError as e:
            erro = json.loads(e.read().decode() or "{}").get("error", {})
            msg = erro.get("message", "")
            if e.code == 429:
                if re.search(r"per ?day|PerDay|daily", json.dumps(erro), re.I):
                    raise CotaDoDia(msg[:200])
                espera = 60
                for d in erro.get("details", []):
                    m = re.match(r"(\d+)", str(d.get("retryDelay", "")))
                    if m:
                        espera = int(m.group(1)) + 2
                print(f"    limite por minuto: espera {espera}s")
                time.sleep(espera)
            elif e.code in (500, 502, 503, 504):
                time.sleep(20 * (tentativa + 1))
            else:
                raise RuntimeError(f"HTTP {e.code}: {msg[:200]}")
        except (TimeoutError, OSError, http.client.HTTPException, ValueError) as e:
            # a conexão caída no meio da resposta (IncompleteRead, dez/2026) ou um JSON cortado: tenta de novo
            print(f"    {type(e).__name__}: tenta de novo")
            time.sleep(15)
    return None


def validar(en, pt):
    """lista de problemas (vazia = aceita)"""
    if not pt:
        return ["resposta vazia"]
    prob = []
    razao = len(pt) / max(1, len(en))
    if not 0.8 <= razao <= 1.5:
        prob.append(f"tamanho {razao:.2f} do inglês")
    num_en = re.match(r"\s*(\d+(?:\s*[-,]\s*\d+)*)\s*\.", en)
    if num_en and not pt.lstrip().startswith(num_en.group(1)):
        prob.append("perdeu o número do versículo")
    falta = [w for w in set(GREGO_HEBRAICO.findall(en)) if len(w) > 2 and w not in pt]
    if len(falta) > max(1, len(set(GREGO_HEBRAICO.findall(en))) // 5):
        prob.append(f"grego/hebraico alterado: {falta[:3]}")
    palavras = len(pt.split())
    if palavras > 40 and len(INGLES.findall(pt)) / palavras > 0.03:
        prob.append("inglês sobrando")
    elif re.search(r"\b(?:the|that|which|unto)\b", pt, re.I):       # "Era uma That offense grave" (At 5:28)
        prob.append("palavra inglesa no meio do texto")
    # "Aqui está" no meio do texto é do próprio autor (alarme falso nas Institutas e no Watson)
    if re.search(r"\*\*|^#+ ", pt, re.M) or re.match(r"\W*(?:Aqui está a tradução|Tradução:|Segue a tradução)", pt, re.I):
        prob.append("marcação ou comentário do modelo")
    return prob


def corrigir(pt):
    for rx, novo in CORRECOES:
        pt = rx.sub(novo, pt)
    return pt


def chamar(texto, chave, em_json=False, outro=False):
    """pede ao primeiro modelo com cota (ou ao segundo, se outro=True); sem cota em nenhum, CotaDoDia"""
    while True:
        livres = [m for m in MODELOS if m not in ESGOTADOS]
        if not livres:
            raise CotaDoDia("todos os modelos")
        modelo = livres[1] if outro and len(livres) > 1 else livres[0]
        try:
            resposta = pedir(texto, modelo, chave, em_json)
            time.sleep(INTERVALO)
            return resposta
        except CotaDoDia as e:
            ESGOTADOS.add(modelo)
            print(f"    cota do dia do {modelo} acabou ({str(e)[:60]}…); passa ao próximo modelo")


def traduzir_lote(itens, chave):
    """itens: [(uid, inglês)] -> {uid: português} só dos que passaram na validação"""
    resposta = chamar(INSTRUCAO_LOTE + json.dumps(dict(itens), ensure_ascii=False, indent=0), chave, em_json=True)
    try:
        dados = json.loads(resposta or "{}")
    except json.JSONDecodeError:
        dados = {}
    certos = {}
    for uid, en in itens:
        pt = dados.get(uid) if isinstance(dados, dict) else None
        if isinstance(pt, str):
            pt = corrigir(pt.strip())
            if not validar(en, pt):
                certos[uid] = pt
    return certos


def traduzir_verso(en, chave):
    """tradução inteira do versículo ou (None, motivos)"""
    saida = []
    for bloco in pedacos(en):
        pt, motivos = None, []
        for tentativa in range(3):
            resposta = chamar(bloco, chave, outro=(tentativa == 1))
            resposta = corrigir(resposta) if resposta else resposta
            motivos = validar(bloco, resposta)
            if not motivos:
                pt = resposta
                break
        if pt is None:
            return None, motivos
        saida.append(pt)
    return "\n\n".join(saida), []


# capítulos que não tinham português nenhum (vieram vazios da base antiga e foram importados da CCEL por
# ferramentas/calvino_ccel.py): vêm antes dos livros provisórios
# Isaías 49–66 e Atos inteiro ficaram prontos em dez/2026. Livro que ainda falta fica fora do "books" do manifest.json.
LACUNAS = []

# Atos é a tradução inglesa de Featherstone (1585), bem mais antiga que a dos outros volumes. As palavras que mudaram de
# sentido são as que a revisão de dez/2026 mais achou erradas.
INGLES_ANTIGO = """

6. INGLÊS DO SÉCULO XVI (este volume é a tradução de Christopher Featherstone, de 1585):
   - O inglês é arcaico (gathereth, doth, hath, spake, unto, thereunto), mas a tradução deve ser em português brasileiro culto de hoje: frases claras, sem arcaísmos imitados, com "você/vocês" evitado e "tu/vós" só onde Calvino cita ou se dirige a alguém.
   - Palavras que mudaram de sentido: "nay" / "yea" no meio do argumento = "mais ainda", "ou melhor" (não é negação); "let" (verbo ou nome) muitas vezes = impedir, impedimento; "prevent" = antecipar-se a; "by and by", "presently", "straightway" = imediatamente; "conversation" = conduta, modo de viver; "conversant" = presente, que convive; "meat" = alimento; "corn" = trigo, cereal; "without" = fora (quando é lugar); "allow" = aprovar; "prove" = pôr à prova (quando for o caso); "quick" = vivo; "lively" = vivo, vivificante; "painful" = laborioso; "careful" = preocupado, cuidadoso; "cunning" = habilidade, saber; "simple" = sem malícia; "divers" = vários; "sundry" = diversos; "peevish", "froward" = teimoso, perverso; "bruit" = espalhar a notícia; "it skilleth not" = não importa; "to the end (that)" = a fim de que; "in respect of" = em comparação com, por causa de; "wit" = entendimento; "to wit" = a saber; "admonish" = advertir, lembrar; "profess" / "professor" = professar a fé, quem professa a fé; "pretend" = alegar; "intimate" = dar a entender; "commend" = realçar, recomendar; "sentiment" = opinião; "denounce" = anunciar, ameaçar; "nothing less than" = tudo menos; "but" depois de negação = senão; "want" = faltar, carecer; "charity" = amor; "ghost" = espírito ("Holy Ghost" = Espírito Santo); "after a sort", "as it were" = de certo modo, por assim dizer.
   - Cuidado com a negação e com quem faz a ação: não inverta o sentido de "not only… but", "neither", "lest", "unless", "no doubt… but that" (= sem dúvida que).
   - Nomes na forma portuguesa usual: Luke = Lucas, Stephen = Estêvão, James = Tiago, Agrippa = Agripa, Festus = Festo, Barnabas = Barnabé, Silas = Silas, Cesarea = Cesareia, Jewry = Judeia, Austin/Augustine = Agostinho, Jerome = Jerônimo, Chrysostom = Crisóstomo.
   - Colchetes do editor inglês ("[not]", "[lineaments,]", "[context,]") trazem a palavra certa no lugar da anterior: traduza só o sentido corrigido, e a sua resposta não pode ter nenhum colchete. O termo grego entre colchetes vai sem eles.
   - NÃO DECALQUE A FRASE INGLESA. O sentido tem de ser exato, mas a construção é a do português de hoje: corte os conectivos empilhados, desdobre o período longo em frases menores, use a ordem natural. Evite sobretudo:
     "Luke signifieth that" → "Lucas quer dizer que", "Lucas dá a entender que" (nunca "Lucas significa que");
     "the same" retomando algo → "isso", "ele", "ela" (nunca "o mesmo", "a mesma");
     "yet notwithstanding", "but yet" → um só "mas" ou "ainda assim" (nunca "contudo, não obstante");
     "had respect unto" → "tinha em vista"; "the respect of men" → "olhar para os homens";
     "this first member" → "esta primeira parte"; "in this place" → "aqui"; "text" → "passagem";
     "it is not to be doubted but that" → "não há dúvida de que"; "for which cause" → "por isso";
     "after that he had proved" → "depois de provar"; "whom also", "which also" → frase nova;
     "success" → "resultado"; "commend" → "elogiar" (pessoa) ou "realçar" (coisa); "matter" → "assunto", "ponto";
     "he doth therewithal teach us" → "ele nos ensina também" ("therewithal" = ao mesmo tempo, não "conosco").
     Exemplo. Inglês: "And hereunto Moses had respect when he said, He shall be put away from among the people." Ruim: "E a isto Moisés tinha respeito quando disse". Bom: "Era isso que Moisés tinha em vista quando disse: Ele será eliminado do meio do povo.\""""
EXTRA = {"ACT": INGLES_ANTIGO}

# Em Atos o gemini-3.8-flash escreveu o português mais natural (amostra de 24/dez/2026) e vai primeiro. A 1ª rodada saiu fiel,
# mas dura, nos capítulos feitos pelos outros dois modelos: com as regras 2 eles são refeitos; ficam os que o 3.8 fez (At 7:42–11:21).
ORDEM = {"ACT": ["gemini-3.8-flash", "gemini-3.5-flash", "gemini-3-flash-preview"]}
REGRAS = {"ACT": (2, lambda c, v: (7, 42) <= (c, v) <= (11, 21))}      # livro: (versão das regras, o que não precisa refazer)


def unidades(livros):
    """"ISA" = o livro todo; "ISA:49-66" = só esses capítulos"""
    for item in livros:
        livro, _, faixa = item.partition(":")
        caps = sorted((int(p.stem) for p in (CALVINO / livro).glob("*.json")))
        if faixa:
            a, _, b = faixa.partition("-")
            caps = [c for c in caps if int(a) <= c <= int(b or a)]
        for c in caps:
            en = ler(CALVINO / livro / f"{c}.json", {})
            for v in sorted(en, key=lambda k: int(k) if k.isdigit() else 0):
                yield livro, c, v, en[v]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--livros", default="")
    ap.add_argument("--minutos", type=float, default=330)
    ap.add_argument("--max", type=int, default=0, help="no máximo N versículos nesta execução (teste)")
    ap.add_argument("--situacao", action="store_true")
    a = ap.parse_args()
    manifesto = ler(CALVINO / "manifest.json", {})
    livros = [x for x in a.livros.split(",") if x] or LACUNAS + list(manifesto.get("provisorio", []))
    feitos = ler(FEITOS, {"feitos": [], "recusados": {}})
    for livro, (versao, fica) in REGRAS.items():
        if feitos.setdefault("regras", {}).get(livro, 1) < versao:
            feitos["feitos"] = [u for u in feitos["feitos"] if not u.startswith(livro + "|")
                                or fica(*map(int, u.split("|")[1:]))]
            feitos["regras"][livro] = versao
    ja = set(feitos["feitos"])
    todas = list(unidades(livros))
    faltam = [u for u in todas if f"{u[0]}|{u[1]}|{u[2]}" not in ja]
    car = sum(len(u[3]) for u in faltam)
    print(f"{len(todas) - len(faltam)} de {len(todas)} versículos feitos; faltam {len(faltam)} ({car / 1e6:.2f} milhões de caracteres)")
    if a.situacao:
        return
    chave = os.environ.get("GEMINI_API_KEY", "").strip()
    if not chave:
        sys.exit("falta a variável GEMINI_API_KEY")
    fim = time.time() + a.minutos * 60
    feitos_agora = 0

    def guardar(livro, c, v, en, pt, motivos):
        nonlocal feitos_agora
        uid = f"{livro}|{c}|{v}"
        if pt is None:
            feitos["recusados"][uid] = motivos
            print(f"  {uid}: recusado ({'; '.join(motivos)}), fica a tradução antiga")
        else:
            arq = CALVINO / "pt" / livro / f"{c}.json"
            dados = ler(arq, {})
            dados[v] = pt
            dados["__pt"] = True
            gravar(arq, dados)
            feitos["recusados"].pop(uid, None)
            print(f"  {uid}: ok ({len(en)} → {len(pt)} caracteres)")
        feitos["feitos"].append(uid)
        feitos_agora += 1

    global SISTEMA
    try:
        i = 0
        while i < len(faltam):
            if time.time() > fim or (a.max and feitos_agora >= a.max):
                print("tempo (ou --max) esgotado: continua na próxima execução")
                break
            # lote: versículos seguidos até LOTE caracteres (um versículo maior vai sozinho, em pedaços)
            lote, tam = [], 0
            while i < len(faltam) and (not lote or tam + len(faltam[i][3]) <= LOTE) \
                    and not (a.max and feitos_agora + len(lote) >= a.max):
                if lote and lote[0][0] != faltam[i][0]:     # um livro por lote (as regras extras são por livro)
                    break
                lote.append(faltam[i]); tam += len(faltam[i][3]); i += 1
                if tam > LOTE:
                    break
            SISTEMA = PROMPT_SISTEMA + EXTRA.get(lote[0][0], "")
            MODELOS[:] = ORDEM.get(lote[0][0], MODELOS)
            if len(lote) == 1:
                livro, c, v, en = lote[0]
                guardar(livro, c, v, en, *traduzir_verso(en, chave))
            else:
                certos = traduzir_lote([(f"{l}|{c}|{v}", en) for l, c, v, en in lote], chave)
                for livro, c, v, en in lote:
                    uid = f"{livro}|{c}|{v}"
                    if uid in certos:
                        guardar(livro, c, v, en, certos[uid], [])
                    else:            # falhou no lote: refaz sozinho
                        guardar(livro, c, v, en, *traduzir_verso(en, chave))
            gravar(FEITOS, feitos, compacto=False)
    except CotaDoDia as e:
        print(f"cota do dia esgotada ({e}); continua amanhã")
    finally:
        gravar(FEITOS, feitos, compacto=False)
    # livro inteiro feito (sem recusados) sai da lista de provisórios
    ja = set(feitos["feitos"])
    prontos = [l for l in livros if ":" not in l and all(f"{u[0]}|{u[1]}|{u[2]}" in ja for u in todas if u[0] == l)
               and not any(r.startswith(l + "|") for r in feitos["recusados"])]
    if prontos and manifesto.get("provisorio"):
        manifesto["provisorio"] = [l for l in manifesto["provisorio"] if l not in prontos]
        (CALVINO / "manifest.json").write_text(json.dumps(manifesto, ensure_ascii=False), encoding="utf-8")
        print("saem do provisório:", ", ".join(prontos))
    print(f"nesta execução: {feitos_agora} versículos em {sum(PEDIDOS.values())} pedidos {PEDIDOS}; "
          f"recusados até agora: {len(feitos['recusados'])}")


if __name__ == "__main__":
    main()
