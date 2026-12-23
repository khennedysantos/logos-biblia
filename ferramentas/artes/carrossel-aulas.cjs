// Carrossel das aulas do "Seu caminho" (8 imagens de 1080 × 1350): convite, os três passos de uma aula, as etapas prontas,
// o caminho até o avançado e o endereço. Os pedaços de aula são fotos da própria página, e as listas saem de data/escola.json.
// A fita de marcar página (a do mapa das aulas) desce a cada imagem.
// uso, com o site servido na porta 8000: node ferramentas/artes/carrossel-aulas.cjs   → ferramentas/artes/saida/aulas-1.png…
"use strict";
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
const SITE = process.env.SITE || "http://localhost:8000", SAIDA = path.join(__dirname, "saida");
const ETAPAS = JSON.parse(fs.readFileSync(path.join(__dirname, "../../data/escola.json"), "utf8")).etapas;
const [COMECAR, FUND] = ETAPAS, AULA = FUND.aulas.find((a) => a.id === "como-deus-salva");
const fonte = (f, a, p, e = "normal") => `@font-face{font-family:"${f}";font-weight:${p};font-style:${e};src:url(${SITE}/fontes/${a}.woff2)}`;
const CSS = fonte("C", "cormorant-garamond-latin-600-normal", 600) + fonte("C", "cormorant-garamond-latin-500-italic", 500, "italic") + fonte("I", "inter-latin-wght-normal", "100 900") + `
*{box-sizing:border-box;margin:0;font-variant-numeric:lining-nums!important}body{font:400 38px/1.42 I}   /* sem isso, o 1 da Cormorant parece um I */
.s{--papel:#FAF7F0;--tinta:#1D1B18;--tinta2:#454038;--rub:#8C2D23;--fita:#8C2D23;--fio:#DDD5C4;--suave:#6D665A;position:relative;width:1080px;height:1350px;overflow:hidden;
  background:var(--papel);color:var(--tinta);padding:78px 74px 70px 158px;display:flex;flex-direction:column}
.vinho{--papel:#8C2D23;--tinta:#FBF6EC;--tinta2:#F3DED6;--rub:#F2D9A0;--fita:#E3C27C;--suave:#EBC9BF}
.escuro{--papel:#171613;--tinta:#EAE4D7;--tinta2:#C5BCA9;--rub:#DC7D6F;--fita:#DC7D6F;--fio:#35312A;--suave:#9B9281}
.fita{position:absolute;left:66px;top:0;width:42px;background:var(--fita);clip-path:polygon(0 0,100% 0,100% 100%,50% calc(100% - 24px),0 100%)}
.marca{display:flex;align-items:center;gap:14px;font:600 36px C;letter-spacing:.3em;margin-bottom:46px}.marca svg{width:42px;height:42px;color:var(--rub);stroke:currentColor;fill:none;stroke-width:1.7;stroke-linecap:round}
h1{font:600 108px/.98 C;letter-spacing:-.015em}h1 em{font:italic 500 1.12em/.95 C;color:var(--rub)}
.sub{color:var(--tinta2);margin-top:22px}.pe{margin-top:auto;font-size:30px;font-weight:600;color:var(--suave)}
.peca{margin-top:40px;width:848px}.peca img{display:block;width:100%}
ol{list-style:none;padding:0;margin-top:26px}ol li{display:flex;gap:26px;align-items:baseline;font:500 34px/1.25 I;padding:11px 0;border-top:2px solid var(--fio)}ol li:first-child{border:0}ol span{font:600 38px C;color:var(--rub);width:44px;flex:none}
.et{display:flex;justify-content:space-between;align-items:baseline;gap:30px;border-top:2px solid var(--fio);flex-wrap:wrap;gap:8px 30px;padding:22px 0 24px}.et h2{font:600 62px/1 C}.et p{font-size:29px;line-height:1.35;color:var(--tinta2);width:100%}
.et b{font:600 27px I;white-space:nowrap;color:var(--rub)}.et.vem h2,.et.vem p,.et.vem b{color:var(--suave)}`;
const MARCA = '<div class="marca"><svg viewBox="0 0 24 24"><circle cx="12" cy="3.4" r="1.7" fill="currentColor" stroke="none"/><path d="M3 8c3-1.8 6-1.8 9 0c3-1.8 6-1.8 9 0v12c-3-1.8-6-1.8-9 0c-3-1.8-6-1.8-9 0z"/><path d="M12 8v12"/></svg>SOLA</div>';
const PE = '<p class="pe">solabiblia.com.br/comece</p>';
const lista = (e) => `<ol>${e.aulas.map((a, i) => `<li><span>${i + 1}</span>${a.titulo}</li>`).join("")}</ol>`;
const passo = (nome, texto, foto) => `<h1>${nome}</h1><p class="sub">${texto}</p><div class="peca"><img src="${foto}"></div>${PE}`;

(async () => {
  fs.mkdirSync(SAIDA, { recursive: true });
  const nav = await chromium.launch();
  const abrir = async (w, h, url) => {
    const c = await nav.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 3, serviceWorkers: "block", reducedMotion: "reduce" });
    await c.addInitScript(() => { localStorage.setItem("logos_convite", "9999999999999"); localStorage.setItem("logos_instalar", "9999999999999"); });
    await c.route((u) => !u.href.startsWith(SITE), (r) => r.abort());
    const p = await c.newPage(); p.setDefaultTimeout(8000);
    await p.goto(SITE + url); await p.waitForFunction(() => document.documentElement.dataset.pronto); await p.evaluate(() => document.fonts.ready);
    return p;
  };
  const b64 = (b) => "data:image/png;base64," + b.toString("base64");
  // recorta a página do começo de um elemento ao fim de outro
  const recorte = async (p, ini, fim) => {
    const r = await p.evaluate(([a, z]) => { const x = document.querySelector(a).getBoundingClientRect(), y = [...document.querySelectorAll(z)].pop().getBoundingClientRect(); return { x: x.left - 1, y: x.top - 2, width: x.width + 2, height: y.bottom - x.top + 4 }; }, [ini, fim]);
    return b64(await p.screenshot({ clip: r }));
  };
  const mapa = await abrir(390, 844, "/comece/"); await mapa.waitForSelector(".ec-agora .ec-bt");
  const celular = b64(await mapa.screenshot());
  const p = await abrir(430, 2400, `/comece/${AULA.id}/`); await p.waitForSelector("#ecSegue");
  await p.addStyleTag({ content: "#abasCel,.topo{display:none!important}.ec-pede,.ec-q *{text-wrap:balance}" });
  await p.click(".ec-abas button:nth-child(2)");
  await p.evaluate(() => { const a = document.querySelector(".ec-abas"); a.id = "pA"; [...a.parentElement.querySelectorAll(".ec-cita")].find((x) => x.offsetHeight && /justificação é um ato/.test(x.textContent)).id = "pB"; });
  const aprenda = await recorte(p, "#pA", "#pB");
  await p.click("#ecSegue"); await p.setViewportSize({ width: 508, height: 2400 });
  const n = AULA.faca.findIndex((f) => f.marcar), ativ = `.ec-ativ:nth-child(${n + 1})`;
  for (const k of AULA.faca[n].certas) await p.click(`${ativ} .ec-verso button:nth-of-type(${k + 1})`);
  const faca = await recorte(p, ativ + " .ec-pede", ativ + " .boa");
  for (const [j, f] of AULA.faca.entries()) if (f.ligar) for (const [i, [, certa]] of f.itens.entries()) await (await (await p.$$(".ec-ativ"))[j].$(`.ec-ops button[data-o="${certa}"]`)).click();
  await p.click("#ecSegue"); await p.setViewportSize({ width: 476, height: 2400 }); await p.click(`.ec-q[data-q="2"] button[data-o="${AULA.confira[2].c}"]`);
  const confira = await recorte(p, '.ec-q[data-q="2"]', '.ec-q[data-q="2"] .boa');

  const slides = [
    ["vinho", `<style>.capa h1{font-size:103px}.fone{position:absolute;left:290px;top:690px;width:540px;border-radius:78px;background:#111;padding:18px;box-shadow:0 40px 90px rgba(0,0,0,.4)}.fone img{display:block;width:100%;border-radius:62px}</style>
      <div class="capa"><h1>Quer estudar a Bíblia<br>e não sabe por onde<br><em>começar?</em></h1><p class="sub" style="font-size:42px">24 aulas de uns dez minutos, de graça.</p></div><div class="fone"><img src="${celular}"></div>`],
    ["", passo("Primeiro, <em>aprenda</em>", "Com a Bíblia e os catecismos.", aprenda)],
    ["", passo("Depois, <em>faça</em>", "Você marca, liga e escreve no próprio texto.", faca)],
    ["", passo("E então, <em>confira</em>", "Errou? A aula explica, e você tenta de novo.", confira)],
    ["", `<h1 style="font-size:92px">Etapa 1: <em>Começar</em></h1><p class="sub">Para quem está começando do zero.</p>${lista(COMECAR)}${PE}`],
    ["", `<h1 style="font-size:92px">Etapa 2: <em>Fundamentos</em></h1><p class="sub">A fé em ordem, e como ler cada tipo de livro.</p>${lista(FUND)}${PE}`],
    ["escuro", `<h1>Do iniciante<br><em>ao avançado</em></h1><p class="sub">Nosso objetivo é oferecer, de graça, o estudo bíblico mais completo possível.</p><div style="margin-top:36px">${ETAPAS.map((e) =>
      `<div class="et ${e.aulas ? "" : "vem"}"><h2>${e.titulo}</h2><b>${e.aulas ? `${e.aulas.length} aulas` : "em preparo"}</b><p>${e.para}</p></div>`).join("")}</div>${PE}`],
    ["vinho", `<div style="margin:auto 0"><h1 style="font-size:150px">Comece pela<br><em>aula 1</em></h1><p style="font:700 56px I;letter-spacing:-.01em;margin-top:56px">solabiblia.com.br/comece</p><p class="sub" style="font-size:42px">Gratuito, sem cadastro e sem anúncios.</p></div>
      <p class="pe" style="font-weight:500;font-size:36px;line-height:1.4;color:var(--tinta2)">Salve para começar quando quiser e mande para quem quer ler a Bíblia no ano que vem.</p>`]];
  const c = await nav.newContext({ viewport: { width: 1080, height: 1350 } }), q = await c.newPage();
  await q.goto(SITE + "/robots.txt");
  for (const [i, [tema, html]] of slides.entries()) {
    const fita = i === slides.length - 1 ? 1400 : Math.round(130 + i * 165);
    await q.setContent(`<!doctype html><meta charset="utf-8"><style>${CSS}</style><div class="s ${tema}"><i class="fita" style="height:${fita}px"></i>${MARCA}${html}</div>`, { waitUntil: "networkidle" });
    await q.evaluate(() => document.fonts.ready);
    const sobra = await q.evaluate(() => { const s = document.querySelector(".s"), pe = s.querySelector(".pe"), ant = pe && pe.previousElementSibling; return [s.scrollWidth - 1080, s.scrollHeight - 1350, pe ? Math.round(pe.getBoundingClientRect().top - ant.getBoundingClientRect().bottom) : null]; });
    await q.locator(".s").screenshot({ path: path.join(SAIDA, `aulas-${i + 1}.png`) });
    console.log(`aulas-${i + 1}.png  largura ${sobra[0]}  altura ${sobra[1]}  folga ${sobra[2]}`);
  }
  await nav.close();
})();
