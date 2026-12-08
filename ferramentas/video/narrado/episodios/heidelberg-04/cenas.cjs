/* Catecismo de Heidelberg, Domingo 4 (domingo, 13/12/2026): perguntas 9 a 11 — Deus é injusto ao exigir o que não
   podemos cumprir? Ele deixará o pecado sem castigo? Não é também misericordioso? Vídeo longo (~2 min 25 s a 1,15x; voz do
   Eleven v4 pelo voz.yml): o padrão que não baixou, "em todas as coisas" (Gl 3:10, 10 de 10), a balança de Êx 34:6-7 e a
   resposta de Gl 3:13 com Calvino. Cenas do vídeo narrado (ver ../../renderizar.cjs e ../comum.cjs). */
const C = require("../comum.cjs");
const { verso, calv, topo, po, tr } = C;

const telas = {
  pergunta: { url: "/confissoes/heidelberg/10/" },
  calvino: { url: "/biblia/galatas/3/13/", preparar: async (p) => { await p.evaluate(() => { const h = [...document.querySelectorAll("h2")].find((x) => /coment/i.test(x.textContent)); if (h) window.scrollTo(0, h.getBoundingClientRect().top + scrollY - 90); }); } },
};

function montar({ tempos, tela, cartaoFinal }) {
  const B = tempos.blocos, F = (b) => tempos.frases.filter((f) => f.bloco === b);
  const ini = (b, i = 0) => { const f = F(b); return f[i] ? f[i].ini : f[f.length - 1].ini + 1.2 * (i - f.length + 1); };
  const fim = tempos.duracao + 1.6;
  const perg = (n, txt, t) => `<p class="rot e" data-t="${t}">Pergunta ${n}</p><p class="perg e" data-t="${t + .2}">${txt}</p>`;
  // a balança: o braço inclina conforme d.bal (−1 a 1); a misericórdia de um lado, a justiça do outro
  const balanca = (t) => `<svg class="balanca" viewBox="0 0 800 420">
      ${tr("M400 60 V380 M300 380 H500", t, 1)}
      <g class="braco"><path d="M140 100 H660" stroke="#8C2D23" stroke-width="7" stroke-linecap="round"/>
        <g class="prato pe"><path d="M140 100 L90 220 M140 100 L190 220 M70 220 H210" stroke="#8C2D23" stroke-width="4" fill="none"/><text x="140" y="270">misericordioso</text></g>
        <g class="prato pd"><path d="M660 100 L610 220 M660 100 L710 220 M590 220 H730" stroke="#8C2D23" stroke-width="4" fill="none"/><text x="660" y="270">justo</text></g></g>
      <circle cx="400" cy="100" r="14" fill="#8C2D23"/></svg>`;
  return {
    css: C.CSS + `
.perg{font:600 66px/1.18 "Cormorant Garamond";max-width:900px;margin-top:30px;color:#1D1B18}
.escuro .perg{color:#F4EFE4}
.resp{width:880px;text-align:left;margin-top:40px;font:400 48px/1.45 Cardo;color:#1D1B18}
.escuro .resp{color:#EDE6D8}
.resp mark{color:#8C2D23;background:linear-gradient(rgba(201,168,106,.55),rgba(201,168,106,.55)) no-repeat 0 92%/0% 40%}
.escuro .resp mark{color:#F2D9A6;background-image:linear-gradient(rgba(201,168,106,.35),rgba(201,168,106,.35))}
.nao{font:600 150px/1 "Cormorant Garamond";color:#8C2D23}
.escuro .nao{color:#E05A48}
.padrao{width:900px;height:760px;margin-top:20px;overflow:visible}
.padrao text{font:600 34px Inter;letter-spacing:.1em;fill:#8A8274}
.padrao .ponto{fill:#8C2D23}
.duas-col{display:grid;grid-template-columns:1fr 1fr;gap:30px;width:900px;margin-top:50px}
.duas-col .cartao{width:auto;margin:0}
.dez{display:grid;grid-template-columns:repeat(5,1fr);gap:20px;width:820px;margin-top:60px}
.caixa{height:130px;border:2px solid #D8CDB6;border-radius:20px;background:#FBF8F1;display:flex;flex-direction:column;align-items:center;justify-content:center;font:600 30px Inter;color:#8A8274}
.caixa b{font:700 56px Inter;color:#5E8A3A}
.caixa.x{border-color:#C0392B;background:#F6E4DF}
.caixa.x b{color:#C0392B}
.balanca{width:800px;height:420px;margin-top:40px;overflow:visible}
.balanca text{font:600 40px "Cormorant Garamond";fill:#1D1B18;text-anchor:middle}
.escuro .balanca text{fill:#F4EFE4}
.escuro .balanca path{stroke:#D4AE6A}
.escuro .balanca circle{fill:#D4AE6A}
.braco{transform-origin:400px 100px}
.cruz{width:300px;height:420px;margin-top:10px}`,
    semLegenda: [15],
    cenas: [
      // 0 — gancho
      { classe: "escuro", ini: 0, fim: B[1].ini, html: `${po("244,220,170")}<div class="mold"></div><div class="centro" ${topo(420)}>
        <p class="rot e" data-t="0.1">Catecismo de Heidelberg · Domingo 4</p>
        <p class="abre e" data-t="0.3" style="margin-top:40px">Deus é<br><em>injusto?</em></p>
        <p class="sub0 e" data-t="${ini(0, 2)}">Perguntas 9 a 11 · 1563</p></div>` },
      // 1 — pergunta 9
      { ini: B[1].ini, fim: B[2].ini, html: `<div class="mold"></div><div class="centro" ${topo(560)}>
        ${perg(9, "Então Deus não faz injustiça ao homem, exigindo dele na sua lei o que ele não pode cumprir?", B[1].ini + .1)}</div>` },
      // 2 — resposta 9
      { ini: B[2].ini, fim: B[3].ini, html: `<div class="mold"></div><div class="centro" ${topo(360)}>
        <p class="nao e" data-t="${ini(2, 1)}">Não.</p>
        <p class="resp e" data-t="${ini(2, 2)}">Porque Deus fez o homem de tal modo que ele <mark data-t="${ini(2, 2) + 2.2}">podia cumpri-la</mark>; mas o homem, por instigação do diabo, com <mark data-t="${ini(2, 5)}">desobediência voluntária</mark>, <mark data-t="${ini(2, 6) + .4}">privou a si mesmo e a toda a sua descendência</mark> dessa capacidade.</p>
        <p class="aut e" data-t="${ini(2, 2) + .3}">Resposta 9</p></div>` },
      // 3 — o padrão não baixou: nós caímos
      { ini: B[3].ini, fim: B[4].ini, html: `<div class="mold"></div><div class="centro" ${topo(260)}>
        <p class="frase e" data-t="${B[3].ini + .05}" style="font-size:66px">A culpa não é de quem deu a lei.<br><em>É de quem a quebrou.</em></p>
        <svg class="padrao" viewBox="0 0 900 760">
          ${tr("M60 120 H840", ini(3, 2), 1)}
          <text class="e" data-t="${ini(3, 2) + .3}" x="60" y="90">A LEI DE DEUS</text>
          <circle class="ponto queda" cx="450" cy="120" r="30"/>
          <text class="e" data-t="${ini(3, 3) + .4}" x="560" y="680">NÓS</text>
        </svg></div>` },
      // 4 — pergunta 10
      { classe: "escuro", ini: B[4].ini, fim: B[5].ini, html: `<div class="mold"></div><div class="centro" ${topo(600)}>
        ${perg(10, "Deixará Deus sem castigo tal desobediência e apostasia?", B[4].ini + .1)}</div>` },
      // 5 — resposta 10
      { classe: "escuro", ini: B[5].ini, fim: B[6].ini, html: `<div class="mold"></div><div class="centro" ${topo(360)}>
        <p class="nao e" data-t="${B[5].ini + .05}" style="font-size:110px">De modo nenhum.</p>
        <div class="duas-col">
          <div class="cartao e" data-t="${ini(5, 1) + 1.6}"><p class="r2">Os pecados</p><p>com que <b>nascemos</b></p></div>
          <div class="cartao e" data-t="${ini(5, 1) + 3.6}"><p class="r2">Os pecados</p><p>que <b>cometemos</b></p></div></div>
        <p class="frase e" data-t="${ini(5, 2)}" style="margin-top:60px;font-size:66px">com justo juízo,<br><em>no tempo e na eternidade</em></p>
        <p class="aut e" data-t="${ini(5, 2) + .3}">Resposta 10</p></div>` },
      // 6 — Gálatas 3:10
      { ini: B[6].ini, fim: B[7].ini, html: `<div class="mold"></div><div class="centro" ${topo(420)}>
        <p class="rot e" data-t="${B[6].ini + .05}">O catecismo cita a própria lei</p>
        ${verso("Gálatas 3:10 · Deuteronômio 27:26", `Maldito todo aquele que não permanecer <mark data-t="${ini(6, 1) + 2.2}">em todas as coisas</mark> que estão escritas no livro da Lei, para fazê-las.`, ini(6, 1))}</div>` },
      // 7a — em todas as coisas: 9 de 10 não basta
      { ini: B[7].ini, fim: ini(7, 2), html: `<div class="mold"></div><div class="centro" ${topo(380)}>
        <p class="frase e" data-t="${B[7].ini + .05}">Em <em>todas</em> as coisas</p>
        <div class="dez">${Array.from({ length: 10 }, (_, i) => `<div class="caixa e${i === 6 ? " x" : ""}" data-t="${B[7].ini + .3 + i * .1}"><b>${i === 6 ? "✕" : "✓"}</b>${i + 1}</div>`).join("")}</div>
        <p class="sub0 e" data-t="${ini(7, 1)}" style="color:#454038;font-size:46px;margin-top:50px">Não na maioria.</p></div>` },
      // 7b — Calvino: a mesma fonte; um por um
      { ini: ini(7, 2), fim: B[8].ini, html: `<div class="mold"></div><div class="centro" ${topo(330)}>
        <p class="rot e" data-t="${ini(7, 2) + .05}">João Calvino, sobre Gálatas 3:10</p>
        ${calv("A mesma fonte não produz água doce e salgada.", "Calvino, sobre Gálatas 3:10", ini(7, 4))}
        ${calv("Todos, um por um, são aqui condenados.", "Calvino, sobre Gálatas 3:10", ini(7, 7))}</div>` },
      // 8 — pergunta 11
      { classe: "escuro", ini: B[8].ini, fim: B[9].ini, html: `<div class="mold"></div><div class="centro" ${topo(560)}>
        <p class="sub0 e" data-t="${B[8].ini + .05}">a pergunta que todo mundo faz</p>
        ${perg(11, "Mas Deus não é também misericordioso?", ini(8, 2))}</div>` },
      // 9 — resposta 11: a balança
      { ini: B[9].ini, fim: B[10].ini, html: `<div class="mold"></div><div class="centro" ${topo(300)}>
        <p class="aut e" data-t="${B[9].ini + .05}" style="margin-top:0">Resposta 11</p>
        ${balanca(B[9].ini + .1)}
        <p class="resp e" data-t="${ini(9, 2)}" style="font-size:44px">Deus é de fato misericordioso, mas é <mark data-t="${ini(9, 1)}">igualmente justo</mark>; por isso a sua justiça exige que o pecado, cometido contra <mark data-t="${ini(9, 3) + .4}">a altíssima majestade de Deus</mark>, seja também castigado com a pena extrema.</p></div>` },
      // 10 — Êxodo 34:6-7
      { ini: B[10].ini, fim: B[11].ini, html: `<div class="mold"></div><div class="centro" ${topo(400)}>
        <p class="rot e" data-t="${B[10].ini + .05}">Deus se apresenta a Moisés</p>
        ${verso("Êxodo 34:6-7", `…<mark data-t="${ini(10, 1)}">misericordioso</mark>, e <mark data-t="${ini(10, 2)}">piedoso</mark>; <mark data-t="${ini(10, 3)}">tardio para a ira</mark>… <mark data-t="${ini(10, 4)}">que perdoa a iniquidade, a rebelião, e o pecado</mark>, e que <mark data-t="${ini(10, 7) + .4}">de nenhum modo justificará ao malvado</mark>…`, B[10].ini + .4)}</div>` },
      // 11 — o peso da pergunta
      { classe: "escuro", ini: B[11].ini, fim: B[12].ini, html: `<div class="mold"></div><div class="centro" ${topo(330)}>
        <p class="frase e" data-t="${B[11].ini + .05}">Como as duas<br><em>podem ser verdade?</em></p>
        ${balanca(B[11].ini + .2)}
        <p class="sub0 e" data-t="${ini(11, 2)}">O catecismo nos deixa sentir o peso da pergunta.</p></div>` },
      // 12 — Gálatas 3:13 e Calvino
      { classe: "escuro", ini: B[12].ini, fim: B[13].ini, html: `${po("244,220,170")}<div class="mold"></div><div class="centro" ${topo(250)}>
        <svg class="cruz" viewBox="0 0 300 420">${tr("M150 20 V400", B[12].ini + .2, 1.1)}${tr("M50 130 H250", B[12].ini + 1, .8)}</svg>
        <p class="cit e" data-t="${ini(12, 2)}" style="font-size:54px;margin-top:20px">“Cristo nos resgatou da maldição da Lei <b style="color:#F2D9A6">ao se fazer maldição</b> para o nosso benefício.”</p>
        <p class="aut e" data-t="${ini(12, 2) + .3}">Gálatas 3:13 · Bíblia Livre</p>
        ${calv("A nossa maldição foi lançada sobre ele, a fim de que fôssemos livrados dela.", "Calvino, sobre Gálatas 3:13", ini(12, 4), "margin-top:40px")}</div>` },
      // 13 — fecho: justo e justificador
      { classe: "verm", ini: B[13].ini, fim: B[14].ini, html: `${po("255,236,200")}<div class="mold"></div><div class="centro" ${topo(420)}>
        <p class="fim1 e" data-t="${ini(13, 1)}" style="font-size:76px">Na cruz, Deus não deixa<br>o pecado sem castigo.</p>
        <p class="fim1 e" data-t="${ini(13, 2)}" style="font-size:76px;margin-top:30px"><em>Nem o pecador<br>sem perdão.</em></p>
        <p class="cit e" data-t="${ini(13, 3)}" style="color:#FAF7F0;font-size:52px;margin-top:70px">“…a fim de que ele seja justo, e justificador daquele que tem fé em Jesus.”</p>
        <p class="aut e" data-t="${ini(13, 3) + .3}" style="color:#F2D9A6">Romanos 3:26 · Bíblia Livre</p></div>` },
      // 14 — no Sola
      { ini: B[14].ini, fim: B[15].ini, html: `<div class="mold"></div><div class="centro" ${topo(230)}>
        <p class="rot e" data-t="${B[14].ini + .05}">No Sola</p>
        <div class="duas">
          <div><div class="cel e" data-t="${ini(14, 1)}" style="top:0"><div><img src="${tela("pergunta")}"></div></div><p class="leg-cel e" data-t="${ini(14, 1) + .3}">Heidelberg, Domingo 4</p></div>
          <div><div class="cel e" data-t="${ini(14, 2)}" style="top:0"><div><img src="${tela("calvino")}"></div></div><p class="leg-cel e" data-t="${ini(14, 2) + .3}">Calvino em Gálatas 3</p></div>
        </div></div>` },
      { classe: "verm", ini: B[15].ini, fim, html: cartaoFinal(B[15].ini, ini(15, 1), ini(15, 3)) },
    ],
    dados: { cai: ini(3, 3), bal: [[B[9].ini, 0], [ini(9, 1), .8], [ini(9, 2), 0], [B[11].ini, -.7], [ini(11, 0) + 1.2, .7], [ini(11, 1), -.4], [ini(11, 2), 0]] },
    atualizar: C.atualizar(`
      // nós caímos do padrão (o padrão fica onde está)
      document.querySelectorAll(".queda").forEach((c) => { const k = suave((t - d.cai) / 1.1); c.setAttribute("cy", 120 + 500 * k); });
      // a balança oscila entre misericórdia e justiça
      let a = 0; const b = d.bal;
      for (let i = 1; i < b.length; i++) { if (t >= b[i][0]) a = b[i - 1][1] + (b[i][1] - b[i - 1][1]) * suave((t - b[i][0]) / 1.1); }
      document.querySelectorAll(".braco").forEach((g) => { g.style.transform = "rotate(" + 8 * a + "deg)"; });
    `),
  };
}
module.exports = { telas, montar };
