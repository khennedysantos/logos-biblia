/* Natal (sexta, 25/12/2026): o Sermão 38 de Gregório de Nazianzo (Constantinopla, Natal de 380), fiel ao texto, em
   português de hoje. ~3 min a 1,15x; voz do Eleven v4 pelo voz.yml. Cenas do vídeo narrado (ver ../../renderizar.cjs e
   ../comum.cjs); os instantes vêm do tempos.json. Os desenhos à mão (mapa, cidade, púlpito, campo, Belém, presentes…)
   estão em desenhos.js, com o motor de desenho da Animation Studio (motorDesenho). O grego das falas de Gregório é o
   do original (PG 36): Χριστὸς γεννᾶται, δοξάσατε… e os dois nomes da festa, Θεοφάνια e Γενέθλια (38.3). */
const fs = require("fs"), path = require("path");
const C = require("../comum.cjs");
const { verso, topo, po, tr, estrela, des } = C;
const RAIZ = path.join(__dirname, "..", "..", "..", "..", "..");

const telas = { sermao: { url: "/pais/gregorio-nazianzeno/natal/" } };

// o mapa do começo (Natural Earth do Atlas do Sola): do Danúbio ao Egito, com Constantinopla no alto
function mapa() {
  const base = JSON.parse(fs.readFileSync(path.join(RAIZ, "data", "mapa", "base.json"), "utf8")).niveis.detalhe;
  const L0 = 22.5, L1 = 37.5, A1 = 48.5, cl = Math.cos((39 * Math.PI) / 180), esc = 1080 / ((L1 - L0) * cl);
  const ponto = (lo, la) => [+((lo - L0) * cl * esc).toFixed(1), +((A1 - la) * esc).toFixed(1)];
  const dentro = ([x, y]) => x > -120 && x < 1200 && y > -120 && y < 2040;
  // linhas: só os trechos que caem na tela, sem pontos a menos de 2,5 px um do outro
  const trechos = (plano) => {
    const out = []; let atual = [];
    for (let i = 0; i < plano.length; i += 2) {
      const q = ponto(plano[i], plano[i + 1]);
      if (!dentro(q)) { if (atual.length > 1) out.push(atual); atual = []; continue; }
      const u = atual[atual.length - 1];
      if (!u || Math.hypot(q[0] - u[0], q[1] - u[1]) > 2.5) atual.push(q);
    }
    if (atual.length > 1) out.push(atual);
    return out;
  };
  const costa = base.costa.flatMap(trechos), rios = base.rios.flatMap(trechos);
  const terra = base.terra.map((pol) => {
    const anel = pol[0], pts = [];
    for (let i = 0; i < anel.length; i += 2) { const q = ponto(anel[i], anel[i + 1]), u = pts[pts.length - 1]; if (!u || Math.hypot(q[0] - u[0], q[1] - u[1]) > 2.5) pts.push(q); }
    return pts;
  }).filter((p) => p.length > 3 && p.some(dentro));
  const naTerra = ([x, y]) => terra.some((p) => { let d = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < ((p[j][0] - p[i][0]) * (y - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) d = !d; return d; });
  const ondas = [];
  for (let i = 0; ondas.length < 10 && i < 400; i++) {
    const q = [140 + ((i * 397) % 760), 1020 + ((i * 263) % 620)];
    if (!naTerra(q) && !naTerra([q[0] + 50, q[1]]) && ondas.every((o) => Math.hypot(o[0] - q[0], o[1] - q[1]) > 150)) ondas.push(q);
  }
  return { costa, rios, terra, ondas, pontos: { constantinopla: ponto(28.98, 41.01) } };
}

function montar({ tempos, tela, cartaoFinal }) {
  const B = tempos.blocos, F = (b) => tempos.frases.filter((f) => f.bloco === b);
  const ini = (b, i = 0) => { const f = F(b); return f[i] ? f[i].ini : f[f.length - 1].ini + 1.2 * (i - f.length + 1); };
  const fim = tempos.duracao + 1.6;
  // as aspas das citações ficam fora das legendas (abrem numa e fecham noutra)
  tempos.legendas.forEach((l) => { l.texto = l.texto.replace(/["“”]/g, ""); });
  const papel = des("papel", {}, "mix-blend-mode:multiply;opacity:.42;z-index:7");
  const T = (b, i, d = 0) => +(ini(b, i) + d).toFixed(2);
  return {
    css: C.CSS + `
.grk{font:400 64px/1.25 Cardo;color:#F2D9A6}
.ptl{font:600 58px/1.2 "Cormorant Garamond";color:#F4EFE4;margin-top:6px}
.ptl em{font-style:italic;font-weight:500;color:#F2D9A6}
.dupla{margin-top:54px}
.nome{font:600 92px/1.05 "Cormorant Garamond";color:#F4EFE4;margin-top:26px}
.datas{font:500 32px/1.4 Inter;color:#D4AE6A;margin-top:22px}
.col2{display:grid;grid-template-columns:1fr 1fr;width:900px;margin-top:80px;position:relative}
.col2::before{content:"";position:absolute;left:50%;top:10px;bottom:10px;width:2px;background:linear-gradient(transparent,#B08A4A,transparent)}
.pal{font:600 italic 108px/1.1 "Cormorant Garamond";color:#1D1B18}
.treme{display:inline-block}
.porq{font:500 36px/1.4 Inter;color:#454038;margin-top:20px;padding:0 20px}
.porq b{color:#8C2D23}
.sombra .frase{text-shadow:0 2px 22px rgba(10,8,6,.75)}
.seta{display:flex;align-items:center;justify-content:center;gap:16px;margin-top:40px;font:600 58px "Cormorant Garamond";color:#1D1B18}
.seta svg{width:120px;height:40px;overflow:visible}
.seta .fh{color:#8C2D23;font-style:italic}
.peca{border:1.5px solid #D8CDB6;border-radius:26px;background:#FBF8F1;padding:30px 20px 28px;text-align:center}
.peca .h{font:400 74px/1.15 Cardo;color:#8C2D23}
.peca .l{font:600 22px Inter;letter-spacing:.12em;color:#8A8274;text-transform:uppercase;margin-top:12px}
.peca b{display:block;font:600 64px/1.05 "Cormorant Garamond";margin-top:16px;color:#1D1B18}
.peca .pq{font:500 32px/1.35 Inter;color:#454038;margin-top:14px}
.par2{display:grid;grid-template-columns:1fr 1fr;gap:30px;width:920px;margin-top:60px}
.diag{position:relative;width:900px;height:600px;margin-top:40px}
.diag svg{position:absolute;inset:0;width:900px;height:600px;overflow:visible}
.no{position:absolute;left:0;right:0;font:600 96px/1 "Cormorant Garamond";color:#1D1B18}
.no.topo{top:0} .no.baixo{bottom:0}
.lado{position:absolute;top:250px;width:300px;font:500 italic 40px/1.3 "Cormorant Garamond";color:#8C2D23}
.lado.esq{left:0;text-align:right} .lado.dir{right:0;text-align:left}
.ad{display:flex;gap:22px;justify-content:center;align-items:baseline;margin-top:40px;font:600 46px "Cormorant Garamond";color:#1D1B18;white-space:nowrap}
.ad i{color:#B08A4A;font-style:normal}
.cmp{width:900px;margin-top:70px}
.cmp div{display:flex;justify-content:space-between;align-items:baseline;gap:20px;border-bottom:1.5px dashed #D8CDB6;padding:18px 0}
.cmp div:last-child{border:0}
.cmp .pq2{font:500 38px Inter;color:#6D665A} .cmp .vb{font:600 italic 44px "Cormorant Garamond";color:#6D665A}
.cmp .qm{display:block;font:700 26px Inter;letter-spacing:.18em;text-transform:uppercase;color:#8C2D23}
.cmp .pc{font:600 66px/1.05 "Cormorant Garamond";color:#1D1B18} .cmp .vb2{font:600 italic 62px "Cormorant Garamond";color:#8C2D23}
.lista{margin-top:60px;font:600 64px/1.5 "Cormorant Garamond";color:#3A362F}
.lista.l2{margin-top:0}
.pagaos{font:500 italic 40px "Cormorant Garamond";color:#6D665A;margin-top:30px}
.fome{position:absolute;left:600px;width:360px;top:1338px;text-align:center;font:700 30px Inter;letter-spacing:.14em;text-transform:uppercase;color:#8C2D23}
.logos{font:400 170px/1.1 Cardo;color:#F2D9A6}
.icl{position:absolute;width:400px;margin-left:-200px;text-align:center;font:600 46px "Cormorant Garamond";color:#1D1B18}
.lit p{font:500 50px/1.5 Inter;color:rgba(244,239,228,.85)}
.lit b{font:600 66px "Cormorant Garamond";color:#F2D9A6}
.pares{width:920px;margin-top:70px}
.pares div{display:grid;grid-template-columns:1fr 40px 1fr;align-items:center;padding:22px 0;border-bottom:1.5px solid rgba(212,174,106,.25)}
.pares div:last-child{border:0}
.pares .l{font:500 italic 54px/1.1 "Cormorant Garamond";color:#F2D9A6;text-align:right}
.pares i{font-style:normal;color:#B08A4A;font-size:22px}
.pares .r{font:600 54px/1.1 "Cormorant Garamond";color:#F4EFE4;text-align:left}
.trocas{position:relative;width:880px;height:330px;margin-top:40px}
.trocas .cab{position:absolute;top:0;width:300px;margin-left:-150px;font:700 30px Inter;letter-spacing:.2em;text-transform:uppercase;color:#D4AE6A}
.trocas .pil{position:absolute;width:424px;margin-left:-212px;padding:20px 10px;border-radius:999px;font:600 37px/1.1 "Cormorant Garamond";white-space:nowrap}
.pil.pobre{top:90px;background:rgba(244,239,228,.1);border:1.5px solid rgba(244,239,228,.4);color:#F4EFE4}
.pil.rica{top:210px;background:#F2D9A6;color:#3A2A10}
.dom{position:absolute;top:1205px;width:300px;margin-left:-150px;text-align:center}
.dom b{display:block;font:600 58px "Cormorant Garamond";color:#F2D9A6}
.dom span{display:block;font:500 30px/1.3 Inter;color:rgba(244,239,228,.85);margin-top:6px}
.dg{position:absolute;width:214px;margin-left:-107px;text-align:center;font:700 24px/1.25 Inter;letter-spacing:.05em;text-transform:uppercase;color:#6B4A1E}
.ano{font:600 190px/1 "Cormorant Garamond";color:#FAF7F0}
.verm .grk{color:#F2D9A6;font-size:58px}
.feliz{position:absolute;top:300px;left:0;right:0;text-align:center;font:600 96px "Cormorant Garamond";color:#FAF7F0;z-index:9}
.feliz em{font-style:italic;font-weight:500;color:#F2D9A6}`,
    semLegenda: [1, 2, 12, 13, 14, 15],
    cenas: [
      // 0 — o mapa: Constantinopla, Natal de 380
      { classe: "claro", ini: 0, fim: T(0, 2), html: `${des("mapa", { t0: 0, tc: 0.3, cart: true })}${papel}<div class="mold"></div><div class="centro" ${topo(318)}>
        <p class="rot e" data-t="0.1">Sermão 38 · Gregório de Nazianzo</p>
        <p class="titulo e" data-t="1.3" style="font-size:112px;margin-top:22px">Natal do ano <em>380</em></p></div>` },
      // 1 — a cidade e o arianismo
      { classe: "claro", ini: T(0, 2), fim: T(0, 5), html: `${des("cidade", { t0: T(0, 2, 0.1) })}${papel}<div class="mold"></div><div class="centro" ${topo(320)}>
        <p class="rot e" data-t="${T(0, 2, 0.1)}">Por décadas, nas igrejas da cidade</p>
        <p class="frase e" data-t="${T(0, 3)}" style="margin-top:26px">o Filho seria<br><em>uma criatura</em></p>
        <p class="sub0 e" data-t="${T(0, 4)}" style="margin-top:20px">e não Deus como o Pai</p>
        <p class="aut e" data-t="${T(0, 4, 0.5)}" style="margin-top:16px">o arianismo</p></div>` },
      // 2 — Gregório sobe ao púlpito
      { classe: "escuro", ini: T(0, 5), fim: B[1].ini, html: `${des("pulpito", { t0: T(0, 5, 0.1) })}<div class="mold"></div><div class="centro" ${topo(300)}>
        <p class="rot e" data-t="${T(0, 5, 0.2)}">Um pastor sobe ao púlpito</p>
        <p class="nome e" data-t="${T(0, 6, 0.4)}">Gregório<br>de Nazianzo</p>
        <p class="datas e" data-t="${T(0, 6, 1.2)}">c. 329–390 · bispo e teólogo da Capadócia</p></div>` },
      // 3 — as primeiras palavras, no grego e em português
      { classe: "escuro", ini: B[1].ini, fim: B[2].ini, html: `${po("244,220,170")}${estrela("st1", "top:150px;width:240px;height:240px;margin-left:-120px", B[1].ini)}<div class="mold"></div><div class="centro" ${topo(430)}>
        <p class="rot e" data-t="${B[1].ini + 0.1}">As primeiras palavras · no grego</p>
        <div class="dupla e" data-t="${T(1, 0)}"><p class="grk">Χριστὸς γεννᾶται, <span class="acende" data-t="${T(1, 1)}" data-cor="#FFF3D1">δοξάσατε</span></p>
          <p class="ptl">Cristo nasce: <span class="e" data-t="${T(1, 1)}"><em>glorifiquem-no</em></span></p></div>
        <div class="dupla e" data-t="${T(1, 2)}"><p class="grk">Χριστὸς ἐξ οὐρανῶν, <span class="acende" data-t="${T(1, 3)}" data-cor="#FFF3D1">ἀπαντήσατε</span></p>
          <p class="ptl">Cristo vem do céu: <span class="e" data-t="${T(1, 3)}"><em>saiam ao seu encontro</em></span></p></div>
        <div class="dupla e" data-t="${T(1, 4)}"><p class="grk">Χριστὸς ἐπὶ γῆς, <span class="acende" data-t="${T(1, 5)}" data-cor="#FFF3D1">ὑψώθητε</span></p>
          <p class="ptl">Cristo está na terra: <span class="e" data-t="${T(1, 5)}"><em>elevem-se</em></span></p></div></div>` },
      // 4 — com tremor e com alegria
      { classe: "claro", ini: B[2].ini, fim: B[3].ini, html: `${papel}<div class="mold"></div><div class="centro" ${topo(400)}>
        <p class="frase e" data-t="${T(2, 0)}">Cristo <em>na carne</em></p>
        <p class="sub0 e" data-t="${T(2, 1)}">alegrem-se com tremor e com alegria</p>
        <div class="col2">
          <div class="e" data-t="${T(2, 2)}"><p class="pal"><span class="treme" data-t="${T(2, 2)}">tremor</span></p><p class="porq e" data-t="${T(2, 3)}">por causa dos seus <b>pecados</b></p></div>
          <div class="e" data-t="${T(2, 4)}"><p class="pal"><span class="acende" data-t="${T(2, 4, 0.2)}">alegria</span></p><p class="porq e" data-t="${T(2, 5)}">por causa da sua <b>esperança</b></p></div>
        </div></div>` },
      // 5 — as trevas passam, a luz se faz (Is 9:2)
      { classe: "escuro sombra", ini: B[3].ini, fim: T(3, 3), html: `${des("luz", { t1: T(3, 1) })}${po("244,220,170")}<div class="mold"></div><div class="centro" ${topo(330)}>
        <p class="frase e" data-t="${T(3, 0)}">De novo as <span class="apaga" data-t="${T(3, 0)}" data-ta="${T(3, 0, 1.3)}">trevas</span> passam;</p>
        <p class="frase e" data-t="${T(3, 1)}"><em>de novo se faz a luz</em></p>
        ${verso("Isaías 9:2", `O povo que andava em trevas <mark data-t="${T(3, 2, 1.4)}">viu uma grande luz</mark>; os que habitavam em terra de sombra de morte, uma luz brilhou sobre eles.`, T(3, 2), "margin-top:70px")}</div>` },
      // 6 — um menino nos nasceu (Is 9:6); Filho de Deus, Filho do Homem
      { classe: "claro", ini: T(3, 3), fim: B[4].ini, html: `${papel}<div class="mold"></div><div class="centro" ${topo(330)}>
        ${verso("Isaías 9:6", `Porque <mark data-t="${T(3, 3, 0.3)}">um menino nos nasceu, um filho nos foi dado</mark>; e o governo está sobre seus ombros…`, T(3, 3), "margin-top:0")}
        <p class="frase e" data-t="${T(3, 5)}" style="margin-top:70px;font-size:70px">Aquele que não tem carne<br><em>se faz carne</em></p>
        <div class="seta e" data-t="${T(3, 6)}"><span class="acende" data-t="${T(3, 6, 0.1)}">Filho de Deus</span>
          <svg viewBox="0 0 120 40">${tr("M6 20 H108 M92 8 L110 20 L92 32", T(3, 6, 0.8), 0.6, "stroke-width:5")}</svg>
          <span class="fh e" data-t="${T(3, 6, 1.3)}">Filho do Homem</span></div></div>` },
      // 7 — os dois nomes da festa
      { classe: "claro", ini: B[4].ini, fim: B[5].ini, html: `${papel}<div class="mold"></div><div class="centro" ${topo(360)}>
        <p class="rot e" data-t="${T(4, 0)}">Diz Gregório</p>
        <p class="frase e" data-t="${T(4, 0, 0.3)}" style="margin-top:20px">a festa tem <em>dois nomes</em></p>
        <div class="par2">
          <div class="peca e" data-t="${T(4, 3)}"><div class="h">Θεοφάνια</div><div class="l">grego · Theophánia</div><b>Teofania</b><p class="pq e" data-t="${T(4, 4)}">Deus se manifestou</p></div>
          <div class="peca e" data-t="${T(4, 5)}"><div class="h">Γενέθλια</div><div class="l">grego · Genéthlia</div><b>Natal</b><p class="pq e" data-t="${T(4, 6)}">ele nasceu</p></div>
        </div></div>` },
      // 8 — Deus vem ao homem, o homem volta para Deus; Adão e Cristo
      { classe: "claro", ini: B[5].ini, fim: T(5, 5), html: `${papel}<div class="mold"></div><div class="centro" ${topo(300)}>
        <p class="rot e" data-t="${T(5, 0)}">É isto que celebramos hoje</p>
        <div class="diag">
          <p class="no topo e" data-t="${T(5, 0, 0.4)}">Deus</p>
          <p class="no baixo e" data-t="${T(5, 1, 0.3)}">o homem</p>
          <svg viewBox="0 0 900 600">${tr("M380 120 C300 230 300 370 380 480 M352 452 L380 486 L396 446", T(5, 1), 1, "stroke-width:6")}${tr("M520 480 C600 370 600 230 520 120 M504 154 L520 114 L548 148", T(5, 2), 1, "stroke-width:6")}</svg>
          <p class="lado esq e" data-t="${T(5, 1, 0.4)}">Deus vem<br>ao homem</p>
          <p class="lado dir e" data-t="${T(5, 2, 0.4)}">para que o homem<br>volte para Deus</p>
        </div>
        <div class="ad e" data-t="${T(5, 3)}"><span class="apaga" data-t="${T(5, 3)}" data-ta="${T(5, 4)}">em Adão, morremos</span><i>◆</i><span class="e" data-t="${T(5, 4)}"><span class="acende" data-t="${T(5, 4, 0.2)}" data-cor="#8C2D23">em Cristo, vivamos</span></span></div>
        <p class="aut e" data-t="${T(5, 4, 0.5)}" style="margin-top:20px">1 Coríntios 15:22</p></div>` },
      // 9 — onde abundou o pecado (Rm 5:20); o bocado de fruto e a paixão de Cristo
      { classe: "claro", ini: T(5, 5), fim: B[6].ini, html: `${papel}<div class="mold"></div><div class="centro" ${topo(340)}>
        ${verso("Romanos 5:20", `A Lei veio para que a transgressão aumentasse; mas <mark data-t="${T(5, 5, 0.2)}">onde o pecado aumentou</mark>, <mark data-t="${T(5, 6, 0.1)}">a graça superabundou</mark>;`, T(5, 5), "margin-top:0")}
        <div class="cmp">
          <div class="e" data-t="${T(5, 7)}"><span class="pq2">um bocado de fruto</span><span class="vb">nos condenou</span></div>
          <div class="e" data-t="${T(5, 8)}"><span><span class="qm">quanto mais</span><span class="pc">a paixão de Cristo</span></span><span class="vb2 acende" data-t="${T(5, 8, 1.2)}">nos justifica!</span></div>
        </div></div>` },
      // 10 — como guardar a festa
      { classe: "claro", ini: B[6].ini, fim: T(6, 6), html: `${papel}<div class="mold"></div><div class="centro" ${topo(360)}>
        <p class="rot e" data-t="${T(6, 0)}">Como guardar a festa</p>
        <p class="frase e" data-t="${T(6, 2)}" style="margin-top:30px">Não como o mundo,<br><span class="e" data-t="${T(6, 3)}"><em>mas acima do mundo</em></span></p>
        <div class="lista">
          <p class="e" data-t="${T(6, 4)}"><span class="risca" data-t="${T(6, 4, 0.9)}">portas enfeitadas</span></p>
          <p class="e" data-t="${T(6, 5)}"><span class="risca" data-t="${T(6, 5, 1)}">ruas cheias de danças</span></p></div>
        <p class="pagaos e" data-t="${T(6, 5, 0.9)}">assim festejavam os pagãos</p></div>` },
      // 11 — o mesmo barro
      { classe: "claro", ini: T(6, 6), fim: B[7].ini, html: `${des("barro", { ta: T(6, 6, 0.3), tb: T(6, 7), tf: T(6, 9) })}${papel}<div class="mold"></div><div class="centro" ${topo(330)}>
        <div class="lista l2">
          <p class="e" data-t="${T(6, 6)}"><span class="risca" data-t="${T(6, 6, 1.1)}">quem come mais</span></p>
          <p class="e" data-t="${T(6, 6, 0.6)}"><span class="risca" data-t="${T(6, 6, 1.9)}">quem gasta mais</span></p></div>
        <p class="frase e" data-t="${T(6, 8)}" style="margin-top:24px;font-size:68px">feitos do <em>mesmo barro</em></p></div>
        <p class="fome e" data-t="${T(6, 9)}">passam fome</p>` },
      // 12 — o Verbo, a Palavra; a história do Natal (Lc 2:10–11)
      { classe: "escuro", ini: B[7].ini, fim: B[8].ini, html: `${po("244,220,170")}<div class="mold"></div><div class="centro" ${topo(300)}>
        <p class="logos e"><span class="acende" data-t="${T(7, 0, 0.3)}">Λόγος</span></p>
        <p class="sub0 e" data-t="${T(7, 0, 0.4)}" style="margin-top:6px">o Verbo · <span class="e" data-t="${T(7, 1)}">a Palavra</span></p>
        <p class="frase e" data-t="${T(7, 2)}" style="margin-top:50px;font-size:70px">Se queremos alegria,<br><span class="e" data-t="${T(7, 3)}"><em>busquemos na Palavra</em></span></p>
        ${verso("Lucas 2:10–11", `…eis que vos dou notícias de <mark data-t="${T(7, 5, 0.8)}">grande alegria</mark>, que será para todo o povo: que hoje na cidade de Davi <mark data-t="${T(7, 5, 1.8)}">vos nasceu o Salvador</mark>, que é Cristo, o Senhor.`, T(7, 5), "margin-top:60px")}</div>` },
      // 13 — os muitos modos; a doença que piorava
      { classe: "claro", ini: B[8].ini, fim: T(8, 6), html: `${des("icones", { l: [T(8, 2), T(8, 3), T(8, 4), T(8, 4, 1)], td: T(8, 5) })}${papel}<div class="mold"></div><div class="centro" ${topo(300)}>
        <p class="rot e" data-t="${T(8, 0)}">E conta essa história</p>
        <p class="frase e" data-t="${T(8, 1)}" style="margin-top:24px;font-size:68px">Deus corrigiu o homem<br><em>de muitos modos</em></p></div>
        <p class="icl e" data-t="${T(8, 2, 0.4)}" style="left:300px;top:838px">a lei</p>
        <p class="icl e" data-t="${T(8, 3, 0.4)}" style="left:780px;top:838px">os profetas</p>
        <p class="icl e" data-t="${T(8, 4, 0.4)}" style="left:300px;top:1170px">as bênçãos</p>
        <p class="icl e" data-t="${T(8, 4, 1.4)}" style="left:780px;top:1170px">os castigos</p>` },
      // 14 — o remédio maior
      { classe: "escuro", ini: T(8, 6), fim: B[9].ini, html: `${po("244,220,170")}${estrela("st2", "top:250px", T(8, 6))}<div class="mold"></div><div class="centro" ${topo(580)}>
        <p class="frase e" data-t="${T(8, 6)}">Então veio <em>o remédio maior</em></p>
        <div class="lit" style="margin-top:30px">
          <p class="e" data-t="${T(8, 7)}">o próprio <b>Verbo de Deus</b></p>
          <p class="e" data-t="${T(8, 8)}"><b>Luz da Luz</b></p>
          <p class="e" data-t="${T(8, 9)}">a <b>imagem do Pai</b></p></div>
        <p class="grande e" data-t="${T(8, 10, 1.5)}" style="font-size:112px;margin-top:30px;color:#F2D9A6">se fez homem</p>
        <p class="sub0 e" data-t="${T(8, 11)}">em tudo, <span class="e" data-t="${T(8, 12)}"><b style="color:#F2D9A6">menos no pecado</b></span></p>
        <p class="aut e" data-t="${T(8, 12, 0.5)}">Hebreus 4:15</p></div>` },
      // 15 — que mistura nova! os paradoxos
      { classe: "escuro", ini: B[9].ini, fim: T(9, 5), html: `${po("244,220,170")}<div class="mold"></div><div class="centro" ${topo(330)}>
        <p class="frase e" data-t="${T(9, 0)}">Que mistura <em>nova!</em></p>
        <p class="frase e" data-t="${T(9, 1)}">Que união <em>estranha!</em></p>
        <div class="pares">
          <div class="e" data-t="${T(9, 2)}"><span class="l">sempre é</span><i>◆</i><span class="r e" data-t="${T(9, 2, 1.1)}">começa a ser homem</span></div>
          <div class="e" data-t="${T(9, 3)}"><span class="l">nada o pode conter</span><i>◆</i><span class="r e" data-t="${T(9, 3, 1.5)}">se deixa conter</span></div>
          <div class="e" data-t="${T(9, 4)}"><span class="l">dá riquezas</span><i>◆</i><span class="r e" data-t="${T(9, 4, 1.3)}">se faz pobre</span></div>
        </div></div>` },
      // 16 — a troca (2 Co 8:9)
      { classe: "escuro", ini: T(9, 5), fim: B[10].ini, html: `${po("244,220,170")}<div class="mold"></div><div class="centro" ${topo(330)}>
        <p class="rot e" data-t="${T(9, 5)}">A troca</p>
        <div class="trocas">
          <p class="cab e" data-t="${T(9, 5)}" style="left:222px">ele</p><p class="cab e" data-t="${T(9, 5)}" style="left:658px">eu</p>
          <div class="e" data-t="${T(9, 5, 0.1)}"><p class="pil pobre troca" data-t="${T(9, 5, 0.5)}" data-dx="-436" style="left:658px">a pobreza da minha carne</p></div>
          <div class="e" data-t="${T(9, 5, 0.1)}"><p class="pil rica troca" data-t="${T(9, 6, 0.6)}" data-dx="436" style="left:222px">a riqueza da sua divindade</p></div>
        </div>
        ${verso("2 Coríntios 8:9", `…que, <mark data-t="${T(9, 6, 1.6)}">sendo rico, por causa de vós se fez pobre</mark>; para que com a pobreza dele, vós enriquecêsseis.`, T(9, 6, 0.9), "margin-top:30px")}</div>` },
      // 17 — a imagem que não guardei
      { classe: "claro", ini: B[10].ini, fim: B[11].ini, html: `${des("selo", { t0: T(10, 0, 0.1), tq: T(10, 0, 1.8), tr: T(10, 2) })}${papel}<div class="mold"></div><div class="centro" ${topo(300)}>
        <p class="rot e" data-t="${T(10, 0)}">A imagem de Deus</p>
        <p class="frase e" data-t="${T(10, 0, 0.2)}" style="margin-top:20px;font-size:66px">Eu recebi a imagem<br><span class="e" data-t="${T(10, 0, 1.8)}"><em>e não a guardei</em></span></p></div>` },
      // 18 — o bom pastor
      { classe: "claro", ini: B[11].ini, fim: B[12].ini, html: `${des("campo", { t0: T(11, 0), t1: T(11, 1), t2: T(11, 1, 2.2), t3: T(11, 2) })}${papel}<div class="mold"></div><div class="centro" ${topo(300)}>
        <p class="rot e" data-t="${T(11, 0, 0.1)}">O bom pastor</p>
        <p class="frase e" data-t="${T(11, 0, 0.4)}" style="margin-top:20px;font-size:66px">foi buscar<br><em>a ovelha perdida</em></p>
        <p class="aut e" data-t="${T(11, 1)}" style="margin-top:14px">Lucas 15 · João 10:11</p></div>` },
      // 19 — a pequena Belém
      { classe: "escuro", ini: B[12].ini, fim: T(12, 3), html: `${des("belem", { t0: T(12, 0) })}${estrela("st3", "top:640px;width:240px;height:240px;margin-left:-120px", T(12, 1))}<div class="mold"></div><div class="centro" ${topo(300)}>
        <p class="rot e" data-t="${T(12, 0, 0.1)}">E termina chamando todos à manjedoura</p>
        <p class="frase e" data-t="${T(12, 1)}" style="margin-top:26px">Honrem a <em>pequena Belém</em></p>
        <p class="sub0 e" data-t="${T(12, 2)}" style="margin-top:18px">que nos levou de volta ao Paraíso</p></div>` },
      // 20 — os presentes dos magos
      { classe: "escuro", ini: T(12, 3), fim: T(12, 9), html: `${des("presentes", { t0: T(12, 3), te: T(12, 3, 0.1), tt: [T(12, 4), T(12, 5), T(12, 5, 0.7)] })}<div class="mold"></div><div class="centro" ${topo(300)}>
        <p class="frase e" data-t="${T(12, 3)}" style="font-size:70px">Corram com <em>a estrela</em></p>
        <p class="sub0 e" data-t="${T(12, 3, 1.6)}" style="margin-top:16px">e levem os seus presentes com os magos</p></div>
        <div class="dom e" data-t="${T(12, 4)}" style="left:220px"><b>ouro</b><span class="e" data-t="${T(12, 6)}">como a um Rei</span></div>
        <div class="dom e" data-t="${T(12, 5)}" style="left:540px"><b>incenso</b><span class="e" data-t="${T(12, 7)}">a Deus</span></div>
        <div class="dom e" data-t="${T(12, 5, 0.7)}" style="left:860px"><b>mirra</b><span class="e" data-t="${T(12, 8)}">àquele que morreu por vocês</span></div>
        <p class="aut e" data-t="${T(12, 8, 0.8)}" style="position:absolute;top:1420px;left:0;right:0;text-align:center">Mateus 2:11</p>` },
      // 21 — com os pastores e com os anjos
      { classe: "escuro", ini: T(12, 9), fim: T(13, 0, 0.8), html: `${des("pastores", { t0: T(12, 9, 0.4), t1: T(12, 11) })}<div class="mold"></div><div class="centro" ${topo(380)}>
        <p class="sub0 e" data-t="${T(12, 9)}">Com os pastores,</p>
        <p class="frase e" data-t="${T(12, 10)}" style="font-size:112px"><span class="acende" data-t="${T(12, 10, 0.1)}">glorifiquem</span></p>
        <p class="sub0 e" data-t="${T(12, 11)}" style="margin-top:40px">Com os anjos,</p>
        <p class="frase e" data-t="${T(12, 12, -0.25)}" style="font-size:112px"><span class="acende" data-t="${T(12, 12)}">cantem</span></p></div>` },
      // 22 — sigam Cristo em cada passo (entra um pouco depois da fala, para o "cantem" ficar na tela)
      { classe: "claro", ini: T(13, 0, 0.8), fim: B[14].ini, html: `${des("degraus", { t0: T(13, 0, 0.9), td: [T(13, 1), T(13, 2), T(13, 3), T(13, 3, 1.6)], tc: T(13, 3, 1.9) })}${papel}<div class="mold"></div><div class="centro" ${topo(300)}>
        <p class="frase e" data-t="${T(13, 0, 0.6)}">Sigam Cristo<br><em>em cada passo</em></p></div>
        <p class="dg e" data-t="${T(13, 1)}" style="left:217px;top:1278px">crucificados<br>com ele</p>
        <p class="dg e" data-t="${T(13, 2)}" style="left:432px;top:1128px">ressuscitar<br>com ele</p>
        <p class="dg e" data-t="${T(13, 3)}" style="left:647px;top:978px">glorificados<br>com ele</p>
        <p class="dg e" data-t="${T(13, 3, 1.6)}" style="left:862px;top:828px">reinar<br>com ele</p>
        <p class="aut e" data-t="${T(13, 3, 0.6)}" style="position:absolute;top:1462px;left:0;right:0;text-align:center">Romanos 6:8 · 2 Timóteo 2:11–12</p>` },
      // 23 — 1.646 anos depois
      { classe: "verm", ini: B[14].ini, fim: B[15].ini, html: `${po("255,236,200")}<div class="mold"></div><div class="centro" ${topo(330)}>
        <p class="ano e" data-t="${T(14, 0)}" data-a="380" data-b="2026" data-t0="${T(14, 0, 0.3)}" data-t1="${T(14, 0, 2.4)}">380</p>
        <p class="sub0 e" data-t="${T(14, 0, 1.6)}" style="color:#FAF7F0;margin-top:20px">1.646 anos depois</p>
        <p class="sub0 e" data-t="${T(14, 1)}" style="color:#FAF7F0;margin-top:70px;font-size:46px">a Igreja ainda diz o mesmo</p>
        <p class="grk e" data-t="${T(14, 2)}" style="margin-top:50px">Χριστὸς γεννᾶται, δοξάσατε</p>
        <p class="fim1 e" data-t="${T(14, 2)}" style="margin-top:20px">Cristo nasce.<br><span class="e" data-t="${T(14, 3)}"><em>Glorifiquem-no.</em></span></p></div>` },
      // 24 — o sermão no Sola
      { classe: "claro", ini: B[15].ini, fim: T(15, 3), html: `<div class="mold"></div><div class="centro" ${topo(250)}>
        <p class="rot e" data-t="${T(15, 0)}">No Sola</p></div>
        <div class="cel e" data-t="${T(15, 0, 0.2)}" style="top:330px"><div><img src="${tela("sermao")}"></div></div>
        <p class="leg-cel e" data-t="${T(15, 1)}" style="position:absolute;top:1120px;left:0;right:0;text-align:center">o sermão inteiro, traduzido</p>` },
      { classe: "verm", ini: T(15, 3), fim, html: `<p class="feliz e" data-t="${T(15, 3)}">Feliz <em>Natal</em></p>${cartaoFinal(T(15, 3, 0.4), T(15, 4), T(15, 4, 0.9))}` },
    ],
    dados: {},
    scripts: [...C.motorDesenho("paper"), { content: "window.MAPA = " + JSON.stringify(mapa()) + ";" }, { path: path.join(__dirname, "desenhos.js") }],
    atualizar: C.atualizar(`
document.querySelectorAll(".treme[data-t]").forEach((x) => {
  const on = t >= +x.dataset.t && t < +x.dataset.t + 2.6, i = Math.floor(t * 16);
  x.style.transform = on ? "translate(" + (r(i, 1) - .5) * 8 + "px," + (r(i, 2) - .5) * 6 + "px) rotate(" + (r(i, 3) - .5) * 2.4 + "deg)" : "";
});
document.querySelectorAll(".troca[data-t]").forEach((x) => { x.style.transform = "translateX(" + (+x.dataset.dx) * suave((t - +x.dataset.t) / 1.3) + "px)"; });
document.querySelectorAll(".ano[data-t0]").forEach((x) => {
  const k = Math.max(0, Math.min(1, (t - +x.dataset.t0) / (+x.dataset.t1 - +x.dataset.t0)));
  x.textContent = Math.round(+x.dataset.a + (+x.dataset.b - +x.dataset.a) * suave(k));
});`),
  };
}
module.exports = { telas, montar };
