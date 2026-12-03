"""Motor da Muse Spark (Meta Model API, https://api.meta.ai/v1, formato Chat Completions) para os tradutores do Sola.

Tem a mesma assinatura do chamar() do gemini_calvino.py, para o gemini_pais.py trocar de motor com --motor muse: usa
as mesmas regras (gc.SISTEMA, o prompt da obra), o mesmo pedido em lote (JSON) e as mesmas checagens. A chave vem da
variável META_API_KEY (no GitHub Actions, o secret de mesmo nome); o modelo, de MUSE_MODELO (padrão muse-spark-1.3).
Os créditos foram ganhos pelo mantenedor em dez/2026; nada disso roda no site, só na tradução feita antes."""
import json, os, re, time, urllib.error, urllib.request
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parent))
import gemini_calvino as gc                               # noqa: E402

URL = os.environ.get("MUSE_URL", "https://api.meta.ai/v1").rstrip("/") + "/chat/completions"
MODELO = os.environ.get("MUSE_MODELO", "muse-spark-1.3")
PEDIDOS = {"muse": 0}
# o que a API recusou nesta execução (parâmetro que ela não aceita): não manda de novo
SEM = set()


def _pedir(corpo, chave):
    req = urllib.request.Request(URL, data=json.dumps(corpo).encode(), method="POST", headers={
        "Authorization": f"Bearer {chave}", "Content-Type": "application/json", "User-Agent": "sola-tradutor/1.0"})
    with urllib.request.urlopen(req, timeout=600) as r:
        return json.loads(r.read().decode())


def chamar(texto, chave, em_json=False, outro=False):
    """a tradução (texto) pelo modelo; erros passageiros esperam e repetem; chave inválida para tudo"""
    espera = 10
    for tentativa in range(8):
        corpo = {"model": MODELO, "temperature": 0.2,
                 "messages": [{"role": "system", "content": gc.SISTEMA}, {"role": "user", "content": texto}]}
        if "max_tokens" not in SEM:
            corpo["max_tokens"] = 32000
        if em_json and "response_format" not in SEM:
            corpo["response_format"] = {"type": "json_object"}
        try:
            dados = _pedir(corpo, chave)
        except urllib.error.HTTPError as e:
            msg = e.read().decode(errors="replace")[:400]
            if e.code in (401, 403):
                raise SystemExit(f"Muse: chave recusada ({e.code}): {msg}")
            if e.code == 400:
                mudou = False
                for campo in ("response_format", "max_tokens"):
                    if campo in msg and campo not in SEM:
                        SEM.add(campo); mudou = True
                        print(f"    Muse: a API não aceita {campo}; segue sem")
                if mudou:
                    continue
                print(f"    Muse: pedido recusado (400): {msg}")
                return None
            if e.code == 402 or (e.code != 429 and ("quota" in msg.lower() or "credit" in msg.lower())):
                raise gc.CotaDoDia(f"Muse {e.code}: {msg[:120]}")
            pausa = float(e.headers.get("Retry-After") or espera)
            print(f"    Muse: erro {e.code} ({msg[:100]}); espera {pausa:.0f}s")
            time.sleep(pausa); espera = min(espera * 2, 300)
            continue
        except (urllib.error.URLError, TimeoutError, ConnectionError) as e:
            print(f"    Muse: falha de rede ({e}); espera {espera}s")
            time.sleep(espera); espera = min(espera * 2, 300)
            continue
        PEDIDOS["muse"] += 1
        try:
            resposta = dados["choices"][0]["message"]["content"]
        except (KeyError, IndexError, TypeError):
            print(f"    Muse: resposta inesperada: {str(dados)[:300]}")
            return None
        if isinstance(resposta, list):                     # conteúdo em partes
            resposta = "".join(p.get("text", "") for p in resposta if isinstance(p, dict))
        resposta = (resposta or "").strip()
        resposta = re.sub(r"^```(?:json)?\s*|\s*```$", "", resposta)
        return resposta
    return None
