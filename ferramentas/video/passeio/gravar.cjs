/* Vídeo de divulgação de uma cena de /3d/ (1080×1920, 30 qps): a câmera anda dentro da própria cena do site, com textos e música.
     python3 -m http.server 8000 &
     node ferramentas/video/passeio/gravar.cjs tabernaculo --previa 0,4,8     fotos pequenas numa folha só (saida/<cena>-folha.jpg)
     node ferramentas/video/passeio/gravar.cjs tabernaculo                    o vídeo inteiro (~20 min; retoma os quadros já feitos)
     node ferramentas/video/passeio/gravar.cjs tabernaculo --artes            as artes de feed e stories (a de stories serve de capa)
   O relógio é nosso, não o do navegador: cada quadro sai igual, no tempo dele, mesmo num computador lento. O site não muda:
   o motor.js é servido aqui com três linhas a mais, que entregam a câmera a este script. */
const { chromium } = require("playwright");
const fs = require("fs"), path = require("path"), { execFileSync, spawn } = require("child_process");
const SITE = process.env.SITE || "http://localhost:8000", RAIZ = path.resolve(__dirname, "../../.."), QPS = 30;
const cena = process.argv[2], ep = require(path.join(__dirname, cena + ".cjs"));
const arg = (n) => { const i = process.argv.indexOf("--" + n); return i < 0 ? null : process.argv[i + 1]; };
const SAIDA = path.join(RAIZ, "ferramentas/video/saida"), QUADROS = path.join(RAIZ, "ferramentas/video/quadros/passeio-" + cena);
fs.mkdirSync(SAIDA, { recursive: true }); fs.mkdirSync(QUADROS, { recursive: true });
const ARGS = ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"];

async function abrir(nav, w, h) {
  const p = await (await nav.newContext({ viewport: { width: w, height: h }, serviceWorkers: "block" })).newPage();
  p.on("pageerror", (e) => { console.error("ERRO na página:", e.message); process.exitCode = 1; });
  await p.route("**/cenas/motor.js*", (r) => {
    const de = fs.readFileSync(path.join(RAIZ, "cenas/motor.js"), "utf8");
    const para = de.replace("function quadro(agora) {", "function quadro(agora) { if (window.__parar) return;")
      .replace("window.Sola3D = {", "window.__m = { T, espaco, camera, desenhista, mundo, suave, tela }; window.Sola3D = {");
    if (!para.includes("__parar") || !para.includes("__m = {")) throw new Error("o motor.js mudou: acerte as trocas deste script");
    r.fulfill({ body: para, contentType: "text/javascript" });
  });
  await p.goto(`${SITE}/3d/${ep.cena}/`);
  await p.waitForSelector("html.pronto3d", { timeout: 120000 });
  await p.evaluate(({ ep, w, h }) => {
    window.__parar = true;
    const { T, camera, desenhista, mundo, espaco, suave, tela } = window.__m, K = ep.camera, pen = ep.penumbra;
    // curva suave que passa por todos os pontos no tempo de cada um (Hermite, com a inclinação média dos vizinhos)
    const val = (k) => [...k[1], ...k[2], k[3]], P = K.map(val), n = P[0].length;
    const inc = K.map((k, i) => P[i].map((_, j) => {
      if (i === 0 || i === K.length - 1) return 0;
      const a = (P[i][j] - P[i - 1][j]) / (K[i][0] - K[i - 1][0]), b = (P[i + 1][j] - P[i][j]) / (K[i + 1][0] - K[i][0]);
      return a * b <= 0 ? 0 : 2 * a * b / (a + b);          // sem passar do ponto
    }));
    const em = (t) => {
      let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++;
      const d = K[i + 1][0] - K[i][0], u = Math.min(1, Math.max(0, (t - K[i][0]) / d)), u2 = u * u, u3 = u2 * u;
      return Array.from({ length: n }, (_, j) => (2 * u3 - 3 * u2 + 1) * P[i][j] + (u3 - 2 * u2 + u) * d * inc[i][j] + (3 * u2 - 2 * u3) * P[i + 1][j] + (u3 - u2) * d * inc[i + 1][j]);
    };
    const rampa = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
    window.quadroEm = (t, fixa) => {
      const v = fixa ? [...fixa[0], ...fixa[1], fixa[2]] : em(t);
      if (Math.abs(desenhista.domElement.width - w) > 1) { desenhista.setPixelRatio(1); desenhista.setSize(w, h, false); }
      camera.aspect = w / h; camera.fov = v[6]; camera.updateProjectionMatrix();
      camera.position.set(v[0], v[1], v[2]); camera.lookAt(v[3], v[4], v[5]); camera.updateMatrixWorld();
      mundo.portais.forEach((p, i) => {
        let k = 0;
        for (const [ini, quer] of ep.portas[i] || []) if (t >= ini) { const u = rampa(ini, ini + 1.5, t); k += (quer - k) * u; }
        p.abrir(suave(Math.min(1, Math.max(0, k))));
      });
      mundo.quadro(t, 1 / 30, pen && t >= pen.quando && t < pen.quando + 3 ? { position: new T.Vector3(...pen.dentro) } : camera);
      const base = desenhista.toneMappingExposure;
      if (pen) desenhista.toneMappingExposure = base * (t < pen.quando ? 1 - 0.75 * rampa(pen.quando - 0.45, pen.quando, t) : 0.25 + 0.75 * rampa(pen.quando, pen.quando + 1.3, t));
      desenhista.render(espaco, camera);
      const foto = tela.toDataURL("image/jpeg", 0.95);
      desenhista.toneMappingExposure = base;
      return foto.slice(23);
    };
  }, { ep, w, h });
  return p;
}
const gravarJpg = (arq, b64) => { fs.writeFileSync(arq + ".tmp", Buffer.from(b64, "base64")); fs.renameSync(arq + ".tmp", arq); };

/** os textos em cima da cena e o cartão final, cada um um PNG */
async function textos(nav, w = 1080, h = 1920) {
  const p = await (await nav.newContext({ viewport: { width: w, height: h }, serviceWorkers: "block" })).newPage();
  await p.goto(SITE + "/privacidade/");
  await p.setContent(`<!doctype html><meta charset="utf-8"><base href="${SITE}/"><style>
    @font-face{font-family:CG;src:url(/fontes/${fonte("cormorant", "600")}) format("woff2");font-weight:600}
    @font-face{font-family:IN;src:url(/fontes/${fonte("inter", "500")}) format("woff2");font-weight:100 900}
    *{box-sizing:border-box;margin:0;font-variant-numeric:lining-nums!important}body{width:${w}px;height:${h}px;overflow:hidden}
    .t{position:absolute;left:0;right:0;bottom:0;height:1180px;padding:0 84px 440px;display:flex;flex-direction:column;justify-content:flex-end;
      background:linear-gradient(transparent,rgba(20,12,5,.30) 30%,rgba(20,12,5,.74) 62%,rgba(20,12,5,.86));color:#fff6e4}
    .t b{font:600 82px/1.06 CG,serif;text-wrap:balance;text-shadow:0 2px 22px rgba(20,12,5,.55)}
    .t.g b{font-size:112px;line-height:1}
    .t span{font:500 33px/1 IN,sans-serif;color:#f0d9a8;margin-top:30px}
  </style><div id="x"></div>`);
  const arqs = [];
  for (const [i, x] of ep.textos.entries()) {
    await p.evaluate(async (x) => { document.getElementById("x").innerHTML = `<div class="t${x.grande ? " g" : ""}"><b>${x.titulo}</b>${x.ref ? `<span>${x.ref}</span>` : ""}</div>`; await document.fonts.ready; }, x);
    await p.waitForTimeout(120);
    const a = path.join(QUADROS, `texto-${i}.png`); await p.screenshot({ path: a, omitBackground: true }); arqs.push(a);
  }
  await p.context().close();
  return arqs;
}
function fonte(nome, peso) {
  const l = fs.readdirSync(path.join(RAIZ, "fontes")).filter((f) => f.endsWith(".woff2") && f.toLowerCase().includes(nome) && !/ital/i.test(f));
  return l.find((f) => f.includes(peso) && /latin(?!-ext)/.test(f)) || l.find((f) => f.includes(peso)) || l.find((f) => !/ext/.test(f)) || l[0];
}

/** o cartão final: o celular com a página de verdade aberta */
async function cartao(nav) {
  const f = ep.final, c = await nav.newContext({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, serviceWorkers: "block", reducedMotion: "reduce" });
  const p = await c.newPage();
  await p.goto(`${SITE}/3d/${ep.cena}/${f.tela}`); await p.waitForSelector("html.pronto3d", { timeout: 120000 });
  await p.click("#btMedidas"); await p.evaluate(() => { document.documentElement.style.scrollBehavior = "auto"; document.getElementById("palco3d").scrollIntoView({ block: "start" }); scrollBy(0, -64); });
  await p.waitForTimeout(2500);
  const foto = (await p.screenshot({ type: "jpeg", quality: 92 })).toString("base64"); await c.close();
  const q = await (await nav.newContext({ viewport: { width: 1080, height: 1920 }, serviceWorkers: "block" })).newPage();
  await q.goto(SITE + "/privacidade/");
  await q.setContent(`<!doctype html><meta charset="utf-8"><style>
    @font-face{font-family:CG;src:url(/fontes/${fonte("cormorant", "600")}) format("woff2");font-weight:600}
    @font-face{font-family:IN;src:url(/fontes/${fonte("inter", "500")}) format("woff2");font-weight:100 900}
    /* o Instagram cobre o pé da tela com a legenda: título e endereço ficam em cima e o celular sai por baixo */
    *{box-sizing:border-box;margin:0;font-variant-numeric:lining-nums!important}body{width:1080px;height:1920px;overflow:hidden;background:#FAF7F0;color:#2b2119;text-align:center}
    h1{font:600 104px/1 CG,serif;margin:210px 80px 0;text-wrap:balance}
    b{display:block;font:600 84px/1 CG,serif;color:#8C2D23;margin-top:40px}
    p{font:500 32px/1.45 IN,sans-serif;color:#5b4c3e;margin:26px 150px 0;text-wrap:balance}
    .cel{width:660px;height:1320px;margin:56px auto 0;border-radius:82px;background:#1d1a17;padding:18px;box-shadow:0 34px 80px rgba(60,35,15,.30)}
    .cel img{width:100%;height:100%;object-fit:cover;object-position:top;border-radius:65px;display:block}
  </style><h1>${f.titulo}</h1><b>${f.endereco}</b><p>${f.texto}</p><div class="cel"><img src="data:image/jpeg;base64,${foto}"></div>`);
  await q.evaluate(() => document.fonts.ready); await q.waitForTimeout(300);
  const a = path.join(QUADROS, "final.png"); await q.screenshot({ path: a }); await q.context().close(); return a;
}

/** as artes paradas: a própria cena de fundo, o título no céu e o endereço no pé */
async function artes(nav) {
  const x = ep.arte;
  for (const [nome, h] of [["feed", 1350], ["stories", 1920]]) {
    const p = await abrir(nav, 1080, h), b = await p.evaluate(([c, t]) => window.quadroEm(t, c), [x[nome], 3]); await p.context().close();
    const q = await (await nav.newContext({ viewport: { width: 1080, height: h }, serviceWorkers: "block" })).newPage(), alto = nome === "stories";
    await q.goto(SITE + "/privacidade/");
    await q.setContent(`<!doctype html><meta charset="utf-8"><style>
      @font-face{font-family:CG;src:url(/fontes/${fonte("cormorant", "600")}) format("woff2");font-weight:600}
      @font-face{font-family:IN;src:url(/fontes/${fonte("inter", "500")}) format("woff2");font-weight:100 900}
      *{box-sizing:border-box;margin:0;font-variant-numeric:lining-nums!important}body{width:1080px;height:${h}px;overflow:hidden;position:relative;color:#2a1a0e}
      img{position:absolute;inset:0;width:100%;height:100%}
      .c{position:absolute;left:0;right:0;top:0;height:${alto ? 1000 : 640}px;padding:${alto ? 300 : 96}px 76px 0;background:linear-gradient(rgba(250,243,228,.93) ${alto ? 48 : 40}%,rgba(250,243,228,0))}
      h1{font:600 ${alto ? 152 : 144}px/.94 CG,serif;letter-spacing:-.01em}
      .c p{font:500 ${alto ? 40 : 37}px/1.3 IN,sans-serif;margin-top:34px;color:#6a2a1f}
      .b{position:absolute;left:0;right:0;bottom:0;padding:${alto ? 330 : 270}px 76px ${alto ? 340 : 72}px;background:linear-gradient(transparent,rgba(24,14,6,.9) ${alto ? 42 : 68}%);color:#fff6e4;display:flex;justify-content:space-between;align-items:baseline}
      .b b{font:600 62px/1 CG,serif}.b span{font:500 28px/1 IN,sans-serif;color:#f0d9a8}
    </style><img src="data:image/jpeg;base64,${b}"><div class="c"><h1>${x.titulo}</h1><p>${x.texto}</p></div><div class="b"><b>${x.endereco}</b><span>De graça, sem anúncios</span></div>`);
    await q.evaluate(() => document.fonts.ready); await q.waitForTimeout(300);
    const a = path.join(SAIDA, `${cena}-3d-${nome}.png`); await q.screenshot({ path: a }); console.log(a); await q.context().close();
  }
}

(async () => {
  const nav = await chromium.launch({ args: ARGS });
  const total = Math.round(ep.duracao * QPS);
  if (arg("previa")) {
    const ts = arg("previa").split(",").map(Number), p = await abrir(nav, 360, 640), pngs = arg("sem-texto") ? [] : await textos(nav);
    const fotos = [];
    for (const t of ts) {
      const b = await p.evaluate((t) => window.quadroEm(t), t), i = ep.textos.findIndex((x) => t >= x.de && t <= x.ate);
      fotos.push(`<figure><img src="data:image/jpeg;base64,${b}">${i >= 0 && pngs[i] ? `<img src="data:image/png;base64,${fs.readFileSync(pngs[i]).toString("base64")}">` : ""}<figcaption>${t}s</figcaption></figure>`);
    }
    const q = await (await nav.newContext({ viewport: { width: 6 * 306, height: 100 } })).newPage();
    await q.setContent(`<style>body{margin:0;display:grid;grid-template-columns:repeat(6,300px);gap:6px;background:#222}figure{margin:0;position:relative;height:533px}img{position:absolute;inset:0;width:300px;height:533px}figcaption{position:absolute;left:6px;top:4px;font:600 15px sans-serif;color:#fff;background:#0009;padding:1px 6px}</style>${fotos.join("")}`);
    const a = path.join(SAIDA, cena + "-folha.jpg"); await q.screenshot({ path: a, type: "jpeg", quality: 85, fullPage: true }); console.log(a);
    return nav.close();
  }
  if (arg("parte")) {           // um dos navegadores do vídeo: os quadros k, k+N, k+2N…
    const [k, N] = arg("parte").split("/").map(Number), p = await abrir(nav, 1080, 1920);
    for (let i = k; i < total; i += N) {
      const a = path.join(QUADROS, `q${String(i).padStart(5, "0")}.jpg`); if (fs.existsSync(a)) continue;
      gravarJpg(a, await p.evaluate((t) => window.quadroEm(t), i / QPS));
    }
    return nav.close();
  }
  if (process.argv.includes("--artes")) { await artes(nav); return nav.close(); }
  if (arg("cartao")) { console.log(await cartao(nav)); return nav.close(); }
  const pngs = await textos(nav), fim = await cartao(nav); await nav.close();
  const N = +(arg("maquinas") || 3);
  const passo = setInterval(() => console.log(`${fs.readdirSync(QUADROS).filter((f) => /^q\d+\.jpg$/.test(f)).length} de ${total} quadros`), 60000);
  await Promise.all(Array.from({ length: N }, (_, k) => new Promise((ok, erro) => spawn(process.execPath, [__filename, cena, "--parte", `${k}/${N}`], { stdio: "inherit" }).on("exit", (c) => c ? erro(new Error("parte " + k)) : ok()))));
  clearInterval(passo);
  montar(pngs, fim);
})().catch((e) => { console.error(e); process.exit(1); });

function montar(pngs, fim) {
  const T = ep.duracao, F = ep.final.dura, D = 0.5, dura = T + F - D, musica = path.join(RAIZ, "ferramentas/video/narrado/entrada/musica.mp3");
  const ent = ["-framerate", String(QPS), "-i", path.join(QUADROS, "q%05d.jpg")], filtro = ["[0:v]format=yuv420p,setsar=1[v0]"];
  pngs.forEach((a, i) => {
    const x = ep.textos[i], d = x.ate - x.de; ent.push("-loop", "1", "-t", d.toFixed(2), "-framerate", String(QPS), "-i", a);
    filtro.push(`[${i + 1}:v]format=rgba,fade=t=in:st=0:d=0.45:alpha=1,fade=t=out:st=${(d - 0.4).toFixed(2)}:d=0.4:alpha=1,setpts=PTS+${x.de}/TB[t${i}]`);
    filtro.push(`[v${i}][t${i}]overlay=0:0:eof_action=pass[v${i + 1}]`);
  });
  const n = pngs.length + 1; ent.push("-loop", "1", "-t", String(F), "-framerate", String(QPS), "-i", fim, "-i", musica);
  filtro.push(`[${n}:v]format=yuv420p,setsar=1,fps=${QPS}[f]`, `[v${pngs.length}]fps=${QPS}[c]`, `[c][f]xfade=transition=fade:duration=${D}:offset=${T - D}[v]`);
  filtro.push(`[${n + 1}:a]atrim=0:${dura},afade=t=in:st=0:d=0.8,afade=t=out:st=${dura - 3}:d=3,loudnorm=I=-16:TP=-1.5:LRA=11,aresample=44100[a]`);
  const a = path.join(SAIDA, cena + "-3d.mp4");
  execFileSync("ffmpeg", ["-y", "-v", "error", ...ent, "-filter_complex", filtro.join(";"), "-map", "[v]", "-map", "[a]", "-t", String(dura), "-c:v", "libx264", "-preset", "medium", "-crf", "19", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", a], { stdio: "inherit" });
  console.log(a);
}
