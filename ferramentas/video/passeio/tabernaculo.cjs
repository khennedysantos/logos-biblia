/* O passeio do vídeo de divulgação do tabernáculo em 3D: a câmera entra pela porta do átrio e termina diante da arca.
   Cada linha de "camera" é [segundo, posição, para onde olha, campo de visão], em côvados (x para o oriente, z para o sul).
   "portas" diz quando cada cortina abre (1) e fecha (0), na ordem de mundo.portais: porta do átrio, entrada da tenda, véu. */
module.exports = {
  cena: "tabernaculo",
  duracao: 53,
  camera: [
    [0, [104, 58, 40], [6, 0, 0], 48],
    [4.6, [88, 33, 27], [16, 1, 0], 50],
    [8.2, [69, 7.2, 7], [48, 3.2, 0.6], 56],
    [10.4, [54.5, 4, 2.8], [34, 2.6, 1], 60],
    [12.4, [43, 4.8, 5.2], [27, 1.2, 0], 58],
    [15.8, [35, 5.8, 9.2], [25.8, 0.9, 0], 57],
    [18, [23, 5, 7.6], [12.8, 0.9, 0], 56],
    [19.8, [20.2, 4.8, 7.4], [12, 1, 0.1], 56],
    [21.6, [13.6, 4.2, 5.6], [1, 2.9, 0.8], 60],
    [23.6, [6, 3.9, 1.7], [-8, 3.7, 0.4], 64],
    [25.4, [-1.4, 3.8, 0.9], [-12, 3, 0.4], 68],
    [28.2, [-6.4, 3.3, -1.1], [-9.9, 1.5, 3.1], 66],
    [29.8, [-6.4, 3.3, -0.2], [-14.6, 2.6, 0], 66],
    [31.4, [-6.8, 3.2, 0.8], [-10, 0.9, -3.3], 64],
    [33, [-7.6, 3.1, 0.7], [-10.4, 0.9, -3.3], 64],
    [35, [-9.8, 3.7, 1], [-18.4, 2.7, 0], 68],
    [38.6, [-12, 3.8, 0.9], [-19.6, 2.6, 0], 68],
    [40.6, [-17.4, 3.9, 0.35], [-24.6, 1.6, 0], 70],
    [42.6, [-20.35, 3.3, 0.2], [-25, 0.95, 0], 72],
    [53, [-20.95, 2.75, 0.1], [-25, 1.02, 0], 68],
  ],
  portas: [[[9, 1], [11.6, 0]], [[23, 1], [26, 0]], [[38.4, 1]]],
  // ao abrir a cortina da tenda: a luz de dentro já vale ("dentro" é um ponto da sala), e o olho leva um instante para se acostumar
  penumbra: { quando: 23.7, dentro: [-3, 4, 0] },
  textos: [
    { de: 0.3, ate: 4.6, titulo: "Agora dá para entrar no tabernáculo", ref: "Em 3D, nas medidas de Êxodo", grande: true },
    { de: 5.6, ate: 9.6, titulo: "Havia uma porta só", ref: "Êxodo 27:16" },
    { de: 11.8, ate: 16.2, titulo: "Primeiro, o altar: o animal morria no lugar do pecador", ref: "Levítico 1:4" },
    { de: 17.2, ate: 20.8, titulo: "Depois, a pia: sem se lavar, o sacerdote não entrava", ref: "Êxodo 30:20" },
    { de: 25.6, ate: 29.2, titulo: "Um candelabro de ouro, sete lâmpadas", ref: "Êxodo 25:31, 37" },
    { de: 30.4, ate: 33.6, titulo: "Uma mesa, doze pães", ref: "Levítico 24:5–6" },
    { de: 34.6, ate: 39, titulo: "Do véu para dentro, um homem só, uma vez por ano, com sangue", ref: "Hebreus 9:7" },
    { de: 41.6, ate: 44.4, titulo: "A arca da aliança", ref: "Êxodo 25:10–22" },
    { de: 44.8, ate: 48.8, titulo: "Quando Cristo morreu, o véu do Templo se rasgou de cima até embaixo", ref: "Mateus 27:51" },
    { de: 49.2, ate: 53, titulo: "O caminho para dentro está aberto", ref: "Hebreus 10:19–20" },
  ],
  // as artes paradas: feed (1080×1350) e stories/capa do vídeo (1080×1920), com a câmera de cada uma
  arte: {
    titulo: "Entre no tabernáculo", texto: "Em 3D, nas medidas de Êxodo", endereco: "solabiblia.com.br/3d",
    feed: [[40.5, 6.6, 9.4], [10, 5.2, -0.6], 50], stories: [[42.5, 6.4, 9.4], [10, 5.4, -0.2], 64],
  },
  final: { dura: 6, tela: "#altar", titulo: "Ande por dentro, no seu celular", texto: "As medidas vêm de Êxodo. O que o texto não diz, a página avisa.", endereco: "solabiblia.com.br/3d" },
};
