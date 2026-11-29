"""Traduz pelo Gemini (cota gratuita) o devocional de Spurgeon das leituras em família (data/familia/spurgeon.json,
importado por ferramentas/devocionais.py): primeiro os títulos dos dias que faltam, em lotes de 40 (num pedido só, com os
366, voltava vazio), depois os comentários, em lotes de até ~24 mil caracteres por pedido (o mesmo esquema do
gemini_pais.py e do gemini_calvino.py). Os pronomes de Deus que o modelo copia com maiúscula do inglês ("Ele", "Sua",
"Nele" no meio da frase) passam para minúscula em todos os dias já traduzidos (`minusculas`); "Tu/Te/Teu" da oração
ficam como estão.

A ordem começa no dia de hoje e segue o calendário, para que os próximos dias fiquem prontos primeiro. O versículo do
dia não é traduzido: vem da Bíblia Livre. Cada comentário precisa manter o mesmo número de parágrafos, o tamanho perto
do original e nada de inglês sobrando; senão vai sozinho mais duas vezes e, falhando sempre, fica na lista de recusados
(ferramentas/tradutor/entradas/gemini_familia_feitos.json).

uso:  GEMINI_API_KEY=... python3 ferramentas/tradutor/gemini_familia.py [--minutos 60]
      python3 ferramentas/tradutor/gemini_familia.py --situacao
Roda no GitHub Actions (.github/workflows/traduzir-gemini.yml), antes dos Pais e do Calvino."""
import argparse, datetime, json, os, re, sys, time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import gemini_calvino as gc                               # noqa: E402

RAIZ = Path(__file__).resolve().parents[2]
ARQ = RAIZ / "data" / "familia" / "spurgeon.json"
FEITOS = Path(__file__).resolve().parent / "entradas" / "gemini_familia_feitos.json"

PROMPT_FAMILIA = """Você é um tradutor de clássicos evangélicos, traduzindo para o português brasileiro natural, caloroso e fiel o devocional "Faith's Checkbook" (1888) de C. H. Spurgeon: para cada dia, uma promessa da Bíblia e um comentário curto, para ser lido em voz alta em família.

Regras inegociáveis:

1. FIDELIDADE E INTEGRIDADE: traduza tudo, frase por frase, sem resumir, sem omitir nem acrescentar. Mantenha o tom pastoral, direto e afetuoso de Spurgeon, as exclamações e as perguntas, e a mesma divisão em parágrafos.

2. LINGUAGEM: português de hoje, claro para crianças e adultos, sem arcaísmos desnecessários; use "nós" e "você(s)" quando Spurgeon fala ao leitor ("Let us" = "vamos", "devemos"; "you" = "você"). Quando ele fala com Deus em oração, use "Tu", "Te", "Teu" com maiúscula. Os pronomes de 3ª pessoa para Deus e Cristo ficam em minúscula ("ele", "seu"), mesmo quando o inglês escreve "He", "His".

3. CITAÇÕES BÍBLICAS: traduza as citações a partir das palavras do inglês que está no texto (King James). NUNCA substitua por versões prontas com direitos (Almeida Revista e Atualizada, NAA, NVI, NVT, NTLH).

4. NOMES: use a forma portuguesa usual dos nomes bíblicos (Jacó, Josué, Moisés, Davi, Isaías, Jeremias, Paulo, Tiago).

5. FORMATO: texto puro, sem Markdown (nada de ** ou #), parágrafos separados por linha em branco, aspas curvas (“ ”) e travessão (—). Responda SOMENTE com a tradução, sem notas nem comentários."""

RE_INGLES = re.compile(r"\b(the|of|and|his|he|will|shall|thy|thou)\b", re.I)

INSTRUCAO_TITULOS = ("Traduza para o português os títulos do objeto JSON abaixo (são os títulos curtos de cada dia de um "
                     "devocional de Spurgeon; em caixa normal: maiúscula só no começo e nos nomes próprios). Responda "
                     "SOMENTE com um objeto JSON com exatamente as mesmas chaves.\n\n")


def ler(p, padrao):
    try:
        return json.loads(Path(p).read_text(encoding="utf-8"))
    except FileNotFoundError:
        return padrao


def validar(en, pt):
    prob = gc.validar(en, pt)
    if pt and len([p for p in pt.split("\n\n") if p.strip()]) != len([p for p in en.split("\n\n") if p.strip()]):
        prob.append("número de parágrafos diferente do inglês")
    return prob


# pronome com maiúscula depois de letra minúscula, vírgula, ponto e vírgula, dois-pontos ou travessão = meio da frase;
# "O", "A" e "Se" só quando vêm antes de palavra em minúscula ("se O abandonassem", "Ele Se comprometeu")
RE_PRONOME = re.compile(r"(?<=[a-zà-ÿ,;:—] )(?:(Ele|Seu|Sua|Seus|Suas|Dele|Nele|Lhe|Lhes|Si)\b|(O|A|Se)(?= [a-zà-ÿ]))")
RE_ENCLITICO = re.compile(r"(?<=[a-zà-ÿ])-(Lo|La|Los|Las|O|A|Lhe|Lhes|No|Na)\b")


def minusculas(texto):
    texto = RE_PRONOME.sub(lambda m: m.group(0).lower(), texto)
    return RE_ENCLITICO.sub(lambda m: m.group(0).lower(), texto)


def a_partir_de_hoje(dias):
    hoje = datetime.date.today().strftime("%m-%d")
    return sorted(dias, key=lambda d: (d["d"] < hoje, d["d"]))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--minutos", type=float, default=60)
    ap.add_argument("--situacao", action="store_true")
    a = ap.parse_args()
    gc.SISTEMA = PROMPT_FAMILIA
    doc = ler(ARQ, None)
    if not doc:
        return print("sem data/familia/spurgeon.json")
    feitos = ler(FEITOS, {"recusados": {}})
    faltam = [d for d in a_partir_de_hoje(doc["dias"]) if not d.get("pt") and d["d"] not in feitos["recusados"]]
    sem_titulo = [d for d in doc["dias"] if not d.get("titulo")]
    print(f"Spurgeon (em família): {366 - len(faltam)} de 366 dias feitos ou recusados; faltam {len(faltam)} "
          f"({sum(len(d['en']) for d in faltam) / 1e3:.0f} mil caracteres)")
    if a.situacao or not faltam and not sem_titulo:
        return
    chave = os.environ.get("GEMINI_API_KEY", "").strip()
    if not chave:
        sys.exit("falta a variável GEMINI_API_KEY")
    fim, agora = time.time() + a.minutos * 60, 0

    def gravar():
        ARQ.write_text(json.dumps(doc, ensure_ascii=False, indent=1), encoding="utf-8")
        FEITOS.write_text(json.dumps(feitos, ensure_ascii=False, indent=0), encoding="utf-8")

    try:
        for d in doc["dias"]:
            for campo in ("pt", "titulo"):
                if d.get(campo):
                    d[campo] = minusculas(d[campo])
        for k in range(0, len(sem_titulo), 40):
            parte = sem_titulo[k:k + 40]
            resposta = gc.chamar(INSTRUCAO_TITULOS + json.dumps({d["d"]: d["titulo_en"] for d in parte},
                                                                ensure_ascii=False, indent=0), chave, em_json=True)
            try:
                dados = json.loads(resposta or "{}")
            except json.JSONDecodeError:
                dados = {}
            for d in parte:
                t = dados.get(d["d"]) if isinstance(dados, dict) else None
                if isinstance(t, str) and t.strip() and not RE_INGLES.search(t):
                    d["titulo"] = minusculas(t.strip().rstrip("."))
            print(f"  títulos {parte[0]['d']}…{parte[-1]['d']}: {sum(1 for d in parte if d.get('titulo'))} de {len(parte)}")
            gravar()
        i = 0
        while i < len(faltam) and time.time() < fim:
            lote, tam = [], 0
            while i < len(faltam) and (not lote or tam + len(faltam[i]["en"]) <= gc.LOTE):
                lote.append(faltam[i]); tam += len(faltam[i]["en"]); i += 1
            certos = {}
            if len(lote) > 1:
                resposta = gc.chamar(gc.INSTRUCAO_LOTE + json.dumps({d["d"]: d["en"] for d in lote}, ensure_ascii=False,
                                                                    indent=0), chave, em_json=True)
                try:
                    dados = json.loads(resposta or "{}")
                except json.JSONDecodeError:
                    dados = {}
                for d in lote:
                    pt = dados.get(d["d"]) if isinstance(dados, dict) else None
                    if isinstance(pt, str) and not validar(d["en"], gc.corrigir(pt.strip())):
                        certos[d["d"]] = minusculas(gc.corrigir(pt.strip()))
            for d in lote:
                pt, motivos = certos.get(d["d"]), []
                tentativa = 0
                while not pt and tentativa < 2:
                    pt = gc.chamar(d["en"], chave, outro=(tentativa == 1))
                    pt = minusculas(gc.corrigir(pt.strip())) if pt else pt
                    motivos = validar(d["en"], pt)
                    if motivos:
                        pt = None
                    tentativa += 1
                if pt:
                    d["pt"] = pt
                    print(f"  {d['d']}: ok ({len(d['en'])} → {len(pt)} caracteres)")
                else:
                    feitos["recusados"][d["d"]] = motivos
                    print(f"  {d['d']}: recusado ({'; '.join(motivos)})")
                agora += 1
            gravar()
    except gc.CotaDoDia as e:
        print(f"cota do dia esgotada ({e}); continua amanhã")
    finally:
        gravar()
    print(f"nesta execução: {agora} dias em {sum(gc.PEDIDOS.values())} pedidos {gc.PEDIDOS}; "
          f"recusados até agora: {len(feitos['recusados'])}")


if __name__ == "__main__":
    main()
