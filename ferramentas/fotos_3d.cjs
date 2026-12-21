/* Fotos das cenas em 3D (/3d/): a capa que aparece enquanto a cena carrega (1600×900), o cartão de /3d/ e a
   imagem de compartilhar, com o título (1200×630), gravadas em cenas/img/. Rode depois de mudar o visual de uma cena, com o site servido em localhost:8000:
     python3 -m http.server 8000 &  python3 ferramentas/gerar_paginas.py && node ferramentas/fotos_3d.cjs [cena] */
const { chromium } = require("playwright");
const path = require("path"), fs = require("fs");
const SITE = process.env.SITE || "http://localhost:8000", SAIDA = path.resolve(__dirname, "..", "cenas", "img");
// a imagem de compartilhar: posição da câmera, para onde olha e o título
const CENAS = {
  tabernaculo: { og: { pos: [41, 9.5, 13.5], alvo: [8, 2.6, -1.2], fov: 46 }, titulo: "O tabernáculo em 3D", sub: "Nas medidas de Êxodo" },
  "arca-de-noe": { og: { pos: [212, 34, 158], alvo: [6, 12, 0], fov: 44 }, titulo: "A arca de Noé em 3D", sub: "Nas medidas de Gênesis 6" },
  golias: { og: { pos: [4.4, 3.2, 21], alvo: [0.5, 2.3, 3], fov: 38 }, titulo: "Davi e Golias em 3D", sub: "Seis côvados e um palmo" },
  templo: { og: { pos: [104, 36, 66], alvo: [6, 7, 1], fov: 40 }, titulo: "O templo de Salomão em 3D", sub: "Nas medidas de 1 Reis 6 e 7" },
  "tumulo-vazio": { og: { pos: [16.5, 3.9, -1], alvo: [0.4, 1.1, 0.9], fov: 44 }, titulo: "O túmulo vazio em 3D", sub: "João 19 e 20" },
};
(async () => {
  fs.mkdirSync(SAIDA, { recursive: true });
  const nav = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  for (const id of process.argv[2] ? [process.argv[2]] : Object.keys(CENAS)) {
    const { og, titulo, sub } = CENAS[id];
    for (const [nome, width, height] of [[id, 1600, 900], [id + "-cartao", 1200, 630], [id + "-og", 1200, 630]]) {
      const p = await (await nav.newContext({ viewport: { width, height }, serviceWorkers: "block", reducedMotion: "reduce" })).newPage();
      await p.route("**/*", (r) => r.request().url().startsWith(SITE) ? r.continue() : r.abort());
      await p.goto(`${SITE}/3d/${id}/`);
      await p.waitForSelector("html.pronto3d", { timeout: 120000 });
      const tipo = nome.slice(id.length + 1);
      await p.addStyleTag({ content: `#palco3d{position:fixed!important;inset:0!important;width:auto!important;height:auto!important;z-index:999;border-radius:0}
        #palco3d > :not(canvas):not(.foto){display:none!important}
        .foto{position:absolute;left:0;right:0;bottom:0;padding:150px 64px 46px;color:#fff8ea;background:linear-gradient(transparent,rgba(24,14,6,.86))}
        .foto b{display:block;font:600 84px/1 "Cormorant Garamond",serif;font-variant-numeric:lining-nums}
        .foto span{display:flex;justify-content:space-between;margin-top:16px;font:500 28px Inter,sans-serif}` });
      await p.evaluate(async ([tipo, og, titulo, sub]) => {
        if (tipo === "og") {
          const d = document.createElement("div"); d.className = "foto";
          d.innerHTML = `<b>${titulo}</b><span><i style="font-style:normal">${sub}</i><i style="font-style:normal">solabiblia.com.br</i></span>`;
          document.getElementById("palco3d").append(d);
          await document.fonts.ready;
        }
        if (tipo) Object.assign(Sola3D.mundo.paradas.visao, og, { recuo: 0, emPe: null });
        await new Promise((r) => setTimeout(r, 600));
        Sola3D.ir("visao", { corte: true, refazer: true });
      }, [tipo, og, titulo, sub]);
      await p.waitForTimeout(2500);
      const arq = path.join(SAIDA, nome + ".jpg");
      await p.screenshot({ path: arq, type: "jpeg", quality: 84 });
      console.log(arq, Math.round(fs.statSync(arq).size / 1024) + " KB");
      await p.context().close();
    }
  }
  await nav.close();
})();
