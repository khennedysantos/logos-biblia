/* Catecismo de Heidelberg, Domingo 3 (domingo, 06/12/2026): perguntas 6 a 8 — criados bons, a queda, e o "a menos que".
   Vídeo longo (~3 min 15 s a 1,25x; a voz deste episódio saiu mais lenta que as outras): os três verbos da resposta 6
   (conhecer, amar, viver com Deus) e o que a queda fez com cada um (Gn 3:9, 3:12, 3:24), o gráfico das 129 respostas
   (a 8 é uma das mais curtas: 10 palavras em português, a 5ª menor), o dilúvio que lavou a terra e não o coração (Gn 6:5 e
   8:21) e a vida nova em Cristo (Ef 2:4-5, Cl 3:10). Cenas do vídeo narrado (ver ../../renderizar.cjs e ../comum.cjs). */
const C = require("../comum.cjs");
const { verso, calv, topo, po, tr, estrela } = C;
const fs = require("fs"), path = require("path");

const telas = {
  pergunta: { url: "/confissoes/heidelberg/8/" },
  plano: { url: "/", preparar: async (p) => {
    await p.evaluate(() => { montarPlanos("heidelberg"); alternarPainel("painelPlanos", true); });
    await p.waitForTimeout(1000);
    await p.click(".dia-cat >> nth=2");
    await p.waitForTimeout(400);
    await p.evaluate(() => document.querySelectorAll(".dia-cat")[2].scrollIntoView({ block: "start" }));
  } },
};

// tamanho (em palavras) das 129 respostas em português, para o gráfico da pergunta 8
const RESPOSTAS = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "..", "..", "..", "..", "data", "confissoes", "heidelberg.json"), "utf8"))
  .itens.map((i) => i.r.replace(/\[\d+\]/g, "").split(/\s+/).filter(Boolean).length);

function montar({ tempos, tela, cartaoFinal }) {
  const B = tempos.blocos, F = (b) => tempos.frases.filter((f) => f.bloco === b);
  const ini = (b, i = 0) => { const f = F(b); return f[i] ? f[i].ini : f[f.length - 1].ini + 1.2 * (i - f.length + 1); };
  const fim = tempos.duracao + 1.6;
  const tB = ini(8, 2) + .2;
  const barras = RESPOSTAS.map((w, i) => {
    const h = Math.min(w, 160) * 2.4, x = 10 + i * 6.9;
    return `<rect class="barra${i === 7 ? " oito" : ""}" data-t="${tB + i * .012}" x="${x}" y="${400 - h}" width="5" height="${h}" rx="1.5"/>`;
  }).join("");
  // árvore de Adão e Eva: 1 → 4 → 16 → 48
  const arvore = (() => {
    let s = "", nos = [[450, 60]];
    const niveis = [4, 16, 48], ys = [190, 320, 450];
    niveis.forEach((n, k) => {
      const novos = Array.from({ length: n }, (_, i) => [30 + (i + .5) * (840 / n), ys[k]]);
      novos.forEach(([x, y], i) => { const [px, py] = nos[Math.floor(i * nos.length / n)]; s += `<path class="ramo" data-t="${ini(6, 4) + .6 + k * .7}" d="M${px} ${py} L${x} ${y}" pathLength="1"/>`; });
      novos.forEach(([x, y]) => { s += `<circle class="gente" data-t="${ini(6, 4) + 1 + k * .7}" cx="${x}" cy="${y}" r="${[16, 12, 8][k]}"/>`; });
      nos = novos;
    });
    return s;
  })();
  const VERBOS = [["Conhecer", "M10 60 Q60 10 110 60 Q60 110 10 60Z M60 42 a18 18 0 1 0 0.1 0"], ["Amar", "M60 104 L18 62 Q0 40 20 24 Q42 8 60 32 Q78 8 100 24 Q120 40 102 62 Z"], ["Viver com ele", "M14 104 V54 L60 16 L106 54 V104 Z M48 104 V74 H72 V104"]];
  return {
    css: C.CSS + `
.pergunta-grande{font:600 104px/1.1 "Cormorant Garamond";color:#F4EFE4}
.pergunta-grande em{font-style:italic;font-weight:500;color:#D4AE6A}
.chips{display:flex;gap:22px;justify-content:center;margin-top:60px}
.chip{font:600 36px Inter;color:#F4EFE4;border:1.5px solid rgba(212,174,106,.5);border-radius:999px;padding:14px 32px}
.dom{font:700 190px/1 Inter;letter-spacing:-.03em;color:#8C2D23}
.domingos{display:grid;grid-template-columns:repeat(13,1fr);gap:14px;width:760px;margin-top:40px}
.domingos i{display:block;width:44px;height:44px;border-radius:50%;border:2.5px solid #D8CDB6}
.domingos i.feito{background:#D8CDB6} .domingos i.hoje{background:#8C2D23;border-color:#8C2D23;box-shadow:0 0 0 8px rgba(140,45,35,.15)}
.partes{display:flex;gap:14px;width:880px;margin-top:50px}
.partes div{flex:1;border-radius:16px;padding:20px 10px;background:#EDE6D8;font:700 24px Inter;letter-spacing:.14em;text-transform:uppercase;color:#8A8274}
.partes div.ag{background:#8C2D23;color:#FAF7F0}
.perg{width:900px;text-align:left;background:#FBF8F1;border:1.5px solid #D8CDB6;border-radius:24px;padding:44px 52px;margin-top:40px}
.perg .r2{font:700 26px Inter;letter-spacing:.2em;text-transform:uppercase;color:#8C2D23}
.perg .q{font:600 50px/1.25 "Cormorant Garamond";margin-top:14px;color:#1D1B18}
.perg .a{font:400 46px/1.45 Cardo;margin-top:26px;color:#2A2723}
.perg .a mark{color:#8C2D23;background:linear-gradient(rgba(201,168,106,.55),rgba(201,168,106,.55)) no-repeat 0 92%/0% 40%}
.perg .nao{font:700 58px Inter;color:#8C2D23}
.queda{width:900px;height:460px;margin-top:20px}
.queda text{font:600 34px Inter;letter-spacing:.08em;fill:#8A8274}
.queda text.ouro{fill:#B08A4A}
.verbos{display:flex;flex-direction:column;gap:30px;width:860px;margin-top:60px}
.verbo{display:flex;align-items:center;gap:40px;background:#FBF8F1;border:1.5px solid #D8CDB6;border-radius:24px;padding:30px 44px}
.verbo svg{width:110px;height:110px;flex:none} .verbo svg path{fill:none;stroke:#B08A4A;stroke-width:6;stroke-linejoin:round}
.verbo b{font:600 84px/1 "Cormorant Garamond";color:#8C2D23}
.linhas{display:flex;flex-direction:column;gap:34px;width:900px;margin-top:40px}
.lq{text-align:left;border-left:5px solid rgba(212,174,106,.6);padding:6px 0 6px 36px}
.lq .v{font:600 70px/1 "Cormorant Garamond";color:#D4AE6A}
.lq .c{font:600 44px Inter;color:#F4EFE4;margin-top:12px}
.lq .q{font:400 italic 44px/1.35 Cardo;color:rgba(244,239,228,.85);margin-top:10px}
.lq .q small{display:block;font:600 22px Inter;font-style:normal;letter-spacing:.12em;color:rgba(244,239,228,.5);margin-top:8px;text-transform:uppercase}
.espada{width:220px;height:120px;margin-top:10px}
.arv{width:900px;height:500px;margin-top:30px}
.arv .ramo{fill:none;stroke:#D8CDB6;stroke-width:2.5;stroke-dasharray:1;stroke-dashoffset:1}
.arv .gente{fill:#B08A4A}
.arv text{font:600 40px "Cormorant Garamond";fill:#1D1B18;text-anchor:middle}
.grafico{width:920px;height:470px;margin-top:20px}
.grafico .barra{fill:#D8CDB6;transform-box:fill-box;transform-origin:50% 100%}
.grafico .barra.oito{fill:#8C2D23}
.grafico text{font:600 26px Inter;fill:#8A8274}
.grafico text.oito{fill:#8C2D23;font-size:30px}
.sim{font:600 150px/1 "Cormorant Garamond";color:#F4EFE4}
.amq{font:600 italic 150px/1 "Cormorant Garamond";color:#D4AE6A;margin-top:10px}
.leopardo{width:900px;height:260px;margin-top:40px}
.leopardo circle{fill:none;stroke:#B08A4A;stroke-width:7;stroke-dasharray:10 9}
.leopardo circle.m{fill:#5C4523;stroke:none}
.tipo1{font:600 160px/1 "Cormorant Garamond";color:#C9BFAE}
.tipo2{font:600 italic 170px/1 "Cormorant Garamond";color:#8C2D23;margin-top:20px}
.verm .verso{background:rgba(250,247,240,.96)}
.volta{display:flex;gap:22px;justify-content:center;margin-top:50px}
.volta span{font:600 48px "Cormorant Garamond";color:#F4EFE4;border:1.5px solid rgba(212,174,106,.5);border-radius:999px;padding:12px 34px}
.duas .cel img{top:0}`,
    semLegenda: [14],
    cenas: [
      // 0 — a pergunta
      { classe: "escuro", ini: 0, fim: B[1].ini, html: `${po("244,220,170")}<div class="mold"></div><div class="centro">
        <p class="pergunta-grande e" data-t="0.05">Se Deus é bom,<br><em>de onde vem o mal</em><br>que existe em nós?</p>
        <p class="rot e" data-t="${ini(0, 2)}" style="margin-top:70px">Catecismo de Heidelberg · 1563</p>
        <div class="chips">${[6, 7, 8].map((n, i) => `<span class="chip e" data-t="${ini(0, 2) + 1.4 + i * .3}">Pergunta ${n}</span>`).join("")}</div></div>` },
      // 1 — Domingo 3 de 52, na parte da miséria
      { ini: B[1].ini, fim: B[2].ini, html: `<div class="mold"></div><div class="centro" ${topo(300)}>
        <p class="rot e" data-t="${B[1].ini + .05}">Domingo</p>
        <p class="dom e" data-t="${B[1].ini + .15}" style="margin-top:16px">3</p>
        <div class="domingos e" data-t="${B[1].ini + .4}">${Array.from({ length: 52 }, (_, i) => `<i class="${i < 2 ? "feito" : i === 2 ? "hoje" : ""}"></i>`).join("")}</div>
        <div class="partes e" data-t="${ini(1, 2)}"><div class="ag">Miséria</div><div>Libertação</div><div>Gratidão</div></div>
        <p class="frase e" data-t="${ini(1, 4)}" style="margin-top:60px;font-size:74px">Foi Deus que<br><em>nos fez assim?</em></p></div>` },
      // 2 — pergunta 6
      { ini: B[2].ini, fim: B[3].ini, html: `<div class="mold"></div><div class="centro" ${topo(240)}>
        <div class="perg e" data-t="${B[2].ini + .05}"><p class="r2">Pergunta 6</p>
          <p class="q e" data-t="${ini(2, 1)}">Criou Deus o homem assim mau e perverso?</p>
          <p class="a e" data-t="${ini(2, 2)}"><span class="nao">Não;</span> Deus criou o homem <mark data-t="${ini(2, 3) + 1.2}">bom</mark> e <mark data-t="${ini(2, 3) + 2}">à sua imagem</mark>, isto é, em <mark data-t="${ini(2, 4) + .4}">justiça e verdadeira santidade</mark>, para que <mark data-t="${ini(2, 5) + .8}">conhecesse</mark> corretamente a Deus, seu Criador, <mark data-t="${ini(2, 7) + .3}">o amasse</mark> de coração e <mark data-t="${ini(2, 7) + 2.3}">vivesse com ele</mark> em eterna bem-aventurança, para o louvar e glorificar.</p></div></div>` },
      // 3a — bom em grande maneira
      { classe: "escuro", ini: B[3].ini, fim: ini(3, 4), html: `${po("244,220,170")}<div class="mold"></div>${estrela("est3", "top:250px;width:220px;height:220px;margin-left:-110px", B[3].ini)}<div class="centro" ${topo(520)}>
        ${verso("Gênesis 1:27", `E criou Deus o ser humano <mark data-t="${ini(3, 1) + 1.8}">à sua imagem</mark>, à imagem de Deus o criou; macho e fêmea os criou.`, ini(3, 1) - .2, "margin-top:0")}
        ${verso("Gênesis 1:31", `E viu Deus tudo o que havia feito, e eis que era <mark data-t="${ini(3, 3) + .5}">bom em grande maneira</mark>.`, ini(3, 2), "margin-top:30px")}</div>` },
      // 3b — de que excelência caímos
      { ini: ini(3, 4), fim: B[4].ini, html: `<div class="mold"></div><div class="centro" ${topo(270)}>
        <svg class="queda" viewBox="0 0 900 460">
          <circle class="e" data-t="${ini(3, 4)}" cx="150" cy="80" r="22" fill="#B08A4A"/>
          <text class="ouro e" data-t="${ini(3, 4)}" x="190" y="92">À IMAGEM DE DEUS</text>
          ${tr("M150 80 C 260 80 300 400 420 400", ini(3, 4) + 1.5, 1.4)}
          <circle class="e" data-t="${ini(3, 4) + 2.8}" cx="420" cy="400" r="22" fill="#8C2D23"/>
          <text class="e" data-t="${ini(3, 4) + 2.8}" x="460" y="412">A QUEDA</text>
          ${tr("M440 370 C 560 300 640 180 760 120", ini(3, 5) + .3, 1.6, "stroke:#B08A4A;stroke-dasharray:.03 .025")}
          <path class="e" data-t="${ini(3, 5) + 1.8}" d="M760 120 l-46 6 l26 36z" fill="#B08A4A"/>
        </svg>
        ${calv("A imagem de Deus nos admoesta sobre de que excelência caímos, para que suscite em nós o desejo de recuperá-la.", "João Calvino, sobre Gênesis 1:27", ini(3, 4) + .3, "margin-top:30px")}</div>` },
      // 4 — os três verbos
      { ini: B[4].ini, fim: B[5].ini, html: `<div class="mold"></div><div class="centro" ${topo(300)}>
        <p class="rot e" data-t="${B[4].ini + .05}">Três verbos da resposta</p>
        <div class="verbos">${VERBOS.map(([v, d], i) => `<div class="verbo e apaga" data-t="${ini(4, 1 + i)}" data-ta="${ini(4, 5) + 1}"><svg viewBox="0 0 120 120"><path d="${d}"/></svg><b>${v}</b></div>`).join("")}</div>
        <p class="frase e" data-t="${ini(4, 4)}" style="margin-top:60px;font-size:64px">É para isso<br><em>que o homem existe</em></p></div>` },
      // 5 — o que a queda fez com cada um
      { classe: "escuro", ini: B[5].ini, fim: B[6].ini, html: `<div class="mold"></div><div class="centro" ${topo(220)}>
        <p class="rot e" data-t="${B[5].ini + .05}">O que a queda fez · Gênesis 3</p>
        <div class="linhas">
          <div class="lq e" data-t="${B[5].ini + .1}"><p class="v"><span class="risca" data-t="${ini(5, 2)}">Conhecer</span></p><p class="c e" data-t="${ini(5, 2)}">o homem se esconde</p>
            <p class="q e" data-t="${ini(5, 3)}">“Onde estás?”<small>Gênesis 3:9</small></p></div>
          <div class="lq e" data-t="${ini(5, 4)}"><p class="v"><span class="risca" data-t="${ini(5, 6)}">Amar</span></p><p class="c e" data-t="${ini(5, 6)}">no lugar do amor, a acusação</p>
            <p class="q e" data-t="${ini(5, 7)}">“A mulher que me deste por companheira me deu da árvore.”<small>Gênesis 3:12</small></p></div>
          <div class="lq e" data-t="${ini(5, 8)}"><p class="v"><span class="risca" data-t="${ini(5, 9) + .6}">Viver com ele</span></p><p class="c e" data-t="${ini(5, 9)}">lançado fora do jardim</p>
            <svg class="espada" viewBox="0 0 220 120">${tr("M20 60 H170", ini(5, 10) + .6, .8, "stroke:#E05A48")}${tr("M170 60 L205 60 M150 35 V85", ini(5, 10) + 1.3, .5, "stroke:#E05A48")}</svg>
            <p class="q e" data-t="${ini(5, 10)}" style="margin-top:0">“...para guardar o caminho da árvore da vida.”<small>Gênesis 3:24</small></p></div></div></div>` },
      // 6 — pergunta 7 e a árvore de Adão e Eva
      { ini: B[6].ini, fim: B[7].ini, html: `<div class="mold"></div><div class="centro" ${topo(230)}>
        <div class="perg e" data-t="${B[6].ini + .05}" style="margin-top:0"><p class="r2">Pergunta 7</p>
          <p class="q e" data-t="${ini(6, 1)}">De onde vem, então, essa natureza corrompida do homem?</p>
          <p class="a e" data-t="${ini(6, 4)}" style="font-size:42px">Da queda e desobediência dos nossos primeiros pais, Adão e Eva, no Paraíso, pela qual a nossa natureza ficou tão corrompida que <mark data-t="${ini(6, 7) + 2.6}">todos somos concebidos e nascidos em pecado</mark>.</p></div>
        <svg class="arv" viewBox="0 0 900 500">${arvore}<circle class="gente" data-t="${ini(6, 4) + .3}" cx="450" cy="60" r="20"/><text class="e" data-t="${ini(6, 5)}" x="450" y="26" style="font-size:34px">Adão e Eva</text></svg></div>` },
      // 7a — Paulo e Davi
      { classe: "escuro", ini: B[7].ini, fim: ini(7, 5), html: `<div class="mold"></div><div class="centro" ${topo(330)}>
        <div class="cartao e" data-t="${B[7].ini + .05}"><p class="r2">Paulo · Romanos 5:12</p><p>Por um homem o pecado entrou no mundo, e <b>pelo pecado a morte</b>.</p></div>
        <div class="cartao e" data-t="${ini(7, 3)}"><p class="r2">Davi · Salmo 51:5</p><p>Eis que em perversidade fui formado, e <b>em pecado minha mãe me concebeu</b>.</p></div></div>` },
      // 7b — não no que fazemos: no que somos
      { classe: "verm", ini: ini(7, 5), fim: B[8].ini, html: `<div class="mold"></div><div class="centro">
        <p class="fim1 e" data-t="${ini(7, 5)}">O pecado não começa<br>no que fazemos.</p>
        <p class="fim1 e" data-t="${ini(7, 6)}" style="margin-top:40px"><em>Começa no que somos.</em></p></div>` },
      // 8a — pergunta 8 e as 129 respostas
      { ini: B[8].ini, fim: ini(8, 3), html: `<div class="mold"></div><div class="centro" ${topo(230)}>
        <div class="perg e" data-t="${B[8].ini + .05}" style="margin-top:0"><p class="r2">Pergunta 8</p>
          <p class="q e" data-t="${ini(8, 1)}">Mas somos tão corrompidos que sejamos totalmente incapazes de qualquer bem e inclinados a todo mal?</p></div>
        <p class="rot e" data-t="${ini(8, 2)}" style="margin-top:50px">As 129 respostas do catecismo</p>
        <svg class="grafico" viewBox="0 0 920 470">${barras}
          <path class="e" data-t="${tB + .9}" d="M61 330 V250" stroke="#8C2D23" stroke-width="3"/>
          <text class="oito e" data-t="${tB + .9}" x="40" y="236">Resposta 8: 10 palavras</text>
          <text class="e" data-t="${tB + 1.6}" x="560" y="460">mais longa: 302 (a Lei)</text></svg></div>` },
      // 8b — Sim, a menos que
      { classe: "escuro", ini: ini(8, 3), fim: B[9].ini, html: `${po("244,220,170")}<div class="mold"></div><div class="centro">
        <p class="sim e" data-t="${ini(8, 3)}">Sim,</p>
        <p class="amq e acende" data-t="${ini(8, 4)}">a menos que</p>
        <p class="sub0 e" data-t="${ini(8, 4) + .8}" style="font-size:46px;margin-top:40px">sejamos regenerados<br>pelo Espírito de Deus.</p></div>` },
      // 9a — antes e depois do dilúvio
      { classe: "escuro", ini: B[9].ini, fim: ini(9, 5), html: `<canvas class="tela ondas" width="1080" height="1920"></canvas><div class="mold"></div><div class="centro" ${topo(260)}>
        <div class="cartao e" data-t="${B[9].ini + .05}"><p class="r2">Antes do dilúvio · Gênesis 6:5</p><p>Todo desígnio dos pensamentos do coração deles era <b>continuamente somente o mal</b>.</p></div>
        <div class="cartao e" data-t="${ini(9, 2)}"><p class="r2">Depois do dilúvio · Gênesis 8:21</p><p>O intento do coração do ser humano é <b>mau desde sua juventude</b>.</p></div></div>` },
      // 9b — as águas lavaram a terra, não o coração; o leopardo
      { classe: "escuro", ini: ini(9, 5), fim: B[10].ini, html: `<canvas class="tela ondas" width="1080" height="1920"></canvas><div class="mold"></div><div class="centro" ${topo(300)}>
        <p class="frase e" data-t="${ini(9, 5)}" style="font-size:76px">As águas lavaram a terra,<br><em>mas não o coração</em></p>
        <svg class="leopardo e" data-t="${ini(9, 7)}" viewBox="0 0 900 260">${Array.from({ length: 14 }, (_, i) => { const x = 60 + (i % 7) * 130 + (Math.floor(i / 7) % 2) * 60, y = 70 + Math.floor(i / 7) * 120; return `<circle cx="${x}" cy="${y}" r="34"/><circle class="m" cx="${x}" cy="${y}" r="13"/>`; }).join("")}</svg>
        <p class="cit e" data-t="${ini(9, 8)}" style="margin-top:20px;font-size:60px">“Pode o leopardo mudar suas manchas?”</p>
        <p class="aut e" data-t="${ini(9, 8) + .4}">Jeremias 13:23 · Bíblia Livre</p></div>` },
      // 10a — não termina no sim
      { ini: B[10].ini, fim: ini(10, 2), html: `<div class="mold"></div><div class="centro">
        <p class="rot e" data-t="${B[10].ini + .05}">O catecismo não termina no</p>
        <p class="tipo1 e apaga" data-t="${B[10].ini + .3}" data-ta="${ini(10, 1)}" style="margin-top:20px">sim</p>
        <p class="rot e" data-t="${ini(10, 1)}" style="margin-top:60px">termina no</p>
        <p class="tipo2 e acende" data-t="${ini(10, 1) + .4}">a menos que</p></div>` },
      // 10b — nascer de novo
      { ini: ini(10, 2), fim: B[11].ini, html: `<div class="mold"></div><div class="centro" ${topo(300)}>
        <p class="rot e" data-t="${ini(10, 2) + .05}">Jesus a Nicodemos</p>
        ${verso("João 3:3", `Em verdade, em verdade te digo, que aquele que <mark data-t="${ini(10, 3) + 1.5}">não voltar a nascer</mark>, não pode ver o Reino de Deus.`, ini(10, 2) + .3, "margin-top:36px")}
        ${calv("A primeira entrada no reino de Deus consiste em tornar-se um homem novo.", "João Calvino, sobre João 3:3", ini(10, 4), "margin-top:60px")}</div>` },
      // 11 — Deus nos deu vida
      { classe: "verm", ini: B[11].ini, fim: B[12].ini, html: `<canvas class="tela pulso" width="1080" height="1920"></canvas><div class="mold"></div><div class="centro" ${topo(260)}>
        <p class="frase e" data-t="${B[11].ini + .05}" style="font-size:74px">O que o homem não pode,<br><em>Deus faz.</em></p>
        <div style="height:250px"></div>
        ${verso("Efésios 2:4-5", `Mas Deus, que é <mark data-t="${ini(11, 3) + .3}">rico em misericórdia</mark>, pelo seu muito amor com que nos amou, estando nós ainda <mark data-t="${ini(11, 4) + .9}">mortos</mark> em nossas ofensas, <mark data-t="${ini(11, 5) + .2}">nos deu vida juntamente com Cristo</mark> (<mark data-t="${ini(11, 6)}">pela graça sois salvos</mark>),`, ini(11, 2), "margin-top:0")}</div>` },
      // 12 — a imagem renovada: os três verbos voltam
      { classe: "escuro", ini: B[12].ini, fim: B[13].ini, html: `${po("244,220,170")}<div class="mold"></div><div class="centro" ${topo(300)}>
        <p class="rot e" data-t="${B[12].ini + .05}">A imagem perdida em Adão</p>
        ${verso("Colossenses 3:10", `e vos revestistes do novo, que <mark data-t="${ini(12, 2) + .3}">se renova em conhecimento</mark>, <mark data-t="${ini(12, 3) + .3}">conforme a imagem daquele que o criou</mark>.`, ini(12, 1) - .3, "margin-top:36px")}
        <div class="volta">${["Conhecer", "Amar", "Viver com Deus"].map((v, i) => `<span class="e acende" data-t="${ini(12, 4 + i)}">${v}</span>`).join("")}</div>
        <p class="frase e" data-t="${ini(12, 7)}" style="margin-top:60px;font-size:80px">em Cristo,<br><em>tudo volta</em></p></div>` },
      // 13 — no Sola
      { ini: B[13].ini, fim: B[14].ini, html: `<div class="mold"></div><div class="centro" ${topo(230)}>
        <p class="rot e" data-t="${B[13].ini + .05}">No Sola</p>
        <div class="duas">
          <div><div class="cel e" data-t="${ini(13, 1)}" style="top:0"><div><img src="${tela("pergunta")}"></div></div><p class="leg-cel e" data-t="${ini(13, 1) + .3}">Cada pergunta, com as provas</p></div>
          <div><div class="cel e" data-t="${ini(13, 2)}" style="top:0"><div><img src="${tela("plano")}"></div></div><p class="leg-cel e" data-t="${ini(13, 2) + .3}">Os 52 Domingos</p></div>
        </div></div>` },
      { classe: "verm", ini: B[14].ini, fim, html: cartaoFinal(B[14].ini, ini(14, 1), ini(14, 3)) },
    ],
    dados: { vida0: B[11].ini + .5, vida: ini(11, 5), pecado: ini(6, 7) + 2.6 },
    atualizar: C.atualizar(`
      document.querySelectorAll(".barra[data-t]").forEach((b) => { b.style.transform = "scaleY(" + suave((t - +b.dataset.t) / .5) + ")"; });
      document.querySelectorAll(".ramo[data-t]").forEach((p) => { p.style.strokeDashoffset = 1 - suave((t - +p.dataset.t) / .7); });
      document.querySelectorAll(".gente[data-t]").forEach((c, i) => { const k = suave((t - +c.dataset.t) / .5), p = suave((t - d.pecado - (+c.getAttribute("cy")) / 500) / .7); c.style.opacity = k; c.style.fill = "rgb(" + Math.round(176 - 36 * p) + "," + Math.round(138 - 93 * p) + "," + Math.round(74 - 39 * p) + ")"; });
      // ondas do dilúvio subindo devagar
      document.querySelectorAll("canvas.ondas").forEach((c) => {
        if (!visivel(c)) return;
        const g = c.getContext("2d"); g.clearRect(0, 0, 1080, 1920);
        for (let k = 0; k < 4; k++) {
          const base = 1380 - k * 70 + 30 * Math.sin(t * .3);
          g.fillStyle = "rgba(" + (60 + k * 14) + "," + (86 + k * 14) + "," + (96 + k * 12) + "," + (.22 + k * .06) + ")";
          g.beginPath(); g.moveTo(0, 1920);
          for (let x = 0; x <= 1080; x += 12) g.lineTo(x, base + 22 * Math.sin(x / (120 + k * 30) + t * (1.1 + k * .3) + k));
          g.lineTo(1080, 1920); g.fill();
        }
      });
      // linha reta que ganha batimento em "nos deu vida"
      const pu = document.querySelector("canvas.pulso");
      if (visivel(pu)) {
        const g = pu.getContext("2d"); g.clearRect(0, 0, 1080, 1920);
        const xmax = 60 + 960 * suave((t - d.vida0) / 2.5), amp = suave((t - d.vida) / .8), y0 = 600;
        g.strokeStyle = "rgba(242,217,166,.95)"; g.lineWidth = 6; g.lineJoin = "round"; g.beginPath();
        for (let x = 60; x <= xmax; x += 3) {
          const f = ((x - t * 260) % 340 + 340) % 340; let y = 0;
          if (f > 150 && f < 170) y = -(f - 150) * 7; else if (f >= 170 && f < 190) y = -140 + (f - 170) * 11; else if (f >= 190 && f < 205) y = 80 - (f - 190) * 5.3;
          x === 60 ? g.moveTo(x, y0 + y * amp) : g.lineTo(x, y0 + y * amp);
        }
        g.stroke();
      }
    `),
  };
}
module.exports = { telas, montar };
