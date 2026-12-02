/* Curiosidade de quarta (02/12/2026): Belém, "casa do pão" — da morte de Raquel ao Pão da vida, com Calvino (Mq 5:2, Lc 2:7).
   Cenas do vídeo narrado (ver ../../renderizar.cjs); os instantes vêm do tempos.json. Vídeo longo (~2 min 40 s a 1,15x):
   várias cenas por bloco e gráficos que se desenham no tempo da fala, para o texto longo não cansar. */
const telas = {
  lexico: { url: "/lexico/hebraico/1035/" },
  calvino: { url: "/biblia/miqueias/5/2/", preparar: async (p) => { await p.evaluate(() => { const h = [...document.querySelectorAll("h2")].find((x) => /coment/i.test(x.textContent)); if (h) window.scrollTo(0, h.getBoundingClientRect().top + scrollY - 90); }); } },
};

function montar({ tempos, LIVRO, tela, cartaoFinal }) {
  const B = tempos.blocos, F = (b) => tempos.frases.filter((f) => f.bloco === b);
  const ini = (b, i = 0) => { const f = F(b); return f[i] ? f[i].ini : f[f.length - 1].ini + 1.2 * (i - f.length + 1); };
  const fim = tempos.duracao + 1.6;
  const verso = (ref, html, t, st = "") => `<div class="verso e" data-t="${t}" style="${st}"><p>${html}</p><span>${ref} · Bíblia Livre</span></div>`;
  const topo = (px) => `style="justify-content:flex-start;padding-top:${px}px"`;
  const po = (cor) => `<canvas class="po" width="1080" height="1920" data-cor="${cor}"></canvas>`;
  const gotas = `<canvas class="gotas" width="1080" height="1920"></canvas>`;
  // traço que se desenha: <path class="traco" data-t data-d pathLength="1">
  const tr = (d, t, dur = 1, st = "") => `<path class="traco" d="${d}" data-t="${t}" data-d="${dur}" pathLength="1" style="${st}"/>`;
  // espigas de cevada que crescem do chão
  const campo = (t, n = 26, cor = "#B08A4A") => `<svg class="campo" viewBox="0 0 1080 420" data-t="${t}">${Array.from({ length: n }, (_, i) => {
    const x = 20 + i * (1040 / (n - 1)) + ((i * 37) % 23) - 11, h = 230 + ((i * 53) % 140), inc = ((i * 29) % 17) - 8;
    return `<g class="espiga" data-i="${i}" transform="translate(${x} 420)"><g><path d="M0 0 Q${inc} ${-h / 2} ${inc * 1.6} ${-h}" stroke="${cor}" stroke-width="4" fill="none"/>
      ${Array.from({ length: 6 }, (_, k) => `<ellipse cx="${inc * 1.6 + (k % 2 ? 9 : -9)}" cy="${-h + 14 + k * 15}" rx="8" ry="15" fill="${cor}" transform="rotate(${k % 2 ? 28 : -28} ${inc * 1.6 + (k % 2 ? 9 : -9)} ${-h + 14 + k * 15})"/>`).join("")}
      <path d="M${inc * 1.6} ${-h} l0 -46" stroke="${cor}" stroke-width="2"/></g></g>`;
  }).join("")}</svg>`;
  const pessoa = (x, cls = "") => `<g class="pessoa ${cls}" transform="translate(${x} 0)"><circle cy="-118" r="26"/><path d="M-40 0 Q-40 -80 0 -84 Q40 -80 40 0z"/></g>`;
  const estrela = (id, st) => `<svg id="${id}" class="estrela" viewBox="-100 -100 200 200" style="${st}">
    <defs><radialGradient id="${id}g"><stop offset="0" stop-color="#FFF3D1"/><stop offset=".45" stop-color="#F2D9A6"/><stop offset="1" stop-color="#D4AE6A"/></radialGradient>
      <radialGradient id="${id}h"><stop offset="0" stop-color="#F7E3B5" stop-opacity=".55"/><stop offset="1" stop-color="#F7E3B5" stop-opacity="0"/></radialGradient>
      <linearGradient id="${id}r" x1="0" y1="0" x2="0" y2="-1"><stop offset="0" stop-color="#F7E3B5" stop-opacity=".5"/><stop offset="1" stop-color="#F7E3B5" stop-opacity="0"/></linearGradient></defs>
    <circle r="70" fill="url(#${id}h)" class="halo"/>
    <g class="raios">${Array.from({ length: 12 }, (_, i) => `<path d="M-3 0 L0 -98 L3 0z" fill="url(#${id}r)" transform="rotate(${i * 30})"/>`).join("")}</g>
    <g><path d="M0-62 7-7 62 0 7 7 0 62-7 7-62 0-7-7z" fill="url(#${id}g)"/><path d="M0-30 4-4 30 0 4 4 0 30-4 4-30 0-4-4z" fill="url(#${id}g)" transform="rotate(45)"/></g></svg>`;
  const belem = `<svg class="belem" viewBox="0 0 1080 260" preserveAspectRatio="none"><path fill="rgba(40,8,6,.32)" d="M0 260V170h60v-30h50v40h40v-70h30l30-30 30 30h20v90h50v-50h70v-40q40-50 80 0v40h40v60h60v-90h20l40-40 40 40h20v60h70v-30h60v70h40v-110h30v-20h30v20h30v70h70v-40h60v120z"/></svg>`;
  const pao = (cor = "#8C2D23") => `<path d="M30 120 Q20 60 80 46 Q130 30 180 46 Q240 60 230 120 Q228 134 210 134 L50 134 Q32 134 30 120z" fill="none" stroke="${cor}" stroke-width="7" stroke-linejoin="round"/>
    <path d="M92 64 l-14 40 M130 58 l-14 46 M168 64 l-14 40" stroke="${cor}" stroke-width="6" stroke-linecap="round"/>`;
  const t1 = ini(1, 2), t2 = ini(1, 3);
  return {
    css: `
canvas.po,canvas.gotas,canvas.mil{position:absolute;inset:0;width:1080px;height:1920px}
.abre{font:600 104px/1.1 "Cormorant Garamond";color:#F4EFE4}
.abre em{font-style:italic;font-weight:500;color:#D4AE6A}
.heb{font:400 150px/1.2 Cardo;direction:rtl;unicode-bidi:isolate;color:#F2D9A6}
.claro .heb{color:#8C2D23}
.sub0{font:500 40px/1.45 Inter;color:rgba(244,239,228,.82);margin-top:36px}
.par{display:grid;grid-template-columns:1fr 1fr;gap:34px;width:900px;margin-top:70px;direction:rtl}
.peca{direction:ltr;border:1.5px solid #D8CDB6;border-radius:26px;background:#FBF8F1;padding:40px 24px 36px;text-align:center}
.peca .h{font:400 96px/1 Cardo;color:#8C2D23;direction:rtl}
.peca .tl{font:600 30px Inter;letter-spacing:.1em;color:#8A8274;margin-top:20px;text-transform:uppercase}
.peca svg{width:220px;height:170px;margin-top:22px}
.peca b{display:block;font:600 74px/1 "Cormorant Garamond";margin-top:10px}
.dica{font:500 28px Inter;color:#8A8274;margin-top:40px}
.traco{fill:none;stroke:#8C2D23;stroke-width:7;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:1;stroke-dashoffset:1}
.escuro .traco{stroke:#D4AE6A}
.frase{font:600 80px/1.12 "Cormorant Garamond"}
.frase em{font-style:italic;font-weight:500;color:#8C2D23}
.escuro .frase em,.verm .frase em{color:#F2D9A6}
.grande{font:600 150px/1 "Cormorant Garamond";color:#8C2D23}
.cartao{width:880px;border-radius:24px;padding:40px 48px;text-align:left;margin-top:50px;background:#FBF8F1;border:1.5px solid #D8CDB6}
.cartao .r2{font:700 24px Inter;letter-spacing:.2em;text-transform:uppercase;color:#8C2D23}
.cartao p{font:500 40px/1.45 Inter;margin-top:14px;color:#3A362F}
.cartao p b{color:#8C2D23}
.verso{width:880px;background:#FBF8F1;border:1.5px solid #D8CDB6;border-radius:22px;padding:44px 52px;text-align:left;margin-top:50px}
.verso p{font:400 50px/1.45 Cardo;color:#1D1B18}
.verso mark{color:#8C2D23;background:linear-gradient(rgba(201,168,106,.55),rgba(201,168,106,.55)) no-repeat 0 92%/0% 40%}
.verso span{display:block;margin-top:22px;font:600 24px Inter;letter-spacing:.08em;text-transform:uppercase;color:#8A8274}
.calv{width:880px;text-align:left;border-left:6px solid #B08A4A;padding:10px 0 10px 44px;margin-top:56px}
.calv p{font:400 italic 54px/1.4 Cardo}
.calv span{display:block;margin-top:20px;font:600 26px Inter;letter-spacing:.06em;color:#785C2A}
.escuro .calv span{color:#D4AE6A}
.cit{font:400 italic 70px/1.3 Cardo;color:#F4EFE4;max-width:900px}
.aut{font:600 30px Inter;letter-spacing:.06em;color:#D4AE6A;margin-top:40px}
.campo{position:absolute;left:0;bottom:30px;width:1080px;height:420px}
.espiga > g{transform-origin:0 0}
.estrela{position:absolute;left:50%;width:300px;height:300px;margin-left:-150px;overflow:visible}
.belem{position:absolute;left:0;right:0;bottom:30px;width:1080px;height:260px}
.mapa{width:900px;height:640px;margin-top:40px}
.mapa .mar{fill:#C9D6D9;stroke:#9DB0B5;stroke-width:3}
.mapa .rio{fill:none;stroke:#9DB0B5;stroke-width:5;stroke-linecap:round}
.mapa .pt{fill:#8C2D23}
.mapa text{font:600 40px "Cormorant Garamond";fill:#1D1B18}
.mapa text.peq{font:600 24px Inter;letter-spacing:.14em;fill:#8A8274}
.mapa .rota{stroke:#8C2D23;stroke-width:6;stroke-dasharray:1;fill:none}
.familia{width:700px;height:200px;margin-top:40px}
.pessoa{fill:#8C2D23}
.pessoa.morre{fill:#8C2D23}
.arvore{width:900px;height:900px;margin-top:20px}
.arvore .no rect{fill:#FBF8F1;stroke:#D8CDB6;stroke-width:3}
.arvore .no.ouro rect{fill:#F6E4DF;stroke:#8C2D23}
.arvore .no text{font:600 50px "Cormorant Garamond";fill:#1D1B18;text-anchor:middle}
.arvore .no text.t2{font:600 22px Inter;letter-spacing:.14em;fill:#8A8274}
.arvore .traco{stroke:#B08A4A;stroke-width:5}
.coroa{width:200px;height:150px;margin-top:40px}
.contador{font:600 120px/1 "Cormorant Garamond";color:#8C2D23}
.linhaeterna{width:920px;height:300px;margin-top:40px}
.linhaeterna text{font:600 34px Inter;fill:#8A8274;letter-spacing:.06em}
.linhaeterna text.b{font:600 46px "Cormorant Garamond";fill:#8C2D23}
.manj{width:560px;height:400px;margin-top:30px}
.manj .traco{stroke:#F2D9A6}
.luzceu{position:absolute;left:0;right:0;top:0;height:1100px;pointer-events:none;opacity:0;
  background:radial-gradient(ellipse at 50% 0%,rgba(255,240,200,.55),rgba(255,240,200,0) 65%)}
.pao-luz{width:260px;height:170px;filter:drop-shadow(0 0 30px rgba(242,217,166,.0))}
.fim1{font:600 92px/1.12 "Cormorant Garamond";color:#FAF7F0}
.fim1 em{font-style:italic;font-weight:500;color:#F2D9A6}
.duas{display:flex;gap:30px;justify-content:center;margin-top:40px;position:relative;height:900px;width:1000px}
.duas .cel{position:relative;left:auto;margin-left:0;width:470px;height:860px}
.leg-cel{font:600 30px Inter;color:#6D665A;margin-top:24px}`,
    semLegenda: [13],
    cenas: [
      // 0 — gancho
      { classe: "escuro", ini: 0, fim: B[1].ini, html: `${po("244,220,170")}<div class="mold"></div>${estrela("est0", "top:290px")}<div class="centro" style="padding-top:230px">
        <p class="rot e" data-t="0.1">Curiosidade · Natal</p>
        <p class="heb e" data-t="0.4" style="margin-top:50px">בֵּית לֶחֶם</p>
        <p class="abre e" data-t="1.4" style="margin-top:30px">O nome que já contava<br><em>o Natal</em></p></div>` },
      // 1 — casa + pão
      { ini: B[1].ini, fim: ini(1, 6), html: `<div class="mold"></div><div class="centro" ${topo(300)}>
        <p class="rot e" data-t="${B[1].ini + .1}">Em hebraico</p>
        <p class="heb e" data-t="${B[1].ini + .3}" style="font-size:130px">בֵּית לֶחֶם</p>
        <p class="dica e" data-t="${B[1].ini + .8}">lê-se da direita para a esquerda</p>
        <div class="par">
          <div class="peca e" data-t="${t1}"><div class="h">בֵּית</div><div class="tl">Beit</div>
            <svg viewBox="0 0 260 200">${tr("M30 190V90L130 20L230 90V190Z", t1 + .2, 1.1)}${tr("M105 190V130H155V190", t1 + .9, .6)}</svg><b>casa</b></div>
          <div class="peca e" data-t="${t2}"><div class="h">לֶחֶם</div><div class="tl">Lechem</div>
            <svg viewBox="0 0 260 170"><g class="desenha" data-t="${t2 + .2}">${pao()}</g></svg><b>pão</b></div>
        </div></div>` },
      // 2 — casa do pão + Efrata
      { ini: ini(1, 6), fim: B[2].ini, html: `${campo(ini(1, 6) + .2)}<div class="mold"></div><div class="centro" ${topo(330)}>
        <p class="rot e" data-t="${ini(1, 6) + .05}">Belém =</p>
        <p class="grande e" data-t="${ini(1, 6) + .15}" style="margin-top:20px">casa<br><em style="font-style:italic;font-weight:500">do pão</em></p>
        <div class="cartao e" data-t="${ini(1, 7)}"><p class="r2">O outro nome: Efrata</p><p>Calvino, em Miqueias 5:2: os dois nomes falam de <b>fartura</b>, de <b>provisão</b>.</p></div></div>` },
      // 3 — Raquel
      { classe: "escuro", ini: B[2].ini, fim: B[3].ini, html: `${gotas}<div class="mold"></div><div class="centro" ${topo(360)}>
        <p class="rot e" data-t="${B[2].ini + .1}">A primeira vez que Belém aparece</p>
        <p class="frase e" data-t="${ini(2, 1)}" style="margin-top:50px;color:#F4EFE4">é com <em>lágrimas</em></p>
        <p class="cit e" data-t="${ini(2, 2) + .2}" style="margin-top:90px;font-size:62px">“Assim morreu Raquel, e foi sepultada no caminho de Efrata, a qual é Belém.”</p>
        <p class="aut e" data-t="${ini(2, 3)}">Gênesis 35:19 · Bíblia Livre</p></div>` },
      // 4 — fome: Belém → Moabe
      { ini: B[3].ini, fim: B[4].ini, html: `<div class="mold"></div><div class="centro" ${topo(270)}>
        <p class="rot e" data-t="${B[3].ini + .1}">Nos dias dos juízes</p>
        <p class="frase e" data-t="${ini(3, 2)}" style="margin-top:20px">fome na <em>casa do pão</em></p>
        <svg class="mapa e" data-t="${B[3].ini + .4}" viewBox="0 0 900 640">
          <path class="rio" d="M560 40 Q540 120 566 190"/>
          <path class="mar" d="M560 190 Q520 260 540 360 Q556 470 590 520 Q626 470 626 360 Q632 250 600 190z"/>
          <text class="peq" x="456" y="590">MAR MORTO</text>
          <circle class="pt" cx="300" cy="300" r="16"/><text x="140" y="290">Belém</text><text class="peq" x="150" y="330">JUDÁ</text>
          <circle class="pt" cx="760" cy="420" r="16"/><text x="700" y="380">Moabe</text>
          ${tr("M300 300 Q470 180 580 600 Q640 640 760 420", ini(3, 3) + .2, 2.4, "stroke-dasharray:1;")}
        </svg>
        <svg class="familia e" data-t="${ini(3, 3) + 1.2}" viewBox="-350 -150 700 160">${pessoa(-240)}${pessoa(-80, "morre m1")}${pessoa(80, "morre m2")}${pessoa(240, "morre m3")}</svg>
        <p class="leg-cel e" data-t="${ini(3, 5)}">Noemi perde o marido e os dois filhos</p></div>` },
      // 5 — cheia / vazia / cevada
      { ini: B[4].ini, fim: B[5].ini, html: `${campo(ini(4, 4) + .3, 30, "#C9A86A")}<div class="mold"></div><div class="centro" ${topo(330)}>
        <p class="rot e" data-t="${B[4].ini + .1}">Rute 1:21</p>
        <p class="cit e" data-t="${ini(4, 2)}" style="color:#1D1B18;font-size:66px;margin-top:40px">“Eu me fui <b class="cheia">cheia</b>, mas <b class="vazia">vazia</b> me fez voltar o Senhor.”</p>
        <div class="cartao e" data-t="${ini(4, 4)}"><p class="r2">Rute 1:22</p><p>Ela chega a Belém <b>no princípio da colheita das cevadas.</b></p></div>
        <p class="frase e" data-t="${ini(4, 5)}" style="margin-top:50px;font-size:70px">A casa do pão<br><em>tinha pão outra vez</em></p></div>` },
      // 6 — Rute, Boaz… Davi
      { ini: B[5].ini, fim: B[6].ini, html: `<div class="mold"></div><div class="centro" ${topo(250)}>
        <p class="rot e" data-t="${B[5].ini + .1}">Da casa vazia à família do rei</p>
        <svg class="arvore" viewBox="0 0 900 900">
          <g class="no e" data-t="${B[5].ini + .2}"><rect x="40" y="20" width="360" height="130" rx="20"/><text x="220" y="92">Rute</text><text class="t2 e" data-t="${ini(5, 1)}" x="220" y="128">A ESTRANGEIRA</text></g>
          <g class="no e" data-t="${ini(5, 2)}"><rect x="500" y="20" width="360" height="130" rx="20"/><text x="680" y="92">Boaz</text><text class="t2" x="680" y="128">O PARENTE</text></g>
          ${tr("M400 85 H500", ini(5, 4), .6)}${tr("M450 85 V230", ini(5, 4) + .4, .6)}
          <g class="no e" data-t="${ini(5, 5)}"><rect x="270" y="230" width="360" height="120" rx="20"/><text x="450" y="306">Obede</text></g>
          ${tr("M450 350 V430", ini(5, 6) - .3, .5)}
          <g class="no e" data-t="${ini(5, 6)}"><rect x="270" y="430" width="360" height="120" rx="20"/><text x="450" y="506">Jessé</text></g>
          ${tr("M450 550 V630", ini(5, 7) - .3, .5)}
          <g class="no ouro e" data-t="${ini(5, 7)}"><rect x="220" y="630" width="460" height="150" rx="20"/><text x="450" y="722" style="font-size:66px;fill:#8C2D23">Davi</text></g>
          <path class="e" data-t="${ini(5, 7) + .4}" d="M395 640 l18 -60 l30 34 l7 -44 l7 44 l30 -34 l18 60z" fill="#B08A4A"/>
        </svg>
        <p class="leg-cel e" data-t="${ini(5, 4)}" style="margin-top:-60px">Boaz resgata Noemi e Rute</p></div>` },
      // 7a — Davi ungido
      { classe: "escuro", ini: B[6].ini, fim: ini(6, 5), html: `${po("244,220,170")}<div class="mold"></div><div class="centro">
        <p class="rot e" data-t="${B[6].ini + .1}">1 Samuel 16</p>
        <p class="abre e" data-t="${B[6].ini + .2}" style="margin-top:40px">Davi,<br><em>o pastor de Belém</em></p>
        <svg class="coroa" viewBox="0 0 200 150"><path class="traco" data-t="${ini(6, 2)}" data-d="1" pathLength="1" d="M20 130 L36 40 L74 84 L100 24 L126 84 L164 40 L180 130Z"/></svg>
        <p class="sub0 e" data-t="${ini(6, 2) + .2}">é ungido rei</p></div>` },
      // 7b — Miqueias 5:2
      { ini: ini(6, 5), fim: B[7].ini, html: `<div class="mold"></div><div class="centro" ${topo(330)}>
        <p class="rot e" data-t="${ini(6, 5) + .05}">Séculos depois · Miqueias 5:2</p>
        ${verso("Miqueias 5:2", `Porém tu, Belém Efrata, ainda que sejas <mark data-t="${ini(6, 8) + .9}">pequena</mark> entre as famílias de Judá, de ti me sairá o que será <mark data-t="${ini(6, 9) + 1.1}">governador em Israel</mark>; e suas saídas são desde o princípio, <mark data-t="${ini(6, 11)}">desde os dias antigos</mark>.`, ini(6, 5) + .3)}</div>` },
      // 8 — mil homens, menor cidade, eternidade
      { ini: B[7].ini, fim: ini(7, 2), html: `<canvas class="mil" width="1080" height="1920"></canvas><div class="mold"></div><div class="centro" ${topo(300)}>
        <p class="rot e" data-t="${B[7].ini + .1}">João Calvino, sobre Miqueias 5:2</p>
        <p class="contador e" data-t="${B[7].ini + .5}" style="margin-top:30px"><span id="cont">0</span></p>
        <p class="leg-cel e" data-t="${B[7].ini + .6}" style="font-size:36px">homens: Belém mal conseguia reunir isso</p>
        <p class="frase e" data-t="${ini(7, 1)}" style="margin-top:760px;font-size:74px">A menor cidade, <em>o maior Rei</em></p></div>` },
      { ini: ini(7, 2), fim: B[8].ini, html: `<div class="mold"></div><div class="centro" ${topo(420)}>
        <p class="frase e" data-t="${ini(7, 2)}" style="font-size:72px">Esse Rei não começa<br><em>em Belém</em></p>
        <svg class="linhaeterna" viewBox="0 0 920 300">
          ${tr("M780 150 H40", ini(7, 3), 2.2)}
          <path d="M40 150 l26 -14 v28z" fill="#8C2D23" class="e" data-t="${ini(7, 3) + 2}"/>
          <circle cx="800" cy="150" r="18" fill="#8C2D23" class="e" data-t="${ini(7, 2) + .4}"/>
          <text class="b e" data-t="${ini(7, 2) + .5}" x="740" y="230">Belém</text>
          <text class="e" data-t="${ini(7, 3) + .5}" x="40" y="100">DESDE OS DIAS ANTIGOS</text>
        </svg>
        <p class="grande e" data-t="${ini(7, 4)}" style="font-size:110px;margin-top:20px">∞</p>
        <p class="frase e" data-t="${ini(7, 4)}" style="font-size:66px;margin-top:0"><em>da eternidade</em></p></div>` },
      // 9 — manjedoura
      { classe: "escuro", ini: B[8].ini, fim: B[9].ini, html: `${po("244,220,170")}<div class="luzceu"></div><div class="mold"></div>${estrela("est1", "top:240px;width:220px;height:220px;margin-left:-110px")}<div class="centro" ${topo(500)}>
        <p class="rot e" data-t="${ini(8, 1)}">Lucas 2 · na cidade de Davi</p>
        <p class="abre e" data-t="${ini(8, 2)}" style="font-size:84px;margin-top:20px">nasce <em>o Salvador</em></p>
        <svg class="manj" viewBox="0 0 560 400">
          ${tr("M60 120 H500 L440 260 H120 Z", ini(8, 4) - .4, 1.3)}
          ${tr("M120 260 L60 380 M440 260 L500 380 M170 260 L230 380 M390 260 L330 380", ini(8, 5) - .3, 1.1)}
          ${tr("M150 120 Q280 40 410 120", ini(8, 4) + .3, .9)}
        </svg>
        <p class="sub0 e" data-t="${ini(8, 4)}" style="margin-top:10px">o sinal: envolto em panos,<br>deitado numa manjedoura</p>
        <div class="calv e" data-t="${ini(8, 6)}" style="margin-top:50px"><p style="color:#F4EFE4;font-size:46px">“Quando lhe foi negada hospedagem entre os homens, foi para que o céu nos fosse aberto.”</p><span>João Calvino, sobre Lucas 2:7</span></div></div>` },
      // 10 — Raquel chora de novo
      { classe: "escuro", ini: B[9].ini, fim: B[10].ini, html: `${gotas}<div class="mold"></div><div class="centro" ${topo(380)}>
        <p class="rot e" data-t="${B[9].ini + .1}">E as lágrimas voltam</p>
        <p class="sub0 e" data-t="${ini(9, 1)}" style="font-size:44px">Herodes mata os meninos de Belém</p>
        <p class="cit e" data-t="${ini(9, 3)}" style="margin-top:70px">“Raquel chorava por seus filhos, e não quis ser consolada.”</p>
        <p class="aut e" data-t="${ini(9, 3) + .4}">Mateus 2:18 · Jeremias 31:15</p>
        <p class="frase e" data-t="${ini(9, 5)}" style="margin-top:80px;font-size:66px;color:#F4EFE4">O Pão de Deus nasce num mundo<br><em>de fome e de morte</em></p></div>` },
      // 11 — o pão vivo
      { ini: B[10].ini, fim: B[11].ini, html: `<div class="mold"></div><div class="centro" ${topo(300)}>
        <svg class="pao-luz e" id="paoLuz" data-t="${B[10].ini + .2}" viewBox="0 0 260 170">${pao()}</svg>
        <p class="rot e" data-t="${B[10].ini + .3}" style="margin-top:20px">Ele mesmo explica</p>
        ${verso("João 6:51", `<mark data-t="${ini(10, 2)}">Eu sou o pão vivo</mark>, que desceu do céu; se alguém comer deste pão, <mark data-t="${ini(10, 5)}">para sempre viverá</mark>. E o pão que eu darei é <mark data-t="${ini(10, 6) + 1.2}">minha carne</mark>, a qual darei pela vida do mundo.`, ini(10, 1))}</div>` },
      // 12 — fecho
      { classe: "verm", ini: B[11].ini, fim: B[12].ini, html: `${po("255,236,200")}${belem}<div class="mold"></div>${estrela("estF", "top:230px")}<div class="centro" style="padding-top:150px">
        <p class="fim1 e" data-t="${B[11].ini + .05}">A casa do pão<br>ficou sem pão.</p>
        <p class="fim1 e" data-t="${ini(11, 1)}" style="margin-top:36px"><em>Ali Deus pôs<br>o Pão da vida.</em></p>
        <p class="sub0 e" data-t="${ini(11, 2)}" style="color:#FAF7F0;font-size:44px;margin-top:60px">Quem chega vazio, como Noemi,<br>não volta do mesmo jeito.</p></div>` },
      // 13 — no Sola
      { ini: B[12].ini, fim: B[13].ini, html: `<div class="mold"></div><div class="centro" ${topo(230)}>
        <p class="rot e" data-t="${B[12].ini + .1}">No Sola</p>
        <div class="duas">
          <div><div class="cel e" data-t="${ini(12, 1)}" style="top:0"><div><img src="${tela("lexico")}"></div></div><p class="leg-cel e" data-t="${ini(12, 1) + .3}">Belém no original</p></div>
          <div><div class="cel e" data-t="${ini(12, 2)}" style="top:0"><div><img src="${tela("calvino")}"></div></div><p class="leg-cel e" data-t="${ini(12, 2) + .3}">Calvino em Miqueias 5</p></div>
        </div></div>` },
      { classe: "verm", ini: B[13].ini, fim, html: cartaoFinal(B[13].ini, ini(13, 1), ini(13, 3)) },
    ],
    dados: { est0: 0.2, est1: B[8].ini + .2, estF: B[11].ini, mil0: B[7].ini + .6, mil1: B[7].ini + 3.6, morre: ini(3, 6) + .2,
      cheia: ini(4, 2) + .3, vazia: ini(4, 3) + .2, ceu: ini(8, 8), paoLuz: ini(10, 2) },
    atualizar(t, d) {
      const suave = (x) => x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(1 - x, 3);
      const r = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
      const visivel = (el) => el && +el.closest(".s").style.opacity > 0;
      for (const id of ["est0", "est1", "estF"]) {
        const s = document.getElementById(id); if (!visivel(s)) continue;
        const k = suave((t - d[id]) / 1.4);
        s.style.opacity = k; s.style.transform = `scale(${(.4 + .6 * k) * (1 + .035 * Math.sin(t * 2.6))})`;
        s.querySelector(".raios").setAttribute("transform", `rotate(${t * 7})`);
        s.querySelector(".halo").setAttribute("r", 62 + 10 * Math.sin(t * 2.1));
      }
      document.querySelectorAll("canvas.po").forEach((c) => {
        if (!visivel(c)) return;
        const g = c.getContext("2d"); g.clearRect(0, 0, 1080, 1920);
        for (let i = 0; i < 70; i++) {
          const sp = 18 + r(i, 2) * 42, y = 1920 - ((r(i, 3) * 2000 + t * sp) % 2000) + 40, x = r(i, 1) * 1080 + Math.sin(t * .4 + i) * 24, tam = 1.4 + r(i, 4) * 3.2;
          const a = (.25 + .75 * (.5 + .5 * Math.sin(t * 2.2 + i * 1.7))) * .75, gr = g.createRadialGradient(x, y, 0, x, y, tam * 4);
          gr.addColorStop(0, `rgba(${c.dataset.cor},${a})`); gr.addColorStop(1, `rgba(${c.dataset.cor},0)`);
          g.fillStyle = gr; g.beginPath(); g.arc(x, y, tam * 4, 0, 7); g.fill();
        }
      });
      // lágrimas: gotas finas caindo devagar
      document.querySelectorAll("canvas.gotas").forEach((c) => {
        if (!visivel(c)) return;
        const g = c.getContext("2d"); g.clearRect(0, 0, 1080, 1920);
        for (let i = 0; i < 46; i++) {
          const sp = 90 + r(i, 2) * 120, y = ((r(i, 3) * 2100 + t * sp) % 2100) - 100, x = 60 + r(i, 1) * 960, h = 18 + r(i, 4) * 26;
          const gr = g.createLinearGradient(x, y - h, x, y);
          gr.addColorStop(0, "rgba(190,205,215,0)"); gr.addColorStop(1, `rgba(190,205,215,${.18 + r(i, 5) * .25})`);
          g.fillStyle = gr; g.beginPath(); g.moveTo(x, y - h); g.quadraticCurveTo(x + 5, y - 4, x, y); g.quadraticCurveTo(x - 5, y - 4, x, y - h); g.fill();
        }
      });
      // traços que se desenham
      document.querySelectorAll(".traco[data-t]").forEach((p) => { p.style.strokeDashoffset = 1 - suave((t - +p.dataset.t) / +(p.dataset.d || 1)); });
      document.querySelectorAll(".desenha[data-t]").forEach((g) => { const k = suave((t - +g.dataset.t) / 1); g.style.opacity = k; g.style.transform = `translateY(${(1 - k) * 20}px)`; });
      document.querySelectorAll("mark[data-t]").forEach((m) => { m.style.backgroundSize = `${100 * suave((t - +m.dataset.t) / .7)}% 40%`; });
      // espigas crescendo
      document.querySelectorAll("svg.campo").forEach((c) => {
        if (!visivel(c)) return;
        c.querySelectorAll(".espiga").forEach((e) => {
          const k = suave((t - +c.dataset.t - r(+e.dataset.i, 9) * 1.4) / 1.6), bal = Math.sin(t * 1.3 + +e.dataset.i) * 2.5 * k;
          e.firstElementChild.style.transform = `scaleY(${k}) rotate(${bal}deg)`; e.style.opacity = Math.min(1, k * 3);
        });
      });
      // a família de Noemi: três se apagam
      document.querySelectorAll(".pessoa.morre").forEach((p, i) => { const k = suave((t - d.morre - i * .35) / .8); p.style.fill = `rgba(${140 - 40 * k},${45 + 80 * k},${35 + 90 * k},${1 - .7 * k})`; });
      // cheia / vazia
      const ch = document.querySelector(".cheia"), vz = document.querySelector(".vazia");
      if (ch) { ch.style.color = suave((t - d.cheia) / .5) > 0 ? "#8C2D23" : ""; vz.style.color = suave((t - d.vazia) / .5) > 0 ? "#8A8274" : ""; vz.style.textDecoration = t > d.vazia ? "underline" : ""; }
      // mil pontinhos (os homens de Belém)
      const mil = document.querySelector("canvas.mil");
      if (visivel(mil)) {
        const g = mil.getContext("2d"); g.clearRect(0, 0, 1080, 1920);
        const k = Math.max(0, Math.min(1, (t - d.mil0) / (d.mil1 - d.mil0))), n = Math.round(1000 * suave(k));
        document.getElementById("cont").textContent = n.toLocaleString("pt-BR");
        for (let i = 0; i < n; i++) { const col = i % 40, lin = Math.floor(i / 40); g.fillStyle = "rgba(140,45,35,.7)"; g.beginPath(); g.arc(150 + col * 20, 780 + lin * 22, 6, 0, 7); g.fill(); }
      }
      // céu aberto e pão iluminado
      const lc = document.querySelector(".luzceu"); if (lc) lc.style.opacity = suave((t - d.ceu) / 1.2);
      const pl = document.getElementById("paoLuz"); if (visivel(pl)) { const k = suave((t - d.paoLuz) / 1); pl.style.filter = `drop-shadow(0 0 ${30 * k}px rgba(212,174,106,${.9 * k}))`; }
    },
  };
}
module.exports = { telas, montar };
