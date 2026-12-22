/* Palavra da semana (quarta, 23/12/2026): Emanuel, "Deus conosco". De ʿim + nu + El à noite de Acaz (Is 7), ao grito de Is 8:10,
   a Calvino, ao sonho de José (Mt 1:23), ao tabernáculo e ao templo (fotos das cenas de /3d/), a João 1:14 e ao fim de Mateus
   (28:20). Voz do Eleven v4 pelo voz.yml. Os desenhos à mão estão em desenhos.js; os instantes vêm do tempos.json. */
const path = require("path");
const C = require("../comum.cjs");
const { topo, po, tr, estrela, des } = C;

const telas = {
  tabernaculo: { cena3d: "tabernaculo", pos: [70, 47, 58], alvo: [2, 0, 0], fov: 74 },
  templo: { cena3d: "templo", pos: [118, 58, 92], alvo: [4, 6, 2], fov: 76 },
  isaias: { url: "/biblia/isaias/7/#v14", preparar: async (p) => {
    // o versículo com o original aberto e o cartão da palavra Emanuel, como o roteiro manda fazer
    const v = p.locator('.verso[data-v="14"]'); await v.locator("p").first().click(); await p.waitForTimeout(500);
    await v.locator('.acao[data-acao="original"]').click(); await p.waitForTimeout(900);
    const w = v.getByText("Emanu-").first(); await w.click(); await p.waitForTimeout(900);
    await w.evaluate((e) => window.scrollTo(0, e.getBoundingClientRect().top + scrollY - 330)); await p.waitForTimeout(400);
  } },
};

const mapa = () => {
  const M = C.recorteMapa({ oeste: 33.5, leste: 37.1, norte: 35.2, meio: 32.5 });
  return { costa: M.costa, rios: M.rios, terra: M.terra, lagos: M.lagos, damasco: M.ponto(36.31, 33.51), samaria: M.ponto(35.19, 32.276), jerusalem: M.ponto(35.232, 31.779) };
};

function montar({ tempos, tela, cartaoFinal }) {
  const B = tempos.blocos, F = (b) => tempos.frases.filter((f) => f.bloco === b);
  const T = (b, i = 0, d = 0) => +(F(b)[i].ini + d).toFixed(2);
  const fim = tempos.duracao + 1.6;
  const papel = des("papel", {}, "mix-blend-mode:multiply;opacity:.42;z-index:7");
  const parte = (t, h, l, b) => `<div class="pt e" data-t="${t}"><div class="h">${h}</div><div class="l">${l}</div><b>${b}</b></div>`;
  const foto = (n, y, t) => `<div class="qd e" data-t="${t}" style="top:${y}px"><img src="${tela(n)}"></div>`;
  const rotulo = (y, t, a, b) => `<div class="qr e" data-t="${t}" style="top:${y}px"><b>${a}</b><span>${b}</span></div>`;
  return {
    css: C.CSS + `
.nomao{font:600 212px/1 "Cormorant Garamond";color:#F4EFE4;white-space:nowrap;margin-top:40px}
.nomao i{font-style:normal;display:inline-block}
.pts{display:flex;flex-direction:row-reverse;gap:26px;margin-top:70px}
.pt{width:276px;border:1.5px solid #D8CDB6;border-radius:26px;background:#FBF8F1;padding:28px 10px 30px;text-align:center}
.pt .h{font:400 128px/1.2 Cardo;color:#8C2D23;direction:rtl;unicode-bidi:isolate}
.pt .l{font:600 30px Inter;color:#6D665A;margin-top:8px}
.pt b{display:block;font:600 76px/1 "Cormorant Garamond";color:#1D1B18;margin-top:18px}
.fios{width:880px;height:130px;margin-top:6px;overflow:visible}
.inteira{font:400 178px/1.25 Cardo;color:#8C2D23;direction:rtl;unicode-bidi:isolate}
.dc{font:600 126px/1 "Cormorant Garamond";color:#1D1B18;margin-top:10px}
.sobre{font:600 78px/1.1 "Cormorant Garamond";color:#1D1B18}
.sobre em{font-style:italic;font-weight:500;color:#8C2D23}
.lc{font:400 58px/1.35 Cardo;color:#1D1B18}
.fonte0{font:600 28px Inter;color:#6D5E4C;margin-top:22px}
.escuro .fonte0{color:#D4AE6A}
.dito{font:400 68px/1.4 Cardo;color:#F4EFE4;max-width:860px}
.dito b{font-weight:400;color:#F2D9A6}
.linhas p:not(.fonte0){font:400 66px/1.34 Cardo;color:#F4EFE4}
.linhas p.nm:not(.fonte0){font:600 200px/1.1 "Cormorant Garamond";color:#F2D9A6;margin-top:34px}
.par{width:900px;margin-top:46px}
.par > div{border-top:1.5px solid #D8CDB6;padding:36px 0 40px}
.par > div:last-child{border-bottom:1.5px solid #D8CDB6}
.par .h{font:400 150px/1.25 Cardo;color:#8C2D23;direction:rtl;unicode-bidi:isolate}
.par p{font:500 38px/1.4 Inter;color:#3A362F;margin-top:10px}
.par p b{color:#8C2D23;font-weight:600}
.cz{font:400 italic 60px/1.36 Cardo;color:#F4EFE4;max-width:900px}
.cz b{font-weight:400;color:#F2D9A6}
.anos{font:700 150px/1 Inter;letter-spacing:-.02em;color:#F2D9A6}
.pl{width:920px;margin-top:60px}
.pl > div{display:grid;grid-template-columns:1fr;text-align:center;padding:44px 0;position:relative}
.pl > div + div{border-top:1.5px solid #D8CDB6}
.pl b{font:600 170px/1 "Cormorant Garamond";color:#1D1B18}
.pl span{font:500 42px/1.4 Inter;color:#454038;margin-top:18px}
.pl .q{color:#8C2D23;font-weight:600;font-size:52px}
.qd{position:absolute;left:90px;width:900px;height:330px;border-radius:22px;overflow:hidden}
.qd img{position:absolute;left:0;top:50%;width:900px;margin-top:-800px}
.qr{position:absolute;left:90px;width:900px;height:330px;border-radius:22px;display:flex;flex-direction:column;justify-content:flex-end;text-align:left;padding:0 34px 24px;background:linear-gradient(transparent 38%,rgba(20,14,9,.82))}
.qr b{font:600 58px/1 "Cormorant Garamond";color:#FAF7F0}
.qr span{font:500 27px Inter;color:#F2D9A6;margin-top:10px}
.sombra{position:absolute;left:80px;width:920px;top:300px;height:1070px;border-radius:26px;background:rgba(15,12,10,.0)}
.sbt{position:absolute;left:0;right:0;top:690px;text-align:center}
.mt{display:flex;justify-content:space-between;width:900px;position:absolute;left:90px;top:1060px}
.mt div{width:420px;text-align:center}
.mt b{display:block;font:600 66px/1.08 "Cormorant Garamond";color:#8C2D23}
.mt span{display:block;font:500 28px Inter;color:#6D5E4C;margin-top:14px}
.fch{font:600 118px/1.06 "Cormorant Garamond";color:#FAF7F0}
.fch + .on{font:500 44px Inter;color:#F2D9A6;margin-top:20px}
.on{font:500 44px Inter;color:#F2D9A6;margin-top:20px}
#cl1{width:620px;height:1010px;margin-left:-310px;top:350px}
#cl1 .toque{position:absolute;width:110px;height:110px;border-radius:50%;border:7px solid #8C2D23;background:rgba(140,45,35,.18);margin:-55px 0 0 -55px;opacity:0}`,
    semLegenda: [13],
    scripts: [...C.motorDesenho("paper"), { content: "window.MAPA_IS7 = " + JSON.stringify(mapa()) + ";" }, { path: path.join(__dirname, "..", "tracos.js") }, { path: path.join(__dirname, "desenhos.js") }],
    cenas: [
      // 0 — o nome que se abre em quatro pedaços
      { classe: "escuro", ini: 0, fim: B[1].ini, html: `${po("244,220,170")}<div class="mold"></div><div class="centro" ${topo(560)}>
        <p class="nomao" id="nome"><i data-c="1">Em</i><i>a</i><i data-c="1">nu</i><i data-c="1">el</i></p>
        <p class="frase e" data-t="0.3" style="margin-top:70px">não é só um nome</p>
        <p class="frase e" data-t="${T(0, 1)}" style="margin-top:26px"><em>é uma frase inteira</em></p></div>` },
      // 1 — im + nu + El
      { ini: B[1].ini, fim: B[2].ini, html: `${papel}<div class="mold"></div><div class="centro" ${topo(290)}>
        <p class="sobre e" data-t="${T(1, 0, .1)}">em hebraico,<br><em>três pedaços</em></p>
        <div class="pts">${parte(T(1, 1), "עִם", "im", "com")}${parte(T(1, 2), "נוּ", "nu", "nós")}${parte(T(1, 3), "אֵל", "El", "Deus")}</div>
        <svg class="fios" viewBox="0 0 880 130">${tr("M742 6 C742 80 470 40 456 122", T(1, 4), .8)}${tr("M440 6 V122", T(1, 4, .1), .7)}${tr("M138 6 C138 80 410 40 424 122", T(1, 4, .2), .8)}</svg>
        <p class="inteira e" data-t="${T(1, 4, .7)}">עִמָּנוּ אֵל</p>
        <p class="dc e" data-t="${T(1, 5)}">Deus conosco</p></div>` },
      // 2 — Jerusalém cercada
      { ini: B[2].ini, fim: T(2, 2, -.1), html: `${des("cerco", { t0: T(2, 0), t1: T(2, 1, -1.9) })}${papel}<div class="mold"></div><div class="centro" ${topo(250)}>
        <p class="sobre e" data-t="${T(2, 0, .1)}">o nome aparece num<br><em>momento de medo</em></p>
        <p class="fonte0 e" data-t="${T(2, 0, .8)}">Isaías 7:1</p></div>` },
      // 3 — o coração como as árvores do bosque
      { ini: T(2, 2, -.1), fim: B[3].ini, html: `${des("bosque", { t0: T(2, 2, -.1) })}${papel}<div class="mold"></div><div class="centro" ${topo(270)}>
        <p class="lc e" data-t="${T(2, 2)}">“Então o coração dele se agitou… <br>tal como as árvores do bosque<br>que se agitam com o vento.”</p>
        <p class="fonte0 e" data-t="${T(2, 2, .5)}">Isaías 7:2 · Bíblia Livre</p></div>` },
      // 4 — o sinal oferecido e recusado
      { classe: "escuro", ini: B[3].ini, fim: B[4].ini, html: `${des("sinal", { t0: T(3, 0), t1: T(3, 1) })}<div class="mold"></div><div class="centro" ${topo(560)}>
        <div>
        <p class="dito e" data-t="${T(3, 0)}">“Pede para ti um sinal<br>do SENHOR teu Deus…”</p>
        <p class="fonte0 e" data-t="${T(3, 0, .3)}">Isaías 7:11</p>
        <p class="frase e" data-t="${T(3, 1)}" style="margin-top:64px;font-size:100px"><em>“Não pedirei”</em></p>
        <p class="fonte0 e" data-t="${T(3, 1, .3)}">Acaz, em Isaías 7:12 · Bíblia Livre</p></div></div>` },
      // 5 — Isaías 7:14
      { classe: "escuro", ini: B[4].ini, fim: B[5].ini, html: `${des("noite", { t0: T(4, 0), tn: T(4, 6, 1.3) })}${estrela("st1", "top:215px;width:250px;height:250px;margin-left:-125px", T(4, 3))}<div class="mold"></div><div class="centro linhas" ${topo(500)}>
        <p class="e" data-t="${T(4, 1)}">Por isso o Senhor, ele mesmo,<br>vos dará um sinal:</p>
        <p class="e" data-t="${T(4, 4)}" style="margin-top:22px">eis que a virgem conceberá,</p>
        <p class="e" data-t="${T(4, 5)}">e fará nascer um filho,</p>
        <p class="e" data-t="${T(4, 6)}">e ela chamará seu nome</p>
        <p class="nm e" data-t="${T(4, 6, 1.3)}">Emanuel</p>
        <p class="fonte0 e" data-t="${T(4, 1, .4)}">Isaías 7:14 · Bíblia Livre</p></div>` },
      // 6 — Isaías 8:10: os planos caem, Deus fica
      { ini: B[5].ini, fim: T(5, 5, -.2), html: `${des("planos", { t0: T(5, 1), tx: T(5, 3) })}${papel}<div class="mold"></div><div class="centro" ${topo(270)}>
        <p class="sobre e" data-t="${T(5, 0, .1)}">um capítulo depois,<br><em>um grito de coragem</em></p></div>
        <div class="centro" ${topo(560)}><p class="sobre e" data-t="${T(5, 4)}" style="font-size:150px;line-height:1.04;margin-top:60px;color:#8C2D23">porque Deus<br>é conosco</p>
        <p class="fonte0 e" data-t="${T(5, 4, .3)}" style="margin-top:44px">Isaías 8:10 · Bíblia Livre</p></div>` },
      // 7 — a mesma palavra
      { ini: T(5, 5, -.2), fim: B[6].ini, html: `${papel}<div class="mold"></div><div class="centro" ${topo(330)}>
        <p class="sobre e" data-t="${T(5, 5, -.1)}">no hebraico,<br><em>a mesma palavra</em></p>
        <div class="par">
          <div class="e" data-t="${T(5, 5, .1)}"><div class="h">עִמָּנוּ אֵל</div><p>Isaías 7:14: <b>“Emanuel”</b></p></div>
          <div class="e" data-t="${T(5, 6)}"><div class="h">עִמָּנוּ אֵל</div><p>Isaías 8:10: <b>“Deus é conosco”</b></p></div>
        </div></div>` },
      // 8 — Calvino: um nome ilustre demais
      { classe: "escuro", ini: B[6].ini, fim: B[7].ini, html: `${des("coroa", { t0: T(6, 0, .2), tc: T(6, 3) })}<div class="mold"></div><div class="centro" ${topo(880)}>
        <p class="cz e" data-t="${T(6, 0, .5)}">“…este título é <b>demasiado ilustre</b> para admitir ser aplicado a qualquer homem.”</p>
        <p class="cz e" data-t="${T(6, 1)}" style="margin-top:36px">“…não há dúvida de que o profeta <b>se referia a Cristo.</b>”</p>
        <p class="fonte0 e" data-t="${T(6, 0, .9)}">João Calvino, sobre Isaías 7:14</p></div>` },
      // 9 — o sonho de José
      { classe: "escuro", ini: B[7].ini, fim: T(7, 2, -.1), html: `${des("sonho", { t0: T(7, 0), tl: T(7, 1) })}<div class="mold"></div><div class="centro" ${topo(330)}>
        <p class="anos e" data-t="${T(7, 0)}">+ <span class="conta" data-n="700" data-t0="${T(7, 0)}" data-t1="${T(7, 0, 1.5)}">0</span></p>
        <p class="sub0 e" data-t="${T(7, 0, .3)}" style="margin-top:16px;font-size:46px">anos depois</p>
        <p class="fonte0 e" data-t="${T(7, 1)}" style="margin-top:40px;font-size:29px">“…um anjo do Senhor lhe apareceu em sonho” · Mateus 1:20</p></div>` },
      // 10 — Mateus traduz
      { ini: T(7, 2, -.1), fim: B[8].ini, html: `${papel}<div class="mold"></div><div class="centro" ${topo(290)}>
        <p class="sobre e" data-t="${T(7, 2)}">Mateus cita Isaías<br><em>e traduz</em></p>
        <p class="lc e" data-t="${T(7, 4)}" style="margin-top:64px;font-size:66px">“…e chamarão seu nome</p>
        <p class="e" data-t="${T(7, 4, .6)}" style="font:400 118px/1.2 Cardo;color:#8C2D23;margin-top:14px">Ἐμμανουήλ</p>
        <p class="sub0 e" data-t="${T(7, 4, .7)}" style="margin-top:0;color:#6D5E4C">Emanuel</p>
        <p class="lc e" data-t="${T(7, 5)}" style="margin-top:44px;font-size:66px">que traduzido é:</p>
        <p class="dc e" data-t="${T(7, 6)}" style="font-size:142px;color:#8C2D23">Deus conosco”</p>
        <p class="fonte0 e" data-t="${T(7, 4, .3)}" style="margin-top:40px">Mateus 1:23 · Bíblia Livre</p></div>` },
      // 11 — Jesus é o nome; Emanuel é quem ele é
      { ini: B[8].ini, fim: B[9].ini, html: `${papel}<div class="mold"></div><div class="centro" ${topo(330)}>
        <div class="pl">
          <div class="e" data-t="${T(8, 1)}"><b>Jesus</b><span>“…e lhe pôs por nome JESUS” · Mateus 1:25</span><span class="q" style="color:#454038">como o chamavam</span></div>
          <div class="e" data-t="${T(8, 2)}"><b>Emanuel</b><span class="q" style="color:#454038"><span class="risca" data-t="${T(8, 3, .3)}" style="font:inherit;color:inherit;margin:0">como o chamavam</span></span>
            <span class="q e" data-t="${T(8, 4)}" style="font:600 italic 112px/1 'Cormorant Garamond';margin-top:30px">quem ele é</span></div>
        </div></div>` },
      // 12 — antes: a nuvem, o tabernáculo, o templo; em sombras
      { classe: "escuro", ini: B[9].ini, fim: T(9, 7, -.15), html: `${des("tendas", { t0: T(9, 1, -.5), y: 330, h: 330 })}<div class="mold"></div>
        <div class="centro" ${topo(215)}><p class="sobre e" data-t="${T(9, 0, .1)}" style="color:#F4EFE4;font-size:70px">Deus já estava com o seu povo</p></div>
        ${rotulo(330, T(9, 1, -.4), "na nuvem", "“…ia diante deles de dia em uma coluna de nuvem” · Êxodo 13:21")}
        ${foto("tabernaculo", 680, T(9, 2, -.1))}${rotulo(680, T(9, 2, -.1), "no tabernáculo", "“…a glória do SENHOR encheu o tabernáculo” · Êxodo 40:34")}
        ${foto("templo", 1030, T(9, 3, -.1))}${rotulo(1030, T(9, 3, -.1), "no templo", "“…a glória do SENHOR havia enchido a casa” · 1 Reis 8:11")}
        <div class="sombra" data-ts="${T(9, 5)}"></div>
        <div class="sbt"><p class="cz e" data-t="${T(9, 6)}" style="margin:0 auto;font-size:84px;line-height:1.15">“…a sua presença<br><b>sombreada</b>”</p><p class="fonte0 e" data-t="${T(9, 6, .2)}">João Calvino, sobre Mateus 1:23</p></div>` },
      // 13 — em Cristo, na nossa carne
      { classe: "escuro", ini: T(9, 7, -.15), fim: B[10].ini, html: `${des("luz", { t0: T(9, 7, -.1) })}${po("255,240,205")}<div class="mold"></div><div class="centro" ${topo(500)}>
        <p class="frase e" data-t="${T(9, 7)}" style="font-size:150px;color:#3B2217">Em Cristo</p>
        <p class="lc e" data-t="${T(9, 8)}" style="font-size:80px;line-height:1.28;color:#3B2217;margin-top:44px">“E aquela Palavra<br>se fez carne,<br>e habitou entre nós”</p>
        <p class="fonte0 e" data-t="${T(9, 8, .4)}" style="color:#5A3A22;font-size:32px">João 1:14 · Bíblia Livre</p></div>` },
      // 14 — Mateus termina como começou
      { ini: B[10].ini, fim: B[11].ini, html: `${des("livro", { t0: T(10, 0), t1: T(10, 0, 1.4), t2: T(10, 2) })}${papel}<div class="mold"></div><div class="centro" ${topo(280)}>
        <p class="sobre e" data-t="${T(10, 0, .1)}">o Evangelho de Mateus<br><em>termina como começou</em></p></div>
        <div class="mt"><div class="e" data-t="${T(10, 0, 1.4)}"><b>“Deus conosco”</b><span>Mateus 1:23, no começo</span></div>
          <div class="e" data-t="${T(10, 2)}"><b>“Eu estou convosco todos os dias”</b><span>Mateus 28:20, no fim</span></div></div>` },
      // 15 — o fecho
      { classe: "verm", ini: B[11].ini, fim: B[12].ini, html: `${po("255,236,200")}<div class="mold"></div><div class="centro" ${topo(430)}>
        <p class="fch e" data-t="${T(11, 0)}">Deus conosco</p><p class="on e" data-t="${T(11, 0, .8)}">no começo</p>
        <div class="fio e" data-t="${T(11, 1)}" style="margin:56px auto"></div>
        <p class="fch e" data-t="${T(11, 1)}">Eu estou convosco</p><p class="on e" data-t="${T(11, 1, .9)}">no fim</p>
        <p class="fim1 e" data-t="${T(11, 2)}" style="margin-top:110px"><em>É isso que o Natal anuncia.</em></p></div>` },
      // 16 — no Sola
      { ini: B[12].ini, fim: T(12, 2, -.1), html: `${papel}<div class="mold"></div><div class="centro" ${topo(230)}><p class="sobre e" data-t="${T(12, 0, .1)}" style="font-size:72px">Isaías 7:14 <em>no original</em></p></div>
        <div class="cel e" id="cl1" data-t="${T(12, 0, .3)}"><div><img src="${tela("isaias")}"></div></div>` },
      { classe: "verm", ini: T(12, 2, -.1), fim, html: cartaoFinal(T(12, 2, -.1), T(12, 3), T(12, 5)) },
    ],
    dados: { t1: T(0, 1), ts: T(9, 5) },
    atualizar: C.atualizar(`
      const n = document.getElementById("nome");
      if (visivel(n)) { const k = suave((t - d.t1) / 1.1); [...n.children].forEach((e, i) => { e.style.margin = "0 " + 17 * k + "px"; e.style.color = e.dataset.c && k > .25 ? "#F2D9A6" : ""; if (!e.dataset.c) e.style.opacity = 1 - .62 * k; }); }
      document.querySelectorAll(".sombra").forEach((s) => { s.style.background = "rgba(13,10,8," + .91 * suave((t - d.ts) / 1.3) + ")"; });
    `),
  };
}
module.exports = { telas, montar };
