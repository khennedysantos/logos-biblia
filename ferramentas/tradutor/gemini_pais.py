"""Traduz pelo Gemini (cota gratuita) as obras dos Pais da Igreja em data/pais/<obra>.json e as leituras clássicas em
data/leituras/<obra>.json, como as Institutas de Calvino (importadas por ferramentas/pais_ccel.py; cada obra pode ter
o seu prompt em PROMPTS): primeiro os títulos dos capítulos e os resumos dos livros, num pedido só, depois as seções,
em lotes de até ~24 mil caracteres por pedido (o mesmo esquema do gemini_calvino.py, de onde vêm pedir/chamar, a troca
de modelo quando a cota do dia acaba e os limites de pedidos).

Cada seção traduzida precisa manter os mesmos marcadores [n] das citações bíblicas do inglês, o tamanho perto do
original e nada de inglês sobrando ou de Markdown; senão vai sozinha mais duas vezes e, falhando sempre, fica na lista
de recusados (ferramentas/tradutor/entradas/gemini_pais_feitos.json) sem tradução. O que falta é o que não tem "pt":
a próxima execução continua de onde parou.

uso:  GEMINI_API_KEY=... python3 ferramentas/tradutor/gemini_pais.py [--obras calvino-institutas] [--minutos 60]
      python3 ferramentas/tradutor/gemini_pais.py --situacao
Roda no GitHub Actions antes do Calvino (.github/workflows/traduzir-gemini.yml)."""
import argparse, json, os, re, sys, time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import gemini_calvino as gc                               # noqa: E402

RAIZ = Path(__file__).resolve().parents[2]
PAIS = RAIZ / "data" / "pais"
PASTAS = [PAIS, RAIZ / "data" / "leituras"]
FEITOS = Path(__file__).resolve().parent / "entradas" / "gemini_pais_feitos.json"
MARCA = re.compile(r"\[(\d+)\]")

PROMPT_PAIS = """Você é um tradutor erudito de patrística, traduzindo para o português brasileiro culto, natural e fiel as obras dos Pais da Igreja a partir de traduções inglesas do século XIX em domínio público (Nicene and Post-Nicene Fathers, de Philip Schaff). O texto agora é das Confissões de Agostinho de Hipona.

Regras inegociáveis:

1. FIDELIDADE E INTEGRIDADE: traduza tudo, frase por frase, sem resumir, sem omitir nem acrescentar. Mantenha o tom de oração e louvor de Agostinho, as perguntas retóricas, as repetições e as antíteses, e a mesma divisão em parágrafos.

2. TRATAMENTO DE DEUS: quando Agostinho fala com Deus ("Thou", "Thee", "Thy"), use a segunda pessoa do singular com maiúscula: "Tu", "Te", "Ti", "Teu", "Tua" ("Grande és Tu, Senhor"; "fizeste-nos para Ti"). Os verbos concordam na 2ª pessoa ("Tu és", "Tu nos moves"). Para pessoas, use o tratamento natural do contexto.

3. CITAÇÕES BÍBLICAS: traduza as citações a partir das palavras do inglês que está no texto (que segue o latim de Agostinho). NUNCA substitua por versões prontas com direitos (Almeida Revista e Atualizada, NAA, NVI, NVT, NTLH).

4. MARCADORES DE CITAÇÃO: o texto tem marcadores como [1], [2] logo depois da citação bíblica a que se referem. Mantenha TODOS os marcadores, com os mesmos números, colados logo depois das palavras correspondentes na tradução. Não crie marcadores novos nem tire nenhum.

5. LATIM, GREGO E NOMES: preserve intactas as palavras e frases em latim ou grego que aparecem no texto. Use a forma portuguesa usual dos nomes próprios: Agostinho, Mônica, Ambrósio, Alípio, Adeodato, Patrício, Simpliciano, Ponticiano, Nebrídio, Fausto, Cartago, Milão, Roma, Tagaste, Óstia, Hipona, maniqueus, platônicos, Virgílio, Cícero, Hortênsio.

6. FORMATO: texto puro, sem Markdown (nada de ** ou #), parágrafos separados por linha em branco, aspas curvas (“ ”) e travessão (—). Responda SOMENTE com a tradução, sem notas nem comentários."""

PROMPT_INSTITUTAS = """Você é um tradutor erudito de teologia reformada, traduzindo para o português brasileiro culto, natural e fiel as Institutas da Religião Cristã de João Calvino (edição final de 1559), a partir da tradução inglesa de Henry Beveridge (1845), em domínio público.

Regras inegociáveis:

1. FIDELIDADE E INTEGRIDADE: traduza tudo, frase por frase, sem resumir, sem omitir nem acrescentar. Mantenha o estilo de Calvino: a argumentação cerrada, as objeções e respostas, as perguntas retóricas, a ironia contra os adversários e a mesma divisão em parágrafos. Use um português claro de hoje, sem os arcaísmos do inglês do século XIX ("viz." = "a saber"; "ere" = "antes que").

2. DEUS: os pronomes de Deus na 3ª pessoa ficam em minúscula ("ele", "seu", "o"), como no inglês da edição. Quando Calvino se dirige a Deus em oração, use "tu".

3. CITAÇÕES BÍBLICAS: traduza as citações a partir das palavras do inglês que está no texto (que segue o latim de Calvino). NUNCA substitua por versões prontas com direitos (Almeida Revista e Atualizada, NAA, NVI, NVT, NTLH).

4. MARCADORES DE CITAÇÃO: o texto tem marcadores como [1], [2] no lugar das referências bíblicas. Mantenha TODOS os marcadores, com os mesmos números, colados logo depois das palavras correspondentes na tradução. Não crie marcadores novos nem tire nenhum.

5. REFERÊNCIAS QUE FICARAM NO TEXTO: as referências bíblicas escritas por extenso ("Rom. 3:23", "Ps. 32:1") vão com as abreviações brasileiras (Rm 3:23, Sl 32:1), com os mesmos números. As referências a outras obras e às próprias Institutas ficam em português ("Book 3, chap. 7, sec. 4" = "Livro 3, cap. 7, seção 4"; "August. de Civ. Dei" = "Agostinho, A Cidade de Deus").

6. NOMES E TERMOS: use a forma portuguesa usual: Agostinho, Crisóstomo, Jerônimo, Ambrósio, Orígenes, Cipriano, Tertuliano, Bernardo, Gregório, Pedro Lombardo (o Mestre das Sentenças), Tomás de Aquino, Pelágio, pelagianos, maniqueus, Osiander, Serveto, Lutero, Melanchthon, Bucer, anabatistas, papistas, romanistas, escolásticos ("Schoolmen"), sofistas ("Sophists"), o papa, a missa, a Ceia do Senhor, o Decálogo, livre-arbítrio, justificação, eleição, reprovação, os Pais (da Igreja). Preserve intactas as palavras e frases em latim, grego ou hebraico.

7. TÍTULOS EM MAIÚSCULAS: as frases todas em maiúsculas (os mandamentos, no Livro II) ficam em maiúsculas na tradução.

8. FORMATO: texto puro, sem Markdown (nada de ** ou #), parágrafos separados por linha em branco, aspas curvas (“ ”) e travessão (—). Responda SOMENTE com a tradução, sem notas nem comentários."""

INSTRUCAO_TITULOS_INSTITUTAS = ("Traduza para o português os títulos do objeto JSON abaixo (são os títulos dos livros e dos "
                                "capítulos das Institutas de Calvino, na tradução inglesa de 1845). Use maiúscula só no "
                                "começo e nos nomes próprios e nos termos que a teologia escreve com maiúscula (Deus, Cristo, "
                                "Espírito Santo, Escritura, Lei, Evangelho, Igreja); troque o travessão do inglês por ponto e "
                                "vírgula ou dois-pontos quando ficar melhor; sem ponto final. Responda SOMENTE com um objeto "
                                "JSON com exatamente as mesmas chaves.\n\n")
PROMPT_WATSON = """Você é um tradutor erudito de teologia reformada, traduzindo para o português brasileiro claro, natural e fiel o Corpo de Divindade (A Body of Divinity, 1692) do puritano Thomas Watson: sermões sobre o Breve Catecismo de Westminster, na edição inglesa revista de 1890, em domínio público.

Regras inegociáveis:

1. FIDELIDADE E INTEGRIDADE: traduza tudo, frase por frase, sem resumir, sem omitir nem acrescentar. Mantenha o estilo de Watson: frases curtas e vivas, imagens e comparações do dia a dia, aforismos, perguntas e respostas, aplicações ("Use", "Uso"), e a mesma numeração dos tópicos ("(1)", "1.", "I.", "First", "Secondly" = "Primeiro", "Segundo"). Use um português de hoje, sem os arcaísmos do inglês ("viz." = "a saber"; "ere" = "antes que"; "Christian" = "cristão"; "saints" = "santos").

2. DEUS: os pronomes de Deus na 3ª pessoa ficam em minúscula ("ele", "seu", "o"). Quando Watson se dirige a Deus em oração, use "tu"; quando se dirige ao leitor ou ouvinte, use "vocês"/"você" (ou o "nós" do pregador, como no inglês).

3. CITAÇÕES BÍBLICAS: traduza as citações a partir das palavras do inglês que está no texto (a versão King James, às vezes citada de memória). NUNCA substitua por versões prontas com direitos (Almeida Revista e Atualizada, NAA, NVI, NVT, NTLH).

4. MARCADORES DE CITAÇÃO: o texto tem marcadores como [1], [2] no lugar das referências bíblicas. Mantenha TODOS os marcadores, com os mesmos números, colados logo depois das palavras correspondentes na tradução. Não crie marcadores novos nem tire nenhum.

5. REFERÊNCIAS QUE FICARAM NO TEXTO: as referências bíblicas escritas por extenso ("Romans 8:28", "Verse 5", "Ch 42") vão com as abreviações brasileiras (Rm 8:28, versículo 5, cap. 42), com os mesmos números.

6. O CATECISMO: as linhas de pergunta ("Q-21: WHO IS THE REDEEMER OF GOD'S ELECT?") ficam "P. 21: QUEM É O REDENTOR DOS ELEITOS DE DEUS?", em maiúsculas, com o número em algarismos arábicos; as respostas ("A: …") ficam "R.: …".

7. NOMES E TERMOS: use a forma portuguesa usual: Agostinho, Crisóstomo, Jerônimo, Ambrósio, Bernardo, Lutero, Calvino, papistas, arminianos, socinianos, anabatistas, o papa, a missa, a Ceia do Senhor, o pacto das obras, o pacto da graça, vocação eficaz, justificação, adoção, santificação, perseverança, Espírito Santo ("Holy Ghost"), os Pais (da Igreja). Preserve intactas as palavras e frases em latim, grego ou hebraico.

8. FORMATO: texto puro, sem Markdown (nada de ** ou #), parágrafos separados por linha em branco, aspas curvas (“ ”) e travessão (—). Responda SOMENTE com a tradução, sem notas nem comentários."""

INSTRUCAO_TITULOS_WATSON = ("Traduza para o português os títulos do objeto JSON abaixo (são os títulos das partes e dos "
                            "sermões do Corpo de Divindade de Thomas Watson, sobre o Breve Catecismo de Westminster). Use "
                            "maiúscula só no começo e nos nomes próprios e nos termos que a teologia escreve com maiúscula "
                            "(Deus, Cristo, Espírito Santo, Escritura, Trindade); sem ponto final. Responda SOMENTE com um "
                            "objeto JSON com exatamente as mesmas chaves.\n\n")
PROMPT_LUTERO = """Você é um tradutor erudito de teologia da Reforma, traduzindo para o português brasileiro claro, natural e fiel textos clássicos luteranos em domínio público: o Catecismo Menor de Martinho Lutero (1529) e a Confissão de Augsburgo (1530), na tradução inglesa de Philip Schaff (1877), o Comentário de Lutero à Epístola aos Gálatas (1535), na tradução inglesa de Theodore Graebner, e o Catecismo Maior de Lutero (1529), na tradução inglesa de F. Bente e W. H. T. Dau (1921; o que está entre colchetes são acréscimos da edição inglesa, traduza-os e mantenha os colchetes).

Regras inegociáveis:

1. FIDELIDADE E INTEGRIDADE: traduza tudo, frase por frase, sem resumir, sem omitir nem acrescentar, e sem suavizar nem "corrigir" a doutrina de Lutero (por exemplo sobre os sacramentos, a Ceia, o batismo, a confissão ou a Igreja de Roma): é um documento histórico. Mantenha o tom de cada obra: o catecismo é simples e direto, para ensinar em casa; a confissão é formal, dirigida ao imperador; o comentário é vivo e pastoral. Use um português de hoje, sem arcaísmos.

2. O CATECISMO: "What does this mean? Answer:" = "O que isso quer dizer? Resposta:"; "How can this be done? Answer:" = "Como isso acontece? Resposta:"; os mandamentos e os pedidos do Pai Nosso traduzidos das palavras do inglês, de forma simples ("Não terás outros deuses."). Na explicação, "We should fear and love God" = "Devemos temer e amar a Deus".

3. DEUS: os pronomes de Deus na 3ª pessoa ficam em minúscula ("ele", "seu", "o"); quando o texto se dirige a Deus em oração, use "tu"; o leitor é "você" (ou o "nós" do autor, como no inglês).

4. CITAÇÕES BÍBLICAS: traduza as citações a partir das palavras do inglês que está no texto. NUNCA substitua por versões prontas com direitos (Almeida Revista e Atualizada, NAA, NVI, NVT, NTLH). As referências vão com as abreviações brasileiras (Gl 2:20, Rm 3:28, Mt 28:19), com os mesmos números; numerais romanos de capítulo ("John xv. 5") viram arábicos (Jo 15:5). No comentário a Gálatas, as linhas "VERSE 1. Paul, an apostle…" ficam "VERSÍCULO 1. Paulo, apóstolo…".

5. NOMES E TERMOS: forma portuguesa usual: Lutero, Melanchthon, Carlos V, Agostinho, Ambrósio, Jerônimo, o papa, papistas, a missa, a Ceia do Senhor, o Sacramento do Altar, absolvição, confessor, monges, votos monásticos, Espírito Santo ("Holy Ghost"), justificação pela fé, obras, Lei e Evangelho (com maiúscula quando o texto opõe os dois). "Your Imperial Majesty" / "Your I. M." = "Vossa Majestade Imperial". Palavras em latim, grego ou alemão ficam intactas.

6. FORMATO: texto puro, sem Markdown (nada de ** ou #), parágrafos separados por linha em branco como no original, aspas curvas (“ ”) e travessão (—). Responda SOMENTE com a tradução, sem notas nem comentários."""

INSTRUCAO_TITULOS_LUTERO = ("Traduza para o português os títulos do objeto JSON abaixo (são as partes e os capítulos de textos "
                            "luteranos: o Catecismo Menor, a Confissão de Augsburgo e o comentário de Lutero a Gálatas). Use "
                            "maiúscula só no começo e nos nomes próprios e nos termos que a teologia escreve com maiúscula; sem "
                            "ponto final. Responda SOMENTE com um objeto JSON com exatamente as mesmas chaves.\n\n")
PROMPT_AGOSTINHO_JOAO = """Você é um tradutor erudito de patrística, traduzindo para o português brasileiro claro, natural e fiel os sermões (tratados) de Agostinho de Hipona sobre o Evangelho de João, a partir da tradução inglesa de John Gibb e James Innes (Nicene and Post-Nicene Fathers, 1888), em domínio público.

Regras inegociáveis:

1. FIDELIDADE E INTEGRIDADE: traduza tudo, frase por frase, sem resumir, sem omitir nem acrescentar. Mantenha as perguntas ao povo, as repetições, as antíteses e a mesma divisão em parágrafos. É um sermão falado: a frase tem de soar bem lida em voz alta. Não decalque o inglês do século XIX; desdobre o período longo quando for preciso.

2. TRATAMENTO: Agostinho fala ao povo com "vós" ("ye", "you", "beloved", "brethren" = "amados", "irmãos") e a um ouvinte imaginário com "tu" ("thou"). Conjugue sempre certo ("vede", "ouvi", "crês", "não te admires"). "Your Charity" e "your Holiness" = "a vossa caridade", "a vossa santidade".

3. DEUS: os pronomes de Deus e de Cristo ficam em minúscula ("ele", "seu", "o"), mesmo quando o inglês escreve He, His, Him.

4. O EVANGELHO: "the Word" (João 1) é "a Palavra", no feminino, como na Bíblia do site. Traduza as citações bíblicas a partir das palavras do inglês que está no texto (que segue o latim de Agostinho), iguais cada vez que a mesma frase voltar. NUNCA substitua por versões prontas com direitos (Almeida Revista e Atualizada, NAA, NVI, NVT, NTLH).

5. REFERÊNCIAS: as referências bíblicas entre parênteses vão por extenso em português, com os mesmos números e no mesmo lugar: "(Exodus 3:14)" = "(Êxodo 3:14)"; "(1 Corinthians 2:14)" = "(1 Coríntios 2:14)". Não crie nem tire nenhuma. O que está entre colchetes é acréscimo da edição inglesa: traduza sem os colchetes, só quando a frase precisar.

6. PALAVRAS QUE ENGANAM: "nay" / "yea" no meio do argumento = "mais ainda", "ou melhor"; "commend" = recomendar, realçar; "conversation" = modo de viver; "meat" = alimento; "want" = faltar; "let" às vezes = impedir; "charity" = amor ou caridade; "admonish" = advertir, lembrar; "presently" = logo; "carnal" = carnal; "sacrament" = sacramento, mistério; "justice" = justiça.

7. LATIM, GREGO E NOMES: preserve as palavras em latim ou grego que Agostinho comenta. Use a forma portuguesa usual: donatistas, arianos, sabelianos, maniqueus, Ário, Donato, Fotino, Nicodemos, Natanael, Caná, Siquém, Betânia.

8. FORMATO: texto puro, sem Markdown, parágrafos separados por linha em branco, aspas curvas (“ ”) e travessão (—). Responda SOMENTE com a tradução, sem notas nem comentários."""

PROMPT_SPURGEON_SALMOS = """Você é um tradutor experiente de literatura cristã, traduzindo para o português brasileiro claro, vivo e fiel o comentário de Charles H. Spurgeon aos Salmos, O Tesouro de Davi (The Treasury of David, 1869–1885), em domínio público.

Regras inegociáveis:

1. FIDELIDADE E INTEGRIDADE: traduza tudo, frase por frase, sem resumir, sem omitir nem acrescentar, com a mesma divisão em parágrafos. Spurgeon é pregador: mantenha as imagens, o calor, o humor, as exclamações e as frases curtas. Escreva português de hoje, que soe bem em voz alta; não decalque a ordem da frase inglesa e desdobre o período longo quando for preciso.

2. O SALMO CITADO: as palavras entre aspas curvas, sobretudo no começo dos parágrafos, são do salmo na King James. Traduza-as a partir do inglês do texto, conservando as aspas e com as mesmas palavras cada vez que a frase voltar. "LORD" em maiúsculas = "SENHOR"; "Jehovah" = "Jeová"; "Selah" = "Selá". Davi fala com Deus na 2ª pessoa: "tu", "te", "teu", com o verbo certo ("tu és", "ouve a minha oração"). NUNCA substitua por versões prontas com direitos (Almeida Revista e Atualizada, NAA, NVI, NVT, NTLH).

3. DEUS: os pronomes de Deus e de Cristo ficam em minúscula ("ele", "seu", "tu"), mesmo quando o inglês os escreve com maiúscula. Ao leitor, use "você" ("Reader" = "Leitor").

4. REFERÊNCIAS: os nomes dos livros vão por extenso em português, com os mesmos números ("2 Sam. 22:1" = "2 Samuel 22:1"; "Psalm 90" = "Salmo 90"; "verse 3" = "versículo 3"). Não crie nem tire nenhuma.

5. POESIA: os versos de hinos, uma linha por verso, continuam uma linha por verso; traduza o sentido, sem forçar rima.

6. PALAVRAS QUE ENGANAM: "nay" / "yea" no meio da frase = "mais ainda", "ou melhor", "sim"; "meat" = alimento; "corn" = trigo, cereal; "conversation" = conduta; "want" = faltar, carecer; "prevent" = ir adiante, antecipar-se; "professor" = quem professa a fé; "experimental" = de experiência, vivido; "own" (verbo) = reconhecer; "suffer" = permitir; "let" às vezes = impedir; "peculiar" = próprio, especial; "awful" = que inspira temor; "sentiment" = opinião; "plead" = suplicar, alegar; "closet" = o quarto de oração; "Title", "Subject", "Division" no começo da introdução = "Título", "Assunto", "Divisão".

7. NOMES E OUTRAS LÍNGUAS: use a forma portuguesa usual (Absalão, Aitofel, Simei, Saul, Doegue, Sião, Basã, Agostinho, Lutero, Calvino). Preserve palavras em hebraico, grego e latim.

8. FORMATO: texto puro, sem Markdown, parágrafos separados por linha em branco, aspas curvas (“ ”) e travessão (—). Responda SOMENTE com a tradução, sem notas nem comentários."""

# o prompt de cada obra (as outras usam o das Confissões de Agostinho, PROMPT_PAIS)
PROMPTS = {"calvino-institutas": (PROMPT_INSTITUTAS, INSTRUCAO_TITULOS_INSTITUTAS),
           "watson-corpo-de-divindade": (PROMPT_WATSON, INSTRUCAO_TITULOS_WATSON),
           "lutero-catecismo-menor": (PROMPT_LUTERO, INSTRUCAO_TITULOS_LUTERO),
           "confissao-de-augsburgo": (PROMPT_LUTERO, INSTRUCAO_TITULOS_LUTERO),
           "lutero-galatas": (PROMPT_LUTERO, INSTRUCAO_TITULOS_LUTERO),
           "lutero-catecismo-maior": (PROMPT_LUTERO, INSTRUCAO_TITULOS_LUTERO),
           "agostinho-joao": (PROMPT_AGOSTINHO_JOAO, ""),
           "spurgeon-salmos": (PROMPT_SPURGEON_SALMOS, "")}

# capítulos que passam na frente da fila, nesta ordem (dez/2026: os salmos mais procurados, antes de terminar o Agostinho)
PRIMEIRO = [("spurgeon-salmos", n) for n in (1, 51, 46, 27, 37, 32, 42)]

INSTRUCAO_TITULOS = ("Traduza para o português os títulos e resumos do objeto JSON abaixo (são os títulos dos capítulos e os "
                     "resumos dos livros das Confissões de Agostinho; em títulos, use maiúscula só no começo e nos nomes "
                     "próprios, e ponha o verbo na 3ª pessoa: “Proclama a grandeza de Deus…”; os pronomes de 3ª pessoa ficam em "
                     "minúscula, mesmo quando o inglês escreve His/Him com maiúscula: “sua mãe”, “seus pecados”, "
                     "“despertado por ele”). Responda SOMENTE com um "
                     "objeto JSON com exatamente as mesmas chaves.\n\n")


def ler(p, padrao):
    try:
        return json.loads(Path(p).read_text(encoding="utf-8"))
    except FileNotFoundError:
        return padrao


def validar_secao(en, pt):
    prob = gc.validar(en, pt)
    if pt and sorted(MARCA.findall(en)) != sorted(MARCA.findall(pt)):
        prob.append("marcadores [n] diferentes do inglês")
    return prob


def arquivo(o):
    return next((p / f"{o}.json" for p in PASTAS if (p / f"{o}.json").exists()), PAIS / f"{o}.json")


def usar_prompt(o):
    gc.SISTEMA = PROMPTS.get(o, (PROMPT_PAIS,))[0]


def traduzir_titulos(doc, chave):
    pedidos = {}
    for l in doc["livros"]:
        if not l.get("resumo_en", "").strip():
            l.pop("resumo", None)       # sem resumo no inglês o modelo inventava um (dez/2026: o das Confissões)
        elif not l.get("resumo"):
            pedidos[f"L{l['n']}"] = l["resumo_en"]
        for c in l["caps"]:
            if not c.get("titulo"):
                pedidos[f"{l['n']}.{c['n']}"] = c["titulo_en"]
    if not pedidos:
        return 0
    usar_prompt(doc["id"])
    instr = PROMPTS.get(doc["id"], (None, INSTRUCAO_TITULOS))[1]
    resposta = gc.chamar(instr + json.dumps(pedidos, ensure_ascii=False, indent=0), chave, em_json=True)
    try:
        dados = json.loads(resposta or "{}")
    except json.JSONDecodeError:
        dados = {}
    feitos = 0
    for l in doc["livros"]:
        r = dados.get(f"L{l['n']}")
        if isinstance(r, str) and r.strip() and not l.get("resumo") and l.get("resumo_en", "").strip():
            l["resumo"] = r.strip(); feitos += 1
        for c in l["caps"]:
            t = dados.get(f"{l['n']}.{c['n']}")
            if isinstance(t, str) and t.strip() and not c.get("titulo"):
                c["titulo"] = t.strip().rstrip("."); feitos += 1
    return feitos


def traduzir_lote(itens, chave):
    """itens: [(uid, inglês)] -> {uid: português} só dos aprovados"""
    resposta = gc.chamar(gc.INSTRUCAO_LOTE + json.dumps(dict(itens), ensure_ascii=False, indent=0), chave, em_json=True)
    try:
        dados = json.loads(resposta or "{}")
    except json.JSONDecodeError:
        dados = {}
    certos = {}
    for uid, en in itens:
        pt = dados.get(uid) if isinstance(dados, dict) else None
        if isinstance(pt, str) and not validar_secao(en, pt.strip()):
            certos[uid] = pt.strip()
    return certos


def traduzir_sozinha(en, chave):
    motivos = []
    for tentativa in range(2):
        pt = gc.chamar(en, chave, outro=(tentativa == 1))
        pt = pt.strip() if pt else pt
        motivos = validar_secao(en, pt)
        if not motivos:
            return pt, []
    return None, motivos


def fazer_lote(lote, chave):
    """traduz um lote (de uma obra só) -> [(uid, (obra, livro, cap, seção), pt ou None, motivos)]"""
    uids = {f"{o}|{l}|{c}|{s['n']}": (o, l, c, s) for o, l, c, s in lote}
    certos = traduzir_lote([(u, x[3]["en"]) for u, x in uids.items()], chave) if len(lote) > 1 else {}
    saida = []
    for u, x in uids.items():
        pt, motivos = (certos[u], []) if u in certos else traduzir_sozinha(x[3]["en"], chave)
        saida.append((u, x, pt, motivos))
    return saida


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--obras", default="")
    ap.add_argument("--minutos", type=float, default=60)
    ap.add_argument("--situacao", action="store_true")
    ap.add_argument("--motor", default="gemini", choices=["gemini", "muse", "adaption"])
    ap.add_argument("--paralelo", type=int, default=1, help="lotes ao mesmo tempo (com a Muse ou a Adaption; a cota do Gemini é por minuto)")
    ap.add_argument("--amostra", type=int, default=0, help="traduz só N seções, mostra e não grava nada")
    ap.add_argument("--pasta", default="", help="ler e gravar as obras nesta pasta, em vez de data/pais e data/leituras "
                    "(os comentários que ficam no Cloudflare: Agostinho em João)")
    a = ap.parse_args()
    if a.pasta:
        PASTAS[:] = [Path(a.pasta).resolve()]
        gc.MODELOS[:] = gc.ORDEM["ACT"]                   # o modelo que escreveu o português mais natural vai primeiro
    obras = [x for x in a.obras.split(",") if x] or sorted(
        p.stem for pasta in PASTAS for p in pasta.glob("*.json") if p.stem != "feitos")   # obras/feitos.json é o progresso, não uma obra
    feitos = ler(FEITOS, {"recusados": {}})
    docs = {o: ler(arquivo(o), None) for o in obras}
    # as seções traduzidas à mão (manual.py: a Muse, pelo app) valem por cima: entram antes de calcular o que falta
    import manual
    for o, n in manual.aplicar_manuais(docs).items():
        arquivo(o).write_text(json.dumps(docs[o], ensure_ascii=False, indent=1), encoding="utf-8")
        print(f"{o}: {n} seções vieram do arquivo de traduções manuais")
    # a chave da seção leva o capítulo (nas Institutas, as seções recomeçam em cada capítulo)
    faltam = [(o, l["n"], c["n"], s) for o, d in docs.items() for l in d["livros"] for c in l["caps"] for s in c["secoes"]
              if not s.get("pt") and f"{o}|{l['n']}|{c['n']}|{s['n']}" not in feitos["recusados"]]
    faltam.sort(key=lambda x: PRIMEIRO.index((x[0], x[2])) if (x[0], x[2]) in PRIMEIRO else len(PRIMEIRO))
    total = sum(len(c["secoes"]) for d in docs.values() for l in d["livros"] for c in l["caps"])
    print(f"Pais e leituras: {total - len(faltam)} de {total} seções feitas ou recusadas; faltam {len(faltam)} "
          f"({sum(len(s['en']) for *_, s in faltam) / 1e3:.0f} mil caracteres)")
    if a.situacao or not faltam and all(c.get("titulo") for d in docs.values() for l in d["livros"] for c in l["caps"]):
        return
    if a.motor == "adaption" and not os.environ.get("ADAPTION_API_KEY", "").strip():
        print("::warning::Falta o secret ADAPTION_API_KEY (Settings > Secrets and variables > Actions): segue pelo Gemini.")
        a.motor, a.paralelo = "gemini", 1
    if a.motor == "adaption":
        import adaption
        gc.chamar = adaption.chamar                       # o lote em que ela falhar vai pelo Gemini
        chave = os.environ["ADAPTION_API_KEY"].strip()
    elif a.motor == "muse":
        import muse
        gc.chamar = muse.chamar                           # o mesmo prompt, os mesmos lotes e as mesmas checagens
        gc.PEDIDOS = muse.PEDIDOS
        chave = os.environ.get("META_API_KEY", "").strip()
    else:
        chave = os.environ.get("GEMINI_API_KEY", "").strip()
    if not chave:
        sys.exit("falta a chave (GEMINI_API_KEY ou META_API_KEY)")

    if a.amostra:                                         # só para comparar: nada é gravado
        lote = faltam[:a.amostra]
        usar_prompt(lote[0][0])
        linhas = []
        try:
            feitos_amostra = fazer_lote(lote, chave)
        except gc.CotaDoDia as e:
            sys.exit(f"o motor recusou: {e}")
        for u, x, pt, motivos in feitos_amostra:
            linhas.append(f"### {u}\n\n**Inglês:**\n\n{x[3]['en']}\n\n**{a.motor}:**\n\n{pt or '(recusada: ' + '; '.join(motivos) + ')'}\n")
        texto = "\n".join(linhas)
        print(texto)
        (RAIZ / "trabalho").mkdir(exist_ok=True)
        (RAIZ / "trabalho" / f"amostra_{a.motor}.md").write_text(texto, encoding="utf-8")
        print(f"pedidos: {gc.PEDIDOS}")
        return

    fim = time.time() + a.minutos * 60
    agora = 0

    def gravar():
        for o, d in docs.items():
            arquivo(o).write_text(json.dumps(d, ensure_ascii=False, indent=1), encoding="utf-8")
        FEITOS.write_text(json.dumps(feitos, ensure_ascii=False, indent=0), encoding="utf-8")

    def aplicar(resultado):
        nonlocal agora
        for u, (o, l, c, s), pt, motivos in resultado:
            if pt:
                s["pt"] = pt
                print(f"  {u}: ok ({len(s['en'])} → {len(pt)} caracteres)")
            else:
                feitos["recusados"][u] = motivos
                print(f"  {u}: recusada ({'; '.join(motivos)})")
            agora += 1

    # os lotes: até gc.LOTE caracteres, sempre de uma obra só (cada obra com o seu prompt)
    lotes, i = [], 0
    while i < len(faltam):
        lote, tam = [], 0
        while i < len(faltam) and (not lote or (tam + len(faltam[i][3]["en"]) <= gc.LOTE and faltam[i][0] == lote[0][0])):
            lote.append(faltam[i]); tam += len(faltam[i][3]["en"]); i += 1
        lotes.append(lote)
    try:
        for o, d in docs.items():
            n = traduzir_titulos(d, chave)
            if n:
                print(f"  {o}: {n} títulos e resumos traduzidos")
        if a.paralelo > 1:
            from concurrent.futures import ThreadPoolExecutor, as_completed
            for o in docs:
                da_obra = [lt for lt in lotes if lt[0][0] == o]
                if not da_obra or time.time() >= fim:
                    continue
                usar_prompt(o)
                with ThreadPoolExecutor(a.paralelo) as ex:
                    futuros = [ex.submit(fazer_lote, lt, chave) for lt in da_obra]
                    for k, f in enumerate(as_completed(futuros)):
                        aplicar(f.result())
                        if k % 5 == 4:
                            gravar()
                        if time.time() >= fim:
                            for g in futuros:
                                g.cancel()
                            break
        else:
            for lote in lotes:
                if time.time() >= fim:
                    break
                usar_prompt(lote[0][0])
                aplicar(fazer_lote(lote, chave))
                gravar()
    except gc.CotaDoDia as e:
        print(f"cota do dia esgotada ({e}); continua amanhã")
    finally:
        gravar()
    print(f"nesta execução: {agora} seções em {sum(gc.PEDIDOS.values())} pedidos {gc.PEDIDOS}; "
          f"recusadas até agora: {len(feitos['recusados'])}")
    if a.motor == "adaption":
        print(adaption.resumo())


if __name__ == "__main__":
    main()
