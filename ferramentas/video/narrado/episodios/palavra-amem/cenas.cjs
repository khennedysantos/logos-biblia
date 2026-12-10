/* Palavra da semana (16/12/2026): Amém. Nós dizemos amém no fim; Jesus dizia no começo. Da raiz aman (firme, crer:
   Gn 15:6, Is 7:9) ao "Amém! Amém!" de Neemias 8, ao "Em verdade, em verdade" de João 3:3 (com Calvino), a Jesus como
   "o Amém" (Ap 3:14), ao sim de 2 Co 1:20 e à pergunta 129 do Heidelberg. Vídeo longo. Voz gerada pelo voz.yml.
   Cenas do vídeo narrado (ver ../../renderizar.cjs e ../comum.cjs); os instantes vêm do tempos.json. */
const C = require("../comum.cjs");
const { verso, calv, topo, po, tr } = C;

const telas = {
  joao: { url: "/biblia/joao/3/3/" },
  heidelberg: { url: "/confissoes/heidelberg/129/" },
};

function montar({ tempos, tela, cartaoFinal }) {
  const B = tempos.blocos, F = (b) => tempos.frases.filter((f) => f.bloco === b);
  const ini = (b, i = 0) => { const f = F(b); return f[i] ? f[i].ini : f[f.length - 1].ini + 1.2 * (i - f.length + 1); };
  const fim = tempos.duracao + 1.6;
  // uma linha de oração: os pontinhos são as palavras, e o amém fica no fim (nós) ou no começo (Jesus)
  const linha = (t, quem, antes) => `<div class="lin e" data-t="${t}"><i>${quem}</i><p>${antes
    ? `<b class="acende" data-t="${t + .5}" data-cor="#F2D9A6">Amém,</b> <span>· · · · · · · · · ·</span>`
    : `<span>· · · · · · · · · ·</span> <b class="acende" data-t="${t + .5}" data-cor="#F2D9A6">amém.</b>`}</p></div>`;
  const elo = (t, h, nome, lingua, rtl) => `<div class="elo e" data-t="${t}"><div class="h${rtl ? " rtl" : ""}">${h}</div><b>${nome}</b><i>${lingua}</i></div>`;
  return {
    css: C.CSS + `
.lin{width:900px;text-align:left;margin-top:56px}
.lin i{display:block;font:600 28px Inter;letter-spacing:.16em;text-transform:uppercase;color:#D4AE6A;font-style:normal}
.lin p{font:500 italic 76px/1.2 Cardo;color:rgba(244,239,228,.55);margin-top:10px}
.lin b{font-style:normal;font-weight:700;color:#F4EFE4}
.cadeia{display:flex;flex-direction:column;align-items:center;margin-top:40px}
.elo{width:620px;border:1.5px solid #D8CDB6;border-radius:24px;background:#FBF8F1;padding:16px 30px;display:grid;grid-template-columns:230px 1fr;align-items:center;text-align:left;margin-top:26px}
.elo .h{font:400 74px/1.1 Cardo;color:#8C2D23}
.elo .h.rtl{direction:rtl;unicode-bidi:isolate;text-align:right;padding-right:20px}
.elo b{font:600 54px "Cormorant Garamond";color:#1D1B18}
.elo i{grid-column:2;font:600 24px Inter;letter-spacing:.14em;text-transform:uppercase;color:#8A8274;font-style:normal}
.seta{font:400 40px/1 Inter;color:#C9A86A;margin-top:12px}
.tl{font:600 34px Inter;letter-spacing:.12em;color:#8A8274;text-transform:uppercase;margin-top:10px}
.coluna{width:300px;height:420px;margin-top:20px}
.par2{display:grid;grid-template-columns:1fr 1fr;gap:34px;width:920px;margin-top:50px}
.peca{border:1.5px solid #D8CDB6;border-radius:26px;background:#FBF8F1;padding:30px 20px 28px;text-align:center}
.peca .h{font:400 84px/1.15 Cardo;color:#8C2D23;direction:rtl;unicode-bidi:isolate}
.peca .h.gr{direction:ltr}
.peca .l{font:600 26px Inter;letter-spacing:.12em;color:#8A8274;text-transform:uppercase;margin-top:14px}
.peca b{display:block;font:600 58px/1.05 "Cormorant Garamond";margin-top:14px;color:#1D1B18}
.doc2{width:800px;margin-top:60px;background:#FBF8F1;border:1.5px solid #D8CDB6;border-radius:24px;padding:46px 54px 40px;text-align:left}
.doc2 .r2{font:700 24px Inter;letter-spacing:.2em;text-transform:uppercase;color:#8C2D23}
.doc2 .ln{height:14px;border-radius:7px;background:#E6DCC7;margin-top:26px}
.doc2 .ass{position:relative;margin-top:60px;height:150px;border-bottom:2px solid #8A8274}
.doc2 .ass svg{position:absolute;left:30px;bottom:-6px;width:520px;height:150px;overflow:visible}
.doc2 .ass i{position:absolute;right:0;bottom:-44px;font:600 22px Inter;letter-spacing:.14em;text-transform:uppercase;color:#8A8274;font-style:normal}
.num{font:700 230px/1 Inter;letter-spacing:-.02em;color:#8C2D23;margin-top:20px}
.num small{font-size:120px;vertical-align:.35em}
.gr2{font:400 80px/1.2 Cardo;color:#8C2D23;margin-top:30px}
.ordem{width:920px;margin-top:56px;text-align:left}
.ordem div{display:flex;align-items:center;gap:22px;margin-top:30px;font:500 44px Inter;color:#3A362F}
.ordem i{font:600 26px Inter;letter-spacing:.12em;text-transform:uppercase;color:#8A8274;font-style:normal;width:170px}
.ordem span{border:1.5px solid #D8CDB6;border-radius:16px;padding:14px 22px;background:#FBF8F1}
.ordem b{border-radius:16px;padding:14px 22px;background:#8C2D23;color:#FAF7F0;font-weight:700}
.grande2{font:600 220px/1 "Cormorant Garamond";color:#F2D9A6;margin-top:40px}
.passos{width:900px;margin-top:70px}
.passos div{display:grid;grid-template-columns:300px 1fr;align-items:baseline;border-bottom:1.5px dashed #D8CDB6;padding:22px 0;text-align:left}
.passos div:last-child{border:0}
.passos i{font:600 26px Inter;letter-spacing:.14em;text-transform:uppercase;color:#8A8274;font-style:normal}
.passos b{font:600 66px "Cormorant Garamond";color:#1D1B18}
.passos b em{color:#8C2D23}
.cat{width:900px;margin-top:50px;background:#FBF8F1;border:1.5px solid #D8CDB6;border-radius:24px;padding:40px 50px;text-align:left}
.cat .r2{font:700 24px Inter;letter-spacing:.2em;text-transform:uppercase;color:#8C2D23}
.cat .p{font:600 italic 56px/1.25 "Cormorant Garamond";color:#1D1B18;margin-top:16px}
.cat .r{font:400 44px/1.45 Cardo;color:#3A362F;margin-top:24px}
.cat .r mark{color:#8C2D23;background:linear-gradient(rgba(201,168,106,.55),rgba(201,168,106,.55)) no-repeat 0 92%/0% 40%}`,
    semLegenda: [14],
    cenas: [
      // 0 — gancho: nós dizemos amém no fim; Jesus, no começo
      { classe: "escuro", ini: 0, fim: B[1].ini, html: `${po("244,220,170")}<div class="mold"></div><div class="centro" ${topo(300)}>
        <p class="rot e" data-t="0.1">Palavra da semana</p>
        <p class="abre e" data-t="0.3" style="margin-top:36px">Amém</p>
        ${linha(0.9, "Nós", false)}
        ${linha(ini(0, 1), "Jesus", true)}
        <p class="frase e" data-t="${ini(0, 2) + .3}" style="margin-top:80px">essa diferença diz<br><em>quem ele é</em></p></div>` },
      // 1 — atravessou as línguas sem tradução
      { ini: B[1].ini, fim: B[2].ini, html: `<div class="mold"></div><div class="centro" ${topo(170)}>
        <p class="frase e" data-t="${B[1].ini + .1}" style="font-size:66px">uma palavra que <em>nunca</em><br>precisou de tradução</p>
        <div class="cadeia">
          ${elo(ini(1, 1), "אָמֵן", "amén", "hebraico", true)}
          <p class="seta e" data-t="${ini(1, 2)}">↓</p>${elo(ini(1, 2) + .2, "ἀμήν", "amḗn", "grego do Novo Testamento")}
          <p class="seta e" data-t="${ini(1, 3)}">↓</p>${elo(ini(1, 3) + .2, "amen", "amen", "latim")}
          <p class="seta e" data-t="${ini(1, 3) + 1.4}">↓</p>${elo(ini(1, 3) + 1.6, "amém", "amém", "português")}
        </div>
        <p class="sub0 e" data-t="${ini(1, 4)}" style="color:#454038;font-size:42px;margin-top:28px">Quando você diz amém,<br><b style="color:#8C2D23">está falando hebraico.</b></p></div>` },
      // 2 — a raiz aman: firme como a coluna
      { classe: "escuro", ini: B[2].ini, fim: B[3].ini, html: `${po("244,220,170")}<div class="mold"></div><div class="centro" ${topo(260)}>
        <p class="rot e" data-t="${B[2].ini + .1}">A raiz</p>
        <p class="heb e" data-t="${B[2].ini + .3}">אמן</p>
        <p class="tl e" data-t="${B[2].ini + .6}" style="color:rgba(244,239,228,.6)">aman · estar firme, ser seguro</p>
        <svg class="coluna" viewBox="0 0 300 420">${tr("M60 40 H240 M80 40 V60 H220 V40 M100 60 V360 M200 60 V360 M130 60 V360 M170 60 V360 M80 360 H220 V380 H80Z M50 400 H250", ini(2, 3), 1.6)}</svg>
        <p class="frase e" data-t="${ini(2, 4)}" style="margin-top:20px">o que <em>não balança</em></p>
        <p class="sub0 e" data-t="${ini(2, 6)}">isto é firme · isto é verdade</p></div>` },
      // 3 — crer: Gênesis 15:6
      { ini: B[3].ini, fim: B[4].ini, html: `<div class="mold"></div><div class="centro" ${topo(300)}>
        <p class="frase e" data-t="${B[3].ini + .1}" style="font-size:70px">da mesma raiz:<br><em>crer</em></p>
        ${verso("Gênesis 15:6", `E <mark data-t="${ini(3, 1) + 1.4}">creu</mark> ao SENHOR, e contou-lhe por justiça.`, ini(3, 1))}
        <p class="heb e" data-t="${ini(3, 3)}" style="font-size:110px;margin-top:40px;color:#8C2D23">וְהֶאֱמִן</p>
        <p class="tl e" data-t="${ini(3, 3) + .3}">he'emín · creu · da raiz aman</p>
        <p class="frase e" data-t="${ini(3, 6)}" style="font-size:62px;margin-top:50px">crer é apoiar o peso<br>em algo <em>firme</em></p></div>` },
      // 4 — Isaías 7:9: o mesmo verbo duas vezes
      { ini: B[4].ini, fim: B[5].ini, html: `<div class="mold"></div><div class="centro" ${topo(300)}>
        <p class="rot e" data-t="${B[4].ini + .1}">Isaías ao rei Acaz</p>
        ${verso("Isaías 7:9", `…Se não <mark data-t="${ini(4, 2) + .2}">crerdes</mark>, não <mark data-t="${ini(4, 3) + .2}">ficareis firmes</mark>.`, ini(4, 1))}
        <div class="par2">
          <div class="peca e" data-t="${ini(4, 4)}"><div class="h">תַאֲמִינוּ</div><div class="l">ta'amínu</div><b>crerdes</b></div>
          <div class="peca e" data-t="${ini(4, 4) + .5}"><div class="h">תֵאָמֵנוּ</div><div class="l">te'aménu</div><b>ficareis firmes</b></div>
        </div>
        <p class="sub0 e" data-t="${ini(4, 5)}" style="color:#454038">quem não se apoia em Deus<br><b style="color:#8C2D23">não tem onde ficar de pé</b></p></div>` },
      // 5 — Neemias 8:6: amém era resposta
      { ini: B[5].ini, fim: B[6].ini, html: `<div class="mold"></div><div class="centro" ${topo(360)}>
        <p class="frase e" data-t="${B[5].ini + .1}">em Israel, amém<br>era <em>resposta</em></p>
        ${verso("Neemias 8:6", `Então Esdras louvou ao SENHOR, o grande Deus. E todo o povo respondeu: <mark data-t="${ini(5, 8)}">Amém! Amém!</mark> levantando suas mãos…`, ini(5, 4))}</div>` },
      // 6 — assinar embaixo; 1 Coríntios 14:16
      { classe: "escuro", ini: B[6].ini, fim: B[7].ini, html: `${po("244,220,170")}<div class="mold"></div><div class="centro" ${topo(260)}>
        <div class="doc2 e" data-t="${B[6].ini + .1}"><p class="r2">O que Deus disse</p>
          <div class="ln"></div><div class="ln" style="width:92%"></div><div class="ln" style="width:96%"></div><div class="ln" style="width:70%"></div>
          <div class="ass"><svg viewBox="0 0 520 150">${tr("M10 110 Q40 20 70 100 Q90 140 110 60 Q120 30 135 100 Q150 140 165 70 Q175 40 190 100 Q205 130 225 70 Q240 40 255 95 Q275 140 300 80 Q330 30 360 100 Q380 130 420 90 Q450 60 510 70", ini(6, 0) + 1.6, 1.6)}</svg><i>Amém</i></div></div>
        <div class="cartao e" data-t="${ini(6, 1) + .4}"><p class="r2">1 Coríntios 14:16 · Bíblia Livre</p><p>…como aquele que não tem conhecimento <b>dirá amém</b> por teu bendizer? Pois ele não sabe o que tu dizes.</p></div>
        <p class="frase e" data-t="${ini(6, 2)}" style="margin-top:50px;font-size:64px">ninguém assina<br>o que <em>não leu</em></p></div>` },
      // 7 — Jesus: mais de cem vezes, abrindo a frase
      { ini: B[7].ini, fim: ini(7, 4), html: `<div class="mold"></div><div class="centro" ${topo(340)}>
        <p class="rot e" data-t="${B[7].ini + .1}">Agora, Jesus</p>
        <p class="num e" data-t="${ini(7, 1)}"><small>+</small><span class="conta" data-n="100" data-t0="${ini(7, 1)}" data-t1="${ini(7, 1) + 2.2}">0</span></p>
        <p class="sub0 e" data-t="${ini(7, 1) + .6}" style="color:#454038">vezes nos Evangelhos,<br><b style="color:#8C2D23">abrindo a frase</b></p>
        <p class="gr2 e" data-t="${ini(7, 2)}"><span class="acende" data-t="${ini(7, 3)}" data-cor="#8C2D23">ἀμὴν</span> λέγω ὑμῖν</p>
        <p class="tl e" data-t="${ini(7, 3)}">“Em verdade vos digo”</p></div>` },
      // 8 — João 3:3: dobrado
      { ini: ini(7, 4), fim: B[8].ini, html: `<div class="mold"></div><div class="centro" ${topo(380)}>
        <p class="rot e" data-t="${ini(7, 4) + .05}">Em João, ele dobra a palavra</p>
        <p class="gr2 e" data-t="${ini(7, 5)}" style="margin-top:20px">ἀμὴν ἀμὴν</p>
        ${verso("João 3:3", `Respondeu Jesus e disse-lhe: <mark data-t="${ini(7, 5) + .1}">Em verdade, em verdade</mark> te digo, que aquele que não voltar a nascer, não pode ver o Reino de Deus.`, ini(7, 5) + .3)}</div>` },
      // 9 — depois e antes; Calvino em João 3:3
      { ini: B[8].ini, fim: B[9].ini, html: `<div class="mold"></div><div class="centro" ${topo(260)}>
        <p class="frase e" data-t="${B[8].ini + .1}">ninguém falava <em>assim</em></p>
        <div class="ordem">
          <div class="e" data-t="${ini(8, 1)}"><i>Todos</i><span>a palavra de outro</span><b>Amém</b></div>
          <div class="e" data-t="${ini(8, 3)}"><i>Jesus</i><b>Amém</b><span>a palavra dele</span></div>
        </div>
        ${calv("A palavra Em verdade (ἀμὴν) é repetida duas vezes, e isso é feito com o propósito de despertá-lo para uma atenção mais séria.", "João Calvino, sobre João 3:3", ini(8, 5))}</div>` },
      // 10 — Apocalipse 3:14: ele é o Amém
      { classe: "escuro", ini: B[9].ini, fim: B[10].ini, html: `${po("244,220,170")}<div class="mold"></div><div class="centro" ${topo(360)}>
        <p class="sub0 e" data-t="${ini(9, 1)}" style="font-size:46px">Jesus não só diz amém.</p>
        <p class="grande2 e" data-t="${ini(9, 2)}"><span class="acende" data-t="${ini(9, 2) + .3}">o Amém</span></p>
        <p class="cit e" data-t="${ini(9, 3)}" style="margin-top:60px">“Isto diz o Amém, a testemunha <b style="color:#F2D9A6">fiel e verdadeira</b>…”</p>
        <p class="aut e" data-t="${ini(9, 3) + .2}">Apocalipse 3:14 · Bíblia Livre</p></div>` },
      // 11 — 2 Coríntios 1:20: Deus promete, Cristo é o sim, nós dizemos amém
      { ini: B[10].ini, fim: B[11].ini, html: `<div class="mold"></div><div class="centro" ${topo(280)}>
        ${verso("2 Coríntios 1:20", `Porque todas as promessas nele são <mark data-t="${ini(10, 1) + 1.4}">“sim”</mark>, e nele se diga <mark data-t="${ini(10, 2) + .5}">Amém</mark>, para glória de Deus por meio de nós.`, ini(10, 1))}
        <div class="passos">
          <div class="e" data-t="${ini(10, 4)}"><i>Deus</i><b>promete</b></div>
          <div class="e" data-t="${ini(10, 5)}"><i>Cristo</i><b>é o <em>sim</em></b></div>
          <div class="e" data-t="${ini(10, 6)}"><i>Nós</i><b>respondemos <em>amém</em></b></div>
        </div></div>` },
      // 12 — Heidelberg 129, a última pergunta
      { ini: B[11].ini, fim: B[12].ini, html: `<div class="mold"></div><div class="centro" ${topo(300)}>
        <p class="rot e" data-t="${B[11].ini + .1}">A última pergunta</p>
        <div class="cat e" data-t="${ini(11, 1)}"><p class="r2">Catecismo de Heidelberg · 129</p>
          <p class="p">Que significa a palavra Amém?</p>
          <p class="r e" data-t="${ini(11, 3)}">Amém quer dizer: <mark data-t="${ini(11, 5)}">assim será, verdadeira e certamente</mark>. Porque a minha oração é muito mais certamente ouvida por Deus do que eu sinto no meu coração que desejo dele estas coisas.</p></div></div>` },
      // 13 — fecho
      { classe: "verm", ini: B[12].ini, fim: B[13].ini, html: `${po("255,236,200")}<div class="mold"></div><div class="centro" style="padding-top:120px">
        <p class="sub0 e" data-t="${ini(12, 1)}" style="color:#FAF7F0;font-size:46px">Da próxima vez que você disser</p>
        <p class="fim1 e" data-t="${ini(12, 1) + .5}" style="font-size:150px">amém</p>
        <p class="sub0 e" data-t="${ini(12, 3)}" style="color:#FAF7F0;font-size:44px;margin-top:30px">você não está só encerrando a oração.</p>
        <p class="fim1 e" data-t="${ini(12, 4)}" style="margin-top:50px"><em>Está pisando em chão firme.</em></p></div>` },
      // 14 — no Sola
      { ini: B[13].ini, fim: B[14].ini, html: `<div class="mold"></div><div class="centro" ${topo(230)}>
        <p class="rot e" data-t="${B[13].ini + .1}">No Sola</p>
        <div class="duas">
          <div><div class="cel e" data-t="${ini(13, 1)}" style="top:0"><div><img src="${tela("joao")}"></div></div><p class="leg-cel e" data-t="${ini(13, 3)}">o amém no grego, em João 3:3</p></div>
          <div><div class="cel e" data-t="${ini(13, 5)}" style="top:0"><div><img src="${tela("heidelberg")}"></div></div><p class="leg-cel e" data-t="${ini(13, 5) + .3}">Heidelberg, pergunta 129</p></div>
        </div></div>` },
      { classe: "verm", ini: B[14].ini, fim, html: cartaoFinal(B[14].ini, ini(14, 1), ini(14, 3)) },
    ],
    dados: {},
    atualizar: C.atualizar(""),
  };
}
module.exports = { telas, montar };
