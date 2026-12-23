#!/usr/bin/env python3
"""As aulas da etapa "Começar" da escola do Sola (o formato dos blocos está no topo do ../escola.py).

O texto das explicações, das perguntas e das respostas é do Sola e só vai ao ar depois de aprovado pelo mantenedor.
As citações (v, f, c) são conferidas palavra por palavra pelo escola.py com o acervo do site."""

ETAPA = {
    "id": "comecar", "titulo": "Começar",
    "para": "Para quem nunca leu a Bíblia inteira, ou nunca leu nada.",
    "fim": "No fim, você lê um capítulo sozinho, entende onde ele está na história da Bíblia e sabe dizer em que os cristãos creem.",
}

AULAS = [
 # ------------------------------------------------------------------------------------------------------------- 1
 {"id": "o-que-e-a-biblia", "titulo": "O que é a Bíblia", "min": 8,
  "aprenda": [
    "A Bíblia é a Palavra de Deus escrita. Ela foi escrita por homens de verdade: reis, pastores de ovelhas, pescadores, um médico. Cada um escreveu do seu jeito, e Deus falava por meio deles:",
    {"v": "2PE.1.21"},
    "Ela reúne 66 livros em duas partes. Toque em cada uma:",
    {"abas": [
      ["Antigo Testamento", "São 39 livros, de Gênesis a Malaquias, escritos antes de Cristo, quase tudo em hebraico. Contam como Deus criou o mundo, escolheu um povo e prometeu um Salvador.", {"v": "GEN.1.1"}],
      ["Novo Testamento", "São 27 livros, de Mateus a Apocalipse, escritos em grego no século I. Contam que o Salvador prometido veio, e o que isso muda.", {"v": "HEB.1.2", "trecho": "Mas nestes últimos falou a nós por meio do seu Filho"}]]},
    "“Testamento”, aqui, quer dizer aliança: o compromisso que Deus fez com o seu povo.",
    "E o que ela ensina, no fundo? O Breve Catecismo responde numa frase:",
    {"f": "breve-catecismo", "n": "3"}],
  "faca": [
    {"marcar": "2TI.3.16", "pede": "Paulo diz de onde a Escritura vem e para que ela serve. Toque nas quatro coisas para que ela serve.",
     "partes": ["Toda a Escritura é divinamente inspirada", "e proveitosa para ensinar,", "para mostrar erros,", "para corrigir,", "e para instruir na justiça;"],
     "certas": [1, 2, 3, 4], "erro": "Esta parte diz de onde ela vem. Procure para que ela serve.",
     "certo": "Ela ensina a verdade, mostra onde erramos, corrige e treina para viver com justiça."},
    {"abrir": "2TI.3", "texto": "Se tiver mais dois minutos, leia o capítulo inteiro e veja a quem Paulo escreve isso."}],
  "confira": [
    {"p": "Quem é o autor da Bíblia?", "o": ["Só os homens que a escreveram", "Deus, que falou por meio de homens", "Um anjo, que ditou o livro inteiro"], "c": 1,
     "e": "Os homens escreveram com as próprias palavras, conduzidos pelo Espírito Santo.", "d": "Volte a 2 Pedro 1:21: quem conduzia os que escreviam?"},
    {"p": "O que separa o Antigo do Novo Testamento?", "o": ["A vinda de Cristo", "O tamanho dos livros", "O Antigo não vale mais para os cristãos"], "c": 0,
     "e": "O Antigo promete o Salvador, e o Novo mostra que ele veio. Os dois são Palavra de Deus.", "d": "Pense no que o Antigo prometia e o Novo conta."},
    {"p": "Segundo o Breve Catecismo, o que a Bíblia ensina principalmente?", "o": ["A história do mundo antigo", "Como descobrir o futuro", "O que crer a respeito de Deus e o que ele requer de nós"], "c": 2,
     "e": "Guarde essas duas perguntas: o que devo crer? O que devo fazer?", "d": "A resposta tem duas partes: uma sobre Deus e outra sobre nós."}],
  "mais": ["Como sabemos que ela é a Palavra de Deus?", [
    "A Confissão de Westminster dá vários motivos, como a harmonia entre todas as partes da Bíblia. Mas diz que a certeza mesmo vem do Espírito Santo:",
    {"f": "westminster", "n": "1.5", "trecho": "a nossa plena persuasão e certeza de sua verdade infalível e de sua autoridade divina provém da obra interior do Espírito Santo, que dá testemunho pela Palavra e com a Palavra em nossos corações"}]],
  "leva": "Abra a Bíblia sabendo quem está falando."},

 # ------------------------------------------------------------------------------------------------------------- 2
 {"id": "como-ler-um-capitulo", "titulo": "Como achar e ler um capítulo", "min": 7,
  "aprenda": [
    "Uma referência bíblica funciona como um endereço. Toque em cada parte de João 3:16:",
    {"abas": [
      ["João", "É o livro. Alguns nomes têm um número antes: 1 Coríntios e 2 Coríntios são a primeira e a segunda carta aos Coríntios."],
      ["3", "É o capítulo: o número que vem antes dos dois-pontos."],
      ["16", "É o versículo: o número que vem depois dos dois-pontos.", {"v": "JHN.3.16"}]]},
    "Esses números não estavam no texto original. Foram postos muitos séculos depois, para ajudar a achar os trechos. Por isso, não pare num versículo só: leia o capítulo e veja o que vem antes e o que vem depois.",
    "No Sola é assim:",
    {"lista": ["Toque em **Bíblia** para escolher o livro e o capítulo.", "Ou escreva a referência na busca, como “Jo 3:16”.", "Toque num versículo para ver o que dá para fazer com ele.", "No fim do capítulo, toque em **Marcar capítulo como lido**."]},
    "Antes de ler, peça ajuda a Deus. Este versículo já é uma oração pronta:",
    {"v": "PSA.119.18"}],
  "faca": [
    {"abrir": "PSA.1", "texto": "Leia o Salmo 1 inteiro. É curto, e fala de quem ama a Palavra de Deus."},
    {"marcar": "PSA.1.1-2", "pede": "O salmo descreve o homem feliz. Toque nas duas coisas que ele faz com a Palavra de Deus.",
     "partes": ["Bem-aventurado o homem que não anda no conselho dos maus,", "nem fica parado no caminho dos pecadores,", "nem se senta junto dos escarnecedores.", "Mas sim, que tem seu prazer na Lei do SENHOR;", "e medita em sua Lei de dia e de noite."],
     "certas": [3, 4], "erro": "Isto é o que ele não faz. Procure o que ele faz com a Lei do SENHOR.",
     "certo": "Ele gosta da Palavra e volta a ela durante o dia. Meditar é isto: ler devagar e continuar pensando no que leu."}],
  "confira": [
    {"p": "Em Marcos 4:39, o que é o número 4?", "o": ["O versículo", "A página", "O capítulo"], "c": 2,
     "e": "Capítulo 4, versículo 39.", "d": "Ele vem antes dos dois-pontos."},
    {"p": "O que quer dizer 2 Timóteo?", "o": ["A segunda carta a Timóteo", "O capítulo 2 de Timóteo", "O versículo 2 de Timóteo"], "c": 0,
     "e": "O número antes do nome diz qual é o livro.", "d": "O número vem antes do nome do livro, e não depois."},
    {"p": "Por que ler o capítulo inteiro, e não só um versículo?", "o": ["Porque um versículo sozinho não é Palavra de Deus", "Porque o que vem antes e depois ajuda a entender", "Porque os capítulos são curtos"], "c": 1,
     "e": "Cada versículo faz parte de uma conversa maior.", "d": "Pense numa frase tirada do meio de uma carta."}],
  "mais": ["O que Calvino diz sobre ler com prazer", [
    {"c": "calvin", "ref": "PSA.1.2", "trecho": "somente aqueles são estudantes dignos da lei que a ela se achegam com uma mente alegre"}]],
  "leva": "Um capítulo por dia, lido inteiro, já é um bom começo."},

 # ------------------------------------------------------------------------------------------------------------- 3
 {"id": "uma-historia-so", "titulo": "A Bíblia conta uma história só", "min": 10,
  "aprenda": [
    "Os 66 livros da Bíblia foram escritos ao longo de mais de mil anos. Mesmo assim, ela conta uma história só, e o centro dela é Cristo. Foi o próprio Jesus quem ensinou a ler assim, no caminho de Emaús:",
    {"v": "LUK.24.27"},
    "Essa história tem quatro momentos. Toque em cada um:",
    {"abas": [
      ["Criação", "Deus fez todas as coisas, e tudo era bom.", {"v": "GEN.1.31", "trecho": "E viu Deus tudo o que havia feito, e eis que era bom em grande maneira."}],
      ["Queda", "O homem desobedeceu, e o pecado e a morte entraram no mundo.", {"v": "ROM.5.12"}],
      ["Redenção", "Deus prometeu um Salvador e o enviou no tempo certo.", {"v": "GAL.4.4"}],
      ["Glória", "Cristo volta, e Deus habita com o seu povo para sempre.", {"v": "REV.21.3", "trecho": "Eis que o tabernáculo de Deus está com os seres humanos; e com eles habitará, e eles serão seu povo"}]]}],
  "faca": [
    {"abrir": "GEN.3", "texto": "Leia Gênesis 3, o capítulo da queda, e volte aqui."},
    {"marcar": "GEN.3.15", "pede": "No meio do castigo, Deus faz uma promessa. Toque na parte que anuncia a derrota da serpente.",
     "partes": ["E inimizade porei entre ti e a mulher,", "e entre tua descendência e a descendência dela;", "esta te ferirá na cabeça,", "e tu lhe ferirás no calcanhar."],
     "certas": [2], "erro": "Essa parte fala da luta. Procure o golpe que decide quem vence.",
     "certo": "A serpente fere o calcanhar, mas é ferida na cabeça. É a primeira promessa do evangelho, e o resto da Bíblia mostra como Deus a cumpre."}],
  "confira": [
    {"p": "Qual é a ordem da história da Bíblia?", "o": ["Queda, criação, glória, redenção", "Criação, queda, redenção, glória", "Criação, redenção, queda, glória"], "c": 1,
     "e": "Tudo começa bom, o pecado estraga, Cristo resgata e Deus restaura para sempre.", "d": "O que vem primeiro: Gênesis 1 ou Gênesis 3?"},
    {"p": "Por que Gênesis 3:15 é tão importante?", "o": ["É a primeira promessa de que o mal será vencido", "É a primeira lei dada a Moisés", "Conta como a arca foi feita"], "c": 0,
     "e": "Antes de mandar o homem para fora do jardim, Deus já promete a vitória.", "d": "Volte ao trecho que você marcou."},
    {"p": "Em 2 Samuel 7, Deus promete a Davi um trono que não acaba. Em que parte da história você está?", "o": ["Na criação", "Na glória", "Na redenção, ainda como promessa"], "c": 2,
     "e": "O rei prometido a Davi é Cristo. O anjo diz isso a Maria em Lucas 1:32–33.", "d": "O pecado já entrou no mundo, e o Salvador ainda não veio."}],
  "mais": ["O que o Catecismo de Heidelberg diz do evangelho", [
    {"f": "heidelberg", "n": "19", "trecho": "o próprio Deus revelou primeiro no Paraíso, depois anunciou pelos santos patriarcas e profetas, prefigurou pelos sacrifícios e outras cerimônias da lei, e por fim cumpriu pelo seu Filho amado"},
    "Calvino, sobre Gênesis 3:15, também chega a Cristo:",
    {"c": "calvin", "ref": "GEN.3.15", "trecho": "necessariamente chegamos a uma cabeça única, para que encontremos a quem pertence a vitória"}]],
  "leva": "Ao abrir qualquer capítulo, pergunte: em que parte da história eu estou?"},

 # ------------------------------------------------------------------------------------------------------------- 4
 {"id": "o-que-e-um-evangelho", "titulo": "O que é um Evangelho", "min": 10,
  "aprenda": [
    "“Evangelho” quer dizer boa notícia. Antes de ser o nome de um livro, é a notícia de que Deus cumpriu o que prometeu e enviou o seu Filho para salvar. Marcos começa assim:",
    {"v": "MRK.1.1"},
    "Quatro livros contam essa notícia. O Jesus é o mesmo, e cada autor mostra um lado. Toque em cada um:",
    {"abas": [
      ["Mateus", "Mostra que Jesus é o Rei prometido, e por isso cita muito o Antigo Testamento."],
      ["Marcos", "É o mais curto e o mais rápido. Mostra Jesus agindo e caminha direto para a cruz."],
      ["Lucas", "Investigou os fatos e os pôs em ordem. Dá atenção aos pobres, às mulheres e aos estrangeiros.", {"v": "LUK.1.3", "trecho": "pareceu-me bom que também eu, que tenho me informado com exatidão desde o princípio, escrevesse-as em ordem a ti"}],
      ["João", "Escolheu alguns sinais que Jesus fez e mostra quem ele é: o Filho eterno de Deus."]]},
    "Os Evangelhos contam o que aconteceu, e contam para que você creia. João diz isso com todas as letras:",
    {"v": "JHN.20.31"}],
  "faca": [
    {"abrir": "MRK.1", "texto": "Comece hoje o Evangelho de Marcos. Repare em quantas coisas Jesus faz num capítulo só."},
    {"marcar": "MRK.1.15", "pede": "Jesus dá uma notícia e faz dois pedidos. Toque nos dois pedidos.",
     "partes": ["e dizendo: O tempo se cumpriu,", "e o Reino de Deus está perto;", "arrependei-vos,", "e crede no Evangelho."],
     "certas": [2, 3], "erro": "Esta parte é a notícia. Procure o que Jesus pede que as pessoas façam.",
     "certo": "Arrepender-se é deixar o pecado e voltar para Deus. Crer é confiar em Cristo. É assim que se responde à boa notícia."}],
  "confira": [
    {"p": "O que quer dizer “evangelho”?", "o": ["Boa notícia", "Livro sagrado", "Mandamento"], "c": 0,
     "e": "É a notícia do que Deus fez por nós em Cristo.", "d": "É algo que se anuncia, e que alegra quem ouve."},
    {"p": "Por que há quatro Evangelhos?", "o": ["Porque os três primeiros tinham erros", "Porque cada igreja escolheu o seu", "Porque quatro autores contam a mesma notícia, cada um com o seu olhar"], "c": 2,
     "e": "Lidos juntos, eles mostram mais do que um só mostraria.", "d": "O Jesus dos quatro é o mesmo."},
    {"p": "Para que João diz que escreveu o livro dele?", "o": ["Para contar tudo o que Jesus fez", "Para que creiamos em Jesus e tenhamos vida", "Para completar a história dos reis"], "c": 1,
     "e": "Ele avisa que Jesus fez muitos outros sinais, que não estão no livro (João 20:30).", "d": "Leia de novo João 20:31."}],
  "mais": ["O que é crer, no Breve Catecismo", [{"f": "breve-catecismo", "n": "86"}]],
  "leva": "Enquanto lê Marcos, guarde uma pergunta: quem é este?"},

 # ------------------------------------------------------------------------------------------------------------- 5
 {"id": "quem-e-jesus", "titulo": "Quem é Jesus, em Marcos", "min": 10,
  "aprenda": [
    "Marcos explica pouco. Ele mostra o que Jesus faz e deixa a pergunta com você. No barco, depois da tempestade, os discípulos a fazem em voz alta:",
    {"v": "MRK.4.41"},
    "O livro responde em três momentos. Toque em cada um:",
    {"abas": [
      ["No começo", "Marcos já diz a resposta na primeira linha, mas as pessoas da história ainda não sabem.", {"v": "MRK.1.1"}],
      ["No meio", "Pedro entende que Jesus é o Cristo. Logo depois, Jesus começa a ensinar que vai sofrer, morrer e ressuscitar.", {"v": "MRK.8.29"}],
      ["Na cruz", "Um soldado romano vê Jesus morrer e diz o que o livro anunciou desde o começo.", {"v": "MRK.15.39", "trecho": "Verdadeiramente este homem era Filho de Deus."}]]},
    "“Cristo” não é sobrenome. É o mesmo que Messias, o Ungido: o Rei que Deus tinha prometido enviar."],
  "faca": [
    {"ligar": "Em cada cena, Jesus mostra autoridade. Sobre o quê?", "opcoes": ["O mar e o vento", "Os espíritos maus", "O pecado", "A morte"],
     "itens": [[{"v": "MRK.1.26"}, 1], [{"v": "MRK.2.5"}, 2], [{"v": "MRK.4.39"}, 0], [{"v": "MRK.5.42", "trecho": "E logo a menina se levantou e andou, pois já tinha doze anos de idade."}, 3]],
     "erro": "Leia de novo: quem ou o que obedece a Jesus nesta cena?",
     "certo": "Em Marcos 2:7, os escribas perguntam: “Quem pode perdoar pecados, a não ser somente Deus?” A pergunta estava certa. Faltou ver quem estava na frente deles."},
    {"abrir": "MRK.2", "texto": "Leia Marcos 2 e veja como Jesus prova que pode perdoar pecados."}],
  "confira": [
    {"p": "O que quer dizer “Cristo”?", "o": ["O sobrenome de Jesus", "Professor", "O Rei ungido que Deus prometeu"], "c": 2,
     "e": "Dizer “Jesus Cristo” já é confessar que ele é o prometido.", "d": "É a mesma palavra que Messias."},
    {"p": "Depois que Pedro diz “Tu és o Cristo”, o que Jesus começa a ensinar?", "o": ["Que ele iria expulsar os romanos", "Que era necessário sofrer, morrer e ressuscitar", "Que os discípulos já sabiam tudo"], "c": 1,
     "e": "Ele é Rei, e o caminho dele passa pela cruz (Marcos 8:31).", "d": "Não era o que Pedro esperava de um rei."},
    {"p": "Por que os escribas se escandalizaram em Marcos 2?", "o": ["Porque Jesus perdoou pecados, e isso só Deus pode fazer", "Porque ele curou sem cobrar", "Porque a casa estava cheia"], "c": 0,
     "e": "Jesus cura o homem para mostrar que tem mesmo esse poder.", "d": "O escândalo começou com o que Jesus disse, antes da cura."}],
  "mais": ["Quem é Jesus, no Breve Catecismo", [{"f": "breve-catecismo", "n": "21"}]],
  "leva": "Jesus perguntou a Pedro, e pergunta a você: “E vós, quem dizeis que eu sou?”"},

 # ------------------------------------------------------------------------------------------------------------- 6
 {"id": "a-cruz-e-a-ressurreicao", "titulo": "A cruz e a ressurreição", "min": 11,
  "aprenda": [
    "A morte de Jesus não foi um acidente. Ele a anunciou várias vezes e disse para que ela serviria:",
    {"v": "MRK.10.45"},
    "Resgate é o preço que se paga para libertar alguém. Os presos éramos nós, e o preço foi a vida dele. Isaías já tinha escrito isso séculos antes:",
    {"v": "ISA.53.5"},
    "Quando Jesus morreu, rasgou-se o véu que fechava o lugar santíssimo do Templo. O caminho até Deus estava aberto (Hebreus 10:19–20):",
    {"v": "MRK.15.38"},
    "No primeiro dia da semana, o túmulo estava vazio. A cruz pagou pelos nossos pecados, e a ressurreição mostra que o pagamento foi aceito e que a morte foi vencida:",
    {"v": "ROM.4.25"}],
  "faca": [
    {"marcar": "1CO.15.3-4", "pede": "Paulo resume o evangelho em três fatos sobre Cristo. Toque nos três.",
     "partes": ["Porque primeiramente vos entreguei o que também recebi,", "que Cristo morreu por nossos pecados,", "segundo as Escrituras;", "E que foi sepultado,", "e que ressuscitou ao terceiro dia,", "segundo as Escrituras;"],
     "certas": [1, 3, 4], "erro": "Procure o que aconteceu com Cristo.",
     "certo": "Morreu, foi sepultado e ressuscitou. E Paulo diz duas vezes “segundo as Escrituras”: era o que Deus tinha prometido."},
    {"abrir": "MRK.15", "texto": "Leia Marcos 15 devagar. É o capítulo da cruz."}],
  "confira": [
    {"p": "O que é um resgate?", "o": ["Um presente para agradar alguém", "O preço pago para libertar alguém", "Um castigo que cada um paga por si"], "c": 1,
     "e": "Jesus deu a própria vida para nos libertar.", "d": "Pense em alguém preso que não pode se soltar sozinho."},
    {"p": "“Morreu por nossos pecados” quer dizer que Jesus morreu…", "o": ["no nosso lugar, para nos dar perdão", "porque também tinha pecado", "só para dar exemplo de coragem"], "c": 0,
     "e": "O castigo que nos traz a paz estava sobre ele, diz Isaías 53:5.", "d": "Volte a Isaías 53:5: de quem eram as transgressões?"},
    {"p": "E se Jesus não tivesse ressuscitado?", "o": ["Não mudaria nada, porque a cruz já bastava", "Só faltaria um final feliz", "A nossa fé seria vazia"], "c": 2,
     "e": "É o que Paulo diz em 1 Coríntios 15:17. A cruz e a ressurreição andam juntas.", "d": "Veja o que Romanos 4:25 liga à ressurreição."}],
  "mais": ["O que Calvino diz sobre Romanos 4:25", [
    {"c": "calvin", "ref": "ROM.4.25", "trecho": "nossa salvação teve início com o sacrifício, pelo qual nossos pecados foram expiados, e foi por fim completada por sua ressurreição"}]],
  "leva": "Cristo morreu por nossos pecados e ressuscitou. Tudo o mais na Bíblia gira em torno disso."},

 # ------------------------------------------------------------------------------------------------------------- 7
 {"id": "o-credo", "titulo": "O Credo: em que cremos", "min": 9,
  "aprenda": [
    "Nos primeiros séculos, quem ia ser batizado dizia em voz alta em que cria. Desse costume nasceu o Credo Apostólico. Os apóstolos não o escreveram, mas ele resume o que eles ensinaram.",
    "Ele tem três partes, como o batismo que Jesus mandou fazer:",
    {"v": "MAT.28.19", "trecho": "batizando-os em nome do Pai, do Filho, e do Espírito Santo"},
    "Toque em cada parte e leia em voz alta:",
    {"abas": [
      ["O Pai", "", {"f": "credos", "n": "apostolico", "par": 0}],
      ["O Filho", "", {"f": "credos", "n": "apostolico", "par": 1}],
      ["O Espírito", "", {"f": "credos", "n": "apostolico", "par": 2}]]},
    "Duas expressões costumam causar dúvida:",
    {"lista": ["**Desceu ao inferno.** O Catecismo Maior de Westminster (pergunta 50) explica que Cristo permaneceu “no estado dos mortos e sob o poder da morte até o terceiro dia”.",
               "**Santa Igreja católica.** “Católica” quer dizer universal: o povo de Cristo em todos os lugares e em todas as épocas."]}],
  "faca": [
    {"ligar": "O Credo vem da Bíblia. Que parte dele está em cada versículo?", "opcoes": ["Criador do céu e da terra", "Ressurgiu dos mortos", "Há de vir para julgar", "A remissão dos pecados"],
     "itens": [[{"v": "GEN.1.1"}, 0], [{"v": "1JN.1.9"}, 3], [{"v": "1CO.15.4"}, 1], [{"v": "ACT.10.42"}, 2]],
     "erro": "Procure no versículo uma palavra que lembre o Credo.",
     "certo": "O Credo não acrescenta nada à Bíblia. Ele junta em poucas linhas o que ela ensina em muitos lugares."},
    {"abrir": "/confissoes/credos/apostolico/", "titulo": "o Credo Apostólico", "texto": "Leia o Credo inteiro, de uma vez, em voz alta."}],
  "confira": [
    {"p": "Quem escreveu o Credo Apostólico?", "o": ["Os doze apóstolos, cada um com uma frase", "A Igreja antiga, resumindo o ensino dos apóstolos", "João Calvino"], "c": 1,
     "e": "Ele cresceu a partir da confissão que se fazia no batismo.", "d": "O nome fala do ensino, e não de quem escreveu."},
    {"p": "Quais são as três partes do Credo?", "o": ["Passado, presente e futuro", "Fé, esperança e amor", "O Pai, o Filho e o Espírito Santo"], "c": 2,
     "e": "Um só Deus, em três pessoas.", "d": "São as mesmas do batismo em Mateus 28:19."},
    {"p": "O que quer dizer “santa Igreja católica”?", "o": ["A Igreja de Cristo em todo lugar e em todo tempo", "Uma denominação", "O prédio onde a igreja se reúne"], "c": 0,
     "e": "Quem crê em Cristo faz parte dela.", "d": "“Católica” é uma palavra antiga para “universal”."}],
  "mais": ["A Igreja, no Catecismo de Heidelberg", [{"f": "heidelberg", "n": "54"}]],
  "leva": "Aprenda o Credo de cor. Uma parte por semana já basta."},

 # ------------------------------------------------------------------------------------------------------------- 8
 {"id": "orar-com-os-salmos", "titulo": "Orar com os Salmos", "min": 9,
  "aprenda": [
    "Na Bíblia, Deus fala conosco. Na oração, nós falamos com ele. O Breve Catecismo diz assim:",
    {"f": "breve-catecismo", "n": "98"},
    "Quem não sabe o que dizer pode começar pelos Salmos. São 150 cânticos e orações, e cabe neles tudo o que sentimos. Toque em cada tipo:",
    {"abas": [
      ["Louvor", "Para quando você quer agradecer.", {"v": "PSA.103.2"}],
      ["Tristeza", "Para quando dói, e Deus parece longe.", {"v": "PSA.13.1", "trecho": "Até quando, SENHOR, te esquecerás de mim?"}],
      ["Confissão", "Para quando você pecou.", {"v": "PSA.51.2"}],
      ["Confiança", "Para quando dá medo.", {"v": "PSA.23.4"}]]},
    "Para orar com um salmo:",
    {"lista": ["Leia devagar, em voz alta.", "Veja o que ele diz sobre Deus e sobre quem ora.", "Diga o mesmo a Deus, com as suas palavras.", "Peça e agradeça em nome de Jesus."]}],
  "faca": [
    {"ligar": "O Salmo 13 tem três movimentos. O que Davi está fazendo em cada versículo?", "opcoes": ["Conta a sua dor", "Pede socorro", "Confia e se alegra"],
     "itens": [[{"v": "PSA.13.2"}, 0], [{"v": "PSA.13.3"}, 1], [{"v": "PSA.13.5"}, 2]],
     "erro": "Repare se ele está perguntando, pedindo ou afirmando.",
     "certo": "Davi começa na dor e termina cantando, dentro da mesma oração. Você também pode começar de onde está."},
    {"escrever": "Agora ore o Salmo 23:1 com as suas palavras. Escreva uma ou duas frases.", "ver": "PSA.23.1",
     "exemplo": "Senhor, tu és o meu pastor. Estou preocupado com esta semana, e confio que tu sabes do que eu preciso. Cuida de mim. Em nome de Jesus, amém."},
    {"abrir": "PSA.23", "texto": "Leia o Salmo 23 inteiro como oração."}],
  "confira": [
    {"p": "Posso dizer a Deus que estou triste?", "o": ["Pode, e os Salmos ensinam como", "Não, seria falta de fé", "Só depois que a tristeza passar"], "c": 0,
     "e": "Davi pergunta “até quando?” e, na mesma oração, diz que confia.", "d": "Veja como começa o Salmo 13."},
    {"p": "O que é pedir “coisas conformes à sua vontade”?", "o": ["Pedir só coisas pequenas", "Pedir o que agrada a Deus, como a Palavra ensina", "Repetir sempre as mesmas palavras"], "c": 1,
     "e": "Por isso ler a Bíblia ajuda a orar: ela mostra o que Deus quer.", "d": "Pense em como se descobre a vontade de Deus."},
    {"p": "Em nome de quem oramos?", "o": ["No nosso próprio nome", "Em nome dos profetas", "Em nome de Cristo"], "c": 2,
     "e": "Chegamos a Deus por causa dele, e não por nosso merecimento.", "d": "A resposta está na pergunta 98 do Breve Catecismo."}],
  "mais": ["Calvino sobre o “até quando” de Davi", [
    {"c": "calvin", "ref": "PSA.13.1", "trecho": "quando somos por muito tempo abatidos por calamidades, e quando não percebemos nenhum sinal de auxílio divino, este pensamento inevitavelmente se impõe a nós: que Deus se esqueceu de nós"}]],
  "leva": "Quando faltarem palavras, abra um salmo e ore com ele."},

 # ------------------------------------------------------------------------------------------------------------- 9
 {"id": "tres-perguntas", "titulo": "Três perguntas para qualquer texto", "min": 10,
  "aprenda": [
    "Muita gente abre a Bíblia e já pergunta: “o que isto diz para mim?”. A pergunta é boa, mas é a terceira. Toque nas três, na ordem:",
    {"abas": [
      ["O que diz?", "Olhe só para o texto. Quem fala? Com quem? O que acontece? Que palavras se repetem?"],
      ["O que significa?", "Pense em quem leu primeiro. Leia o que vem antes e depois, e compare com outros textos da Bíblia sobre o mesmo assunto."],
      ["O que muda?", "Agora traga para a sua vida. Há algo para crer, para fazer, para confessar ou para agradecer?", {"v": "JAS.1.22"}]]},
    "Quem pula a segunda pergunta faz o texto dizer o que ele não disse. Um exemplo muito conhecido:",
    {"v": "PHP.4.13"},
    "Sozinho, ele parece prometer que tudo o que eu quiser vai dar certo. Na próxima parte, veja o que Paulo vinha dizendo."],
  "faca": [
    {"marcar": "PHP.4.12", "pede": "Este é o versículo logo antes. Paulo fala de tempos bons e de tempos ruins. Toque nos três trechos em que aparecem os tempos ruins.",
     "partes": ["Sei estar humilhado,", "e sei ter em abundância;", "em toda maneira e em todas as coisas estou instruído,", "tanto a estar farto, como a ter fome;", "tanto a ter em abundância, como a sofrer necessidade."],
     "certas": [0, 3, 4], "erro": "Aqui ainda não aparece nenhum tempo ruim.",
     "certo": "Paulo escrevia preso (Filipenses 1:13). “Todas as coisas” são a fome e a fartura: em qualquer uma delas, Cristo lhe dá força para continuar contente."},
    {"abrir": "PHP.4", "texto": "Leia Filipenses 4 e faça as três perguntas."}],
  "confira": [
    {"p": "Qual é a ordem das três perguntas?", "o": ["O que muda? O que diz? O que significa?", "O que significa? O que muda? O que diz?", "O que diz? O que significa? O que muda?"], "c": 2,
     "e": "Primeiro olhar, depois entender, depois viver.", "d": "Antes de explicar um texto, é preciso ter lido."},
    {"p": "O que Filipenses 4:13 promete?", "o": ["Que vou conseguir tudo o que eu quiser", "Que Cristo dá força na fartura e na necessidade", "Que o cristão não passa por dificuldades"], "c": 1,
     "e": "Foi o contexto que mostrou isso, e ele estava um versículo antes.", "d": "Lembre do que Paulo diz que já viveu."},
    {"p": "Um texto está difícil. Onde a Confissão de Westminster manda procurar ajuda primeiro?", "o": ["Em outros textos da Bíblia que falem com mais clareza", "Na opinião de um amigo", "Na primeira ideia que vier à cabeça"], "c": 0,
     "e": "“A regra infalível de interpretação da Escritura é a própria Escritura” (1.9).", "d": "A melhor explicação da Bíblia está na própria Bíblia."}],
  "mais": ["Calvino sobre “todas as coisas”", [
    {"c": "calvin", "ref": "PHP.4.13", "trecho": "Quando diz todas as coisas, refere-se apenas àquelas coisas que pertencem à sua vocação."},
    "Vocação, aqui, é aquilo que Deus chamou Paulo para fazer."]],
  "leva": "O que diz? O que significa? O que muda? Use as três em tudo o que ler."},

 # ------------------------------------------------------------------------------------------------------------ 10
 {"id": "marcar-anotar-lembrar", "titulo": "Marcar, anotar e lembrar", "min": 8,
  "aprenda": [
    "O que se lê e não se guarda, logo se perde. O Breve Catecismo ensina como receber a Palavra:",
    {"f": "breve-catecismo", "n": "90"},
    "Três hábitos ajudam a guardar. Toque em cada um:",
    {"abas": [
      ["Marcar", "No Sola, toque num versículo e escolha uma das quatro cores. Dê um sentido a cada uma. Por exemplo: ouro para promessas, verde para mandamentos, azul para quem Deus é, rosa para o que preciso confessar."],
      ["Anotar", "Escreva uma frase só: “aqui eu aprendi que…”. As anotações ficam em Meu estudo, no seu aparelho. Se você criar uma conta, elas aparecem também nos outros."],
      ["Lembrar", "Escolha um versículo por semana. Repita de manhã e à noite, sempre com a referência, até dizer sem olhar."]]}],
  "faca": [
    {"lembrar": "PSA.119.11", "pede": "Leia o versículo duas vezes em voz alta. Depois complete, tocando nas palavras na ordem certa.",
     "some": ["Guardei", "palavra", "coração", "pecar"],
     "certo": "Este já é o versículo da sua semana. Repita amanhã sem olhar."},
    {"abrir": "PSA.23", "texto": "Abra o Salmo 23, marque um versículo com uma cor e escreva a sua primeira anotação."}],
  "confira": [
    {"p": "Para que o salmista guardou a Palavra no coração?", "o": ["Para não pecar contra Deus", "Para ganhar discussões", "Para impressionar os outros"], "c": 0,
     "e": "Na hora da tentação, a Palavra guardada está à mão.", "d": "É a segunda metade do versículo que você completou."},
    {"p": "Qual destas anotações vai ajudar mais daqui a um ano?", "o": ["“Muito bom!”", "“Ler depois.”", "“O Senhor é pastor: ele me guia até no vale escuro.”"], "c": 2,
     "e": "Ela diz o que o texto ensina e o que isso muda.", "d": "Procure a que ainda faria sentido se você tivesse esquecido o salmo."},
    {"p": "Depois de guardar a Palavra no coração, o que falta, segundo o catecismo?", "o": ["Guardar o livro", "Praticá-la na vida", "Decorar a Bíblia inteira"], "c": 1,
     "e": "Ler, guardar e viver andam juntos.", "d": "São as últimas palavras da resposta 90."}],
  "mais": None,
  "leva": "Um versículo por semana são mais de cinquenta em um ano."},

 # ------------------------------------------------------------------------------------------------------------ 11
 {"id": "em-casa-e-na-igreja", "titulo": "A Bíblia em casa e na igreja", "min": 9,
  "aprenda": [
    "Dá para aprender muito sozinho, mas Deus não nos fez para ler sempre sozinhos. Um alto funcionário da Etiópia lia Isaías na estrada quando Filipe perguntou se ele estava entendendo. Ele respondeu:",
    {"v": "ACT.8.31", "trecho": "Como eu poderia, se alguém não me ensinar?"},
    "Deus nos dá essa ajuda em dois lugares. Toque em cada um:",
    {"abas": [
      ["Em casa", "Deus manda falar da Palavra no meio da vida comum. Dez minutos depois do jantar já servem: leiam um trecho, conversem e orem.", {"v": "DEU.6.7"}],
      ["Na igreja", "É onde a Palavra é pregada, e onde uns cuidam dos outros. O Sola ajuda no estudo, mas não substitui a sua igreja.", {"v": "HEB.10.25", "trecho": "não abandonando a nossa reunião, como é o costume de alguns."}]]},
    "O Breve Catecismo dá um lugar especial à pregação:",
    {"f": "breve-catecismo", "n": "89"}],
  "faca": [
    {"marcar": "ACT.17.11", "pede": "Os judeus de Bereia ouviram Paulo pregar. Toque nos dois trechos que contam o que eles fizeram.",
     "partes": ["E estes foram mais nobres do que os que estavam em Tessalônica,", "porque os quais receberam a palavra com toda boa vontade,", "examinando a cada dia as escrituras,", "para ver se estas coisas eram assim."],
     "certas": [1, 2], "erro": "Procure uma ação: o que eles fizeram com o que ouviram?",
     "certo": "Eles ouviram com boa vontade e conferiram na Escritura. Faça o mesmo com a pregação, com os livros e com o Sola."},
    {"escrever": "Faça o seu plano: em que dias e a que horas você vai ler, e com quem pode conversar sobre a leitura?",
     "exemplo": "De segunda a sexta, às 7h, antes do trabalho. No domingo, depois do culto, converso com a minha irmã sobre o que li."},
    {"abrir": "/familia/", "titulo": "a leitura de hoje", "texto": "Se você mora com alguém, leiam juntos a leitura de hoje. São uns cinco minutos."}],
  "confira": [
    {"p": "Com o Sola no celular, ainda preciso da igreja?", "o": ["Não, dá para aprender tudo aqui", "Sim, é onde a Palavra é pregada e onde uns cuidam dos outros", "Só no Natal e na Páscoa"], "c": 1,
     "e": "Um site ajuda a estudar. Quem pastoreia, batiza e consola é a igreja.", "d": "Volte a Hebreus 10:25."},
    {"p": "O que os judeus de Bereia nos ensinam a fazer com uma pregação?", "o": ["Desconfiar de tudo", "Aceitar sem pensar", "Ouvir com boa vontade e conferir na Bíblia"], "c": 2,
     "e": "As duas coisas juntas. Nem o apóstolo Paulo ficou de fora.", "d": "São os dois trechos que você marcou."},
    {"p": "Moro sozinho. Como fica a leitura em casa?", "o": ["Leio e oro sozinho, e converso com alguém da igreja", "Fica para quando eu tiver família", "Basta ouvir o culto"], "c": 0,
     "e": "A Confissão de Westminster fala do culto “nas famílias” e também “em secreto, cada um por si mesmo” (21.6).", "d": "O etíope também lia sozinho, e Deus mandou alguém para conversar com ele."}],
  "mais": ["A Confissão de Westminster sobre o culto em casa", [
    {"f": "westminster", "n": "21.6", "trecho": "Deus deve ser adorado em toda parte, em espírito e em verdade; tanto nas famílias, em particular, diariamente, e em secreto, cada um por si mesmo, como, mais solenemente, nas assembleias públicas"}]],
  "leva": "Leia sozinho, leia em casa e ouça na igreja."},

 # ------------------------------------------------------------------------------------------------------------ 12
 {"id": "revisao", "titulo": "Revisão: explique com as suas palavras", "min": 15,
  "aprenda": [
    "Esta aula é diferente: agora quem explica é você. O texto é Marcos 10:35–45. Dois discípulos pedem um favor a Jesus, e a resposta dele surpreende todo mundo.",
    {"abrir": "MRK.10", "texto": "Leia os versículos 35 a 45, duas vezes."},
    "Enquanto lê, lembre das três perguntas:",
    {"lista": ["O que diz?", "O que significa?", "O que muda?"]},
    "A frase mais importante do trecho você já conhece:",
    {"v": "MRK.10.45"}],
  "faca": [
    {"escrever": "O que diz? Conte o que acontece, em poucas linhas.",
     "exemplo": "Tiago e João pedem os melhores lugares na glória de Jesus. Os outros dez ficam irritados. Jesus diz que, entre os discípulos, grande é quem serve, e que ele mesmo veio para servir e dar a vida."},
    {"escrever": "O que significa? O que Jesus está ensinando?",
     "exemplo": "No reino de Jesus, ser grande é servir. A razão está no versículo 45: o próprio Rei veio servir e pagar o nosso resgate. A morte dele nos salva e também nos mostra como viver."},
    {"escrever": "O que muda? O que você vai crer, confessar ou fazer?",
     "exemplo": "Crer que Jesus pagou o meu resgate. Confessar que eu também quero o melhor lugar. Servir alguém em casa hoje, sem esperar elogio."}],
  "confira": [
    {"p": "Em que parte da história da Bíblia está Marcos 10?", "o": ["Na criação", "Na redenção: Cristo veio e está a caminho da cruz", "Na glória"], "c": 1,
     "e": "Em Marcos 10:33–34, um pouco antes, Jesus fala da morte e da ressurreição que vêm pela frente.", "d": "O Salvador já veio e ainda não morreu."},
    {"p": "Por que os discípulos devem servir uns aos outros?", "o": ["Porque Jesus veio para servir e deu a vida por eles", "Para merecer a salvação", "Para ficarem conhecidos"], "c": 0,
     "e": "Primeiro ele nos resgata, depois nós servimos.", "d": "O versículo 45 começa com “Porque”."},
    {"p": "Um amigo pergunta em que você crê. O que pode ajudar a responder em poucas linhas?", "o": ["Uma lista de regras", "A história da sua igreja", "O Credo Apostólico"], "c": 2,
     "e": "O Pai, o Filho e o Espírito Santo, em três partes. E depois conte o que Cristo fez por você.", "d": "É o resumo da aula 7."}],
  "mais": ["Calvino sobre o resgate", [
    {"c": "calvin", "ref": "MAT.20.28", "trecho": "a sua vida é o preço da nossa redenção"}]],
  "leva": "Você já lê um capítulo sozinho, sabe onde ele está na história e sabe dizer em que os cristãos creem. A próxima etapa é Fundamentos."},
]
