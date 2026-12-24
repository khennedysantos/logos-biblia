"""Revisa traduções já feitas dos comentários de Calvino pela Batch API (paga, metade do preço) da Anthropic ou da OpenAI: manda o
inglês e o português de cada versículo e recebe só a lista de correções (trecho exato → trecho corrigido). Não altera
data/: as correções são lidas por gente e entram à mão em ferramentas/correcoes_traducoes.json.

Roda no GitHub Actions, a partir do pedido em ferramentas/tradutor/entradas/: revisao_pedido.json (Anthropic, workflow
revisar-traducao.yml, secret ANTHROPIC_API_KEY) e revisao_pedido_openai.json (revisar-traducao-openai.yml, OPENAI_API_KEY):
  {"nome": "teste-joao", "modelos": {"claude-...": "medium"}, "trechos": ["JHN|1|1-5", "JHN|3"], "teto_usd": 0.3}
"modelos" diz o esforço de cada um; "LIVRO|cap" é o capítulo inteiro, "LIVRO" o livro inteiro, e "pular" lista o que já foi
revisto. Manda em levas: a primeira só vai se o pior caso (toda resposta no tamanho máximo) couber no "teto_usd"; as
seguintes, pelo custo médio medido, com folga, e o script para quando o que resta do teto não paga mais um pedido. Um pedido
com "lotes": {"modelo": ["msgbatch_..."]} não manda nada: só baixa o que já foi pago. Pedido vazio ({}) não faz nada.

uso:  python3 ferramentas/tradutor/revisar_llm.py ver [openai]      (os pedaços e o tamanho, sem gastar)
      ANTHROPIC_API_KEY=... python3 ferramentas/tradutor/revisar_llm.py rodar [openai]
      gh api repos/<dono>/<repo>/actions/jobs/<job>/logs | python3 ferramentas/tradutor/revisar_llm.py do-log <saida.json>"""
import base64, gzip, json, os, re, sys, time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from calvino_llm import http_json, http_texto, upload_multipart_openai   # noqa: E402

RAIZ = Path(__file__).resolve().parents[2]
CALVINO = RAIZ / "data" / "commentaries" / "calvin"
PEDIDO = Path(__file__).resolve().parent / "entradas" / "revisao_pedido.json"
API = "https://api.anthropic.com/v1/messages"
OPENAI = "https://api.openai.com/v1"
TAM = 30_000          # caracteres (inglês + português) por pedido
MAX_SAIDA = 12_000    # tokens por resposta, com o pensamento dentro
PROVA = 40            # pedidos medidos antes de confiar no custo médio
FOLGA = 1.25
# US$ por milhão de tokens na Batch API (dez/2026): entrada, saída
PRECO = {"claude-sonnet-5-6": (1.0, 5.0), "claude-haiku-5-5": (0.05, 0.25),
         "gpt-6.2-sol": (1.0, 5.0)}

PROMPT = """Você é revisor de tradução. Recebe trechos do comentário de João Calvino (inglês da Calvin Translation Society, século XIX, domínio público) e a tradução automática deles em português do Brasil, publicada num site reformado de estudo bíblico. Compare frase a frase e devolva só as correções necessárias.

Corrija:
- Sentido errado, sujeito ou objeto trocado, negação perdida ou inventada, omissão, acréscimo; fala do adversário posta na boca de Calvino, ou o contrário.
- Inglês antigo e falso cognato mal entendidos: "nay" (mais ainda, ou melhor; não é "não"), "want" (falta), "suffer" (permitir), "conversation" (conduta), "meat" (alimento), "corn" (trigo), "let" (impedir), "prevent" (ir adiante de), "even" (isto é, justamente), "but" (somente), "pretend" (alegar), "intimate" (dar a entender), "peculiar" (próprio, especial), "exhibit" (apresentar, mostrar), "nothing less than" (tudo menos), "effrontery" (descaramento), "cognisance" (julgamento), "abandoned" (depravado), "professor" (quem professa a fé), "respect" (consideração, vista), "affections" (afetos), "ingenuous", "sensible" (dos sentidos), "impose on" (enganar).
- Frase que não se entende em português ou decalque que atrapalha a leitura; concordância, regência, conjugação, palavra inexistente ou em outra língua; mistura de tratamento na mesma fala.
- Termo teológico errado, nome próprio fora da forma portuguesa usual, referência bíblica diferente da do inglês.

Não mexa em:
- Escolha legítima de estilo ou sinônimo aceitável; o texto é elevado e continua assim. Não corrija por gosto e não invente erro para encher a lista. Se o leitor entende a frase e o sentido é o do inglês, deixe como está, mesmo que você a escrevesse melhor.
- Citação bíblica que segue o inglês: nunca a troque por uma Bíblia publicada em português.
- As palavras duras de Calvino contra os adversários.
- Marcadores [n], grego, hebraico e latim.

Cada correção:
- "id": o do trecho.
- "en": o pedaço exato do inglês que prova o erro (curto).
- "de": o pedaço exato do português, copiado letra por letra, curto, mas que apareça UMA só vez no trecho.
- "para": o que entra no lugar; a frase inteira tem de continuar certa depois da troca. A menor mudança que resolve.
- "gravidade": "alta" (diz o contrário ou outra coisa, ou fere a doutrina), "media" (sentido prejudicado ou frase ruim) ou "baixa" (detalhe de português).
- "motivo": poucas palavras.
Correções do mesmo trecho não se sobrepõem. Sem erro, devolva a lista vazia."""

CAMPOS = ["id", "en", "de", "para", "gravidade", "motivo"]
ESQUEMA = {"type": "object", "additionalProperties": False, "required": ["correcoes"], "properties": {"correcoes": {
    "type": "array", "items": {"type": "object", "additionalProperties": False, "required": CAMPOS, "properties": {
        c: ({"type": "string", "enum": ["alta", "media", "baixa"]} if c == "gravidade" else {"type": "string"})
        for c in CAMPOS}}}}}


def chave(nome):
    k = os.environ.get(nome, "").strip()
    if not k:
        sys.exit(f"falta o secret {nome} no repositório")
    return k


def cabecalhos(modelo):
    if modelo.startswith("gpt"):
        return {"Authorization": f"Bearer {chave('OPENAI_API_KEY')}"}
    k = chave("ANTHROPIC_API_KEY")
    return {"x-api-key": k, "anthropic-version": "2023-06-01"}


def versiculos(trechos):
    """[(id, inglês, português)]; o comentário em bloco, repetido em vários versículos, vai uma vez só."""
    saida, vistos = [], set()
    for t in trechos:
        livro, *resto = t.split("|")
        if not resto:
            caps = sorted((int(f.stem) for f in (CALVINO / "pt" / livro).glob("*.json")))
            saida += [x for x in versiculos([f"{livro}|{c}" for c in caps]) if x[2] not in vistos]
            continue
        cap, *faixa = resto
        en = json.loads((CALVINO / livro / f"{cap}.json").read_text(encoding="utf-8"))
        pt = json.loads((CALVINO / "pt" / livro / f"{cap}.json").read_text(encoding="utf-8"))
        a, b = 0, 999
        if faixa:
            a, _, b = faixa[0].partition("-")
            a, b = int(a), int(b or a)
        for v in sorted((k for k in pt if isinstance(pt[k], str) and isinstance(en.get(k), str)), key=int):
            if a <= int(v) <= b and pt[v] not in vistos:
                vistos.add(pt[v])
                saida.append((f"{livro}|{cap}|{v}", en[v], pt[v]))
    return saida


def pedacos(itens):
    lotes, tam = [[]], 0
    for it in itens:
        n = len(it[1]) + len(it[2])
        if lotes[-1] and tam + n > TAM:
            lotes.append([]); tam = 0
        lotes[-1].append(it); tam += n
    return [x for x in lotes if x]


def corpo(modelo, esforco, pedaco):
    texto = "\n\n".join(f'<trecho id="{i}">\n<ingles>\n{en}\n</ingles>\n<portugues>\n{pt}\n</portugues>\n</trecho>'
                        for i, en, pt in pedaco)
    if modelo.startswith("gpt"):
        return {"model": modelo, "max_output_tokens": MAX_SAIDA, "instructions": PROMPT, "input": texto, "store": False,
                "reasoning": {"effort": esforco},
                "text": {"format": {"type": "json_schema", "name": "correcoes", "strict": True, "schema": ESQUEMA}}}
    return {"model": modelo, "max_tokens": MAX_SAIDA, "system": PROMPT,
            "output_config": {"effort": esforco, "format": {"type": "json_schema", "schema": ESQUEMA}},
            "messages": [{"role": "user", "content": texto}]}


def conferir(resposta, textos):
    """Separa as correções que se aplicam das que não casam com o texto."""
    boas, ruins, usadas = [], [], {}
    for c in resposta:
        t = textos.get(c["id"])
        motivo = ("trecho desconhecido" if t is None else "não muda nada" if c["de"] == c["para"] else
                  f"'de' aparece {t[1].count(c['de'])} vezes" if not c["de"] or t[1].count(c["de"]) != 1 else
                  "marcadores [n] mudam" if re.findall(r"\[\d+\]", c["de"]) != re.findall(r"\[\d+\]", c["para"]) else "")
        if not motivo:
            a = t[1].index(c["de"]); b = a + len(c["de"])
            if any(a < y and x < b for x, y in usadas.setdefault(c["id"], [])):
                motivo = "sobrepõe outra correção"
            else:
                usadas[c["id"]].append((a, b))
        (ruins if motivo else boas).append({**c, **({"recusa": motivo} if motivo else {})})
    return boas, ruins


def contar(modelo, esforco, pedaco, cab):
    """Tokens de entrada: contados pela API (de graça) na Anthropic; por cima, pelo tamanho, na OpenAI."""
    c = corpo(modelo, esforco, pedaco)
    if modelo.startswith("gpt"):
        return len(json.dumps(c, ensure_ascii=False)) / 2.5
    del c["max_tokens"]
    return http_json(API + "/count_tokens", "POST", cab, c)["input_tokens"]


def enviar(modelo, esforco, peds, inicio, cab):
    """Manda um lote. Uma tentativa só: repetir um envio que deu erro de rede poderia cobrar duas vezes."""
    corpos = [(f"p{inicio + k}", corpo(modelo, esforco, p)) for k, p in enumerate(peds)]
    if modelo.startswith("gpt"):
        linhas = [json.dumps({"custom_id": i, "method": "POST", "url": "/v1/responses", "body": c}, ensure_ascii=False)
                  for i, c in corpos]
        arq = upload_multipart_openai(chave("OPENAI_API_KEY"), "revisao.jsonl", ("\n".join(linhas) + "\n").encode())
        return http_json(OPENAI + "/batches", "POST", cab, {"input_file_id": arq, "endpoint": "/v1/responses",
                                                            "completion_window": "24h"}, tentativas=1)["id"]
    return http_json(API + "/batches", "POST", cab, {"requests": [{"custom_id": i, "params": c} for i, c in corpos]},
                     tentativas=1)["id"]


def respostas(lote, cab, openai):
    """Espera o lote acabar e devolve [(pedido, uso ou None, texto, problema)]."""
    fim = {"completed", "failed", "expired", "cancelled"} if openai else {"ended"}
    while True:
        info = http_json(f"{OPENAI if openai else API}/batches/{lote}", cabecalhos=cab)
        if info["status" if openai else "processing_status"] in fim:
            break
        print(f"  {info.get('request_counts')}", flush=True); time.sleep(60)
    if openai and info["status"] != "completed":
        print(f"  lote {info['status']}: {json.dumps(info.get('errors'))[:600]}", flush=True)
    urls = ([f"{OPENAI}/files/{a}/content" for a in (info.get("output_file_id"), info.get("error_file_id")) if a]
            if openai else [info["results_url"]])
    for linha in (x for u in urls for x in http_texto(u, cab).splitlines() if x.strip()):
        r = json.loads(linha)
        if openai:
            c = (r.get("response") or {}).get("body") or {}
            if "usage" not in c:
                yield r["custom_id"], None, "", json.dumps(r.get("error") or c)[:300]; continue
            texto = "".join(b.get("text", "") for o in c["output"] if o["type"] == "message" for b in o["content"])
            yield r["custom_id"], c["usage"], texto, "" if c["status"] == "completed" else json.dumps(c.get("incomplete_details"))
        elif r["result"]["type"] != "succeeded":
            yield r["custom_id"], None, "", r["result"]["type"] + " " + json.dumps(r["result"].get("error"))[:300]
        else:
            m = r["result"]["message"]
            yield (r["custom_id"], m["usage"], "".join(b["text"] for b in m["content"] if b["type"] == "text"),
                   "" if m["stop_reason"] == "end_turn" else m["stop_reason"])


def baixar(modelo, lote, cab):
    """(custo em US$, pedidos cobrados, correções brutas, falhas) de um lote."""
    usd, n, brutas, falhas = 0, 0, [], []
    for pedido, uso, texto, problema in respostas(lote, cab, modelo.startswith("gpt")):
        if uso:
            n += 1
            usd += (uso["input_tokens"] * PRECO[modelo][0] + uso["output_tokens"] * PRECO[modelo][1]) / 1e6
        if problema:
            falhas.append([pedido, problema]); continue
        brutas += json.loads(texto)["correcoes"]
    return usd, n, brutas, falhas


def rodar(ped):
    if not ped.get("modelos"):
        print("pedido vazio: nada a fazer"); return
    pular = {i for i, *_ in versiculos(ped.get("pular", []))}
    itens = [x for x in versiculos(ped["trechos"]) if x[0] not in pular]
    textos = {i: (en, pt) for i, en, pt in itens}; peds = pedacos(itens)
    final = {"nome": ped.get("nome"), "trechos": ped["trechos"], "modelos": {}}
    gasto = 0
    for m, esf in ped["modelos"].items():
        cab = cabecalhos(m)
        prontos = list((ped.get("lotes") or {}).get(m, [])); so_baixar = bool(ped.get("lotes"))
        r = final["modelos"][m] = {"lotes": [], "usd": 0, "falhas": [], "correcoes": [], "recusadas": []}
        feito = cobrados = 0; brutas = []
        while prontos if so_baixar else feito < len(peds):
            if so_baixar:
                lote = prontos.pop(0)
            else:
                resta = len(peds) - feito
                ent = sum(contar(m, esf, p, cab) for p in peds[feito:feito + 8]) / min(8, resta)
                # até medir PROVA pedidos, vale o pior caso (toda resposta no tamanho máximo); depois, a média com folga
                pior = cada = (ent * 1.3 * PRECO[m][0] + MAX_SAIDA * PRECO[m][1]) / 1e6
                n = min(resta, int((ped["teto_usd"] - gasto) / pior), resta if cobrados >= PROVA else PROVA)
                if cobrados >= PROVA and (k := min(resta, int((ped["teto_usd"] - gasto) / (r["usd"] / cobrados * FOLGA)))) >= 10:
                    n, cada = k, r["usd"] / cobrados * FOLGA   # em leva pequena a média engana: aí volta a valer o pior caso
                if n < 1:
                    print(f"{m}: parei no teto, com {resta} pedidos por fazer, de {peds[feito][0][0]} em diante", flush=True); break
                lote = enviar(m, esf, peds[feito:feito + n], feito, cab)
                print(f"{m}: lote {lote}, {n} pedidos ({peds[feito][0][0]} a {peds[feito + n - 1][-1][0]}), "
                      f"reservado US$ {n * cada:.2f}", flush=True)
                feito += n
            usd, k, b, f = baixar(m, lote, cab)
            r["lotes"].append(lote); r["usd"] = round(r["usd"] + usd, 4); r["falhas"] += f; gasto += usd; cobrados += k; brutas += b
            print(f"{m}: lote {lote} US$ {usd:.4f}, {len(b)} correções, falhas {f}; até aqui US$ {gasto:.4f}", flush=True)
            if f and not k:
                print("nenhum pedido deu certo: parei", flush=True); break
        r["correcoes"], r["recusadas"] = conferir(brutas, textos)
        print(f"{m}: {len(r['correcoes'])} correções, {len(r['recusadas'])} recusadas, US$ {r['usd']}", flush=True)
    b64 = base64.b64encode(gzip.compress(json.dumps(final, ensure_ascii=False).encode())).decode()
    print("=== REVISAO-INICIO")   # o agente lê o resultado pelo log, porque não alcança os Artifacts
    print("\n".join(b64[i:i + 4000] for i in range(0, len(b64), 4000)))
    print("=== REVISAO-FIM", flush=True)


if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else ""
    if cmd == "do-log":
        linhas = [re.sub(r"^\S+Z ", "", x.rstrip("\n")) for x in sys.stdin]
        a, b = linhas.index("=== REVISAO-INICIO"), linhas.index("=== REVISAO-FIM")
        d = json.loads(gzip.decompress(base64.b64decode("".join(linhas[a + 1:b]))))
        Path(sys.argv[2]).write_text(json.dumps(d, ensure_ascii=False, indent=1), encoding="utf-8")
        print({m: (len(x["correcoes"]), x["usd"]) for m, x in d["modelos"].items()})
    elif cmd in ("ver", "rodar"):
        arq = PEDIDO.with_name("revisao_pedido_openai.json") if sys.argv[2:] == ["openai"] else PEDIDO
        pedido = json.loads(arq.read_text(encoding="utf-8"))
        if cmd == "rodar":
            rodar(pedido)
        else:
            for n, p in enumerate(pedacos(versiculos(pedido["trechos"]))):
                print(n, p[0][0], "a", p[-1][0], sum(len(e) + len(t) for _, e, t in p))
    else:
        sys.exit(__doc__)
