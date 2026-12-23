#!/usr/bin/env python3
"""As aulas da etapa "Fundamentos" da escola do Sola (o formato dos blocos está no topo do ../escola.py).

O texto das explicações, das perguntas e das respostas é do Sola e só vai ao ar depois de aprovado pelo mantenedor.
As citações (v, f, c) são conferidas palavra por palavra pelo escola.py com o acervo do site."""

ETAPA = {
    "id": "fundamentos", "titulo": "Fundamentos",
    "para": "A fé cristã em ordem, e como ler cada tipo de livro.",
    "fim": "No fim, você explica a fé cristã em ordem, da criação à volta de Cristo, e sabe como ler cada tipo de livro da Bíblia.",
}

AULAS = [
 # ------------------------------------------------------------------------------------------------------------- 1
 {"id": "deus-a-criacao-e-a-queda", "titulo": "Deus, a criação e a queda", "min": 10,
  "aprenda": [
    "Nesta etapa você vai ver a fé cristã em ordem, e tudo começa em Deus. À pergunta “Que é Deus?”, o Breve Catecismo responde com uma frase que vale a pena aprender de cor:",
    {"f": "breve-catecismo", "n": "4"},
    "Ele é um só Deus em três pessoas: o Pai, o Filho e o Espírito Santo. Não precisava de nada, e criou o mundo porque quis:",
    {"v": "REV.4.11", "trecho": "tu criaste todas as coisas, e por causa da tua vontade elas são e foram criadas!"},
    "E nós? Toque em cada parte:",
    {"abas": [
      ["Como Deus nos fez", "Fomos feitos à imagem de Deus, para conhecê-lo, obedecer a ele e cuidar do que ele fez. Por isso toda pessoa tem valor.", {"v": "GEN.1.27"}],
      ["A queda", "Adão representava todos nós. Quando ele desobedeceu, caímos com ele.", {"v": "ROM.5.19", "trecho": "pela desobediência de um só homem muitos foram feitos pecadores"}],
      ["O que ficou", "A imagem de Deus não se apagou, mas ficou estragada. Nascemos inclinados ao mal e não conseguimos voltar para Deus sozinhos.", {"v": "ROM.3.23"}]]},
    "O que é, então, o pecado?",
    {"f": "breve-catecismo", "n": "14"},
    "Ele tem dois lados: fazer o que Deus proíbe e deixar de fazer o que ele manda."],
  "faca": [
    {"ligar": "As palavras do catecismo vêm da Bíblia. Qual delas está em cada versículo?", "opcoes": ["Infinito", "Eterno", "Imutável", "Santo"],
     "itens": [[{"v": "PSA.102.27", "trecho": "teus anos nunca se acabarão."}, 1], [{"v": "1KI.8.27", "trecho": "Eis que os céus, os céus dos céus, não te podem conter"}, 0],
               [{"v": "ISA.6.3"}, 3], [{"v": "MAL.3.6", "trecho": "Porque eu o SENHOR, não me mudo"}, 2]],
     "erro": "Pense no que o versículo diz de Deus: o tamanho, o tempo, a mudança ou a pureza?",
     "certo": "Infinito: nada o contém. Eterno: não começa nem acaba. Imutável: não muda. Santo: não há mal nele."},
    {"abrir": "GEN.1", "texto": "Leia Gênesis 1 e conte quantas vezes Deus vê que o que fez é bom."}],
  "confira": [
    {"p": "Por que Deus criou o mundo?", "o": ["Porque estava sozinho e queria companhia", "Porque quis, para a sua glória", "Porque precisava de quem o servisse"], "c": 1,
     "e": "O Pai já amava o Filho “antes da fundação do mundo” (João 17:24). Deus não criou por falta de nada.", "d": "Volte a Apocalipse 4:11: por causa de quê as coisas foram criadas?"},
    {"p": "Eu sabia que devia ajudar alguém e não ajudei. Isso é pecado?", "o": ["Não, porque não fiz mal a ninguém", "Só se a pessoa se machucou por minha causa", "É, porque não fiz o que Deus manda"], "c": 2,
     "e": "Tiago 4:17 diz: “quem sabe fazer o bem, e não o faz, comete pecado”.", "d": "Lembre dos dois lados do pecado."},
    {"p": "O pecado de Adão tem a ver comigo?", "o": ["Tem: ele representava todos nós", "Não: cada pessoa nasce sem pecado e começa do zero", "Só serve de mau exemplo"], "c": 0,
     "e": "Parece injusto? Repare no resto de Romanos 5:19: é também “pela obediência de um só”, Cristo, que muitos são justificados.", "d": "Veja o que Romanos 5:19 diz que aconteceu com muitos."}],
  "mais": ["Calvino sobre o Deus que não muda", [
    {"c": "calvin", "ref": "PSA.90.2", "trecho": "para que os homens não julguem a natureza de Deus pela sua própria condição flutuante, ele é aqui colocado num estado de tranquilidade firme e não perturbada"}]],
  "leva": "Comece sempre por quem Deus é. O resto depende disso."},

 # ------------------------------------------------------------------------------------------------------------- 2
 {"id": "as-aliancas", "titulo": "As alianças, de Adão a Cristo", "min": 11,
  "aprenda": [
    "Uma aliança, ou pacto, é um compromisso em que Deus se liga ao seu povo, faz promessas e dá ordens. O centro dela aparece muitas vezes na Bíblia:",
    {"v": "JER.31.33", "trecho": "eu serei o Deus deles, e eles serão meu povo."},
    "A Confissão de Westminster (capítulo 7) fala de dois pactos. No **pacto das obras**, Deus prometeu vida a Adão se ele obedecesse, e Adão caiu. No **pacto da graça**, Deus oferece vida a pecadores por meio de Cristo e pede que creiam nele.",
    "O pacto da graça foi sendo mostrado aos poucos. Toque em cada momento:",
    {"abas": [
      ["Noé", "Deus promete conservar o mundo. A história da salvação vai continuar.", {"v": "GEN.9.11"}],
      ["Abraão", "Deus promete uma família e, por meio dela, bênção para todos os povos.", {"v": "GEN.12.3", "trecho": "serão benditas em ti todas as famílias da terra."}],
      ["Moisés", "Deus tira o povo do Egito e depois lhe dá a lei.", {"v": "EXO.20.2"}],
      ["Davi", "Deus promete um rei cujo trono não acaba.", {"v": "2SA.7.16"}],
      ["Cristo", "As promessas se cumprem nele. É a nova aliança, que aqui a Bíblia Livre chama de “Novo Testamento”.", {"v": "LUK.22.20"}]]},
    "A forma mudou. Antes havia sacrifícios e circuncisão, e hoje temos a pregação, o Batismo e a Ceia. O Salvador é o mesmo."],
  "faca": [
    {"ligar": "A quem Deus fez cada promessa?", "opcoes": ["A Noé", "A Abraão", "A Davi", "Ao povo da nova aliança"],
     "itens": [[{"v": "GEN.17.5", "trecho": "te pus por pai de multidão de nações."}, 1], [{"v": "GEN.9.13"}, 0], [{"v": "HEB.8.12"}, 3], [{"v": "PSA.89.4", "trecho": "Confirmarei tua semente para sempre, e farei teu trono continuar de geração em geração."}, 2]],
     "erro": "Procure a pista: um arco nas nuvens, uma multidão, um trono ou o perdão.",
     "certo": "São promessas diferentes, e uma prepara a outra. Todas levam a Cristo."},
    {"marcar": "HEB.8.10", "pede": "Hebreus repete a promessa da nova aliança. Toque nos dois trechos em que Deus diz o que vai fazer dentro de nós.",
     "partes": ["Este, pois, é o pacto que farei com o povo de Israel depois daqueles dias, diz o Senhor:", "Porei minhas leis nas mentes deles,", "e as escreverei em seus corações.", "Eu serei o Deus deles,", "e eles serão o meu povo."],
     "certas": [1, 2], "erro": "Este trecho fala de outra coisa. Procure “mentes” e “corações”.",
     "certo": "A lei que estava em tábuas de pedra agora é escrita por dentro. O que Deus pede, ele mesmo dá."},
    {"abrir": "HEB.8", "texto": "Leia Hebreus 8. É curto e compara a antiga aliança com a nova."}],
  "confira": [
    {"p": "Como alguém era salvo antes de Cristo vir?", "o": ["Guardando a lei sem falhar uma vez sequer", "Pela fé no Salvador prometido", "Oferecendo um sacrifício por cada pecado"], "c": 1,
     "e": "Abraão “creu ao SENHOR, e contou-lhe por justiça” (Gênesis 15:6). Os sacrifícios apontavam para Cristo.", "d": "Pense em Abraão, que viveu antes da lei. O que Deus contou a favor dele?"},
    {"p": "No Êxodo, o que veio primeiro: a libertação ou a lei?", "o": ["A libertação", "A lei: só sairia do Egito quem obedecesse", "As duas no mesmo dia"], "c": 0,
     "e": "Deus salva e depois ensina a viver. Essa ordem vale também para nós.", "d": "Veja como Êxodo 20:2 começa: Deus lembra o que já fez."},
    {"p": "O que muda do Antigo para o Novo Testamento?", "o": ["Deus: antes era severo, e agora é amoroso", "O caminho: antes pelas obras, e agora pela fé", "O modo de mostrar a mesma graça"], "c": 2,
     "e": "Antes, por promessas e figuras. Agora, às claras, em Cristo.", "d": "Abraão e nós fomos salvos pelo mesmo Salvador."}],
  "mais": ["Um só pacto da graça", [
    {"f": "westminster", "n": "7.6", "trecho": "Não há, portanto, dois pactos da graça diferentes em substância, mas um e o mesmo sob diversas dispensações"},
    "“Dispensações”, aqui, são os modos como Deus administrou o mesmo pacto em cada época.",
    "Os batistas reformados também creem num só pacto da graça, mas explicam de outro jeito como ele aparece no Antigo Testamento (Confissão de 1689, capítulo 7)."]],
  "leva": "Ao ler o Antigo Testamento, procure a promessa. Ela leva a Cristo."},

 # ------------------------------------------------------------------------------------------------------------- 3
 {"id": "profeta-sacerdote-e-rei", "titulo": "Cristo: profeta, sacerdote e rei", "min": 10,
  "aprenda": [
    "No Antigo Testamento, derramava-se óleo sobre quem Deus separava para um serviço: sacerdotes, reis e também profetas (1 Reis 19:16). “Cristo” quer dizer Ungido, e ele é os três ao mesmo tempo. Toque em cada um:",
    {"abas": [
      ["Profeta", "Ele nos fala da parte de Deus.", {"f": "breve-catecismo", "n": "24"}],
      ["Sacerdote", "Ele se apresenta a Deus por nós.", {"f": "breve-catecismo", "n": "25"}],
      ["Rei", "Ele governa e protege o seu povo.", {"f": "breve-catecismo", "n": "26"}]]},
    "Precisamos dos três. Não sabemos o caminho, e ele nos ensina. Somos culpados, e ele nos perdoa. Somos fracos, e ele nos governa e nos defende.",
    "Os sacerdotes de Israel morriam e eram substituídos. Cristo ressuscitou, e o trabalho dele não para:",
    {"v": "HEB.7.25"}],
  "faca": [
    {"ligar": "Que trabalho de Cristo aparece em cada versículo?", "opcoes": ["Profeta", "Sacerdote", "Rei"],
     "itens": [[{"v": "MAT.28.18", "trecho": "Todo o poder me é dado no céu e na terra."}, 2], [{"v": "JHN.15.15", "trecho": "tudo quanto ouvi de meu Pai eu tenho vos feito conhecer."}, 0],
               [{"v": "HEB.9.26", "trecho": "ele se manifestou de uma vez por todas para aniquilar o pecado pelo sacrifício de si mesmo."}, 1], [{"v": "JHN.6.68", "trecho": "Tu tens as palavras da vida eterna"}, 0]],
     "erro": "Ele está ensinando, oferecendo um sacrifício ou governando?",
     "certo": "O profeta traz a Palavra, o sacerdote traz o sacrifício e o rei tem o poder."},
    {"marcar": "HEB.1.3", "pede": "Um trecho mostra o trabalho do Sacerdote, e outro mostra o Rei no trono. Toque nos dois.",
     "partes": ["O Filho é o resplendor da sua glória,", "a expressa imagem da sua pessoa,", "e sustenta todas as coisas pela sua palavra de poder.", "E, depois de fazer por si mesmo a purificação dos nossos pecados,", "sentou-se à direita da Majestade nas alturas;"],
     "certas": [3, 4], "erro": "Esta parte diz quem o Filho é. Procure a purificação dos pecados e o trono.",
     "certo": "Primeiro o sacrifício, depois o trono. Ele se sentou porque o sacrifício estava completo."},
    {"abrir": "HEB.1", "texto": "Leia Hebreus 1. No versículo 2 está o Profeta: Deus “falou a nós por meio do seu Filho”."}],
  "confira": [
    {"p": "O que Cristo faz hoje como sacerdote?", "o": ["Intercede por nós diante do Pai", "Oferece um novo sacrifício a cada domingo", "Espera que cada um faça a sua parte"], "c": 0,
     "e": "O sacrifício foi feito uma vez só. A intercessão continua.", "d": "Volte a Hebreus 7:25: ele vive para sempre para quê?"},
    {"p": "Quero saber o que Deus quer de mim. Como Cristo me ajuda?", "o": ["Como rei, mandando um sinal", "Como sacerdote, decidindo tudo no meu lugar", "Como profeta, ensinando pela Palavra"], "c": 2,
     "e": "Por isso, abrir a Bíblia é ouvir Cristo.", "d": "Qual dos três traz a Palavra de Deus até nós?"},
    {"p": "Dá para ter Cristo como Salvador e não como Rei?", "o": ["Dá: primeiro aceito o Salvador, e o Rei fica para depois", "Não: quem o recebe recebe os três", "Dá, se eu for à igreja"], "c": 1,
     "e": "Quem nos perdoa é o mesmo que nos governa. As duas coisas são para o nosso bem.", "d": "Cristo pode ser dividido em partes?"}],
  "mais": ["E por que nós somos chamados cristãos?", [
    "O Catecismo de Heidelberg faz essa pergunta e responde com os mesmos três ofícios. Procure o profeta que confessa, o sacerdote que se oferece e o rei que luta:",
    {"f": "heidelberg", "n": "32"}]],
  "leva": "Ouça o Profeta, confie no Sacerdote e obedeça ao Rei."},

 # ------------------------------------------------------------------------------------------------------------- 4
 {"id": "como-deus-salva", "titulo": "Como Deus salva", "min": 12,
  "aprenda": [
    "A salvação é obra de Deus, do começo ao fim. Paulo resume assim:",
    {"v": "EPH.2.8-9"},
    "Cristo a conquistou na cruz, e o Espírito Santo a traz até nós, unindo-nos a Cristo pela fé. Quem está unido a Cristo recebe tudo isto:",
    {"abas": [
      ["Chamado", "O evangelho é anunciado a todos. Quando o Espírito dá um coração novo, a pessoa ouve e crê.", {"v": "EZK.36.26"}],
      ["Justificação", "Deus declara justo quem crê, por causa de Cristo. É como a sentença de um juiz, dada de uma vez.", {"f": "breve-catecismo", "n": "33"}],
      ["Adoção", "Quem foi perdoado também é recebido como filho.", {"v": "JHN.1.12"}],
      ["Santificação", "Deus vai nos tornando santos de verdade, aos poucos, a vida inteira.", {"f": "breve-catecismo", "n": "35"}],
      ["Glorificação", "Quando Cristo voltar, o nosso corpo ressuscita, e o pecado acaba para sempre.", {"v": "1JN.3.2"}]]},
    "Não confunda duas delas. A **justificação** é o que Deus declara sobre nós, de uma vez. A **santificação** é o que Deus faz em nós, aos poucos. Uma nunca vem sem a outra."],
  "faca": [
    {"ligar": "O que cada versículo mostra?", "opcoes": ["O chamado", "A justificação", "A adoção", "A santificação"],
     "itens": [[{"v": "ACT.16.14", "trecho": "o coração da qual o Senhor abriu, para que prestasse atenção ao que Paulo dizia."}, 0], [{"v": "2CO.3.18", "trecho": "somos transformados de glória em glória, segundo a mesma imagem, como pelo Espírito do Senhor."}, 3],
               [{"v": "GAL.4.6"}, 2], [{"v": "2CO.5.21"}, 1]],
     "erro": "Pergunte: Deus está abrindo o coração, declarando justo, recebendo como filho ou transformando?",
     "certo": "Em todos é Deus quem age. E nós cremos, oramos e obedecemos porque ele agiu primeiro."},
    {"marcar": "EPH.2.8-9", "pede": "Toque nos dois trechos que dizem de onde a salvação não vem.",
     "partes": ["Porque pela graça sois salvos,", "por meio da fé;", "e isto não vem de vós;", "é dom de Deus;", "não por obras,", "para que ninguém tenha orgulho de si mesmo."],
     "certas": [2, 4], "erro": "Procure os dois “não”.",
     "certo": "Não vem de nós nem do que fazemos. A fé é a mão vazia que recebe o presente."},
    {"abrir": "EPH.2", "texto": "Leia Efésios 2 e veja o “antes” e o “agora” de quem Deus salvou."}],
  "confira": [
    {"p": "Qual destas frases fala da justificação?", "o": ["“Aos poucos, estou deixando de mentir.”", "“Deus me declarou justo por causa de Cristo.”", "“Um dia vou ressuscitar com um corpo perfeito.”"], "c": 1,
     "e": "A primeira fala da santificação, e a última, da glorificação.", "d": "Procure a sentença do juiz."},
    {"p": "Se somos salvos pela graça, para que servem as boas obras?", "o": ["Para completar o que faltou na cruz", "Para nada, já que a graça basta", "São fruto da salvação"], "c": 2,
     "e": "Efésios 2:10 vem logo depois e diz que fomos “criados em Cristo Jesus para as boas obras”.", "d": "O que nasce primeiro: a árvore ou o fruto?"},
    {"p": "Creio em Cristo e caí de novo no mesmo pecado. Deus desistiu de mim?", "o": ["Não: ele termina o que começa", "Sim, porque eu já devia ter aprendido", "Só se eu cair mais uma vez"], "c": 0,
     "e": "“Aquele que começou a boa obra em vós irá completá-la” (Filipenses 1:6). Então confesse e levante. A promessa não é licença para pecar, e sim força para recomeçar.", "d": "A salvação depende da firmeza de quem?"}],
  "mais": ["E antes de tudo isso?", [
    "Por trás do chamado está a escolha de Deus, feita antes de o mundo existir:",
    {"v": "EPH.1.4"},
    "Paulo fala da eleição para dar segurança e humildade a quem crê. A etapa Avançado volta a isso na aula “Dort e as doutrinas da graça”."]],
  "leva": "Deus nos declara justos de uma vez e nos torna santos aos poucos. As duas coisas são graça."},

 # ------------------------------------------------------------------------------------------------------------- 5
 {"id": "os-dez-mandamentos", "titulo": "Os Dez Mandamentos hoje", "min": 11,
  "aprenda": [
    "Os Dez Mandamentos não começam com uma ordem. Começam com o que Deus fez:",
    {"v": "EXO.20.2"},
    "Primeiro Deus libertou o povo, depois ensinou como vive quem é livre. Obedecer não compra a salvação. É a resposta de quem foi salvo. Jesus resumiu a lei em dois mandamentos:",
    {"abas": [
      ["Amar a Deus", "São os quatro primeiros: não ter outros deuses, não adorar imagens, honrar o nome de Deus e guardar o dia dele.", {"v": "MAT.22.37", "trecho": "Amarás ao Senhor teu Deus com todo o teu coração, com toda a tua alma, e com todo o teu entendimento"}],
      ["Amar o próximo", "São os seis últimos: honrar pai e mãe, não matar, não adulterar, não furtar, não dar falso testemunho e não cobiçar.", {"v": "MAT.22.39", "trecho": "Amarás o teu próximo como a ti mesmo."}]]},
    "A lei de Deus nos serve de três modos:",
    {"lista": ["**Espelho:** mostra o nosso pecado e nos leva a Cristo (Romanos 3:20).", "**Freio:** ajuda a segurar o mal no mundo (1 Timóteo 1:9).", "**Guia:** ensina quem já foi salvo a agradar a Deus (Salmo 119:105)."]},
    "E cada mandamento vai mais fundo do que parece. Ele proíbe um pecado, pede o bem contrário e alcança até o coração."],
  "faca": [
    {"ligar": "O Novo Testamento retoma os mandamentos. Qual deles está em cada versículo?", "opcoes": ["Não ter outros deuses", "Não matar", "Não adulterar", "Não dar falso testemunho"],
     "itens": [[{"v": "MAT.5.22", "trecho": "qualquer um que se irar contra seu irmão sem razão será réu do julgamento."}, 1], [{"v": "EPH.4.25", "trecho": "abandonai a mentira, e falai a verdade cada um ao seu próximo"}, 3],
               [{"v": "1JN.5.21", "trecho": "Filhinhos, guardai-vos dos ídolos."}, 0], [{"v": "MAT.5.28", "trecho": "qualquer um que olhar para uma mulher para a cobiçar, em seu coração já adulterou com ela."}, 2]],
     "erro": "Que pecado o versículo quer arrancar pela raiz?",
     "certo": "Jesus não afrouxou a lei. Ele mostrou que ela sempre chegou ao coração."},
    {"marcar": "EPH.4.28", "pede": "Paulo aplica o “não furtarás”. Toque em tudo o que entra no lugar do furto.",
     "partes": ["O que furtava, não furte mais;", "em vez disso, trabalhe,", "operando com as mãos o bem,", "para que tenha o que repartir com o que tiver necessidade."],
     "certas": [1, 2, 3], "erro": "Este é o pecado que acaba. Procure o bem que entra no lugar dele.",
     "certo": "O mandamento não para em “não pegue”. Quem tirava dos outros agora trabalha para ter o que dar."},
    {"abrir": "EXO.20", "texto": "Leia Êxodo 20 e procure os dez."}],
  "confira": [
    {"p": "Por que o cristão obedece aos mandamentos?", "o": ["Por gratidão a quem já o salvou", "Para ganhar a salvação com as próprias forças", "Para Deus ficar devendo a ele"], "c": 0,
     "e": "“Se me amais, guardai meus mandamentos”, diz Jesus (João 14:15).", "d": "Lembre da ordem de Êxodo 20: primeiro a libertação."},
    {"p": "Nunca matei ninguém. Já cumpri o “não matarás”?", "o": ["Já: ele fala só de tirar a vida de alguém", "Não: ele inclui a raiva e o desprezo", "Só se eu nunca desejei a morte de alguém"], "c": 1,
     "e": "Diante da lei inteira, ninguém passa. É assim que ela nos leva a Cristo.", "d": "Volte ao que Jesus diz em Mateus 5:22."},
    {"p": "E as leis de Moisés sobre sacrifícios?", "o": ["Valem hoje como os Dez Mandamentos", "Foram um engano de Moisés", "Cumpriram-se em Cristo"], "c": 2,
     "e": "A Confissão de Westminster (19.3) as chama de leis cerimoniais. A aula 8 volta a esse assunto.", "d": "Para quem apontava o cordeiro que morria?"}],
  "mais": ["Por que algumas igrejas numeram diferente?", [
    "A Bíblia diz que são dez (Deuteronômio 4:13), mas não põe um número em cada um. Católicos e luteranos juntam os dois primeiros e dividem em dois o da cobiça. As igrejas reformadas deixam separado o das imagens. O texto é o mesmo.",
    "Calvino mostra até onde vai o “não furtarás”:",
    {"c": "calvin", "ref": "EXO.20.15", "trecho": "não são apenas ladrões aqueles que furtam às escondidas os bens alheios, mas também aqueles que buscam lucro com a perda dos outros"}]],
  "leva": "A lei mostra o pecado, Cristo perdoa, e quem foi perdoado aprende a obedecer."},

 # ------------------------------------------------------------------------------------------------------------- 6
 {"id": "a-oracao-do-senhor", "titulo": "A oração do Senhor", "min": 10,
  "aprenda": [
    "Os discípulos pediram: “Senhor, ensina-nos a orar” (Lucas 11:1). A resposta de Jesus é uma oração curta, que serve de modelo para todas as outras. Toque em cada parte:",
    {"abas": [
      ["Pai nosso", "Antes de pedir, lembre com quem você fala. Ele é Pai, e quer ouvir. Está nos céus, e tudo pode.", {"v": "MAT.7.11", "trecho": "quanto mais o vosso Pai, que está nos céus, dará coisas boas aos que lhe pedirem!"}],
      ["Três pedidos sobre Deus", "O nome dele, o Reino dele e a vontade dele. Eles vêm primeiro.", {"v": "MAT.6.33", "trecho": "Mas buscai primeiramente o Reino de Deus e a sua justiça"}],
      ["Três pedidos sobre nós", "O pão de hoje, o perdão pelo que já fizemos e a proteção para o que vem pela frente."],
      ["O fim", "A oração termina em louvor: o Reino, o poder e a glória são dele. E o “Amém” diz que confiamos que ele nos ouve."]]},
    "Você pode orar com essas palavras mesmas. E pode usá-las como roteiro: pare em cada pedido e diga a Deus, do seu jeito, o que ele tem a ver com o seu dia.",
    "Uma parte costuma assustar: “assim como nós também perdoamos”. O nosso perdão não paga o de Deus. O Breve Catecismo explica:",
    {"f": "breve-catecismo", "n": "105", "trecho": "pedimos que Deus, por amor de Cristo, perdoe gratuitamente todos os nossos pecados; o que somos tanto mais encorajados a pedir porque, pela sua graça, somos capacitados a perdoar de coração aos outros"}],
  "faca": [
    {"lembrar": "MAT.6.9-13", "pede": "Talvez você saiba esta oração com outras palavras. Leia como ela está na Bíblia Livre e depois complete.",
     "some": ["santificado", "Reino", "vontade", "pão", "perdoa-nos", "tentação", "glória"],
     "certo": "São seis pedidos, e os três primeiros são sobre Deus."},
    {"escrever": "Escolha um dos seis pedidos e ore com as suas palavras. Escreva duas ou três frases.",
     "exemplo": "Pai, seja feita a tua vontade no meu trabalho. Eu queria que tudo se resolvesse logo, mas confio que tu sabes o que é melhor. Ajuda-me a obedecer hoje, mesmo sem entender tudo."},
    {"abrir": "MAT.6", "texto": "Leia Mateus 6 e veja o que Jesus diz antes e depois da oração."}],
  "confira": [
    {"p": "Por que os pedidos sobre Deus vêm antes dos nossos?", "o": ["Para Deus ficar de bom humor e nos atender", "Porque a glória de Deus vem primeiro", "Porque Deus não se importa com os nossos"], "c": 1,
     "e": "Quem ora “seja feita a tua vontade” já pede o pão de outro jeito.", "d": "O pão de cada dia também está na oração. Então por que não vem primeiro?"},
    {"p": "Por que Jesus ensina a dizer “Pai nosso”, e não “Pai meu”?", "o": ["Porque a oração só vale em grupo", "Porque soa melhor em voz alta", "Porque oramos com os irmãos e por eles"], "c": 2,
     "e": "É o que diz a resposta 100 do Breve Catecismo. Até sozinho no quarto, você ora como parte de uma família.", "d": "Quem mais tem esse Pai?"},
    {"p": "Se Deus já sabe do que preciso, para que pedir?", "o": ["Porque o Pai quer que confiemos nele", "Para ele não esquecer do que precisamos", "Não precisa: basta esperar"], "c": 0,
     "e": "Jesus diz que o Pai já sabe (Mateus 6:8) e, na frase seguinte, ensina a pedir.", "d": "Veja o que Jesus faz logo depois de dizer que o Pai já sabe."}],
  "mais": ["O que quer dizer “amém”", [
    {"f": "heidelberg", "n": "129"},
    {"abrir": "/palavras/amem/", "titulo": "a página do “amém”", "texto": "De onde vem a palavra, e por que Jesus começava frases com ela."}]],
  "leva": "Ore devagar. Cada pedido dá uma oração inteira."},

 # ------------------------------------------------------------------------------------------------------------- 7
 {"id": "a-igreja-o-batismo-e-a-ceia", "titulo": "A igreja, o batismo e a ceia", "min": 10,
  "aprenda": [
    "Cristo não salva pessoas soltas. Ele forma um povo:",
    {"v": "1CO.12.27"},
    "Para esse povo crescer, Deus usa meios simples: a Palavra, os sacramentos e a oração. Um **sacramento** é um sinal que se vê e se toca, dado por Cristo, para mostrar e confirmar a promessa do evangelho. São dois. Toque em cada um:",
    {"abas": [
      ["O Batismo", "É o sinal da entrada no povo de Deus. A água é recebida uma vez só.", {"f": "breve-catecismo", "n": "94"}],
      ["A Ceia do Senhor", "É o sinal da mesa. O pão e o vinho se repetem até Cristo voltar.", {"v": "1CO.11.26"}]]},
    "O sinal não salva por si mesmo. Mas também não é enfeite: por meio dele, Deus fortalece a fé de quem crê. O Breve Catecismo diz de onde vem a força:",
    {"f": "breve-catecismo", "n": "91", "trecho": "não por alguma virtude que haja neles ou naquele que os administra, mas somente pela bênção de Cristo e pela operação do seu Espírito naqueles que os recebem pela fé"}],
  "faca": [
    {"marcar": "ACT.2.42", "pede": "No dia de Pentecostes, quase três mil pessoas foram batizadas. Toque nas quatro coisas em que elas perseveravam.",
     "partes": ["E eles perseveravam", "na doutrina dos apóstolos,", "na comunhão,", "no partir do pão,", "e nas orações."],
     "certas": [1, 2, 3, 4], "erro": "Isto é o começo da frase. Em que eles perseveravam?",
     "certo": "A Palavra, a vida em comum, a mesa e a oração. É isso que se procura numa igreja, ainda hoje."},
    {"escrever": "Se você já foi batizado, escreva o que o seu batismo diz sobre você. Se não foi, escreva uma pergunta que faria a um pastor.",
     "exemplo": "O meu batismo diz que eu pertenço a Cristo e que só o sangue dele lava os meus pecados. Isso continua verdade nos dias em que não sinto nada."},
    {"abrir": "ACT.2", "texto": "Leia Atos 2: a pregação de Pedro, os batismos e a vida da primeira igreja."}],
  "confira": [
    {"p": "Quais são os dois sacramentos que Cristo deu à igreja?", "o": ["O Batismo e a Ceia", "A Páscoa e o Natal", "O jejum e o dízimo"], "c": 0,
     "e": "Ele mandou batizar (Mateus 28:19) e disse da Ceia: “fazei isto em memória de mim” (1 Coríntios 11:24).", "d": "Um usa água, e o outro usa pão e vinho."},
    {"p": "O que a Ceia anuncia?", "o": ["O nosso esforço para merecer o perdão", "A morte do Senhor, até que ele venha", "O começo de um novo mês"], "c": 1,
     "e": "Ela olha para trás, para a cruz, e para a frente, para a volta de Cristo.", "d": "Volte a 1 Coríntios 11:26."},
    {"p": "A água do batismo salva?", "o": ["Salva, mesmo que a pessoa nunca creia", "Não, e por isso tanto faz ser batizado", "Não: ela é o sinal, e quem salva é Cristo"], "c": 2,
     "e": "Foi Cristo quem mandou dar esse sinal, para mostrar e confirmar a promessa dele. Por isso o batismo importa.", "d": "O sinal aponta para outra coisa. Para quem?"}],
  "mais": ["Quem deve ser batizado?", [
    "Quem passa a crer e ainda não foi batizado deve ser: nisso as igrejas reformadas concordam. E os filhos pequenos de quem crê? Os presbiterianos e os reformados os batizam:",
    {"f": "westminster", "n": "28.4"},
    "Os batistas reformados batizam só quem já professa a fé:",
    {"f": "confissao-batista-1689", "n": "29.2"},
    "O Sola traz as duas confissões. Converse sobre isso com o pastor da sua igreja."]],
  "leva": "Quem tem a Cristo ganha irmãos. Procure uma igreja que pregue a Palavra, e fique."},

 # ------------------------------------------------------------------------------------------------------------- 8
 {"id": "ler-a-lei-e-as-historias", "titulo": "Ler a lei e as histórias", "min": 11,
  "aprenda": [
    "As próximas aulas ensinam a ler cada tipo de livro. Os 17 primeiros, de Gênesis a Ester, vão da criação até a volta do exílio, e as leis estão no meio da história. Cada parte se lê de um jeito:",
    {"abas": [
      ["As histórias", "Pergunte primeiro o que Deus está fazendo. Ele é a personagem principal, mesmo quando parece ausente. José entendeu isso e disse aos irmãos que o tinham vendido:", {"v": "GEN.45.8", "trecho": "não me enviastes vós aqui, mas sim Deus"}],
      ["As leis", "As **morais**, como os Dez Mandamentos, valem sempre. As **cerimoniais**, dos sacrifícios e da pureza, apontavam para Cristo e se cumpriram nele. As **civis** governavam o país de Israel. Destas, guardamos o princípio de justiça."]]},
    "Cuidado com um engano: a Bíblia conta muita coisa que não aprova. Davi tomou a mulher de Urias e mandou matar o marido. O texto conta tudo sem comentar e só dá a sentença no fim:",
    {"v": "2SA.11.27", "trecho": "Mas isto que Davi havia feito, foi desagradável aos olhos do SENHOR."},
    "Por isso, não pergunte só “que exemplo eu sigo?”. Pergunte também:",
    {"lista": ["O que esta história mostra sobre Deus?", "O que ela mostra sobre nós?", "Onde ela está no caminho que leva a Cristo?"]}],
  "faca": [
    {"marcar": "GEN.50.20", "pede": "José fala com os irmãos que o venderam. Toque no trecho que diz o que Deus fez com a maldade deles.",
     "partes": ["Vós pensastes mal sobre mim,", "mas Deus o encaminhou para o bem,", "para fazer o que vemos hoje,", "para manter em vida muito povo."],
     "certas": [1], "erro": "Procure a frase que tem Deus como quem age.",
     "certo": "Os irmãos quiseram o mal, e a culpa é deles. Deus, na mesma história, quis o bem. Ao ler uma história da Bíblia, olhe para as duas coisas."},
    {"ligar": "Que tipo de lei é cada uma?", "opcoes": ["Moral: vale sempre", "Cerimonial: cumpriu-se em Cristo", "Civil: governava Israel"],
     "itens": [[{"v": "EXO.20.15"}, 0], [{"v": "LEV.1.4"}, 1], [{"v": "EXO.22.1"}, 2], [{"v": "LEV.19.18", "trecho": "amarás a teu próximo como a ti mesmo"}, 0]],
     "erro": "É um dever de toda pessoa, um sacrifício ou uma pena aplicada por um juiz?",
     "certo": "O “não furtarás” vale sempre. A multa de cinco bois era de Israel, mas o princípio fica: quem roubou deve reparar o dano."},
    {"abrir": "GEN.45", "texto": "Leia Gênesis 45, quando José se revela aos irmãos. Conte quantas vezes ele fala de Deus."}],
  "confira": [
    {"p": "Deuteronômio 22:8 manda pôr parapeito no terraço, para ninguém cair. O que fica para nós?", "o": ["Nada, porque era uma lei só para Israel", "Cuidar da segurança dos outros", "Toda casa precisa ter terraço com parapeito"], "c": 1,
     "e": "As casas de lá tinham terraço em cima, e alguém podia cair. O princípio é o amor ao próximo.", "d": "Qual era o motivo da lei?"},
    {"p": "Com medo, Abraão fez Sara dizer que era só irmã dele (Gênesis 12). O que a história ensina?", "o": ["Que às vezes é certo enganar para se proteger", "Que a Bíblia não devia contar uma coisa dessas", "Que Deus guarda a sua promessa"], "c": 2,
     "e": "Contar não é aprovar. Abraão falhou, e no versículo 17 é o SENHOR quem protege Sara.", "d": "Quem resolve a situação no fim: Abraão ou Deus?"},
    {"p": "Quem é a personagem principal das histórias da Bíblia?", "o": ["Deus", "Os heróis da fé", "O povo de Israel"], "c": 0,
     "e": "Até os melhores homens falham. Deus cumpre o que prometeu.", "d": "Quem está em todas elas?"}],
  "mais": ["Calvino sobre José", [
    {"c": "calvin", "ref": "GEN.50.20", "trecho": "José foi vendido pelo consentimento perverso de seus irmãos e pela providência secreta de Deus"},
    "Paulo diz para que essas histórias foram escritas:",
    {"v": "ROM.15.4"}]],
  "leva": "Nas histórias, procure o que Deus faz. Nas leis, procure o motivo."},

 # ------------------------------------------------------------------------------------------------------------- 9
 {"id": "ler-salmos-e-proverbios", "titulo": "Ler salmos e provérbios", "min": 10,
  "aprenda": [
    "Boa parte do Antigo Testamento é poesia, e poesia se lê devagar. A poesia hebraica não depende da rima: uma linha responde à outra. Toque em cada jeito:",
    {"abas": [
      ["Repete", "A segunda linha diz a mesma ideia com outras palavras.", {"v": "PSA.19.1"}],
      ["Opõe", "A segunda linha mostra o contrário.", {"v": "PRO.15.1"}],
      ["Completa", "A segunda linha termina o que a primeira começou.", {"v": "PSA.103.13"}]]},
    "Ela também fala por imagens:",
    {"v": "PSA.18.2", "trecho": "O SENHOR é minha rocha, e minha fortaleza, e meu libertador"},
    "Deus não é uma pedra. A imagem quer dizer que ele é firme e que nele estamos seguros.",
    "Já os **provérbios** são frases curtas sobre como a vida costuma ser. Dão sabedoria, e não uma garantia para cada caso. Provérbios diz que o trabalho traz fartura. O livro de Jó mostra um homem justo que perdeu tudo. Os dois estão na Bíblia, e precisamos dos dois."],
  "faca": [
    {"ligar": "O que a segunda linha faz com a primeira?", "opcoes": ["Repete", "Opõe", "Completa"],
     "itens": [[{"v": "PSA.24.1"}, 0], [{"v": "PSA.1.6"}, 1], [{"v": "PSA.42.1"}, 2], [{"v": "PSA.103.10"}, 0]],
     "erro": "Leia as duas metades em voz alta. São a mesma ideia, o contrário ou uma continuação?",
     "certo": "Quando uma linha estiver difícil, olhe para a outra: muitas vezes ela explica."},
    {"escrever": "Escolha uma imagem deste versículo e escreva o que ela diz de Deus para você hoje.", "ver": "PSA.18.2",
     "exemplo": "Rocha: o que eu sinto muda toda hora, e Deus não sai do lugar. Esta semana posso me apoiar nele."},
    {"abrir": "PSA.19", "texto": "Leia o Salmo 19. Na primeira metade, os céus falam de Deus. Na segunda, quem fala é a Palavra."}],
  "confira": [
    {"p": "“Instrui ao menino em seu caminho, e até quando envelhecer, não se desviará dele” (Provérbios 22:6). Como ler?", "o": ["É garantia: se o filho se desviou, a culpa é dos pais", "É sabedoria: a criação costuma marcar a vida toda", "Não vale mais para hoje"], "c": 1,
     "e": "O provérbio dá um conselho e uma esperança, e não um contrato. O filho também responde a Deus por si.", "d": "Lembre do que um provérbio é e do que ele não é."},
    {"p": "“Que os rios batam palmas” (Salmo 98:8). O que isso quer dizer?", "o": ["Que a criação se alegra em Deus", "Que os rios tinham mãos naquele tempo", "Que o salmo exagera e não é verdade"], "c": 0,
     "e": "A poesia diz a verdade por imagens. Aqui, a criação inteira é chamada a louvar.", "d": "Pergunte o que a imagem quer mostrar."},
    {"p": "Provérbios 26:4 diz para não responder ao tolo, e o versículo seguinte diz para responder. E agora?", "o": ["A Bíblia se contradiz", "Vale só o último, que corrige o primeiro", "Depende da hora de usar cada um"], "c": 2,
     "e": "Os dois estão lado a lado, e cada um traz o seu motivo. A sabedoria é saber qual serve agora.", "d": "Veja que o motivo muda de um para o outro."}],
  "mais": ["Cristo nos Salmos", [
    "Depois de ressuscitar, Jesus disse aos discípulos:",
    {"v": "LUK.24.44", "trecho": "era necessário que se cumprissem todas as coisas que estão escritas sobre mim na Lei de Moisés, nos profetas, e nos Salmos."},
    "Leia o Salmo 22 pensando nisso. Ele começa com as palavras que Jesus disse na cruz."]],
  "leva": "Leia a poesia devagar e use os provérbios com sabedoria."},

 # ------------------------------------------------------------------------------------------------------------ 10
 {"id": "ler-os-profetas", "titulo": "Ler os profetas", "min": 11,
  "aprenda": [
    "Muita gente pensa que profeta é quem adivinha o futuro. O trabalho dele era falar da parte de Deus ao povo do seu tempo. Deus disse a Jeremias:",
    {"v": "JER.1.9", "trecho": "Eis que tenho posto minhas palavras em tua boca."},
    "A mensagem dos profetas costuma ter três partes. Toque em cada uma:",
    {"abas": [
      ["Acusação", "Vocês quebraram a aliança.", {"v": "AMO.2.6", "trecho": "porque vendem o justo em troca de dinheiro, e o pobre por um par de sapatos"}],
      ["Chamado", "Voltem para Deus.", {"v": "JOL.2.12", "trecho": "Convertei-vos a mim com todo o vosso coração, com jejum, choro e pranto."}],
      ["Promessa", "Deus vai salvar o seu povo pelo Rei que virá.", {"v": "ISA.9.6"}]]},
    "Quando falam do futuro, os profetas são como quem olha montanhas de longe. Duas parecem coladas, e entre elas há um vale. Isaías 61:2 põe lado a lado o “ano do favor do SENHOR” e “o dia da vingança”. Em Nazaré, Jesus leu até o ano do favor, parou ali e disse:",
    {"v": "LUK.4.21", "trecho": "Hoje esta escritura se cumpriu em vossos ouvidos."},
    "O dia do juízo ficou para quando ele voltar."],
  "faca": [
    {"ligar": "Onde cada profecia se cumpriu?", "opcoes": ["Jesus nasce em Belém", "Jesus entra em Jerusalém", "Os soldados sorteiam as roupas de Jesus", "O Espírito é derramado no Pentecostes"],
     "itens": [[{"v": "ZEC.9.9"}, 1], [{"v": "MIC.5.2"}, 0], [{"v": "JOL.2.28"}, 3], [{"v": "PSA.22.18"}, 2]],
     "erro": "Procure no versículo uma pista: um lugar, um jumentinho, as roupas ou o Espírito.",
     "certo": "Foram escritas séculos antes. A última é de um salmo de Davi, que Atos 2:30 também chama de profeta."},
    {"marcar": "MIC.6.8", "pede": "O povo perguntava quantos sacrifícios bastavam. Toque nas três coisas que Deus queria.",
     "partes": ["Ele já declarou a ti, ó ser humano, o que é bom;", "e que mais o SENHOR pede de ti, a não ser", "fazer o que é justo,", "amar a bondade,", "e andar humildemente com teu Deus?"],
     "certas": [2, 3, 4], "erro": "Isto é a introdução. Procure o que Deus pede.",
     "certo": "Deus tinha mandado oferecer sacrifícios. Mas eles não serviam para esconder uma vida sem justiça e sem amor."},
    {"abrir": "ISA.53", "texto": "Leia Isaías 53, escrito séculos antes da cruz. Pergunte a cada versículo: de quem ele fala?"}],
  "confira": [
    {"p": "Qual era o trabalho principal de um profeta?", "o": ["Adivinhar o futuro de quem o procurava", "Falar da parte de Deus ao seu povo", "Cuidar dos sacrifícios no Templo"], "c": 1,
     "e": "Quando ele anunciava o futuro, era para chamar o povo de volta e dar esperança.", "d": "Veja o que Deus disse a Jeremias."},
    {"p": "Uma profecia pode se cumprir em mais de um momento?", "o": ["Não: ou se cumpre toda de uma vez, ou é falsa", "Só as do Apocalipse", "Pode, como Isaías 61"], "c": 2,
     "e": "Uma parte se cumpriu na primeira vinda de Cristo, e a outra espera a volta dele. São as duas montanhas que, de longe, pareciam uma só.", "d": "Lembre onde Jesus parou de ler."},
    {"p": "Abri um profeta e não entendi nada. Por onde começo?", "o": ["Descubro a quem ele falou, quando e por quê", "Procuro no jornal uma notícia que combine com o texto", "Pulo para outro livro"], "c": 0,
     "e": "No Sola, toque em **Contexto**, no alto do capítulo: ali estão o autor, a época e o assunto do livro.", "d": "Ele falava primeiro ao povo do seu tempo."}],
  "mais": ["E o Apocalipse?", [
    "Ele também é profecia, e cheia de símbolos. Às vezes o próprio livro explica o que eles querem dizer:",
    {"v": "REV.1.20", "trecho": "os sete castiçais que viste, são as sete igrejas."},
    "Comece pelo que está claro: Cristo reina, a igreja sofre por um tempo, e ele volta para vencer."]],
  "leva": "O profeta acusa, chama de volta e promete. A promessa se cumpre em Cristo."},

 # ------------------------------------------------------------------------------------------------------------ 11
 {"id": "ler-as-cartas", "titulo": "Ler as cartas", "min": 10,
  "aprenda": [
    "De Romanos a Judas são 21 cartas, escritas a igrejas e a pessoas de verdade, com problemas de verdade. Ler uma carta é ouvir um lado só de uma conversa. Antes de ficar num versículo, descubra:",
    {"lista": ["Quem escreve, e para quem?", "Que problema ou que alegria fez a carta nascer?", "Qual é o assunto, do começo ao fim? Se der, leia a carta inteira de uma vez."]},
    "Muitas têm o mesmo movimento. Primeiro contam o que Deus fez. Depois ensinam a viver por causa disso. No meio costuma haver um “portanto” ou um “pois”. Em Efésios, ele vem depois de três capítulos:",
    {"v": "EPH.4.1"},
    "Calvino comenta, nesse ponto:",
    {"c": "calvin", "ref": "EPH.4.1", "trecho": "Os três capítulos restantes consistem inteiramente em exortações práticas."},
    "Quem lê só a segunda parte fica com uma lista de regras. Quem lê só a primeira esquece de viver o que aprendeu."],
  "faca": [
    {"marcar": "ROM.12.1", "pede": "Paulo passou onze capítulos contando o que Deus fez. Agora ele faz um pedido. Toque no trecho que dá o motivo.",
     "partes": ["Rogo-vos, pois, irmãos,", "pelas misericórdias de Deus,", "que apresenteis os vossos corpos como sacrifício vivo,", "santo e agradável a Deus,", "que é o vosso culto racional."],
     "certas": [1], "erro": "Isto faz parte do pedido. Por causa de quê Paulo pede?",
     "certo": "As “misericórdias de Deus” são tudo o que ele contou antes. Primeiro a misericórdia, depois a vida oferecida a Deus."},
    {"ligar": "Que motivo aparece em cada carta?", "opcoes": ["Havia brigas na igreja", "Estavam trocando o evangelho por outro", "Agradecer uma ajuda recebida", "Pedir em favor de alguém"],
     "itens": [[{"v": "GAL.1.6"}, 1], [{"v": "PHM.1.10"}, 3], [{"v": "1CO.1.11"}, 0], [{"v": "PHP.4.18", "trecho": "estou plenamente abastecido, depois que recebi de Epafrodito o que de vossa parte me foi enviado"}, 2]],
     "erro": "Paulo está corrigindo, agradecendo ou pedindo?",
     "certo": "Sabendo o motivo, você entende por que Gálatas é tão dura e Filipenses é tão alegre."},
    {"abrir": "PHM.1", "texto": "Leia a carta a Filemom inteira. É a menor de Paulo. Procure o pedido e o motivo."}],
  "confira": [
    {"p": "O que o “portanto” costuma anunciar numa carta?", "o": ["Como viver por causa do que Deus fez", "Que a carta acabou e vêm as saudações", "Que a parte de antes já não importa"], "c": 0,
     "e": "Quando achar um “portanto”, volte e veja o que veio antes dele.", "d": "Ele liga duas partes. Quais?"},
    {"p": "Paulo manda Timóteo tomar um pouco de vinho por causa do estômago (1 Timóteo 5:23). É ordem para todos?", "o": ["É, porque tudo o que está na Bíblia é ordem para mim", "Só para os pastores", "Não: é um conselho para a saúde de Timóteo"], "c": 2,
     "e": "Ele mostra que é bom cuidar do corpo, e não manda ninguém beber. Pergunte sempre se a carta trata de um caso só ou de todos nós.", "d": "O próprio versículo diz o motivo."},
    {"p": "“Saudai-vos uns aos outros com beijo santo” (1 Coríntios 16:20). Como obedecer hoje?", "o": ["Deixando para lá, porque é um costume antigo", "Recebendo os irmãos com carinho sincero", "Só vale se for com beijo"], "c": 1,
     "e": "O costume muda de um lugar para outro. O amor entre os irmãos continua sendo ordem.", "d": "O que aquele cumprimento mostrava?"}],
  "mais": ["Calvino sobre o motivo da obediência", [
    {"c": "calvin", "ref": "ROM.12.1", "trecho": "enquanto os homens não compreenderem verdadeiramente quanto devem à misericórdia de Deus, jamais o adorarão com sentimento reto"}]],
  "leva": "Leia a carta inteira e procure o “portanto”."},

 # ------------------------------------------------------------------------------------------------------------ 12
 {"id": "revisao-o-cordeiro", "titulo": "Revisão: o Cordeiro, do Êxodo às cartas", "min": 15,
  "aprenda": [
    "Hora de juntar tudo. Você vai seguir uma figura só, o cordeiro, por cinco tipos de texto. Em cada um, lembre como ele se lê:",
    {"abas": [
      ["História", "Na noite em que o povo saiu do Egito, o sangue de um cordeiro marcou as casas. O que Deus faz aqui?", {"v": "EXO.12.13"}],
      ["Lei", "Um animal sem defeito morria no lugar da pessoa. Para quem essa lei aponta?", {"v": "LEV.1.4"}],
      ["Profeta", "Isaías fala de uma pessoa, e não de um animal. Quem é ela?", {"v": "ISA.53.7"}],
      ["Evangelho", "João Batista vê Jesus chegar e responde a todas essas perguntas.", {"v": "JHN.1.29", "trecho": "Eis o Cordeiro de Deus, que tira o pecado do mundo."}],
      ["Carta", "Pedro conta o que Deus fez, para depois ensinar a viver.", {"v": "1PE.1.18-19"}]]},
    "E no último livro da Bíblia, o céu inteiro canta:",
    {"v": "REV.5.12", "trecho": "Digno é o Cordeiro que foi morto, de receber poder, riquezas, sabedoria, força, honra, glória, e louvor!"}],
  "faca": [
    {"abrir": "EXO.12", "texto": "Leia Êxodo 12 até o versículo 28."},
    {"escrever": "Uma criança pergunta: “Por que Jesus é chamado de Cordeiro?” Responda em poucas linhas.",
     "exemplo": "No Egito, cada família do povo de Deus passou na porta o sangue de um cordeiro, e a morte não entrou naquela casa. Jesus é o Cordeiro de verdade. Ele morreu no nosso lugar, para vivermos com Deus para sempre."},
    {"escrever": "Um amigo pergunta a diferença entre justificação e santificação. Explique.",
     "exemplo": "Quando cri em Cristo, Deus me declarou justo por causa dele, de uma vez. Isso é a justificação. Desde então, o Espírito Santo vai me mudando aos poucos. Isso é a santificação."},
    {"escrever": "Agora conte a fé cristã em cinco frases: Deus, o pecado, Cristo, a salvação e a vida nova.",
     "exemplo": "Deus fez tudo bom e nos fez para ele. Nós desobedecemos e não conseguimos voltar sozinhos. Cristo, o Filho de Deus, morreu no nosso lugar e ressuscitou. Quem crê nele é perdoado e recebido como filho, de graça. Agora vivemos agradecidos, junto com a igreja, até ele voltar."}],
  "confira": [
    {"p": "O cordeiro da Páscoa tirava o pecado por si mesmo?", "o": ["Tirava, porque era um animal especial", "Não: ele apontava para Cristo", "Não, e por isso não servia para nada"], "c": 1,
     "e": "Paulo diz: “Cristo, nosso cordeiro da páscoa, foi sacrificado por nós” (1 Coríntios 5:7).", "d": "Lembre o que a aula 2 diz sobre os sacrifícios."},
    {"p": "Que tipo de livro é Isaías, e o que se procura nele?", "o": ["Um profeta: acusação, chamado e promessa", "Uma carta: o “portanto”", "Um livro de provérbios: conselhos para o dia a dia"], "c": 0,
     "e": "E a promessa de Isaías 53 se cumpre em Cristo.", "d": "Volte à aula 10."},
    {"p": "Pedro lembra que fomos resgatados pelo sangue de Cristo. Que pedido acompanha essa lembrança?", "o": ["Que voltemos a oferecer cordeiros", "Que esqueçamos o Antigo Testamento", "Que vivamos de modo santo"], "c": 2,
     "e": "“Sede vós também santos em todo o vosso comportamento” (1 Pedro 1:15). O que Deus fez é o motivo do que ele pede.", "d": "Pense no movimento das cartas."}],
  "mais": ["Calvino sobre o Cordeiro", [
    {"c": "calvin", "ref": "JHN.1.29", "trecho": "ele tira os pecados do mundo pelo sacrifício de sua morte e reconcilia os homens com Deus"}]],
  "leva": "Você já explica a fé em ordem e sabe como ler cada tipo de livro. A próxima etapa é Aprofundar."},
]
