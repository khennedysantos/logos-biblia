// Desenha as artes de divulgação a partir dos pedidos em ferramentas/artes/pedidos/*.json (veja LEIA-ME.md).
// Para cada pedido: fotografa a tela do site pedida em "tela" (celular, 390 × 844) e grava em ferramentas/artes/saida/
// <nome>-feed.png (1080 × 1350) e <nome>-stories.png (1080 × 1920).
// uso: node ferramentas/artes/desenhar.cjs [nome-do-pedido ...]      (sem nome: todos)
// O site precisa estar servido da raiz do repositório: o script sobe um servidor próprio na porta 8766.
"use strict";
const { chromium } = require("playwright");
const fs = require("fs"), path = require("path"), http = require("http");

const RAIZ = path.resolve(__dirname, "../..");
const PEDIDOS = path.join(__dirname, "pedidos"), SAIDA = path.join(__dirname, "saida"), PORTA = 8766;
const TIPOS = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json",
  ".woff2": "font/woff2", ".png": "image/png", ".svg": "image/svg+xml", ".webmanifest": "application/manifest+json" };

function servidor(){
  return http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    let arq = path.join(RAIZ, p);
    if(!arq.startsWith(RAIZ)) { res.writeHead(403); return res.end(); }
    if(fs.existsSync(arq) && fs.statSync(arq).isDirectory()) arq = path.join(arq, "index.html");
    if(!fs.existsSync(arq)) arq = path.join(RAIZ, "404.html");          // como o GitHub Pages: o próprio app
    res.writeHead(200, { "Content-Type": TIPOS[path.extname(arq)] || "application/octet-stream" });
    fs.createReadStream(arq).pipe(res);
  }).listen(PORTA);
}

(async () => {
  const nomes = process.argv.slice(2);
  const pedidos = fs.readdirSync(PEDIDOS).filter(f => f.endsWith(".json")).map(f => f.slice(0, -5))
    .filter(n => !nomes.length || nomes.includes(n));
  fs.mkdirSync(SAIDA, { recursive: true });
  const srv = servidor(), nav = await chromium.launch();
  let falhas = 0;
  for(const nome of pedidos){
    let p;
    try { p = JSON.parse(fs.readFileSync(path.join(PEDIDOS, nome + ".json"), "utf8")); }
    catch(e) { console.log(`✗ ${nome}: o JSON não abre (${e.message})`); falhas++; continue; }
    let tela = "";
    if(p.tela){
      const ctx = await nav.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, serviceWorkers: "block",
        reducedMotion: "reduce" });
      const pg = await ctx.newPage();
      await pg.addInitScript(t => { try { localStorage.setItem("logos_tema", t); localStorage.setItem("logos_convite", "9999999999999");
        localStorage.setItem("logos_instalar", "9999999999999"); localStorage.setItem("logos_dica_gesto", "1"); } catch(e){} },
        p.tema === "escuro" ? "escuro" : "claro");
      await pg.goto(`http://localhost:${PORTA}${p.tela}`, { waitUntil: "networkidle" });
      await pg.waitForTimeout(800);
      if(p.rolar) await pg.evaluate(y => window.scrollTo(0, y), p.rolar);
      await pg.waitForTimeout(300);
      tela = `/ferramentas/artes/saida/.tela-${nome}.png`;
      await pg.screenshot({ path: path.join(RAIZ, tela) });
      await ctx.close();
    }
    for(const [f, h] of [["feed", 1350], ["stories", 1920]]){
      const ctx = await nav.newContext({ viewport: { width: 1080, height: h }, deviceScaleFactor: 1 });
      const pg = await ctx.newPage();
      const q = new URLSearchParams({ p: `/ferramentas/artes/pedidos/${nome}.json`, f, tela });
      await pg.goto(`http://localhost:${PORTA}/ferramentas/artes/modelo.html?${q}`);
      await pg.waitForFunction(() => document.body.dataset.pronto, null, { timeout: 20000 });
      const pronto = await pg.evaluate(() => [document.body.dataset.pronto, document.body.dataset.erro || ""]);
      if(pronto[0] === "erro") { console.log(`✗ ${nome} (${f}): ${pronto[1]}`); falhas++; await ctx.close(); continue; }
      await pg.locator("#arte").screenshot({ path: path.join(SAIDA, `${nome}-${f}.png`) });
      console.log(`${pronto[0] === "sim" ? "✓" : "! texto longo demais, ficou apertado:"} ${nome}-${f}.png`);
      if(pronto[0] !== "sim") falhas++;
      await ctx.close();
    }
  }
  await nav.close(); srv.close();
  for(const f of fs.readdirSync(SAIDA)) if(f.startsWith(".tela-")) fs.unlinkSync(path.join(SAIDA, f));
  process.exitCode = falhas ? 1 : 0;
})();
