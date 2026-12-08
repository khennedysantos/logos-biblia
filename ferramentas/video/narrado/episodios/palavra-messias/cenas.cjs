/* Curiosidade de quarta (09/12/2026): Messias e Cristo são a mesma palavra, "ungido" — do óleo de Arão e de Davi ao
   Ungido de Lucas 4, com Calvino em João 1:41. Vídeo longo (~2 min 35 s a 1,15x). Voz gerada pelo voz.yml (ElevenLabs).
   Cenas do vídeo narrado (ver ../../renderizar.cjs e ../comum.cjs); os instantes vêm do tempos.json. */
const C = require("../comum.cjs");
const { verso, calv, topo, po, tr } = C;

const telas = {
  lexico: { url: "/lexico/grego/5547/" },
  calvino: { url: "/biblia/joao/1/41/", preparar: async (p) => { await p.evaluate(() => { const h = [...document.querySelectorAll("h2")].find((x) => /coment/i.test(x.textContent)); if (h) window.scrollTo(0, h.getBoundingClientRect().top + scrollY - 90); }); } },
};

function montar({ tempos, tela, cartaoFinal }) {
  const B = tempos.blocos, F = (b) => tempos.frases.filter((f) => f.bloco === b);
  const ini = (b, i = 0) => { const f = F(b); return f[i] ? f[i].ini : f[f.length - 1].ini + 1.2 * (i - f.length + 1); };
  const fim = tempos.duracao + 1.6;
  // jarro de óleo que se inclina e derrama uma gota
  const jarro = (t) => `<svg class="jarro" viewBox="0 0 400 420"><g class="incl" data-t="${t}">
      ${tr("M150 60 H250 M165 60 Q160 110 120 150 Q70 210 90 300 Q110 370 200 370 Q290 370 310 300 Q330 210 280 150 Q240 110 235 60", t, 1.4)}
      ${tr("M250 80 Q300 70 320 40", t + .8, .5)}</g>
      <path class="gota" data-t="${t + 1.6}" d="M330 120 Q344 150 330 164 Q316 150 330 120z"/></svg>`;
  const oficio = (t, nome, d) => `<div class="of e" data-t="${t}"><svg viewBox="0 0 200 160">${tr(d, t + .1, 1)}</svg><b>${nome}</b></div>`;
  return {
    css: C.CSS + `
.gr{font:400 140px/1.2 Cardo;color:#8C2D23}
.escuro .gr{color:#F2D9A6}
.tl{font:600 34px Inter;letter-spacing:.12em;color:#8A8274;text-transform:uppercase;margin-top:10px}
.escuro .tl{color:rgba(244,239,228,.6)}
.doc{width:820px;margin-top:70px;background:#FBF8F1;border:1.5px solid #D8CDB6;border-radius:24px;padding:40px 52px;text-align:left}
.doc div{display:flex;justify-content:space-between;align-items:baseline;border-bottom:1.5px dashed #D8CDB6;padding:18px 0}
.doc div:last-child{border:0}
.doc i{font:600 26px Inter;letter-spacing:.16em;text-transform:uppercase;color:#8A8274;font-style:normal}
.doc b{font:600 66px "Cormorant Garamond";color:#1D1B18}
.doc b.tit{color:#8C2D23}
.jarro{width:400px;height:420px;margin-top:20px;overflow:visible}
.incl{transform-origin:200px 370px}
.gota{fill:#C9A86A;opacity:0}
.par2{display:grid;grid-template-columns:1fr 1fr;gap:34px;width:920px;margin-top:60px}
.peca{border:1.5px solid #D8CDB6;border-radius:26px;background:#FBF8F1;padding:36px 20px 32px;text-align:center}
.peca .h{font:400 92px/1.15 Cardo;color:#8C2D23}
.peca .h.rtl{direction:rtl;unicode-bidi:isolate}
.peca .l{font:600 26px Inter;letter-spacing:.14em;color:#8A8274;text-transform:uppercase;margin-top:14px}
.peca b{display:block;font:600 70px/1 "Cormorant Garamond";margin-top:18px;color:#1D1B18}
.igual{font:600 54px/1.2 "Cormorant Garamond";margin-top:50px;color:#3A362F}
.igual em{font-style:italic;color:#8C2D23}
.coroa{width:240px;height:180px;margin-top:30px}
.tres{display:flex;gap:28px;justify-content:center;margin-top:60px}
.of{width:290px;border:1.5px solid #D8CDB6;border-radius:24px;background:#FBF8F1;padding:30px 10px 26px;text-align:center}
.of svg{width:200px;height:160px}
.of b{display:block;font:600 56px "Cormorant Garamond";color:#8C2D23;margin-top:6px}
.hoje{font:600 200px/1 "Cormorant Garamond";color:#D4AE6A;margin-top:30px}`,
    semLegenda: [13],
    cenas: [
      // 0 — gancho: Cristo não é sobrenome
      { classe: "escuro", ini: 0, fim: B[1].ini, html: `${po("244,220,170")}<div class="mold"></div><div class="centro" ${topo(330)}>
        <p class="rot e" data-t="0.1">Curiosidade · Natal</p>
        <p class="abre e" data-t="0.3" style="margin-top:40px">Cristo não é<br><em>sobrenome</em></p>
        <div class="doc e" data-t="${ini(0, 1) + .2}">
          <div><i>Nome</i><b>Jesus</b></div>
          <div><i>Sobrenome</i><b><span class="risca" data-t="${ini(0, 1) + 2.4}">Cristo</span></b></div>
          <div class="e" data-t="${ini(0, 2)}"><i>Título</i><b class="tit">o Cristo</b></div></div>
        <p class="frase e" data-t="${ini(0, 3) + .6}" style="margin-top:70px">Cristo = <em>Messias</em></p></div>` },
      // 1 — hebraico: mashiach, de mashach (ungir)
      { ini: B[1].ini, fim: B[2].ini, html: `<div class="mold"></div><div class="centro" ${topo(280)}>
        <p class="rot e" data-t="${B[1].ini + .1}">Em hebraico</p>
        <p class="heb e" data-t="${ini(1, 1)}" style="font-size:150px">מָשִׁיחַ</p>
        <p class="tl e" data-t="${ini(1, 1) + .3}">mashiach</p>
        <p class="sub0 e" data-t="${ini(1, 2)}" style="font-size:42px">do verbo <b style="font-family:Cardo;font-size:56px;color:#8C2D23">מָשַׁח</b> mashach: passar óleo, ungir</p>
        ${jarro(ini(1, 3))}
        <p class="frase e" data-t="${ini(1, 5)}" style="margin-top:10px">o <em>ungido</em></p></div>` },
      // 2 — grego: Christós; as duas são a mesma palavra
      { ini: B[2].ini, fim: B[3].ini, html: `<div class="mold"></div><div class="centro" ${topo(300)}>
        <p class="rot e" data-t="${B[2].ini + .1}">No Novo Testamento, em grego</p>
        <p class="gr e" data-t="${ini(2, 1)}">Χριστός</p>
        <p class="tl e" data-t="${ini(2, 1) + .3}">christós · ungido</p>
        <div class="par2">
          <div class="peca e" data-t="${ini(2, 3)}"><div class="h rtl">מָשִׁיחַ</div><div class="l">Hebraico</div><b>Messias</b></div>
          <div class="peca e" data-t="${ini(2, 4)}"><div class="h">Χριστός</div><div class="l">Grego</div><b>Cristo</b></div>
        </div>
        <p class="igual e" data-t="${ini(2, 5)}">as duas querem dizer<br><em>ungido</em></p></div>` },
      // 3 — João 1:41
      { ini: B[3].ini, fim: B[4].ini, html: `<div class="mold"></div><div class="centro" ${topo(420)}>
        <p class="rot e" data-t="${B[3].ini + .1}">O próprio Evangelho explica</p>
        ${verso("João 1:41", `Este achou primeiro a seu irmão Simão, e disse-lhe: Já achamos ao <mark data-t="${ini(3, 2) + .6}">Messias</mark> (que traduzido, é o <mark data-t="${ini(3, 4) + .2}">Cristo</mark>).`, ini(3, 1))}</div>` },
      // 4 — por que ungir? o óleo separava para uma missão
      { classe: "escuro", ini: B[4].ini, fim: ini(4, 3), html: `${po("244,220,170")}<div class="mold"></div><div class="centro" ${topo(380)}>
        <p class="frase e" data-t="${B[4].ini + .1}">Por que <em>ungir</em><br>alguém?</p>
        ${jarro(ini(4, 2))}
        <p class="sub0 e" data-t="${ini(4, 2) + 1}" style="font-size:44px">o óleo na cabeça separava uma pessoa<br>para uma missão de Deus</p></div>` },
      // 5 — Êxodo 30:30: os sacerdotes
      { ini: ini(4, 3), fim: B[5].ini, html: `<div class="mold"></div><div class="centro" ${topo(420)}>
        <p class="rot e" data-t="${ini(4, 3) + .05}">Os sacerdotes</p>
        ${verso("Êxodo 30:30", `<mark data-t="${ini(4, 4) + .3}">Ungirás</mark> também a Arão e a seus filhos, e os consagrarás para que sejam <mark data-t="${ini(4, 5) + 1.4}">meus sacerdotes</mark>.`, ini(4, 3) + .4)}</div>` },
      // 6 — 1 Samuel 16:13: Davi
      { ini: B[5].ini, fim: B[6].ini, html: `<div class="mold"></div><div class="centro" ${topo(300)}>
        <p class="rot e" data-t="${B[5].ini + .1}">Os reis · 1 Samuel 16</p>
        <svg class="coroa" viewBox="0 0 240 180">${tr("M24 160 L42 50 L88 104 L120 30 L152 104 L198 50 L216 160Z", B[5].ini + .3, 1.2)}</svg>
        <p class="sub0 e" data-t="${ini(5, 1)}" style="color:#454038">Samuel vai a Belém, à casa de Jessé</p>
        ${verso("1 Samuel 16:13", `E Samuel tomou <mark data-t="${ini(5, 4) + .4}">o chifre do azeite</mark>, e <mark data-t="${ini(5, 5) + .2}">ungiu-o</mark> dentre seus irmãos: e desde aquele dia em diante <mark data-t="${ini(5, 6) + 1.6}">o espírito do SENHOR tomou a Davi</mark>.`, ini(5, 3))}</div>` },
      // 7 — Davi e Saul; Calvino: designação comum dos reis
      { ini: B[6].ini, fim: B[7].ini, html: `<div class="mold"></div><div class="centro" ${topo(330)}>
        <p class="rot e" data-t="${B[6].ini + .1}">Davi poupa Saul</p>
        ${verso("1 Samuel 24:6", `…que eu estenda minha mão contra ele; porque é <mark data-t="${ini(6, 2) + .2}">o ungido do SENHOR</mark>.`, B[6].ini + .4)}
        ${calv("Era a designação comum dos reis, pois a unção era observada por eles como um rito solene.", "João Calvino, sobre João 1:41", ini(6, 3) + .2)}</div>` },
      // 8 — alguém maior: Salmo 2
      { ini: B[7].ini, fim: ini(7, 5), html: `<div class="mold"></div><div class="centro" ${topo(380)}>
        <p class="frase e" data-t="${ini(7, 1)}">a palavra começa a apontar<br>para <em>alguém maior</em></p>
        ${verso("Salmo 2:2", `Os reis da terra se levantam, e os governantes tomam conselhos reunidos contra o SENHOR, e <mark data-t="${ini(7, 4) + .2}">contra seu Ungido</mark>.`, ini(7, 3))}</div>` },
      // 9 — Daniel 9
      { classe: "escuro", ini: ini(7, 5), fim: B[8].ini, html: `${po("244,220,170")}<div class="mold"></div><div class="centro" ${topo(360)}>
        <p class="rot e" data-t="${ini(7, 5) + .05}">Daniel 9</p>
        <p class="cit e" data-t="${ini(7, 5) + .3}" style="margin-top:50px">“…até <b style="color:#F2D9A6">o Messias, o Príncipe</b>…”</p>
        <p class="aut e" data-t="${ini(7, 5) + .5}">Daniel 9:25 · Bíblia Livre</p>
        <p class="cit e" data-t="${ini(7, 7)}" style="margin-top:70px">“…o Messias será exterminado, e <b style="color:#F2D9A6">nada terá para si</b>…”</p>
        <p class="aut e" data-t="${ini(7, 7) + .2}">Daniel 9:26 · Bíblia Livre</p></div>` },
      // 10 — Calvino: exclusivamente ao Redentor
      { classe: "escuro", ini: B[8].ini, fim: ini(8, 5), html: `${po("244,220,170")}<div class="mold"></div><div class="centro" ${topo(380)}>
        <p class="rot e" data-t="${B[8].ini + .1}">João Calvino</p>
        ${calv("Ele não a atribui a reis, como fizeram os profetas anteriores, mas a aplica exclusivamente ao Redentor.", "Calvino, sobre João 1:41 (Daniel 9:25-26)", B[8].ini + .3)}
        <p class="frase e" data-t="${ini(8, 3)}" style="margin-top:80px;font-size:70px">Messias passou a ter<br><em>um nome só</em></p></div>` },
      // 11 — a samaritana
      { ini: ini(8, 5), fim: B[9].ini, html: `<div class="mold"></div><div class="centro" ${topo(440)}>
        <p class="rot e" data-t="${ini(8, 5) + .05}">Até a mulher samaritana</p>
        ${verso("João 4:25", `Disse-lhe a mulher: <mark data-t="${ini(8, 6) + .1}">Eu sei que o Messias vem</mark> (que se chama o Cristo); quando ele vier, todas as coisas nos anunciará.`, ini(8, 5) + .3)}</div>` },
      // 12 — Nazaré: "Hoje"
      { classe: "escuro", ini: B[9].ini, fim: B[10].ini, html: `${po("244,220,170")}<div class="mold"></div><div class="centro" ${topo(300)}>
        <p class="rot e" data-t="${ini(9, 1)}">Na sinagoga de Nazaré · Lucas 4</p>
        <p class="cit e" data-t="${ini(9, 3)}" style="margin-top:50px">“O Espírito do Senhor está sobre mim, porque <b style="color:#F2D9A6">ele me ungiu</b>…”</p>
        <p class="aut e" data-t="${ini(9, 3) + .2}">Lucas 4:18 · Isaías 61:1</p>
        <p class="hoje e" data-t="${ini(9, 6) + .1}">Hoje</p>
        <p class="sub0 e" data-t="${ini(9, 6) + .5}" style="margin-top:10px">“esta escritura se cumpriu em vossos ouvidos.” Lucas 4:21</p></div>` },
      // 13 — profeta, sacerdote e rei
      { ini: B[10].ini, fim: B[11].ini, html: `<div class="mold"></div><div class="centro" ${topo(330)}>
        <p class="frase e" data-t="${B[10].ini + .1}">o <em>ungido</em> completo</p>
        <div class="tres">
          ${oficio(ini(10, 1), "profeta", "M40 30 H150 Q170 30 170 50 V140 H60 Q40 140 40 120Z M60 140 Q40 140 40 120 M70 66 H140 M70 92 H140 M70 118 H120")}
          ${oficio(ini(10, 2), "sacerdote", "M50 150 H150 M64 150 V96 H136 V150 M56 96 H144 M100 84 Q80 60 100 40 Q120 20 104 4")}
          ${oficio(ini(10, 2) + .6, "rei", "M30 140 L44 50 L78 92 L100 30 L122 92 L156 50 L170 140Z")}
        </div>
        <p class="frase e" data-t="${ini(10, 3)}" style="font-size:64px;margin-top:50px">não com óleo</p>
        <div class="cartao e" data-t="${ini(10, 4)}"><p class="r2">Atos 10:38 · Bíblia Livre</p><p>…como Deus o ungiu <b>com o Espírito Santo, e com poder</b>…</p></div></div>` },
      // 14 — fecho
      { classe: "verm", ini: B[11].ini, fim: B[12].ini, html: `${po("255,236,200")}<div class="mold"></div><div class="centro" style="padding-top:120px">
        <p class="sub0 e" data-t="${ini(11, 1)}" style="color:#FAF7F0;font-size:46px">Cada vez que você diz</p>
        <p class="fim1 e" data-t="${ini(11, 1) + .4}" style="font-size:120px">Jesus Cristo</p>
        <p class="sub0 e" data-t="${ini(11, 2)}" style="color:#FAF7F0;font-size:46px;margin-top:20px">faz uma confissão de fé:</p>
        <p class="fim1 e" data-t="${ini(11, 3)}" style="margin-top:50px"><em>Jesus é o Ungido.</em></p>
        <p class="sub0 e" data-t="${ini(11, 4)}" style="color:#FAF7F0;font-size:44px;margin-top:50px">O Rei prometido a Davi.</p>
        <p class="sub0 e" data-t="${ini(11, 5)}" style="color:#FAF7F0;font-size:44px;margin-top:14px">O Messias que Israel esperava.</p></div>` },
      // 15 — no Sola
      { ini: B[12].ini, fim: B[13].ini, html: `<div class="mold"></div><div class="centro" ${topo(230)}>
        <p class="rot e" data-t="${B[12].ini + .1}">No Sola</p>
        <div class="duas">
          <div><div class="cel e" data-t="${ini(12, 1)}" style="top:0"><div><img src="${tela("lexico")}"></div></div><p class="leg-cel e" data-t="${ini(12, 1) + .3}">Cristo no original</p></div>
          <div><div class="cel e" data-t="${ini(12, 4)}" style="top:0"><div><img src="${tela("calvino")}"></div></div><p class="leg-cel e" data-t="${ini(12, 4) + .3}">Calvino em João 1:41</p></div>
        </div></div>` },
      { classe: "verm", ini: B[13].ini, fim, html: cartaoFinal(B[13].ini, ini(13, 1), ini(13, 3)) },
    ],
    dados: {},
    atualizar: C.atualizar(`
      // o jarro se inclina e a gota cai
      document.querySelectorAll(".incl[data-t]").forEach((g) => { const k = suave((t - +g.dataset.t - 1.2) / .8); g.style.transform = "rotate(" + (28 * k) + "deg)"; });
      document.querySelectorAll(".gota[data-t]").forEach((p) => { const x = (t - +p.dataset.t) % 1.6; const on = t > +p.dataset.t; p.style.opacity = on ? Math.max(0, 1 - x / 1.6) : 0; p.style.transform = "translateY(" + (on ? 200 * x * x : 0) + "px)"; });
    `),
  };
}
module.exports = { telas, montar };
