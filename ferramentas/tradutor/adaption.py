"""Motor da Adaption Labs (formato Chat Completions da OpenAI) para os tradutores do Sola (jan/2027).

O mantenedor ganhou 1.000 créditos (US$ 1.000, uma vez só) na oferta de Ano Novo. O Gemini continua o padrão: este motor só
entra com --motor adaption no gemini_pais.py, com o mesmo prompt da obra, os mesmos lotes e as mesmas checagens. Se a Adaption
falhar num lote, aquele lote volta para o Gemini, e o que já foi traduzido fica. Nada disso roda no site.

A chave vem só da variável ADAPTION_API_KEY (no GitHub Actions, o secret de mesmo nome) e nunca é mostrada. Outras variáveis:
  ADAPTION_MODELO   os modelos, na ordem, separados por vírgula (sem ela, procura os CANDIDATOS na lista da API)
  ADAPTION_PRECO    "entrada,saída" em créditos por milhão de tokens, se a API não informar o preço
  ADAPTION_TETO     o máximo de tokens por execução (o crédito não se renova: medir antes de gastar)

Piloto, que não grava nada na tradução: traduz um capítulo já feito pelo Gemini e escreve o comparativo em texto:
  python3 ferramentas/tradutor/adaption.py --piloto "spurgeon-salmos|1" --pasta obras --saida comparativo.txt

Prova de revisão, que também não grava nada: desfaz, só na memória, as correções já conferidas de um trecho de Calvino
(ferramentas/correcoes_traducoes.json), pede a revisão do revisar_llm.py e conta quantos desses erros cada modelo acha:
  python3 ferramentas/tradutor/adaption.py --piloto "revisar:ROM|8|1-15" --saida prova.txt
A lista completa sai no log no formato do revisar_llm.py (do-log), para ser lida por gente."""
import argparse, collections, http.client, json, os, random, re, sys, threading, time, urllib.error, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import gemini_calvino as gc                               # noqa: E402

URL = os.environ.get("ADAPTION_URL", "https://api.prod.adaptionlabs.ai/api/v1").rstrip("/")
# na ordem do piloto de 01/01/2027 (Spurgeon, Salmo 1); os GLM e o Qwen ficaram de fora: sentido invertido e inglês no meio
CANDIDATOS = [("gemma", "4", "31b"), ("deepseek", "4.1", "flash")]
# o plano gratuito aceita ~25 pedidos e ~250 mil tokens por minuto: ficamos abaixo
PEDIDOS_MIN, TOKENS_MIN = 20, 200_000
TETO = int(os.environ.get("ADAPTION_TETO") or 3_000_000)
TENTATIVAS, ESPERA = int(os.environ.get("ADAPTION_TENTATIVAS") or 5), float(os.environ.get("ADAPTION_ESPERA") or 8)
MAX_SAIDA = 32000
PEDIDOS = {}                                              # {modelo: pedidos atendidos}, como no gemini_calvino
GASTO = {"entrada": 0, "saida": 0, "creditos": 0.0, "sem_preco": 0}
POR_MODELO = {}                                           # {modelo: [entrada, saída, créditos, pedidos sem preço]}
SEM = set()                                               # parâmetros que a API recusou: não manda de novo
ESTADO = {"modelos": None, "precos": {}, "desligada": "", "seguidas": 0}
_janela, _trava, _trava_gemini = collections.deque(), threading.Lock(), threading.Lock()
_gemini = gc.chamar                                       # a reserva (guardada antes de o gemini_pais.py trocar o gc.chamar)


class Falhou(Exception):
    """a Adaption não atendeu este pedido"""


class Desligar(Falhou):
    """chave recusada ou créditos no fim: não adianta tentar os próximos"""


class _SemDesvio(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *a, **k):                  # um redirecionamento levaria a chave para outro endereço
        return None


_abrir = urllib.request.build_opener(_SemDesvio).open


def _http(caminho, chave, corpo=None, prazo=420):
    req = urllib.request.Request(URL + caminho, data=json.dumps(corpo).encode() if corpo else None, headers={
        "Authorization": f"Bearer {chave}", "Content-Type": "application/json", "Accept": "application/json", "User-Agent": "tradutor/1.0"})
    with _abrir(req, timeout=prazo) as r:
        return json.loads(r.read().decode())


def _numero(v):
    try:
        return float(v)
    except (TypeError, ValueError):
        return None


def listar(chave):
    """a lista de modelos da API (como ela vier); guarda os preços, quando vêm por token (pricing.prompt/completion)"""
    espera = ESPERA
    for tentativa in range(TENTATIVAS):                   # a lista também cai às vezes (502 no 1º piloto)
        try:
            dados = _http("/models", chave, prazo=60)
            break
        except (OSError, http.client.HTTPException, ValueError) as e:
            codigo = getattr(e, "code", 0)
            if tentativa == TENTATIVAS - 1 or (codigo and codigo < 500 and codigo != 429):
                raise
            print(f"    adaption: a lista de modelos falhou ({codigo or type(e).__name__}); espera {espera:.0f}s")
            time.sleep(espera); espera *= 2
    itens = dados.get("data", dados.get("models", [])) if isinstance(dados, dict) else dados
    itens = [x if isinstance(x, dict) else {"id": str(x)} for x in itens]
    for x in itens:
        p = x.get("pricing") or {}
        a, b = (_numero(p.get("prompt")), _numero(p.get("completion"))) if isinstance(p, dict) else (None, None)
        if a is not None and b is not None:
            ESTADO["precos"][x.get("id")] = (a * 1e6, b * 1e6)
    return itens


def escolher(itens):
    """os CANDIDATOS que a API tem; entre variantes do mesmo modelo, o nome mais curto (o modelo completo, sem sufixo)"""
    ids = [str(x.get("id") or x.get("name") or "") for x in itens]
    achados = []
    for partes in CANDIDATOS:
        serve = [i for i in ids if all(p in i.lower().replace("-", ".").replace("_", ".") for p in partes)]
        if serve:
            achados.append(min(serve, key=len))
    return achados


def modelos(chave):
    with _trava:
        if ESTADO["modelos"] is None:
            pedidos = [m.strip() for m in os.environ.get("ADAPTION_MODELO", "").split(",") if m.strip()]
            try:
                itens = listar(chave)
            except urllib.error.HTTPError as e:
                if e.code in (401, 402, 403):
                    raise Desligar(f"a lista de modelos respondeu {e.code}")
                itens = []
            except (OSError, http.client.HTTPException, ValueError) as e:
                if not pedidos:
                    raise Falhou(f"sem a lista de modelos ({type(e).__name__})")
                itens = []
            ESTADO["modelos"] = pedidos or escolher(itens)
            if not ESTADO["modelos"]:
                raise Desligar("nenhum dos modelos procurados está na lista da API (use ADAPTION_MODELO)")
        return ESTADO["modelos"]


def _vez(tokens):
    """espera até o pedido caber no limite por minuto"""
    while True:
        with _trava:
            agora = time.time()
            while _janela and agora - _janela[0][0] > 60:
                _janela.popleft()
            if not _janela or (len(_janela) < PEDIDOS_MIN and sum(t for _, t in _janela) + tokens <= TOKENS_MIN):
                _janela.append((agora, tokens))
                return
            falta = 60 - (agora - _janela[0][0]) + 0.5
        time.sleep(falta)


def _custo(modelo, uso):
    direto = _numero(uso.get("cost", uso.get("credits")))
    if direto is not None:
        return direto
    p = os.environ.get("ADAPTION_PRECO", "")
    preco = tuple(float(x) for x in p.split(",")) if p else ESTADO["precos"].get(modelo)
    return None if not preco else ((uso.get("prompt_tokens") or 0) * preco[0] + (uso.get("completion_tokens") or 0) * preco[1]) / 1e6


def pedir(texto, modelo, chave, em_json=False):
    """a resposta do modelo; erro passageiro espera (cada vez o dobro) e repete; depois disso, Falhou"""
    espera, ultimo, tentativa = ESPERA, "", 0
    while tentativa < TENTATIVAS:
        tentativa += 1
        if GASTO["entrada"] + GASTO["saida"] >= TETO:
            raise Desligar(f"chegou ao teto de {TETO} tokens desta execução")
        corpo = {"model": modelo, "messages": [{"role": "system", "content": gc.SISTEMA}, {"role": "user", "content": texto}],
                 "temperature": 0.2, "max_tokens": MAX_SAIDA}
        if em_json:
            corpo["response_format"] = {"type": "json_object"}
        corpo = {k: v for k, v in corpo.items() if k not in SEM}
        _vez((len(gc.SISTEMA) + 2 * len(texto)) // 3 + 8000)  # a folga é o raciocínio, que também conta no limite
        t0, pausa = time.time(), 0
        try:
            dados = _http("/chat/completions", chave, corpo)
            escolha = dados["choices"][0]
            resposta = escolha["message"].get("content")
        except urllib.error.HTTPError as e:
            msg = e.read().decode(errors="replace").replace(chave, "***")[:200]
            ultimo = f"HTTP {e.code}: {msg}"
            if e.code in (401, 402, 403):
                raise Desligar(ultimo)
            if e.code in (400, 422):
                recusado = next((c for c in ("response_format", "max_tokens", "temperature") if c in corpo and c in msg), None)
                if not recusado:
                    raise Falhou(ultimo)
                SEM.add(recusado); tentativa -= 1
                print(f"    adaption: a API não aceita {recusado}; segue sem")
                continue
            if e.code < 500 and e.code not in (408, 409, 425, 429):
                raise Falhou(ultimo)
            pausa = _numero(e.headers.get("Retry-After")) or 0
        except (OSError, http.client.HTTPException, ValueError, KeyError, IndexError, TypeError, AttributeError) as e:
            ultimo = f"{type(e).__name__}"
        else:
            uso = dados.get("usage") or {}
            ent, sai, custo = uso.get("prompt_tokens") or 0, uso.get("completion_tokens") or 0, _custo(modelo, uso)
            pensou = (uso.get("completion_tokens_details") or {}).get("reasoning_tokens") or 0
            with _trava:
                PEDIDOS[modelo] = PEDIDOS.get(modelo, 0) + 1
                GASTO["entrada"] += ent; GASTO["saida"] += sai
                GASTO["creditos"] += custo or 0; GASTO["sem_preco"] += custo is None
                g = POR_MODELO.setdefault(modelo, [0, 0, 0.0, 0])
                g[0] += ent; g[1] += sai; g[2] += custo or 0; g[3] += custo is None
            print(f"    adaption · {modelo} · {ent} + {sai} tokens" + (f" ({pensou} de raciocínio)" if pensou else "")
                  + f" · {'custo não informado' if custo is None else f'{custo:.5f} créditos'} · {time.time() - t0:.0f}s")
            if escolha.get("finish_reason") == "length":
                raise Falhou("a resposta foi cortada no limite de tokens")
            if isinstance(resposta, list):                # conteúdo em partes
                resposta = "".join(p.get("text", "") for p in resposta if isinstance(p, dict))
            resposta = re.sub(r"^\s*<think>.*?</think>", "", resposta or "", flags=re.S).strip()
            if resposta:
                return re.sub(r"^```(?:json)?\s*|\s*```$", "", resposta)
            ultimo = "resposta vazia"
        if tentativa < TENTATIVAS:
            pausa = max(min(pausa, 300), espera * random.uniform(1, 1.3))
            print(f"    adaption · {modelo}: {ultimo[:120]}; espera {pausa:.0f}s")
            time.sleep(pausa); espera = min(espera * 2, 240)
    raise Falhou(ultimo)


def chamar(texto, chave, em_json=False, outro=False):
    """a mesma assinatura do gemini_calvino.chamar: tenta a Adaption e, se ela falhar, faz este lote pelo Gemini"""
    if not ESTADO["desligada"]:
        try:
            ms = modelos(chave)
            resposta = pedir(texto, ms[1] if outro and len(ms) > 1 else ms[0], chave, em_json)
            ESTADO["seguidas"] = 0
            return resposta
        except Falhou as e:
            ESTADO["seguidas"] += 1
            if isinstance(e, Desligar) or ESTADO["seguidas"] >= 3:
                ESTADO["desligada"] = str(e)
                print(f"::warning::Adaption desligada até o fim desta execução: {e}")
            else:
                print(f"    adaption falhou ({e}); este lote vai pelo Gemini")
    reserva = os.environ.get("GEMINI_API_KEY", "").strip()
    if not reserva:                                       # para aqui, com o progresso gravado, em vez de marcar as seções como recusadas
        raise gc.CotaDoDia("a Adaption falhou e não há GEMINI_API_KEY para a reserva")
    with _trava_gemini:                                   # a cota gratuita do Gemini é por minuto: um pedido de cada vez
        return _gemini(texto, reserva, em_json, outro)


def resumo():
    c = f"{GASTO['creditos']:.4f} créditos" + (f" (sem contar {GASTO['sem_preco']} pedidos sem preço informado)" if GASTO["sem_preco"] else "")
    return f"Adaption: {sum(PEDIDOS.values())} pedidos {PEDIDOS}, {GASTO['entrada']} tokens de entrada e {GASTO['saida']} de saída, {c}"


def piloto(alvo, pasta, saida):
    import gemini_pais as gp
    chave = os.environ.get("ADAPTION_API_KEY", "").strip()
    if not chave:
        print("::warning::Falta o secret ADAPTION_API_KEY (Settings > Secrets and variables > Actions): o piloto da Adaption foi pulado.")
        return
    obra, cap = alvo.split("|")
    doc = json.loads((Path(pasta) / f"{obra}.json").read_text(encoding="utf-8"))
    l, c = next((l, c) for l in doc["livros"] for c in l["caps"] if str(c["n"]) == cap)
    secoes = [s for s in c["secoes"] if s.get("pt")]
    if not secoes:
        sys.exit(f"{alvo} ainda não tem tradução do Gemini para comparar")
    try:
        itens = listar(chave)
    except (OSError, http.client.HTTPException, ValueError) as e:            # HTTPError também é OSError
        detalhe = e.read().decode(errors="replace").replace(chave, "***")[:300] if isinstance(e, urllib.error.HTTPError) else ""
        print(f"a lista de modelos da Adaption falhou: {e} {detalhe}")
        itens = []
        if not os.environ.get("ADAPTION_MODELO", "").strip():
            sys.exit("sem a lista, diga os modelos em ADAPTION_MODELO")
    print(f"a API tem {len(itens)} modelos:")
    for x in itens:
        print("  " + json.dumps(x, ensure_ascii=False)[:400])
    gp.usar_prompt(obra)
    letras = sum(len(s["en"]) for s in secoes)
    lote = [(obra, l["n"], c["n"], s) for s in secoes]
    # os modelos ao mesmo tempo (no 1º piloto, um que caía segurou o teste por 20 minutos); sem a reserva: é comparação
    meu = threading.local()
    gc.chamar = lambda texto, k, em_json=False, outro=False: pedir(texto, meu.modelo, k, em_json)

    def um(m):
        meu.modelo, t0 = m, time.time()
        try:
            feito, falha = {x[3]["n"]: (pt, mot) for _, x, pt, mot in gp.fazer_lote(lote, chave)}, ""
        except Falhou as e:
            feito, falha = {}, str(e)[:200]
        g = POR_MODELO.get(m, [0, 0, 0.0, 0])
        ok = sum(1 for pt, _ in feito.values() if pt)
        return m, feito, (f"{m}: {'falhou (' + falha + ')' if falha else f'{ok} de {len(secoes)} seções aprovadas nas checagens'}; "
                          f"{g[0]} tokens de entrada e {g[1]} de saída ({(g[0] + g[1]) * 1000 / letras:.0f} por mil letras do inglês); "
                          + ("a API não informou o preço" if g[3] or not g[0] else f"{g[2]:.5f} créditos, {g[2] * 1e6 / letras:.3f} por milhão de letras")
                          + f"; {time.time() - t0:.0f} s")

    with ThreadPoolExecutor(8) as ex:
        prontos = list(ex.map(um, modelos(chave)))
    textos, linhas = {m: f for m, f, _ in prontos}, [x for *_, x in prontos]
    partes = [f"PILOTO DA ADAPTION: {doc.get('titulo', obra)}, {cap} ({len(secoes)} seções, {letras} letras em inglês)", "\n".join(linhas)]
    for s in secoes:
        partes.append(f"{'=' * 70}\nSEÇÃO {s['n']}\n\n--- INGLÊS ---\n{s['en']}\n\n--- GEMINI ---\n{s['pt']}")
        for m, t in textos.items():
            pt, mot = t.get(s["n"], (None, ["sem resposta"]))
            partes.append(f"--- {m} ---\n{pt or '(recusada: ' + '; '.join(mot) + ')'}")
    texto = "\n\n".join(partes) + "\n"
    Path(saida).write_text(texto, encoding="utf-8")
    print(texto)
    print(resumo())


def com_os_erros(itens):
    """devolve ao português os erros já corrigidos: ([(id, inglês, português com erros)], [(id, de, para, início, fim)])"""
    arq = Path(__file__).resolve().parents[1] / "correcoes_traducoes.json"
    lista = json.loads(arq.read_text(encoding="utf-8"))
    saida, erros = [], []
    for i, en, pt in itens:
        livro, cap, v = i.split("|")
        daqui = [c for c in lista if c["a"] == f"commentaries/calvin/pt/{livro}/{cap}.json" and str(c["o"]) == v]
        voltam = []
        for c in reversed(daqui):                         # a última correção feita é a primeira a sair
            if c["para"] and pt.count(c["para"]) == 1:
                pt = pt.replace(c["para"], c["de"]); voltam.append(c)
        erros += [(i, c["de"], c["para"], pt.index(c["de"]), pt.index(c["de"]) + len(c["de"])) for c in voltam if pt.count(c["de"]) == 1]
        saida.append((i, en, pt))
    return saida, erros


def prova_revisao(trecho, saida, provar=True):
    """provar=True devolve ao texto os erros conhecidos e conta quantos cada modelo acha; False lê o texto como está no site"""
    import base64, gzip
    import revisar_llm as rl
    chave = os.environ.get("ADAPTION_API_KEY", "").strip()
    if not chave:
        print("::warning::Falta o secret ADAPTION_API_KEY: a prova de revisão foi pulada.")
        return
    rl.TAM = int(os.environ.get("ADAPTION_TAM") or 6000)  # pedaço pequeno: com 30 mil letras, os quatro modelos juntos acharam 9 de 31
    itens, erros = com_os_erros(rl.versiculos([trecho])) if provar else (rl.versiculos([trecho]), [])
    textos = {i: (en, pt) for i, en, pt in itens}
    peds = rl.pedacos(itens)
    print(f"{trecho}: {len(itens)} versículos, {sum(len(e) + len(p) for _, e, p in itens)} letras, {len(peds)} pedidos, {len(erros)} erros conhecidos")
    gc.SISTEMA = rl.PROMPT + '''\n\nResponda SOMENTE com um objeto JSON: {"correcoes": [{"id": "...", "en": "...", "de": "...", "para": "...", "gravidade": "alta", "motivo": "..."}]}'''

    def um(tarefa):
        m, k = tarefa
        try:
            dados = json.loads(pedir(rl.corpo("gpt", "", peds[k])["input"], m, chave, True))
            pontos = [{c: str(x.get(c, "")) for c in rl.CAMPOS} for x in dados["correcoes"] if isinstance(x, dict)]
            # cada resposta vai logo para o log: uma execução cortada no meio não perde o que já foi pago
            print("PONTOS " + json.dumps([m, k, pontos], ensure_ascii=False), flush=True)
            return m, k, pontos, ""
        except (Falhou, ValueError, KeyError, TypeError) as e:
            return m, k, [], f"pedido {k}: {type(e).__name__} {str(e)[:160]}"

    ms = modelos(chave)
    # a prova usa 8 por vez; a leitura, mais (o limite por minuto continua o do _vez), e o que falhou tem outra chance
    with ThreadPoolExecutor(8 if provar else 20) as ex:
        prontos = list(ex.map(um, [(m, k) for k in range(len(peds)) for m in ms]))
        if not provar:
            de_novo = [(m, k) for m, k, _, f in prontos if f]
            prontos = [x for x in prontos if not x[3]] + list(ex.map(um, de_novo))
    final = {"nome": "prova-adaption", "trechos": [trecho], "erros": erros, "modelos": {}}
    linhas = [f"PROVA DE REVISÃO: {trecho}, {len(erros)} erros conhecidos" if provar else f"LEITURA: {trecho}"]
    for m in ms:
        brutas, falhas = [c for a, _, cs, _ in prontos if a == m for c in cs], [f for a, *_, f in prontos if a == m and f]
        boas, ruins = rl.conferir(brutas, textos)
        lugar = [(c["id"], textos[c["id"]][1].index(c["de"]), textos[c["id"]][1].index(c["de"]) + len(c["de"])) for c in boas]
        achou = [n for n, (i, _, _, a, b) in enumerate(erros) if any(i == j and a < y and x < b for j, x, y in lugar)]
        fora = sum(1 for j, x, y in lugar if not any(i == j and a < y and x < b for i, _, _, a, b in erros))
        g = POR_MODELO.get(m, [0, 0, 0.0, 0])
        final["modelos"][m] = {"lotes": [], "usd": g[2], "falhas": falhas, "correcoes": boas, "recusadas": ruins, "achou": achou}
        linhas.append(f"{m}: achou {len(achou)} de {len(erros)}; apontou {len(boas)} pontos, {fora} deles fora da lista conhecida; "
                      f"{len(ruins)} não casam com o texto; {g[0]} + {g[1]} tokens; falhas: {falhas or 'nenhuma'}")
    Path(saida).write_text("\n".join(linhas) + "\n", encoding="utf-8")
    print("\n".join(linhas))
    b64 = base64.b64encode(gzip.compress(json.dumps(final, ensure_ascii=False).encode())).decode()
    print("=== REVISAO-INICIO")
    print("\n".join(b64[i:i + 4000] for i in range(0, len(b64), 4000)))
    print("=== REVISAO-FIM", flush=True)


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--piloto", required=True, help="obra|capítulo, já traduzido pelo Gemini, ou revisar:LIVRO|cap|versículos (prova), ou ler:LIVRO (o texto do site)")
    ap.add_argument("--pasta", default="obras")
    ap.add_argument("--saida", default="comparativo.txt")
    a = ap.parse_args()
    # o gemini_pais.py importa este arquivo pelo nome: usa o mesmo módulo, e não uma segunda cópia
    import adaption
    if a.piloto.startswith("revisar:"):
        adaption.prova_revisao(a.piloto[8:], a.saida)
    elif a.piloto.startswith("ler:"):
        adaption.prova_revisao(a.piloto[4:], a.saida, provar=False)
    else:
        adaption.piloto(a.piloto, a.pasta, a.saida)
