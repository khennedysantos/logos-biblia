/* Catecismo de Heidelberg, Domingo 5 (domingo, 20/12/2026): perguntas 12 a 15 — quem pode pagar a dívida do pecado? Nem nós
   (cada dia a aumentamos), nem outra criatura; só quem seja verdadeiro homem, sem pecado e verdadeiro Deus. Calvino em Hb 2:14
   e 2:17; 1 Tm 2:5, a cinco dias do Natal. Vídeo longo (~2 min 50 s a 1,15x). Voz do Eleven v4 pelo voz.yml.
   Cenas do vídeo narrado (ver ../../renderizar.cjs e ../comum.cjs); os instantes vêm do tempos.json. */
const C = require("../comum.cjs");
const { verso, calv, topo, po, tr, estrela } = C;

const telas = {
  pergunta: { url: "/confissoes/heidelberg/15/" },
  calvino: { url: "/biblia/hebreus/2/14/", preparar: async (p) => { await p.evaluate(() => { const h = [...document.querySelectorAll("h2")].find((x) => /coment/i.test(x.textContent)); if (h) window.scrollTo(0, h.getBoundingClientRect().top + scrollY - 90); }); } },
};

function montar({ tempos, tela, cartaoFinal }) {
  const B = tempos.blocos, F = (b) => tempos.frases.filter((f) => f.bloco === b);
  const ini = (b, i = 0) => { const f = F(b); return f[i] ? f[i].ini : f[f.length - 1].ini + 1.2 * (i - f.length + 1); };
  const fim = tempos.duracao + 1.6;
  const perg = (n, txt, t) => `<p class="rot e" data-t="${t}">Pergunta ${n}</p><p class="perg e" data-t="${t + .2}">${txt}</p>`;
  const req = (t, nome, por) => `<div class="req e" data-t="${t}"><span class="ck">✓</span><div><b>${nome}</b><p>${por}</p></div></div>`;
  return {
    css: C.CSS + `
.perg{font:600 64px/1.18 "Cormorant Garamond";max-width:900px;margin-top:30px;color:#1D1B18}
.escuro .perg{color:#F4EFE4}
.resp{width:880px;text-align:left;margin-top:40px;font:400 48px/1.45 Cardo;color:#1D1B18}
.escuro .resp{color:#EDE6D8}
.resp mark{color:#8C2D23;background:linear-gradient(rgba(201,168,106,.55),rgba(201,168,106,.55)) no-repeat 0 92%/0% 40%}
.escuro .resp mark{color:#F2D9A6;background-image:linear-gradient(rgba(201,168,106,.35),rgba(201,168,106,.35))}
.nao{font:600 130px/1 "Cormorant Garamond";color:#8C2D23}
.escuro .nao{color:#E05A48}
.duas-col{display:grid;grid-template-columns:1fr 1fr;gap:30px;width:900px;margin-top:50px}
.duas-col .cartao{width:auto;margin:0}
.divida{width:820px;margin-top:60px;background:#FBF8F1;border:1.5px solid #D8CDB6;border-radius:24px;padding:36px 50px;text-align:left}
.divida i{display:block;font:700 26px Inter;letter-spacing:.18em;text-transform:uppercase;color:#8A8274;font-style:normal}
.divida b{display:block;font:700 120px/1.1 Inter;color:#C0392B;margin-top:10px;letter-spacing:-.02em}
.divida small{font:500 34px Inter;color:#6D665A}
.tres3{display:flex;gap:24px;justify-content:center;margin-top:60px}
.tres3 div{width:290px;height:180px;border:2px solid #D8CDB6;border-radius:22px;background:#FBF8F1;display:flex;align-items:center;justify-content:center;font:600 46px "Cormorant Garamond";color:#1D1B18;white-space:nowrap}
.reqs{width:900px;margin-top:50px;text-align:left}
.req{display:flex;gap:30px;align-items:flex-start;border-bottom:1.5px dashed #D8CDB6;padding:28px 0}
.req:last-child{border:0}
.req .ck{flex:0 0 auto;width:70px;height:70px;border-radius:50%;background:#8C2D23;color:#FAF7F0;font:700 40px/70px Inter;text-align:center}
.req b{display:block;font:600 70px/1 "Cormorant Garamond";color:#8C2D23}
.req p{font:500 38px/1.35 Inter;color:#3A362F;margin-top:10px}`,
    semLegenda: [17],
    cenas: [
      // 0 — gancho
      { classe: "escuro", ini: 0, fim: B[1].ini, html: `${po("244,220,170")}<div class="mold"></div><div class="centro" ${topo(420)}>
        <p class="rot e" data-t="0.1">Catecismo de Heidelberg · Domingo 5</p>
        <p class="abre e" data-t="0.3" style="margin-top:40px">Quem pode<br><em>pagar?</em></p>
        <p class="sub0 e" data-t="${ini(0, 1)}">Perguntas 12 a 15 · 1563</p></div>` },
      // 1 — domingo passado: misericordioso e justo
      { ini: B[1].ini, fim: B[2].ini, html: `<div class="mold"></div><div class="centro" ${topo(420)}>
        <p class="rot e" data-t="${B[1].ini + .05}">Domingo passado</p>
        <div class="duas-col">
          <div class="cartao e" data-t="${ini(1, 1) + 1}"><p class="r2">Deus é</p><p><b>misericordioso</b></p></div>
          <div class="cartao e" data-t="${ini(1, 2)}"><p class="r2">e igualmente</p><p><b>justo</b></p></div></div>
        <p class="frase e" data-t="${ini(1, 3)}" style="margin-top:70px">e agora, <em>a pergunta<br>mais urgente</em></p></div>` },
      // 2 — pergunta 12
      { ini: B[2].ini, fim: B[3].ini, html: `<div class="mold"></div><div class="centro" ${topo(480)}>
        ${perg(12, "Uma vez que, pelo justo juízo de Deus, merecemos castigo temporal e eterno, que se requer para que escapemos desse castigo e sejamos outra vez recebidos em graça?", B[2].ini + .1)}</div>` },
      // 3 — resposta 12
      { ini: B[3].ini, fim: B[4].ini, html: `<div class="mold"></div><div class="centro" ${topo(460)}>
        <p class="aut e" data-t="${B[3].ini + .05}" style="margin-top:0">Resposta 12</p>
        <p class="resp e" data-t="${ini(3, 1)}">Deus quer que a sua justiça seja <mark data-t="${ini(3, 1) + 1.6}">satisfeita</mark>; por isso devemos dar-lhe plena satisfação, <mark data-t="${ini(3, 3) + .2}">ou por nós mesmos ou por outro</mark>.</p></div>` },
      // 4 — o pecado é uma dívida (Mt 6:12)
      { ini: B[4].ini, fim: B[5].ini, html: `<div class="mold"></div><div class="centro" ${topo(400)}>
        <p class="frase e" data-t="${B[4].ini + .05}" style="font-size:66px">Deus não finge que<br><em>a dívida não existe</em></p>
        ${verso("Mateus 6:12", `E perdoa-nos nossas <mark data-t="${ini(4, 2) + .9}">dívidas</mark>, assim como nós também perdoamos aos nossos devedores.`, ini(4, 1) + .3)}
        <p class="sub0 e" data-t="${ini(4, 4)}" style="color:#454038;font-size:46px">e dívida, <b style="color:#8C2D23">alguém tem que pagar</b></p></div>` },
      // 5 — pergunta e resposta 13
      { classe: "escuro", ini: B[5].ini, fim: B[6].ini, html: `<div class="mold"></div><div class="centro" ${topo(400)}>
        ${perg(13, "Podemos nós mesmos dar essa satisfação?", B[5].ini + .1)}
        <p class="nao e" data-t="${ini(5, 2)}" style="margin-top:60px">De modo nenhum.</p>
        <p class="resp e" data-t="${ini(5, 3)}" style="text-align:center">Pelo contrário, <mark data-t="${ini(5, 4) + .3}">cada dia aumentamos a nossa culpa</mark>.</p></div>` },
      // 6 — a dívida só cresce; Salmo 130:3
      { ini: B[6].ini, fim: B[7].ini, html: `<div class="mold"></div><div class="centro" ${topo(300)}>
        <div class="divida e" data-t="${B[6].ini + .1}"><i>A dívida</i><b><span class="conta" data-n="9999" data-t0="${B[6].ini + .4}" data-t1="${ini(6, 2)}">0</span><small> e subindo</small></b></div>
        ${verso("Salmo 130:3", `Se tu, SENHOR, considerares todas as perversidades, <mark data-t="${ini(6, 6) + .2}">quem resistirá</mark>, Senhor?`, ini(6, 2) + .2)}</div>` },
      // 7 — pergunta 14
      { ini: B[7].ini, fim: B[8].ini, html: `<div class="mold"></div><div class="centro" ${topo(580)}>
        ${perg(14, "Pode alguma simples criatura dar satisfação por nós?", B[7].ini + .1)}</div>` },
      // 8 — resposta 14
      { ini: B[8].ini, fim: B[9].ini, html: `<div class="mold"></div><div class="centro" ${topo(340)}>
        <p class="nao e" data-t="${B[8].ini + .05}">Nenhuma.</p>
        <p class="resp e" data-t="${ini(8, 1)}" style="font-size:44px">Porque Deus não quer castigar <mark data-t="${ini(8, 3) + .8}">em outra criatura</mark> aquilo de que o homem se fez culpado; e nenhuma simples criatura pode <mark data-t="${ini(8, 6) + 1.2}">suportar o peso da ira eterna de Deus</mark> contra o pecado e livrar dela os outros.</p>
        <p class="aut e" data-t="${ini(8, 1) + .3}">Resposta 14</p></div>` },
      // 9 — nem anjo, nem animal, nem outro homem; Sl 49:7-8 e Hb 10:4
      { ini: B[9].ini, fim: B[10].ini, html: `<div class="mold"></div><div class="centro" ${topo(230)}>
        <div class="tres3">
          <div class="e" data-t="${B[9].ini + .05}"><span class="risca" data-t="${B[9].ini + .5}">anjo</span></div>
          <div class="e" data-t="${ini(9, 1)}"><span class="risca" data-t="${ini(9, 1) + .4}">animal</span></div>
          <div class="e" data-t="${ini(9, 2)}"><span class="risca" data-t="${ini(9, 2) + .6}">outro homem</span></div></div>
        ${verso("Salmo 49:7-8", `Mas <mark data-t="${ini(9, 4) + .3}">ninguém pode livrar o seu irmão</mark>, nem pagar a Deus o seu resgate, porque a redenção da sua alma é <mark data-t="${ini(9, 6) + 1.4}">caríssima</mark>…`, ini(9, 3) + .3)}
        ${verso("Hebreus 10:4", `…é impossível que o sangue de touros e de bodes tire pecados.`, ini(9, 7) + .3, "margin-top:30px")}</div>` },
      // 10 — pergunta 15
      { classe: "escuro", ini: B[10].ini, fim: B[11].ini, html: `${po("244,220,170")}<div class="mold"></div><div class="centro" ${topo(560)}>
        <p class="sub0 e" data-t="${B[10].ini + .05}">a última pergunta</p>
        ${perg(15, "Que mediador e redentor, então, devemos buscar?", ini(10, 1))}</div>` },
      // 11 — resposta 15
      { classe: "escuro", ini: B[11].ini, fim: B[12].ini, html: `${po("244,220,170")}<div class="mold"></div><div class="centro" ${topo(480)}>
        <p class="aut e" data-t="${B[11].ini + .05}" style="margin-top:0">Resposta 15</p>
        <p class="resp e" data-t="${B[11].ini + .2}">Um que seja <mark data-t="${B[11].ini + 1}">verdadeiro homem e sem pecado</mark>, e contudo mais poderoso que todas as criaturas; isto é, que seja ao mesmo tempo <mark data-t="${ini(11, 3) + .8}">verdadeiro Deus</mark>.</p></div>` },
      // 12 — os três requisitos
      { ini: B[12].ini, fim: B[13].ini, html: `<div class="mold"></div><div class="centro" ${topo(330)}>
        <div class="reqs">
          ${req(B[12].ini + .05, "Homem", "porque foi o homem que pecou")}
          ${req(ini(12, 2), "Sem pecado", "porque quem deve não paga a dívida dos outros")}
          ${req(ini(12, 4), "Deus", "porque só Deus aguenta o peso da ira eterna")}
        </div></div>` },
      // 13 — Calvino em Hebreus 2:14 e 2:17
      { ini: B[13].ini, fim: B[14].ini, html: `<div class="mold"></div><div class="centro" ${topo(330)}>
        <p class="rot e" data-t="${B[13].ini + .05}">João Calvino, sobre Hebreus 2</p>
        ${calv("Ele assumiu a nossa natureza para tornar-se capaz de morrer, pois, como Deus, não podia sofrer a morte.", "Calvino, sobre Hebreus 2:14", ini(13, 2))}
        ${calv("…para que tivéssemos em nossa própria carne o preço de nossa redenção.", "Calvino, sobre Hebreus 2:17", ini(13, 6) + .3)}</div>` },
      // 14 — a cinco dias do Natal: 1 Timóteo 2:5
      { classe: "escuro", ini: B[14].ini, fim: B[15].ini, html: `${po("244,220,170")}<div class="mold"></div>${estrela("est5", "top:260px", ini(14, 2))}<div class="centro" ${topo(620)}>
        <p class="frase e" data-t="${B[14].ini + .05}" style="font-size:64px">o catecismo ainda<br>não diz o nome</p>
        <p class="sub0 e" data-t="${ini(14, 2)}">mas, a cinco dias do Natal, a gente já sabe</p>
        <p class="cit e" data-t="${ini(14, 5)}" style="margin-top:50px;font-size:56px">“…um só Mediador entre Deus e os seres humanos: <b style="color:#F2D9A6">o humano Cristo Jesus</b>.”</p>
        <p class="aut e" data-t="${ini(14, 5) + .3}">1 Timóteo 2:5 · Bíblia Livre</p></div>` },
      // 15 — fecho
      { classe: "verm", ini: B[15].ini, fim: B[16].ini, html: `${po("255,236,200")}<div class="mold"></div><div class="centro" ${topo(560)}>
        <p class="fim1 e" data-t="${B[15].ini + .1}" style="font-size:80px">O único que podia pagar<br>a dívida</p>
        <p class="fim1 e" data-t="${B[15].ini + 2.4}" style="font-size:80px;margin-top:30px"><em>é o único que não devia nada.</em></p>
        <p class="sub0 e" data-t="${ini(15, 1)}" style="color:#FAF7F0;font-size:48px;margin-top:60px">E foi para isso que ele nasceu.</p></div>` },
      // 16 — no Sola
      { ini: B[16].ini, fim: B[17].ini, html: `<div class="mold"></div><div class="centro" ${topo(230)}>
        <p class="rot e" data-t="${B[16].ini + .05}">No Sola</p>
        <div class="duas">
          <div><div class="cel e" data-t="${ini(16, 1)}" style="top:0"><div><img src="${tela("pergunta")}"></div></div><p class="leg-cel e" data-t="${ini(16, 1) + .3}">Heidelberg, Domingo 5</p></div>
          <div><div class="cel e" data-t="${ini(16, 2)}" style="top:0"><div><img src="${tela("calvino")}"></div></div><p class="leg-cel e" data-t="${ini(16, 2) + .3}">Calvino em Hebreus 2</p></div>
        </div></div>` },
      { classe: "verm", ini: B[17].ini, fim, html: cartaoFinal(B[17].ini, ini(17, 1), ini(17, 3)) },
    ],
    dados: {},
    atualizar: C.atualizar(""),
  };
}
module.exports = { telas, montar };
