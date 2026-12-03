"""Traduz pelo Claude Haiku 5.5 na Batch API da Anthropic (paga, metade do preço) os versículos de Calvino que o
Gemini ainda não fez, com as MESMAS regras (PROMPT_SISTEMA do calvino_llm.py) e as MESMAS checagens (validar e
corrigir do gemini_calvino.py). Nasceu em dez/2026 para acabar os Salmos antes do Natal, com um crédito pequeno
(~US$ 0,89) do mantenedor: por isso o "amostra" mede o custo real por caractere antes de mandar o resto.

Não grava direto em data/: o resultado fica em trabalho/haiku_calvino_saida.json ({"PSA|23|1": português}) e o
"aplicar" o põe em data/commentaries/calvin/pt/<LIVRO>/<cap>.json, junto com a lista entradas/haiku_calvino_feitos.json,
que o gemini_calvino.py lê para não traduzir de novo o que o Haiku já fez.

uso:  ANTHROPIC_API_KEY=... python3 ferramentas/tradutor/haiku_calvino.py amostra --n 20 [--feitos <gemini_calvino_feitos.json>]
      ANTHROPIC_API_KEY=... python3 ferramentas/tradutor/haiku_calvino.py enviar --livros PSA [--max-car 3000000]
      ANTHROPIC_API_KEY=... python3 ferramentas/tradutor/haiku_calvino.py baixar        (espera o lote acabar e valida)
      python3 ferramentas/tradutor/haiku_calvino.py aplicar
--feitos: a lista do Gemini (do branch traducao-gemini-calvino), para não pagar pelo que ele já traduziu."""
import argparse, json, os, sys, time, urllib.request
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from calvino_llm import PROMPT_SISTEMA, http_json, http_texto, pos_processar   # noqa: E402
from gemini_calvino import validar, corrigir, pedacos, unidades, ler, gravar     # noqa: E402

RAIZ = Path(__file__).resolve().parents[2]
CALVINO = RAIZ / "data" / "commentaries" / "calvin"
TRAB = RAIZ / "trabalho"
ESTADO = TRAB / "haiku_calvino_lote.json"
SAIDA = TRAB / "haiku_calvino_saida.json"
FEITOS_HAIKU = Path(__file__).resolve().parent / "entradas" / "haiku_calvino_feitos.json"
MODELO = "claude-haiku-5-5"
API = "https://api.anthropic.com/v1/messages/batches"
# preço da Batch API (dez/2026, por milhão de tokens): metade do normal; cache: escrita 1,25x e leitura 0,1x da entrada
PRECO = {"entrada": 0.05, "saida": 0.25, "cache_escrita": 0.0625, "cache_leitura": 0.005}


def chave():
    k = os.environ.get("ANTHROPIC_API_KEY", "").strip()
    if not k:
        sys.exit("falta a variável ANTHROPIC_API_KEY")
    return {"x-api-key": k, "anthropic-version": "2023-06-01"}


def cid(uid, i):
    return uid.replace("|", "_") + f"_{i}"


def corpo(texto):
    return {"model": MODELO, "max_tokens": max(8192, min(32000, int(len(texto) * 0.6) + 4096)),
            "thinking": {"type": "disabled"}, "output_config": {"effort": "low"},
            "system": [{"type": "text", "text": PROMPT_SISTEMA, "cache_control": {"type": "ephemeral"}}],
            "messages": [{"role": "user", "content": texto}]}


def pendentes(livros, feitos_gemini):
    ja = set(ler(feitos_gemini, {"feitos": []})["feitos"]) if feitos_gemini else set()
    ja |= set(ler(FEITOS_HAIKU, []))
    ja |= set(ler(SAIDA, {}))
    return [u for u in unidades(livros) if f"{u[0]}|{u[1]}|{u[2]}" not in ja and u[3].strip()]


def mandar(itens):
    reqs, mapa = [], {}
    for livro, c, v, en in itens:
        uid = f"{livro}|{c}|{v}"
        partes = pedacos(en)
        mapa[uid] = len(partes)
        reqs += [{"custom_id": cid(uid, i), "params": corpo(p)} for i, p in enumerate(partes)]
    r = http_json(API, metodo="POST", cabecalhos=chave(), corpo={"requests": reqs})
    gravar(ESTADO, {"id": r["id"], "mapa": mapa, "car": sum(len(u[3]) for u in itens)}, compacto=False)
    print(f"lote {r['id']}: {len(itens)} versículos em {len(reqs)} pedidos, {sum(len(u[3]) for u in itens):,} caracteres")


def cmd_amostra(a):
    pend = pendentes(a.livros.split(","), a.feitos)
    passo = max(1, len(pend) // a.n)
    mandar(pend[::passo][:a.n])


def cmd_enviar(a):
    pend, escolhidos, car = pendentes(a.livros.split(","), a.feitos), [], 0
    for u in pend:
        if car + len(u[3]) > a.max_car:
            break
        escolhidos.append(u); car += len(u[3])
    mandar(escolhidos)


def cmd_baixar(_a):
    est = ler(ESTADO, None) or sys.exit("nenhum lote enviado")
    while True:
        info = http_json(f"{API}/{est['id']}", cabecalhos=chave())
        if info.get("processing_status") == "ended":
            break
        print(f"  {info.get('processing_status')} {info.get('request_counts')}", flush=True)
        time.sleep(30)
    bruto = http_texto(info.get("results_url") or f"{API}/{est['id']}/results", chave())
    partes, uso, falhas = {}, {"entrada": 0, "saida": 0, "cache_escrita": 0, "cache_leitura": 0}, 0
    for linha in filter(str.strip, bruto.splitlines()):
        obj = json.loads(linha)
        res = obj.get("result", {})
        if res.get("type") != "succeeded" or res["message"].get("stop_reason") == "max_tokens":
            falhas += 1
            continue
        msg = res["message"]
        u = msg.get("usage", {})
        uso["entrada"] += u.get("input_tokens", 0); uso["saida"] += u.get("output_tokens", 0)
        uso["cache_escrita"] += u.get("cache_creation_input_tokens", 0); uso["cache_leitura"] += u.get("cache_read_input_tokens", 0)
        partes[obj["custom_id"]] = "".join(b.get("text", "") for b in msg["content"] if b.get("type") == "text")
    saida, recusados = ler(SAIDA, {}), {}
    for uid, n in est["mapa"].items():
        livro, c, v = uid.split("|")
        en = ler(CALVINO / livro / f"{c}.json", {})[v]
        blocos = pedacos(en)
        pts = [partes.get(cid(uid, i)) for i in range(n)]
        if None in pts:
            recusados[uid] = ["sem resposta"]; continue
        pts = [corrigir(pos_processar(p)) for p in pts]
        motivos = sum((validar(b, p) for b, p in zip(blocos, pts)), [])
        if motivos:
            recusados[uid] = motivos
        else:
            saida[uid] = "\n\n".join(pts)
    gravar(SAIDA, saida, compacto=False)
    custo = sum(uso[k] * PRECO[k] for k in uso) / 1e6
    print(f"aceitos {len(est['mapa']) - len(recusados)} de {len(est['mapa'])}; falhas da API {falhas}; recusados {recusados}")
    print(f"tokens {uso}; custo ≈ US$ {custo:.4f} para {est['car']:,} caracteres "
          f"(US$ {custo / est['car'] * 1e6:.3f} por milhão de caracteres)")


def cmd_aplicar(_a):
    saida, feitos = ler(SAIDA, {}), set(ler(FEITOS_HAIKU, []))
    for uid, pt in saida.items():
        livro, c, v = uid.split("|")
        arq = CALVINO / "pt" / livro / f"{c}.json"
        dados = ler(arq, {})
        dados[v] = pt; dados["__pt"] = True
        gravar(arq, dados)
        feitos.add(uid)
    gravar(FEITOS_HAIKU, sorted(feitos), compacto=False)
    print(f"{len(saida)} versículos aplicados em pt/")


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)
    for nome in ("amostra", "enviar", "baixar", "aplicar"):
        p = sub.add_parser(nome)
        p.add_argument("--livros", default="PSA")
        p.add_argument("--feitos", default="")
        p.add_argument("--n", type=int, default=20)
        p.add_argument("--max-car", type=int, default=3_000_000)
    a = ap.parse_args()
    {"amostra": cmd_amostra, "enviar": cmd_enviar, "baixar": cmd_baixar, "aplicar": cmd_aplicar}[a.cmd](a)
