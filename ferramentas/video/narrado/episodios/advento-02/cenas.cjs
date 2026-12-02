/* Série de Advento, ep. 2 (sábado, 05/12/2026): "Em ti serão benditas todas as famílias da terra" (Gênesis 12:1-4), com
   Calvino. Vídeo longo (~3 min a 1,15x): cinco maldições de Gn 3–11 contra cinco bênçãos em Gn 12:2-3 (conferido no
   interlinear: H779 × H1288/H1293), Babel × o nome dado a Abrão, a viagem de Ur sem saber para onde, e a bênção que chega a
   todas as famílias em Cristo. Cenas do vídeo narrado (ver ../../renderizar.cjs e ../comum.cjs). */
const C = require("../comum.cjs");
const { verso, calv, topo, po, tr, estrela } = C;

const telas = {
  calvino: { url: "/biblia/genesis/12/3/", preparar: async (p) => { await p.evaluate(() => { const h = [...document.querySelectorAll("h2")].find((x) => /coment/i.test(x.textContent)); if (h) window.scrollTo(0, h.getBoundingClientRect().top + scrollY - 90); }); } },
  plano: { url: "/", preparar: async (p) => {
    await p.evaluate(() => { montarPlanos("advento", 2); alternarPainel("painelPlanos", true); });
    await p.waitForTimeout(1200);
    await p.evaluate(() => { const el = [...document.querySelectorAll("#painelPlanos li, #painelPlanos .dia, #painelPlanos label")].find((x) => /Gênesis 12|Gn 12/.test(x.textContent)); if (el) el.scrollIntoView({ block: "center" }); });
  } },
};

function montar({ tempos, tela, cartaoFinal }) {
  const B = tempos.blocos, F = (b) => tempos.frases.filter((f) => f.bloco === b);
  const ini = (b, i = 0) => { const f = F(b); return f[i] ? f[i].ini : f[f.length - 1].ini + 1.2 * (i - f.length + 1); };
  const fim = tempos.duracao + 1.6;
  const MALD = [["Gênesis 3:14", "a serpente"], ["Gênesis 3:17", "a terra"], ["Gênesis 4:11", "Caim"], ["Gênesis 5:29", "a terra, nos dias de Noé"], ["Gênesis 9:25", "Canaã"]];
  const BENC = ["te abençoarei", "serás bênção", "abençoarei", "aos que te abençoarem", "serão benditas"];
  const tBenc = [ini(6, 3), ini(6, 5) + .3, ini(6, 6), ini(6, 6) + 1.1, ini(6, 7) + .2];
  return {
    css: C.CSS + `
.chips{display:flex;gap:22px;justify-content:center;margin-top:70px;flex-wrap:wrap}
.chip{font:600 38px Inter;color:#F4EFE4;border:1.5px solid rgba(212,174,106,.5);border-radius:999px;padding:16px 34px}
.chip b{color:#D4AE6A}
.lista{display:flex;flex-direction:column;gap:20px;width:860px;margin-top:50px}
.mal{display:flex;align-items:center;gap:30px;background:rgba(140,45,35,.18);border:1.5px solid rgba(224,90,72,.45);border-radius:18px;padding:22px 34px;text-align:left}
.mal .n{font:700 52px/1 Inter;color:#E05A48;width:46px}
.mal p{font:600 42px Inter;color:#F4EFE4} .mal span{display:block;font:600 24px Inter;letter-spacing:.12em;text-transform:uppercase;color:rgba(244,239,228,.55);margin-top:6px}
.torre{width:620px;height:560px;margin-top:40px}
.mapa{width:920px;height:700px;margin-top:20px}
.mapa .mar{fill:#2C3A3E;stroke:#51666C;stroke-width:3}
.mapa .rio{fill:none;stroke:#51666C;stroke-width:5;stroke-linecap:round}
.mapa .pt{fill:#D4AE6A}
.mapa text{font:600 42px "Cormorant Garamond";fill:#F4EFE4}
.mapa text.peq{font:600 22px Inter;letter-spacing:.16em;fill:rgba(244,239,228,.5)}
.mapa .rota{stroke:#D4AE6A;stroke-width:6}
.mapa text.interr{font:600 130px "Cormorant Garamond";fill:#D4AE6A}
.fato{display:flex;gap:34px;align-items:center;text-align:left}
.fato svg{flex:none;width:120px;height:120px}
.nao{font:600 260px/1 "Cormorant Garamond";color:#8C2D23}
.pontos{display:flex;gap:26px;justify-content:center;margin-top:46px}
.pontos i{width:46px;height:46px;border-radius:50%;border:3px solid #B08A4A;display:block}
.colunas{display:grid;grid-template-columns:1fr 1fr;gap:30px;width:940px;margin-top:40px}
.col{border-radius:22px;padding:30px 26px;text-align:center}
.col.m{background:#2A1A17;color:#F4EFE4} .col.b{background:#FBF3E0;border:1.5px solid #D4AE6A}
.col h3{font:700 26px Inter;letter-spacing:.2em;text-transform:uppercase} .col.m h3{color:#E05A48} .col.b h3{color:#8C2D23}
.col p.hb{border:0;padding:0;font:400 76px/1.2 Cardo;direction:rtl;unicode-bidi:isolate;margin:10px 0 16px} .col.m .hb{color:#E05A48} .col.b .hb{color:#B08A4A}
.col p{font:500 33px/1.25 Inter;padding:13px 0;border-top:1px solid rgba(176,138,74,.3)} .col.m p{color:rgba(244,239,228,.8)} .col.b p{color:#3A362F}
.contra{display:flex;flex-direction:column;gap:34px;width:880px;margin-top:60px}
.contra .lado{border-radius:22px;padding:34px 40px;text-align:left}
.contra .lado span{font:700 24px Inter;letter-spacing:.18em;text-transform:uppercase;color:#8A8274}
.contra .lado p{font:400 italic 58px/1.3 Cardo;margin-top:10px}
.lado.babel{background:#EDE6D8} .lado.abrao{background:#FBF3E0;border:2px solid #D4AE6A} .lado.abrao p{color:#8C2D23}
.alianca{width:700px;height:300px;margin-top:40px}
.alianca circle{fill:none;stroke-width:7} .alianca text{font:600 46px "Cormorant Garamond";text-anchor:middle}
.ex{font:600 96px/1.15 "Cormorant Garamond"}
.ex .x{color:#8A8274} .ex .c{color:#8C2D23;font-style:italic;font-weight:500}
.semente-txt{font:600 86px/1.1 "Cormorant Garamond"}
.cruz{width:300px;height:420px}
.troca{position:relative;height:130px;width:900px;margin-top:20px}
.troca span{position:absolute;left:0;right:0;font:600 118px/1 "Cormorant Garamond"}
.troca .a{color:rgba(250,247,240,.75)} .troca .b{color:#F2D9A6;font-style:italic;font-weight:500}
.verm .verso{background:rgba(250,247,240,.96)}
.natal{display:flex;flex-direction:column;gap:26px;width:880px;margin-top:40px}
.natal .cartao{margin-top:0}
.natal .cartao p{font:400 46px/1.4 Cardo;color:#1D1B18}
.natal .cartao p mark{color:#8C2D23;background:linear-gradient(rgba(201,168,106,.55),rgba(201,168,106,.55)) no-repeat 0 92%/0% 40%}
.povos{display:flex;gap:18px;justify-content:center;flex-wrap:wrap;width:900px;margin-top:40px}
.povos span{font:600 40px Inter;color:#F4EFE4;background:rgba(212,174,106,.16);border:1.5px solid rgba(212,174,106,.5);border-radius:999px;padding:14px 32px}
.ponte{font:600 32px Inter;letter-spacing:.06em;color:#D4AE6A;margin-top:26px}`,
    semLegenda: [16],
    cenas: [
      // 0 — gancho: Gênesis 1–11 termina mal
      { classe: "escuro", ini: 0, fim: B[1].ini, html: `${po("244,220,170")}<div class="mold"></div><div class="centro">
        <p class="rot e" data-t="0.1">Advento com Calvino · 2</p>
        <p class="abre e" data-t="0.3" style="margin-top:46px">O começo da Bíblia<br><em>termina mal</em></p>
        <p class="sub0 e" data-t="0.9">Gênesis 1 a 11</p>
        <div class="chips">
          <span class="chip e" data-t="${ini(0, 1) + 1.6}"><b>75</b> anos</span>
          <span class="chip e" data-t="${ini(0, 2)}">sem filhos</span>
          <span class="chip e" data-t="${ini(0, 3)}">chamado a deixar tudo</span></div></div>` },
      // 1 — cinco maldições
      { classe: "escuro", ini: B[1].ini, fim: B[2].ini, html: `<div class="mold"></div><div class="centro" ${topo(230)}>
        <p class="rot e" data-t="${B[1].ini + .1}">Repare numa palavra</p>
        <p class="heb e" data-t="${ini(1, 1)}" style="font-size:120px;color:#E05A48">אָרוּר</p>
        <p class="sub0 e" data-t="${ini(1, 1) + .3}" style="margin-top:0">maldito · Gênesis 3 a 11</p>
        <div class="lista">${MALD.map(([ref, alvo], i) => `<div class="mal e" data-t="${ini(1, 3 + i)}"><span class="n">${i + 1}</span><div><p>${alvo}</p><span>${ref}</span></div></div>`).join("")}</div></div>` },
      // 2 — Babel
      { classe: "escuro", ini: B[2].ini, fim: B[3].ini, html: `<canvas class="tela espalha" width="1080" height="1920"></canvas><div class="mold"></div><div class="centro" ${topo(260)}>
        <p class="rot e" data-t="${B[2].ini + .1}">Gênesis 11 · Babel</p>
        <svg class="torre" viewBox="0 0 620 560">
          ${tr("M40 540 H580 V470 H520 V400 H460 V330 H400 V260 H340 V190 H280 V260 H220 V330 H160 V400 H100 V470 H40 Z", B[2].ini + .2, 2.4)}
          ${tr("M280 190 V120 H340 V190", B[2].ini + 2.2, .7)}
        </svg>
        <p class="cit e" data-t="${ini(2, 1)}" style="font-size:72px">“Façamo-nos <span class="risca" data-t="${ini(2, 3) + .4}">um nome</span>”</p>
        <p class="aut e" data-t="${ini(2, 2)}">Gênesis 11:4 · Bíblia Livre</p></div>` },
      // 3 — o chamado
      { ini: B[3].ini, fim: B[4].ini, html: `<div class="mold"></div><div class="centro" ${topo(330)}>
        <p class="rot e" data-t="${B[3].ini + .05}">Gênesis 12</p>
        <p class="frase e" data-t="${B[3].ini + .2}" style="margin-top:20px">É aí que Deus<br><em>chama Abrão</em></p>
        ${verso("Gênesis 12:1", `Vai-te de <mark data-t="${ini(3, 2) + .6}">tua terra</mark> e de <mark data-t="${ini(3, 2) + 1.6}">tua parentela</mark>, e da <mark data-t="${ini(3, 3) + .3}">casa de teu pai</mark>, à terra <mark data-t="${ini(3, 4) + .2}">que te mostrarei</mark>;`, ini(3, 1))}</div>` },
      // 4 — de olhos fechados: o mapa de Ur a Canaã
      { classe: "escuro", ini: B[4].ini, fim: B[5].ini, html: `<div class="mold"></div><div class="centro" ${topo(190)}>
        <p class="rot e" data-t="${B[4].ini + .1}">De Ur dos caldeus</p>
        <svg class="mapa" viewBox="0 0 920 700">
          <path class="mar" d="M0 120 Q90 160 120 300 Q140 420 180 560 Q190 640 170 700 H0 Z"/>
          <text class="peq" x="20" y="660">MAR GRANDE</text>
          <path class="mar" d="M780 640 Q850 600 920 620 V700 H760 Z"/>
          <path class="rio" d="M470 60 Q520 220 600 360 Q700 520 800 640"/>
          <path class="rio" d="M640 40 Q660 220 720 380 Q780 520 820 630"/>
          <circle class="pt e" data-t="${B[4].ini + .3}" cx="800" cy="610" r="16"/><text class="e" data-t="${B[4].ini + .3}" x="690" y="660">Ur</text>
          <circle class="pt e" data-t="${ini(4, 1)}" cx="520" cy="130" r="16"/><text class="e" data-t="${ini(4, 1)}" x="550" y="140">Harã</text>
          ${tr("M800 610 Q700 470 610 340 Q540 230 520 130", B[4].ini + .6, 2.4, "stroke-dasharray:1")}
          ${tr("M520 130 Q360 150 280 260 Q220 360 230 440", ini(4, 5), 1.6, "stroke-dasharray:1")}
          <text class="interr e" data-t="${ini(4, 2)}" x="200" y="500">?</text>
          <text class="e" data-t="${ini(4, 6) + 1}" x="250" y="510" style="font-size:38px">Canaã</text>
        </svg>
        ${calv("Ordeno-te que saias de olhos fechados, e proíbo-te de indagar para onde te conduzirei.", "João Calvino, sobre Gênesis 12:1", ini(4, 2), "margin-top:10px")}
        <p class="aut e" data-t="${ini(4, 4)}" style="margin-top:30px">Hebreus 11:8 · “saiu sem que soubesse aonde ia”</p></div>` },
      // 5a — quem era Abrão
      { ini: B[5].ini, fim: ini(5, 3), html: `<div class="mold"></div><div class="centro" ${topo(330)}>
        <p class="frase e" data-t="${B[5].ini + .05}">E quem era <em>Abrão?</em></p>
        <div class="cartao fato e" data-t="${ini(5, 1)}" style="margin-top:70px">
          <svg viewBox="0 0 120 120"><g fill="none" stroke="#8C2D23" stroke-width="5" stroke-linejoin="round"><circle cx="60" cy="26" r="14"/><path d="M40 112 L46 58 Q60 44 74 58 L80 112 Z"/><path d="M30 112 H90"/></g></svg>
          <div><p class="r2">Josué 24:2</p><p>A família dele <b>servia a deuses estranhos</b>.</p></div></div>
        <div class="cartao fato e" data-t="${ini(5, 2)}">
          <svg viewBox="0 0 120 120"><g fill="none" stroke="#8C2D23" stroke-width="5" stroke-linecap="round"><path d="M20 96 Q60 70 100 96"/><path d="M60 82 V30"/><path d="M60 46 Q44 38 36 22 M60 58 Q76 50 84 34"/></g></svg>
          <div><p class="r2">Gênesis 11:30</p><p>Sarai era <b>estéril</b>, e não tinha filho.</p></div></div></div>` },
      // 5b — por mérito? Não.
      { ini: ini(5, 3), fim: B[6].ini, html: `<div class="mold"></div><div class="centro" ${topo(300)}>
        <p class="rot e" data-t="${ini(5, 3) + .05}">Calvino pergunta</p>
        <p class="frase e" data-t="${ini(5, 4)}" style="margin-top:30px;font-size:70px">Teria Abrão antecipado Deus<br>por algum <em>mérito?</em></p>
        <p class="nao e" data-t="${ini(5, 5)}" style="margin-top:30px">Não.</p>
        ${calv("Deus estende gratuitamente a sua mão para trazer de volta o errante.", "João Calvino, sobre Gênesis 12:1", ini(5, 6), "margin-top:30px")}</div>` },
      // 6 — a promessa: cinco vezes abençoar
      { ini: B[6].ini, fim: B[7].ini, html: `<div class="mold"></div><div class="centro" ${topo(300)}>
        <p class="rot e" data-t="${B[6].ini + .05}">E a palavra muda</p>
        <div class="pontos">${tBenc.map((x) => `<i class="pb" data-t="${x}"></i>`).join("")}</div>
        ${verso("Gênesis 12:2-3", `E farei de ti uma grande nação, e <mark data-t="${tBenc[0]}">te abençoarei</mark>, e engrandecerei teu nome, e <mark data-t="${tBenc[1]}">serás bênção</mark>: E <mark data-t="${tBenc[2]}">abençoarei</mark> <mark data-t="${tBenc[3]}">aos que te abençoarem</mark>, e aos que te amaldiçoarem amaldiçoarei: e <mark data-t="${tBenc[4]}">serão benditas</mark> em ti todas as famílias da terra.`, ini(6, 2), "margin-top:46px")}</div>` },
      // 7a — cinco contra cinco
      { ini: B[7].ini, fim: ini(7, 3), html: `<div class="mold"></div><div class="centro" ${topo(250)}>
        <p class="frase e" data-t="${B[7].ini + .05}" style="font-size:72px">Cinco maldições,<br><em>cinco bênçãos</em></p>
        <div class="colunas">
          <div class="col m e" data-t="${B[7].ini + .3}"><h3>Gênesis 3–11</h3><p class="hb">אָרַר</p>${MALD.map(([ref, a]) => `<p>${a.replace(", nos dias de Noé", "")}</p>`).join("")}</div>
          <div class="col b e" data-t="${ini(7, 1)}"><h3>Gênesis 12:2-3</h3><p class="hb">בָּרַךְ</p>${BENC.map((b, i) => `<p class="e" data-t="${ini(7, 1) + .25 + i * .3}">${b}</p>`).join("")}</div></div>
        <p class="leg-cel e" data-t="${ini(7, 2)}">em dois versículos · conferido no interlinear do Sola</p></div>` },
      // 7b — o nome de Babel × o nome dado a Abrão
      { ini: ini(7, 3), fim: B[8].ini, html: `<div class="mold"></div><div class="centro" ${topo(360)}>
        <p class="rot e" data-t="${ini(7, 3) + .05}">O nome</p>
        <div class="contra">
          <div class="lado babel e" data-t="${ini(7, 3) + .2}"><span>Babel · Gênesis 11:4</span><p>“Façamo-nos <span class="risca" data-t="${ini(7, 4)}">um nome</span>”</p></div>
          <div class="lado abrao e" data-t="${ini(7, 4)}"><span>Deus a Abrão · Gênesis 12:2</span><p>“Engrandecerei <b>teu nome</b>”</p></div></div>
        <p class="frase e" data-t="${ini(7, 4) + .6}" style="margin-top:56px;font-size:74px"><em>de graça</em></p></div>` },
      // 8 — aliança de iguais
      { classe: "escuro", ini: B[8].ini, fim: B[9].ini, html: `${po("244,220,170")}<div class="mold"></div><div class="centro" ${topo(330)}>
        <p class="rot e" data-t="${B[8].ini + .05}">Calvino se admira</p>
        <svg class="alianca" viewBox="0 0 700 300">
          <circle class="e" data-t="${ini(8, 1)}" cx="260" cy="150" r="120" stroke="#D4AE6A"/><circle class="e" data-t="${ini(8, 1) + .4}" cx="440" cy="150" r="120" stroke="#F4EFE4"/>
          <text class="e" data-t="${ini(8, 1) + .2}" x="225" y="165" fill="#D4AE6A">Deus</text><text class="e" data-t="${ini(8, 1) + .6}" x="478" y="165" fill="#F4EFE4">Abrão</text></svg>
        ${calv("Ele familiarmente faz aliança com Abrão, como os homens costumam fazer com seus companheiros e iguais.", "João Calvino, sobre Gênesis 12:3", ini(8, 1) + .4, "margin-top:30px")}
        <p class="frase e" data-t="${ini(8, 2)}" style="margin-top:50px;font-size:64px">Os amigos de Abrão<br><em>serão amigos de Deus</em></p></div>` },
      // 9a — todas as famílias: uma acende as outras
      { classe: "escuro", ini: B[9].ini, fim: ini(9, 7), html: `<canvas class="tela familias" width="1080" height="1920"></canvas><div class="mold"></div><div class="centro" ${topo(250)}>
        <p class="frase e" data-t="${B[9].ini + .05}" style="font-size:70px">Todas as famílias<br><em>da terra?</em></p>
        <div style="height:560px"></div>
        ${calv("Todos nascemos malditos; aqui nos é oferecido um novo remédio.", "João Calvino, sobre Gênesis 12:3", ini(9, 4), "margin-top:0")}</div>` },
      // 9b — não só exemplo: causa
      { ini: ini(9, 7), fim: B[10].ini, html: `<div class="mold"></div><div class="centro" ${topo(380)}>
        <p class="rot e" data-t="${ini(9, 7) + .05}">Abrão não seria só</p>
        <p class="ex e" data-t="${ini(9, 7) + .2}" style="margin-top:30px"><span class="x risca" data-t="${ini(9, 8)}">exemplo</span> de bênção</p>
        <p class="ex e" data-t="${ini(9, 8)}">mas <span class="c">causa</span> dela</p>
        ${calv("Cristo estava incluído em seus lombos.", "João Calvino, sobre Gênesis 12:3", ini(9, 9), "margin-top:70px")}</div>` },
      // 10 — a descendência: muitos → um
      { ini: B[10].ini, fim: B[11].ini, html: `<canvas class="tela semente" width="1080" height="1920"></canvas><div class="mold"></div><div class="centro" ${topo(300)}>
        <p class="rot e" data-t="${B[10].ini + .05}">Gálatas 3:16</p>
        <p class="cit e" data-t="${ini(10, 1)}" style="color:#1D1B18;font-size:58px;margin-top:30px">“As promessas foram ditas a Abraão e à sua descendência.”</p>
        <div style="height:470px"></div>
        <p class="semente-txt e" data-t="${ini(10, 2)}">não <span class="risca" data-t="${ini(10, 4)}">às descendências</span></p>
        <p class="semente-txt e" data-t="${ini(10, 4)}" style="margin-top:14px">mas a um: <em style="color:#8C2D23">Cristo</em></p></div>` },
      // 11 — a maldição vira bênção na cruz
      { classe: "verm", ini: B[11].ini, fim: B[12].ini, html: `${po("255,236,200")}<div class="mold"></div><div class="centro" ${topo(250)}>
        <svg class="cruz" viewBox="0 0 300 420">${tr("M150 20 V400", B[11].ini + .2, 1.1)}${tr("M50 130 H250", B[11].ini + 1, .8)}</svg>
        <div class="troca"><span class="a" id="trocaA">maldição</span><span class="b" id="trocaB">bênção</span></div>
        ${verso("Gálatas 3:13-14", `Cristo nos resgatou da maldição da Lei <mark data-t="${ini(11, 1) + 2.2}">ao se fazer maldição</mark> para o nosso benefício, com a finalidade de que <mark data-t="${ini(11, 2) + .6}">a bênção de Abraão chegasse aos gentios</mark> em Jesus Cristo.`, ini(11, 1), "margin-top:30px")}</div>` },
      // 12 — no Natal, todos se lembram de Abraão
      { ini: B[12].ini, fim: B[13].ini, html: `<div class="mold"></div><div class="centro" ${topo(250)}>
        <p class="frase e" data-t="${B[12].ini + .05}" style="font-size:70px">Quando o Natal chega,<br><em>todos se lembram de Abraão</em></p>
        <div class="natal">
          <div class="cartao e" data-t="${ini(12, 3)}"><p class="r2">Mateus 1:1</p><p>Jesus Cristo, filho de Davi, <mark data-t="${ini(12, 6)}">filho de Abraão</mark>.</p></div>
          <div class="cartao e" data-t="${ini(12, 7)}"><p class="r2">Maria · Lucas 1:55</p><p>como falou <mark data-t="${ini(12, 8)}">a Abraão</mark>, e à sua descendência, para sempre.</p></div>
          <div class="cartao e" data-t="${ini(12, 11)}"><p class="r2">Zacarias · Lucas 1:73</p><p>do juramento que fez <mark data-t="${ini(12, 11) + 2.2}">a Abraão</mark>, nosso ancestral</p></div></div></div>` },
      // 13 — a multidão de todas as nações
      { classe: "escuro", ini: B[13].ini, fim: B[14].ini, html: `<canvas class="tela multidao" width="1080" height="1920"></canvas><div class="mold"></div><div class="centro" ${topo(290)}>
        <p class="rot e" data-t="${B[13].ini + .05}">O fim da história · Apocalipse 7:9</p>
        <p class="frase e" data-t="${B[13].ini + .3}" style="margin-top:24px;font-size:70px">uma grande multidão</p>
        <div class="povos">${["nações", "tribos", "povos", "línguas"].map((p, i) => `<span class="e" data-t="${ini(13, 1 + i)}">${p}</span>`).join("")}</div>
        <p class="frase e" data-t="${ini(13, 6)}" style="margin-top:50px;font-size:80px"><em>Todas as famílias da terra</em></p>
        <p class="ponte e" data-t="${ini(13, 6) + .4}">Gênesis 12:3 → Apocalipse 7:9</p></div>` },
      // 14 — até você
      { classe: "verm", ini: B[14].ini, fim: B[15].ini, html: `${po("255,236,200")}<div class="mold"></div>${estrela("estF", "top:240px;width:220px;height:220px;margin-left:-110px", B[14].ini)}<div class="centro" ${topo(560)}>
        <p class="cit e" data-t="${B[14].ini + .1}" style="color:#FAF7F0;font-size:60px">“Se vós sois de Cristo, então sois descendência de Abraão, e herdeiros conforme a promessa.”</p>
        <p class="aut e" data-t="${ini(14, 1)}" style="color:#F2D9A6">Gálatas 3:29 · Bíblia Livre</p>
        <p class="fim1 e" data-t="${ini(14, 3)}" style="margin-top:70px;font-size:70px">A bênção prometida a um homem sem filhos<br><em>chegou até você.</em></p></div>` },
      // 15 — no Sola
      { ini: B[15].ini, fim: B[16].ini, html: `<div class="mold"></div><div class="centro" ${topo(230)}>
        <p class="rot e" data-t="${B[15].ini + .05}">No Sola</p>
        <div class="duas">
          <div><div class="cel e" data-t="${ini(15, 1)}" style="top:0"><div><img src="${tela("calvino")}"></div></div><p class="leg-cel e" data-t="${ini(15, 1) + .3}">Calvino em Gênesis 12</p></div>
          <div><div class="cel e" data-t="${ini(15, 2)}" style="top:0"><div><img src="${tela("plano")}"></div></div><p class="leg-cel e" data-t="${ini(15, 2) + .3}">Advento com Calvino</p></div>
        </div></div>` },
      { classe: "verm", ini: B[16].ini, fim, html: cartaoFinal(B[16].ini, ini(16, 1), ini(16, 3)) },
    ],
    dados: { espalha: ini(2, 3), luz: ini(9, 6), mult: B[13].ini, junta0: ini(10, 3), junta1: ini(10, 5), cruz: ini(11, 2), troca: ini(11, 2) + 1.2, semente: ini(10, 1) },
    atualizar: C.atualizar(`
      // os cinco círculos da bênção enchem de ouro
      document.querySelectorAll(".pb").forEach((p) => { const k = suave((t - +p.dataset.t) / .5); p.style.background = "rgba(212,174,106," + k + ")"; p.style.boxShadow = "0 0 " + 24 * k + "px rgba(212,174,106," + .8 * k + ")"; });
      // Babel: os construtores se espalham
      const es = document.querySelector("canvas.espalha");
      if (visivel(es)) {
        const g = es.getContext("2d"); g.clearRect(0, 0, 1080, 1920);
        const k = suave((t - d.espalha) / 2.6);
        for (let i = 0; i < 160; i++) {
          const a = r(i, 1) * 6.283, dist = (80 + r(i, 2) * 900) * k, x = 540 + Math.cos(a) * dist + (r(i, 3) - .5) * 120, y = 700 + Math.sin(a) * dist * .9 + (r(i, 4) - .5) * 80;
          g.fillStyle = "rgba(212,174,106," + (.75 - .35 * k) + ")"; g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill();
        }
      }
      // famílias da terra: a de Abrão no centro acende, e a luz corre até as outras
      const fa = document.querySelector("canvas.familias");
      if (visivel(fa)) {
        const g = fa.getContext("2d"); g.clearRect(0, 0, 1080, 1920);
        const cx = 540, cy = 790, raio = (t - d.luz) * 260;
        for (let i = 0; i < 260; i++) {
          const a = i * 2.39996, dd = 34 * Math.sqrt(i), x = cx + Math.cos(a) * dd, y = cy + Math.sin(a) * dd * .95;
          const lit = i === 0 ? suave((t - d.luz + 1.6) / .8) : suave((raio - dd) / 120);
          g.fillStyle = "rgba(" + Math.round(120 + 122 * lit) + "," + Math.round(110 + 107 * lit) + "," + Math.round(100 + 66 * lit) + "," + (.35 + .65 * lit) + ")";
          g.beginPath(); g.arc(x, y, i === 0 ? 16 : 9, 0, 7); g.fill();
          if (lit > .5) { g.fillStyle = "rgba(242,217,166," + .12 * lit + ")"; g.beginPath(); g.arc(x, y, 22, 0, 7); g.fill(); }
        }
      }
      // descendência: muitos pontos se juntam em um só
      const se = document.querySelector("canvas.semente");
      if (visivel(se)) {
        const g = se.getContext("2d"); g.clearRect(0, 0, 1080, 1920);
        const ap = suave((t - d.semente) / 1.2), k = suave((t - d.junta0) / (d.junta1 - d.junta0));
        for (let i = 0; i < 90; i++) {
          const x0 = 140 + r(i, 1) * 800, y0 = 570 + r(i, 2) * 340, x = x0 + (540 - x0) * k, y = y0 + (740 - y0) * k;
          g.fillStyle = "rgba(140,45,35," + (.55 * ap * (1 - .9 * k) + (i === 0 ? k : 0)) + ")"; g.beginPath(); g.arc(x, y, i === 0 ? 10 + 22 * k : 10, 0, 7); g.fill();
        }
        if (k > .9) { g.fillStyle = "rgba(212,174,106,.35)"; g.beginPath(); g.arc(540, 740, 60 + 6 * Math.sin(t * 3), 0, 7); g.fill(); }
      }
      // maldição → bênção
      const ta = document.getElementById("trocaA"), tb = document.getElementById("trocaB");
      if (ta) { const k = suave((t - d.troca) / 1); ta.style.opacity = 1 - k; tb.style.opacity = k; tb.style.transform = "scale(" + (.9 + .1 * k) + ")"; }
      // a multidão de todas as nações
      const mu = document.querySelector("canvas.multidao");
      if (visivel(mu)) {
        const g = mu.getContext("2d"); g.clearRect(0, 0, 1080, 1920);
        const cores = ["232,201,142", "214,156,108", "176,120,86", "242,226,196", "150,100,70", "200,170,120"];
        for (let i = 0; i < 200; i++) {
          const lin = Math.floor(i / 25), col = i % 25, x = 50 + col * 41 + (lin % 2) * 20 + (r(i, 1) - .5) * 14, y = 930 + lin * 46 + (r(i, 2) - .5) * 10;
          const k = suave((t - d.mult - lin * .45 - r(i, 3) * .6) / .7); if (k <= 0) continue;
          const c = cores[i % 6], s = 1 + .04 * Math.sin(t * 2 + i);
          g.fillStyle = "rgba(" + c + "," + (.85 * k) + ")";
          g.beginPath(); g.arc(x, y - 12 * s - (1 - k) * 20, 8, 0, 7); g.fill();
          g.beginPath(); g.ellipse(x, y + 10 - (1 - k) * 20, 11, 15, 0, 3.14, 6.28); g.fill();
        }
      }
    `),
  };
}
module.exports = { telas, montar };
