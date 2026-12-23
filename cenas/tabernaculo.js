/* O tabernáculo de Êxodo 25–40 em 3D. Unidade: 1 = 1 côvado. x cresce para o oriente (a porta), z para o sul, y para cima.
   Toda medida que o texto dá vem de M("<id>") (data/cenas/tabernaculo.json, cada uma com o versículo); o que o texto não diz
   está nas constantes de NOSSO, e a página avisa que é escolha nossa. */

const NOSSO = { largTenda: 10, entradaX: 0, altarX: 26, piaX: 12.5, grossTabua: 0.28, candelabroA: 3, mesaX: -10, incensoX: -17.6, piaRaio: 1.25, pessoa: 1.7 / 0.45 };

export function montar(ctx) {
  const { T, espaco, M, desenhista, calmo, cesto, loft, braco, caixa, torno, tubo, vara, matriz, acaso, pintar, texRuido, cortina } = ctx;
  const corpos = {}, contas = {}, conta = (id, n = 1) => { contas[id] = (contas[id] || 0) + n; };
  const PI = Math.PI, rnd = acaso(613);
  const tabC = M("tabuas.sul") * M("tabua.l"), tabA = M("tabua.a"), tabL = NOSSO.largTenda, x0 = NOSSO.entradaX;
  const veuX = x0 - (M("linho.n") / 2) * M("linho.l"), arcaX = (veuX + (x0 - tabC)) / 2;

  // ================= texturas e materiais =================
  const bGrao = texRuido(256, 5, 5, 8, (n) => { const c = 90 + n * 130; return [c, c, c]; }, { cor: false });
  const bMartelo = pintar(256, 256, (c, l) => {
    c.fillStyle = "#808080"; c.fillRect(0, 0, l, l); const r = acaso(9);
    for (let i = 0; i < 520; i++) { const x = r() * l, y = r() * l, R = 8 + r() * 12, v = r() > 0.5 ? 255 : 0; for (const dx of [-l, 0, l]) for (const dy of [-l, 0, l]) { const g = c.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, R); g.addColorStop(0, `rgba(${v},${v},${v},.16)`); g.addColorStop(1, `rgba(${v},${v},${v},0)`); c.fillStyle = g; c.fillRect(x + dx - R, y + dy - R, R * 2, R * 2); } }
  }, { cor: false });
  const trama = (cor1, cor2, sem, nome) => pintar(256, 256, (c, l) => {
    c.fillStyle = cor1; c.fillRect(0, 0, l, l); const r = acaso(sem); c.fillStyle = cor2;
    for (let i = 0; i < l; i += 2) { c.globalAlpha = 0.08 + r() * 0.2; c.fillRect(i, 0, 1, l); c.globalAlpha = 0.05 + r() * 0.16; c.fillRect(0, i, l, 1); }
  });
  const COR = { azul: "#22357c", purpura: "#631f50", carmesim: "#97201f", linho: "#efe6d0", ouro: "#d9ad55" };

  function querubim2d(c, x, y, h, cor, contorno) {   // figura bordada: corpo, cabeça e quatro asas; sem rosto
    c.save(); c.translate(x, y); c.scale(h / 100, h / 100); c.lineCap = "round"; c.lineJoin = "round";
    for (const s of [-1, 1]) {
      c.save(); c.scale(s, 1);
      for (let k = 0; k < 9; k++) {   // asas de cima, abertas
        const t = k / 8, a = -1.38 + t * 1.25, L = 52 - Math.abs(t - 0.35) * 20;
        c.beginPath(); c.moveTo(6, -14); c.quadraticCurveTo(6 + Math.cos(a) * L * 0.5 - 4, -14 + Math.sin(a) * L * 0.62, 6 + Math.cos(a) * L, -14 + Math.sin(a) * L);
        c.strokeStyle = contorno; c.lineWidth = 6.6; c.stroke(); c.strokeStyle = cor; c.lineWidth = 4; c.stroke();
      }
      for (let k = 0; k < 6; k++) {   // asas de baixo, sobre o corpo
        const a = 0.55 + k * 0.17, L = 44 - k * 2;
        c.beginPath(); c.moveTo(5, -8); c.quadraticCurveTo(20 - k * 2, 6, 5 + Math.cos(a) * L * 0.62, -8 + Math.sin(a) * L);
        c.strokeStyle = contorno; c.lineWidth = 6; c.stroke(); c.strokeStyle = cor; c.lineWidth = 3.4; c.stroke();
      }
      c.restore();
    }
    c.beginPath(); c.moveTo(-6, -16); c.quadraticCurveTo(-10, 14, -15, 46); c.lineTo(15, 46); c.quadraticCurveTo(10, 14, 6, -16); c.closePath();
    c.fillStyle = cor; c.fill(); c.strokeStyle = contorno; c.lineWidth = 2.4; c.stroke();
    for (const k of [-6, 0, 6]) { c.beginPath(); c.moveTo(k * 0.35, -4); c.lineTo(k, 43); c.lineWidth = 1.3; c.stroke(); }
    c.beginPath(); c.arc(0, -25, 7.6, 0, 7); c.fillStyle = cor; c.fill(); c.lineWidth = 2.2; c.stroke();
    c.beginPath(); c.arc(0, -25, 11, PI * 1.12, PI * 1.88); c.strokeStyle = COR.ouro; c.lineWidth = 2; c.stroke();
    c.restore();
  }
  function fios(c, l, a, sem) { const r = acaso(sem); for (let i = 0; i < l; i += 2) { c.fillStyle = `rgba(${r() > 0.5 ? "255,255,255" : "0,0,0"},${0.02 + r() * 0.05})`; c.fillRect(i, 0, 1, a); } for (let i = 0; i < a; i += 2) { c.fillStyle = `rgba(${r() > 0.5 ? "255,255,255" : "0,0,0"},${0.02 + r() * 0.05})`; c.fillRect(0, i, l, 1); } }
  function barra(c, x, y, l, a, fundo, cor, passo) {   // faixa bordada de losangos
    c.fillStyle = fundo; c.fillRect(x, y, l, a); c.fillStyle = cor;
    const vert = a > l, n = Math.round((vert ? a : l) / passo), p = (vert ? a : l) / n, m = (vert ? l : a);
    for (let i = 0; i < n; i++) { const cx = vert ? x + m / 2 : x + (i + 0.5) * p, cy = vert ? y + (i + 0.5) * p : y + m / 2, R = Math.min(p, m) * 0.36; c.beginPath(); c.moveTo(cx, cy - R); c.lineTo(cx + R, cy); c.lineTo(cx, cy + R); c.lineTo(cx - R, cy); c.fill(); }
    c.fillStyle = COR.ouro; if (vert) { c.fillRect(x, y, 2, a); c.fillRect(x + l - 2, y, 2, a); } else { c.fillRect(x, y, l, 2); c.fillRect(x, y + a - 2, l, 2); }
  }
  const tVeu = pintar(1024, 1024, (c, l, a) => {
    c.fillStyle = COR.azul; c.fillRect(0, 0, l, a);
    for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? COR.purpura : COR.azul; c.fillRect(i * l / 4, 0, l / 4, a); }
    for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) querubim2d(c, (i + 0.5) * l / 4, a * (0.2 + j * 0.3), 205, COR.linho, i % 2 ? "#3a0d2e" : "#121d52");
    for (let i = 0; i <= 4; i++) barra(c, i * l / 4 - 13, 0, 26, a, COR.carmesim, COR.linho, 34);
    barra(c, 0, 0, l, 40, COR.carmesim, COR.linho, 44); barra(c, 0, a - 48, l, 48, COR.carmesim, COR.linho, 44); fios(c, l, a, 3);
  });
  const tPorta = (faixas) => pintar(1024, 512, (c, l, a) => {   // "obra de bordador": o texto não põe querubins aqui
    const p = l / faixas; for (let i = 0; i < faixas; i++) {
      c.fillStyle = [COR.azul, COR.purpura, COR.carmesim, COR.purpura][i % 4]; c.fillRect(i * p, 0, p + 1, a);
      barra(c, i * p - 5, 0, 10, a, COR.linho, [COR.carmesim, COR.azul][i % 2], 18);
      c.strokeStyle = COR.linho; c.globalAlpha = 0.85; c.lineWidth = 3;
      for (let j = 0; j < 5; j++) { const cx = (i + 0.5) * p, cy = a * (0.17 + j * 0.165), R = Math.min(p * 0.3, 32); for (let k = 0; k < 8; k++) { const g = k * PI / 4; c.beginPath(); c.ellipse(cx + Math.cos(g) * R * 0.5, cy + Math.sin(g) * R * 0.5, R * 0.45, R * 0.17, g, 0, 7); c.stroke(); } }
      c.globalAlpha = 1;
    }
    barra(c, 0, 0, l, 26, COR.linho, COR.carmesim, 28); barra(c, 0, a - 30, l, 30, COR.linho, COR.azul, 28); fios(c, l, a, 4);
  });
  const tTeto = pintar(1024, 512, (c, l, a) => {   // uma cortina de linho: 28 (u) × 4 (v), querubins ao longo
    c.fillStyle = COR.azul; c.fillRect(0, 0, l, a); c.fillStyle = COR.purpura; c.fillRect(0, a * 0.16, l, a * 0.68); c.fillStyle = COR.azul; c.fillRect(0, a * 0.2, l, a * 0.6);
    for (let i = 0; i < 4; i++) { c.save(); c.translate((i + 0.5) * l / 4, a / 2); querubim2d(c, 0, 0, 250, COR.linho, "#121d52"); c.restore(); }
    barra(c, 0, 0, l, 40, COR.carmesim, COR.linho, 42); barra(c, 0, a - 40, l, 40, COR.carmesim, COR.linho, 42); fios(c, l, a, 6);
  });

  const tBronze = texRuido(256, 41, 5, 3, (n) => { const v = Math.min(1, Math.max(0, (n - 0.32) * 2.4)); return [150 + 105 * v, 138 + 112 * v, 128 + 112 * v]; });
  const tPatina = texRuido(256, 41, 5, 3, (n) => { const v = 255 - Math.min(1, Math.max(0, (n - 0.3) * 2.2)) * 130; return [v, v, v]; }, { cor: false });
  const Mat = (o) => new T.MeshStandardMaterial(o);
  const tex = (t, x, y) => { const k = t.clone(); k.repeat.set(x, y); k.needsUpdate = true; return k; };
  const mt = {
    ouro: Mat({ color: 0xeab04a, metalness: 1, roughness: 0.27, bumpMap: tex(bMartelo, 0.6, 0.6), bumpScale: 0.6 }),
    ouroLiso: Mat({ color: 0xf0b850, metalness: 1, roughness: 0.2 }),
    tabua: Mat({ color: 0xdfa544, metalness: 1, roughness: 0.34, bumpMap: tex(bMartelo, 0.35, 0.35), bumpScale: 1.1 }),
    escultura: Mat({ color: 0xf2bc58, metalness: 1, roughness: 0.3 }),
    prata: Mat({ color: 0xdfe1e4, metalness: 1, roughness: 0.3 }),
    bronze: Mat({ color: 0xa9794e, metalness: 0.92, roughness: 0.62, roughnessMap: tex(tPatina, 0.3, 0.3), map: tex(tBronze, 0.3, 0.3), bumpMap: tex(bMartelo, 0.45, 0.45), bumpScale: 1.6 }),
    espelho: Mat({ color: 0xcf9150, metalness: 1, roughness: 0.16 }),
    acacia: Mat({ color: 0x8b5a34, roughness: 0.72, bumpMap: tex(bGrao, 1, 0.2), bumpScale: 1 }),
    linho: Mat({ map: tex(trama("#f3ecdb", "#b9a987", 1), 0.5, 0.5), roughness: 0.95, side: T.DoubleSide }),
    corda: Mat({ color: 0xa08a63, roughness: 1 }),
    pao: Mat({ color: 0xc58a4a, roughness: 0.9, bumpMap: tex(bGrao, 2, 2), bumpScale: 2 }),
    cinza: Mat({ color: 0x3a3430, roughness: 1 }),
    lenha: Mat({ color: 0x3a2a1e, roughness: 1, emissive: 0xff5a14, emissiveIntensity: 0.035 }),
    brasa: Mat({ color: 0x2a120a, roughness: 1, emissive: 0xff3c08, emissiveIntensity: 0.8 }),
    agua: Mat({ color: 0x3d5a62, metalness: 0.1, roughness: 0.04 }),
    veu: Mat({ map: tVeu, roughness: 0.9, side: T.DoubleSide }),
    porta: Mat({ map: tPorta(12), roughness: 0.9, side: T.DoubleSide }),
    entrada: Mat({ map: tPorta(8), roughness: 0.9, side: T.DoubleSide }),
  };

  // ================= céu, luz, chão e arredores =================
  const horizonte = new T.Color(0xe9cfa6);
  espaco.fog = new T.Fog(horizonte, 150, 760);
  const solDir = new T.Vector3(0.62, 0.62, 0.48).normalize();
  const sombraCeu = { vertexShader: "varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }",
    fragmentShader: `varying vec3 d; uniform vec3 sol; uniform float cor;
      void main(){ vec3 v = normalize(d); float h = max(v.y, 0.); float s = max(dot(v, sol), 0.);
        vec3 c = mix(vec3(.80,.60,.36), vec3(.36,.53,.72), smoothstep(0., .22, h)); c = mix(c, vec3(.10,.24,.50), smoothstep(.18, .85, h));
        c += vec3(1.,.72,.38) * (pow(s, 7.) * .16 + pow(s, 90.) * .5); if (cor > .5) { c += vec3(18.,14.,9.) * smoothstep(.985, .995, s); c = mix(c, vec3(.50,.36,.20), smoothstep(.02, -.12, v.y)); }
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` };
  const matCeu = (cor) => new T.ShaderMaterial({ ...sombraCeu, uniforms: { sol: { value: solDir }, cor: { value: cor } }, side: T.BackSide, depthWrite: false, fog: false });
  const ceu = new T.Mesh(new T.SphereGeometry(900, 32, 20), matCeu(0)); ceu.renderOrder = -1; espaco.add(ceu);

  const pm = new T.PMREMGenerator(desenhista);
  const estudio = new T.Scene(); estudio.add(new T.Mesh(new T.SphereGeometry(50, 32, 20), matCeu(1)));
  const ambFora = pm.fromScene(estudio, 0.01, 0.1, 100).texture;
  const cam = new T.Scene();   // o ambiente de dentro: ouro escuro, as sete luzes de um lado e o pano no alto
  const cor = (r, g, b) => new T.MeshBasicMaterial({ color: new T.Color(r, g, b), side: T.DoubleSide });
  cam.add(new T.Mesh(new T.BoxGeometry(40, 20, 20), [cor(0.2, 0.12, 0.07), cor(0.2, 0.12, 0.13), cor(0.16, 0.12, 0.17), cor(0.34, 0.24, 0.14), cor(0.34, 0.21, 0.08), cor(0.3, 0.18, 0.07)]));
  for (let i = 0; i < 9; i++) { const f = new T.Mesh(new T.PlaneGeometry(0.7, 15), cor(i % 2 ? 0.75 : 0.1, i % 2 ? 0.47 : 0.055, i % 2 ? 0.17 : 0.02)); f.position.set(-16 + i * 4, 0, -9.7); cam.add(f); const g = f.clone(); g.position.z = 9.7; cam.add(g); }
  for (let i = 0; i < 5; i++) for (const s of [1, -1]) { const f = new T.Mesh(new T.PlaneGeometry(1.1 + i % 2, 13), cor(i % 2 ? 1.5 : 0.5, i % 2 ? 1.0 : 0.3, i % 2 ? 0.45 : 0.14)); f.position.set(s * 19.6, 1, -7.6 + i * 3.8); f.rotation.y = PI / 2; cam.add(f); }
  { const f = new T.Mesh(new T.PlaneGeometry(26, 3), cor(0.9, 0.62, 0.34)); f.position.set(0, 9.7, -4); f.rotation.x = PI / 2; cam.add(f); }
  for (let i = 0; i < 7; i++) { const f = new T.Mesh(new T.SphereGeometry(0.55, 8, 6), cor(26, 15, 5.4)); f.position.set(-3 + i, 1.5, 7); cam.add(f); }
  const ambDentro = pm.fromScene(cam, 0.02, 0.1, 100).texture;
  espaco.environment = ambFora;

  const sol = new T.DirectionalLight(0xffe2b4, 3.6);
  sol.position.copy(solDir).multiplyScalar(150); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048);
  Object.assign(sol.shadow.camera, { left: -72, right: 72, top: 60, bottom: -60, near: 20, far: 300 }); sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.06;
  const ar = new T.HemisphereLight(0xbcd2ee, 0xc49a66, 0.75);
  espaco.add(sol, sol.target, ar);

  const tAreia = texRuido(512, 21, 6, 6, (n, x, y) => { const v = 0.8 + n * 0.42 + Math.sin((y + n * 60) * 0.10) * 0.012; return [Math.min(255, 206 * v), Math.min(255, 168 * v), Math.min(255, 116 * v)]; });
  const chao = new T.Mesh(new T.CircleGeometry(880, 48), Mat({ map: tex(tAreia, 46, 46), bumpMap: tex(bGrao, 190, 190), bumpScale: 2.4, roughness: 1 }));
  chao.rotation.x = -PI / 2; chao.receiveShadow = true; chao.material.envMapIntensity = 0.5; espaco.add(chao);

  { // serras do Sinai ao longe
    const serra = (raio, alt, sem, cor) => {
      const r = acaso(sem), n = 220, fase = [r() * 9, r() * 9, r() * 9, r() * 9], v = [], ix = [], cr = [];
      const c1 = new T.Color(cor), c2 = new T.Color(0xe0bd8d);
      for (let i = 0; i <= n; i++) for (let j = 0; j < 4; j++) {
        const a = i / n * PI * 2, h = Math.max(0.12, 0.45 + 0.3 * Math.sin(a * 5 + fase[0]) + 0.2 * Math.sin(a * 13 + fase[1]) + 0.12 * Math.sin(a * 31 + fase[2]) + 0.08 * Math.sin(a * 67 + fase[3]));
        const t = j / 3, R = raio - (1 - t) * alt * (1.1 + 0.5 * Math.sin(a * 23 + j)); v.push(Math.cos(a) * R, h * alt * Math.pow(t, 1.4) * (0.92 + 0.16 * Math.sin(a * 41 * (j + 1))) - 0.5, Math.sin(a) * R);
        const c = c1.clone().lerp(c2, (1 - t) * 0.6 + 0.12 * Math.sin(a * 53 + j * 2)); cr.push(c.r, c.g, c.b);
        if (i < n && j < 3) { const k = i * 4 + j; ix.push(k, k + 1, k + 4, k + 1, k + 5, k + 4); }
      }
      let g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(new Float32Array(v), 3)); g.setAttribute("color", new T.BufferAttribute(new Float32Array(cr), 3)); g.setIndex(ix); g = g.toNonIndexed(); g.computeVertexNormals();
      espaco.add(new T.Mesh(g, Mat({ vertexColors: true, roughness: 1, flatShading: true, side: T.DoubleSide, envMapIntensity: 0.4 })));
    };
    serra(430, 62, 3, 0xa9683f); serra(610, 120, 8, 0x9b6a50);
  }
  { // o acampamento em volta (Números 2:2)
    const v = [], L = 3.2, H = 2.5, P = 2.4; const f = (...p) => p.forEach((q) => v.push(...q));
    const A = [-L, 0, -P], B = [L, 0, -P], C = [L, 0, P], D = [-L, 0, P], E = [-L * 0.8, H, 0], F = [L * 0.8, H, 0];
    f(A, E, F, A, F, B); f(D, F, E, D, C, F); f(A, D, E); f(B, F, C);
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(new Float32Array(v), 3)); g.computeVertexNormals();
    const n = 620, im = new T.InstancedMesh(g, Mat({ color: 0xffffff, roughness: 1, side: T.DoubleSide }), n), c = new T.Color();
    for (let i = 0, k = 0; k < n && i < 20000; i++) {
      const lado = k % 4, d = 62 + Math.pow(rnd(), 0.8) * 190, t = (rnd() - 0.5) * (150 + d * 0.8);
      const x = lado === 0 ? 62 + d : lado === 1 ? -62 - d : t, z = lado === 2 ? 38 + d : lado === 3 ? -38 - d : t;
      const s = 0.8 + rnd() * 0.5; im.setMatrixAt(k, matriz([x, 0, z], [0, (rnd() - 0.5) * 0.7 + (lado < 2 ? PI / 2 : 0), 0], [s, s, s]));
      im.setColorAt(k, c.setHSL(0.07 + rnd() * 0.02, 0.18 + rnd() * 0.15, 0.13 + rnd() * 0.12)); k++;
    }
    espaco.add(im);
  }

  // ================= átrio =================
  const X = M("atrio.c") / 2, Z = M("atrio.l") / 2, aA = M("atrio.a"), passo = (2 * M("atrio.c") + 2 * M("atrio.l")) / (M("atrio.sul") + M("atrio.norte") + M("atrio.oeste") + 2 * M("atrio.leste") + M("porta.colunas"));
  const atrio = cesto(corpos), cols = [];
  for (let i = 0; i < M("atrio.sul"); i++) cols.push([X - i * passo, Z, 0, 1]);
  for (let i = 0; i < M("atrio.oeste"); i++) cols.push([-X, Z - i * passo, -1, 0]);
  for (let i = 0; i < M("atrio.norte"); i++) cols.push([-X + i * passo, -Z, 0, -1]);
  for (let i = 0; i < M("atrio.leste") * 2 + M("porta.colunas"); i++) cols.push([X, -Z + i * passo, 1, 0]);
  conta("colunas do átrio", cols.length);
  const gBase = caixa(0.62, 0.34, 0.62), gCol = vara(0.14, aA + 0.25, 10), gCap = torno([[0.14, 0], [0.2, 0.05], [0.24, 0.2], [0.24, 0.27], [0, 0.32]], 12), gAro = torno([[0.15, 0], [0.18, 0.03], [0.15, 0.06]], 12), gEst = vara(0.045, 0.7, 6);
  for (const [x, z, nx, nz] of cols) {
    const cx = x - nx * 0.18, cz = z - nz * 0.18;
    atrio.por(mt.bronze, gBase, [cx, 0.17, cz]).por(mt.acacia, gCol, [cx, (aA + 0.25) / 2, cz]).por(mt.prata, gCap, [cx, aA + 0.12, cz]).por(mt.prata, gAro, [cx, 1.2, cz]).por(mt.prata, gAro, [cx, 3.4, cz]);
    if (nx === 1 && Math.abs(z) < M("porta.l") / 2) continue;   // na porta, sem cordas no caminho
    for (const s of [1, -1]) { // cordas e estacas (Êxodo 35:18)
      const px = cx + nx * 2.7 * s, pz = cz + nz * 2.7 * s, d = Math.hypot(2.7, aA);
      atrio.por(mt.corda, vara(0.022, d, 5), [(cx + px) / 2, aA / 2 + 0.05, (cz + pz) / 2], [nz * s * -Math.atan2(2.7, aA), 0, nx * s * Math.atan2(2.7, aA)]);
      atrio.por(mt.bronze, gEst, [px, 0.2, pz], [nz * s * 0.35, 0, -nx * s * 0.35]);
    }
  }
  const panoAtrio = (comp, x, z, ry) => {   // as cortinas de linho, com pregas leves entre as colunas
    const nx = Math.round(comp * 5), g = new T.PlaneGeometry(comp, aA, nx, 6), p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i) + comp / 2, y = p.getY(i) / aA + 0.5, m = Math.sin((u % passo) / passo * PI);
      p.setZ(i, 0.09 * Math.sin(u * 2 * PI / 1.25 + Math.sin(u * 0.7)) * (0.5 + 0.5 * (1 - y)) + 0.05 * Math.sin(u * 5.1)); p.setY(i, p.getY(i) - 0.16 * m * y * y); uv.setXY(i, u, y * aA);
    }
    g.computeVertexNormals(); atrio.por(mt.linho, g, [x, aA / 2, z], [0, ry, 0], undefined, "atrio");
    atrio.por(mt.prata, vara(0.045, comp, 6), [x - Math.sin(ry) * 0.18, aA + 0.02, z - Math.cos(ry) * 0.18], Math.abs(Math.sin(ry)) > 0.5 ? [PI / 2, 0, 0] : [0, 0, PI / 2]);   // as molduras (varas de ligação) de prata
  };
  panoAtrio(M("atrio.c"), 0, Z, 0); panoAtrio(M("atrio.c"), 0, -Z, PI); panoAtrio(M("atrio.l"), -X, 0, -PI / 2);
  const zl = M("porta.l") / 2 + M("atrio.lado") / 2; panoAtrio(M("atrio.lado"), X, zl, PI / 2); panoAtrio(M("atrio.lado"), X, -zl, PI / 2);
  atrio.por(mt.prata, vara(0.045, M("porta.l"), 6), [X - 0.18, aA + 0.02, 0], [PI / 2, 0, 0]);
  espaco.add(atrio.fechar());
  const cPorta = cortina({ larg: M("porta.l"), alt: aA - 0.08, pregas: 34, prof: 0.1, mat: mt.porta, nu: 150, nv: 10 }); cPorta.position.set(X + 0.1, 0.05, 0); espaco.add(cPorta);
  corpos.porta = new T.Box3().setFromObject(cPorta);

  const sombraPe = (() => {   // contato macio com o chão, para nada parecer flutuar
    const t = pintar(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 6, 64, 64, 64); g.addColorStop(0, "rgba(0,0,0,.62)"); g.addColorStop(0.55, "rgba(0,0,0,.3)"); g.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
    const mat = new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false });
    return (x, z, l, p) => { const s = new T.Mesh(new T.PlaneGeometry(l, p), mat); s.rotation.x = -PI / 2; s.position.set(x, 0.025, z); s.renderOrder = 1; espaco.add(s); };
  })();
  const argola = (r = 0.12, e = 0.028) => new T.TorusGeometry(r, e, 8, 18);
  const varaEm = (c, mat, raio, comp, x, y, z, eixo) => { c.por(mat, vara(raio, comp, 14), [x, y, z], eixo === "x" ? [0, 0, PI / 2] : [PI / 2, 0, 0]); for (const s of [1, -1]) c.por(mat, new T.SphereGeometry(raio * 1.45, 12, 8), eixo === "x" ? [x + s * comp / 2, y, z] : [x, y, z + s * comp / 2]); };
  /** a borda ("coroa") em volta de um tampo: cordão e pontinhas */
  function coroa(c, mat, lx, lz, x, y, z, h = 0.1) {
    for (const s of [1, -1]) { c.por(mat, vara(h * 0.24, lx + h * 0.4, 8), [x, y, z + s * lz / 2], [0, 0, PI / 2]); c.por(mat, vara(h * 0.24, lz + h * 0.4, 8), [x + s * lx / 2, y, z], [PI / 2, 0, 0]); }
    const g = torno([[h * 0.22, 0], [h * 0.3, h * 0.35], [h * 0.12, h * 0.8], [0, h]], 6), nx = Math.max(4, Math.round(lx / (h * 0.75))), nz = Math.max(4, Math.round(lz / (h * 0.75)));
    for (let i = 0; i <= nx; i++) for (const s of [1, -1]) c.por(mat, g, [x - lx / 2 + i * lx / nx, y, z + s * lz / 2]);
    for (let i = 1; i < nz; i++) for (const s of [1, -1]) c.por(mat, g, [x + s * lx / 2, y, z - lz / 2 + i * lz / nz]);
  }
  /** ponta de altar: sobe e se curva para fora */
  function pontas(c, mat, lx, lz, x, y, z, h, r) {
    for (const sx of [1, -1]) for (const sz of [1, -1]) {
      const g = new T.CylinderGeometry(r * 0.18, r, h, 4, 5, false); g.rotateY(PI / 4); const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) { const t = p.getY(i) / h + 0.5, k = t * t * r * 0.95; p.setX(i, p.getX(i) + sx * k); p.setZ(i, p.getZ(i) + sz * k); }
      g.computeVertexNormals(); c.por(mat, g, [x + sx * (lx / 2 - r * 0.72), y + h / 2, z + sz * (lz / 2 - r * 0.72)]); conta("pontas " + (mat === mt.bronze ? "altar" : "incenso"));
    }
  }

  // ================= altar do holocausto =================
  const fogos = [];
  const tFogo = pintar(128, 192, (c, l, a) => { const g = c.createRadialGradient(l / 2, a * 0.72, 4, l / 2, a * 0.62, a * 0.4); g.addColorStop(0, "rgba(255,246,205,1)"); g.addColorStop(0.28, "rgba(255,190,80,.92)"); g.addColorStop(0.62, "rgba(240,90,20,.42)"); g.addColorStop(1, "rgba(160,20,0,0)"); c.fillStyle = g; c.save(); c.beginPath(); c.moveTo(l / 2, 0); c.bezierCurveTo(l * 0.62, a * 0.3, l, a * 0.5, l * 0.86, a * 0.82); c.bezierCurveTo(l * 0.75, a, l * 0.25, a, l * 0.14, a * 0.82); c.bezierCurveTo(0, a * 0.5, l * 0.42, a * 0.36, l / 2, 0); c.filter = "blur(5px)"; c.fill(); c.restore(); });
  const tFumo = pintar(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 2, 64, 64, 62); g.addColorStop(0, "rgba(255,255,255,.55)"); g.addColorStop(0.5, "rgba(255,255,255,.2)"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
  function chama(x, y, z, h, dentro, forca = 1) {
    const s = new T.Sprite(new T.SpriteMaterial({ map: tFogo, blending: T.AdditiveBlending, depthWrite: false, transparent: true, color: new T.Color(forca, forca, forca), fog: false }));
    s.center.set(0.5, 0.12); s.position.set(x, y, z); s.scale.set(h * 0.62, h, 1); espaco.add(s); fogos.push({ s, h, f: rnd() * 90, dentro }); return s;
  }
  const fumos = [];
  function fumo(x, y, z, alt, tam, n, op, cor) { for (let i = 0; i < n; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: tFumo, depthWrite: false, transparent: true, color: cor, opacity: 0 })); espaco.add(s); fumos.push({ s, x, y, z, alt, tam, op, f: i / n, g: rnd() * 9 }); } }
  {
    const c = cesto(corpos), L = M("altar.c"), P = M("altar.l"), A = M("altar.a"), x = NOSSO.altarX, e = 0.3;
    for (const s of [1, -1]) { c.por(mt.bronze, caixa(L, A, e), [x, A / 2, s * (P / 2 - e / 2)], undefined, undefined, "altar"); c.por(mt.bronze, caixa(e, A, P - 2 * e), [x + s * (L / 2 - e / 2), A / 2, 0], undefined, undefined, "altar"); }
    for (const [y, h, d] of [[A - 0.12, 0.24, 0.1], [A / 2, 0.2, 0.09], [0.14, 0.28, 0.12]]) for (const s of [1, -1]) { c.por(mt.bronze, caixa(L + 2 * d, h, d), [x, y, s * (P / 2 + d / 2)]); c.por(mt.bronze, caixa(d, h, P), [x + s * (L / 2 + d / 2), y, 0]); }
    pontas(c, mt.bronze, L, P, x, A, 0, 0.75, 0.3);
    const gy = A / 2; // a grelha, "até o meio do altar"
    for (let i = 0; i <= 14; i++) { const t = -1 + i / 7; c.por(mt.bronze, vara(0.045, L - 2 * e, 6), [x, gy, t * (P / 2 - e)], [0, 0, PI / 2]); c.por(mt.bronze, vara(0.045, P - 2 * e, 6), [x + t * (L / 2 - e), gy + 0.05, 0], [PI / 2, 0, 0]); }
    c.por(mt.cinza, caixa(L - 2 * e, 0.1, P - 2 * e), [x, 0.35, 0]);
    for (const sx of [1, -1]) for (const sz of [1, -1]) { c.por(mt.bronze, argola(0.24, 0.05), [x + sx * (L / 2 - 0.5), gy, sz * (P / 2 + 0.33)], [0, PI / 2, 0]); conta("argolas do altar"); }
    for (const s of [1, -1]) varaEm(c, mt.bronze, 0.15, 9.4, x, gy, s * (P / 2 + 0.33), "x");
    for (let i = 0; i < 17; i++) { const cam = (i / 6) | 0, a = cam % 2 ? 0 : PI / 2; c.por(mt.lenha, vara(0.16 + rnd() * 0.07, 3.1 + rnd() * 0.7, 7), [x + (a ? 0 : (i % 6 - 2.5) * 0.6), gy + 0.28 + cam * 0.36, a ? (i % 6 - 2.5) * 0.6 : 0], a ? [0.03, rnd() * 0.24, PI / 2] : [PI / 2, 0, rnd() * 0.24]); }
    // utensílios (Êxodo 27:3): caldeirões, pás, bacias
    const pote = torno([[0, 0], [0.34, 0.02], [0.52, 0.28], [0.5, 0.62], [0.42, 0.74], [0.5, 0.82], [0.46, 0.82], [0.38, 0.74], [0.44, 0.3], [0, 0.08]], 22);
    c.por(mt.bronze, pote, [x - 1.1, 0, 4.9]).por(mt.bronze, pote, [x + 0.2, 0, 5.3], undefined, [0.8, 0.8, 0.8]).por(mt.bronze, torno([[0, 0], [0.3, 0.02], [0.56, 0.22], [0.52, 0.24], [0.28, 0.07], [0, 0.06]], 22), [x + 1.4, 0, 4.9]);
    c.por(mt.bronze, vara(0.05, 2.4, 8), [x + 2.75, 1.15, 3.1], [-0.32, 0, 0]).por(mt.bronze, caixa(0.6, 0.55, 0.05), [x + 2.75, 0.27, 3.5], [-0.32, 0, 0]);
    espaco.add(c.fechar()); sombraPe(x, 0, 9, 9);
    for (let i = 0; i < 16; i++) { const a = rnd() * 6.3, r = Math.sqrt(rnd()) * 1.45; chama(x + Math.cos(a) * r, gy + 0.75 + rnd() * 0.3, Math.sin(a) * r, 2.5 - r * 0.75 + rnd() * 0.5, false, 0.62); }
    fumo(x, A + 1.4, 0, 17, 2.4, calmo ? 5 : 13, 0.3, 0xcfc3b2);
  }

  // ================= pia =================
  {
    const c = cesto(corpos), x = NOSSO.piaX, R = NOSSO.piaRaio;
    c.por(mt.bronze, torno([[0, 0], [0.98, 0], [1, 0.12], [0.86, 0.2], [0.8, 0.3], [0.42, 0.55], [0.27, 0.9], [0.27, 1.05], [0.4, 1.18], [0, 1.2]], 40), [x, 0, 0], undefined, undefined, "pia");
    c.por(mt.espelho, torno([[0, 1.14], [0.45, 1.16], [0.95, 1.4], [R - 0.03, 1.86], [R, 2.12], [R + 0.13, 2.2], [R + 0.13, 2.26], [R, 2.27], [R - 0.08, 2.2], [R - 0.1, 1.95], [0.9, 1.52], [0, 1.3]], 56), [x, 0, 0], undefined, undefined, "pia");
    for (const y of [1.62, 2.02]) c.por(mt.bronze, new T.TorusGeometry(y > 2 ? R + 0.01 : 1.1, 0.035, 8, 56), [x, y, 0], [PI / 2, 0, 0]);
    espaco.add(c.fechar());
    const agua = new T.Mesh(new T.CircleGeometry(R - 0.09, 48), mt.agua); agua.rotation.x = -PI / 2; agua.position.set(x, 2.06, 0); espaco.add(agua); sombraPe(x, 0, 4.2, 4.2);
  }

  // ================= tenda: tábuas, bases, barras, colunas =================
  const e = NOSSO.grossTabua, zP = tabL / 2 + e / 2, xF = x0 - tabC;
  {
    const c = cesto(corpos), tl = M("tabua.l"), g = caixa(tl - 0.035, tabA - 0.22, e), gf = caixa(e, tabA - 0.22, tl - 0.035), gb = caixa(tl / 2 - 0.03, 0.42, e + 0.34), gbf = caixa(e + 0.34, 0.42, tl / 2 - 0.03);
    const tabua = (x, z, fundo) => { c.por(mt.tabua, fundo ? gf : g, [x, 0.22 + (tabA - 0.22) / 2, z], undefined, undefined, "tenda"); conta("tábuas"); for (const s of [1, -1]) { for (let k = 0; k < 1; k++) c.por(mt.prata, fundo ? gbf : gb, fundo ? [x, 0.21, z + s * tl / 4] : [x + s * tl / 4, 0.21, z]); conta("bases de prata"); } };
    for (let i = 0; i < M("tabuas.sul"); i++) tabua(x0 - (i + 0.5) * tl, zP);
    for (let i = 0; i < M("tabuas.norte"); i++) tabua(x0 - (i + 0.5) * tl, -zP);
    for (let i = 0; i < M("tabuas.oeste"); i++) tabua(xF - e / 2, (i - (M("tabuas.oeste") - 1) / 2) * tl, true);
    for (const s of [1, -1]) tabua(xF - e * 1.5 - 0.02, s * (M("tabuas.oeste") * tl / 2 + tl / 2 - 0.62), true);   // as esquinas, dobradas por trás da última
    for (const s of [1, -1]) c.por(mt.tabua, caixa(tabC - 0.02, tabA - 0.3, 0.02), [x0 - tabC / 2, tabA / 2 + 0.1, s * zP]);   // fecha a fresta entre uma tábua e outra
    c.por(mt.tabua, caixa(0.02, tabA - 0.3, M("tabuas.oeste") * tl - 0.02), [xF - e / 2, tabA / 2 + 0.1, 0]);
    // cinco barras por lado: a do meio de ponta a ponta, as outras quatro com meia parede cada
    const bar = (z, eixo, comp, x, y, cz) => { varaEm(c, mt.ouroLiso, 0.13, comp, x, y, z ?? cz, eixo); conta("barras"); };
    for (const s of [1, -1]) { const z = s * (tabL / 2 + e + 0.17); bar(z, "x", tabC, x0 - tabC / 2, 5); for (const y of [2, 8]) for (const k of [0.25, 0.75]) bar(z, "x", tabC / 2 - 0.3, x0 - tabC * k, y);
      for (let i = 0; i < M("tabuas.sul"); i++) for (const y of [2, 5, 8]) c.por(mt.ouroLiso, argola(0.19, 0.035), [x0 - (i + 0.5) * tl, y, z], [0, PI / 2, 0]); }
    { const x = xF - e * 2 - 0.2; bar(0, "z", tabL + 1, x, 5); for (const y of [2, 8]) for (const k of [-1, 1]) bar(k * (tabL + 1) / 4, "z", (tabL + 1) / 2 - 0.3, x, y); }
    const coluna = (x, z, h, base, r) => { c.por(mt.ouro, vara(r, h, 20), [x, h / 2, z]); c.por(mt.ouroLiso, torno([[r, 0], [r * 1.25, 0.06], [r * 1.1, 0.16], [r * 1.7, 0.5], [r * 1.7, 0.6], [0, 0.62]], 20), [x, h - 0.55, z]); c.por(base, caixa(r * 3.6, 0.45, r * 3.6), [x, 0.225, z]); };
    const nv = M("veu.colunas"), ne = M("entrada.colunas");
    for (let i = 0; i < nv; i++) { coluna(veuX - 0.68, (i - (nv - 1) / 2) * tabL / nv, tabA - 0.35, mt.prata, 0.24); conta("colunas do véu"); conta("bases de prata"); }
    for (let i = 0; i < ne; i++) { coluna(x0 - 0.6, (i - (ne - 1) / 2) * (tabL - 0.9) / (ne - 1), tabA - 0.35, mt.bronze, 0.22); conta("colunas da entrada"); }
    c.por(mt.ouroLiso, vara(0.07, tabL, 8), [veuX, tabA - 0.28, 0], [PI / 2, 0, 0]).por(mt.ouroLiso, vara(0.07, tabL, 8), [x0 + 0.1, tabA - 0.28, 0], [PI / 2, 0, 0]);
    espaco.add(c.fechar());
    const solo = new T.Mesh(new T.PlaneGeometry(tabC, tabL), Mat({ map: tex(tAreia, 3, 1), roughness: 1, color: 0xd8c4a4 })); solo.rotation.x = -PI / 2; solo.position.set(x0 - tabC / 2, 0.012, 0); solo.receiveShadow = true; espaco.add(solo);
  }
  const cEntrada = cortina({ larg: tabL - 0.04, alt: tabA - 0.35, pregas: 20, prof: 0.11, mat: mt.entrada, nu: 90 }); cEntrada.position.set(x0 + 0.12, 0.05, 0); espaco.add(cEntrada);
  const cVeu = cortina({ larg: tabL - 0.04, alt: tabA - 0.35, pregas: 14, prof: 0.1, mat: mt.veu, nu: 90 }); cVeu.position.set(veuX, 0.05, 0); espaco.add(cVeu);
  corpos.veu = new T.Box3().setFromObject(cVeu);

  // ================= as quatro coberturas =================
  const camadas = [];
  {
    /** um pano jogado sobre a tenda: sobe pelo sul, cruza o teto, desce pelo norte e cai atrás. comp = comprimento (N-S) */
    function manto({ id, nome, folga, comp, ini, atras, mat, uv, dobra = 0 }) {
      const w = tabL / 2 + e + 0.36 + folga, y1 = tabA + 0.04 + folga * 0.8, x2 = xF - e * 2 - 0.42 - folga, lado = (comp - 2 * w) / 2, r = 0.35;
      const s = acaso(id.length * 7 + 3), f = [s() * 9, s() * 9], partes = cesto();
      const passos = 34, nx = 88, g = new T.PlaneGeometry(1, 1, nx, passos), p = g.attributes.position, t = g.attributes.uv;
      for (let j = 0; j <= passos; j++) for (let i = 0; i <= nx; i++) {
        const k = j * (nx + 1) + i, x = ini + (x2 - ini) * i / nx, d = -comp / 2 + comp * j / passos, a = Math.abs(d), sg = Math.sign(d) || 1;
        let y, z;
        if (a <= w - r) { z = d; y = y1 - 0.12 * Math.cos(d / w * PI / 2); }
        else if (a <= w - r + r * PI / 2) { const an = (a - (w - r)) / r; z = sg * (w - r + r * Math.sin(an)); y = y1 - r + r * Math.cos(an); }
        else { y = y1 - r - (a - (w - r) - r * PI / 2); z = sg * w; const q = (y1 - y) / y1; z += sg * q * (0.1 * Math.sin(x * 2.3 + f[0]) + 0.07 * Math.sin(x * 5.1 + f[1]) + 0.1); }
        p.setXYZ(k, x, Math.max(0.03, y), z); t.setXY(k, uv === "teto" ? j / passos : d, uv === "teto" ? (x0 - x) / M("linho.l") : x);
      }
      g.computeVertexNormals(); partes.por(mat, g);
      const alto = Math.max(0.03, y1 - atras), h = y1 - 0.02 - alto, gb = new T.PlaneGeometry(2 * w, h, 60, 10), pb = gb.attributes.position, tb = gb.attributes.uv;
      for (let i = 0; i < pb.count; i++) { const z = pb.getX(i), y = pb.getY(i) + h / 2 + alto, q = (y1 - y) / y1, b = 1 - Math.pow(Math.abs(z) / w, 8); pb.setXYZ(i, x2 - q * b * (0.1 * Math.sin(z * 2.6 + f[1]) + 0.07 * Math.sin(z * 5.6) + 0.1), y, z); tb.setXY(i, uv === "teto" ? z / comp + 0.5 : z, uv === "teto" ? (x0 - x2 + y1 - y) / M("linho.l") : y); }
      gb.computeVertexNormals(); partes.por(mat, gb);
      if (dobra) { const gd = new T.PlaneGeometry(2 * w, dobra, 60, 4), pd = gd.attributes.position; for (let i = 0; i < pd.count; i++) { const z = pd.getX(i), y = pd.getY(i); pd.setXYZ(i, ini + 0.06 + 0.06 * Math.sin(z * 2.4) * (0.5 - y / dobra), y1 - 0.03 - dobra / 2 + y, z); } gd.computeVertexNormals(); partes.por(mat, gd); }
      const m = partes.fechar(); espaco.add(m); camadas.push({ id, nome, m, mat, k: 1, quer: 1, sobe: 5 + camadas.length * 3.4 });
    }
    const costura = (cor1, cor2, sem, peles) => pintar(512, 512, (c, l) => { c.fillStyle = cor1; c.fillRect(0, 0, l, l); const r = acaso(sem);
      if (peles) for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { c.fillStyle = cor2; c.globalAlpha = 0.12 + r() * 0.32; c.fillRect(i * 128 + (j % 2) * 64 - 64, j * 128, 128, 128); if (j % 2) c.fillRect(448, j * 128, 128, 128); c.globalAlpha = 0.6; c.strokeStyle = "#1c0f0a"; c.lineWidth = 2; c.strokeRect(i * 128 + (j % 2) * 64 - 64, j * 128, 128, 128); c.globalAlpha = 1; }
      for (let i = 0; i < 9000; i++) { c.globalAlpha = r() * 0.14; c.fillStyle = r() > 0.5 ? "#fff" : "#000"; const x = r() * l, y = r() * l; c.fillRect(x, y, peles ? 2 : 1, peles ? 2 : 14); } c.globalAlpha = 1; });
    const tecido = (o) => Mat({ roughness: 1, side: T.DoubleSide, transparent: false, bumpScale: 2, ...o });
    const mTeto = tecido({ map: tTeto, roughness: 0.9 }), sexta = M("pelo.l") / 2;
    manto({ id: "linho", nome: "Linho com querubins", folga: 0, comp: M("linho.c"), ini: x0, atras: M("linho.n") * M("linho.l") - tabC, mat: mTeto, uv: "teto" });
    manto({ id: "pelo", nome: "Pelo de cabras", folga: 0.12, comp: M("pelo.c"), ini: x0 + 0.42, atras: M("pelo.n") * M("pelo.l") - tabC - sexta, mat: tecido({ map: tex(costura("#2b2420", "#453a33", 4), 0.25, 0.25) }), dobra: sexta });
    manto({ id: "carneiro", nome: "Couro de carneiro vermelho", folga: 0.24, comp: 25, ini: x0 - 0.5, atras: 7.6, mat: tecido({ map: tex(costura("#8a2a1c", "#5e1710", 7, true), 0.1, 0.1), roughness: 0.75 }) });
    manto({ id: "finos", nome: "Couros finos", folga: 0.36, comp: 21.5, ini: x0 - 1.1, atras: 5.8, mat: tecido({ map: tex(costura("#6f675d", "#585048", 11, true), 0.1, 0.1), roughness: 0.6 }) });
    const c = cesto(), n = M("linho.colchetes"); // os colchetes de ouro, em cima do véu
    for (let i = 0; i < n; i++) { const d = (i + 0.5) / n * M("linho.c") - M("linho.c") / 2; if (Math.abs(d) < tabL / 2) c.por(mt.ouroLiso, argola(0.07, 0.022), [veuX, tabA - 0.12, d], [0, 0.4, 0]); conta("colchetes de ouro"); }
    camadas[0].m.add(c.fechar());
  }
  const topo = camadas.length;
  let cobertas = topo;
  // com a tenda aberta, a câmera sobe para ver o que há dentro
  const fechada = { visao: [[70, 47, 58], [2, 0, 0], [[97, 56, 30], [6, 0, 0]]], tenda: [[19.5, 13.5, 21.5], [-11.5, 4.2, 0]] },
    aberta = { visao: [[31, 50, 34], [-5, 0, 1], [[41, 62, 12], [0, 0, 0.5]]], tenda: [[-1, 27, 15], [-13.5, 1.5, -0.4], [[13, 32, 5], [-13, 0, 0]]] };
  function cobrir(n) {
    const antes = cobertas; cobertas = n;
    for (const id of ["visao", "tenda"]) [paradas[id].pos, paradas[id].alvo, paradas[id].emPe] = (n ? fechada : aberta)[id];
    if (!antes !== !n) mundo.refazer?.();
    camadas.forEach((c, i) => { c.quer = i < n ? 1 : 0; }); atualizarBotoes(); mundo.avisar?.(); }

  // ================= Santo Lugar =================
  { // mesa dos pães, ao norte
    const c = cesto(corpos), L = M("mesa.c"), P = M("mesa.l"), A = M("mesa.a"), x = NOSSO.mesaX, z = -tabL / 2 + 1.5, mao = 1 / 6;
    c.por(mt.ouro, caixa(L, 0.1, P), [x, A - 0.05, z], undefined, undefined, "mesa"); coroa(c, mt.ouroLiso, L, P, x, A, z, 0.09);
    for (const s of [1, -1]) { c.por(mt.ouro, caixa(L - 0.2, mao, 0.05), [x, A - 0.1 - mao / 2, z + s * (P / 2 - 0.12)]); c.por(mt.ouro, caixa(0.05, mao, P - 0.24), [x + s * (L / 2 - 0.12), A - 0.1 - mao / 2, z]); }
    coroa(c, mt.ouroLiso, L - 0.2, P - 0.2, x, A - 0.1 - mao, z, 0.05);
    for (const sx of [1, -1]) for (const sz of [1, -1]) {
      const px = x + sx * (L / 2 - 0.13), pz = z + sz * (P / 2 - 0.13);
      c.por(mt.ouro, torno([[0, 0], [0.09, 0], [0.09, 0.06], [0.055, 0.12], [0.075, 0.6], [0.05, 0.78], [0.08, 0.9], [0.07, 1.25], [0.075, A - 0.1]], 14), [px, 0, pz], undefined, undefined, "mesa");
      c.por(mt.ouroLiso, argola(0.1, 0.022), [px, A - 0.36, z + sz * (P / 2 + 0.09)], [0, PI / 2, 0]); conta("argolas da mesa");
    }
    for (const s of [1, -1]) varaEm(c, mt.ouro, 0.062, 3.9, x, A - 0.36, z + s * (P / 2 + 0.09), "x");
    const pao = torno([[0, 0], [0.38, 0], [0.42, 0.035], [0.42, 0.085], [0.36, 0.125], [0, 0.135]], 26);
    for (let i = 0; i < M("mesa.paes"); i++) { const t = i % 2 ? 1 : -1, k = (i / 2) | 0; c.por(mt.pao, pao, [x + t * 0.5 + (rnd() - 0.5) * 0.02, A + k * 0.132, z + (rnd() - 0.5) * 0.02], [0, rnd() * 6, 0]); conta("pães"); }
    const taca = torno([[0, 0], [0.09, 0.01], [0.13, 0.07], [0.12, 0.08], [0.07, 0.03], [0, 0.025]], 18), jarro = torno([[0, 0], [0.07, 0], [0.11, 0.09], [0.1, 0.19], [0.045, 0.27], [0.045, 0.35], [0.075, 0.38], [0.03, 0.36], [0, 0.3]], 18);
    for (const s of [-0.5, 0.5]) c.por(mt.ouroLiso, taca, [x + s, A + 6 * 0.132, z]);   // o incenso sobre cada ordem (Levítico 24:7)
    c.por(mt.ouroLiso, jarro, [x, A, z + 0.33]).por(mt.ouroLiso, jarro, [x, A, z - 0.33]).por(mt.ouroLiso, taca, [x, A, z]);
    espaco.add(c.fechar()); sombraPe(x, z, 3.4, 2.3);
  }
  const luzes = [];
  { // candelabro, ao sul
    const c = cesto(corpos), H = NOSSO.candelabroA, x = NOSSO.mesaX, z = tabL / 2 - 1.7, topoY = H - 0.22;
    const copo = torno([[0.03, 0], [0.05, 0.012], [0.082, 0.06], [0.09, 0.105], [0.075, 0.15], [0.092, 0.172], [0.06, 0.16], [0.03, 0.13]], 12);
    const botao = torno([[0.03, 0], [0.075, 0.025], [0.09, 0.055], [0.075, 0.085], [0.03, 0.11]], 14);
    const flor = (() => { const k = cesto(); for (let i = 0; i < 6; i++) k.por(mt.ouroLiso, new T.SphereGeometry(1, 8, 6), [Math.cos(i * PI / 3) * 0.075, 0.045, Math.sin(i * PI / 3) * 0.075], [0, -i * PI / 3, 0.7], [0.07, 0.014, 0.036]); return k.fechar().children[0].geometry; })();
    const enfeite = (g, px, py, pz, inc = 0, s = 1) => c.por(mt.ouroLiso, g, [px, py, pz], [0, 0, inc], [s, s, s], "candelabro");
    c.por(mt.ouro, torno([[0, 0], [0.62, 0], [0.63, 0.07], [0.5, 0.12], [0.47, 0.2], [0.3, 0.27], [0.26, 0.36], [0.12, 0.46], [0.075, 0.6]], 44), [x, 0, z], undefined, undefined, "candelabro");
    c.por(mt.ouroLiso, vara(0.06, topoY - 0.5, 16), [x, 0.5 + (topoY - 0.5) / 2, z]); conta("braços do candelabro", 0);
    const niveis = [1.1, 1.52, 1.94], vaos = [1.38, 0.92, 0.46];
    niveis.forEach((y0, i) => {
      enfeite(botao, x, y0 - 0.09, z, 0, 1.25);   // o botão debaixo de cada par (25:35)
      for (const s of [1, -1]) {
        const pt = (a) => [x + s * vaos[i] * Math.sin(a), topoY - (topoY - y0) * Math.cos(a), z], cam = [];
        for (let k = 0; k <= 16; k++) cam.push(pt(k / 16 * PI / 2));
        c.por(mt.ouroLiso, tubo(cam, 0.045, 40, 10)); conta("braços do candelabro");
        for (let k = 0; k < M("candelabro.copos"); k++) { const a = [0.5, 0.88, 1.2][k] + (i === 2 ? 0.06 * k : 0), p = pt(a), q = pt(a + 0.04); enfeite(copo, ...p, -Math.atan2(q[0] - p[0], q[1] - p[1]), i === 2 ? 0.85 : 1); conta("copos dos braços"); }
        enfeite(botao, x + s * vaos[i], topoY - 0.17, z); enfeite(flor, x + s * vaos[i], topoY - 0.06, z);
      }
    });
    for (let k = 0; k < M("candelabro.haste"); k++) { const y = [0.66, 1.24, 1.66, 2.2][k]; enfeite(copo, x, y, z, 0, 1.25); if (k === 0 || k === 3) { enfeite(botao, x, y - 0.12, z, 0, 1.1); enfeite(flor, x, y + 0.17, z, 0, 1.2); } conta("copos da haste"); }
    enfeite(botao, x, topoY - 0.17, z); enfeite(flor, x, topoY - 0.06, z);
    const lamp = torno([[0, 0], [0.07, 0.01], [0.115, 0.06], [0.1, 0.1], [0.05, 0.085], [0, 0.08]], 18);
    for (let k = 0; k < M("candelabro.lampadas"); k++) {
      const lx = x + (k - 3) * 0.46; c.por(mt.ouroLiso, lamp, [lx, topoY + 0.02, z - 0.04], undefined, [1, 1, 1.35], "candelabro"); conta("lâmpadas");
      chama(lx, topoY + 0.1, z - 0.17, 0.3, true, 1); luzes.push([lx, topoY + 0.25, z - 0.17]);
    }
    c.por(mt.ouroLiso, tubo([[x + 0.75, 0.03, z - 0.5], [x + 0.95, 0.05, z - 0.62], [x + 1.15, 0.03, z - 0.5]], 0.018, 12, 6)).por(mt.ouroLiso, taca2(), [x + 0.95, 0, z - 0.25]);   // tenazes e apagador (25:38)
    espaco.add(c.fechar()); sombraPe(x, z, 2.4, 2.2);
    const t = pintar(128, 128, (k) => { const g = k.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "rgba(255,196,100,.4)"); g.addColorStop(0.25, "rgba(255,160,60,.12)"); g.addColorStop(1, "rgba(255,120,20,0)"); k.fillStyle = g; k.fillRect(0, 0, 128, 128); });
    for (const p of luzes) { const s = new T.Sprite(new T.SpriteMaterial({ map: t, blending: T.AdditiveBlending, depthWrite: false, transparent: true, fog: false })); s.position.set(...p); s.scale.set(1.15, 1.15, 1); espaco.add(s); fogos.push({ s, halo: true, dentro: true, f: rnd() * 9 }); }
  }
  function taca2() { return torno([[0, 0], [0.09, 0], [0.15, 0.03], [0.16, 0.06], [0.1, 0.035], [0, 0.03]], 18); }
  { // altar do incenso, diante do véu
    const c = cesto(corpos), L = M("incenso.c"), A = M("incenso.a"), x = NOSSO.incensoX;
    c.por(mt.ouro, caixa(L, A - 0.08, L), [x, A / 2 - 0.04, 0], undefined, undefined, "incenso").por(mt.ouro, caixa(L, 0.08, L), [x, A - 0.04, 0], undefined, undefined, "incenso").por(mt.ouroLiso, caixa(L + 0.14, 0.12, L + 0.14), [x, 0.06, 0]);
    for (const s of [1, -1]) for (const y of [0.3, 1.62]) { c.por(mt.ouroLiso, caixa(L + 0.03, 0.05, 0.03), [x, y, s * L / 2]); c.por(mt.ouroLiso, caixa(0.03, 0.05, L + 0.03), [x + s * L / 2, y, 0]); }
    coroa(c, mt.ouroLiso, L, L, x, A - 0.02, 0, 0.09); pontas(c, mt.ouro, L, L, x, A, 0, 0.26, 0.095);
    for (const s of [1, -1]) { for (const k of [1, -1]) { c.por(mt.ouroLiso, argola(0.09, 0.02), [x + k * 0.36, A - 0.3, s * (L / 2 + 0.1)], [0, PI / 2, 0]); } varaEm(c, mt.ouro, 0.055, 2.9, x, A - 0.3, s * (L / 2 + 0.1), "x"); }
    c.por(mt.ouroLiso, torno([[0, 0], [0.22, 0], [0.3, 0.08], [0.28, 0.1], [0.2, 0.05], [0, 0.05]], 22), [x, A, 0]);
    for (let i = 0; i < 34; i++) { const a = rnd() * 6.3, r = Math.sqrt(rnd()) * 0.2; c.por(i % 3 ? mt.brasa : mt.cinza, new T.SphereGeometry(0.022 + rnd() * 0.022, 5, 3), [x + Math.cos(a) * r, A + 0.08, Math.sin(a) * r]); }
    espaco.add(c.fechar()); sombraPe(x, 0, 2.3, 2.3); fumo(x, A + 0.12, 0, 5.4, 0.42, calmo ? 5 : 12, 0.2, 0xe8dcc8);
  }

  // ================= Santo dos Santos: a arca =================
  {
    const c = cesto(corpos), L = M("arca.c"), P = M("arca.l"), A = M("arca.a"), x = arcaX;   // o lado comprido fica no sentido norte-sul, de frente para quem entra
    c.por(mt.ouro, caixa(P, A, L), [x, A / 2, 0], undefined, undefined, "arca"); coroa(c, mt.ouroLiso, P + 0.03, L + 0.03, x, A - 0.03, 0, 0.13);
    for (const s of [1, -1]) {
      for (const y of [0.1, A - 0.22]) { c.por(mt.ouroLiso, caixa(0.045, 0.09, L + 0.05), [x + s * P / 2, y, 0]); c.por(mt.ouroLiso, caixa(P + 0.05, 0.09, 0.045), [x, y, s * L / 2]); }
      for (let k = 0; k <= 4; k++) c.por(mt.ouroLiso, caixa(0.04, A - 0.3, 0.075), [x + s * P / 2, A / 2 - 0.06, -L / 2 + 0.04 + k * (L - 0.08) / 4]);
      for (const k of [1, -1]) { c.por(mt.ouroLiso, argola(0.13, 0.032), [x + k * (P / 2 - 0.14), 1.02, s * (L / 2 + 0.13)], [0, PI / 2, 0]); conta("argolas da arca"); c.por(mt.ouroLiso, caixa(0.1, 0.1, 0.1), [x + k * (P / 2 - 0.14), 1.16, s * (L / 2 + 0.03)]); }
      varaEm(c, mt.ouro, 0.085, 6.6, x, 1.02, s * (L / 2 + 0.13), "x"); conta("varas da arca");
    }
    const y = A + 0.13; c.por(mt.ouroLiso, caixa(M("propiciatorio.l"), 0.16, M("propiciatorio.c")), [x, A + 0.05, 0], undefined, undefined, "propiciatorio");
    for (let q = 0; q < M("querubins"); q++) { const s = q ? 1 : -1; querubim(c, matriz([x, y, s * (M("propiciatorio.c") / 2 - 0.3)], [0, s > 0 ? PI : 0, 0])); conta("querubins"); }
    espaco.add(c.fechar()); sombraPe(x, 0, 3.4, 4.2);
  }
  /** um querubim de ouro batido, ajoelhado na ponta do propiciatório, olhando para ele (+z). As asas sobem e cobrem o meio */
  function querubim(c, base) {
    const em = (mat, g, p, r, s) => c.porM(mat, g, base.clone().multiply(matriz(p, r, s)));
    const O = mt.escultura, esf = new T.SphereGeometry(1, 28, 20);
    // corpo ajoelhado, de túnica, inclinado para a frente
    em(O, loft([[-0.02, 0.06, 0.27, 0.36, 0.03], [0.06, 0.06, 0.295, 0.385, 0.045], [0.16, 0.035, 0.265, 0.335, 0.05], [0.27, -0.02, 0.2, 0.24, 0.045], [0.37, -0.055, 0.155, 0.155, 0.025], [0.43, -0.055, 0.143, 0.128, 0.012], [0.53, -0.04, 0.16, 0.132, 0.012], [0.63, -0.01, 0.182, 0.13, 0.01], [0.7, 0.012, 0.176, 0.112, 0.004], [0.75, 0.032, 0.125, 0.09, 0], [0.79, 0.048, 0.072, 0.068, 0], [0.86, 0.075, 0.056, 0.057, 0], [0.92, 0.1, 0.05, 0.05, 0]], 13));
    em(O, new T.TorusGeometry(0.146, 0.018, 8, 40), [0, 0.425, -0.055], [PI / 2, 0, 0], [1, 0.9, 1]);
    // cabeça baixa, voltada para o propiciatório; sem rosto, porque o texto não descreve
    em(O, esf, [0, 0.955, 0.125], [0.5, 0, 0], [0.083, 0.108, 0.094]);
    em(O, loft([[-0.17, -0.035, 0.05, 0.03, 0.1], [-0.12, -0.03, 0.098, 0.052, 0.07], [-0.05, -0.014, 0.106, 0.07, 0.05], [0.02, 0, 0.102, 0.086, 0.04], [0.075, 0.012, 0.086, 0.082, 0.03], [0.115, 0.018, 0.045, 0.045, 0.02], [0.126, 0.02, 0.002, 0.002, 0]], 17), [0, 0.965, 0.1], [0.42, 0, 0]);
    em(O, new T.TorusGeometry(0.1, 0.011, 8, 40), [0, 1.0, 0.122], [PI / 2 + 0.42, 0, 0], [1, 0.92, 1]);
    for (const s of [1, -1]) {
      em(O, braco([[s * 0.13, 0.69, 0.0], [s * 0.205, 0.6, 0.05], [s * 0.2, 0.49, 0.14], [s * 0.1, 0.5, 0.25], [s * 0.025, 0.575, 0.305]], [0.062, 0.066, 0.075, 0.062, 0.034]), [0, 0, 0]);
      em(O, esf, [s * 0.021, 0.61, 0.318], [-0.35, 0, 0], [0.02, 0.055, 0.032]);
      // asa: a linha de cima nasce nas costas, sobe e avança sobre o propiciatório; as penas caem para fora
      const linha = new T.CatmullRomCurve3([[s * 0.07, 0.62, -0.13], [s * 0.2, 0.98, -0.3], [s * 0.24, 1.3, -0.18], [s * 0.18, 1.42, 0.2], [s * 0.1, 1.36, 0.62], [s * 0.06, 1.24, 0.9]].map((p) => new T.Vector3(...p)));
      em(O, new T.TubeGeometry(linha, 40, 0.034, 8, false), [0, 0, 0]);
      const pena = new T.SphereGeometry(1, 10, 8);
      const fila = (n, comp, larg, sobe, t0, t1) => {
        for (let i = 0; i < n; i++) {
          const f = i / (n - 1), t = t0 + (t1 - t0) * f, p = linha.getPoint(t), tg = linha.getTangent(t), L = comp * (0.62 + 0.55 * Math.sin(PI * (0.12 + f * 0.7)));
          const d = new T.Vector3(s * (0.75 + 0.1 * f), -0.62 + 0.18 * f, -0.55 + f * 0.85).normalize(), nrm = tg.clone().cross(d).normalize(), b = d.clone().cross(nrm).normalize();
          const m = new T.Matrix4().makeBasis(b, d, nrm); m.setPosition(p.x + d.x * L * 0.46, p.y + d.y * L * 0.46 + sobe, p.z + d.z * L * 0.46); m.multiply(new T.Matrix4().makeScale(larg, L / 2, 0.011));
          c.porM(O, pena, base.clone().multiply(m));
        }
      };
      fila(22, 0.62, 0.045, 0, 0.1, 1); fila(20, 0.4, 0.042, 0.016, 0.08, 0.95); fila(18, 0.22, 0.04, 0.03, 0.06, 0.92);
    }
  }

  // ================= luz de dentro =================
  const lLamp = new T.PointLight(0xffb45e, 0, 34, 1.7); lLamp.position.set(NOSSO.mesaX, 3.9, tabL / 2 - 3.6);
  const lFundo = new T.PointLight(0xffc27a, 0, 22, 1.7); lFundo.position.set(arcaX + 3.4, 6.6, 1.2);
  const lFrente = new T.PointLight(0xffcf96, 0, 24, 1.8); lFrente.position.set(-4, 7.5, 0);
  espaco.add(lLamp, lFundo, lFrente);

  // ================= pessoa, para comparar =================
  const pessoa = (() => {
    const c = cesto(corpos), H = NOSSO.pessoa, k = H / 3.8, m = Mat({ color: 0x7d7468, roughness: 1, envMapIntensity: 0.6 });
    c.por(m, torno([[0, 0], [0.55, 0], [0.5, 0.5], [0.42, 1.6], [0.46, 2.4], [0.5, 2.9], [0.4, 3.12], [0.15, 3.2], [0.14, 3.3]].map(([a, b]) => [a * k, b * k]), 24), [0, 0, 0], undefined, [1, 1, 0.66], "pessoa").por(m, new T.SphereGeometry(0.27 * k, 20, 16), [0, 3.53 * k, 0], undefined, [0.86, 1, 0.95], "pessoa");
    for (const s of [1, -1]) c.por(m, tubo([[s * 0.44 * k, 2.95 * k, 0], [s * 0.6 * k, 2.2 * k, 0.03], [s * 0.56 * k, 1.5 * k, 0.12]], 0.12 * k, 14, 8));
    const g = c.fechar(); g.visible = false; espaco.add(g); return g;
  })();

  // ================= o que o motor precisa =================
  const alvos = [], alvoCaixa = (id, min, max, nome, casca) => {
    const g = new T.BoxGeometry(max[0] - min[0], max[1] - min[1], max[2] - min[2]), o = new T.Mesh(g, new T.MeshBasicMaterial()); o.position.set((min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2);
    o.visible = false; o.userData = { id, nome, casca }; o.updateMatrixWorld(); espaco.add(o); alvos.push(o);
  };
  const ax = NOSSO.altarX, px = NOSSO.piaX, mx = NOSSO.mesaX, ix = NOSSO.incensoX;
  alvoCaixa("porta", [X - 0.6, 0, -10], [X + 0.6, 5.4, 10], [X, 6.2, 0]);
  alvoCaixa("altar", [ax - 3, 0, -3], [ax + 3, 5, 3], [ax, 5.6, 0]);
  alvoCaixa("pia", [px - 1.5, 0, -1.5], [px + 1.5, 2.6, 1.5], [px, 3.3, 0]);
  alvoCaixa("tenda", [xF - 1.5, 0, -6.5], [x0 + 0.5, 11, 6.5], [-15, 12.4, 0], true);
  alvoCaixa("santo", [veuX + 0.6, 0, -4.8], [x0 - 0.6, 0.2, 4.8], [-5, 0.3, 0], true);
  alvoCaixa("mesa", [mx - 1.3, 0, -4.8], [mx + 1.3, 2.7, -2.6], [mx, 2.95, -3.5]);
  alvoCaixa("candelabro", [mx - 1.7, 0, 2.6], [mx + 1.7, 3.3, 4.5], [mx, 3.6, 3.3]);
  alvoCaixa("incenso", [ix - 0.8, 0, -0.8], [ix + 0.8, 2.6, 0.8], [ix, 2.75, 0]);
  alvoCaixa("veu", [veuX - 0.2, 0, -5], [veuX + 0.2, 10, 5], [veuX, 6.6, 0]);
  alvoCaixa("arca", [arcaX - 1.2, 0, -1.7], [arcaX + 1.2, 3.2, 1.7], [arcaX, 3.5, 0]);

  const sala = [veuX + 0.7, 0.8, -4.6, x0 - 0.7, 8.8, 4.6], santissimo = [xF + 0.7, 0.8, -4.6, veuX - 0.9, 8.8, 4.6], patio = [-X + 2, 0.9, -Z + 1.5, X - 1.5, 60, Z - 1.5];
  const paradas = {
    visao: { pos: [70, 47, 58], alvo: [2, 0, 0], emPe: [[97, 56, 30], [6, 0, 0]], alto: true, recuo: 0.18, ph: [0.12, 1.42], zoom: [0.35, 1.45] },
    porta: { pos: [74, 7.4, 9.5], alvo: [X, 3.3, 0], recuo: 0.5, ph: [0.5, 1.5], caixa: [X + 3, 1, -70, 130, 60, 70] },
    altar: { pos: [ax + 9.2, 6.6, 7.4], alvo: [ax, 2, 0], recuo: 0.3, caixa: patio, ph: [0.35, 1.5] },
    pia: { pos: [px + 5.2, 4.9, 4], alvo: [px, 1.5, 0], recuo: 0.12, caixa: patio, ph: [0.3, 1.5], zoom: [0.5, 2] },
    tenda: { pos: [19.5, 13.5, 21.5], alvo: [-11.5, 4.2, 0], recuo: 0.3, alto: true, caixa: [-60, 1, -60, 70, 70, 60], ph: [0.2, 1.48] },
    santo: { pos: [-0.8, 4.3, 0.5], alvo: [-12, 3.1, 0], recuo: 0, caixa: sala, ph: [0.9, 1.75] },
    mesa: { pos: [mx + 2.6, 3.2, 0.1], alvo: [mx, 1.35, -3.4], recuo: 0.42, caixa: sala, ph: [0.5, 1.55] },
    candelabro: { pos: [mx + 1.7, 2.9, -1.35], alvo: [mx, 1.75, 3.3], recuo: 0.25, caixa: sala, ph: [0.6, 1.7] },
    incenso: { pos: [ix + 4, 3.3, 1.5], alvo: [ix, 1.45, 0], recuo: 0.12, caixa: sala, ph: [0.5, 1.6] },
    veu: { pos: [-9, 3.9, 1.3], alvo: [veuX, 4.5, 0], recuo: 0.35, caixa: sala, ph: [0.9, 1.85] },
    arca: { pos: [arcaX + 4.1, 3.0, 0.95], alvo: [arcaX, 1.62, 0], fov: 54, recuo: 0.05, caixa: santissimo, ph: [0.5, 1.62], zoom: [0.45, 1.3] },
  };
  const abre = () => cobertas === 0;
  const alcance = (id) => ({
    visao: abre() ? ["porta", "altar", "pia", "tenda", "mesa", "candelabro", "incenso", "arca"] : ["porta", "altar", "pia", "tenda"],
    porta: ["altar", "tenda", "porta"], altar: ["pia", "tenda", "altar"], pia: ["altar", "tenda", "pia"],
    tenda: abre() ? ["altar", "pia", "santo", "mesa", "candelabro", "incenso", "arca", "tenda"] : ["altar", "pia", "santo", "tenda"],
    arca: ["arca"],
  })[id] || ["mesa", "candelabro", "incenso", "veu"];
  const y3 = (v) => v, aD = M("altar.a"), mz = -tabL / 2 + 1.5, cz = tabL / 2;
  const cotas = {
    visao: [[[-X, 6.6, Z], [X, 6.6, Z], "atrio.c"], [[X, 6.6, -Z], [X, 6.6, Z], "atrio.l"], [[-X, 0, Z + 0.6], [-X, aA, Z + 0.6], "atrio.a"]],
    porta: [[[X + 0.4, aA + 0.8, -10], [X + 0.4, aA + 0.8, 10], "porta.l"], [[X + 0.4, 0, 10.4], [X + 0.4, aA, 10.4], "atrio.a"]],
    altar: [[[ax - 2.5, 0.12, 3.35], [ax + 2.5, 0.12, 3.35], "altar.c"], [[ax + 2.9, 0.12, -2.5], [ax + 2.9, 0.12, 2.5], "altar.l"], [[ax + 2.8, 0, 2.95], [ax + 2.8, aD, 2.95], "altar.a", 0.72]],
    tenda: [[[x0 + 0.3, 0, 5.9], [x0 + 0.3, tabA, 5.9], "tabua.a"]],
    mesa: [[[mx - 1, 0.06, mz + 0.85], [mx + 1, 0.06, mz + 0.85], "mesa.c"], [[mx + 1.2, 1.5, mz - 0.5], [mx + 1.2, 1.5, mz + 0.5], "mesa.l"], [[mx - 1.2, 0, mz + 0.62], [mx - 1.2, 1.5, mz + 0.62], "mesa.a"]],
    incenso: [[[ix - 0.5, 0.62, 0.62], [ix + 0.5, 0.62, 0.62], "incenso.c", 0.1], [[ix + 0.62, 0.62, -0.5], [ix + 0.62, 0.62, 0.5], "incenso.l", 0.2], [[ix + 0.62, 0, 0.62], [ix + 0.62, 2, 0.62], "incenso.a", 0.86]],
    veu: [[[veuX + 0.4, 0, 4.4], [veuX + 0.4, tabA, 4.4], "tabua.a", 0.42]],
    arca: [[[arcaX + 0.86, 0.62, -1.25], [arcaX + 0.86, 0.62, 1.25], "arca.c"], [[arcaX - 0.75, 1.62, 1.42], [arcaX + 0.75, 1.62, 1.42], "arca.l", 0.25], [[arcaX + 0.86, 0, -1.5], [arcaX + 0.86, 1.5, -1.5], "arca.a"]],
  };
  const lugarPessoa = { visao: [38, 6, 1.2], porta: [X + 3, 7.4, 1], altar: [ax + 0.2, -4.4, 0], pia: [px - 0.6, -2.7, 0.3], tenda: [x0 + 2.2, 7.6, 1], mesa: [mx - 2.4, -3.2, 1], candelabro: [mx - 2.5, 3.2, 1.9], incenso: [ix - 0.7, -2.2, 0.9], veu: [veuX + 1.1, 3, 1.6], arca: [arcaX - 1.6, -3, 0.8] };

  // ---------- botão e fichas das coberturas ----------
  const bt = document.getElementById("btCena");
  let fichas = [];
  function atualizarBotoes() {
    if (bt) bt.querySelector("span").textContent = cobertas ? "Tirar as coberturas" : "Cobrir a tenda";
    fichas.forEach((b, i) => b.setAttribute("aria-pressed", topo - i <= cobertas));
  }
  bt?.addEventListener("click", () => cobrir(cobertas ? 0 : topo));

  let dentroK = -1;
  const mundo = {
    zonas: ["fora", "patio", "santo", "santissimo"], paradas, alvos, alcance, cotas, lugarPessoa, pessoa, corpos, contas, NOSSO,
    portais: [
      { ponto: [X, 3.4, 2.5], dentro: [-1, 0, 0], raio: 13, abrir: cPorta.abrir, sobrevoa: true },
      { ponto: [x0, 3.9, 1.13], dentro: [-1, 0, 0], raio: 9, abrir: cEntrada.abrir },
      { ponto: [veuX, 3.6, 0], dentro: [-1, 0, 0], raio: 6.5, abrir: cVeu.abrir },
    ],
    andar: {
      caixa: [-64, -40, 100, 40], corte: 3.9, passo: 0.25, raio: 0.45, olhar: 3.6, semente: [X + 14, 0], inicio: [X + 17, 2.5],
      muro: [[-X - 0.4, Z - 0.4, X + 0.4, Z + 0.4], [-X - 0.4, -Z - 0.4, X + 0.4, -Z + 0.4], [-X - 0.4, -Z, -X + 0.4, Z], [X - 0.4, -Z, X + 0.4, Z], [x0 - 0.3, -5, x0 + 0.3, 5], [veuX - 0.1, -5, veuX + 0.1, 5], [xF - 1, -6, xF, 6]],
      passagem: [...[-7.5, -2.5, 2.5, 7.5].map((z) => [X - 1, z - 1.7, X + 1, z + 1.7, 0]), [x0 - 1, 0.2, x0 + 1, 2.05, 0], [veuX - 1, -1.2, veuX + 1, 1.2, 0]],
      zona: (x, z) => Math.abs(x) > X || Math.abs(z) > Z ? "fora" : Math.abs(z) > 5.2 || x > x0 || x < xF ? "patio" : x > veuX ? "santo" : "santissimo",
      perto: { porta: [X + 8, 0, 26], altar: [ax, 0, 15], pia: [px, 0, 7.5], tenda: [x0 + 5, 0, 7], santo: [x0 - 3, 0, 5], mesa: [mx, -2, 3], candelabro: [mx, 2, 3], incenso: [ix + 3.4, 0, 2.2], veu: [veuX + 4.6, 2.8, 1.8], arca: [arcaX + 2, 0, 9] },
    },
    mexendo: () => camadas.some((c) => c.k !== c.quer),
    aoChegar(id) { if (bt) bt.hidden = !["visao", "altar", "pia", "tenda", "porta"].includes(id); if (["santo", "mesa", "candelabro", "incenso", "veu", "arca"].includes(id) && cobertas < topo) cobrir(topo); },
    noPainel(id, el) {
      fichas = [];
      if (id !== "tenda") return;
      const d = document.createElement("div"); d.className = "fichas3d"; d.innerHTML = "<p>Toque numa camada para tirar ou pôr, de fora para dentro:</p>";
      [...camadas].reverse().forEach((c, i) => { const n = topo - i, b = document.createElement("button"); b.type = "button"; b.textContent = c.nome; b.addEventListener("click", () => cobrir(cobertas >= n ? n - 1 : n)); d.append(b); fichas.push(b); });
      (el.querySelector(".p3-texto") || el.firstElementChild).after(d); atualizarBotoes();
    },
    quadro(t, dt, camera) {
      const p = camera.position, dentro = cobertas > 0 && p.x < x0 && p.x > xF && Math.abs(p.z) < 5.2 && p.y < 10.2;
      const no = p.x < veuX, alvoLuz = dentro ? 1 : 0;
      if (dentroK !== alvoLuz) { dentroK = alvoLuz; espaco.environment = dentro ? ambDentro : ambFora; ar.intensity = dentro ? 0.22 : 0.75; espaco.environmentIntensity = dentro ? 1.15 : 0.95; desenhista.toneMappingExposure = dentro ? 1.12 : 0.92; }
      const tr = calmo ? 0 : Math.sin(t * 9.1) * 0.05 + Math.sin(t * 23.7) * 0.035;
      lLamp.intensity = dentro ? 26 * (1 + tr) : 0; lFrente.intensity = dentro && !no ? 26 : 0; lFundo.intensity = dentro ? 34 : 0;
      for (const f of fogos) {
        f.s.visible = !f.dentro || dentro || cobertas === 0;
        if (f.halo || calmo) continue;
        const k = 1 + 0.12 * Math.sin(t * 11 + f.f) + 0.09 * Math.sin(t * 19.3 + f.f * 2), l = 1 + 0.08 * Math.sin(t * 14 + f.f * 3);
        f.s.scale.set(f.h * 0.62 * l, f.h * k, 1);
      }
      for (const f of fumos) { const u = calmo ? f.f : (f.f + t * 0.055) % 1, s = f.tam * (0.5 + u * 2.1); f.s.position.set(f.x + u * u * f.alt * 0.22 + Math.sin(u * 7 + f.g) * f.tam * 0.3, f.y + u * f.alt, f.z - u * u * f.alt * 0.12 + Math.cos(u * 6 + f.g) * f.tam * 0.3); f.s.scale.set(s, s, 1); f.s.material.opacity = f.op * Math.sin(Math.min(1, u * 5) * PI / 2) * Math.pow(1 - u, 1.5); }
      let mudou = false;
      for (const c of camadas) if (c.k !== c.quer) {
        const antes = c.k; c.k = calmo ? c.quer : T.MathUtils.clamp(c.k + Math.sign(c.quer - c.k) * dt * 1.25, 0, 1); mudou = true;
        const u = 1 - c.k; c.m.position.y = u * u * c.sobe; c.mat.transparent = c.k < 1; c.mat.opacity = Math.min(1, c.k * 1.3); c.mat.needsUpdate = (antes === 1) !== (c.k === 1); c.m.visible = c.k > 0.01;
        c.m.traverse((o) => { if (o.isMesh) o.castShadow = c.k > 0.5; });
      }
      if (mudou) desenhista.shadowMap.needsUpdate = true;
    },
  };
  atualizarBotoes();
  return mundo;
}
