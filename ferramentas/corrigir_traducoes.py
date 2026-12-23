#!/usr/bin/env python3
"""Aplica as correções conferidas das traduções do Sola (confissões, comentários, Pais, leituras, família,
dicionário, temas e léxico) por cima dos textos de data/.

A lista fica em ferramentas/correcoes_traducoes.json, uma correção por linha:
  {"a": arquivo dentro de data/, "o": caminho até o texto (índices a partir de 0; nos comentários, o versículo),
   "de": trecho como está, "para": trecho corrigido}
O "de" tem de aparecer uma vez só no texto. Achou outro erro de tradução? Acrescente uma linha e rode:
  python3 ferramentas/corrigir_traducoes.py            # aplica (pode rodar de novo: o que já foi corrigido é pulado)
  python3 ferramentas/corrigir_traducoes.py --conferir # só mostra o que mudaria
Além da lista, duas regras valem para as coleções inteiras: no Easton, a data em "586 a.C." (e não "a.C. 586");
no Nave, o "with" que sobrou entre as referências vira "com". Rode de novo se uma etapa do tradutor/ regravar
algum desses arquivos. Depois, gerar_trilhas.py e gerar_paginas.py.
"""
import json
import re
import sys
from collections import defaultdict
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
DADOS = RAIZ / "data"
LISTA = RAIZ / "ferramentas" / "correcoes_traducoes.json"
FORMATOS = [dict(separators=(",", ":")), dict(), dict(indent=1), dict(indent=2), dict(indent=0)]


def ler(caminho):
    """O JSON e o jeito como foi gravado, para gravar de volta sem mexer no resto do arquivo."""
    bruto = caminho.read_text(encoding="utf-8")
    dados = json.loads(bruto)
    for f in FORMATOS:
        for fim in ("", "\n"):
            if json.dumps(dados, ensure_ascii=False, **f) + fim == bruto:
                return dados, f, fim
    raise SystemExit(f"{caminho}: formato de gravação desconhecido")


def lugar(dados, onde):
    """(objeto que guarda o texto, chave dentro dele)."""
    if isinstance(dados, dict) and onde in dados:
        return dados, onde
    partes = onde.split("/")
    # nomes de verbete podem ter barra: junta de novo o que sobrar no começo
    for p in partes[:-1]:
        dados = dados[int(p)] if isinstance(dados, list) else dados[p]
    fim = partes[-1]
    return dados, int(fim) if isinstance(dados, list) else fim


def trocar(texto, de, para):
    """O texto corrigido, o mesmo texto se já estava corrigido, ou None se o trecho não for encontrado."""
    if de in para and para in texto:
        return texto
    if texto.count(de) == 1:
        return texto.replace(de, para)
    if para in texto or not para:
        return texto
    return None


def datas(t):
    t = re.sub(r"(?<!\d )(?<!\d)\b([ad]\.C\.) ?(\d{1,4}(?:[-–]\d{1,4})?)(?![\d:]| ?[A-Z]{3}\b)", r"\2 \1", t)
    return re.sub(r"(\d [ad]\.C\.)\.(?!\.)", r"\1", t)


def com(t):
    return re.sub(r"\bwith\b", "com", t)


def em_tudo(o, f):
    if isinstance(o, str):
        return f(o)
    if isinstance(o, list):
        return [em_tudo(v, f) for v in o]
    if isinstance(o, dict):
        return {k: em_tudo(v, f) for k, v in o.items()}
    return o


def main():
    conferir = "--conferir" in sys.argv
    porarq = defaultdict(list)
    for x in json.loads(LISTA.read_text(encoding="utf-8")):
        porarq[x["a"]].append(x)
    regras = {str(p.relative_to(DADOS)): f for pasta, f in (("dictionary", datas), ("topics", com))
              for p in (DADOS / pasta / "pt").glob("[A-Z].json")}
    erros, feitas, arquivos = [], 0, 0
    for a in sorted(set(porarq) | set(regras)):
        dados, formato, fim = ler(DADOS / a)
        antes = json.dumps(dados, ensure_ascii=False)
        for x in porarq.get(a, []):
            o, k = lugar(dados, x["o"])
            novo = trocar(o[k], x["de"], x["para"])
            if novo is None:
                erros.append(f'{a} {x["o"]}: "{x["de"]}" não está lá (ou aparece mais de uma vez)')
            elif novo != o[k]:
                o[k] = novo
                feitas += 1
        if a in regras:
            dados = em_tudo(dados, regras[a])
        if json.dumps(dados, ensure_ascii=False) != antes:
            arquivos += 1
            if not conferir:
                (DADOS / a).write_text(json.dumps(dados, ensure_ascii=False, **formato) + fim, encoding="utf-8")
    print(f"{feitas} correções, {arquivos} arquivos" + (" mudariam" if conferir else " gravados"))
    if erros:
        raise SystemExit("\n".join(erros))


if __name__ == "__main__":
    main()
