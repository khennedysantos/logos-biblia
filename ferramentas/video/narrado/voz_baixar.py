"""Tira do log do workflow voz.yml os mp3 em base64 e grava em entrada/<ep>/voz.mp3 (o agente não alcança os Artifacts).

    gh api repos/<dono>/<repo>/actions/jobs/<job>/logs | python3 ferramentas/video/narrado/voz_baixar.py
"""
import base64, hashlib, re, sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
ep, sha, partes = None, None, []
for linha in sys.stdin:
    linha = re.sub(r"^\S+Z ", "", linha.rstrip("\n"))   # o log começa cada linha com a hora
    m = re.match(r"=== VOZ-INICIO (\S+) (\w+)", linha)
    if m:
        ep, sha, partes = m.group(1), m.group(2), []
    elif linha.startswith("=== VOZ-FIM") and ep:
        dados = base64.b64decode("".join(partes))
        ok = hashlib.sha1(dados).hexdigest() == sha
        destino = AQUI / "entrada" / (ep + ".mp3" if "/" in ep else f"{ep}/voz.mp3")
        if ok:
            destino.parent.mkdir(parents=True, exist_ok=True)
            destino.write_bytes(dados)
        print(f"{ep}: {len(dados) // 1024} KB {'ok' if ok else 'HASH ERRADO, não gravado'}")
        ep = None
    elif ep:
        partes.append(linha.strip())
