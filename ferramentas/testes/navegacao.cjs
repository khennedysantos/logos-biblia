/* Testes de navegação: abre o site num navegador de verdade e usa o que as pessoas usam (índice, capítulo, busca,
   original, comentário, abas do celular, Atlas, planos e as páginas avulsas), conferindo que nada quebra.

   Nasceu de dez/2026: uma regex com lookbehind fez o app.js inteiro deixar de carregar nos iPhones com iOS antigo, e
   o site ficou sem nenhum botão; node --check não pega isso, porque o arquivo é válido para o Node. Aqui, qualquer erro
   de JavaScript na página reprova o teste. No CI (verificar.yml) roda no Chromium e no WebKit (o motor do Safari).

   uso:  node ferramentas/testes/navegacao.cjs [--navegador chromium|webkit|todos] [--rapido]
   Precisa do Playwright (require('playwright')); o servidor é o próprio script (porta 8765), que responde como o
   GitHub Pages: a pasta vira index.html, e endereço que não existe devolve o 404.html (o próprio app) com status 404.
   Toda conexão para fora do site é bloqueada: o teste não depende de rede (nem do Supabase). */
"use strict";
const http = require("http"), fs = require("fs"), path = require("path");
const { chromium, webkit } = require("playwright");

const RAIZ = path.resolve(__dirname, "..", ".."), PORTA = 8765, BASE = `http://127.0.0.1:${PORTA}`;
const TIPOS = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json",
  ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".woff2": "font/woff2", ".webmanifest": "application/manifest+json",
  ".xml": "application/xml", ".txt": "text/plain" };
const arg = (n) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; };

function servidor() {
  return http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, BASE).pathname);
    let f = path.join(RAIZ, p);
    if (!f.startsWith(RAIZ)) { res.writeHead(403); return res.end(); }
    if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, "index.html");
    if (!fs.existsSync(f)) {
      res.writeHead(404, { "content-type": TIPOS[".html"] });
      return res.end(fs.readFileSync(path.join(RAIZ, "404.html")));
    }
    res.writeHead(200, { "content-type": TIPOS[path.extname(f)] || "application/octet-stream" });
    fs.createReadStream(f).pipe(res);
  }).listen(PORTA, "127.0.0.1");
}

// páginas avulsas (geradas): têm de abrir com 200, sem erro de JavaScript e sem recurso do site faltando
const AVULSAS = ["/biblia/joao/", "/biblia/joao/3/", "/biblia/joao/3/16/", "/lexico/", "/lexico/grego/26/", "/lexico/hebraico/2617/",
  "/dicionario/", "/dicionario/belem/", "/temas/", "/temas/fe/", "/confissoes/", "/confissoes/canones-de-dort/",
  "/confissoes/heidelberg/1/", "/confissoes/westminster/1/", "/confissoes/credos/niceno/", "/confissoes/confissao-escocesa/18/", "/confissoes/segunda-helvetica/15/", "/linha-do-tempo/", "/pais/", "/pais/agostinho/confissoes/1/1/", "/pais/atanasio/encarnacao/", "/pais/atanasio/encarnacao/8/", "/pais/diogneto/carta/", "/pais/inacio-de-antioquia/cartas/4/", "/pais/leao-magno/tomo-a-flaviano/", "/leituras/calvino/institutas/", "/leituras/calvino/institutas/3/11/", "/leituras/jonathan-edwards/pecadores-nas-maos-de-um-deus-irado/",
  "/leituras/spurgeon/encarnacao-e-nascimento-de-cristo/", "/leituras/calvino/sermao-de-natal/", "/familia/", "/familia/marco/1/", "/atlas/", "/atlas/belem/",
  "/atlas/jerusalem/", "/natal/", "/palavras/", "/palavras/amem/", "/palavras/emanuel/", "/livros/", "/livros/o-peregrino/", "/livros/o-peregrino/cidade-celestial/", "/estudos/", "/estudos/ansiedade/", "/estudos/pornografia/", "/3d/", "/3d/arca-de-noe/", "/3d/golias/", "/3d/templo/", "/3d/tumulo-vazio/", "/planos/", "/comece/", "/comece/quem-e-jesus/", "/comece/os-dez-mandamentos/", "/transparencia/", "/apoiar/", "/privacidade/"];

async function testar(motor, nomeMotor, rapido) {
  // o WebGL das cenas em 3D (/3d/) no Chromium sem placa de vídeo: desenho por software
  const nav = await motor.launch(nomeMotor === "chromium" ? { args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] } : {});
  const falhas = [], feitos = [];
  // um contexto novo por teste: localStorage limpo, sem convites, sem service worker, sem rede de fora
  async function pagina(largura) {
    const c = await nav.newContext({ viewport: { width: largura, height: largura < 500 ? 844 : 900 }, serviceWorkers: "block",
      reducedMotion: "reduce", hasTouch: largura < 500, isMobile: largura < 500 && nomeMotor === "chromium" });
    await c.addInitScript(() => {
      try { localStorage.setItem("logos_convite", JSON.stringify({ n: 9, ate: Date.now() + 9e11 }));
        localStorage.setItem("logos_instalar", JSON.stringify({ n: 9, ate: Date.now() + 9e11 }));
        localStorage.setItem("logos_numeros", "false"); } catch (e) {}
    });
    await c.route("**/*", (r) => r.request().url().replace(/^blob:/, "").startsWith(BASE) ? r.continue() : r.abort());   // blob: é a imagem feita na própria página (o WebKit a passa por aqui)
    const p = await c.newPage();
    p.setDefaultTimeout(10000);
    p.erros = [];
    p.on("pageerror", (e) => p.erros.push("erro de JavaScript: " + e.message));
    p.on("response", (r) => { if (r.url().startsWith(BASE) && r.status() >= 400 && !r.url().includes("/perfil/")) p.erros.push(`${r.status()} ${r.url().slice(BASE.length)}`); });
    return p;
  }
  async function teste(nome, largura, fn) {
    const p = await pagina(largura);
    try {
      await fn(p);
      if (p.erros.length) throw new Error(p.erros.slice(0, 3).join(" | "));
      feitos.push(nome);
    } catch (e) {
      // se a página teve erro de JavaScript, ele é a causa (o tempo esgotado é só a consequência)
      falhas.push(`${nome}: ${p.erros.length ? p.erros.slice(0, 2).join(" | ") : String(e.message || e).split("\n")[0]}`);
    } finally { await p.context().close(); }
  }
  const esperar = (p, fn, arg, ms = 15000) => p.waitForFunction(fn, arg, { timeout: ms });

  await teste("página inicial carrega o app", 1280, async (p) => {
    await p.goto(BASE + "/");
    await esperar(p, () => document.documentElement.dataset.pronto && document.querySelector("#hojeFaixa > *"));
  });
  await teste("índice → João → capítulo 3", 1280, async (p) => {
    await p.goto(BASE + "/");
    await esperar(p, () => document.documentElement.dataset.pronto);
    await p.click("#btnLivros");
    await p.click('#listaLivros [data-livro="JHN"]');
    await p.click('#listaCapitulos [data-cap="3"]');
    await esperar(p, () => location.pathname === "/biblia/joao/3/" && document.querySelectorAll(".verso").length >= 36);
  });
  // uma tradução nova entra só com a ficha em data/books.json: abre, sem sublinhados nem voz gravada, e sem erro
  await teste("uma tradução nova entra só com a ficha", 1280, async (p) => {
    const versos = Array.from({ length: 36 }, (_, i) => `Texto de teste ${i + 1}.`);
    await p.route("**/data/books.json*", async (r) => {
      const d = await (await r.fetch()).json();
      d.translations.push({ id: "teste", name: "Tradução de teste", lang: "pt", voz: "pt-BR", licenca: "teste", edicao: "teste" });
      await r.fulfill({ json: d });
    });
    await p.route("**/data/bibles/teste/JHN.json*", (r) => r.fulfill({ json: [versos, versos, versos] }));
    await p.goto(BASE + "/biblia/joao/3/");
    await esperar(p, () => document.documentElement.dataset.pronto && document.querySelector(".verso .chave"));
    if (await p.evaluate(() => est.traducao) !== "blivre") throw new Error("a Bíblia Livre deixou de ser a padrão");
    await p.selectOption("#selTraducao", "teste");
    await esperar(p, () => /Texto de teste 16\./.test(document.querySelector("#leitor").textContent));
    const r = await p.evaluate(() => ({ trad: est.traducao, pal: est.palavrasCap, audio: est.audioCap, sub: document.querySelector(".sub-cap").textContent }));
    if (r.trad !== "teste" || r.pal || r.audio || !/Tradução de teste/.test(r.sub)) throw new Error("a tradução de teste abriu errado: " + JSON.stringify(r));
    await p.reload();
    await esperar(p, () => document.documentElement.dataset.pronto && /Texto de teste 16\./.test(document.querySelector("#leitor").textContent));
  });
  await teste("busca por referência (Rm 8:28)", 1280, async (p) => {
    await p.goto(BASE + "/?abrir=buscar");
    await p.waitForSelector("#campoBusca", { state: "visible" });
    await p.fill("#campoBusca", "Rm 8:28");
    await p.press("#campoBusca", "Enter");
    await esperar(p, () => location.pathname === "/biblia/romanos/8/" && document.querySelectorAll(".verso").length > 30);
  });
  await teste("busca por texto (graça e verdade)", 1280, async (p) => {
    await p.goto(BASE + "/?abrir=buscar");
    await p.waitForSelector("#campoBusca", { state: "visible" });
    await p.fill("#campoBusca", "graça e verdade");
    await p.press("#campoBusca", "Enter");
    await esperar(p, () => /João 1:1[47]/.test(document.querySelector("#buscaResultados").textContent), null, 30000);
  });
  await teste("busca nos Pais da Igreja (doce troca)", 1280, async (p) => {
    await p.goto(BASE + "/?abrir=buscar");
    await p.waitForSelector("#campoBusca", { state: "visible" });
    await p.click('.busca-abas .aba[data-modo="pais"]');
    await p.fill("#campoBusca", "doce troca");
    await p.press("#campoBusca", "Enter");
    await esperar(p, () => !!document.querySelector('#buscaResultados a[href^="/pais/diogneto/"]'), null, 30000);
  });
  await teste("linha do tempo: história da Igreja", 1280, async (p) => {
    await p.goto(BASE + "/");
    await esperar(p, () => typeof montarTempo === "function");
    await p.evaluate(() => { montarTempo(); alternarPainel("painelTempo", true); });
    await p.waitForSelector('#conteudoTempo [data-salto="1"]', { state: "visible" });
    await p.click('#conteudoTempo [data-salto="1"]');
    await esperar(p, () => !!document.querySelector('#conteudoTempo a.ev-pag[href="/confissoes/credos/niceno/"]'));
  });
  // "Ouvir" (dez/2026): o botão abre a barra de controle; num navegador sem voz (o WebKit de teste), o botão não aparece
  await teste("ouvir o capítulo e o catecismo", 390, async (p) => {
    await p.goto(BASE + "/biblia/salmos/23/");
    await esperar(p, () => document.documentElement.dataset.pronto && document.querySelectorAll(".verso").length >= 6);
    const temVoz = await p.evaluate(() => !!window.SolaOuvir);
    if (!temVoz) {
      await esperar(p, () => !document.getElementById("btnOuvir"));
      return;
    }
    await p.click("#btnOuvir");
    await esperar(p, () => !!document.querySelector(".ouvir-barra") && /Salmos 23/.test(document.querySelector(".ouvir-barra").textContent));
    await p.click('.ouvir-barra [data-o="fechar"]');
    await esperar(p, () => !document.querySelector(".ouvir-barra"));
    await p.goto(BASE + "/confissoes/breve-catecismo/1/");
    await p.waitForSelector(".ouvir-botao", { state: "visible" });
    await p.click(".ouvir-botao");
    await esperar(p, () => !!document.querySelector(".ouvir-barra"));
  });
  await teste("sala de leitura: a letra, o versículo citado e o lugar onde parou", 390, async (p) => {
    await p.goto(BASE + "/livros/o-peregrino/a-cruz/");
    await esperar(p, () => document.querySelectorAll(".lv-texto > section").length > 5 && /% do livro/.test(document.querySelector(".lv-pe").textContent));
    const tam = () => p.evaluate(() => parseFloat(getComputedStyle(document.querySelector(".lv-texto .cf-texto")).fontSize));
    const antes = await tam();
    await p.click("#lvAjustes");
    await p.click('.lv-folha [data-op="tam"][data-v="1"]');
    if (!(await tam() > antes)) throw new Error("a letra não aumentou");
    await p.click('.lv-folha [data-op="fundo"][data-v="escuro"]');
    await esperar(p, () => document.documentElement.dataset.tema === "escuro");
    await p.click(".lv-fecha");
    await p.evaluate(() => document.querySelector(".lv-ref").scrollIntoView({ block: "center" }));
    await p.evaluate(() => document.querySelector(".lv-ref").click());
    await esperar(p, () => !!document.querySelector('.lv-folha a[href^="/biblia/"]'));
    await p.keyboard.press("Escape");
    await p.evaluate(() => document.querySelectorAll(".lv-texto > section")[3].scrollIntoView());
    await esperar(p, () => /"cap":"a-cruz"/.test(localStorage.getItem("logos_livros") || ""));
    await p.goto(BASE + "/livros/o-peregrino/");                      // o mapa e o botão levam de volta ao lugar
    await esperar(p, () => /a-cruz\/#s\d+/.test(document.getElementById("lvIr").getAttribute("href")) && !!document.querySelector(".lv-aqui"));
    await p.goto(BASE + "/");                                         // e a página inicial do app também
    await esperar(p, () => document.documentElement.dataset.pronto && !!document.querySelector('.volta-livro[href*="/livros/o-peregrino/a-cruz/"]'));
  });
  await teste("sala de leitura: os Pais da Igreja, da página de leitura à capa e à página inicial", 390, async (p) => {
    await p.goto(BASE + "/pais/agostinho/confissoes/8/12/");
    await esperar(p, () => document.querySelectorAll(".lv-texto > section").length > 1 && /% do livro/.test(document.querySelector(".lv-pe").textContent));
    await p.evaluate(() => document.querySelector(".lv-ref").click());
    await esperar(p, () => !!document.querySelector('.lv-folha a[href^="/biblia/"]'));
    await p.keyboard.press("Escape");
    await p.evaluate(() => document.querySelectorAll(".lv-texto > section")[1].scrollIntoView());
    await esperar(p, () => /"cap":"8-12"/.test(localStorage.getItem("logos_livros") || ""));
    await p.goto(BASE + "/pais/agostinho/confissoes/");              // a capa abre no Livro VIII e o botão leva ao lugar
    await esperar(p, () => /\/8\/12\/#s\d+/.test(document.getElementById("lvIr").getAttribute("href")) && document.querySelector(".lv-aqui").closest("details").open);
    const menu = () => p.evaluate(() => { const v = (s) => { const r = document.querySelector(s).getBoundingClientRect(); return r.height > 0 && r.top < innerHeight - 5 && r.bottom > 5; };
      return [v(".cf-topo"), v(".cf-abas"), document.querySelectorAll(".cf-abas a").length, document.querySelectorAll('.cf-mais-cel a[href="/livros/"]').length].join(); });
    if (await menu() !== "true,true,5,1") throw new Error("a capa sem o menu do site: " + await menu());
    await p.goto(BASE + "/livros/o-peregrino/a-cruz/");               // no capítulo, o menu do site some ao descer e volta ao subir
    if (await menu() !== "true,true,5,1") throw new Error("o capítulo sem o menu do site: " + await menu());
    await p.evaluate(() => scrollTo(0, 900));
    await esperar(p, () => document.querySelector(".cf-abas").getBoundingClientRect().top >= innerHeight - 5);
    await p.evaluate(() => scrollTo(0, 650));
    await esperar(p, () => document.querySelector(".cf-abas").getBoundingClientRect().bottom <= innerHeight + 5);
    await p.goto(BASE + "/leituras/");                              // o endereço antigo leva à estante, que mostra o livro começado
    await esperar(p, () => location.pathname === "/livros/" && /Confissões/.test((document.querySelector(".lv-lendo") || {}).textContent || "") && !!document.querySelector('.lv-obra[href="/leituras/calvino/institutas/"]'));
    await p.goto(BASE + "/");
    await esperar(p, () => document.documentElement.dataset.pronto && !!document.querySelector('.volta-livro[href^="/pais/agostinho/confissoes/8/12/"]'));
  });
  // com conta: o lugar no livro vem do outro aparelho, os capítulos lidos se somam e o lugar novo sobe (Supabase de mentira)
  await teste("sala de leitura: continuar no outro aparelho, com conta", 390, async (p) => {
    const L = (cap, titulo, s, t, lidos) => ({ cap, n: 1, titulo, nome: "O Peregrino", u: `/livros/o-peregrino/${cap}/`, b: "/livros/o-peregrino/", s, t, lidos });
    const nuvem = new Map([["estado|leitura:o-peregrino", L("a-cruz", "A Cruz", "s50", 2000, { "porta-estreita": 1 })], ["estado|leitura:intruso", { u: "https://fora.example/", b: "/x/", nome: "x", t: 9 }]]);
    await p.route("**/nuvem-de-mentira", async (r) => {
      if (r.request().method() === "POST") for (const x of r.request().postDataJSON()) nuvem.set(x.tipo + "|" + x.chave, x.valor);
      await r.fulfill({ json: [...nuvem].map(([k, valor]) => ({ tipo: k.split("|")[0], chave: k.split("|")[1], valor, apagado: false, ts: 1, atualizado_em: "2027-01-01" })) });
    });
    await p.route("**/vendor/supabase/supabase.js", (r) => r.fulfill({ contentType: "text/javascript", body: `window.supabase = { createClient: () => {
      const sessao = { user: { id: "u1", email: "teste@example.com" } };
      const consulta = () => { let so = ""; const q = { then: (a, b) => fetch("/nuvem-de-mentira").then(r => r.json()).then(d => ({ data: d.filter(x => x.chave.startsWith(so)), error: null })).then(a, b) };
        for (const m of ["select", "eq", "gte", "order", "range"]) q[m] = () => q; q.like = (c, v) => { so = v.replace("%", ""); return q; }; return q; };
      return { auth: { getSession: async () => ({ data: { session: sessao } }), onAuthStateChange() {}, signOut: async () => ({}) }, rpc: async () => ({ data: null, error: null }),
        from: () => ({ select: () => consulta(), upsert: async (l) => { await fetch("/nuvem-de-mentira", { method: "POST", body: JSON.stringify(l) }); return { error: null }; } }) }; } };` }));
    await p.addInitScript((l) => { if (localStorage.getItem("sola-conta")) return;
      localStorage.setItem("sola-conta", "{}"); localStorage.setItem("logos_sinc", JSON.stringify({ pend: {}, cursor: null, conta: "u1", ultima: 0 }));
      localStorage.setItem("logos_livros", JSON.stringify({ "o-peregrino": l })); }, L("o-homem-do-fardo", "O homem do fardo", "s2", 1000, { "pantano-do-desanimo": 1 }));
    await p.goto(BASE + "/livros/o-peregrino/");
    await esperar(p, () => document.getElementById("lvIr").getAttribute("href") === "/livros/o-peregrino/a-cruz/#s50" && document.querySelectorAll(".lv-aqui").length === 1);
    await p.goto(BASE + "/livros/o-peregrino/colina-da-dificuldade/");
    await p.evaluate(() => scrollTo(0, 900));
    await esperar(p, () => /"cap":"colina-da-dificuldade"/.test(localStorage.getItem("logos_livros")));
    for (let i = 0; i < 40 && nuvem.get("estado|leitura:o-peregrino").cap !== "colina-da-dificuldade"; i++) await p.waitForTimeout(250);
    const v = nuvem.get("estado|leitura:o-peregrino");
    if (v.cap !== "colina-da-dificuldade" || !v.lidos["porta-estreita"] || !v.lidos["pantano-do-desanimo"]) throw new Error("a conta ficou com " + JSON.stringify(v));
    if (await p.evaluate(() => /fora\.example/.test(localStorage.getItem("logos_livros")))) throw new Error("endereço de fora entrou no aparelho");
    nuvem.set("estado|leitura:o-peregrino", L("feira-da-vaidade", "A Feira da Vaidade", "s200", Date.now() + 1000, {}));   // leu mais em outro aparelho
    await p.goto(BASE + "/");
    await esperar(p, () => document.documentElement.dataset.pronto && !!document.querySelector('.volta-livro[href="/livros/o-peregrino/feira-da-vaidade/#s200"]'));
    await p.evaluate(() => { const s = JSON.parse(localStorage.getItem("logos_sinc")); s.conta = "u2"; localStorage.setItem("logos_sinc", JSON.stringify(s)); });
    nuvem.set("estado|leitura:o-peregrino", L("o-rio", "O rio", "s390", Date.now() + 9000, {}));             // o estudo daqui é de outra conta: não se mistura
    await p.goto(BASE + "/livros/o-peregrino/");
    await p.waitForTimeout(1200);
    if (/o-rio/.test(await p.getAttribute("#lvIr", "href"))) throw new Error("misturou o livro de outra conta");
  });
  await teste("celular: versículo → original e comentário", 390, async (p) => {
    await p.goto(BASE + "/biblia/joao/3/");
    await esperar(p, () => document.documentElement.dataset.pronto && document.querySelectorAll(".verso").length >= 36);
    await p.click('.verso[data-v="16"] > p');
    await p.click('.verso[data-v="16"] .acao[data-acao="original"]');
    await esperar(p, () => /[Ͱ-Ͽἀ-῿]/.test((document.querySelector('.verso[data-v="16"] .gavetas') || {}).textContent || ""));
    // o título da gaveta fica dentro dela (o estilo dos nomes do mapa já o fez flutuar por cima do versículo)
    if (!await p.evaluate(() => { const g = document.querySelector('.verso[data-v="16"] .gaveta').getBoundingClientRect(), s = document.querySelector('.verso[data-v="16"] .gav-rotulo span').getBoundingClientRect(); return s.height > 0 && s.top >= g.top; })) throw new Error("o título da gaveta saiu de dentro dela");
    await p.click('.verso[data-v="16"] .acao[data-acao="comentario"]');
    await esperar(p, () => ((document.querySelector('.verso[data-v="16"] .gavetas') || {}).textContent || "").length > 300);
  });
  await teste("comentário: escolher o autor, e Calvino no lugar quando o Cloudflare falha", 390, async (p) => {
    let noAr = true;
    await p.route("**/data/commentaries/autores.json*", (r) => r.fulfill({ json: { base: "https://sola-comentarios.pages.dev/", autores: { agostinho: { JHN: { pt: [3], en: [3], v: "1" } } } } }));
    await p.route("https://sola-comentarios.pages.dev/**", (r) => noAr ? r.fulfill({ headers: { "access-control-allow-origin": "*" }, json: { 16: { k: 1, s: [["Sermão 12, 1", "Começo."], ["Sermão 12, 2", "O remédio enviado ao doente (Romanos 5:8)."]] } } }) : r.abort());
    const abrir = async () => {
      await p.goto(BASE + "/biblia/joao/3/");
      await esperar(p, () => document.documentElement.dataset.pronto && document.querySelectorAll(".verso").length >= 36);
      await p.click('.verso[data-v="16"] > p');
      await p.click('.verso[data-v="16"] .acao[data-acao="comentario"]');
      await p.waitForSelector(".gaveta .com-autores");
    };
    await abrir();
    if (await p.getAttribute('[data-autor="calvin"]', "aria-pressed") !== "true") throw new Error("Calvino devia ser o autor de sempre");
    await p.click('[data-autor="agostinho"]');
    await esperar(p, () => /Sermão 12, 2\s+O remédio/.test(document.querySelector(".gaveta").innerText) && document.querySelector(".com-mais summary").textContent.includes("(1)") && document.querySelector(".gaveta a.ref-com"));
    noAr = false;
    await abrir();
    await esperar(p, () => document.querySelector('.gaveta [data-autor="calvin"][aria-pressed="true"]') && document.querySelector(".gaveta .comentario-texto").textContent.length > 300 && /Agostinho/.test(document.querySelector(".gaveta [role=status]").textContent));
  });
  await teste("comentário: em Atos, Calvino primeiro e Matthew Henry como escolha", 390, async (p) => {
    await p.goto(BASE + "/biblia/atos/28/");
    await esperar(p, () => document.documentElement.dataset.pronto && document.querySelectorAll(".verso").length >= 31);
    await p.click('.verso[data-v="5"] > p');
    await p.click('.verso[data-v="5"] .acao[data-acao="comentario"]');
    await esperar(p, () => document.querySelector('.gaveta [data-autor="calvin"][aria-pressed="true"]') && /Sacudindo a víbora/.test(document.querySelector(".gaveta").innerText));
    await p.click('.gaveta [data-autor="henry"]');
    await esperar(p, () => { const g = document.querySelector(".gaveta").innerText; return /Matthew Henry \(1662/.test(g) && !/Sacudindo a víbora/.test(g) && !/não comentou/.test(g); });
  });
  await teste("comentário: Spurgeon num salmo, sem rótulo e com a introdução recolhida", 390, async (p) => {
    await p.route("**/data/commentaries/autores.json*", (r) => r.fulfill({ json: { base: "https://sola-comentarios.pages.dev/", autores: { spurgeon: { PSA: { pt: [23], en: [23], v: "1" } } } } }));
    await p.route("https://sola-comentarios.pages.dev/**", (r) => r.fulfill({ headers: { "access-control-allow-origin": "*" }, json: { 1: { k: 1, s: [["Introdução ao salmo", "A pérola dos salmos."], ["", "Que condescendência é esta!"]] } } }));
    await p.goto(BASE + "/biblia/salmos/23/");
    await esperar(p, () => document.documentElement.dataset.pronto && document.querySelectorAll(".verso").length >= 6);
    await p.click('.verso[data-v="1"] > p');
    await p.click('.verso[data-v="1"] .acao[data-acao="comentario"]');
    await p.click('.gaveta [data-autor="spurgeon"]');
    await esperar(p, () => { const g = document.querySelector(".gaveta"); return /Que condescendência/.test(g.innerText) && !/pérola/.test(g.innerText) && /Tesouro de Davi/.test(g.innerText) && !/Agostinho/.test(g.innerText) && g.querySelectorAll(".com-parte").length === 1; });
  });
  await teste("comentário: compartilhar um trecho, e o link que abre no comentário do autor", 390, async (p) => {
    const passo = (nome, fn) => esperar(p, fn).catch(async () => { throw new Error(`parou em: ${nome} (${await p.evaluate(() => JSON.stringify({ url: location.href, autor: est.autorCom, gaveta: !!document.querySelector(".gaveta"),
      frases: [...document.querySelectorAll('.com-frases [aria-pressed="true"]')].map((e) => e.textContent.slice(0, 30)), img: [...document.querySelectorAll(".img-verso-previa img")].map((i) => [i.alt, i.src.slice(0, 40), i.complete, i.naturalHeight]) }))})`); });
    await p.addInitScript(() => { localStorage.setItem("logos_autor_com", "calvin"); });
    await p.goto(BASE + "/biblia/atos/28/?com=henry#v5");
    await passo("link com o autor", () => document.querySelector('.gaveta [data-autor="henry"][aria-pressed="true"]') && document.querySelector(".gaveta .com-enviar"));
    if (await p.evaluate(() => localStorage.getItem("logos_autor_com")) !== "calvin") throw new Error("o link trocou o autor guardado");
    await p.goto(BASE + "/biblia/filipenses/4/?com=calvin#v6");
    await p.waitForSelector(".gaveta .com-enviar");
    await p.click(".gaveta .com-enviar");
    await p.waitForSelector(".com-frases span");
    if (!await p.evaluate(() => document.querySelector('[data-env="imagem"]').disabled)) throw new Error("sem frase escolhida, não há o que mandar");
    const frase = (t) => p.locator(".com-frases span", { hasText: t });
    await frase("Pois não somos feitos de ferro").click();
    await frase("Mas esta é a nossa consolação").click();
    await passo("duas frases", () => document.querySelectorAll('.com-frases [aria-pressed="true"]').length === 2 && !document.querySelector('[data-env="imagem"]').disabled);
    await p.click('[data-env="imagem"]');
    await passo("imagem pronta", () => /João Calvino, Filipenses 4:6/.test((document.querySelector(".img-verso-previa img") || {}).alt || "") && document.querySelector(".img-verso-previa img").naturalHeight >= 1350);
    await p.click(".img-voltar");
    await passo("voltar às frases", () => document.querySelectorAll('.com-frases [aria-pressed="true"]').length === 2);
  });
  await teste("Meu estudo: o número de versículos marcados abre a lista", 390, async (p) => {
    await p.addInitScript(() => { if (!localStorage.logos_marcas) localStorage.setItem("logos_marcas", JSON.stringify({ "PSA.51.1": "verde", "JHN.3.16": "ouro" })); });
    await p.goto(BASE + "/biblia/joao/3/");
    await esperar(p, () => document.documentElement.dataset.pronto && document.querySelectorAll(".verso").length >= 36);
    await p.evaluate(() => abrirMeuEstudo());
    await p.click('.estudo-numeros [data-abre="notasMarcas"]');
    await esperar(p, () => { const i = [...document.querySelectorAll(".marca-item")].map((e) => e.innerText); return i.length === 2 && /misericórdia/.test(i[0]) && !/regente/.test(i[0]) && /amou ao mundo/.test(i[1]); });
    await p.click('.marca-item[data-k="PSA.51.1"] button');
    await esperar(p, () => document.querySelectorAll(".marca-item").length === 1 && !/PSA/.test(localStorage.logos_marcas));
    await p.click(".marca-item p");
    await esperar(p, () => document.getElementById("painelNotas").classList.contains("oculto") && location.hash === "#v16");
  });
  await teste("celular: aba Bíblia abre o índice", 390, async (p) => {
    await p.goto(BASE + "/");
    await esperar(p, () => document.documentElement.dataset.pronto);
    await p.click('#abasCel [data-aba="biblia"]');
    await esperar(p, () => !document.getElementById("painelLivros").classList.contains("oculto") && document.querySelector('#listaLivros [data-livro="GEN"]'));
  });
  await teste("Atlas abre num lugar (/?abrir=atlas&lugar=)", 1280, async (p) => {
    await p.goto(BASE + "/?abrir=atlas&lugar=Jerusalem");
    await esperar(p, () => { const f = document.getElementById("fichaLugar"); return f && !f.hidden && /Jerusalém/.test(f.textContent); }, null, 30000);
  });
  await teste("link do plano (/planos/advento/)", 1280, async (p) => {
    await p.goto(BASE + "/planos/advento/");
    await esperar(p, () => !document.getElementById("painelPlanos").classList.contains("oculto"));
  });
  await teste("as aulas: uma aula inteira, com a ida ao capítulo e a volta (/comece/)", 390, async (p) => {
    const aula = JSON.parse(fs.readFileSync(path.join(RAIZ, "data/escola.json"), "utf8")).etapas[0].aulas[0];
    await p.goto(BASE + "/comece/");
    await esperar(p, () => document.documentElement.dataset.pronto && document.querySelector(".ec-agora .ec-bt"));
    await p.click(".ec-agora .ec-bt");
    await esperar(p, (u) => location.pathname === u && document.getElementById("ecSegue"), `/comece/${aula.id}/`);
    await p.click("#ecSegue");
    const f = aula.faca.findIndex((x) => x.marcar), errado = aula.faca[f].partes.findIndex((_, i) => !aula.faca[f].certas.includes(i));
    if (!(await p.isDisabled("#ecSegue"))) throw new Error("a aula seguiu sem a atividade feita");
    const toca = (i) => p.click(`.ec-ativ:nth-child(${f + 1}) .ec-verso button:nth-of-type(${i + 1})`);
    await toca(errado);                                                         // errar explica, não trava
    await esperar(p, () => /Ainda não/.test(document.getElementById("ecCorpo").textContent));
    for (const i of aula.faca[f].certas) await toca(i);
    await esperar(p, () => !document.getElementById("ecSegue").disabled);
    await p.click('.ec-ativ .ec-abrir[href^="/biblia/"]');                      // o capítulo mostra o caminho de volta
    await esperar(p, () => location.pathname.startsWith("/biblia/") && document.querySelectorAll(".volta-aula").length === 2);
    await p.click(".fim-cap + .volta-aula");
    await esperar(p, () => document.getElementById("ecSegue") && !document.getElementById("ecSegue").disabled && document.querySelector(".ec-ativ .boa"));
    await p.click("#ecSegue");
    for (const [k, q] of aula.confira.entries()) await p.click(`.ec-q[data-q="${k}"] button[data-o="${q.c}"]`);
    await p.click("#ecSegue");
    await esperar(p, () => document.querySelector(".ec-pronta") && JSON.parse(localStorage.getItem("logos_planos"))["aula-comecar"][0]);
    await p.click(".ec-pronta .linha");
    await esperar(p, () => document.querySelectorAll(".ec-lista-aulas .ok").length === 1 && /2/.test(document.querySelector(".ec-agora .ec-bt").textContent));
  });
  await teste("as aulas: o fim de uma etapa leva à seguinte", 390, async (p) => {
    const [um, dois] = JSON.parse(fs.readFileSync(path.join(RAIZ, "data/escola.json"), "utf8")).etapas, n = um.aulas.length - 1, ultima = um.aulas[n];
    await p.goto(BASE + "/privacidade/");                                       // só para gravar o progresso antes de o app abrir
    await p.evaluate(([n, id]) => {
      localStorage.setItem("logos_planos", JSON.stringify({ "aula-comecar": Object.fromEntries(Array.from({ length: n }, (_, i) => [i, true])) }));
      localStorage.setItem("logos_aulas", JSON.stringify({ u: id, e: { [id]: { p: 2, m: 2, f: {}, q: {}, t: {} } } }));
    }, [n, ultima.id]);
    await p.goto(BASE + `/comece/${ultima.id}/`);
    await esperar(p, () => document.documentElement.dataset.pronto && document.querySelector(".ec-q"));
    for (const [k, q] of ultima.confira.entries()) await p.click(`.ec-q[data-q="${k}"] button[data-o="${q.c}"]`);
    await p.click("#ecSegue");
    await p.click(`.ec-pronta .ec-bt[href="/comece/${dois.aulas[0].id}/"]`);
    await esperar(p, (u) => location.pathname === u && document.getElementById("ecSegue"), `/comece/${dois.aulas[0].id}/`);
  });
  await teste("Seu caminho: o estudo de hoje já pronto (painel aberto de /comece/)", 390, async (p) => {
    const abrir = async () => {
      await p.goto(BASE + "/comece/");
      await esperar(p, () => document.documentElement.dataset.pronto && document.getElementById("ecEstudo"));
      await p.click("#ecEstudo");
    };
    await abrir();
    await esperar(p, () => document.querySelectorAll(".cmh-previa .cmh-tarefa").length > 2);
    const antes = await p.evaluate(() => document.querySelectorAll(".cmh-previa .cmh-tarefa").length);
    await p.click('[data-min="5"]');                                            // o tempo muda a lista na hora, sem gravar nada
    await esperar(p, (n) => document.querySelectorAll(".cmh-previa .cmh-tarefa").length < n && !localStorage.getItem("logos_caminho"), antes);
    await p.click('[data-obj="original"]');
    await p.click("#cmhGuardar");
    await esperar(p, () => document.querySelectorAll("#conteudoCaminho .cmh-bx").length > 0 && /original/.test(localStorage.getItem("logos_caminho") || ""));
    await p.evaluate(() => { localStorage.removeItem("logos_caminho"); localStorage.removeItem("logos_caminho_hoje"); });
    await abrir();
    await esperar(p, () => document.querySelector(".cmh-previa"));
    await p.click('.cmh-btn[data-comecar="0"]');                                // começar guarda e abre o primeiro passo
    await esperar(p, () => location.pathname === "/biblia/marcos/1/" && /biblia/.test(localStorage.getItem("logos_caminho") || ""));
  });
  await teste("o amém no original leva à explicação em /palavras/", 390, async (p) => {
    await p.goto(BASE + "/biblia/neemias/8/#v6");
    await esperar(p, () => document.documentElement.dataset.pronto && document.querySelector("#v6.ativo, #v6"));
    await p.click("#v6 > p");
    await p.click('#v6 .acao[data-acao="original"]');
    await p.click('#v6 .inter-palavra[data-strong="H543"]');
    await p.click('#v6 .lex-significa');
    await esperar(p, () => location.pathname === "/palavras/amem/" && /isto é firme/.test(document.querySelector(".pl-resumo")?.textContent || ""));
  });
  await teste("o tema Ansiedade, na página e na busca, leva ao estudo", 390, async (p) => {
    await p.goto(BASE + "/temas/ansiedade/");
    await p.locator('main a[href="/estudos/ansiedade/"]').waitFor();
    await p.locator('main a[href="/temas/cuidado/"]').waitFor();
    await p.goto(BASE + "/biblia/joao/3/");
    await p.waitForFunction(() => document.documentElement.dataset.pronto);
    await p.evaluate(async () => { abrirBusca("temas"); document.getElementById("campoBusca").value = "ansiedade"; await buscarTemas(); });
    await p.locator("#buscaResultados [data-n]").first().click();
    await p.locator('.acv-estudo a[href="/estudos/ansiedade/"]').waitFor();
  });
  await teste("Êxodo 25 leva à arca em 3D, nas medidas do texto", 1280, async (p) => {
    p.setDefaultTimeout(90000);
    await p.goto(BASE + "/biblia/exodo/25/");
    await esperar(p, () => document.querySelector(".cap-cabeca .chip-3d") && document.querySelector('#v10 .verso-3d a'));
    await p.click("#v10 .verso-3d a");
    await esperar(p, () => location.pathname === "/3d/tabernaculo/" && document.getElementById("falta3d"));
    await esperar(p, () => document.documentElement.classList.contains("pronto3d") || /não abriu/.test(document.getElementById("falta3d").textContent), null, 90000);
    if (!(await p.evaluate(() => !!window.Sola3D))) {
      if (nomeMotor === "chromium") throw new Error("a cena não abriu");
      return;   // navegador sem WebGL: fica o texto
    }
    const erradas = await p.evaluate(async () => {
      if (Sola3D.estado().atual !== "arca") return ["abriu em " + Sola3D.estado().atual];
      const med = Object.fromEntries((await (await fetch("/data/cenas/tabernaculo.json")).json()).medidas.map((m) => [m.id, m.valor]));
      const { corpos, contas } = Sola3D.mundo, falta = [];
      const conferir = (nome, achado, texto, folga = 0.01) => { if (!(Math.abs(achado - texto) <= folga)) falta.push(`${nome}: ${achado} (o texto diz ${texto})`); };
      // [peça, eixo do comprimento, eixo da largura]: a tenda fica ao longo de x; a arca, atravessada
      for (const [id, c, l, folga] of [["altar", "x", "z"], ["mesa", "x", "z"], ["incenso", "x", "z"], ["arca", "z", "x"], ["atrio", "x", "z", 0.3]]) {
        const b = corpos[id], tam = (e) => b.max[e] - b.min[e];
        conferir(id + ", comprimento", tam(c), med[id + ".c"], folga); conferir(id + ", largura", tam(l), med[id + ".l"], folga);
        conferir(id + ", altura", tam("y"), med[id + ".a"], folga);
      }
      conferir("propiciatório, comprimento", corpos.propiciatorio.max.z - corpos.propiciatorio.min.z, med["propiciatorio.c"]);
      conferir("porta, largura", corpos.porta.max.z - corpos.porta.min.z, med["porta.l"]);
      const n = { "colunas do átrio": med["atrio.sul"] + med["atrio.norte"] + med["atrio.oeste"] + 2 * med["atrio.leste"] + med["porta.colunas"],
        "tábuas": med["tabuas.sul"] + med["tabuas.norte"] + med["tabuas.oeste"] + med["tabuas.cantos"], "bases de prata": med["bases.total"],
        "barras": 3 * med["barras.lado"], "colunas do véu": med["veu.colunas"], "colunas da entrada": med["entrada.colunas"], "pães": med["mesa.paes"],
        "copos dos braços": med["candelabro.bracos"] * med["candelabro.copos"], "copos da haste": med["candelabro.haste"], "lâmpadas": med["candelabro.lampadas"], "querubins": med.querubins };
      for (const k in n) conferir(k, contas[k], n[k], 0);
      return falta;
    });
    if (erradas.length) throw new Error(erradas.join("; "));
  });
  // As outras cenas: cada medida é [nome, o que o modelo tem, o id no texto ou o número esperado, folga]
  // andar a pé: do lugar em que a cena abre, chega-se a cada peça sem atravessar nada (onde há WebGL)
  const A_PE = { "arca-de-noe": ["aposentos", "madeira", "tamanho"], tabernaculo: ["altar", "candelabro", "veu", "arca"], golias: ["couraca", "davi"], templo: ["mar", "santo", "santissimo"], "tumulo-vazio": ["porta", "lugar", "lenco"] };
  for (const [cena, pecas] of Object.entries(A_PE)) await teste("anda-se a pé pela cena " + cena, 1280, async (p) => {
    await p.goto(BASE + "/3d/" + cena + "/");
    await p.waitForFunction(() => document.documentElement.classList.contains("pronto3d") || document.getElementById("aviso3d")?.classList.contains("sem-3d"), null, { timeout: 60000 });
    if (!(await p.evaluate(() => !!window.Sola3D))) return;
    if (!(await p.locator("#btAndar").isVisible())) throw new Error("falta o botão Andar a pé");
    const erros = await p.evaluate((pecas) => {
      const { pe, mundo } = Sola3D, A = mundo.andar, m = pe.mapear(), r = [], c = A.passo ?? 0.5, W = Math.round((A.caixa[2] - A.caixa[0]) / c);
      const livre = () => m.anda[Math.floor((pe.eu.z - A.caixa[1]) / c) * W + Math.floor((pe.eu.x - A.caixa[0]) / c)];
      if (!pe.comecar()) return ["não começa a andar"];
      for (const id of pecas) {
        if (!pe.ir(id)) { r.push("sem caminho até " + id); continue; }
        let n = 0, fora = 0; while (pe.mexendo() && n++ < 3000) { pe.quadro(0.04); if (!livre()) fora++; }
        if (n >= 3000) r.push(id + ": não para de andar"); if (fora) r.push(id + ": passou " + fora + " vezes por dentro de alguma coisa");
        const [x, , z] = mundo.paradas[id].alvo, d = Math.hypot(x - pe.eu.x, z - pe.eu.z); if (id !== "aposentos" && id !== "tamanho" && d > 26) r.push(id + ": parou a " + d.toFixed(1) + " côvados");
        if (Sola3D.estado().atual !== id) r.push("chegou a " + id + " com a explicação de " + Sola3D.estado().atual);
      }
      return r;
    }, pecas);
    if (erros.length) throw new Error(erros.join("; "));
    await p.evaluate(() => new Promise((r) => { Sola3D.pe.avancar(-0.3); let n = 0; const f = () => ++n > 4 ? r() : requestAnimationFrame(f); f(); }));   // e desenha uns quadros a pé: erro ali reprova
  });

  const CENAS_3D = {
    "arca-de-noe": (c, n) => [["comprimento", c.arca[0], "arca.c"], ["largura", c.arca[2], "arca.l"], ["altura", c.arca[1], "arca.a"], ["pisos", n.pisos, "pisos"], ["pessoas", n.pessoas, "pessoas"]],
    golias: (c, n) => [["altura de Golias", c.golias[1], "golias.a", 0.03], ["ponta da lança, em siclos", n.ponta, "ponta", 1], ["pedras", n.pedras, "pedras"]],
    templo: (c, n, b) => [["comprimento", b.frente.min.x - b.fundo.max.x, "casa.c"], ["largura", b.paredeS.min.z - b.paredeN.max.z, "casa.l"], ["altura", b.teto.min.y - b.piso.max.y, "casa.a"],
      ["pórtico, de lado a lado", b.porticoS.min.z - b.porticoN.max.z, "portico.c"], ["pórtico, profundidade", c.porticoN[0], "portico.l"], ["Santo dos Santos, comprimento", c.tetoS[0], "santissimo.c"], ["Santo dos Santos, altura", b.tetoS.min.y - b.piso.max.y, "santissimo.a"],
      ["aposentos de baixo", n.camara1, "camara1"], ["aposentos do meio", n.camara2, "camara2"], ["aposentos de cima", n.camara3, "camara3"], ["coluna", c.jaquim[1], "coluna.a"], ["volta da coluna", n.volta, "coluna.v"], ["capitel", c.capitelboaz[1], "capitel.a"], ["romãs", n.romas, "romas"],
      ["mar", c.mar[0], "mar.d", 0.03], ["mar, altura", c.mar[1], "mar.a"], ["bois", n.bois, "bois"], ["altar", c.altar[0], "altar.c"], ["altar, largura", c.altar[2], "altar.l"], ["altar, altura", c.altar[1], "altar.a"],
      ["bases", n.bases, "bases"], ["base", c.base[0], "base.c"], ["roda", c.roda[1], "roda"], ["pia", c.fonte[0], "fonte.d", 0.03], ["querubim, altura", c.querubimN[1], "querubim.a", 0.03], ["querubim, as duas asas", c.querubimS[2] / 2, "asa", 0.03],
      ["candelabros", n.candelabros, "candelabros"], ["lâmpadas", n.lampadas, 70], ["mesas", n.mesas, "mesas"]],
    "tumulo-vazio": (c) => [["o lenço está lá", c.lenco ? 1 : 0, 1]],
  };
  for (const [cena, medir] of Object.entries(CENAS_3D)) await teste("a cena " + cena + " abre e segue as medidas do texto", 1280, async (p) => {
    p.setDefaultTimeout(90000);
    await p.goto(BASE + "/3d/" + cena + "/");
    await esperar(p, () => document.documentElement.classList.contains("pronto3d") || /não abriu/.test(document.getElementById("falta3d").textContent), null, 90000);
    if (!(await p.evaluate(() => !!window.Sola3D))) {
      if (nomeMotor === "chromium") throw new Error("a cena não abriu");
      return;   // navegador sem WebGL: fica o texto
    }
    const { med, tam, contas, caixas } = await p.evaluate(async (cena) => {
      const { corpos, contas } = Sola3D.mundo, v = (x) => ({ x: x.x, y: x.y, z: x.z });
      return { contas, med: Object.fromEntries((await (await fetch(`/data/cenas/${cena}.json`)).json()).medidas.map((m) => [m.id, m.valor])),
        tam: Object.fromEntries(Object.entries(corpos).map(([k, b]) => [k, [b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z]])), caixas: Object.fromEntries(Object.entries(corpos).map(([k, b]) => [k, { min: v(b.min), max: v(b.max) }])) };
    }, cena);
    const erradas = medir(tam, contas, caixas).map(([nome, tem, id, folga = 0.01]) => [nome, tem, typeof id === "number" ? id : med[id], folga]).filter(([, tem, texto, folga]) => !(Math.abs(tem - texto) <= folga));
    if (erradas.length) throw new Error(erradas.map(([nome, tem, texto]) => `${nome}: ${tem} (o texto diz ${texto})`).join("; "));
  });
  await teste("endereço desconhecido abre o app (404.html)", 1280, async (p) => {
    const r = await p.goto(BASE + "/nao-existe/");
    if (r.status() !== 404) throw new Error("esperava 404, veio " + r.status());
    p.erros = p.erros.filter((x) => !x.startsWith("404 /nao-existe"));
    await esperar(p, () => document.documentElement.dataset.pronto && document.querySelector(".inicio"));
  });
  for (const u of rapido ? AVULSAS.slice(0, 6) : AVULSAS) {
    await teste(`página ${u}`, 390, async (p) => {
      const r = await p.goto(BASE + u, { waitUntil: "load" });
      if (r.status() !== 200) throw new Error("status " + r.status());
      if (!(await p.$("h1, .verso, main"))) throw new Error("sem conteúdo");
    });
  }
  await nav.close();
  return { falhas, feitos };
}

(async () => {
  const qual = arg("--navegador") || "todos", rapido = process.argv.includes("--rapido");
  const motores = [["chromium", chromium], ["webkit", webkit]].filter(([n]) => qual === "todos" || qual === n);
  const srv = servidor();
  let erro = false;
  for (const [nome, motor] of motores) {
    let r;
    try { r = await testar(motor, nome, rapido); }
    catch (e) {
      // o WebKit pode não estar instalado na máquina (no CI, está): sem ele, avisa e segue, a não ser que tenha sido pedido
      if (qual === "todos" && nome === "webkit" && /Executable doesn't exist|browserType.launch/.test(String(e))) {
        console.log(`(${nome} não instalado aqui: pulei)`); continue;
      }
      throw e;
    }
    console.log(`\n${nome}: ${r.feitos.length} ok, ${r.falhas.length} com problema`);
    for (const f of r.falhas) console.log(`  ✗ ${f}`);
    if (r.falhas.length) erro = true;
  }
  srv.close();
  if (erro) { console.log("\nAlgum teste de navegação falhou."); process.exit(1); }
  console.log("\nTodos os testes de navegação passaram.");
})().catch((e) => { console.error(e); process.exit(1); });
