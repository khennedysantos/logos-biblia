/* Catecismo de Heidelberg, Domingo 6 (domingo, 27/12/2026): perguntas 16 a 19 — por que o Mediador tem de ser verdadeiro homem e
   verdadeiro Deus, quem ele é, e como sabemos disso. ~3 min, desenhado à mão (nível do vídeo de Natal). Duas imagens guiam tudo:
   o abismo, com as pontes que caem e a cruz que chega aos dois lados; e o caminho do Paraíso ao túmulo vazio, primeiro em
   esboço e depois em cores vivas, como Calvino explica Hebreus 10:1. Cenas do vídeo narrado (ver ../../renderizar.cjs e
   ../comum.cjs); os instantes vêm do tempos.json; os desenhos estão em desenhos.js. */
const path = require("path");
const C = require("../comum.cjs");
const { verso, calv, topo, po, des } = C;

const telas = {
  pergunta: { url: "/confissoes/heidelberg/19/" },
  calvino: { url: "/biblia/hebreus/10/1/", preparar: async (p) => { await p.evaluate(() => { const h = [...document.querySelectorAll("h2")].find((x) => /coment/i.test(x.textContent)); if (h) window.scrollTo(0, h.getBoundingClientRect().top + scrollY - 90); }); } },
};

function montar({ tempos, tela, cartaoFinal }) {
  const B = tempos.blocos, F = (b) => tempos.frases.filter((f) => f.bloco === b);
  const ini = (b, i = 0) => { const f = F(b); return f[i] ? f[i].ini : f[f.length - 1].ini + 1.2 * (i - f.length + 1); };
  const T = (b, i, d = 0) => +(ini(b, i) + d).toFixed(2);
  const fim = tempos.duracao + 1.6;
  const papel = des("papel", {}, "mix-blend-mode:multiply;opacity:.42;z-index:7");
  const perg = (n, txt, t) => `<p class="rot e" data-t="${t}">Pergunta ${n}</p><p class="perg e" data-t="${+(t + 0.2).toFixed(2)}">${txt}</p>`;
  const abismo = (p) => des("abismo", Object.assign({ t0: -20, dz: 230 }, p));
  // o caminho da pergunta 19: uma tela só, do bloco 12 ao 17, com a câmera andando
  const E = [T(12, 0, 0.6), T(13, 1, 0.1), T(13, 3, 0.1), T(14, 0, 0.6), T(16, 2, 0.1), T(16, 4, 0.1)], cor = T(15, 5, 0.1);
  const cam = [[0, 760, 4180, 1.0], [T(13, 1, 0.5), 2230, 3620, 1, 2.2, 0.22], [T(13, 3, 0.6), 770, 3050, 1, 2.2, 0.22], [T(14, 0, 1.1), 2230, 2480, 1, 2.0, 0.22],
    [T(15, 1, 0.6), 1500, 3290, 0.355, 2.4], [T(16, 2, 0.5), 780, 1900, 1, 2.6], [T(16, 4, 0.7), 2060, 1190, 0.94, 2.2, 0.2], [T(17, 0, 2.6), 1500, 2330, 0.31, 3.2]];
  const caminho = des("caminho", { t0: T(12, 0), fio: T(12, 1), cab: T(12, 2, 1.6), est: E, cor, corPasso: 0.55, cam });
  const cart = (t, a, b, ref) => `<div class="faixa e" data-t="${t}"><p class="rot">${a}</p><p class="fx">${b}</p>${ref ? `<p class="aut" style="margin-top:12px">${ref}</p>` : ""}</div>`;
  const trecho = (ini, fim, html) => ({ classe: "claro", ini, fim, html: `${caminho}${papel}<div class="mold"></div>${html}` });
  return {
    css: C.CSS + `
.perg{font:600 68px/1.16 "Cormorant Garamond";max-width:900px;margin-top:26px;color:#1D1B18}
.escuro .perg{color:#F4EFE4;text-shadow:0 2px 24px rgba(8,6,5,.8)} .perg em{font-style:italic;font-weight:500;color:#F2D9A6}
.resp{width:890px;text-align:left;margin-top:34px;font:400 50px/1.42 Cardo;color:#1D1B18}
.escuro .resp{color:#EDE6D8;text-shadow:0 2px 20px rgba(8,6,5,.7)}
.resp mark{color:#8C2D23;background:linear-gradient(rgba(201,168,106,.55),rgba(201,168,106,.55)) no-repeat 0 92%/0% 40%}
.escuro .resp mark{color:#F2D9A6;background-image:linear-gradient(rgba(201,168,106,.35),rgba(201,168,106,.35))}
.lados{position:absolute;top:470px;width:440px;text-align:center;font:500 38px/1.3 Inter;color:rgba(244,239,228,.85)}
.lados b{display:block;font:600 84px/1.08 "Cormorant Garamond";color:#F4EFE4;margin-top:10px}
.lados.dd b{color:#F2D9A6}
.enorme{white-space:nowrap;font:600 184px/1 "Cormorant Garamond";color:#F4EFE4;text-shadow:0 0 60px rgba(8,6,5,.9);letter-spacing:.01em}
.nome1{font:600 118px/1.02 "Cormorant Garamond";color:#FFF6DF;text-shadow:0 2px 34px rgba(20,12,4,.85)}
.faixa{position:absolute;left:90px;right:90px;top:252px;text-align:center;z-index:9}
.faixa .fx{font:600 70px/1.1 "Cormorant Garamond";color:#1D1B18;margin-top:16px}
.faixa .fx em{font-style:italic;font-weight:500;color:#8C2D23}
.faixa .aut{color:#6D5E4C}
.faixa,.faixa *{text-shadow:0 0 18px #FBF7EE,0 0 34px #FBF7EE,0 0 8px #FBF7EE}
.fin{font:600 88px/1.06 "Cormorant Garamond";color:#8C2D23}`,
    semLegenda: [17, 19],
    cenas: [
      // 0 — o abismo: quem devia, quem podia
      { classe: "escuro", ini: 0, fim: T(0, 2, 0.2), html: `${des("abismo", { t0: -0.5, dz: 230 })}<div class="mold"></div>
        <div class="centro" ${topo(262)}><p class="rot e" data-t="0.05">Catecismo de Heidelberg · Domingo 6</p></div>
        <div class="lados e" data-t="0.1" style="left:70px">quem devia pagar<b class="e" data-t="${T(0, 0, 0.9)}">o homem</b></div>
        <div class="lados dd e" data-t="${T(0, 1)}" style="right:70px">quem podia pagar<b class="e" data-t="${T(0, 1, 0.9)}">só Deus</b></div>` },
      { classe: "escuro", ini: T(0, 2, 0.2), fim: B[1].ini, html: `${des("abismo", { t0: -0.5, dz: 230 })}<div class="mold"></div><div class="centro" ${topo(430)}>
        <p class="sub0 e" data-t="${T(0, 2, 0.2)}" style="margin:0;font-size:46px">e entre os dois</p>
        <p class="enorme e" data-t="${T(0, 3)}">um abismo</p></div>` },
      // 2 — as pontes que caem
      { classe: "escuro", ini: B[1].ini, fim: T(1, 5), html: `${abismo({ pranchas: [{ t: T(1, 2, 0.1), nome: "eu mesmo", dura: 1.0 }, { t: T(1, 3, 0.1), nome: "um anjo", dura: 1.0 }, { t: T(1, 4, 0.1), nome: "sangue de animais", dura: 1.35 }] })}<div class="mold"></div><div class="centro" ${topo(330)}>
        <p class="rot e" data-t="${T(1, 0)}">Nos últimos domingos</p>
        <p class="frase e" data-t="${T(1, 1, 0.3)}" style="margin-top:22px">cada ponte que<br>a gente constrói <em class="e" data-t="${T(1, 2, 0.9)}">cai</em></p></div>` },
      { classe: "escuro", ini: T(1, 5), fim: B[2].ini, html: `${abismo({ dir: T(1, 6) })}<div class="mold"></div><div class="centro" ${topo(400)}>
        <p class="frase e" data-t="${T(1, 6)}" style="font-size:92px">o único<br><em>que atravessa</em></p></div>` },
      // 4 — pergunta 16: firme deste lado
      { classe: "escuro", ini: B[2].ini, fim: B[3].ini, html: `${abismo({ esq: T(2, 1, 0.3) })}<div class="mold"></div><div class="centro" ${topo(300)}>
        ${perg(16, "Por que ele deve ser <em>verdadeiro homem</em> e sem pecado?", T(2, 0))}</div>` },
      // 5 — resposta 16: a mesma natureza, a mesma mancha
      { classe: "claro", ini: B[3].ini, fim: B[4].ini, html: `${des("fila", { t0: T(3, 0), tm: T(3, 2, -0.2), tv: T(3, 3, 0.3) })}${papel}<div class="mold"></div><div class="centro" ${topo(262)}>
        <p class="resp e" data-t="${T(3, 0)}" style="margin-top:0;font-size:49px">Porque a justiça de Deus exige que <mark data-t="${T(3, 0, 2.3)}">a mesma natureza humana que pecou</mark> dê satisfação pelo pecado; <span class="e" data-t="${T(3, 1)}">mas nenhum homem, sendo ele mesmo pecador, <mark data-t="${T(3, 3, 0.2)}">poderia satisfazer pelos outros</mark>.</span></p>
        <p class="aut e" data-t="${T(3, 0, 0.5)}" style="margin-top:22px">Resposta 16</p></div>` },
      // 6 — um só, e muitos (Rm 5:19)
      { classe: "escuro", ini: B[4].ini, fim: B[5].ini, html: `${des("multidao", { t0: T(4, 0, -0.3), ta: T(4, 0, 0.6), tc: T(4, 5, 0.1) })}<div class="mold"></div><div class="centro" ${topo(262)}>
        <p class="frase e" data-t="${T(4, 0)}" style="font-size:64px">Foi um homem que caiu.<br><em class="e" data-t="${T(4, 1)}">Tinha que ser um homem a obedecer.</em></p>
        <p class="resp e" data-t="${T(4, 2, 0.2)}" style="font-size:47px;margin-top:28px">…pela <mark data-t="${T(4, 3, 0.2)}">desobediência de um só homem</mark> muitos foram feitos pecadores, assim também, <mark data-t="${T(4, 5, 0.1)}">pela obediência de um só</mark>, muitos serão justificados.</p>
        <p class="aut e" data-t="${T(4, 2, 0.4)}" style="margin-top:14px">Romanos 5:19 · Bíblia Livre</p></div>` },
      // 7 — pergunta 17: firme do outro lado
      { classe: "escuro", ini: B[5].ini, fim: B[6].ini, html: `${abismo({ dir: T(5, 1, 0.4) })}<div class="mold"></div><div class="centro" ${topo(300)}>
        ${perg(17, "Por que ele deve ser ao mesmo tempo <em>verdadeiro Deus?</em>", T(5, 0))}</div>` },
      // 8 — resposta 17: o peso
      { classe: "escuro", ini: B[6].ini, fim: T(7, 1), html: `${des("peso", { t0: T(6, 2, 0.6), dur: 2.0, tl: T(6, 3, 0.5) })}<div class="mold"></div><div class="centro" ${topo(262)}>
        <p class="resp e" data-t="${T(6, 0)}" style="margin-top:0;font-size:47px">Para que, pelo <mark data-t="${T(6, 1, 0.4)}">poder da sua divindade</mark>, pudesse suportar na sua humanidade <mark data-t="${T(6, 2, 1.6)}">o peso da ira de Deus</mark>, <span class="e" data-t="${T(6, 3)}">e assim alcançar para nós e nos devolver <mark data-t="${T(6, 3, 2.4)}">a justiça e a vida</mark>.</span></p></div>` },
      // 9 — a morte não o pôde reter (At 2:24, Calvino)
      { classe: "escuro", ini: T(7, 1), fim: B[8].ini, html: `${des("tumulo", { t0: T(7, 1, -0.8), ta: T(7, 3, 0.7) })}<div class="mold"></div><div class="centro" ${topo(262)}>
        <p class="frase e" data-t="${T(7, 1)}" style="font-size:66px">Ele carregou o peso. Morreu.<br><em class="e" data-t="${T(7, 3)}">E a morte não o segurou.</em></p>
        ${calv("Era impossível que Cristo, que é o autor da vida, fosse retido pela morte.", "Calvino, sobre Atos 2:24", T(7, 4, 0.3), "margin-top:34px")}</div>` },
      // 10 — pergunta 18: os dois lados pedem
      { classe: "escuro", ini: B[8].ini, fim: B[9].ini, html: `${abismo({ dir: T(8, 3, 0.4), esq: T(8, 3, 2.0) })}<div class="mold"></div><div class="centro" ${topo(290)}>
        ${perg(18, "Mas quem é esse mediador, que é ao mesmo tempo <em>verdadeiro Deus</em> e <em>verdadeiro homem</em> sem pecado?", T(8, 1))}</div>` },
      // 11 — resposta 18: o nome; a cruz chega aos dois lados
      { classe: "escuro", ini: B[9].ini, fim: B[10].ini, html: `${abismo({ dir: T(9, 0, -9), esq: T(9, 0, -9), cruz: T(9, 0, -0.35), anda: T(9, 1, 0.6) })}${po("255,236,190")}<div class="mold"></div><div class="centro" ${topo(270)}>
        <p class="nome1 e" data-t="${T(9, 0, 0.1)}">Nosso Senhor<br>Jesus Cristo</p>
        <p class="resp e" data-t="${T(9, 1)}" style="text-align:center;font-size:46px;margin-top:20px">que <mark data-t="${T(9, 1, 0.3)}">gratuitamente</mark> nos foi dado para completa redenção e justiça.</p></div>` },
      // 12 — gratuitamente: a conta e o carimbo
      { classe: "claro", ini: B[10].ini, fim: B[11].ini, html: `${des("conta", { t0: T(10, 0, -0.2), tc: T(10, 2, 0.5) })}${papel}<div class="mold"></div><div class="centro" ${topo(290)}>
        <p class="grande e" data-t="${T(10, 0)}" style="font-size:128px;font-style:italic">Gratuitamente.</p>
        <p class="sub0 e" data-t="${T(10, 1)}" style="font-size:44px;margin-top:18px">A dívida era nossa.<br><b class="e" data-t="${T(10, 2)}" style="color:#8C2D23">O pagamento foi dele.</b></p></div>` },
      // 13 — pergunta 19: o livro que se folheia para trás
      { classe: "claro", ini: B[11].ini, fim: B[12].ini, html: `${des("livro", { t0: T(11, 0), tv: T(11, 5, -0.1), dur: 2.7 })}${papel}<div class="mold"></div><div class="centro" ${topo(290)}>
        ${perg(19, "Como sabes isso?", T(11, 1, -0.2)).replace('class="perg e"', 'class="perg e" style="font-size:88px"')}
        <p class="frase e" data-t="${T(11, 2)}" style="font-size:66px;margin-top:22px"><em>Pelo santo Evangelho</em></p>
        <p class="sub0 e" data-t="${T(11, 4)}" style="font-size:42px;margin-top:22px">que <b style="color:#8C2D23">não começa em Mateus</b></p></div>` },
      // 14 em diante — o caminho
      trecho(B[12].ini, T(13, 0), cart(T(12, 0), "No Paraíso", "o próprio Deus <em>o revelou</em>") + `<div class="faixa e" data-t="${T(12, 2, 0.8)}" style="top:436px"><p class="aut" style="margin:0;font-size:32px">“esta te ferirá na cabeça” · Gênesis 3:15</p></div>`),
      trecho(T(13, 0), T(13, 3), cart(T(13, 0), "Patriarcas e profetas", "Deus <em>o anunciou</em>") + `<div class="faixa e" data-t="${T(13, 1)}" style="top:436px"><p class="aut" style="margin:0;font-size:32px">a Abraão · Gênesis 22:18</p></div>`),
      trecho(T(13, 3), T(14, 0), cart(T(13, 3), "Patriarcas e profetas", "Isaías <em>o anunciou</em>", "Isaías 53:5")),
      trecho(T(14, 0), B[15].ini, cart(T(14, 0), "Os sacrifícios da lei", "Deus <em>o prefigurou</em>") + `<div class="faixa e" data-t="${T(14, 1)}" style="top:436px"><p class="aut" style="margin:0;font-size:32px">Êxodo 12 · Hebreus 10:1</p></div>`),
      trecho(B[15].ini, T(15, 4), cart(T(15, 0), "Calvino, sobre Hebreus 10:1", `o pintor <span class="e" data-t="${T(15, 3)}" style="display:inline-block"><em>traça os contornos</em></span>`)),
      trecho(T(15, 4), T(15, 5), cart(T(15, 4), "Calvino, sobre Hebreus 10:1", "a Lei era <em>o esboço</em>")),
      trecho(T(15, 5), B[16].ini, cart(T(15, 5), "Calvino, sobre Hebreus 10:1", "o mesmo quadro,<br><em>em cores vivas</em>")),
      trecho(B[16].ini, T(16, 3), `<div class="e" data-t="${T(16, 0, -0.3)}" style="position:absolute;left:0;right:0;top:-60px;height:700px;background:linear-gradient(rgba(249,229,184,.97) 62%,rgba(249,229,184,0))"></div>` + cart(T(16, 0), "E por fim", "<em>cumpriu</em> pelo seu Filho amado")),
      trecho(T(16, 3), B[17].ini, `<div class="faixa e" data-t="${T(16, 4)}"><p class="fx" style="margin:0;font-size:64px">Eis <em>o Cordeiro de Deus</em>,<br>que tira o pecado do mundo.</p><p class="aut" style="margin-top:12px">João 1:29</p></div>`),
      trecho(B[17].ini, B[18].ini, `<div class="faixa e" data-t="${T(17, 1)}" style="top:250px"><p class="fx" style="margin:0;font-size:70px">É uma história só.</p></div>
        <div class="faixa e" data-t="${T(17, 3)}" style="top:326px"><p class="fin">Jesus Cristo</p></div>`),
      // no Sola
      { classe: "claro", ini: B[18].ini, fim: B[19].ini, html: `${papel}<div class="mold"></div><div class="centro" ${topo(230)}>
        <p class="rot e" data-t="${T(18, 0)}">No Sola</p>
        <div class="duas">
          <div><div class="cel e" data-t="${T(18, 1)}" style="top:0"><div><img src="${tela("pergunta")}"></div></div><p class="leg-cel e" data-t="${T(18, 1, 0.3)}">Heidelberg, Domingo 6</p></div>
          <div><div class="cel e" data-t="${T(18, 1, 1.5)}" style="top:0"><div><img src="${tela("calvino")}"></div></div><p class="leg-cel e" data-t="${T(18, 1, 1.8)}">Calvino em Hebreus 10</p></div>
        </div></div>` },
      { classe: "verm", ini: B[19].ini, fim, html: cartaoFinal(T(19, 0), T(19, 1), T(19, 3)) },
    ],
    efeitos: [
      { t: 0.2, tipo: "vento", vol: 0.55 }, { t: T(0, 3), tipo: "baque", vol: 0.45 },
      ...[2, 3, 4].flatMap((i) => { const q = T(1, i, i === 4 ? 1.45 : 1.1); return [{ t: q - 0.12, tipo: "madeira", vol: 0.5 }, { t: q, tipo: "queda", vol: 0.32 }]; }),
      { t: T(1, 6), tipo: "brilho", vol: 0.3 }, { t: T(4, 5, 0.1), tipo: "brilho", vol: 0.34 },
      { t: T(6, 2, 2.6), tipo: "baque", vol: 0.8 }, { t: T(6, 3, 0.5), tipo: "brilho", vol: 0.34 },
      { t: T(7, 3, 0.7), tipo: "corrente", vol: 0.55 }, { t: T(7, 3, 0.8), tipo: "pedra", vol: 0.6 }, { t: T(7, 3, 1.4), tipo: "brilho", vol: 0.34 },
      { t: T(9, 0, 0.55), tipo: "baque", vol: 0.75 }, { t: T(9, 0, 0.6), tipo: "brilho", vol: 0.5 },
      { t: T(10, 2, 0.62), tipo: "carimbo", vol: 0.8 },
      ...[0, 1, 2, 3, 4].map((i) => ({ t: T(11, 5, -0.1 + i * 0.54), tipo: "pagina", vol: 0.42 })),
      ...E.slice(0, 4).map((t) => ({ t: t - 0.5, tipo: "lapis", vol: 0.24 })), { t: cor, tipo: "pincel", vol: 0.36 }, { t: cor + 0.3, tipo: "brilho", vol: 0.34 },
      { t: T(16, 2), tipo: "brilho", vol: 0.34 }, { t: T(16, 4), tipo: "brilho", vol: 0.4 }, { t: T(17, 3), tipo: "brilho", vol: 0.5 },
    ],
    dados: {},
    scripts: [...C.motorDesenho("paper"), { path: path.join(__dirname, "..", "tracos.js") }, { path: path.join(__dirname, "desenhos.js") }],
    atualizar: C.atualizar(""),
  };
}
module.exports = { telas, montar };
