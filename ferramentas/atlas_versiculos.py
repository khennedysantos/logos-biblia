"""Todos os versículos de cada lugar do Atlas -> data/atlas/versiculos.json ({nome do lugar: [[LIVRO, cap, v], ...]}).

O data/places.json guarda só os 10 primeiros versículos de cada lugar (o app não precisa de mais); as páginas do Atlas
(/atlas/<lugar>/, ferramentas/paginas_atlas.py) mostram todos. Fonte: Bible Geocoding Data do openbible.info (CC BY),
o mesmo ancient.jsonl do atlas_openbible.py, baixado para ferramentas/fontes/openbible/ (fora do git). A numeração dos
versículos é a das Bíblias inglesas; a página leva ao capítulo quando o versículo não existe na Bíblia Livre.

uso: python3 ferramentas/atlas_versiculos.py   (depois: python3 ferramentas/gerar_paginas.py)"""
import json, urllib.request
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
URL = "https://raw.githubusercontent.com/openbibleinfo/Bible-Geocoding-Data/main/data/ancient.jsonl"
FONTE = RAIZ / "ferramentas" / "fontes" / "openbible" / "ancient.jsonl"
SAIDA = RAIZ / "data" / "atlas" / "versiculos.json"


def main():
    if not FONTE.exists():
        FONTE.parent.mkdir(parents=True, exist_ok=True)
        urllib.request.urlretrieve(URL, FONTE)
    lugares = {l["n"]: l for l in json.loads((RAIZ / "data" / "places.json").read_text(encoding="utf-8"))}
    livros = {b["id"] for b in json.loads((RAIZ / "data" / "books.json").read_text(encoding="utf-8"))["books"]}
    saida, faltam = {}, 0
    for linha in FONTE.read_text(encoding="utf-8").splitlines():
        o = json.loads(linha)
        nome = o.get("friendly_id")
        if nome not in lugares:
            continue
        refs = []
        for v in o.get("verses", []):
            livro, cv = v["usx"].split(" ")
            c, n = cv.split(":")
            if livro in livros and [livro, int(c), int(n)] not in refs:
                refs.append([livro, int(c), int(n)])
        if len(refs) != lugares[nome]["tot"]:
            faltam += 1
        saida[nome] = refs
    SAIDA.parent.mkdir(exist_ok=True)
    SAIDA.write_text("{\n" + ",\n".join(f"{json.dumps(k, ensure_ascii=False)}:{json.dumps(v, separators=(',', ':'))}"
                                         for k, v in sorted(saida.items())) + "\n}\n", encoding="utf-8")
    print(f"{len(saida)} lugares, {sum(len(v) for v in saida.values())} versículos -> {SAIDA.relative_to(RAIZ)}"
          + (f" ({faltam} com total diferente do places.json)" if faltam else ""))


if __name__ == "__main__":
    main()
