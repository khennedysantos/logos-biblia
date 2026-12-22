/* Peças comuns dos vídeos longos (dez/2026): estilos, atalhos de HTML e as animações que se repetem (estrela, poeira,
   gotas, traços que se desenham, marca-texto, riscar, apagar, acender, contador). Nasceu do palavra-belem/cenas.cjs.

   uso no cenas.cjs:  const C = require("../comum.cjs");
     css: C.CSS + `...`,  atualizar: C.atualizar(`...código do episódio, com t e d...`)
   O atualizar vira uma function só (o renderizar.cjs a passa como texto para a página), por isso o código comum vai
   como texto: C.CODIGO roda antes do código do episódio, e os dois enxergam t (segundos) e d (os dados do episódio).

   Animações por atributo (o tempo é o do áudio original, antes de acelerar):
     <path class="traco" data-t data-d pathLength="1">   traço que se desenha em data-d segundos
     <g class="desenha" data-t>                          aparece subindo
     <mark data-t>                                       marca-texto dourado que corre
     <span class="risca" data-t>                         risco que atravessa a palavra
     <x class="apaga" data-t [data-ta]>                  esmaece e fica cinza (em data-ta, se o data-t for o da entrada)
     <x class="acende" data-t>                           ganha brilho dourado
     <span class="conta" data-t0 data-t1 data-n>         conta de 0 até n
     <svg class="estrela" id data-t0>                    estrela com raios girando (estrela(id, estilo, t0))
     <canvas class="po" data-cor="r,g,b">                poeira de luz subindo
     <canvas class="gotas">                              gotas caindo
     <canvas class="des" data-des="nome" data-p='{json}'> desenho à mão (motor da Animation Studio): window.DES[nome](g, t, p)

   Desenho à mão (dez/2026): motorDesenho() devolve os scripts do motor de desenho da skill Animation Studio (util.js e
   video/gfx.js: traço que "ferve" como animação feita à mão, aquarela, papel), para o "scripts" do montar. O motor NÃO vai
   para o repositório (a skill não traz licença): ele é procurado na máquina (~/.claude/plugins/…/skills/animation-studio,
   ou a pasta em ANIM_STUDIO). Os desenhos de cada episódio ficam num desenhos.js dele, que define window.DES. */
const verso = (ref, html, t, st = "") => `<div class="verso e" data-t="${t}" style="${st}"><p>${html}</p><span>${ref} · Bíblia Livre</span></div>`;
const calv = (txt, fonte, t, st = "") => `<div class="calv e" data-t="${t}" style="${st}"><p>“${txt}”</p><span>${fonte}</span></div>`;
const topo = (px) => `style="justify-content:flex-start;padding-top:${px}px"`;
const po = (cor) => `<canvas class="po" width="1080" height="1920" data-cor="${cor}"></canvas>`;
const gotas = `<canvas class="gotas" width="1080" height="1920"></canvas>`;
const tr = (d, t, dur = 1, st = "") => `<path class="traco" d="${d}" data-t="${t}" data-d="${dur}" pathLength="1" style="${st}"/>`;
const estrela = (id, st, t0) => `<svg id="${id}" class="estrela" data-t0="${t0}" viewBox="-100 -100 200 200" style="${st}">
    <defs><radialGradient id="${id}g"><stop offset="0" stop-color="#FFF3D1"/><stop offset=".45" stop-color="#F2D9A6"/><stop offset="1" stop-color="#D4AE6A"/></radialGradient>
      <radialGradient id="${id}h"><stop offset="0" stop-color="#F7E3B5" stop-opacity=".55"/><stop offset="1" stop-color="#F7E3B5" stop-opacity="0"/></radialGradient>
      <linearGradient id="${id}r" x1="0" y1="0" x2="0" y2="-1"><stop offset="0" stop-color="#F7E3B5" stop-opacity=".5"/><stop offset="1" stop-color="#F7E3B5" stop-opacity="0"/></linearGradient></defs>
    <circle r="70" fill="url(#${id}h)" class="halo"/>
    <g class="raios">${Array.from({ length: 12 }, (_, i) => `<path d="M-3 0 L0 -98 L3 0z" fill="url(#${id}r)" transform="rotate(${i * 30})"/>`).join("")}</g>
    <g><path d="M0-62 7-7 62 0 7 7 0 62-7 7-62 0-7-7z" fill="url(#${id}g)"/><path d="M0-30 4-4 30 0 4 4 0 30-4 4-30 0-4-4z" fill="url(#${id}g)" transform="rotate(45)"/></g></svg>`;

const CSS = `
canvas.po,canvas.gotas,canvas.tela,canvas.des{position:absolute;inset:0;width:1080px;height:1920px}
.abre{font:600 104px/1.1 "Cormorant Garamond";color:#F4EFE4}
.abre em{font-style:italic;font-weight:500;color:#D4AE6A}
.heb{font:400 150px/1.2 Cardo;direction:rtl;unicode-bidi:isolate;color:#F2D9A6}
.claro .heb{color:#8C2D23}
.sub0{font:500 40px/1.45 Inter;color:rgba(244,239,228,.82);margin-top:36px}
.claro .sub0{color:#454038}
.traco{fill:none;stroke:#8C2D23;stroke-width:7;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:1;stroke-dashoffset:1}
.escuro .traco{stroke:#D4AE6A} .verm .traco{stroke:#F2D9A6}
.frase{font:600 80px/1.12 "Cormorant Garamond"}
.frase em{font-style:italic;font-weight:500;color:#8C2D23}
.escuro .frase,.verm .frase{color:#F4EFE4}
.escuro .frase em,.verm .frase em{color:#F2D9A6}
.grande{font:600 150px/1 "Cormorant Garamond";color:#8C2D23}
.escuro .grande{color:#D4AE6A}
.cartao{width:880px;border-radius:24px;padding:36px 46px;text-align:left;margin-top:40px;background:#FBF8F1;border:1.5px solid #D8CDB6}
.cartao .r2{font:700 24px Inter;letter-spacing:.2em;text-transform:uppercase;color:#8C2D23}
.cartao p{font:500 40px/1.42 Inter;margin-top:12px;color:#3A362F}
.cartao p b{color:#8C2D23}
.escuro .cartao{background:rgba(250,247,240,.06);border-color:rgba(212,174,106,.35)}
.escuro .cartao p{color:#EDE6D8} .escuro .cartao .r2,.escuro .cartao p b{color:#D4AE6A}
.verso{width:880px;background:#FBF8F1;border:1.5px solid #D8CDB6;border-radius:22px;padding:44px 52px;text-align:left;margin-top:50px}
.verso p{font:400 50px/1.45 Cardo;color:#1D1B18}
.verso mark{color:#8C2D23;background:linear-gradient(rgba(201,168,106,.55),rgba(201,168,106,.55)) no-repeat 0 92%/0% 40%}
.verso span{display:block;margin-top:22px;font:600 24px Inter;letter-spacing:.08em;text-transform:uppercase;color:#8A8274}
.calv{width:880px;text-align:left;border-left:6px solid #B08A4A;padding:10px 0 10px 44px;margin-top:56px}
.calv p{font:400 italic 54px/1.4 Cardo}
.escuro .calv p,.verm .calv p{color:#F4EFE4}
.calv span{display:block;margin-top:20px;font:600 26px Inter;letter-spacing:.06em;color:#785C2A}
.escuro .calv span,.verm .calv span{color:#D4AE6A}
.cit{font:400 italic 66px/1.3 Cardo;max-width:900px}
.escuro .cit{color:#F4EFE4}
.aut{font:600 30px Inter;letter-spacing:.06em;color:#8A8274;margin-top:36px}
.escuro .aut{color:#D4AE6A}
.estrela{position:absolute;left:50%;width:300px;height:300px;margin-left:-150px;overflow:visible}
.leg-cel{font:600 30px Inter;color:#6D665A;margin-top:24px}
.escuro .leg-cel{color:rgba(244,239,228,.7)}
.risca{position:relative;display:inline-block}
.risca::after{content:"";position:absolute;left:-4%;top:52%;height:6px;width:calc(var(--k,0)*108%);background:#8C2D23;border-radius:3px}
.escuro .risca::after{background:#E05A48}
.duas{display:flex;gap:30px;justify-content:center;margin-top:40px;position:relative;height:900px;width:1000px}
.duas .cel{position:relative;left:auto;margin-left:0;width:470px;height:860px}
.fim1{font:600 88px/1.12 "Cormorant Garamond";color:#FAF7F0}
.fim1 em{font-style:italic;font-weight:500;color:#F2D9A6}`;

// roda antes do código de cada episódio, dentro de atualizar(t, d)
const CODIGO = `
const suave = (x) => x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(1 - x, 3);
const r = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const visivel = (el) => el && +el.closest(".s").style.opacity > 0;
document.querySelectorAll(".estrela[data-t0]").forEach((s) => {
  if (!visivel(s)) return;
  const k = suave((t - +s.dataset.t0) / 1.4);
  s.style.opacity = k; s.style.transform = "scale(" + ((.4 + .6 * k) * (1 + .035 * Math.sin(t * 2.6))) + ")";
  s.querySelector(".raios").setAttribute("transform", "rotate(" + t * 7 + ")");
  s.querySelector(".halo").setAttribute("r", 62 + 10 * Math.sin(t * 2.1));
});
document.querySelectorAll("canvas.po").forEach((c) => {
  if (!visivel(c)) return;
  const g = c.getContext("2d"); g.clearRect(0, 0, 1080, 1920);
  for (let i = 0; i < 70; i++) {
    const sp = 18 + r(i, 2) * 42, y = 1920 - ((r(i, 3) * 2000 + t * sp) % 2000) + 40, x = r(i, 1) * 1080 + Math.sin(t * .4 + i) * 24, tam = 1.4 + r(i, 4) * 3.2;
    const a = (.25 + .75 * (.5 + .5 * Math.sin(t * 2.2 + i * 1.7))) * .75, gr = g.createRadialGradient(x, y, 0, x, y, tam * 4);
    gr.addColorStop(0, "rgba(" + c.dataset.cor + "," + a + ")"); gr.addColorStop(1, "rgba(" + c.dataset.cor + ",0)");
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, tam * 4, 0, 7); g.fill();
  }
});
document.querySelectorAll("canvas.gotas").forEach((c) => {
  if (!visivel(c)) return;
  const g = c.getContext("2d"); g.clearRect(0, 0, 1080, 1920);
  for (let i = 0; i < 46; i++) {
    const sp = 90 + r(i, 2) * 120, y = ((r(i, 3) * 2100 + t * sp) % 2100) - 100, x = 60 + r(i, 1) * 960, h = 18 + r(i, 4) * 26;
    const gr = g.createLinearGradient(x, y - h, x, y);
    gr.addColorStop(0, "rgba(190,205,215,0)"); gr.addColorStop(1, "rgba(190,205,215," + (.18 + r(i, 5) * .25) + ")");
    g.fillStyle = gr; g.beginPath(); g.moveTo(x, y - h); g.quadraticCurveTo(x + 5, y - 4, x, y); g.quadraticCurveTo(x - 5, y - 4, x, y - h); g.fill();
  }
});
document.querySelectorAll(".traco[data-t]").forEach((p) => { p.style.strokeDashoffset = 1 - suave((t - +p.dataset.t) / +(p.dataset.d || 1)); });
document.querySelectorAll(".desenha[data-t]").forEach((g) => { const k = suave((t - +g.dataset.t) / 1); g.style.opacity = k; g.style.transform = "translateY(" + (1 - k) * 20 + "px)"; });
document.querySelectorAll("mark[data-t]").forEach((m) => { m.style.backgroundSize = 100 * suave((t - +m.dataset.t) / .7) + "% 40%"; });
document.querySelectorAll(".risca[data-t]").forEach((x) => { x.style.setProperty("--k", suave((t - +x.dataset.t) / .5)); });
document.querySelectorAll(".apaga[data-t]").forEach((x) => { const k = suave((t - +(x.dataset.ta || x.dataset.t)) / .8); x.style.filter = "grayscale(" + k + ")"; x.style.opacity = (x.classList.contains("e") ? +x.style.opacity : 1) * (1 - .62 * k); });
document.querySelectorAll(".acende[data-t]").forEach((x) => { const k = suave((t - +x.dataset.t) / .8); x.style.filter = "drop-shadow(0 0 " + 26 * k + "px rgba(242,217,166," + .9 * k + "))"; if (x.dataset.cor) x.style.color = k > .3 ? x.dataset.cor : ""; });
if (window.G && window.DES) document.querySelectorAll("canvas.des").forEach((c) => {
  if (!visivel(c)) return;
  const g = c.getContext("2d"); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height);
  G.setTime(t); window.DES[c.dataset.des](g, t, c._p || (c._p = JSON.parse(c.dataset.p || "{}")));
});
document.querySelectorAll(".conta[data-t0]").forEach((x) => { const k = Math.max(0, Math.min(1, (t - +x.dataset.t0) / (+x.dataset.t1 - +x.dataset.t0))); x.textContent = Math.round(+x.dataset.n * suave(k)).toLocaleString("pt-BR"); });
`;
const atualizar = (codigo) => new Function("t", "d", CODIGO + codigo);

// o motor de desenho da Animation Studio, achado na máquina (não vai para o repositório)
function motorDesenho(estilo = "paper") {
  const fs = require("fs"), path = require("path"), os = require("os");
  const achar = (dir, nivel) => {
    if (nivel < 0 || !fs.existsSync(dir)) return null;
    if (fs.existsSync(path.join(dir, "skills", "animation-studio", "engine", "video", "gfx.js"))) return path.join(dir, "skills", "animation-studio", "engine");
    for (const d of fs.readdirSync(dir, { withFileTypes: true })) if (d.isDirectory()) { const r = achar(path.join(dir, d.name), nivel - 1); if (r) return r; }
    return null;
  };
  const motor = process.env.ANIM_STUDIO || achar(path.join(os.homedir(), ".claude", "plugins"), 5);
  if (!motor) throw new Error("motor de desenho não encontrado: instale a skill Animation Studio ou aponte ANIM_STUDIO para a pasta engine dela");
  return [{ content: `globalThis.SCORE = { FORMAT: "9:16", STYLE: ${JSON.stringify(estilo)} };` },
    { path: path.join(motor, "util.js") }, { path: path.join(motor, "video", "gfx.js") }, { content: "G.initTextures();" }];
}
const des = (nome, p = {}, st = "") => `<canvas class="des" width="1080" height="1920" data-des="${nome}" data-p='${JSON.stringify(p)}' style="${st}"></canvas>`;

// um recorte do mapa do Atlas do Sola (Natural Earth, data/mapa/base.json) na tela 1080×1920: oeste/leste/norte em graus, meio = a
// latitude em que as distâncias ficam certas; ponto(lon, lat) dá o lugar na tela
function recorteMapa({ oeste: L0, leste: L1, norte: A1, meio }) {
  const fs = require("fs"), path = require("path");
  const base = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "..", "..", "..", "data", "mapa", "base.json"), "utf8")).niveis.detalhe;
  const cl = Math.cos((meio * Math.PI) / 180), esc = 1080 / ((L1 - L0) * cl);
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
  const poligonos = (lista) => lista.map((pol) => {
    const anel = pol[0], pts = [];
    for (let i = 0; i < anel.length; i += 2) { const q = ponto(anel[i], anel[i + 1]), u = pts[pts.length - 1]; if (!u || Math.hypot(q[0] - u[0], q[1] - u[1]) > 2.5) pts.push(q); }
    return pts;
  }).filter((p) => p.length > 3 && p.some(dentro));
  const terra = poligonos(base.terra), lagos = poligonos(base.lagos);
  const naTerra = ([x, y]) => terra.some((p) => { let d = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < ((p[j][0] - p[i][0]) * (y - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) d = !d; return d; });
  const ondas = [];
  for (let i = 0; ondas.length < 10 && i < 400; i++) {
    const q = [140 + ((i * 397) % 760), 1020 + ((i * 263) % 620)];
    if (!naTerra(q) && !naTerra([q[0] + 50, q[1]]) && ondas.every((o) => Math.hypot(o[0] - q[0], o[1] - q[1]) > 150)) ondas.push(q);
  }
  return { costa, rios, terra, lagos, ondas, ponto };
}

module.exports = { recorteMapa, CSS, CODIGO, atualizar, verso, calv, topo, po, gotas, tr, estrela, motorDesenho, des };
