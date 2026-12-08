/* Série de Advento, ep. 3 (sábado, 12/12/2026): "Não será tirado o cetro de Judá" (Gênesis 49:10), com Calvino.
   Vídeo longo (~2 min 35 s a 1,15x; voz do Eleven v4 pelo voz.yml): Judá, o quarto filho; o cetro e Siló; o reino de Davi
   como "prelúdio"; a coroa derrubada (Ez 21:26-27) até Cristo; o tronco cortado de Jessé (Is 11:1); a manjedoura; os povos;
   o Leão que é o Cordeiro (Ap 5:5-6). Cenas do vídeo narrado (ver ../../renderizar.cjs e ../comum.cjs). */
const C = require("../comum.cjs");
const { verso, calv, topo, po, tr, estrela } = C;

const telas = {
  calvino: { url: "/biblia/genesis/49/10/", preparar: async (p) => { await p.evaluate(() => { const h = [...document.querySelectorAll("h2")].find((x) => /coment/i.test(x.textContent)); if (h) window.scrollTo(0, h.getBoundingClientRect().top + scrollY - 90); }); } },
  plano: { url: "/", preparar: async (p) => {
    await p.evaluate(() => { montarPlanos("advento", 3); alternarPainel("painelPlanos", true); });
    await p.waitForTimeout(1200);
    await p.evaluate(() => { const el = [...document.querySelectorAll("#painelPlanos li, #painelPlanos .dia, #painelPlanos label")].find((x) => /Gênesis 49|Gn 49/.test(x.textContent)); if (el) el.scrollIntoView({ block: "center" }); });
  } },
};

function montar({ tempos, tela, cartaoFinal }) {
  const B = tempos.blocos, F = (b) => tempos.frases.filter((f) => f.bloco === b);
  const ini = (b, i = 0) => { const f = F(b); return f[i] ? f[i].ini : f[f.length - 1].ini + 1.2 * (i - f.length + 1); };
  const fim = tempos.duracao + 1.6;
  const FILHOS = ["Rúben", "Simeão", "Levi", "Judá", "Zebulom", "Issacar", "Dã", "Gade", "Aser", "Naftali", "José", "Benjamim"];
  const coroa = (cls = "", st = "") => `<svg class="coroa ${cls}" viewBox="0 0 240 180" style="${st}"><path d="M24 160 L42 50 L88 104 L120 30 L152 104 L198 50 L216 160Z" fill="#B08A4A" stroke="#785C2A" stroke-width="5" stroke-linejoin="round"/>
    <circle cx="120" cy="120" r="12" fill="#8C2D23"/><circle cx="72" cy="128" r="8" fill="#8C2D23"/><circle cx="168" cy="128" r="8" fill="#8C2D23"/></svg>`;
  return {
    css: C.CSS + `
.filhos{display:grid;grid-template-columns:repeat(4,1fr);gap:16px;width:900px;margin-top:60px}
.filho{font:600 40px "Cormorant Garamond";color:#F4EFE4;border:1.5px solid rgba(212,174,106,.35);border-radius:16px;padding:18px 6px}
.filho b{font:inherit}
.tres{display:flex;gap:24px;justify-content:center;margin-top:50px}
.tres span{font:600 54px "Cormorant Garamond";color:#3A362F;border:1.5px solid #D8CDB6;border-radius:18px;padding:16px 34px;background:#FBF8F1}
.leao{font:600 96px/1.1 "Cormorant Garamond";color:#8C2D23;margin-top:50px}
.cetro{width:220px;height:560px;margin-top:20px}
.heb{font-size:180px}
.coroa{width:260px;height:200px;margin-top:30px}
.queda{position:relative;height:240px;width:600px;margin-top:20px}
.queda .coroa{position:absolute;left:170px;top:0;margin:0}
.lista{display:flex;flex-direction:column;gap:20px;width:860px;margin-top:40px}
.mal{display:flex;align-items:center;gap:26px;background:rgba(140,45,35,.18);border:1.5px solid rgba(224,90,72,.45);border-radius:18px;padding:22px 34px;text-align:left;font:500 42px Inter;color:#F4EFE4}
.mal b{font:700 30px Inter;color:#E05A48}
.ruina{font:600 110px/1.05 "Cormorant Garamond";color:#E05A48;margin-top:40px}
.toco{width:620px;height:520px;margin-top:10px}
.toco .broto{stroke:#5E8A3A}
.escuro .toco .broto{stroke:#9CC27A}
.sem{display:flex;gap:28px;justify-content:center;margin-top:60px}
.sem span{font:600 56px "Cormorant Garamond";color:#F4EFE4}
.manj{width:520px;height:360px;margin-top:20px}
.povos{display:flex;flex-wrap:wrap;gap:18px;justify-content:center;width:920px;margin-top:60px}
.povos span{font:600 42px Inter;border:1.5px solid #D8CDB6;background:#FBF8F1;border-radius:999px;padding:16px 34px;color:#3A362F}
.povos span.israel{background:#8C2D23;color:#FAF7F0;border-color:#8C2D23}`,
    semLegenda: [14],
    cenas: [
      // 0 — Jacó e os doze
      { classe: "escuro", ini: 0, fim: B[1].ini, html: `${po("244,220,170")}<div class="mold"></div><div class="centro" ${topo(300)}>
        <p class="rot e" data-t="0.1">Advento com Calvino · ep. 3</p>
        <p class="abre e" data-t="0.3" style="margin-top:36px">O cetro<br><em>de Judá</em></p>
        <p class="sub0 e" data-t="${ini(0, 1)}">Jacó chama os doze filhos</p>
        <div class="filhos">${FILHOS.map((f, i) => `<span class="filho e" data-t="${ini(0, 1) + .2 + i * .12}">${f === "Judá" ? `<b class="acende" data-t="${ini(0, 3)}" data-cor="#F2D9A6">Judá</b>` : f}</span>`).join("")}</div></div>` },
      // 1 — não era o primogênito; jovem leão
      { ini: B[1].ini, fim: B[2].ini, html: `<div class="mold"></div><div class="centro" ${topo(330)}>
        <p class="frase e" data-t="${B[1].ini + .05}">Judá não era<br><em>o primogênito</em></p>
        <div class="tres">${["Rúben", "Simeão", "Levi"].map((n, i) => `<span class="e apaga" data-t="${ini(1, 1) + i * .5}" data-ta="${ini(1, 3)}">${n}</span>`).join("")}</div>
        ${verso("Gênesis 49:8", `Judá, <mark data-t="${ini(1, 5)}">teus irmãos te louvarão</mark>: Tua mão estará sobre o pescoço de teus inimigos: <mark data-t="${ini(1, 6) + .4}">Os filhos de teu pai se inclinarão a ti</mark>.`, ini(1, 3))}
        <p class="leao e" data-t="${ini(1, 7)}">Jovem leão é Judá</p></div>` },
      // 2 — a promessa
      { ini: B[2].ini, fim: B[3].ini, html: `<div class="mold"></div><div class="centro" ${topo(430)}>
        <p class="rot e" data-t="${B[2].ini + .1}">A promessa</p>
        ${verso("Gênesis 49:10", `<mark data-t="${ini(2, 1) + .3}">Não será tirado o cetro de Judá</mark>, E o legislador dentre seus pés, <mark data-t="${ini(2, 3) + .2}">Até que venha Siló</mark>; E a ele <mark data-t="${ini(2, 4) + .5}">se congregarão os povos</mark>.`, B[2].ini + .4)}</div>` },
      // 3 — o cetro e Siló
      { ini: B[3].ini, fim: B[4].ini, html: `<div class="mold"></div><div class="centro" ${topo(250)}>
        <p class="rot e" data-t="${B[3].ini + .1}">O cetro</p>
        <p class="sub0 e" data-t="${B[3].ini + .3}">o bastão do rei</p>
        <svg class="cetro" viewBox="0 0 220 560">${tr("M110 120 V540", B[3].ini + .4, 1)}${tr("M110 20 L150 70 L110 120 L70 70Z", B[3].ini + 1.1, .7)}${tr("M80 200 H140", B[3].ini + 1.6, .4)}</svg>
        <p class="heb e" data-t="${ini(3, 3)}" style="margin-top:-20px">שִׁילֹה</p>
        <p class="frase e" data-t="${ini(3, 3) + .3}" style="margin-top:0">Siló</p></div>` },
      // 4 — Calvino: o Messias é aqui prometido
      { classe: "escuro", ini: B[4].ini, fim: B[5].ini, html: `${po("244,220,170")}<div class="mold"></div><div class="centro" ${topo(500)}>
        <p class="rot e" data-t="${B[4].ini + .05}">João Calvino</p>
        ${calv("É certo que o Messias, que haveria de surgir da tribo de Judá, é aqui prometido.", "Calvino, sobre Gênesis 49:10", B[4].ini + .3)}</div>` },
      // 5 — Davi: prelúdio
      { ini: B[5].ini, fim: B[6].ini, html: `<div class="mold"></div><div class="centro" ${topo(300)}>
        <p class="rot e" data-t="${B[5].ini + .05}">Séculos depois</p>
        ${coroa("e", "margin-top:30px")}
        <p class="frase e" data-t="${ini(5, 2)}" style="margin-top:20px">Davi, <em>da tribo de Judá</em></p>
        ${calv("O reino que teve início com Davi foi uma espécie de prelúdio e representação sombria daquela graça maior.", "Calvino, sobre Gênesis 49:10", ini(5, 5))}</div>` },
      // 6a — a história parece contradizer Jacó
      { classe: "escuro", ini: B[6].ini, fim: ini(6, 4), html: `<div class="mold"></div><div class="centro" ${topo(360)}>
        <p class="frase e" data-t="${B[6].ini + .05}">A história parece<br><em>contradizer Jacó</em></p>
        <div class="lista">
          <div class="mal e" data-t="${ini(6, 1)}"><b>930 a.C.</b> O reino se divide</div>
          <div class="mal e" data-t="${ini(6, 2)}"><b>2 Reis</b> Os reis de Judá são infiéis</div>
          <div class="mal e" data-t="${ini(6, 3)}"><b>586 a.C.</b> Babilônia destrói Jerusalém</div></div></div>` },
      // 6b — Ezequiel 21
      { classe: "escuro", ini: ini(6, 4), fim: B[7].ini, html: `<div class="mold"></div><div class="centro" ${topo(330)}>
        <p class="rot e" data-t="${ini(6, 4) + .05}">Ezequiel 21:26-27</p>
        <p class="cit e" data-t="${ini(6, 5)}" style="margin-top:40px">“Tira o turbante, tira a coroa.”</p>
        <div class="queda">${coroa("caindo")}</div>
        <p class="ruina e" data-t="${ini(6, 7)}" style="margin-top:110px">Ruína! Ruína!<br>Ruína a farei</p>
        <p class="cit e" data-t="${ini(6, 10)}" style="margin-top:40px;font-size:54px">“…até que venha <b style="color:#F2D9A6">aquele a quem lhe pertence por direito</b>, e a ele a darei.”</p></div>` },
      // 7 — Calvino: a coroa derrubada até Cristo
      { classe: "escuro", ini: B[7].ini, fim: B[8].ini, html: `${po("244,220,170")}<div class="mold"></div><div class="centro" ${topo(300)}>
        <div class="queda">${coroa("volta")}</div>
        ${calv("A coroa foi derrubada não por um só dia, nem de uma só cabeça, mas por longo tempo e de vários modos, até que Deus a colocou sobre Cristo, seu próprio rei legítimo.", "Calvino, sobre Gênesis 49:10", B[7].ini + .2)}</div>` },
      // 8 — o tronco cortado de Jessé
      { ini: B[8].ini, fim: B[9].ini, html: `<div class="mold"></div><div class="centro" ${topo(220)}>
        <p class="rot e" data-t="${B[8].ini + .05}">Isaías 11:1</p>
        <svg class="toco" viewBox="0 0 620 520">
          ${tr("M200 300 Q310 270 420 300 Q310 330 200 300 M250 300 Q310 288 370 300 Q310 312 250 300 M200 300 Q205 420 185 500 M420 300 Q415 420 435 500 M185 500 Q150 498 118 512 M435 500 Q470 498 502 512 M70 512 H550", B[8].ini + .3, 1.8)}
          <path class="traco broto" data-t="${ini(8, 1) + .6}" data-d="1.6" pathLength="1" d="M310 300 Q300 210 330 140 Q350 90 340 40 M330 140 Q380 120 410 80 M318 210 Q270 190 250 150"/>
        </svg>
        <p class="cit e" data-t="${ini(8, 1)}" style="color:#1D1B18;font-size:56px;margin-top:10px">“E uma vara brotará do tronco cortado de Jessé.”</p>
        ${calv("O Messias estava para proceder da cabana rústica de um homem privado, e não de um palácio suntuoso.", "Calvino, sobre Gênesis 49:10", ini(8, 6), "margin-top:40px")}</div>` },
      // 9 — a manjedoura: sem trono, sem coroa, sem palácio
      { classe: "escuro", ini: B[9].ini, fim: B[10].ini, html: `${po("244,220,170")}<div class="mold"></div>${estrela("est1", "top:260px;width:200px;height:200px;margin-left:-100px", B[9].ini)}<div class="centro" ${topo(500)}>
        <p class="frase e" data-t="${ini(9, 1)}">O Rei de Judá<br><em>numa manjedoura</em></p>
        <svg class="manj" viewBox="0 0 560 400">
          ${tr("M60 120 H500 L440 260 H120 Z", ini(9, 1) + .3, 1.3)}
          ${tr("M120 260 L60 380 M440 260 L500 380 M170 260 L230 380 M390 260 L330 380", ini(9, 2), 1.1)}
          ${tr("M150 120 Q280 40 410 120", ini(9, 2) + .4, .9)}</svg>
        <p class="sub0 e" data-t="${ini(9, 2)}">em Belém, a cidade de Davi</p>
        <div class="sem">${["sem trono", "sem coroa", "sem palácio"].map((s, i) => `<span class="e" data-t="${ini(9, 5 + i)}">${s}</span>`).join("")}</div></div>` },
      // 10 — a ele se congregarão os povos
      { ini: B[10].ini, fim: B[11].ini, html: `<div class="mold"></div><div class="centro" ${topo(380)}>
        <p class="rot e" data-t="${B[10].ini + .05}">A última parte da promessa</p>
        <p class="frase e" data-t="${ini(10, 1)}" style="margin-top:20px">“a ele se congregarão<br><em>os povos</em>”</p>
        <div class="povos"><span class="e israel" data-t="${ini(10, 2)}">Israel</span>${["Egito", "Etiópia", "Grécia", "Roma", "Índia", "Brasil", "todas as nações"].map((p, i) => `<span class="e" data-t="${ini(10, 3) + i * .25}">${p}</span>`).join("")}</div></div>` },
      // 11 — o Leão da tribo de Judá
      { classe: "escuro", ini: B[11].ini, fim: B[12].ini, html: `${po("244,220,170")}<div class="mold"></div><div class="centro" ${topo(420)}>
        <p class="rot e" data-t="${B[11].ini + .05}">No fim da Bíblia · Apocalipse 5:5</p>
        <p class="sub0 e" data-t="${ini(11, 1)}">ninguém pode abrir o livro</p>
        <p class="cit e" data-t="${ini(11, 3)}" style="margin-top:60px">“Não chores; eis que <b class="acende" data-t="${ini(11, 4) + .3}" style="color:#F2D9A6">o Leão da tribo de Judá</b>, a raiz de Davi, venceu.”</p></div>` },
      // 12 — fecho: o Leão é o Cordeiro
      { classe: "verm", ini: B[12].ini, fim: B[13].ini, html: `${po("255,236,200")}<div class="mold"></div>${estrela("estF", "top:250px;width:220px;height:220px;margin-left:-110px", B[12].ini)}<div class="centro" ${topo(560)}>
        <p class="fim1 e" data-t="${B[12].ini + .05}">O leão que Jacó viu<br><em>é o Cordeiro que foi morto.</em></p>
        <p class="sub0 e" data-t="${ini(12, 1)}" style="color:#FAF7F0;font-size:46px;margin-top:60px">E o cetro que nunca foi tirado<br>está nas mãos dele para sempre.</p></div>` },
      // 13 — no Sola
      { ini: B[13].ini, fim: B[14].ini, html: `<div class="mold"></div><div class="centro" ${topo(230)}>
        <p class="rot e" data-t="${B[13].ini + .05}">No Sola</p>
        <div class="duas">
          <div><div class="cel e" data-t="${ini(13, 1)}" style="top:0"><div><img src="${tela("plano")}"></div></div><p class="leg-cel e" data-t="${ini(13, 1) + .3}">Advento com Calvino</p></div>
          <div><div class="cel e" data-t="${ini(13, 1) + 1.6}" style="top:0"><div><img src="${tela("calvino")}"></div></div><p class="leg-cel e" data-t="${ini(13, 1) + 1.9}">Calvino em Gênesis 49</p></div>
        </div></div>` },
      { classe: "verm", ini: B[14].ini, fim, html: cartaoFinal(B[14].ini, ini(14, 1), ini(14, 3)) },
    ],
    dados: { cai0: ini(6, 6), volta0: ini(7, 3) },
    atualizar: C.atualizar(`
      // a coroa cai em Ezequiel e volta, no Calvino, sobre Cristo
      document.querySelectorAll(".coroa.caindo").forEach((c) => { const k = suave((t - d.cai0) / 1.2); c.style.transform = "translateY(" + 110 * k + "px) rotate(" + 38 * k + "deg)"; c.style.opacity = 1 - k; });
      document.querySelectorAll(".coroa.volta").forEach((c) => { const k = suave((t - d.volta0) / 1.4); c.style.transform = "translateY(" + 170 * (1 - k) + "px) rotate(" + 38 * (1 - k) + "deg)"; c.style.opacity = .5 + .5 * k; c.style.filter = "drop-shadow(0 0 " + 30 * k + "px rgba(242,217,166," + .8 * k + "))"; });
    `),
  };
}
module.exports = { telas, montar };
