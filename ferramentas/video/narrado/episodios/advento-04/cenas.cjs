/* Série de Advento, ep. 4 (sábado, 19/12/2026): "Ele salvará o seu povo dos seus pecados" (Mateus 1:18-25). O nome Jesus:
   Yehoshua, o mesmo de Josué, "o Senhor salva"; o primeiro Jesus não deu o descanso (Hb 4:8, com Ἰησοῦς no grego). Calvino
   em Mt 1:19 e 1:21; Heidelberg P29. Vídeo longo (~2 min 40 s a 1,15x). Voz do Eleven v4 pelo voz.yml.
   Cenas do vídeo narrado (ver ../../renderizar.cjs e ../comum.cjs); os instantes vêm do tempos.json. */
const C = require("../comum.cjs");
const { verso, calv, topo, po, tr } = C;

const telas = {
  original: { url: "/biblia/mateus/1/21/" },
  calvino: { url: "/biblia/mateus/1/21/", preparar: async (p) => { await p.evaluate(() => { const h = [...document.querySelectorAll("h2")].find((x) => /coment/i.test(x.textContent)); if (h) window.scrollTo(0, h.getBoundingClientRect().top + scrollY - 90); }); } },
};

function montar({ tempos, tela, cartaoFinal }) {
  const B = tempos.blocos, F = (b) => tempos.frases.filter((f) => f.bloco === b);
  const ini = (b, i = 0) => { const f = F(b); return f[i] ? f[i].ini : f[f.length - 1].ini + 1.2 * (i - f.length + 1); };
  const fim = tempos.duracao + 1.6;
  return {
    css: C.CSS + `
.peca{border:1.5px solid #D8CDB6;border-radius:26px;background:#FBF8F1;padding:26px 20px 24px;text-align:center}
.peca .h{font:400 84px/1.15 Cardo;color:#8C2D23}
.peca .h.rtl{direction:rtl;unicode-bidi:isolate}
.peca .l{font:600 24px Inter;letter-spacing:.12em;color:#8A8274;text-transform:uppercase;margin-top:12px}
.peca b{display:block;font:600 56px/1.05 "Cormorant Garamond";margin-top:12px;color:#1D1B18}
.par2{display:grid;grid-template-columns:1fr 1fr;gap:30px;width:920px;margin-top:50px}
.igual{font:600 62px/1.2 "Cormorant Garamond";margin-top:50px;color:#3A362F}
.igual em{font-style:italic;color:#8C2D23}
.doc{width:820px;margin-top:50px;background:#FBF8F1;border:1.5px solid #D8CDB6;border-radius:24px;padding:30px 52px;text-align:left}
.doc div{display:flex;justify-content:space-between;align-items:baseline;border-bottom:1.5px dashed #D8CDB6;padding:16px 0}
.doc div:last-child{border:0}
.doc i{font:600 26px Inter;letter-spacing:.16em;text-transform:uppercase;color:#8A8274;font-style:normal}
.doc b{font:600 64px "Cormorant Garamond";color:#1D1B18}
.doc b.tit{color:#8C2D23}
.gr2{font:400 70px/1.3 Cardo;color:#F4EFE4;margin-top:30px}
.dois{width:900px;margin-top:60px;text-align:left}
.dois div{border-left:6px solid rgba(212,174,106,.5);padding:14px 0 14px 34px;margin-top:30px}
.dois i{display:block;font:700 26px Inter;letter-spacing:.16em;text-transform:uppercase;color:#D4AE6A;font-style:normal}
.dois p{font:500 46px/1.35 Inter;color:#F4EFE4;margin-top:8px}
.dois div.ok{border-left-color:#F2D9A6}
.grande{font:600 128px/1.05 "Cormorant Garamond";color:#8C2D23;margin-top:40px}
.riscos{display:flex;gap:40px;justify-content:center;margin-top:50px;font:500 52px Inter;color:#6D665A}
.duas-col{display:grid;grid-template-columns:1fr 1fr;gap:30px;width:900px;margin-top:50px}
.duas-col .cartao{width:auto;margin:0}
.cat{width:900px;margin-top:50px;background:#FBF8F1;border:1.5px solid #D8CDB6;border-radius:24px;padding:36px 48px;text-align:left}
.cat .r2{font:700 24px Inter;letter-spacing:.2em;text-transform:uppercase;color:#8C2D23}
.cat .p{font:600 italic 54px/1.25 "Cormorant Garamond";color:#1D1B18;margin-top:14px}
.cat .r{font:400 44px/1.45 Cardo;color:#3A362F;margin-top:20px}
.cat .r mark{color:#8C2D23;background:linear-gradient(rgba(201,168,106,.55),rgba(201,168,106,.55)) no-repeat 0 92%/0% 40%}`,
    semLegenda: [15],
    cenas: [
      // 0 — gancho
      { classe: "escuro", ini: 0, fim: B[1].ini, html: `${po("244,220,170")}<div class="mold"></div><div class="centro" ${topo(400)}>
        <p class="rot e" data-t="0.1">Advento · 4º sábado</p>
        <p class="abre e" data-t="0.3" style="margin-top:40px">Antes de nascer,<br>ele já tinha <em>nome</em></p>
        <p class="sub0 e" data-t="${ini(0, 2)}">e o nome era uma promessa inteira</p></div>` },
      // 1 — José quer deixá-la em segredo
      { ini: B[1].ini, fim: B[2].ini, html: `<div class="mold"></div><div class="centro" ${topo(380)}>
        <p class="rot e" data-t="${B[1].ini + .1}">Mateus 1</p>
        <p class="sub0 e" data-t="${B[1].ini + .3}" style="color:#454038">Maria, prometida em casamento a José,<br>aparece grávida</p>
        ${verso("Mateus 1:19", `Então José, seu marido, sendo justo, e não querendo a expor à infâmia, <mark data-t="${ini(1, 9) + .3}">pensou em deixá-la secretamente</mark>.`, ini(1, 4))}</div>` },
      // 2 — Calvino: a brandura de José
      { ini: B[2].ini, fim: B[3].ini, html: `<div class="mold"></div><div class="centro" ${topo(420)}>
        <p class="rot e" data-t="${B[2].ini + .1}">João Calvino, sobre Mateus 1:19</p>
        ${calv("A brandura de sua disposição o impediu de recorrer ao rigor extremo da lei.", "Calvino, sobre Mateus 1:19", ini(2, 1))}
        <p class="frase e" data-t="${ini(2, 2)}" style="margin-top:70px">Ele ia embora<br><em>em silêncio</em></p></div>` },
      // 3 — o anjo em sonho
      { classe: "escuro", ini: B[3].ini, fim: B[4].ini, html: `${po("244,220,170")}<div class="mold"></div><div class="centro" ${topo(380)}>
        <p class="rot e" data-t="${B[3].ini + .1}">Um anjo, em sonho</p>
        <p class="cit e" data-t="${ini(3, 2)}" style="margin-top:50px">“José, filho de Davi, <b style="color:#F2D9A6">não temas receber Maria</b>, tua mulher, porque o que nela está concebido é do Espírito Santo.”</p>
        <p class="aut e" data-t="${ini(3, 2) + .3}">Mateus 1:20 · Bíblia Livre</p></div>` },
      // 4 — Mateus 1:21
      { ini: B[4].ini, fim: B[5].ini, html: `<div class="mold"></div><div class="centro" ${topo(420)}>
        <p class="rot e" data-t="${B[4].ini + .1}">E o anjo diz mais</p>
        ${verso("Mateus 1:21", `E ela dará à luz um filho, e tu chamarás seu nome <mark data-t="${ini(4, 2) + 1.4}">Jesus</mark>; porque <mark data-t="${ini(4, 3) + .3}">ele salvará seu povo de seus pecados</mark>.`, ini(4, 1))}</div>` },
      // 5 — o nome: Yehoshua, Josué, "o Senhor salva"
      { ini: B[5].ini, fim: B[6].ini, html: `<div class="mold"></div><div class="centro" ${topo(300)}>
        <p class="frase e" data-t="${B[5].ini + .1}" style="font-size:66px">o nome veio do céu,<br><em>com a explicação junto</em></p>
        <div class="par2">
          <div class="peca e" data-t="${ini(5, 3)}"><div class="h rtl">יְהוֹשֻׁעַ</div><div class="l">hebraico · Yehoshua</div><b>Josué</b></div>
          <div class="peca e" data-t="${ini(5, 3) + 1.2}"><div class="h">Ἰησοῦς</div><div class="l">grego · Iēsous</div><b>Jesus</b></div>
        </div>
        <p class="igual e" data-t="${ini(5, 5)}">quer dizer<br><em>o Senhor salva</em></p></div>` },
      // 6 — Calvino: o verbo salvar; os tradutores gregos
      { ini: B[6].ini, fim: B[7].ini, html: `<div class="mold"></div><div class="centro" ${topo(340)}>
        <p class="rot e" data-t="${B[6].ini + .1}">João Calvino, sobre Mateus 1:21</p>
        ${calv("O nome Jesus deriva do verbo hebraico… que significa salvar.", "Calvino, sobre Mateus 1:21", B[6].ini + .6)}
        ${calv("A palavra hebraica Jehoshua, ou Josué, é vertida pelos tradutores gregos como Ἰησοῦς, Jesus.", "Calvino, sobre Mateus 1:21", ini(6, 1) + .3)}</div>` },
      // 7 — Josué: Oseias vira Josué; Hebreus 4:8
      { ini: B[7].ini, fim: B[8].ini, html: `<div class="mold"></div><div class="centro" ${topo(280)}>
        <p class="frase e" data-t="${B[7].ini + .1}">Lembra de <em>Josué</em>?</p>
        <div class="doc e" data-t="${ini(7, 1)}">
          <div><i>Nome</i><b><span class="risca" data-t="${ini(7, 2) + .6}">Oseias</span></b></div>
          <div class="e" data-t="${ini(7, 2) + .4}"><i>Moisés o chama</i><b class="tit">Josué</b></div></div>
        <p class="aut e" data-t="${ini(7, 2) + .6}">Números 13:16</p>
        ${verso("Hebreus 4:8", `Pois se Josué tivesse lhes dado <mark data-t="${ini(7, 5) + 1.4}">repouso</mark>, ele não teria falado depois a respeito de outro dia.`, ini(7, 4), "margin-top:40px")}</div>` },
      // 8 — no grego, Josué é "Jesus"
      { classe: "escuro", ini: B[8].ini, fim: B[9].ini, html: `${po("244,220,170")}<div class="mold"></div><div class="centro" ${topo(330)}>
        <p class="rot e" data-t="${B[8].ini + .1}">Hebreus 4:8 no grego</p>
        <p class="gr2 e" data-t="${ini(8, 1)}">Εἰ γὰρ αὐτοὺς <span class="acende" data-t="${ini(8, 2) + .4}" data-cor="#F2D9A6">Ἰησοῦς</span> κατέπαυσεν…</p>
        <div class="dois">
          <div class="e" data-t="${ini(8, 3)}"><i>O primeiro Jesus · Josué</i><p>levou o povo até uma terra</p></div>
          <div class="e" data-t="${ini(8, 4)}"><p style="color:rgba(244,239,228,.7)">não conseguiu dar o descanso</p></div>
          <div class="ok e" data-t="${ini(8, 5)}"><i>O segundo</i><p>veio para isso</p></div>
        </div></div>` },
      // 9 — de seus pecados: não de Roma
      { ini: B[9].ini, fim: B[10].ini, html: `<div class="mold"></div><div class="centro" ${topo(420)}>
        <p class="sub0 e" data-t="${B[9].ini + .1}" style="color:#454038">do que ele salva?</p>
        <p class="grande e" data-t="${ini(9, 1)}">de seus pecados</p>
        <div class="riscos">
          <span class="e" data-t="${ini(9, 2)}"><span class="risca" data-t="${ini(9, 2) + .4}">de Roma</span></span>
          <span class="e" data-t="${ini(9, 3)}"><span class="risca" data-t="${ini(9, 3) + .9}">dos inimigos de fora</span></span>
        </div>
        <p class="frase e" data-t="${ini(9, 4)}" style="margin-top:70px">direto na <em>raiz</em></p></div>` },
      // 10 — Calvino: perdidos; perdão e Espírito
      { ini: B[10].ini, fim: B[11].ini, html: `<div class="mold"></div><div class="centro" ${topo(330)}>
        ${calv("Aqueles a quem Cristo é enviado para salvar estão, em si mesmos, perdidos.", "Calvino, sobre Mateus 1:21", B[10].ini + .3)}
        <p class="sub0 e" data-t="${ini(10, 3)}" style="color:#454038;margin-top:60px">ele salva de dois modos</p>
        <div class="duas-col">
          <div class="cartao e" data-t="${ini(10, 4)}"><p class="r2">O perdão gratuito</p><p>que nos <b>livra da condenação</b></p></div>
          <div class="cartao e" data-t="${ini(10, 6)}"><p class="r2">O Espírito</p><p>que nos <b>liberta para viver</b> para a justiça</p></div></div></div>` },
      // 11 — Atos 4:12 e Heidelberg 29
      { ini: B[11].ini, fim: B[12].ini, html: `<div class="mold"></div><div class="centro" ${topo(280)}>
        ${verso("Atos 4:12", `E <mark data-t="${ini(11, 1) + .3}">em nenhum outro há salvação</mark>…`, ini(11, 0) + .3, "margin-top:0")}
        <div class="cat e" data-t="${ini(11, 2) + .3}"><p class="r2">Catecismo de Heidelberg · 29</p>
          <p class="p">Por que o Filho de Deus se chama Jesus, isto é, Salvador?</p>
          <p class="r e" data-t="${ini(11, 6)}">Porque ele nos <mark data-t="${ini(11, 6) + .4}">salva dos nossos pecados</mark>, e em nenhum outro se deve buscar nem se pode achar salvação.</p></div></div>` },
      // 12 — José obedece
      { ini: B[12].ini, fim: B[13].ini, html: `<div class="mold"></div><div class="centro" ${topo(440)}>
        <p class="frase e" data-t="${B[12].ini + .1}">José acordou<br><em>e obedeceu</em></p>
        ${verso("Mateus 1:25", `…até que ela deu à luz um filho, e lhe pôs por nome <mark data-t="${ini(12, 4) + .3}">JESUS</mark>.`, ini(12, 2))}</div>` },
      // 13 — fecho
      { classe: "verm", ini: B[13].ini, fim: B[14].ini, html: `${po("255,236,200")}<div class="mold"></div><div class="centro" style="padding-top:120px">
        <p class="sub0 e" data-t="${B[13].ini + .1}" style="color:#FAF7F0;font-size:46px">Neste Natal, cada vez que você ouvir</p>
        <p class="fim1 e" data-t="${ini(13, 1)}" style="font-size:150px">Jesus</p>
        <p class="sub0 e" data-t="${ini(13, 2)}" style="color:#FAF7F0;font-size:44px;margin-top:30px">ouça a promessa que vem nele:</p>
        <p class="fim1 e" data-t="${ini(13, 3)}" style="margin-top:40px"><em>o Senhor salva.</em></p></div>` },
      // 14 — no Sola
      { ini: B[14].ini, fim: B[15].ini, html: `<div class="mold"></div><div class="centro" ${topo(230)}>
        <p class="rot e" data-t="${B[14].ini + .05}">No Sola</p>
        <div class="duas">
          <div><div class="cel e" data-t="${ini(14, 1)}" style="top:0"><div><img src="${tela("calvino")}"></div></div><p class="leg-cel e" data-t="${ini(14, 1) + .3}">Calvino em Mateus 1</p></div>
          <div><div class="cel e" data-t="${ini(14, 2)}" style="top:0"><div><img src="${tela("original")}"></div></div><p class="leg-cel e" data-t="${ini(14, 2) + .3}">o nome Jesus no original</p></div>
        </div></div>` },
      { classe: "verm", ini: B[15].ini, fim, html: cartaoFinal(B[15].ini, ini(15, 1), ini(15, 3)) },
    ],
    dados: {},
    atualizar: C.atualizar(""),
  };
}
module.exports = { telas, montar };
