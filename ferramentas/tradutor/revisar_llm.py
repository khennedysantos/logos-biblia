"""Revisa traduções já feitas dos comentários de Calvino pela Batch API da Anthropic (paga, metade do preço): manda o
inglês e o português de cada versículo e recebe só a lista de correções (trecho exato → trecho corrigido). Não altera
data/: as correções são lidas por gente e entram à mão em ferramentas/correcoes_traducoes.json.

Roda no GitHub Actions (.github/workflows/revisar-traducao.yml, secret ANTHROPIC_API_KEY), a partir do pedido em
ferramentas/tradutor/entradas/revisao_pedido.json:
  {"nome": "teste-joao", "modelos": {"claude-...": "medium"}, "trechos": ["JHN|1|1-5", "JHN|3"], "teto_usd": 0.3}
"modelos" diz o esforço de cada um; "LIVRO|cap" é o capítulo inteiro. Antes de mandar, conta os tokens (de graça) e
PARA se o pior caso (toda resposta no tamanho máximo) passar do "teto_usd". Um pedido com "lotes": {"modelo": "msgbatch_..."}
não manda nada: só espera e baixa o que já foi pago. Pedido vazio ({}) não faz nada.

uso:  python3 ferramentas/tradutor/revisar_llm.py ver       (os pedaços e o tamanho, sem gastar)
      ANTHROPIC_API_KEY=... python3 ferramentas/tradutor/revisar_llm.py rodar
      gh api repos/<dono>/<repo>/actions/jobs/<job>/logs | python3 ferramentas/tradutor/revisar_llm.py do-log <saida.json>"""
import base64, gzip, json, os, re, sys, time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from calvino_llm import http_json, http_texto   # noqa: E402

RAIZ = Path(__file__).resolve().parents[2]
CALVINO = RAIZ / "data" / "commentaries" / "calvin"
PEDIDO = Path(__file__).resolve().parent / "entradas" / "revisao_pedido.json"
API = "https://api.anthropic.com/v1/messages"
TAM = 20_000          # caracteres (inglês + português) por pedido
MAX_SAIDA = 12_000    # tokens por resposta, com o pensamento dentro
# US$ por milhão de tokens na Batch API (dez/2026): entrada, saída
PRECO = {"claude-sonnet-5-6": (1.0, 5.0), "claude-haiku-5-5": (0.05, 0.25)}

PROMPT = """Você é revisor de tradução. Recebe trechos do comentário de João Calvino (inglês da Calvin Translation Society, século XIX, domínio público) e a tradução automática deles em português do Brasil, publicada num site reformado de estudo bíblico. Compare frase a frase e devolva só as correções necessárias.

Corrija:
- Sentido errado, sujeito ou objeto trocado, negação perdida ou inventada, omissão, acréscimo; fala do adversário posta na boca de Calvino, ou o contrário.
- Inglês antigo e falso cognato mal entendidos: "nay" (mais ainda, ou melhor; não é "não"), "want" (falta), "suffer" (permitir), "conversation" (conduta), "meat" (alimento), "corn" (trigo), "let" (impedir), "prevent" (ir adiante de), "even" (isto é, justamente), "but" (somente), "pretend" (alegar), "intimate" (dar a entender), "peculiar" (próprio, especial), "exhibit" (apresentar, mostrar), "nothing less than" (tudo menos), "effrontery" (descaramento), "cognisance" (julgamento), "abandoned" (depravado), "professor" (quem professa a fé), "respect" (consideração, vista), "affections" (afetos), "ingenuous", "sensible" (dos sentidos), "impose on" (enganar).
- Frase que não se entende em português ou decalque que atrapalha a leitura; concordância, regência, conjugação, palavra inexistente ou em outra língua; mistura de tratamento na mesma fala.
- Termo teológico errado, nome próprio fora da forma portuguesa usual, referência bíblica diferente da do inglês.

Não mexa em:
- Escolha legítima de estilo ou sinônimo aceitável; o texto é elevado e continua assim. Não corrija por gosto e não invente erro para encher a lista.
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


def cabecalhos():
    k = os.environ.get("ANTHROPIC_API_KEY", "").strip()
    if not k:
        sys.exit("falta o secret ANTHROPIC_API_KEY no repositório")
    return {"x-api-key": k, "anthropic-version": "2023-06-01"}


def versiculos(trechos):
    """[(id, inglês, português)]; o comentário em bloco, repetido em vários versículos, vai uma vez só."""
    saida, vistos = [], set()
    for t in trechos:
        livro, cap, *faixa = t.split("|")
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


def rodar(ped):
    if not ped.get("modelos"):
        print("pedido vazio: nada a fazer"); return
    cab = cabecalhos()
    itens = versiculos(ped["trechos"]); textos = {i: (en, pt) for i, en, pt in itens}; peds = pedacos(itens)
    lotes = dict(ped.get("lotes") or {})
    if not lotes:
        pior = 0
        for m, esf in ped["modelos"].items():
            ent = sum(http_json(API + "/count_tokens", "POST", cab,
                                {k: v for k, v in corpo(m, esf, p).items() if k != "max_tokens"})["input_tokens"] for p in peds)
            custo = (ent * PRECO[m][0] + len(peds) * MAX_SAIDA * PRECO[m][1]) / 1e6
            pior += custo
            print(f"{m}: {len(peds)} pedidos, {ent:,} tokens de entrada, no máximo US$ {custo:.3f}", flush=True)
        if pior > ped["teto_usd"]:
            sys.exit(f"parei sem gastar: o pior caso é US$ {pior:.3f} e o teto é US$ {ped['teto_usd']}")
        for m, esf in ped["modelos"].items():
            reqs = [{"custom_id": f"p{n}", "params": corpo(m, esf, p)} for n, p in enumerate(peds)]
            # uma tentativa só: repetir um envio que deu erro de rede poderia cobrar duas vezes
            lotes[m] = http_json(API + "/batches", "POST", cab, {"requests": reqs}, tentativas=1)["id"]
            print(f"{m}: lote {lotes[m]}", flush=True)
    final = {"nome": ped.get("nome"), "trechos": ped["trechos"], "modelos": {}}
    for m, lote in lotes.items():
        while (info := http_json(f"{API}/batches/{lote}", cabecalhos=cab))["processing_status"] != "ended":
            print(f"  {m}: {info['request_counts']}", flush=True); time.sleep(60)
        ent = sai = 0; brutas, falhas = [], []
        for linha in filter(str.strip, http_texto(info["results_url"], cab).splitlines()):
            r = json.loads(linha); res = r["result"]
            if res["type"] != "succeeded":
                falhas.append([r["custom_id"], res["type"], json.dumps(res.get("error"))[:300]]); continue
            msg = res["message"]; ent += msg["usage"]["input_tokens"]; sai += msg["usage"]["output_tokens"]
            if msg["stop_reason"] != "end_turn":
                falhas.append([r["custom_id"], msg["stop_reason"]]); continue
            brutas += json.loads("".join(b["text"] for b in msg["content"] if b["type"] == "text"))["correcoes"]
        boas, ruins = conferir(brutas, textos)
        custo = (ent * PRECO[m][0] + sai * PRECO[m][1]) / 1e6
        final["modelos"][m] = {"lote": lote, "entrada": ent, "saida": sai, "usd": round(custo, 4), "falhas": falhas,
                               "correcoes": boas, "recusadas": ruins}
        car = sum(len(e) + len(p) for _, e, p in itens)
        print(f"{m}: {len(boas)} correções, {len(ruins)} recusadas, falhas {falhas}; {ent:,} + {sai:,} tokens = "
              f"US$ {custo:.4f} (US$ {custo / car * 1e6:.2f} por milhão de caracteres)", flush=True)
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
        pedido = json.loads(PEDIDO.read_text(encoding="utf-8"))
        if cmd == "rodar":
            rodar(pedido)
        else:
            for n, p in enumerate(pedacos(versiculos(pedido["trechos"]))):
                print(n, p[0][0], "a", p[-1][0], sum(len(e) + len(t) for _, e, t in p))
    else:
        sys.exit(__doc__)
