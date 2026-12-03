"""Traduz pelo Claude Haiku 5.5 na Batch API (paga, metade do preço; ~US$ 0,12 por milhão de caracteres medido em dez/2026)
as obras dos Pais da Igreja em data/pais/<obra>.json que ainda não têm "pt": os títulos (dos capítulos, das seções das
obras curtas e os resumos dos livros), num pedido por obra, e cada seção num pedido. As regras são as do
gemini_pais.py, generalizadas para qualquer obra (PROMPT), e a checagem é a mesma (validar_secao: tamanho, marcadores
[n] iguais aos do inglês, nada de inglês sobrando nem de Markdown). O que falha fica sem "pt" e volta na próxima rodada
(ou no gemini_pais.py, de graça).

uso:  ANTHROPIC_API_KEY=... python3 ferramentas/tradutor/haiku_pais.py enviar --obras diogneto,didaque [--lembrete]
      ANTHROPIC_API_KEY=... python3 ferramentas/tradutor/haiku_pais.py baixar     (espera o lote, valida e grava em data/pais/)"""
import argparse, json, re, sys, time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from calvino_llm import http_json, http_texto, pos_processar        # noqa: E402
from gemini_pais import PAIS, validar_secao                         # noqa: E402
from haiku_calvino import API, MODELO, PRECO, chave                  # noqa: E402
import gemini_calvino as gc                                          # noqa: E402

RAIZ = Path(__file__).resolve().parents[2]
ESTADO = RAIZ / "trabalho" / "haiku_pais_lote.json"

PROMPT = """Você é um tradutor erudito de patrística, traduzindo para o português brasileiro culto, natural e fiel as obras dos Pais da Igreja a partir de traduções inglesas do século XIX em domínio público (Ante-Nicene Fathers e Nicene and Post-Nicene Fathers). A obra agora é: {obra}.

Regras inegociáveis:

1. FIDELIDADE E INTEGRIDADE: traduza tudo, frase por frase, sem resumir, sem omitir nem acrescentar. Mantenha o tom, as perguntas retóricas, as repetições e as antíteses do autor, e a mesma divisão em parágrafos. Números de versículo ou de parágrafo no começo das frases ("1.", "2.") ficam onde estão.

2. TRATAMENTO: quando o autor fala com Deus ("Thou", "Thee", "Thy"), use "Tu", "Te", "Ti", "Teu", "Tua" com maiúscula. Quando fala com uma pessoa ("thou", "thee", "ye", "you"), use "tu" ou "vós" em minúscula, com os verbos concordando. Pronomes que se referem a Deus ou a Cristo na 3ª pessoa ficam em minúscula ("ele", "seu"), mesmo que o inglês use He/His com maiúscula.

3. CITAÇÕES BÍBLICAS: traduza as citações a partir das palavras do inglês que está no texto. NUNCA substitua por versões prontas com direitos (Almeida Revista e Atualizada, NAA, NVI, NVT, NTLH).

4. MARCADORES DE CITAÇÃO: o texto tem marcadores como [1], [2] logo depois da citação bíblica a que se referem. Mantenha TODOS os marcadores, com os mesmos números, colados logo depois das palavras correspondentes na tradução. Não crie marcadores novos nem tire nenhum.

5. TERMOS E NOMES: preserve intactas as palavras e frases em latim ou grego. Use a forma portuguesa usual dos nomes próprios (Agostinho, Atanásio, Diogneto, Laurêncio, Marcelino, Pelágio, Pedro, Paulo, Moisés, Isaías; gregos, judeus, epicureus, platônicos, gnósticos, maniqueus, pelagianos). "The Word" (o Logos) é "o Verbo"; "grace" é "graça"; "righteousness" e "justification" são "justiça" e "justificação"; "Eucharist" é "Eucaristia".

6. FORMATO: texto puro, sem Markdown (nada de ** ou #), parágrafos separados por linha em branco, aspas curvas (“ ”) e travessão (—). Responda SOMENTE com a tradução, sem notas nem comentários."""

TITULOS = ("Traduza para o português os títulos do objeto JSON abaixo (títulos de capítulos e resumos; use maiúscula só no "
           "começo e nos nomes próprios; pronomes que se referem a Deus ou a Cristo ficam em minúscula, mesmo que o inglês "
           "escreva He/His; mantenha a mesma pontuação interna). Responda SOMENTE com um objeto JSON com exatamente as "
           "mesmas chaves, sem cercas de código.\n\n")


def corpo(obra, texto):
    return {"model": MODELO, "max_tokens": max(8192, min(32000, int(len(texto) * 0.6) + 4096)),
            "thinking": {"type": "disabled"}, "output_config": {"effort": "low"},
            "system": [{"type": "text", "text": PROMPT.format(obra=obra), "cache_control": {"type": "ephemeral"}}],
            "messages": [{"role": "user", "content": texto}]}


def cmd_enviar(a):
    reqs, mapa = [], {}
    for o in a.obras.split(","):
        d = json.loads((PAIS / f"{o}.json").read_text(encoding="utf-8"))
        nome = f"{d['titulo']} ({d['autor']}, {d['ano']})"
        tit = {}
        for l in d["livros"]:
            if l.get("resumo_en") and not l.get("resumo"):
                tit[f"L{l['n']}"] = l["resumo_en"]
            for c in l["caps"]:
                if not c.get("titulo"):
                    tit[f"C{l['n']}.{c['n']}"] = c["titulo_en"]
                for s in c["secoes"]:
                    if s.get("titulo_en") and not s.get("titulo"):
                        tit[f"S{l['n']}.{c['n']}.{s['n']}"] = s["titulo_en"]
                    if not s.get("pt"):
                        cid = f"{o}__{l['n']}_{c['n']}_{s['n']}"
                        mapa[cid] = [o, l["n"], c["n"], s["n"]]
                        texto = s["en"]
                        marcas = re.findall(r"\[\d+\]", texto)
                        if a.lembrete and marcas:       # 2ª rodada: o modelo tinha perdido marcadores
                            texto = (f"ATENÇÃO: este texto tem os marcadores {', '.join(marcas)}. Cada um deve aparecer exatamente "
                                     f"uma vez na tradução, colado logo depois das mesmas palavras do original.\n\n{texto}")
                        reqs.append({"custom_id": cid, "params": corpo(nome, texto)})
        if tit:
            mapa[f"{o}__titulos"] = [o]
            reqs.append({"custom_id": f"{o}__titulos", "params": corpo(nome, TITULOS + json.dumps(tit, ensure_ascii=False, indent=0))})
    r = http_json(API, metodo="POST", cabecalhos=chave(), corpo={"requests": reqs})
    ESTADO.parent.mkdir(exist_ok=True)
    ESTADO.write_text(json.dumps({"id": r["id"], "mapa": mapa}, ensure_ascii=False), encoding="utf-8")
    print(f"lote {r['id']}: {len(reqs)} pedidos")


def cmd_baixar(_a):
    est = json.loads(ESTADO.read_text(encoding="utf-8"))
    while True:
        info = http_json(f"{API}/{est['id']}", cabecalhos=chave())
        if info.get("processing_status") == "ended":
            break
        print(f"  {info.get('processing_status')} {info.get('request_counts')}", flush=True)
        time.sleep(30)
    res, uso = {}, {"entrada": 0, "saida": 0, "cache_escrita": 0, "cache_leitura": 0}
    for linha in filter(str.strip, http_texto(info.get("results_url") or f"{API}/{est['id']}/results", chave()).splitlines()):
        obj = json.loads(linha)
        r = obj.get("result", {})
        if r.get("type") != "succeeded" or r["message"].get("stop_reason") == "max_tokens":
            continue
        u = r["message"].get("usage", {})
        uso["entrada"] += u.get("input_tokens", 0); uso["saida"] += u.get("output_tokens", 0)
        uso["cache_escrita"] += u.get("cache_creation_input_tokens", 0); uso["cache_leitura"] += u.get("cache_read_input_tokens", 0)
        res[obj["custom_id"]] = "".join(b.get("text", "") for b in r["message"]["content"] if b.get("type") == "text")
    docs, ok, recusados = {}, 0, {}
    for cid, chave_m in est["mapa"].items():
        o = chave_m[0]
        d = docs.setdefault(o, json.loads((PAIS / f"{o}.json").read_text(encoding="utf-8")))
        if cid not in res:
            recusados[cid] = ["sem resposta"]; continue
        if cid.endswith("__titulos"):
            try:
                tit = json.loads(re.sub(r"^```(?:json)?|```$", "", res[cid].strip()).strip())
            except json.JSONDecodeError:
                recusados[cid] = ["JSON dos títulos"]; continue
            for l in d["livros"]:
                if f"L{l['n']}" in tit:
                    l["resumo"] = tit[f"L{l['n']}"].strip()
                for c in l["caps"]:
                    if f"C{l['n']}.{c['n']}" in tit:
                        c["titulo"] = tit[f"C{l['n']}.{c['n']}"].strip().rstrip(".")
                    for s in c["secoes"]:
                        if f"S{l['n']}.{c['n']}.{s['n']}" in tit:
                            s["titulo"] = tit[f"S{l['n']}.{c['n']}.{s['n']}"].strip().rstrip(".")
            continue
        _, ln, cn, sn = chave_m
        sec = next(s for l in d["livros"] if l["n"] == ln for c in l["caps"] if c["n"] == cn for s in c["secoes"] if s["n"] == sn)
        pt = gc.corrigir(pos_processar(res[cid]))
        motivos = validar_secao(sec["en"], pt)
        if motivos:
            recusados[cid] = motivos
        else:
            sec["pt"] = pt; ok += 1
    for o, d in docs.items():
        (PAIS / f"{o}.json").write_text(json.dumps(d, ensure_ascii=False, indent=1), encoding="utf-8")
    custo = sum(uso[k] * PRECO[k] for k in uso) / 1e6
    print(f"seções aceitas {ok}; recusadas {len(recusados)}: {recusados}")
    print(f"tokens {uso}; custo ≈ US$ {custo:.4f}")


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)
    for nome in ("enviar", "baixar"):
        p = sub.add_parser(nome)
        p.add_argument("--obras", default="diogneto,didaque,atanasio-encarnacao,agostinho-enquiridio,agostinho-espirito-letra")
        p.add_argument("--lembrete", action="store_true", help="lembra no pedido quais marcadores [n] o texto tem")
    a = ap.parse_args()
    {"enviar": cmd_enviar, "baixar": cmd_baixar}[a.cmd](a)
