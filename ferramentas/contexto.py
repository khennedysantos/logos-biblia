"""“Para entender”: onde, quando, quem e por quê de cada documento e obra do Sola (dez/2026).

Nasceu de um leitor que disse que pouca gente no Brasil sabe onde é Dort, quanto mais o que foi o Sínodo de Dort; o
mantenedor gostou e pediu o quadro em tudo o que o site tem. A página principal de cada documento ou obra mostra o
quadro (caixa), e as páginas de dentro (capítulos, perguntas, dias, verbetes) levam uma linha curta com o link para ele
(linha). Os livros da Bíblia já têm a ficha deles (data/context.json, nas páginas /biblia/<livro>/).

Os textos são do Sola. Ao incluir um documento ou obra nova no site, escreva o contexto dele aqui."""
from html import escape as e

# o estilo do quadro: já vem no ESTILO das páginas de /confissoes/ (e, por ele, nas dos Pais, da família e do Atlas);
# as páginas que usam só o lexico.css (dicionário, temas, léxico) o recebem junto com o quadro (caixa(..., estilo=True))
CSS = """.cf-contexto{margin:0 0 1.8rem;padding:1.1rem 1.3rem 1.2rem;border:1px solid var(--borda);border-left:4px solid var(--ouro);border-radius:.6rem;background:var(--painel)}
.cf-contexto h2{margin:0 0 .7rem;padding:0;border:0;font:600 1.25rem/1.25 var(--titulo);color:var(--tinta);letter-spacing:0;text-transform:none}
.cf-contexto dl{display:grid;grid-template-columns:auto 1fr;gap:.55rem 1rem;margin:0}
.cf-contexto dt{font:700 .72rem/1.9 var(--ui);letter-spacing:.12em;text-transform:uppercase;color:var(--rubrica)}
.cf-contexto dd{margin:0;font:400 1rem/1.6 var(--escritura);color:var(--tinta)}
@media (max-width:520px){.cf-contexto dl{grid-template-columns:1fr;gap:.1rem}.cf-contexto dd{margin-bottom:.55rem}}
.cf-ctx{margin:-.2rem 0 .9rem;font:500 .84rem/1.4 var(--ui);color:var(--suave)}
.cf-ctx a{color:var(--rubrica);font-weight:600}"""

WESTMINSTER_QUEM = ("A mesma Assembleia que escreveu a Confissão de Fé de Westminster: ministros ingleses e membros do "
                    "Parlamento, com comissários da Igreja da Escócia.")

# chave -> (título do quadro, linha curta, [(rótulo, texto)])
CONTEXTO = {
    # ---- confissões e catecismos (/confissoes/<doc>/)
    "westminster": ("A Assembleia de Westminster", "Assembleia de Westminster · Londres, Inglaterra, 1643–1649", [
        ("Onde", "Na Abadia de Westminster, em Londres, na Inglaterra."),
        ("Quando", "A Assembleia trabalhou de 1643 a 1649. A Confissão ficou pronta em dezembro de 1646, e os textos de prova, em abril de 1647."),
        ("Quem", "Cerca de 120 ministros e 30 membros do Parlamento, convocados pelo Parlamento inglês, com comissários da Igreja da Escócia, que participavam dos debates mas não votavam."),
        ("Por quê", "Em plena guerra civil, o Parlamento quis reformar a Igreja da Inglaterra e unir as igrejas da Inglaterra, da Escócia e da Irlanda numa só confissão de fé, num só catecismo e numa só forma de culto e de governo."),
        ("Hoje", "A Igreja da Escócia a adotou em 1647. É o padrão de doutrina das igrejas presbiterianas, como a Igreja Presbiteriana do Brasil.")]),
    "catecismo-maior": ("A Assembleia de Westminster", "Assembleia de Westminster · Londres, Inglaterra, 1647", [
        ("Onde", "Na Abadia de Westminster, em Londres, na Inglaterra."),
        ("Quando", "Terminado em outubro de 1647 e aprovado pela Igreja da Escócia em 1648."),
        ("Quem", WESTMINSTER_QUEM),
        ("Por quê", "Para os pastores: um resumo mais completo da doutrina e dos deveres cristãos, para guiar a pregação e o ensino na igreja. O Breve Catecismo ficou para as crianças e os iniciantes.")]),
    "breve-catecismo": ("A Assembleia de Westminster", "Assembleia de Westminster · Londres, Inglaterra, 1647", [
        ("Onde", "Na Abadia de Westminster, em Londres, na Inglaterra."),
        ("Quando", "Terminado em novembro de 1647 e aprovado pela Igreja da Escócia em 1648."),
        ("Quem", WESTMINSTER_QUEM),
        ("Por quê", "Para ensinar a fé às crianças e aos que estão começando, em perguntas e respostas curtas, feitas para decorar. Por séculos, foi o catecismo das famílias presbiterianas.")]),
    "confissao-escocesa": ("A Confissão Escocesa", "John Knox e outros · Edimburgo, Escócia, 1560", [
        ("Onde", "Em Edimburgo, capital do reino da Escócia, então ainda independente da Inglaterra."),
        ("Quando", "Em agosto de 1560. O Parlamento escocês pediu uma confissão da fé reformada, que foi escrita em quatro dias, lida diante dele e aprovada em 17 de agosto de 1560."),
        ("Quem", "Seis ministros chamados “os seis Johns” (todos se chamavam John): John Knox, que tinha estudado com Calvino em Genebra, John Winram, John Spottiswoode, John Willock, John Douglas e John Row."),
        ("Por quê", "A Escócia acabava de romper com Roma, depois de anos de guerra entre os nobres protestantes e a regente católica, Maria de Guise. O reino precisava de uma confissão de fé para a Igreja reformada; o texto é ardente, escrito no meio da luta, e foi o primeiro a pôr a disciplina como terceira marca da verdadeira Igreja (artigo 18)."),
        ("Hoje", "Foi a confissão da Igreja da Escócia até 1647, quando os escoceses adotaram a Confissão de Westminster, que nasceu em parte dela. É a raiz do presbiterianismo escocês, de onde vieram os missionários que trouxeram a fé presbiteriana para muitos países.")]),
    "segunda-helvetica": ("A Segunda Confissão Helvética", "Heinrich Bullinger · Zurique, Suíça, 1566", [
        ("Onde", "Em Zurique, na Suíça (a Confederação Helvética, daí o nome), a cidade onde Zuínglio começou a Reforma em 1519."),
        ("Quando", "Bullinger a escreveu em 1561–1562 como confissão pessoal e a publicou em 1566, quando as igrejas suíças a adotaram."),
        ("Quem", "Heinrich Bullinger (1504–1575), sucessor de Zuínglio em Zurique por 44 anos e amigo de Calvino, com quem tinha assinado o Consenso de Zurique (1549) sobre a ceia."),
        ("Por quê", "Bullinger escreveu o texto para ser lido no seu enterro, como testamento da sua fé. Em 1566, o príncipe Frederico III do Palatinado, que tinha mandado fazer o Catecismo de Heidelberg, foi acusado de heresia diante do imperador e pediu uma confissão que mostrasse a fé reformada; Bullinger lhe mandou a sua, e as igrejas suíças a adotaram para mostrar que estavam unidas na mesma doutrina."),
        ("Hoje", "Foi recebida pelas igrejas reformadas da Suíça, da Hungria, da Polônia, da França e da Escócia, e é a confissão reformada mais aceita depois do Catecismo de Heidelberg. É um dos padrões de fé da Igreja Presbiteriana dos Estados Unidos (PCUSA) e da Igreja Reformada da Hungria."),
        ("Leitura reformada", "Aproveite a força dela: a Escritura como Palavra de Deus e a pregação fiel como a própria Palavra de Deus pregada (1.4), a eleição em Cristo (cap. 10) e a recusa das imagens, da invocação dos santos e do purgatório (caps. 4, 5 e 26). Pese o que é do século XVI: em 30.3 o magistrado deve reprimir com a espada os hereges obstinados, como se pensava em quase toda a Europa (pelo mesmo motivo os presbiterianos americanos mudaram a Confissão de Westminster em 1788); em 24.3 aprova as festas do nascimento, da paixão, da ressurreição, da ascensão e de Pentecostes, que os escoceses e a Assembleia de Westminster não guardavam; e em 11.4 chama Maria de “sempre virgem”, o que a Escritura não ensina.")]),
    "confissao-belga": ("A Confissão Belga", "Guido de Brès · Países Baixos do Sul (hoje Bélgica), 1561", [
        ("Onde", "Nos Países Baixos do Sul, região que hoje é a Bélgica e o norte da França, então sob o domínio do rei Filipe II da Espanha."),
        ("Quando", "Em 1561. Foi revista pelos sínodos das igrejas reformadas holandesas e, por último, no Sínodo de Dort (1618–1619)."),
        ("Quem", "Guido de Brès, pastor das igrejas reformadas que se reuniam escondidas na região. Ele foi enforcado por causa da fé, em Valenciennes, em 1567."),
        ("Por quê", "Os reformados eram perseguidos como rebeldes. Em 1562, uma cópia foi jogada por cima do muro do castelo de Tournai, com uma carta ao rei: eles obedeciam às autoridades em tudo o que era justo, mas preferiam oferecer as costas aos açoites e o corpo ao fogo a negar a verdade da Palavra de Deus."),
        ("Hoje", "É uma das Três Formas de Unidade, com o Catecismo de Heidelberg e os Cânones de Dort: os documentos de fé das igrejas reformadas de origem holandesa.")]),
    "heidelberg": ("O Catecismo de Heidelberg", "Heidelberg, Alemanha, 1563", [
        ("Onde", "Em Heidelberg, capital do Palatinado, no sudoeste da Alemanha."),
        ("Quando", "Em 1563."),
        ("Quem", "Foi encomendado pelo príncipe Frederico III, o Piedoso. A tradição atribui o texto principalmente a Zacarias Ursino, professor da Universidade de Heidelberg, com Gaspar Oleviano e outros teólogos."),
        ("Por quê", "Luteranos e reformados discutiam muito no Palatinado. Frederico quis um só catecismo para ensinar os jovens, guiar os pastores e unir as igrejas da região. Logo foi dividido em 52 Domingos, para ser explicado nos cultos ao longo do ano."),
        ("Hoje", "É uma das Três Formas de Unidade e talvez o catecismo reformado mais amado e traduzido.")]),
    "canones-de-dort": ("O Sínodo de Dort", "Sínodo de Dort · Dordrecht, Holanda, 1618–1619", [
        ("Onde", "Em Dordrecht (Dort, no nome antigo), cidade da Holanda perto de Roterdã."),
        ("Quando", "De novembro de 1618 a maio de 1619."),
        ("Quem", "Os delegados da Igreja Reformada dos Países Baixos e teólogos convidados de outras igrejas reformadas da Europa: da Inglaterra, do Palatinado, de Hesse, da Suíça, de Genebra, de Bremen, de Emden e de Nassau. Os franceses foram convidados, mas o rei da França os proibiu de ir."),
        ("Por quê", "Os seguidores de Jacó Armínio, professor em Leiden, apresentaram em 1610 um protesto, a Remonstrância: Deus escolheria os que ele prevê que vão crer, Cristo teria morrido por todos e por cada um, a graça de Deus poderia ser resistida, e não era certo que o crente não pudesse cair. O Sínodo respondeu a cada ponto, em cinco capítulos de doutrina."),
        ("Hoje", "Daí vêm os chamados “cinco pontos do calvinismo”. É uma das Três Formas de Unidade, com a Confissão Belga e o Catecismo de Heidelberg.")]),
    "confissao-batista-1644": ("A Primeira Confissão de Londres", "Sete igrejas batistas · Londres, Inglaterra, 1644", [
        ("Onde", "Em Londres, na Inglaterra."),
        ("Quando", "Em 1644, com uma revisão em 1646."),
        ("Quem", "Sete igrejas batistas particulares de Londres, chamadas assim por crerem na eleição e na redenção particular. Entre os que assinaram estavam William Kiffin e John Spilsbury."),
        ("Por quê", "Os batistas eram confundidos com os anabatistas revolucionários do continente. A confissão mostrou que eles criam na mesma doutrina da graça das outras igrejas reformadas e explicou o batismo dos que creem, por imersão.")]),
    "confissao-batista-1689": ("A Segunda Confissão de Londres", "Batistas particulares · Londres, Inglaterra, 1677–1689", [
        ("Onde", "Em Londres, na Inglaterra."),
        ("Quando", "Escrita em 1677 e publicada sem o nome dos autores, por causa da perseguição. Em 1689, depois da lei de tolerância religiosa, foi assinada por representantes de mais de cem igrejas, numa assembleia geral."),
        ("Quem", "Os batistas particulares da Inglaterra e do País de Gales. Entre os que assinaram em 1689 estavam William Kiffin, Hanserd Knollys e Benjamin Keach."),
        ("Por quê", "Para mostrar a sua unidade com os presbiterianos e os congregacionais, seguiram de perto a Confissão de Westminster (1647) e a Declaração de Savoy (1658), mudando o que trata da igreja e do batismo."),
        ("Hoje", "É a confissão das igrejas batistas reformadas.")]),
    "catecismo-batista": ("O Catecismo Batista", "Benjamin Keach · Londres, Inglaterra, 1693", [
        ("Onde", "Em Londres, na Inglaterra."),
        ("Quando", "Em 1693. A edição usada aqui é a da Associação Batista de Charleston, nos Estados Unidos (1813)."),
        ("Quem", "É atribuído a Benjamin Keach, pastor batista em Londres, com William Collins."),
        ("Por quê", "Para ensinar a fé às crianças e às famílias batistas: segue o Breve Catecismo de Westminster quase pergunta por pergunta, mudando o que trata do batismo.")]),
    # ---- credos da Igreja antiga (/confissoes/credos/<credo>/)
    "credos": ("Os credos da Igreja antiga", "Os credos da Igreja antiga · séculos II a VIII", [
        ("O que são", "Resumos curtos da fé, feitos para o batismo, o culto e a defesa da verdade contra as heresias dos primeiros séculos."),
        ("Quando", "Do credo batismal de Roma (século II) à forma atual do Credo Apostólico (por volta do século VIII), passando pelos concílios de Niceia (325), Constantinopla (381) e Calcedônia (451)."),
        ("Por quê", "Sobretudo para dizer com clareza quem é Deus, Pai, Filho e Espírito Santo, e quem é Jesus Cristo, verdadeiro Deus e verdadeiro homem."),
        ("Hoje", "São a fé comum de toda a Igreja: as confissões reformadas os recebem e se apoiam neles.")]),
    "credo:apostolico": ("O Credo Apostólico", "Credo Apostólico · Igreja de Roma e do Ocidente, séculos II a VIII", [
        ("Onde", "Na igreja de Roma e, depois, em todo o Ocidente."),
        ("Quando", "A raiz é o credo que se confessava no batismo em Roma, no século II; a forma atual se firmou por volta do século VIII."),
        ("Quem", "Não foi escrito pelos apóstolos: o nome vem de ele resumir a fé que os apóstolos ensinaram. A lenda de que cada apóstolo escreveu uma frase é do século IV."),
        ("Por quê", "Era a confissão de quem ia ser batizado: em três partes, sobre o Pai, o Filho e o Espírito Santo."),
        ("Hoje", "É o credo mais usado no culto das igrejas do Ocidente, inclusive as reformadas.")]),
    "credo:niceno": ("O Credo Niceno", "Concílios de Niceia (325) e Constantinopla (381)", [
        ("Onde", "Em Niceia (hoje İznik, na Turquia) e em Constantinopla (hoje Istambul)."),
        ("Quando", "Em 325, no Concílio de Niceia, e em 381, no Concílio de Constantinopla, que o ampliou."),
        ("Quem", "Bispos de toda a Igreja, reunidos pelos imperadores Constantino (325) e Teodósio (381)."),
        ("Por quê", "Ário, um presbítero de Alexandria, ensinava que o Filho foi criado. O concílio confessou o Filho “da mesma substância do Pai”; em 381, o credo foi ampliado sobre o Espírito Santo, “Senhor e Vivificador”."),
        ("Hoje", "É o credo aceito pelo maior número de igrejas: ortodoxas, católicas e protestantes.")]),
    "credo:atanasio": ("O Credo de Atanásio", "Credo de Atanásio · provavelmente sul da Gália, séculos V ou VI", [
        ("Onde", "Provavelmente no sul da Gália, a atual França."),
        ("Quando", "Nos séculos V ou VI, em latim."),
        ("Quem", "O autor é desconhecido. Leva o nome de Atanásio, bispo de Alexandria (morto em 373), porque defende a fé que ele defendeu contra Ário."),
        ("Por quê", "Para ensinar com precisão a Trindade, um só Deus em três pessoas, e a encarnação: Cristo, Deus e homem numa só pessoa.")]),
    "credo:calcedonia": ("A Definição de Calcedônia", "Concílio de Calcedônia · 451", [
        ("Onde", "Em Calcedônia, cidade na margem asiática do Bósforo, hoje um bairro de Istambul, na Turquia."),
        ("Quando", "Em 451."),
        ("Quem", "Centenas de bispos, no quarto concílio da Igreja antiga, reunido pelo imperador Marciano."),
        ("Por quê", "Uns separavam Cristo como se fosse duas pessoas; outros misturavam o divino e o humano como se fossem uma natureza só. O concílio confessou um só Cristo, verdadeiro Deus e verdadeiro homem, em duas naturezas, sem confusão, sem mudança, sem divisão e sem separação.")]),
    # ---- Pais da Igreja e leituras (/pais/, /leituras/)
    "obra:agostinho-confissoes": ("As Confissões de Agostinho", "Agostinho · Hipona, norte da África, c. 397–400", [
        ("Onde", "Em Hipona, no norte da África (hoje Annaba, na Argélia), onde Agostinho era bispo."),
        ("Quando", "Por volta de 397 a 400."),
        ("Quem", "Agostinho (354–430), nascido em Tagaste. Foi professor de retórica em Cartago, Roma e Milão, converteu-se em 386 e foi batizado por Ambrósio, bispo de Milão, em 387."),
        ("Por quê", "É uma longa oração a Deus. Nos nove primeiros livros, ele conta a própria vida para louvar a graça que o buscou; nos últimos, medita sobre a memória, o tempo e a criação."),
        ("Hoje", "É um dos livros cristãos mais lidos de todos os tempos. Os reformadores, Calvino à frente, citam Agostinho mais do que qualquer outro Pai da Igreja."),
        ("Leitura reformada", "Ninguém ensinou mais sobre o pecado e a graça soberana antes da Reforma (“dá o que ordenas e ordena o que quiseres”); Calvino o cita mais que a qualquer outro Pai. Pese o celibato visto como caminho mais alto que o casamento e, no Livro IX, a oração pela alma da mãe depois de morta.")]),
    "obra:gregorio-nazianzeno-natal": ("O sermão de Natal de Gregório de Nazianzo", "Gregório de Nazianzo · Constantinopla, 380", [
        ("Onde", "Em Constantinopla (hoje Istambul), capital do Império Romano do Oriente."),
        ("Quando", "No Natal de 380."),
        ("Quem", "Gregório de Nazianzo (c. 329–390), um dos três “Pais Capadócios”, chamado “o Teólogo”. Foi bispo de Constantinopla."),
        ("Por quê", "A cidade estava dominada pelos arianos, que negavam que o Filho fosse Deus. Gregório pregava numa igreja pequena que defendia a fé de Niceia, e este sermão celebra a encarnação quando a festa do Natal ainda era nova no Oriente."),
        ("Hoje", "Começa com “Cristo nasce: glorificai-o!”, frase que as igrejas ortodoxas cantam até hoje no Natal."),
        ("Leitura reformada", "Aproveite a pregação da Trindade e da encarnação: o Verbo eterno que se fez homem sem deixar de ser Deus. Pese a celebração de dias santos: os reformados de tradição escocesa, pelo princípio regulador do culto, não guardavam o Natal; outros o guardam com liberdade, sem impô-lo como dever.")]),
    "obra:clemente-corintios": ("A Carta de Clemente aos Coríntios", "Clemente de Roma · Roma, c. 96", [
        ("Onde", "Escrita em Roma para a igreja de Corinto, na Grécia, a mesma igreja das duas cartas de Paulo."),
        ("Quando", "Por volta de 96, no fim do reinado de Domiciano: um dos textos cristãos mais antigos fora do Novo Testamento."),
        ("Quem", "Clemente, um dos presbíteros que dirigiam a igreja de Roma. Irineu diz que ele tinha visto os apóstolos Pedro e Paulo."),
        ("Por quê", "Alguns jovens de Corinto tinham deposto os presbíteros da igreja. Clemente chama ao arrependimento, à humildade e à ordem, com exemplos do Antigo Testamento e de Pedro e Paulo, martirizados pouco antes."),
        ("Hoje", "É a primeira vez, depois do Novo Testamento, que se cita a carta de Paulo aos Coríntios pelo nome. Algumas igrejas antigas a liam no culto."),
        ("Leitura reformada", "O capítulo 32 diz que não somos justificados “por nós mesmos, nem pela nossa sabedoria, piedade ou obras”, mas pela fé, e a carta chama os mesmos líderes ora de bispos, ora de presbíteros, como o Novo Testamento: um argumento antigo a favor do governo presbiteriano. Há pouco a pesar; leia-a, como todos os Pais, abaixo da Escritura.")]),
    "obra:inacio-cartas": ("As cartas de Inácio de Antioquia", "Inácio · a caminho de Roma, c. 107–110", [
        ("Onde", "Escritas em Esmirna e em Trôade (na atual Turquia), durante a viagem de Inácio, preso, de Antioquia até Roma."),
        ("Quando", "Por volta de 107 a 110, no reinado de Trajano."),
        ("Quem", "Inácio, bispo de Antioquia da Síria, a cidade em que os discípulos foram chamados cristãos pela primeira vez. Morreu devorado pelas feras no Coliseu."),
        ("Por quê", "Para fortalecer as igrejas que o receberam no caminho: guardar a unidade em torno dos presbíteros e do bispo, fugir dos que negavam que Cristo veio em carne (os docetas) e, aos romanos, pedir que não impedissem o seu martírio."),
        ("Hoje", "São sete cartas. Aqui está a recensão curta, tida como a original; as versões longas e outras cartas com o nome dele foram acrescentadas séculos depois."),
        ("Leitura reformada", "Aproveite a defesa de Cristo verdadeiro Deus e verdadeiro homem, contra os que negavam a sua carne, e a coragem diante da morte. Pese o bispo único acima dos presbíteros, que não está no Novo Testamento e é contrário ao governo presbiteriano, e a ceia como “remédio da imortalidade”. Calvino chamou de lixo os escritos com o nome de Inácio, mas lia a versão longa, cheia de acréscimos; aqui está a curta, tida como a original.")]),
    "obra:policarpo": ("Policarpo: a carta e o martírio", "Policarpo · Esmirna, c. 110 e 156", [
        ("Onde", "Em Esmirna (hoje Izmir, na Turquia), uma das sete igrejas do Apocalipse."),
        ("Quando", "A carta, por volta de 110; o martírio, por volta de 156."),
        ("Quem", "Policarpo, bispo de Esmirna, discípulo do apóstolo João, segundo Irineu, que o ouviu quando menino. O relato do martírio é da própria igreja de Esmirna."),
        ("Por quê", "A carta aos filipenses responde a um pedido deles e é quase toda feita de citações do Novo Testamento. O martírio conta como Policarpo, aos 86 anos, recusou negar a Cristo e foi queimado no estádio."),
        ("Hoje", "O Martírio de Policarpo é o relato de martírio mais antigo que temos fora da Bíblia."),
        ("Leitura reformada", "A carta é das mais bíblicas da Igreja antiga e cita Efésios 2:8: “pela graça sois salvos, não pelas obras”. No Martírio, pese o apreço pelos ossos do mártir, guardados como “mais preciosos que pedras preciosas”: é o começo do culto às relíquias, que a Reforma rejeitou.")]),
    "obra:justino-apologia": ("A Primeira Apologia de Justino", "Justino Mártir · Roma, c. 155", [
        ("Onde", "Em Roma, onde Justino ensinava."),
        ("Quando", "Por volta de 155, no reinado de Antonino Pio."),
        ("Quem", "Justino, filósofo nascido na Samaria, convertido depois de passar pelas escolas gregas. Foi decapitado em Roma por volta de 165, por isso “Mártir”."),
        ("Por quê", "“Apologia” quer dizer defesa. Os cristãos eram condenados só pelo nome e acusados de ateísmo e crimes secretos; Justino escreve ao imperador para mostrar o que os cristãos creem e como vivem."),
        ("Hoje", "Os capítulos 61 a 67 trazem a descrição mais antiga de um culto cristão de domingo: a leitura das Escrituras, a pregação, as orações, a ceia e a oferta para os pobres."),
        ("Leitura reformada", "Aproveite a defesa da fé diante do império e a descrição simples do culto de domingo (Escrituras, pregação, oração, ceia e oferta). Pese a ênfase no livre-arbítrio, a linguagem que liga o batismo à regeneração e a ideia de que filósofos como Sócrates, por terem vivido “com o Verbo”, eram de certo modo cristãos.")]),
    "obra:vicente-commonitorio": ("O Commonitório de Vicente de Lérins", "Vicente de Lérins · Lérins, sul da Gália, 434", [
        ("Onde", "No mosteiro da ilha de Lérins, na costa sul da Gália (hoje França, perto de Cannes)."),
        ("Quando", "Em 434, três anos depois do Concílio de Éfeso."),
        ("Quem", "Vicente, monge de Lérins. Assinou com o pseudônimo de Peregrino."),
        ("Por quê", "Para ter um “lembrete” (commonitorium) de como reconhecer a heresia: a Escritura basta, mas como os hereges também a citam, a interpretação deve seguir o que foi crido “em toda parte, sempre e por todos”."),
        ("Hoje", "A fórmula de Vicente é citada por católicos, ortodoxos e protestantes. Os reformadores a usavam para mostrar que as novidades eram as de Roma, e não a fé que eles pregavam."),
        ("Leitura reformada", "Aproveite o capítulo 2, que chama a Escritura de completa e “mais que suficiente para tudo”. Pese a regra do “em toda parte, sempre e por todos”, que põe a tradição como critério de interpretação e que Roma usa muito; e provavelmente o livro foi escrito contra o ensino de Agostinho sobre a graça.")]),
    "obra:leao-tomo": ("O Tomo de Leão", "Leão Magno · Roma, 449", [
        ("Onde", "Escrita em Roma para Flaviano, bispo de Constantinopla."),
        ("Quando", "Em 13 de junho de 449."),
        ("Quem", "Leão, bispo de Roma de 440 a 461, chamado Magno."),
        ("Por quê", "Eutiques, um monge de Constantinopla, ensinava que depois da encarnação Cristo tinha uma só natureza. Leão responde que Cristo é uma só pessoa em duas naturezas, divina e humana, cada uma com o que lhe é próprio."),
        ("Hoje", "Lida no Concílio de Calcedônia em 451, a carta foi recebida com a aclamação “Pedro falou por Leão”, e sua doutrina entrou na definição de Calcedônia, que está no Sola em Credos."),
        ("Leitura reformada", "A doutrina do Tomo (duas naturezas em uma só pessoa, sem mistura e sem divisão) entrou na definição de Calcedônia, que a Confissão de Westminster (8.2) repete quase palavra por palavra. Pese o autor: em outros escritos Leão foi um dos grandes defensores da primazia do bispo de Roma sobre toda a Igreja, que a Reforma rejeitou.")]),
    "obra:basilio-espirito-santo": ("Sobre o Espírito Santo, de Basílio", "Basílio · Cesareia da Capadócia, 375", [
        ("Onde", "Em Cesareia da Capadócia (hoje Kayseri, na Turquia)."),
        ("Quando", "Em 375."),
        ("Quem", "Basílio (c. 330–379), bispo de Cesareia, o mais velho dos três Pais Capadócios, com o irmão Gregório de Nissa e o amigo Gregório de Nazianzo. Escreve ao amigo Anfilóquio."),
        ("Por quê", "Basílio foi criticado por louvar a Deus “com o Filho, junto com o Espírito Santo”. Ele mostra, pela Escritura e pela tradição, que o Espírito não é criatura e deve ser adorado e glorificado com o Pai e o Filho."),
        ("Hoje", "Preparou o Concílio de Constantinopla (381), que acrescentou ao Credo Niceno que o Espírito Santo “com o Pai e o Filho é adorado e glorificado”."),
        ("Leitura reformada", "Aproveite a defesa da divindade do Espírito Santo, adorado com o Pai e o Filho. Pese o capítulo 27, que põe tradições não escritas (o sinal da cruz, a oração voltada para o oriente) ao lado da Escritura: as confissões reformadas ensinam que a Escritura basta e que nada se acrescenta a ela por tradição dos homens (Confissão de Westminster 1.6).")]),
    "obra:diogneto": ("A Carta a Diogneto", "Autor anônimo · século II", [
        ("Onde", "Não se sabe. O texto chegou até nós num único manuscrito, achado em Constantinopla por volta de 1436 e destruído num incêndio em Estrasburgo em 1870; restaram as cópias feitas antes."),
        ("Quando", "Provavelmente no século II, uns cem anos depois dos apóstolos."),
        ("Quem", "O autor se chama apenas de “discípulo” (em grego, mathetes). Diogneto era um pagão culto que queria entender os cristãos; alguns pensam que foi um tutor do imperador Marco Aurélio."),
        ("Por quê", "Para explicar a um pagão quem são os cristãos: por que não adoram ídolos nem seguem os costumes judeus, como vivem no mundo e por que o Filho de Deus veio tão tarde."),
        ("Hoje", "O capítulo 5 (“os cristãos moram na própria pátria, mas como estrangeiros”) e o 9 (“ó doce troca!”, sobre a justificação) estão entre as páginas mais citadas da Igreja antiga."),
        ("Leitura reformada", "O capítulo 9 é dos textos antigos mais próximos do que a Reforma ensinou sobre a justificação: o Filho dado “como resgate por nós, o justo pelos injustos”, e “ó doce troca!”: o pecado de muitos escondido num só Justo, e a justiça de um só justificando muitos. Há pouco a pesar.")]),
    "obra:didaque": ("A Didaquê", "Anônimo · fim do século I ou começo do II", [
        ("Onde", "Provavelmente na Síria ou na Palestina."),
        ("Quando", "Entre o fim do século I e o começo do II, talvez antes de alguns livros do Novo Testamento terem circulado por toda parte."),
        ("Quem", "Não tem autor conhecido. O título, “Ensino do Senhor aos gentios pelos doze apóstolos”, diz que resume o que os apóstolos ensinavam, não que eles o escreveram."),
        ("Por quê", "É um manual para as igrejas: os “dois caminhos” (da vida e da morte), o batismo, o jejum, a oração do Pai-Nosso três vezes ao dia, a ceia e como receber profetas e mestres."),
        ("Hoje", "Ficou perdida por séculos e foi redescoberta em 1873, em Constantinopla, por Filoteu Briênio. É o retrato mais antigo de como uma igreja cristã se organizava fora do Novo Testamento."),
        ("Leitura reformada", "Aproveite o culto simples, a ceia como ação de graças e o batismo que aceita também a água derramada. Pese o tom de regras (dias fixos de jejum, orações marcadas) e a frase do capítulo 4 sobre dar esmola “para resgate dos pecados”: o resgate é só o de Cristo (Marcos 10:45).")]),
    "obra:atanasio-encarnacao": ("Sobre a Encarnação do Verbo", "Atanásio · Alexandria, Egito, c. 318–335", [
        ("Onde", "Em Alexandria, no Egito, a grande cidade de estudos do Império Romano."),
        ("Quando", "Entre 318 e 335, perto da época do Concílio de Niceia (325)."),
        ("Quem", "Atanásio (c. 296–373), bispo de Alexandria. Defendeu em Niceia e pelo resto da vida que o Filho é Deus como o Pai; foi exilado cinco vezes por isso. Daí o ditado “Atanásio contra o mundo”."),
        ("Por quê", "Para responder por que Deus se fez homem: o homem, criado pelo Verbo, caiu na morte e na corrupção, e só o próprio Verbo, tomando um corpo e morrendo por todos, podia recriá-lo e restaurar nele a imagem de Deus."),
        ("Hoje", "É um dos livros mais lidos da Igreja antiga no Natal. C. S. Lewis o chamou de obra-prima."),
        ("Leitura reformada", "Aproveite a defesa da plena divindade de Cristo e a morte dele pagando a dívida que nós devíamos. Pese a linguagem da “divinização” (“ele se fez homem para que nós fôssemos feitos deuses”), que a fé reformada lê como união com Cristo e participação na sua vida, nunca como mudança da criatura em Deus.")]),
    "obra:agostinho-enquiridio": ("O Enquirídio de Agostinho", "Agostinho · Hipona, norte da África, c. 420", [
        ("Onde", "Em Hipona, no norte da África, onde Agostinho era bispo."),
        ("Quando", "Por volta de 420, já no fim da vida."),
        ("Quem", "Agostinho escreveu a pedido de um leigo, Laurêncio, que queria um “enquirídio” (em grego, um livro de mão) com o essencial da fé."),
        ("Por quê", "Agostinho organizou a resposta pelas três virtudes: a fé, explicando o Credo; a esperança, explicando o Pai-Nosso; e o amor. No caminho trata da criação, do mal, da queda, da graça, de Cristo mediador e do juízo."),
        ("Hoje", "É o resumo da teologia de Agostinho feito por ele mesmo, e um dos catecismos mais antigos da Igreja."),
        ("Leitura reformada", "Aproveite a fé, a esperança e o amor explicados pelo Credo e pelo Pai-Nosso, o pecado original e a graça. Pese a oração pelos mortos (capítulo 110) e a ideia, que Agostinho deixa em aberto, de um fogo que purifica depois da morte (capítulo 69): a semente do purgatório, que as confissões reformadas rejeitam.")]),
    "obra:agostinho-espirito-letra": ("O Espírito e a Letra", "Agostinho · Hipona, norte da África, 412", [
        ("Onde", "Em Hipona, no norte da África."),
        ("Quando", "Em 412, no começo da controvérsia com Pelágio."),
        ("Quem", "Agostinho escreveu ao amigo Marcelino, um oficial do império, que lhe perguntava se alguém pode viver sem pecado."),
        ("Por quê", "Pelágio ensinava que o homem pode cumprir a lei pelas próprias forças. Agostinho responde com 2 Coríntios 3:6 (“a letra mata, mas o Espírito vivifica”): a lei sozinha só mostra o pecado; é a graça do Espírito que derrama o amor de Deus no coração e nos faz cumprir o que ela manda."),
        ("Hoje", "Calvino e Lutero citam esta obra mais do que quase qualquer outra de Agostinho ao falar da justificação, da lei e da graça."),
        ("Leitura reformada", "Aproveite a lei que só mostra o pecado e a graça que dá o que a lei manda; Lutero amava esta obra. Pese a justificação entendida como “tornar justo” por dentro: a Reforma, lendo Paulo, ensinou que justificar é declarar justo pela justiça de Cristo imputada, e que a renovação de dentro é a santificação, que vem junto, mas é outra coisa.")]),
    "obra:lutero-catecismo-menor": ("O Catecismo Menor de Lutero", "Martinho Lutero · Wittenberg, 1529", [
        ("Onde", "Na Alemanha, na cidade de Wittenberg, onde Lutero era pastor e professor. O catecismo foi escrito para ser usado em casa, pelo chefe da família, e não só na igreja."),
        ("Quando", "Em 1529, doze anos depois de Lutero ter começado a Reforma com as suas teses contra as indulgências. Ele viu que muita gente não sabia nem os Dez Mandamentos, nem o Credo, nem o Pai Nosso."),
        ("Quem", "Martinho Lutero (1483-1546), monge agostiniano que se tornou o reformador mais conhecido da Alemanha. Ele escreveu o catecismo para pais, pastores e mestres ensinarem a fé aos simples."),
        ("Por quê", "Porque a fé precisa ser ensinada com palavras claras e curtas. Cada parte traz primeiro o texto, como os mandamentos, e depois a pergunta: O que isso quer dizer? E a resposta explica o texto em poucas frases."),
        ("Hoje", "Ainda é o livro de ensino mais usado no mundo luterano, e continua servindo para quem está começando a fé. Em português, ele ajuda a aprender, em ordem, o que crer, como orar e o que são o Batismo e a Ceia."),
        ("Leitura reformada", "A clareza do ensino, a ordem simples e a insistência de que a fé se aprende em casa, com a Palavra. O leitor reformado aproveita a exposição dos mandamentos, do Credo e do Pai Nosso, e a defesa da justificação pela fé, que é a mesma fé das confissões reformadas. O leitor reformado pesa a linguagem sobre os sacramentos. Lutero ensina que o Batismo perdoa pecados, livra da morte e do diabo e dá a salvação eterna, e que na Ceia se come o verdadeiro corpo e sangue de Cristo sob o pão e o vinho. As confissões reformadas veem o Batismo como sinal e selo da graça, cuja eficácia não está presa ao momento da administração (Confissão de Westminster 28.6), e a Ceia como comunhão espiritual com Cristo, e não corporal (Confissão de Westminster 29.7; Confissão Belga 35). A confissão privada também é tratada de outro modo: a confissão dos pecados é feita a Deus, e a absolvição pastoral consola, mas não é um sacramento (Confissão de Westminster 15.6).")]),
    "obra:lutero-catecismo-maior": ("O Catecismo Maior de Lutero", "Martinho Lutero · Wittenberg, 1529", [
        ("Onde", "Na Alemanha, em Wittenberg, onde Lutero era pastor e professor. O catecismo foi escrito para ser pregado e ensinado, e não só lido em casa."),
        ("Quando", "Em 1529, no mesmo ano do Catecismo Menor, doze anos depois de Lutero ter começado a Reforma com as suas teses contra as indulgências."),
        ("Quem", "Martinho Lutero (1483-1546), monge agostiniano que se tornou o reformador mais conhecido da Alemanha. Ele escreveu o catecismo para pastores e pais ensinarem a fé."),
        ("Por quê", "Porque muita gente não sabia nem os Dez Mandamentos, nem o Credo, nem o Pai Nosso, e os pastores precisavam de uma explicação longa e clara para pregar e ensinar. O Menor é o texto curto, para a família decorar; o Maior é a explicação longa, para pastores e pais ensinarem."),
        ("Hoje", "Ainda é a explicação mais completa de Lutero sobre a fé cristã. Para o leitor de hoje, ele mostra, passo a passo, o que crer, como orar e o que são o Batismo e a Ceia, com exemplos do dia a dia."),
        ("Leitura reformada", "O leitor reformado aproveita a clareza e a ordem do ensino: a exposição dos Dez Mandamentos, do Credo, com a Trindade, Cristo e o Espírito Santo, do Pai Nosso, pedido por pedido, e dos sacramentos. Aproveita também a defesa da justificação somente pela fé, a diferença entre a Lei e o Evangelho, e o tom pastoral, que insiste que a fé se aprende em casa, com a Palavra, e se vive todos os dias. O leitor reformado pesa a linguagem de Lutero sobre os sacramentos, sem deixar de ouvir o que ele ensina. No Batismo, Lutero ensina que ele perdoa pecados, livra da morte e do diabo e dá a salvação eterna; as confissões reformadas veem o Batismo como sinal e selo da graça, cuja eficácia não está presa ao momento da administração (Confissão de Westminster 28.1 e 28.6; Catecismo de Heidelberg 69 a 72; Confissão Belga 34). Na Ceia, Lutero ensina que se come o verdadeiro corpo e sangue de Cristo sob o pão e o vinho; as confissões reformadas ensinam que Cristo é recebido na Ceia pela fé, de modo espiritual, e não corporal (Confissão de Westminster 29.7; Confissão Belga 35; Catecismo de Heidelberg 75 a 79). É um irmão da Reforma, e o seu ensino é lido como documento histórico, à luz da Escritura e das confissões reformadas.")]),
    "obra:confissao-de-augsburgo": ("A Confissão de Augsburgo", "Filipe Melanchthon · Augsburgo, 1530", [
        ("Onde", "Em Augsburgo, numa reunião do Império chamada pelos alemães de Dieta. Ali se reuniram o imperador, os príncipes e as cidades para decidir o futuro da religião no Império."),
        ("Quando", "Em 25 de junho de 1530. Lutero não pôde estar presente, porque estava banido do Império, e por isso o texto foi escrito e apresentado por Filipe Melanchthon, seu colega em Wittenberg."),
        ("Quem", "Os príncipes e as cidades que seguiam a Reforma, com Melanchthon como autor do texto. Eles queriam mostrar ao imperador Carlos V que a fé que pregavam não era nova nem rebelde, mas a fé da Escritura e da Igreja antiga."),
        ("Por quê", "Porque o imperador queria unidade no Império e paz com Roma. A confissão tem duas partes: primeiro os artigos da fé, como Deus, o pecado, Cristo e a justificação; depois os abusos que precisavam ser corrigidos, como a missa, o celibato dos padres e os votos dos monges."),
        ("Hoje", "É a confissão de fé mais importante do luteranismo e um dos documentos mais lidos da Reforma. Para o leitor de hoje, ela mostra como os reformadores defendiam a fé diante das autoridades, com a Escritura na mão, sem abrir mão da justificação pela fé."),
        ("Leitura reformada", "O leitor reformado aproveita quase toda a primeira parte: a doutrina de Deus e da Trindade, do pecado original, de Cristo, da justificação gratuita pela fé, do ministério da Palavra e dos Sacramentos, da Igreja e das boas obras como fruto da fé. É a mesma fé que as confissões reformadas ensinam, e a defesa da liberdade cristã contra as tradições humanas, na segunda parte, também é comum às duas tradições. O leitor reformado pesa alguns pontos da doutrina dos sacramentos. No artigo 10, a Confissão ensina que o corpo e o sangue de Cristo estão verdadeiramente presentes e são comunicados aos que comem na Ceia; as confissões reformadas ensinam que Cristo é recebido na Ceia pela fé, de modo espiritual, e não corporal (Confissão de Westminster 29.7; Confissão Belga 35). No artigo 9, o Batismo é chamado de necessário para a salvação e meio pelo qual a graça é oferecida; a Confissão de Westminster ensina que o Batismo é sinal e selo, e que a sua eficácia não está presa ao momento da administração (Confissão de Westminster 28.1 e 28.6). No artigo 11, a absolvição particular é mantida; a tradição reformada confessa os pecados a Deus e recebe o consolo pastoral, sem fazer da confissão um sacramento (Confissão de Westminster 15.6). No artigo 21, a memória dos santos é posta como exemplo, e o leitor reformado lembra que a oração e o culto pertencem só a Deus (Confissão de Westminster 21.2). Na segunda parte, sobre a missa, as duas tradições concordam que ela não é um sacrifício pelos vivos e pelos mortos (Catecismo de Heidelberg 80; Confissão de Westminster 29.2).")]),
    "obra:lutero-galatas": ("O Comentário de Lutero a Gálatas", "Martinho Lutero · Wittenberg, 1535", [
        ("Onde", "Em Wittenberg, onde Lutero ensinava a carta aos Gálatas aos seus alunos. O comentário nasceu das suas aulas e pregações, e por isso tem o tom vivo de quem está falando com ouvintes, e não só escrevendo um livro."),
        ("Quando", "Em 1535, dezoito anos depois do começo da Reforma. É um Lutero maduro, que já tinha traduzido a Bíblia para o alemão e já tinha escrito o Catecismo Menor e defendido a fé em Augsburgo."),
        ("Quem", "Martinho Lutero (1483-1546), o reformador alemão. Paulo escreveu aos gálatas porque falsos mestres tinham entrado naquelas igrejas dizendo que, além da fé em Cristo, era preciso guardar a lei de Moisés para ser salvo."),
        ("Por quê", "Porque a carta aos Gálatas defende o coração do Evangelho: o pecador é justificado diante de Deus somente pela fé em Cristo, sem as obras da lei. Lutero comenta a carta versículo por versículo, mostrando a diferença entre a Lei e o Evangelho, e consolando as consciências aflitas."),
        ("Hoje", "É um dos comentários mais famosos de Lutero e um dos livros mais lidos da Reforma. Quem lê hoje encontra uma pregação forte contra a confiança nas próprias obras e um consolo grande para quem se sente acusado pelo pecado e pela lei."),
        ("Leitura reformada", "O leitor reformado aproveita o centro do comentário, que é também o centro da fé reformada: a justificação somente pela fé, a diferença entre a Lei e o Evangelho, e a liberdade do cristão. A leitura de Lutero sobre a fé que se apoia em Cristo, e não nas obras, é a mesma que ensinam a Confissão de Westminster 11 e o Catecismo de Heidelberg 60 e 61. Aproveita também o tom pastoral, que consola as consciências e aponta sempre para Cristo crucificado. O leitor reformado pesa a linguagem de Lutero em alguns pontos, sem deixar de ouvir o que ele ensina. Quando Lutero fala do Batismo e da Ceia, ele usa a linguagem luterana da presença real e da eficácia sacramental; as confissões reformadas falam do Batismo como sinal e selo (Confissão de Westminster 28.1) e da Ceia como comunhão espiritual com Cristo (Confissão de Westminster 29.7). Pesa também o tom polêmico de Lutero contra Roma e contra os seus adversários, que é o tom de um homem do século 16 em luta aberta, e precisa ser lido como documento histórico, e não como modelo de debate de hoje.")]),
    "obra:calvino-institutas": ("As Institutas de Calvino", "João Calvino · Genebra, 1536–1559", [
        ("Onde", "A primeira edição saiu em Basileia, na Suíça, em 1536; a edição final, em Genebra, onde Calvino foi pastor até morrer, em 1564."),
        ("Quando", "Calvino a reescreveu a vida inteira: de 6 capítulos em 1536 a 80 capítulos em 4 livros na edição latina de 1559, que ele mesmo pôs em francês em 1560. Esta é a de 1559."),
        ("Quem", "João Calvino (1509–1564), francês de Noyon, formado em direito e convertido por volta de 1533. Escreveu a primeira edição aos 26 anos, exilado em Basileia."),
        ("Por quê", "Para ensinar a fé aos que a buscavam e para defender os reformados franceses, perseguidos como rebeldes: a primeira edição abre com uma carta ao rei Francisco I. O título quer dizer “instrução” na religião cristã."),
        ("Como está organizada", "Segue a ordem do Credo Apostólico: o Livro I trata de Deus Criador; o II, de Deus Redentor em Cristo; o III, do modo de receber a graça de Cristo pelo Espírito (fé, arrependimento, vida cristã, justificação, oração, eleição); o IV, da Igreja, dos sacramentos e do governo civil."),
        ("Hoje", "É a obra mais influente da teologia reformada e a base das confissões que vieram depois. Esta tradução é do Sola, a partir do inglês de Henry Beveridge (1845); há também traduções brasileiras publicadas.")]),
    "obra:watson-corpo-de-divindade": ("O Corpo de Divindade de Thomas Watson", "Thomas Watson · Londres, 1692", [
        ("Onde", "Em Londres, onde Watson foi pastor da igreja de St Stephen's Walbrook, no centro da cidade, a partir de 1646."),
        ("Quando", "Os sermões foram pregados na segunda metade do século XVII e publicados em 1692, seis anos depois da morte de Watson, num volume de 176 sermões sobre todo o Breve Catecismo. Este é o texto revisto de 1890, com uma memória escrita por Spurgeon."),
        ("Quem", "Thomas Watson (c. 1620–1686), puritano presbiteriano formado no Emmanuel College, em Cambridge. Em 1662, com o Ato de Uniformidade, foi expulso do púlpito com cerca de dois mil pastores que não aceitaram as exigências da Igreja da Inglaterra, e passou a pregar em casas e salões."),
        ("Por quê", "Para ensinar o povo pelo catecismo: Watson toma cada pergunta e resposta do Breve Catecismo de Westminster (1647), explica a doutrina com a Escritura e termina com o uso prático, para o coração e para a vida."),
        ("Como está organizado", "Este volume vai da pergunta 1 (o fim principal do homem) à 38 (o que os crentes recebem na ressurreição): a Escritura, Deus e os seus atributos, a criação e a providência, a queda, o pacto da graça e os ofícios de Cristo, a fé, a vocação, a justificação, a adoção, a santificação e a perseverança. Os Dez Mandamentos e o Pai-Nosso ficaram em outros dois volumes."),
        ("Hoje", "Spurgeon chamou o livro de “um dos mais preciosos das incomparáveis obras dos puritanos”, e ele continua entre os livros mais lidos da teologia reformada. Esta tradução é do Sola, a partir do inglês de 1890; as referências bíblicas foram conferidas com a edição de 1855."),
        ("Leitura reformada", "Watson é da própria tradição reformada: explica o Breve Catecismo pergunta por pergunta, e vale ler cada sermão ao lado do catecismo no Sola. As ilustrações são do século XVII (reis, moedas, arrendamentos, navios) e as citações bíblicas são da versão King James, às vezes de memória. Este volume não chega aos sacramentos; Watson, presbiteriano, batizava crianças, e os batistas que leem o livro (como Spurgeon) divergem só nesse ponto.")]),
    "obra:edwards-pecadores": ("Pecadores nas mãos de um Deus irado", "Jonathan Edwards · Enfield, Connecticut, 1741", [
        ("Onde", "Em Enfield, uma vila da colônia de Connecticut, na Nova Inglaterra (hoje nos Estados Unidos), ainda colônia britânica."),
        ("Quando", "Em 8 de julho de 1741, no auge do Grande Despertamento, o avivamento que atravessou as colônias inglesas da América entre 1734 e 1745."),
        ("Quem", "Jonathan Edwards (1703–1758), pastor congregacional puritano em Northampton, Massachusetts, e um dos maiores teólogos que a América já teve; morreu presidente do College of New Jersey (hoje Princeton)."),
        ("Por quê", "Em Enfield o avivamento não tinha chegado, e a igreja estava indiferente. Edwards leu o sermão em tom calmo, mas o povo gemia e clamava tanto que ele não conseguiu terminar. O alvo não é aterrorizar por aterrorizar: é mostrar ao pecador fora de Cristo onde ele está, para que fuja para Cristo enquanto a porta da misericórdia está aberta."),
        ("Hoje", "É o sermão mais famoso da história americana, lido até nas escolas como literatura."),
        ("Leitura reformada", "Edwards é da própria tradição reformada: calvinista, puritano, herdeiro da Confissão de Westminster. O sermão ensina a ira justa de Deus, a depravação do homem e a soberania de Deus, mas termina no chamado do evangelho. Leia-o inteiro, sem tirar só as imagens fortes do contexto, e junto com outros sermões dele sobre o amor e a beleza de Deus, para não achar que Edwards pregava só o inferno.")]),
    "obra:spurgeon-graca-soberana": ("Graça soberana e responsabilidade humana", "Charles H. Spurgeon · Londres, 1º de agosto de 1858", [
        ("Onde", "No Music Hall dos Royal Surrey Gardens, em Londres, um salão de concertos alugado porque a capela de Spurgeon não cabia mais o povo; ali ele pregava para cerca de dez mil pessoas."),
        ("Quando", "Na manhã de domingo, 1º de agosto de 1858. Spurgeon tinha 24 anos."),
        ("Quem", "Charles Haddon Spurgeon (1834–1892), pastor batista reformado, chamado “o príncipe dos pregadores”."),
        ("Por quê", "Spurgeon lutava em duas frentes: contra os arminianos, que negavam a graça soberana, e contra os hipercalvinistas, que diziam que não se deve chamar todo pecador ao arrependimento. O sermão sustenta as duas verdades da Escritura ao mesmo tempo: a salvação é toda da graça, e a condenação é toda culpa do homem."),
        ("Hoje", "A imagem das “duas linhas” quase paralelas, que se encontram junto ao trono de Deus, é das mais citadas de Spurgeon sobre a predestinação e a pregação do evangelho."),
        ("Leitura reformada", "É a fé dos Cânones de Dort (capítulos 1 e 2: a eleição é graça, e a culpa da incredulidade é do homem) e da Confissão de Westminster (3.8: a doutrina da predestinação tratada com prudência e cuidado). Spurgeon era batista, e a diferença com os presbiterianos está no batismo, não nesta doutrina.")]),
    "obra:calvino-natal": ("O sermão de Natal de Calvino", "João Calvino · Genebra, 25 de dezembro de 1552", [
        ("Onde", "Em Genebra, onde Calvino era pastor e pregava aos domingos e em muitos dias da semana."),
        ("Quando", "No domingo, 25 de dezembro de 1552. Desde 1550, Genebra já não guardava dias santos além do domingo; naquele ano o Natal caiu num domingo, e a igreja celebrou também a Ceia do Senhor, da qual o sermão fala no fim."),
        ("Quem", "João Calvino (1509–1564), pastor e mestre da Reforma, autor das Institutas e de comentários de quase toda a Bíblia. Os sermões não eram escritos por ele: um estenógrafo os anotava enquanto ele pregava."),
        ("Por quê", "Para que a igreja não tropeçasse na pobreza da manjedoura: ali está o Rei do mundo, reconhecido pelos anjos, e só nele há paz com Deus e, por isso, alegria."),
        ("Hoje", "O sermão foi publicado em francês em 1558 e em inglês em 1581, na tradução de Thomas Stocker, de onde vem esta. É, portanto, tradução de uma tradução antiga; o inglês de 1581 está no fim da página, para comparar."),
        ("Leitura reformada", "Calvino é da própria tradição reformada. Repare em duas coisas: a paz vem antes da alegria, e vem do perdão dos pecados, por boa vontade de Deus e não por merecimento (Confissão de Westminster, cap. 11); e, na Ceia, Cristo se dá de verdade à fé, sem que o pão e o vinho deixem de ser pão e vinho (cap. 29). As palavras duras contra os incrédulos são para chamar ao arrependimento.")]),
    "obra:spurgeon-encarnacao": ("O sermão de Natal de Spurgeon", "Charles H. Spurgeon · Londres, 23 de dezembro de 1855", [
        ("Onde", "Em Londres, onde Spurgeon pastoreava a igreja batista de New Park Street."),
        ("Quando", "No domingo antes do Natal, 23 de dezembro de 1855. Spurgeon tinha 21 anos."),
        ("Quem", "Charles Haddon Spurgeon (1834–1892), pastor batista reformado, chamado “o príncipe dos pregadores”. Seus sermões eram publicados toda semana e lidos no mundo inteiro."),
        ("Por quê", "Sobre Miqueias 5:2: de onde vem o Cristo (de Belém), para quem ele vem (para Deus) e desde quando (desde a eternidade)."),
        ("Leitura reformada", "Spurgeon é da própria tradição reformada: batista calvinista, da Confissão de 1689. A diferença com os presbiterianos está no batismo, não no evangelho que ele prega aqui.")]),
    # ---- sala de leitura (/livros/)
    "livro:o-peregrino": ("O Peregrino", "John Bunyan · Bedford, Inglaterra, 1678", [
        ("Onde", "Em Bedford, uma cidade pequena ao norte de Londres. Bunyan começou o livro na prisão de lá, e a “cova” em que o narrador dorme e sonha, no primeiro parágrafo, é essa prisão."),
        ("Quando", "Publicado em 1678, em Londres. Bunyan tinha passado doze anos preso, de 1660 a 1672, porque pregava sem a licença da igreja oficial."),
        ("Quem", "John Bunyan (1628–1688), consertador de panelas, soldado na guerra civil e depois pastor da igreja de Bedford. Estudou pouco, e a sua escola foi a Bíblia inglesa: há citações dela em quase toda página."),
        ("Por quê", "Para contar a vida cristã, da convicção do pecado até a morte, como uma viagem com lugares e pessoas que qualquer um reconhece. Os nomes dizem o que cada um é: Flexível, Tagarela, Esperançoso."),
        ("Hoje", "É um dos livros mais traduzidos e lidos depois da Bíblia. Spurgeon dizia tê-lo lido mais de cem vezes. Aqui está a primeira parte, a viagem de Cristão; na segunda, de 1684, quem viaja é a esposa dele."),
        ("Leitura reformada", "Aproveite o retrato da salvação só pela graça: o fardo cai diante da cruz, sem obra nenhuma de Cristão, e a justiça que o cobre é a de Cristo, não a dele. Pese que é uma história, e não um manual: Cristão carrega o fardo por um bom tempo depois de passar pela porta, e o próprio Spurgeon preferia mostrar a cruz ao pecador logo na entrada. Bunyan era de uma igreja independente que batizava adultos, mas não fazia do batismo motivo de separação.")]),
    # ---- leituras em família (/familia/)
    "familia": ("A leitura diária", "Spurgeon (1888) e Bagster (1875) · Londres", [
        ("O que são", "Dois devocionais clássicos para cada dia do ano, em domínio público: uma promessa da Bíblia com um comentário curto de Spurgeon, e o “Luz diária”, só com versículos da Escritura."),
        ("Spurgeon", "O “Talão de cheques do banco da fé” (Faith’s Checkbook) é de 1888, dos últimos anos de Charles H. Spurgeon (1834–1892), pastor do Tabernáculo Metropolitano, em Londres. A ideia do título: as promessas de Deus são como cheques, que o crente apresenta pela fé para receber."),
        ("Luz diária", "O “Daily Light on the Daily Path” foi preparado em Londres pela família de Samuel Bagster, editor de Bíblias, e publicado em 1875: para cada manhã e cada noite, versículos ligados pelo mesmo assunto, sem uma palavra de comentário."),
        ("Por quê", "Para todo dia, sozinho ou no culto doméstico: ler em voz alta, conversar sobre o texto e orar juntos.")]),
    # ---- acervo (/dicionario/, /temas/, /lexico/, /atlas/)
    "easton": ("O Dicionário Bíblico de Easton", "Matthew G. Easton · Escócia, 1893–1897", [
        ("Quem", "Matthew George Easton (1823–1894), pastor da Igreja Presbiteriana Unida da Escócia."),
        ("Quando", "Publicado em 1893, com uma terceira edição em 1897, já depois da morte do autor."),
        ("O que é", "Quase 4 mil verbetes curtos sobre pessoas, lugares, objetos, costumes e doutrinas da Bíblia, escritos para o leitor comum."),
        ("No Sola", "Em domínio público, traduzido pelo Sola, com as referências ligadas aos versículos.")]),
    "nave": ("O índice temático de Nave", "Orville J. Nave · Estados Unidos, 1896", [
        ("Quem", "Orville James Nave (1841–1917), capelão do Exército dos Estados Unidos e pastor metodista."),
        ("Quando", "Publicado em 1896, depois de cerca de quatorze anos de trabalho."),
        ("O que é", "Os assuntos da Bíblia em ordem alfabética, cada um com os versículos que tratam dele, divididos em subtemas."),
        ("No Sola", "Em domínio público, traduzido pelo Sola, com as referências ligadas aos versículos.")]),
    "strong": ("O Léxico de Strong", "James Strong · Estados Unidos, 1890", [
        ("Quem", "James Strong (1822–1894), professor de teologia do Seminário Drew, nos Estados Unidos."),
        ("Quando", "A Concordância Exaustiva de Strong foi publicada em 1890."),
        ("O que é", "Strong deu um número a cada palavra do Antigo Testamento hebraico (1 a 8674) e do Novo Testamento grego (1 a 5624). Com o número, quem não lê hebraico nem grego acha a palavra original e todos os lugares em que ela aparece."),
        ("No Sola", "As definições em domínio público, traduzidas pelo Sola, ligadas ao interlinear da STEPBible.")]),
    "atlas": ("O Atlas bíblico", "Os lugares da Bíblia · dados do openbible.info", [
        ("De onde vêm", "Os lugares, as coordenadas e os versículos são do Bible Geocoding Data do openbible.info (CC BY), que reúne a identificação de cada lugar feita por estudiosos e atlas bíblicos."),
        ("Os nomes", "Na grafia da Bíblia Livre, a tradução que o Sola usa."),
        ("Incertos", "Muitos lugares antigos não têm identificação segura: nesses, o ponto no mapa é uma estimativa, e a página avisa."),
        ("O mapa", "Desenhado pelo próprio Sola, com o litoral, os rios e o relevo de hoje (Natural Earth e Terrain Tiles).")]),
}


def caixa(chave, estilo=False):
    """o quadro “Para entender” (com id="contexto", para o link das páginas de dentro)"""
    if chave not in CONTEXTO:
        return ""
    titulo, _, itens = CONTEXTO[chave]
    return ((f"<style>{CSS}</style>" if estilo else "") +
            f'<section class="cf-contexto" id="contexto"><h2>Para entender: {e(titulo)}</h2><dl>' +
            "".join(f"<dt>{e(k)}</dt><dd>{e(v)}</dd>" for k, v in itens) + "</dl></section>")


def linha(chave, url):
    """a linha curta das páginas de dentro, com o link para o quadro"""
    if chave not in CONTEXTO:
        return ""
    return f'<p class="cf-ctx">{e(CONTEXTO[chave][1])} · <a href="{url}#contexto">Para entender ›</a></p>'


def onde(chave):
    """o fim da linha curta (lugar e data), para os cartões do índice"""
    return CONTEXTO[chave][1].split(" · ")[-1] if chave in CONTEXTO else ""
