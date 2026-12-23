/* Sola em 3D: o motor comum das cenas de /3d/. Cuida da câmera (paradas, passeio de uma à outra, girar e aproximar), dos
   nomes clicáveis, das medidas, do painel com a explicação e do ritmo de desenho. Cada cena (cenas/<id>.js) só monta os
   modelos e diz onde ficam as paradas. O texto vem pronto da página (seções #t-<parada>), então sem WebGL a página continua
   inteira para ler. */

export function abrir(T, cena, extra, passos) {
  const $ = (id) => document.getElementById(id);
  const palco = $("palco3d"), tela = $("tela3d"), marcas = $("marcas3d"), painel = $("painel3d");
  const dados = JSON.parse($("dados3d").textContent);
  const medida = Object.fromEntries(dados.medidas.map((m) => [m.id, m.valor]));
  const M = (id) => { if (!(id in medida)) throw new Error("medida sem versículo: " + id); return medida[id]; };
  const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const toque = matchMedia("(pointer: coarse)").matches;

  const desenhista = new T.WebGLRenderer({ canvas: tela, antialias: true, powerPreference: "high-performance" });
  desenhista.outputColorSpace = T.SRGBColorSpace;
  desenhista.toneMapping = T.ACESFilmicToneMapping;
  desenhista.shadowMap.enabled = true;
  desenhista.shadowMap.type = T.PCFShadowMap;
  desenhista.shadowMap.autoUpdate = false;
  let nitidez = Math.min(devicePixelRatio || 1, 2);

  const espaco = new T.Scene();
  const camera = new T.PerspectiveCamera(50, 1, 0.12, 1100);
  const pecas = { T, espaco, M, desenhista, calmo, toque, ...oficina(T) };
  const mundo = cena.montar(extra ? { ...pecas, ...extra.cenario(pecas) } : pecas);
  if (mundo.perto) camera.near = mundo.perto;   // cena grande: enxerga mais longe
  if (mundo.longe) camera.far = mundo.longe;
  desenhista.shadowMap.needsUpdate = true;

  // ---------- câmera ----------
  const paradas = dados.paradas, ordem = paradas.map((p) => p.id);
  const alvo = new T.Vector3(), polar = { r: 10, th: 0, ph: 1 }, giro = { th: 0, ph: 0 };
  let atual = null, pe = null, voo = null, sujo = 3, ativo = performance.now(), retrato = 1;

  const vet = (a) => new T.Vector3(a[0], a[1], a[2]);
  /** a posição da parada: numa tela em pé, a câmera se afasta (recuo) para a peça caber na largura, ou usa a posição emPe */
  function posicao(id) {
    const p = mundo.paradas[id], [pos, olha] = p.emPe && retrato > 1.3 ? p.emPe : [p.pos, p.alvo], a = vet(olha), v = vet(pos).sub(a);
    v.multiplyScalar(1 + (p.recuo ?? 0.35) * Math.max(0, retrato - 1));
    return { pos: prender(a.clone().add(v), p), alvo: a };
  }
  function prender(v, p) {
    if (p.caixa) { v.x = T.MathUtils.clamp(v.x, p.caixa[0], p.caixa[3]); v.y = T.MathUtils.clamp(v.y, p.caixa[1], p.caixa[4]); v.z = T.MathUtils.clamp(v.z, p.caixa[2], p.caixa[5]); }
    return v;
  }
  function lerPolar(pos) {
    const d = pos.clone().sub(alvo);
    polar.r = d.length(); polar.ph = Math.acos(T.MathUtils.clamp(d.y / polar.r, -1, 1)); polar.th = Math.atan2(d.z, d.x);
  }
  function aplicarPolar() {
    const p = mundo.paradas[atual], s = Math.sin(polar.ph);
    const v = new T.Vector3(Math.cos(polar.th) * s, Math.cos(polar.ph), Math.sin(polar.th) * s).multiplyScalar(polar.r).add(alvo);
    camera.position.copy(prender(v, p)); camera.lookAt(alvo);
  }

  /** ir a uma parada: passa pelas portas entre uma zona e outra (a câmera não atravessa parede) */
  function ir(id, { corte = false, historico = true, refazer = false } = {}) {
    if (!mundo.paradas[id] || (id === atual && !refazer && !pe?.ativo)) return;
    const de = atual, fim = posicao(id), aPe = !!pe?.ativo, lugar = aPe && mundo.andar.zona?.(camera.position.x, camera.position.z);
    if (aPe) { camera.getWorldDirection(alvo).multiplyScalar(5).add(camera.position); pe.sair(); mostrarPe(); }
    if (!refazer || aPe) mudarPainel(id);
    if (historico) history.replaceState(history.state, "", id === ordem[0] ? location.pathname : "#" + id);
    atual = id; giro.th = giro.ph = 0;
    mundo.aoChegar?.(id); mostrarPe();
    if (corte || calmo || !de) {
      voo = null; focar(lente(id)); alvo.copy(fim.alvo); lerPolar(fim.pos); aplicarPolar(); sujo = 3; mostrarMedidas(); return;
    }
    const zona = (p) => mundo.zonas.indexOf(paradas[ordem.indexOf(p)].zona);
    const pts = [camera.position.clone()], olhos = [alvo.clone()], cruza = [];
    const a = lugar ? mundo.zonas.indexOf(lugar) : zona(de), b = zona(id), alto = aPe ? mundo.paradas[id].alto && camera.position.y > 12 : mundo.paradas[de].alto || mundo.paradas[id].alto;
    const passo = b > a ? 1 : -1;
    for (let z = a; z !== b; z += passo) {
      const porta = mundo.portais[passo > 0 ? z : z - 1];
      if (porta.sobrevoa && alto) continue;
      cruza.push(porta);
      const c = vet(porta.ponto), n = vet(porta.dentro);   // dentro: o sentido de quem entra
      const antes = c.clone().addScaledVector(n, -4 * passo), depois = c.clone().addScaledVector(n, 1.5 * passo);
      if (alto && passo > 0 && cruza.length === 1) { const longe = c.clone().addScaledVector(n, -16); longe.y += 4; pts.push(longe); olhos.push(c.clone().addScaledVector(n, 6)); }
      pts.push(antes, depois);
      const frente = c.clone().addScaledVector(n, 9 * passo);
      olhos.push(frente, frente.clone().addScaledVector(n, 2 * passo));
      if (alto && passo < 0 && z - 1 <= 1) { const longe = c.clone().addScaledVector(n, -16); longe.y += 7; pts.push(longe); olhos.push(c.clone().addScaledVector(n, -4)); }
    }
    pts.push(fim.pos); olhos.push(fim.alvo);
    const curva = new T.CatmullRomCurve3(pts, false, "centripetal"), olhar = new T.CatmullRomCurve3(olhos, false, "centripetal");
    curva.arcLengthDivisions = 400;
    const dur = T.MathUtils.clamp(0.9 + Math.sqrt(curva.getLength()) * 0.32, 1.3, 5);
    voo = { curva, olhar, t: 0, dur, cruza, fim, f0: camera.fov, f1: lente(id) };
    limparMedidas();
  }
  const suave = (t) => t * t * t * (t * (t * 6 - 15) + 10);

  // ---------- gestos ----------
  const dedos = new Map(); let andou = 0, vao = 0;
  tela.addEventListener("pointerdown", (e) => {
    tela.setPointerCapture(e.pointerId); dedos.set(e.pointerId, { x: e.clientX, y: e.clientY }); andou = dedos.size > 1 ? 99 : 0;
    if (dedos.size === 2) vao = distancia();
    palco.classList.add("mexeu");
  });
  const distancia = () => { const [a, b] = [...dedos.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
  tela.addEventListener("pointermove", (e) => {
    const d = dedos.get(e.pointerId);
    if (!d) { if (!toque) passar(e); return; }
    const dx = e.clientX - d.x, dy = e.clientY - d.y; d.x = e.clientX; d.y = e.clientY;
    andou += Math.abs(dx) + Math.abs(dy); acordar();
    if (voo) return;
    if (dedos.size === 2) { const v = distancia(); if (vao > 0) { if (pe?.ativo) pe.avancar((v - vao) * 0.03); else aproximar(vao / v); } vao = v; return; }
    if (andou < 5) return;
    const f = 4.2 / Math.max(tela.clientHeight, 420);
    if (pe?.ativo) { pe.girar(dx * f * 0.62, dy * f * 0.62); return; }
    giro.th = dx * f; giro.ph = -dy * f * 0.8; girar(giro.th, giro.ph);
  });
  const soltar = (e) => {
    if (!dedos.delete(e.pointerId)) return;
    if (e.type === "pointerup" && andou < 7 && !voo) {
      if (pe?.ativo) { pe.parar(); caminhar(e); return; }
      const id = apontar(e);
      if (id && id !== atual) ir(id); else if (pe?.pode(atual)) caminhar(e);
    }
  };
  // ---------- a pé: clicar no chão e andar até lá (cenas/andar.js) ----------
  const btPe = $("btAndar");
  const mirar = (e) => { const r = tela.getBoundingClientRect(); return pe.mirar(e.clientX - r.left, e.clientY - r.top, r.width, r.height, atual); };
  function comoAndar() {   // algumas paradas são outra hora da cena: quem sai andando dela vai para a hora em que se anda
    const id = mundo.andar.como?.[atual]; if (id && id !== atual) chegarPe(id);
  }
  function caminhar(e) {
    const antes = pe.ativo, m = mirar(e); if (!pe.clicar(m)) return;
    if (!antes) comecou();
  }
  function comecou() { limparMedidas(); comoAndar(); mostrarPe(); giro.th = giro.ph = 0; sujo = 3; palco.classList.add("mexeu"); if (!comecou.foi) { comecou.foi = true; window.SolaContar?.("ferr:andar3d"); } }
  function chegarPe(id) { if (id === atual) return; mudarPainel(id); history.replaceState(history.state, "", id === ordem[0] ? location.pathname : "#" + id); atual = id; mundo.aoChegar?.(id); if (medindo) mostrarMedidas(); mostrarPe(); }
  function mostrarPe() { if (!btPe) return; btPe.hidden = !pe || !(pe.ativo || pe.pode(atual)); btPe.setAttribute("aria-pressed", !!pe?.ativo); btPe.querySelector("span").textContent = pe?.ativo ? "Parar de andar" : "Andar a pé"; }
  btPe?.addEventListener("click", () => { palco.classList.add("mexeu"); if (pe.ativo) ir(atual, { refazer: true, historico: false }); else if (!voo && pe.comecar()) comecou(); tela.focus({ preventScroll: true }); acordar(); });
  let passou = 0;
  function passar(e) {
    const id = pe?.ativo || voo ? null : apontar(e); tela.style.cursor = id ? "pointer" : "grab";
    if (!pe || voo || pe.indo || !(pe.ativo || pe.pode(atual)) || performance.now() - passou < 70) return;
    const t0 = performance.now(), m = id ? null : mirar(e); pe.mostrar(m); passou = performance.now() + (performance.now() - t0) * 4; if (m) tela.style.cursor = "pointer"; sujo = Math.max(sujo, 2);   // aparelho lento mira menos vezes
  }
  tela.addEventListener("pointerleave", () => { pe?.mostrar(null); sujo = 2; });
  addEventListener("blur", () => pe?.soltarTeclas());
  tela.addEventListener("blur", () => pe?.soltarTeclas());
  tela.addEventListener("keyup", (e) => { pe?.tecla(e, false); });
  tela.addEventListener("pointerup", soltar); tela.addEventListener("pointercancel", soltar);
  tela.addEventListener("wheel", (e) => { e.preventDefault(); if (pe?.ativo) pe.avancar(-T.MathUtils.clamp(e.deltaY, -80, 80) * 0.006); else if (!voo) aproximar(Math.exp(T.MathUtils.clamp(e.deltaY, -80, 80) * 0.0022)); }, { passive: false });
  tela.addEventListener("keydown", (e) => {
    const g = { ArrowLeft: [-0.12, 0], ArrowRight: [0.12, 0], ArrowUp: [0, -0.08], ArrowDown: [0, 0.08] }[e.key];
    if (voo || e.ctrlKey || e.metaKey || e.altKey) return;
    if (pe && !pe.ativo && /^Key[WASD]$/.test(e.code) && pe.pode(atual) && pe.comecar()) comecou();
    if (pe?.ativo) { if (pe.tecla(e, true)) { e.preventDefault(); acordar(); } return; }
    if (g) { girar(...g); e.preventDefault(); } else if (e.key === "+" || e.key === "=") aproximar(0.88); else if (e.key === "-") aproximar(1.14);
  });
  function girar(dth, dph) {
    const p = mundo.paradas[atual];
    polar.th += dth; polar.ph = T.MathUtils.clamp(polar.ph + dph, p.ph?.[0] ?? 0.25, p.ph?.[1] ?? 1.52);
    aplicarPolar(); acordar();
  }
  function aproximar(k) {
    const p = mundo.paradas[atual], base = vet(p.pos).distanceTo(vet(p.alvo));
    polar.r = T.MathUtils.clamp(polar.r * k, base * (p.zoom?.[0] ?? 0.45), base * (p.zoom?.[1] ?? 1.5) * Math.max(1, retrato));
    aplicarPolar(); acordar();
  }
  const raio = new T.Raycaster(), rato = new T.Vector2();
  function apontar(e) {
    const r = tela.getBoundingClientRect();
    rato.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    raio.setFromCamera(rato, camera);
    const vis = new Set(mundo.alcance(atual));
    const h = raio.intersectObjects(mundo.alvos.filter((o) => vis.has(o.userData.id)), false);
    if (!h.length) return null;
    const dentro = h.find((x) => !x.object.userData.casca);   // a tenda aberta não esconde as peças de dentro
    return (dentro || h[0]).object.userData.id;
  }

  // ---------- nomes na cena ----------
  const nomes = mundo.alvos.map((o) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "marca3d"; b.innerHTML = `<i></i><span></span>`;
    b.lastChild.textContent = paradas[ordem.indexOf(o.userData.id)].nome;
    b.addEventListener("click", () => { if (!(pe?.ativo && pe.ir(o.userData.id))) ir(o.userData.id); });
    marcas.append(b);
    return { id: o.userData.id, el: b, ponto: vet(o.userData.nome) };
  });
  const tmp = new T.Vector3();
  function naTela(v) {
    tmp.copy(v).project(camera);
    return tmp.z < 1 && Math.abs(tmp.x) < 1.02 && Math.abs(tmp.y) < 1.02 ? [(tmp.x + 1) / 2 * palco.clientWidth, (1 - tmp.y) / 2 * palco.clientHeight] : null;
  }
  function atualizarNomes() {
    const entrando = pe?.ativo && mundo.andar.zona && mundo.andar.zona(camera.position.x, camera.position.z) !== paradas[ordem.indexOf(atual)].zona;   // ainda do outro lado da parede
    const vis = voo || entrando ? [] : mundo.alcance(atual), ocupados = [];
    for (const n of nomes) {
      const p = vis.includes(n.id) && n.id !== atual ? naTela(n.ponto) : null;
      n.el.hidden = !p;
      if (!p) continue;
      const larg = n.el.lastChild.textContent.length * 7 + 26;
      const bate = medindo || ocupados.some((o) => Math.abs(o[0] - p[0]) < (o[2] + larg) / 2 && Math.abs(o[1] - p[1]) < 26);
      n.el.classList.toggle("so-ponto", bate);
      ocupados.push([p[0], p[1], bate ? 20 : larg]);
      const meio = larg / 2 + 6, sobra = p[0] < meio ? meio - p[0] : p[0] > palco.clientWidth - meio ? palco.clientWidth - meio - p[0] : 0;
      n.el.style.setProperty("--d", sobra.toFixed(0) + "px");
      n.el.style.transform = `translate(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px)`;
    }
    for (const c of cotas) { const p = naTela(c.ponto); c.el.hidden = !p; if (p) c.el.style.transform = `translate(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px) translate(-50%,-50%)`; }
  }

  // ---------- medidas ----------
  const btMed = $("btMedidas"); let medindo = false, cotas = [], linhas = null;
  const numero = (n) => String(Math.round(n * 100) / 100).replace(".", ",");
  const metros = (m) => numero(m < 10 ? m : Math.round(m * 10) / 10);
  function limparMedidas() {
    cotas.forEach((c) => c.el.remove()); cotas = [];
    if (linhas) { espaco.remove(linhas); linhas.geometry.dispose(); linhas = null; }
    if (mundo.pessoa) mundo.pessoa.visible = false;
  }
  function mostrarMedidas() {
    limparMedidas(); sujo = 3;
    if (!medindo || voo) return;
    const lista = mundo.cotas[atual] || [], v = [];
    for (const [a, b, id, un] of lista) {
      const A = vet(a), B = vet(b), d = B.clone().sub(A).normalize(), n = M(id);
      const lado = Math.abs(d.y) > 0.5 ? new T.Vector3(1, 0, 0) : new T.Vector3(0, 1, 0), k = Math.max(0.08, A.distanceTo(B) * 0.035);
      v.push(A, B, A.clone().addScaledVector(lado, k), A.clone().addScaledVector(lado, -k), B.clone().addScaledVector(lado, k), B.clone().addScaledVector(lado, -k));
      const el = document.createElement("span");
      el.className = "cota3d";
      el.innerHTML = `<b>${numero(n)}</b> ${n === 1 ? "côvado" : "côvados"}<small>${metros(n * dados.covado)} m</small>`;
      marcas.append(el); cotas.push({ el, ponto: A.clone().lerp(B, un ?? 0.5) });
    }
    if (v.length) {
      linhas = new T.LineSegments(new T.BufferGeometry().setFromPoints(v), new T.LineBasicMaterial({ color: 0xffe9b8, depthTest: false, transparent: true, fog: false }));
      linhas.renderOrder = 20; espaco.add(linhas);
    }
    const lugar = mundo.lugarPessoa[atual];
    if (mundo.pessoa && lugar) { mundo.pessoa.position.set(lugar[0], 0, lugar[1]); mundo.pessoa.rotation.y = lugar[2] ?? 0; mundo.pessoa.visible = true; }
  }
  btMed.addEventListener("click", () => { medindo = !medindo; palco.classList.add("mexeu"); btMed.setAttribute("aria-pressed", medindo); mostrarMedidas(); acordar(); });

  // ---------- painel, setas e planta ----------
  function mudarPainel(id) {
    const i = ordem.indexOf(id), fonte = $("t-" + id);
    const c = fonte.cloneNode(true);
    c.removeAttribute("id"); c.querySelectorAll("[id]").forEach((x) => x.removeAttribute("id"));
    painel.replaceChildren(c); painel.scrollTop = 0;
    mundo.noPainel?.(id, c);
    $("nome3d").textContent = paradas[i].nome; $("conta3d").textContent = `${i + 1} de ${ordem.length}`;
    $("antes3d").disabled = i === 0; $("depois3d").disabled = i === ordem.length - 1;
    document.querySelectorAll("#planta3d [data-ir]").forEach((x) => x.classList.toggle("aqui", x.dataset.ir === id));
  }
  $("antes3d").addEventListener("click", () => ir(ordem[ordem.indexOf(atual) - 1]));
  $("depois3d").addEventListener("click", () => ir(ordem[ordem.indexOf(atual) + 1]));
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-ir]"); if (!b) return;
    e.preventDefault(); ir(b.dataset.ir);
    if (!palco.contains(b)) palco.scrollIntoView({ block: "start", behavior: calmo ? "auto" : "smooth" });
  });
  addEventListener("hashchange", () => { const h = location.hash.slice(1); if (mundo.paradas[h]) ir(h, { historico: false }); });
  const btCheio = $("btCheio");
  btCheio.addEventListener("click", () => {
    const c = document.documentElement.classList.toggle("cheio3d");
    btCheio.setAttribute("aria-pressed", c); btCheio.querySelector("span").textContent = c ? "Sair da tela cheia" : "Tela cheia"; medir();
  });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && document.documentElement.classList.contains("cheio3d")) btCheio.click(); });
  const olho = document.querySelector("#planta3d .olho");

  // ---------- desenho ----------
  /** o campo de visão da parada; em tela em pé ele cresce para manter a largura */
  const lentePe = () => pe.fov(lente(null, mundo.andar.fov ?? 58));
  function lente(id, f = mundo.paradas[id]?.fov ?? 50) {
    const prop = palco.clientWidth / Math.max(1, palco.clientHeight);
    return prop >= 1.25 ? f : Math.min(f + 17, T.MathUtils.radToDeg(2 * Math.atan(Math.tan(T.MathUtils.degToRad(f / 2)) * 1.25 / prop)));
  }
  const focar = (f) => { if (Math.abs(camera.fov - f) > 0.01) { camera.fov = f; camera.updateProjectionMatrix(); } };
  function medir() {
    const l = palco.clientWidth, a = palco.clientHeight; if (!l || !a) return;
    desenhista.setPixelRatio(nitidez); desenhista.setSize(l, a, false);
    const prop = l / a;
    retrato = Math.max(1, 1.25 / prop);
    camera.aspect = prop; camera.fov = pe?.ativo ? lentePe() : lente(atual);
    camera.updateProjectionMatrix();
    if (atual && !voo && !pe?.ativo) { const f = posicao(atual); alvo.copy(f.alvo); lerPolar(f.pos); aplicarPolar(); }
    sujo = 3;
  }
  new ResizeObserver(medir).observe(palco);
  let naVista = true;
  new IntersectionObserver((x) => { naVista = x[x.length - 1].isIntersecting; }, { threshold: 0.02 }).observe(palco);
  function acordar() { ativo = performance.now(); sujo = Math.max(sujo, 2); }

  let antes = performance.now(), tempo = 0, pula = false, conta = 0, soma = 0;
  function quadro(agora) {
    requestAnimationFrame(quadro);
    const dt = Math.min(0.05, (agora - antes) / 1000);
    if (!naVista || document.hidden) { antes = agora; return; }
    const mexendo = voo || pe?.mexendo() || agora - ativo < 1500 || mundo.mexendo?.();
    if (!mexendo && !sujo) { if (calmo) { antes = agora; return; } pula = !pula; if (pula) return; }   // parado: só as chamas, a meio ritmo
    if (mexendo && agora - antes < 100) { soma += agora - antes; if (++conta === 45) { if (soma / conta > 28 && nitidez > 1) { nitidez = Math.max(1, nitidez * 0.72); medir(); } conta = soma = 0; } }
    antes = agora; tempo += dt;
    if (pe?.ativo) { if (pe.mexendo()) sujo = 2; pe.quadro(dt); if (pe.ativo) focar(lentePe()); }
    else if (voo) {
      voo.t = Math.min(1, voo.t + dt / voo.dur);
      const u = voo.curva.getUtoTmapping(suave(voo.t));
      voo.curva.getPoint(u, camera.position); voo.olhar.getPoint(u, alvo); camera.lookAt(alvo); focar(voo.f0 + (voo.f1 - voo.f0) * suave(voo.t));
      if (voo.t >= 1) { const f = voo.fim; voo = null; alvo.copy(f.alvo); lerPolar(f.pos); aplicarPolar(); mostrarMedidas(); }
      sujo = 2;
    } else if (!dedos.size && (Math.abs(giro.th) > 1e-4 || Math.abs(giro.ph) > 1e-4)) { giro.th *= 0.9; giro.ph *= 0.9; girar(giro.th, giro.ph); }
    for (const p of mundo.portais) {
      const perto = pe?.ativo ? pe.passa(p) : voo && voo.cruza.includes(p) && camera.position.distanceTo(tmp.fromArray(p.ponto)) < p.raio;
      p.k = p.k ?? 0;
      const quer = perto ? 1 : 0, novo = p.k + T.MathUtils.clamp(quer - p.k, -dt * 1.1, dt * 1.7);
      if (novo !== p.k) { p.k = novo; p.abrir(suave(novo)); sujo = 2; }
    }
    mundo.quadro?.(tempo, dt, camera);
    desenhista.render(espaco, camera);
    atualizarNomes();
    if (olho) { camera.getWorldDirection(tmp); olho.setAttribute("transform", `translate(${camera.position.x.toFixed(2)} ${camera.position.z.toFixed(2)}) rotate(${(Math.atan2(tmp.z, tmp.x) * 180 / Math.PI).toFixed(1)})`); }
    if (sujo) sujo--;
  }

  mundo.refazer = () => { if (atual) ir(atual, { refazer: true, historico: false }); };
  mundo.avisar = () => { sujo = 3; acordar(); desenhista.shadowMap.needsUpdate = true; };
  if (passos) pe = passos.aPe(T, { espaco, desenhista, camera, mundo, zonaDe: (id) => paradas[ordem.indexOf(id)].zona, calmo, acordar, abrirPainel: chegarPe });
  mundo.ficou = () => atual;
  medir();
  const h = location.hash.slice(1);
  ir(mundo.paradas[h] ? h : ordem[0], { corte: true, historico: false });
  medir();
  desenhista.compile(espaco, camera);
  requestAnimationFrame((t) => { antes = t; quadro(t); document.documentElement.classList.add("pronto3d"); });
  window.Sola3D = { ir, mundo, camera, M, medida, pe, estado: () => ({ atual, voando: !!voo, aPe: !!pe?.ativo, triangulos: desenhista.info.render.triangles, chamadas: desenhista.info.render.calls }), desenhar: () => { sujo = 3; } };
}

/** o que toda cena usa para construir: juntar geometrias por material, texturas desenhadas em canvas e panos que se abrem */
export function oficina(T) {
  const v1 = new T.Vector3(), v2 = new T.Vector3();
  const matriz = (p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1]) => new T.Matrix4().compose(new T.Vector3(...p), new T.Quaternion().setFromEuler(new T.Euler(...r)), new T.Vector3(...s));

  /** um cesto de peças: por(material, geometria, posição, giro, escala) e, no fim, fechar() devolve um Group com uma malha
      por material (poucas chamadas de desenho). corpo: o id cuja caixa real fica guardada em corpos, para conferir a medida */
  function cesto(corpos = {}) {
    const por = new Map();
    const eu = {
      por(mat, geo, p, r, s, corpo) { return eu.porM(mat, geo, matriz(p, r, s), corpo); },
      porM(mat, geo, m, corpo) {
        let g = geo.index ? geo.toNonIndexed() : geo.clone();
        g.applyMatrix4(m);
        if (m.determinant() < 0) { const a = g.attributes; for (const k of ["position", "normal", "uv"]) { const n = a[k].itemSize, x = a[k].array; for (let i = 0; i < x.length; i += 3 * n) for (let j = 0; j < n; j++) { const t = x[i + n + j]; x[i + n + j] = x[i + 2 * n + j]; x[i + 2 * n + j] = t; } } }
        if (corpo) { g.computeBoundingBox(); (corpos[corpo] ??= new T.Box3()).union(g.boundingBox); }
        if (!por.has(mat)) por.set(mat, []);
        por.get(mat).push(g); return eu;
      },
      fechar(sombra = true) {
        const grupo = new T.Group();
        for (const [mat, lista] of por) {
          const n = lista.reduce((s, g) => s + g.attributes.position.count, 0), geo = new T.BufferGeometry();
          for (const [k, t] of [["position", 3], ["normal", 3], ["uv", 2]]) {
            const a = new Float32Array(n * t); let o = 0;
            for (const g of lista) { a.set(g.attributes[k].array, o); o += g.attributes[k].array.length; }
            geo.setAttribute(k, new T.BufferAttribute(a, t));
          }
          const malha = new T.Mesh(geo, mat);
          malha.castShadow = sombra; malha.receiveShadow = true; grupo.add(malha);
        }
        return grupo;
      },
    };
    return eu;
  }
  /** caixa com UV em côvados, para a textura não esticar */
  function caixa(x, y, z) {
    const g = new T.BoxGeometry(x, y, z), uv = g.attributes.uv, d = [[z, y], [z, y], [x, z], [x, z], [x, y], [x, y]];
    for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) { const k = f * 4 + i; uv.setXY(k, uv.getX(k) * d[f][0], uv.getY(k) * d[f][1]); }
    return g;
  }
  const torno = (pts, n = 24) => new T.LatheGeometry(pts.map(([x, y]) => new T.Vector2(x, y)), n);
  const tubo = (pts, raio, seg = 24, lados = 8) => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p))), seg, raio, lados, false);
  const vara = (raio, comp, lados = 12) => new T.CylinderGeometry(raio, raio, comp, lados);

  /** um corpo liso feito de seções elípticas empilhadas: [y, z, rx, rz, prega]; pregas = quantas dobras de pano em volta */
  function loft(secoes, pregas = 14, n = 56, sub = 6) {
    const cm = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t), fila = [];
    for (let i = 0; i < secoes.length - 1; i++) for (let k = 0; k < sub; k++) fila.push(secoes[i].map((_, q) => cm(secoes[Math.max(0, i - 1)][q], secoes[i][q], secoes[i + 1][q], secoes[Math.min(secoes.length - 1, i + 2)][q], k / sub)));
    fila.push(secoes[secoes.length - 1]);
    const g = new T.PlaneGeometry(1, 1, n, fila.length - 1), p = g.attributes.position;
    fila.forEach(([y, z, rx, rz, d], j) => { for (let i = 0; i <= n; i++) { const a = -i / n * Math.PI * 2, r = 1 + d * (Math.cos(a * pregas + y * 3) + 0.4 * Math.cos(a * (pregas * 2 - 5) + 1)); p.setXYZ((fila.length - 1 - j) * (n + 1) + i, Math.cos(a) * rx * r, y, z + Math.sin(a) * rz * r); } });
    g.computeVertexNormals();
    const nr = g.attributes.normal; for (let j = 0; j < fila.length; j++) { const a = j * (n + 1), b = a + n, x = nr.getX(a) + nr.getX(b), y = nr.getY(a) + nr.getY(b), z = nr.getZ(a) + nr.getZ(b), l = Math.hypot(x, y, z) || 1; nr.setXYZ(a, x / l, y / l, z / l); nr.setXYZ(b, x / l, y / l, z / l); }
    return g;
  }
  /** tubo que engrossa e afina: raios ao longo da linha */
  function braco(pts, raios, seg = 22, lados = 12) {
    const g = tubo(pts, 1, seg, lados), c = new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p))), p = g.attributes.position;
    for (let i = 0; i <= seg; i++) { const f = i / seg * (raios.length - 1), k = Math.min(raios.length - 2, f | 0), r = raios[k] + (raios[k + 1] - raios[k]) * (f - k); c.getPointAt(i / seg, v1); for (let j = 0; j <= lados; j++) { const n = i * (lados + 1) + j; v2.fromBufferAttribute(p, n).sub(v1).setLength(r).add(v1); p.setXYZ(n, v2.x, v2.y, v2.z); } }
    g.computeVertexNormals(); return g;
  }
  function acaso(semente) { let a = semente >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function pintar(l, a, fn, { cor = true, repete, nitido = 8 } = {}) {
    const c = document.createElement("canvas"); c.width = l; c.height = a; fn(c.getContext("2d"), l, a);
    const t = new T.CanvasTexture(c);
    if (cor) t.colorSpace = T.SRGBColorSpace;
    t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = nitido;
    if (repete) t.repeat.set(repete[0], repete[1]);
    return t;
  }
  /** ruído suave que se repete sem emenda */
  function ruido(l, semente, oitavas = 4, base = 4) {
    const r = acaso(semente), saida = new Float32Array(l * l); let amp = 1, tot = 0;
    for (let o = 0; o < oitavas; o++) {
      const n = base << o, g = new Float32Array(n * n).map(() => r());
      for (let y = 0; y < l; y++) for (let x = 0; x < l; x++) {
        const fx = x / l * n, fy = y / l * n, x0 = fx | 0, y0 = fy | 0, x1 = (x0 + 1) % n, y1 = (y0 + 1) % n;
        const u = (fx - x0) ** 2 * (3 - 2 * (fx - x0)), w = (fy - y0) ** 2 * (3 - 2 * (fy - y0));
        saida[y * l + x] += amp * ((g[y0 * n + x0] * (1 - u) + g[y0 * n + x1] * u) * (1 - w) + (g[y1 * n + x0] * (1 - u) + g[y1 * n + x1] * u) * w);
      }
      tot += amp; amp *= 0.5;
    }
    return saida.map((v) => v / tot);
  }
  const texRuido = (l, semente, oitavas, base, fn, op) => pintar(l, l, (x) => {
    const n = ruido(l, semente, oitavas, base), im = x.createImageData(l, l);
    for (let i = 0; i < n.length; i++) { const c = fn(n[i], i % l, (i / l) | 0); im.data.set([c[0], c[1], c[2], 255], i * 4); }
    x.putImageData(im, 0, 0);
  }, op);

  /** cortina em duas metades, na largura z e altura y, com pregas; abrir(k) a recolhe para os lados, de cima para baixo */
  function cortina({ larg, alt, pregas, prof, mat, nu = 60, nv = 14, uv = [1, 1] }) {
    const g = new T.BufferGeometry(), por = (nu + 1) * (nv + 1), pos = new Float32Array(por * 6), uvs = new Float32Array(por * 4), idx = [];
    for (let s = 0; s < 2; s++) for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const k = s * por + j * (nu + 1) + i, u = i / nu, lado = s ? 1 : -1;
      uvs[k * 2] = (0.5 - lado * u / 2) * uv[0]; uvs[k * 2 + 1] = j / nv * uv[1];
      if (i < nu && j < nv) { const a = k, b = k + 1, c = k + nu + 1, d = c + 1; if (s) idx.push(a, c, b, b, c, d); else idx.push(a, b, c, b, d, c); }
    }
    g.setAttribute("position", new T.BufferAttribute(pos, 3).setUsage(T.DynamicDrawUsage)); g.setAttribute("uv", new T.BufferAttribute(uvs, 2)); g.setIndex(idx);
    const malha = new T.Mesh(g, mat); malha.castShadow = malha.receiveShadow = true; malha.frustumCulled = false;
    malha.abrir = (k) => {
      for (let s = 0; s < 2; s++) for (let j = 0; j <= nv; j++) {
        const y = j / nv, ky = T.MathUtils.clamp(k * 1.9 - (1 - y) * 0.9, 0, 1), solto = 0.65 + 0.35 * (1 - y);
        for (let i = 0; i <= nu; i++) {
          const n = (s * por + j * (nu + 1) + i) * 3, u = i / nu, lado = s ? 1 : -1;
          const z = lado * T.MathUtils.lerp(u * larg / 2, larg / 2 - (1 - u) * larg / 2 * 0.17, ky);
          const f = u * pregas * Math.PI;
          pos[n] = prof * solto * (1 + ky * 1.6) * (Math.cos(f) + 0.28 * Math.sin(f * 2.7 + 1.3 * lado + y));
          pos[n + 1] = y * alt; pos[n + 2] = z;
        }
      }
      g.attributes.position.needsUpdate = true; g.computeVertexNormals(); g.attributes.normal.needsUpdate = true;
    };
    malha.abrir(0); return malha;
  }
  return { cesto, loft, braco, caixa, torno, tubo, vara, matriz, acaso, pintar, ruido, texRuido, cortina };
}
