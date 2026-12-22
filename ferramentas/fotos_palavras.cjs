/* Imagens de compartilhar das páginas de /palavras/ (og.png, 1200×630): a palavra no original, a pergunta e a resposta
   curta, com as fontes e as cores do site. Rode depois de acrescentar uma palavra, com o site servido em localhost:8000:
     python3 -m http.server 8000 &  node ferramentas/fotos_palavras.cjs [id]  e, em seguida, python3 ferramentas/gerar_paginas.py */
const { chromium } = require("playwright");
const path = require("path"), fs = require("fs");
const RAIZ = path.resolve(__dirname, ".."), SITE = process.env.SITE || "http://localhost:8000";
const palavras = JSON.parse(fs.readFileSync(path.join(RAIZ, "data/significados/palavras.json"), "utf8"));
(async () => {
  const nav = await chromium.launch();
  const p = await (await nav.newContext({ viewport: { width: 1200, height: 630 }, serviceWorkers: "block" })).newPage();
  for (const w of palavras) {
    if (process.argv[2] && process.argv[2] !== w.id) continue;
    await p.goto(SITE + "/palavras/");
    await p.evaluate(async (w) => {
      document.body.innerHTML = `<div class="og"><b lang="${w.lingua}" dir="${w.lingua === "he" ? "rtl" : "ltr"}"></b><h1></h1><p></p><i>solabiblia.com.br</i></div>`;
      document.querySelector(".og b").textContent = w.original;
      document.querySelector(".og h1").textContent = w.titulo;
      document.querySelector(".og p").textContent = w.resumo.split(/(?<=\.) /)[0];
      const s = document.createElement("style");
      s.textContent = `body{margin:0;background:#FAF7F0}.og{box-sizing:border-box;width:1200px;height:630px;padding:44px 90px 0;text-align:center;border:14px solid #8C2D23;position:relative}
        .og b{display:block;font:400 190px/1.25 Cardo,serif;color:#8C2D23}.og h1{margin:0;white-space:nowrap;font:600 ${w.titulo.length > 28 ? 66 : 76}px/1.1 "Cormorant Garamond",serif;color:#1D1B18}
        .og p{margin:20px auto 0;max-width:940px;font:400 36px/1.4 Cardo,serif;color:#4a443b;text-wrap:balance}
        .og i{position:absolute;left:0;right:0;bottom:26px;font:600 25px Inter,sans-serif;color:#8C2D23}`;
      document.head.append(s);
      await document.fonts.ready; await new Promise((r) => setTimeout(r, 300));
    }, w);
    const arq = path.join(RAIZ, "palavras", w.id, "og.png");
    await p.screenshot({ path: arq });
    console.log(arq, Math.round(fs.statSync(arq).size / 1024) + " KB");
  }
  await nav.close();
})();
