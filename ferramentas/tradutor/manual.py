"""Tradução "à mão" por um assistente de chat (dez/2026: a Muse, no app da Meta, de graça): o Sola prepara o lote,
o mantenedor cola no chat e traz a resposta de volta, e as seções aprovadas pelas mesmas checagens do Gemini ficam
guardadas em ferramentas/tradutor/entradas/traducoes_manuais.json.

Esse arquivo vale por cima do Gemini: o gemini_pais.py aplica as seções dele antes de calcular o que falta (o
workflow traduzir-gemini.yml o copia da main), então o Gemini não refaz o que veio à mão, e as duas traduções correm
em paralelo na mesma obra sem conflito. Cada seção guardada leva o hash do inglês: se o importador mudar o texto,
ela deixa de valer.

uso:
  python3 ferramentas/tradutor/manual.py lote <obra> [--tam 20000] [--saida arquivo.txt]
      o próximo lote (seções sem tradução, nem no data/ nem no arquivo manual), pronto para colar no chat
  python3 ferramentas/tradutor/manual.py todos <obra> <pasta> [--tam 40000]
      todos os lotes que faltam, numerados (lote-01.txt…), para levar ao chat de uma vez
  python3 ferramentas/tradutor/manual.py aplicar <resposta.json | pasta> [--corrigir "de=>para" ...]
      confere a resposta (marcadores [n], tamanho, inglês que sobrou) e guarda as seções aprovadas
  python3 ferramentas/tradutor/manual.py gravar
      põe as seções guardadas nos arquivos de data/pais e data/leituras (o gemini_pais.py faz o mesmo sozinho)"""
import argparse, hashlib, json, re, sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import gemini_pais as gp                                  # noqa: E402

RAIZ = Path(__file__).resolve().parents[2]
MANUAIS = RAIZ / "ferramentas" / "tradutor" / "entradas" / "traducoes_manuais.json"
INSTRUCAO_JSON = ("\n\nRESPOSTA: devolva SOMENTE um objeto JSON com exatamente as mesmas chaves do objeto abaixo, cada uma "
                  "com a tradução do texto dela. Nada antes nem depois do JSON.\n\n")


def hash_en(en):
    return hashlib.sha1(en.encode("utf-8")).hexdigest()[:12]


def ler_manuais():
    return gp.ler(MANUAIS, {})


def secoes(doc):
    for l in doc["livros"]:
        for c in l["caps"]:
            for s in c["secoes"]:
                yield f"{doc['id']}|{l['n']}|{c['n']}|{s['n']}", s


def aplicar_manuais(docs):
    """põe nas obras abertas as seções guardadas à mão (as que ainda não têm tradução e cujo inglês não mudou);
    devolve quantas entraram em cada obra"""
    manuais, feitas = ler_manuais(), {}
    for o, doc in docs.items():
        for uid, s in secoes(doc):
            m = manuais.get(uid)
            if m and not s.get("pt") and m.get("en") == hash_en(s["en"]):
                s["pt"] = m["pt"]
                feitas[o] = feitas.get(o, 0) + 1
    return feitas


def cmd_lote(a):
    doc = gp.ler(gp.arquivo(a.obra), None)
    if not doc:
        sys.exit(f"obra {a.obra} não encontrada em data/pais nem em data/leituras")
    manuais, lote, tam = ler_manuais(), {}, 0
    for uid, s in secoes(doc):
        if s.get("pt") or uid in manuais:
            continue
        if lote and tam + len(s["en"]) > a.tam:
            break
        lote[uid] = s["en"]
        tam += len(s["en"])
    if not lote:
        print("nada a traduzir nessa obra")
        return
    prompt = gp.PROMPTS.get(doc["id"], (gp.PROMPT_PAIS,))[0]
    texto = prompt + INSTRUCAO_JSON + json.dumps(lote, ensure_ascii=False, indent=1)
    saida = Path(a.saida or RAIZ / "trabalho" / "manual" / f"{doc['id']}-{next(iter(lote)).split('|', 1)[1].replace('|', '-')}.txt")
    saida.parent.mkdir(parents=True, exist_ok=True)
    saida.write_text(texto, encoding="utf-8")
    falta = sum(len(s["en"]) for uid, s in secoes(doc) if not s.get("pt") and uid not in manuais)
    print(f"{len(lote)} seções, {tam / 1e3:.1f} mil caracteres (de {falta / 1e3:.0f} mil que faltam) -> {saida}")


def cmd_todos(a):
    """todos os lotes que faltam de uma obra, numerados, numa pasta (para o mantenedor levar ao chat no ritmo dele)"""
    doc = gp.ler(gp.arquivo(a.obra), None)
    manuais, lotes, lote, tam = ler_manuais(), [], {}, 0
    for uid, s in secoes(doc):
        if s.get("pt") or uid in manuais or (a.livros and uid.split("|")[1] not in a.livros.split(",")):
            continue
        if lote and tam + len(s["en"]) > a.tam:
            lotes.append(lote); lote, tam = {}, 0
        lote[uid] = s["en"]; tam += len(s["en"])
    if lote:
        lotes.append(lote)
    pasta = Path(a.pasta); pasta.mkdir(parents=True, exist_ok=True)
    prompt = gp.PROMPTS.get(doc["id"], (gp.PROMPT_PAIS,))[0]
    for i, l in enumerate(lotes, 1):
        (pasta / f"{doc['id']}-lote-{i:02d}.txt").write_text(prompt + INSTRUCAO_JSON + json.dumps(l, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"{len(lotes)} lotes de até {a.tam / 1e3:.0f} mil caracteres -> {pasta}")


def cmd_aplicar(a):
    for arq in sorted(Path(a.resposta).glob("*.txt")) if Path(a.resposta).is_dir() else [Path(a.resposta)]:
        print(f"== {arq.name}")
        try:
            aplicar_um(arq, a)
        except (ValueError, json.JSONDecodeError) as e:
            print(f"  ! não consegui ler o JSON: {e}")


def aplicar_um(arq, a):
    resposta = arq.read_text(encoding="utf-8").strip()
    resposta = re.sub(r"^```(?:json)?\s*|\s*```$", "", resposta)
    dados = json.loads(resposta[resposta.find("{"):resposta.rfind("}") + 1])
    trocas = [x.split("=>", 1) for x in a.corrigir or []]
    docs, manuais, ok, recusadas = {}, ler_manuais(), 0, []
    for uid, pt in dados.items():
        obra = uid.split("|")[0]
        if obra not in docs:
            docs[obra] = gp.ler(gp.arquivo(obra), None) or {"id": obra, "livros": []}
        s = dict(secoes(docs[obra])).get(uid)
        if not s:
            recusadas.append((uid, "seção não existe"))
            continue
        for de, para in trocas:
            pt = pt.replace(de, para)
        prob = gp.validar_secao(s["en"], pt)
        if prob:
            recusadas.append((uid, "; ".join(prob)))
            continue
        manuais[uid] = {"pt": pt, "en": hash_en(s["en"])}
        ok += 1
    MANUAIS.write_text(json.dumps(manuais, ensure_ascii=False, indent=1, sort_keys=True), encoding="utf-8")
    print(f"{ok} seções guardadas, {len(recusadas)} recusadas; {len(manuais)} no arquivo manual")
    for uid, motivo in recusadas:
        print("  !", uid, motivo)


def cmd_gravar(_):
    obras = {uid.split("|")[0] for uid in ler_manuais()}
    docs = {o: gp.ler(gp.arquivo(o), None) for o in obras}
    docs = {o: d for o, d in docs.items() if d}
    feitas = aplicar_manuais(docs)
    for o, n in feitas.items():
        gp.arquivo(o).write_text(json.dumps(docs[o], ensure_ascii=False, indent=1), encoding="utf-8")
        print(f"{o}: {n} seções gravadas")
    if not feitas:
        print("nada novo para gravar")


def main():
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)
    p = sub.add_parser("lote"); p.add_argument("obra"); p.add_argument("--tam", type=int, default=20000); p.add_argument("--saida")
    p = sub.add_parser("todos"); p.add_argument("obra"); p.add_argument("pasta"); p.add_argument("--tam", type=int, default=40000)
    p.add_argument("--livros", help="só estes livros da obra (ex.: 4 ou 3,4)")
    p = sub.add_parser("aplicar"); p.add_argument("resposta"); p.add_argument("--corrigir", action="append")
    sub.add_parser("gravar")
    a = ap.parse_args()
    {"lote": cmd_lote, "todos": cmd_todos, "aplicar": cmd_aplicar, "gravar": cmd_gravar}[a.cmd](a)


if __name__ == "__main__":
    main()
