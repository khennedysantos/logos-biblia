"""Traduz um livro da sala de leitura (data/livros/<id>.json) pela Batch API da OpenAI, um capítulo por pedido.

Paga, com o crédito do mantenedor: só com autorização dele para cada gasto. Roda no GitHub Actions
(traduzir-livro-openai.yml, secret OPENAI_API_KEY) quando um branch do agente muda ferramentas/tradutor/entradas/livro_pedido.json:
  {"livro": "o-peregrino", "modelo": "gpt-6.2-sol", "esforco": "low", "caps": [1, 2], "teto_usd": 0.3}
O pedido inteiro só vai se o pior caso (toda resposta no tamanho máximo) couber no "teto_usd". Com "lotes": ["batch_..."] não manda
nada: só baixa o que já foi pago. Pedido vazio ({}) não faz nada; esvazie-o num commit assim que a execução começar. A tradução
sai no log e nada é gravado no repositório por lá.

uso:  python3 ferramentas/tradutor/livro_openai.py ver        (o tamanho e o pior caso, sem gastar)
      OPENAI_API_KEY=... python3 ferramentas/tradutor/livro_openai.py rodar
      gh api repos/<dono>/<repo>/actions/jobs/<job>/logs | python3 ferramentas/tradutor/livro_openai.py do-log <saida.json>
      python3 ferramentas/tradutor/livro_openai.py aplicar <saida.json>     (confere e grava em data/livros/)"""
import base64, gzip, json, re, sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from calvino_llm import http_json, upload_multipart_openai           # noqa: E402
from revisar_llm import OPENAI, PRECO, cabecalhos, chave, respostas  # noqa: E402

RAIZ = Path(__file__).resolve().parents[2]
PEDIDO = Path(__file__).resolve().parent / "entradas" / "livro_pedido.json"

PROMPTS = {"o-peregrino": """Você é tradutor literário. Traduza para o português do Brasil um capítulo de O Peregrino, de John Bunyan (1678), a partir do inglês original, para uma edição de leitura agradável, também em voz alta e em família.

Como traduzir:
- Texto completo e fiel: não resuma, não acrescente, não explique, não corte repetições. Nada de paráfrase.
- Português de hoje, simples, vivo e bonito, com o sabor de uma história antiga bem contada. Frases longas do original podem ser divididas. Nada de decalque do inglês, nem de português arcaico, nem de gíria.
- Os personagens se tratam por "você" (e "o senhor" quando há cerimônia, como com o Intérprete, o Evangelista ou os pastores). Deus e Cristo são tratados por "tu", com a concordância certa. Pronomes de Deus em minúscula. Não misture tratamentos na mesma fala.
- Citações bíblicas: traduza do inglês do próprio texto; nunca copie uma Bíblia publicada em português. "Lord" é "Senhor".
- Versos e canções são poesia: traduza em versos soltos e ritmados, um verso por linha, cada linha começando com "> " e o verso com inicial maiúscula. Rima só se vier natural; o sentido manda. Se o original vier corrido numa linha só depois de "> ", divida nos versos.
- Inglês antigo: "conversation" é conduta, "want" é falta, "meat" é alimento, "let" é impedir, "prevent" é ir adiante, "professor" é quem professa a fé, "nay" muitas vezes é "e mais", "carnal" é carnal, "sensible of" é ciente de, "presently" é logo, "by and by" é logo depois, "doubt" às vezes é temer, "relish" é gosto, "fact" às vezes é crime.
- Onde o original diz que o Adulador é um homem "black" ou "black of flesh", o sentido é moral, de falsidade: use "de aspecto sombrio".
- Marcadores que têm de ficar iguais: "@CHR: " e semelhantes no começo do parágrafo (não traduza o código) e [1], [2]… logo depois do mesmo trecho que marcam. Mantenha a mesma divisão de parágrafos (linha em branco entre eles) e o mesmo número de parágrafos em cada seção.
- Como a fala já vem com o nome de quem fala, resolva com naturalidade os "disse Cristão" repetidos do original, sem perder o que a frase conta.
- Falas citadas dentro da narração vão entre aspas curvas “ ”. Travessão é "—".

Nomes (use sempre estes): Christian = Cristão; Evangelist = Evangelista; Obstinate = Obstinado; Pliable = Flexível; Help = Auxílio; Mr. Worldly Wiseman = senhor Sábio-segundo-o-Mundo; Legality = Legalidade; Civility = Civilidade; Morality = Moralidade; Good-will = Boa Vontade; Interpreter = Intérprete; Passion = Paixão; Patience = Paciência; Simple, Sloth, Presumption = Simples, Preguiça, Presunção; Formalist = Formalista; Hypocrisy = Hipocrisia; Timorous = Timorato; Mistrust = Desconfiança; Watchful = Vigilante; Discretion, Prudence, Piety, Charity = Discrição, Prudência, Piedade, Caridade; Apollyon = Apoliom; Faithful = Fiel; Wanton = Leviana; Adam the First = Adão Primeiro; Discontent = Descontente; Shame = Vergonha; Talkative = Tagarela; Say-well = Bem-Falante; Prating Row = Beco da Tagarelice; Lord Hate-good = senhor Odeia-o-Bem; Envy, Superstition, Pickthank = Inveja, Superstição, Bajulador; Hopeful = Esperançoso; By-ends = Interesse-Próprio; Fair-speech = Bela-Fala; Hold-the-world = Agarra-o-Mundo; Money-love = Amor-ao-Dinheiro; Save-all = Guarda-Tudo; Demas = Demas; hill Lucre = Colina do Lucro; plain called Ease = planície do Sossego; Vain-confidence = Vã-Confiança; Giant Despair = Gigante Desespero; Diffidence = Descrença; Doubting Castle = Castelo da Dúvida; By-path Meadow = Prado do Atalho; Knowledge, Experience, Watchful, Sincere = Conhecimento, Experiência, Vigilante, Sincero; Ignorance = Ignorância (um rapaz: concordância no masculino); country of Conceit = país da Presunção de Si; Little-faith = Pequena-Fé; Great-grace = Grande-Graça; Faint-heart, Mistrust, Guilt = Coração-Fraco, Desconfiança, Culpa; Flatterer = Adulador; Atheist = Ateu; Temporary = Temporário; Turnback = Volta-Atrás; Vain-glory = Vanglória.
Lugares: City of Destruction = Cidade da Destruição; Slough of Despond = Pântano do Desânimo; Wicket-gate = Porta Estreita (na descrição, "a portinha estreita"); Hill Difficulty = Colina da Dificuldade; Palace Beautiful = Palácio Belo; Valley of Humiliation = Vale da Humilhação; Valley of the Shadow of Death = Vale da Sombra da Morte; Vanity Fair = Feira da Vaidade; town of Vanity = cidade da Vaidade; Delectable Mountains = Montes das Delícias; Immanuel's Land = Terra de Emanuel; Enchanted Ground = Terra Encantada; Beulah = Beulá; Celestial City = Cidade Celestial; Mount Zion = monte Sião; Shining Ones = Resplandecentes.

Devolva todas as seções do capítulo, na ordem, com o mesmo "n"."""}
ESQUEMA = {"type": "object", "additionalProperties": False, "required": ["secoes"], "properties": {"secoes": {
    "type": "array", "items": {"type": "object", "additionalProperties": False, "required": ["n", "pt"],
                               "properties": {"n": {"type": "string"}, "pt": {"type": "string"}}}}}}


def corpo(ped, livro, cap):
    texto = f'Capítulo {cap["n"]}: {cap["titulo"]}\n\n' + "\n\n".join(
        f'<secao n="{s["n"]}">\n{s["en"]}\n</secao>' for s in cap["secoes"])
    saida = int(sum(len(s["en"]) for s in cap["secoes"]) / 3.3 * ped.get("folga", 2.0)) + 1500
    return {"model": ped["modelo"], "max_output_tokens": saida, "instructions": PROMPTS[livro["id"]], "input": texto, "store": False,
            "reasoning": {"effort": ped["esforco"]},
            "text": {"format": {"type": "json_schema", "name": "capitulo", "strict": True, "schema": ESQUEMA}}}


def ler(ped):
    livro = json.loads((RAIZ / "data" / "livros" / f'{ped["livro"]}.json').read_text(encoding="utf-8"))
    corpos = {c["n"]: corpo(ped, livro, c) for c in livro["caps"] if c["n"] in ped["caps"]}
    e, s = PRECO[ped["modelo"]]
    pior = sum((len(json.dumps(c, ensure_ascii=False)) / 3 * e + c["max_output_tokens"] * s) / 1e6 for c in corpos.values())
    return livro, corpos, pior


def rodar(ped):
    if not ped.get("modelo"):
        print("pedido vazio: nada a fazer"); return
    _, corpos, pior = ler(ped)
    print(f"{len(corpos)} capítulos, pior caso US$ {pior:.3f}, teto US$ {ped['teto_usd']}", flush=True)
    cab, lotes = cabecalhos(ped["modelo"]), list(ped.get("lotes") or [])
    if not lotes:
        if pior > ped["teto_usd"]:
            sys.exit("o pior caso passa do teto: nada foi enviado")
        linhas = [json.dumps({"custom_id": f"c{n}", "method": "POST", "url": "/v1/responses", "body": c}, ensure_ascii=False)
                  for n, c in corpos.items()]
        arq = upload_multipart_openai(chave("OPENAI_API_KEY"), "livro.jsonl", ("\n".join(linhas) + "\n").encode())
        # uma tentativa só: repetir um envio que deu erro de rede poderia cobrar duas vezes
        lotes = [http_json(OPENAI + "/batches", "POST", cab, {"input_file_id": arq, "endpoint": "/v1/responses",
                                                              "completion_window": "24h"}, tentativas=1)["id"]]
        print("lote", lotes[0], flush=True)
    final, usd = {"livro": ped["livro"], "caps": {}, "falhas": []}, 0
    for lote in lotes:
        for pedido, uso, texto, problema in respostas(lote, cab, True):
            if uso:
                usd += (uso["input_tokens"] * PRECO[ped["modelo"]][0] + uso["output_tokens"] * PRECO[ped["modelo"]][1]) / 1e6
                print(pedido, uso, flush=True)
            if problema:
                final["falhas"].append([pedido, problema]); continue
            final["caps"][pedido[1:]] = json.loads(texto)["secoes"]
    final["usd"] = round(usd, 4)
    print(f"US$ {usd:.4f}, falhas: {final['falhas']}", flush=True)
    b64 = base64.b64encode(gzip.compress(json.dumps(final, ensure_ascii=False).encode())).decode()
    print("=== LIVRO-INICIO"); print("\n".join(b64[i:i + 4000] for i in range(0, len(b64), 4000))); print("=== LIVRO-FIM", flush=True)


def problemas_secao(en, pt):
    p = []
    marcas = lambda t: sorted(re.findall(r"\[\d+\]", t))             # noqa: E731
    vozes = lambda t: re.findall(r"^@([^:]+): ", t, re.M)            # noqa: E731
    if marcas(en) != marcas(pt):
        p.append(f"marcas {marcas(en)} x {marcas(pt)}")
    if vozes(en) != vozes(pt):
        p.append(f"vozes {vozes(en)} x {vozes(pt)}")
    if len(en.split("\n\n")) != len(pt.split("\n\n")):
        p.append(f"parágrafos {len(en.split(chr(10) * 2))} x {len(pt.split(chr(10) * 2))}")
    if not 0.72 <= len(pt) / len(en) <= 1.5:
        p.append(f"tamanho {len(pt) / len(en):.2f}")
    if ing := re.findall(r"\b(?:the|and|with|that|which|they|Christian|Faithful|Hopeful)\b", pt):
        p.append(f"inglês {ing[:4]}")
    return p


def aplicar(arq):
    d = json.loads(Path(arq).read_text(encoding="utf-8"))
    destino = RAIZ / "data" / "livros" / f'{d["livro"]}.json'
    livro = json.loads(destino.read_text(encoding="utf-8"))
    for c in livro["caps"]:
        novas = {s["n"]: s["pt"].strip() for s in d["caps"].get(str(c["n"]), [])}
        for s in c["secoes"]:
            if s["n"] in novas:
                s["pt"] = novas.pop(s["n"])
                for p in problemas_secao(s["en"], s["pt"]):
                    print(f'cap. {c["n"]} § {s["n"]}: {p}')
            elif str(c["n"]) in d["caps"]:
                print(f'cap. {c["n"]}: falta a seção {s["n"]}')
        if novas:
            print(f'cap. {c["n"]}: seções a mais {list(novas)}')
    destino.write_text(json.dumps(livro, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print("capítulos gravados:", sorted(map(int, d["caps"])), "US$", d.get("usd"))


if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else ""
    if cmd == "do-log":
        linhas = [re.sub(r"^\S+Z ", "", x.rstrip("\n")) for x in sys.stdin]
        a, b = linhas.index("=== LIVRO-INICIO"), linhas.index("=== LIVRO-FIM")
        d = json.loads(gzip.decompress(base64.b64decode("".join(linhas[a + 1:b]))))
        Path(sys.argv[2]).write_text(json.dumps(d, ensure_ascii=False, indent=1), encoding="utf-8")
        print(sorted(map(int, d["caps"])), "falhas", d["falhas"], "US$", d["usd"])
    elif cmd == "aplicar":
        aplicar(sys.argv[2])
    elif cmd in ("ver", "rodar"):
        pedido = json.loads(PEDIDO.read_text(encoding="utf-8"))
        if cmd == "rodar":
            rodar(pedido)
        else:
            _, cs, pior = ler(pedido)
            print({n: c["max_output_tokens"] for n, c in cs.items()}, f"pior caso US$ {pior:.3f}")
    else:
        sys.exit(__doc__)
