/* Davi e Golias no vale de Elá, 1 Samuel 17, em 3D. Unidade: 1 = 1 côvado. Golias está em (0,0,0) olhando para +z, onde está
   Davi; -z é o monte dos filisteus, +z o de Israel, x corre ao longo do vale.
   As medidas do texto vêm de M("<id>") (data/cenas/golias.json); o resto está em NOSSO e a página avisa. */

const NOSSO = { davi: 3.55, escudeiro: 3.85, homem: 1.7 / 0.45, distancia: 17, lanca: 8.4, menor: 4.5, siclo: 11.4, ferro: 7.87 };

export function montar(ctx) {
  const { T, espaco, M, desenhista, calmo, cesto, loft, braco, caixa, torno, tubo, vara, matriz, acaso, pintar, ruido, texRuido, Mat, tex, ceu, luzDeFora, serra, boneco, pessoa, homem, bosque, tendas, repetir, barro, arder, fumaca, alvos, alvoCaixa } = ctx;
  const PI = Math.PI, corpos = {}, contas = {}, rnd = acaso(17), G = M("golias.a"), DZ = NOSSO.distancia;

  // ================= materiais =================
  const bGrao = texRuido(256, 5, 5, 8, (n) => { const c = 90 + n * 130; return [c, c, c]; }, { cor: false });
  /** placas de bronze em fileiras, como escamas (o hebraico diz "couraça de escamas") */
  const placas = (cor) => pintar(512, 512, (c, l) => {
    c.fillStyle = cor ? "#5b3d20" : "#303030"; c.fillRect(0, 0, l, l); const r = acaso(8), n = 16, p = l / n;
    for (let j = 0; j <= n * 1.6; j++) for (let i = -1; i <= n; i++) {
      const x = (i + (j % 2) / 2) * p, y = j * p * 0.64, v = 0.82 + r() * 0.3, g = c.createLinearGradient(x, y, x, y + p * 1.15);
      if (cor) { g.addColorStop(0, `rgb(${120 * v | 0},${82 * v | 0},${44 * v | 0})`); g.addColorStop(0.75, `rgb(${226 * v | 0},${168 * v | 0},${98 * v | 0})`); g.addColorStop(1, `rgb(${170 * v | 0},${118 * v | 0},${62 * v | 0})`); } else { g.addColorStop(0, "#444"); g.addColorStop(0.8, "#eee"); g.addColorStop(1, "#999"); }
      c.fillStyle = g; c.beginPath(); c.moveTo(x + 1.5, y); c.lineTo(x + p - 1.5, y); c.lineTo(x + p - 1.5, y + p * 0.62); c.quadraticCurveTo(x + p - 2, y + p * 1.08, x + p / 2, y + p * 1.12); c.quadraticCurveTo(x + 2, y + p * 1.08, x + 1.5, y + p * 0.62); c.closePath(); c.fill(); c.strokeStyle = cor ? "rgba(34,20,8,.85)" : "#111"; c.lineWidth = 1.6; c.stroke();
    }
  }, { cor });
  const tPl = placas(true), bPl = placas(false);
  const tLa = (a, b) => pintar(256, 256, (c, l) => { c.fillStyle = a; c.fillRect(0, 0, l, l); const r = acaso(2); c.fillStyle = b; for (let i = 0; i < l; i += 2) { c.globalAlpha = 0.08 + r() * 0.22; c.fillRect(i, 0, 1, l); c.globalAlpha = 0.05 + r() * 0.18; c.fillRect(0, i, l, 1); } }, { repete: [6, 6] });
  const mt = {
    bronze: Mat({ color: 0xc98d4e, metalness: 0.95, roughness: 0.34, bumpMap: tex(bGrao, 3), bumpScale: 0.6 }),
    escamas: Mat({ map: tex(tPl, 3, 2.6), bumpMap: tex(bPl, 3, 2.6), bumpScale: 5, metalness: 0.8, roughness: 0.42 }),
    ferro: Mat({ color: 0x8b8a88, metalness: 0.95, roughness: 0.42, bumpMap: tex(bGrao, 2), bumpScale: 1.4 }),
    couro: Mat({ color: 0x4a2c1a, roughness: 0.75, bumpMap: tex(bGrao, 3), bumpScale: 1 }),
    couro2: Mat({ color: 0x7d5433, roughness: 0.85, bumpMap: tex(bGrao, 3), bumpScale: 1.2 }),
    madeira: Mat({ color: 0x76502f, roughness: 0.8, bumpMap: tex(bGrao, 1, 0.2), bumpScale: 1.5 }),
    pedra: Mat({ color: 0xa79d8d, roughness: 0.95, bumpMap: tex(bGrao, 1), bumpScale: 1.6 }),
    seixo: Mat({ color: 0xffffff, roughness: 0.6 }),
    ocre: Mat({ color: 0xe0c08a, roughness: 1 }),
  };
  const pele = (c) => Mat({ color: c, roughness: 0.72, envMapIntensity: 0.7 }), pano = (a, b) => Mat({ map: tLa(a, b), roughness: 1, side: T.DoubleSide, envMapIntensity: 0.6 }), cab = (c) => Mat({ color: c, roughness: 0.95, bumpMap: tex(bGrao, 4), bumpScale: 7 });
  const gig = { pele: pele(0x9a6846), cabelo: cab(0x1d1511), barba: cab(0x1d1511), tunica: pano("#6d211d", "#2f0c0a"), sola: mt.couro };
  const esc = { pele: pele(0x9c6d4c), cabelo: cab(0x2a1c14), barba: cab(0x2a1c14), tunica: pano("#8a7350", "#4c3b24"), sola: mt.couro };
  const dav = { pele: pele(0xb98058), cabelo: cab(0x7a3517), tunica: pano("#e4d8bf", "#a8936c"), sola: mt.couro };   // "ruivo, e de bela aparência"

  // ================= céu, luz e o vale =================
  const firma = ceu([0.66, 0.5, 0.34], { dia: { baixo: [0.82, 0.76, 0.62], meio: [0.42, 0.58, 0.74], alto: [0.12, 0.28, 0.54], luz: [1, 0.82, 0.55], chao: [0.36, 0.33, 0.2], nuvem: 0.4, escuro: 0.05 } }, 850);
  const { sol } = luzDeFora(firma.sol, 27, { longe: 90, forca: 3.6, ar: 0.75, arBaixo: 0x8d8258, vies: 0.03 });
  sol.target.position.set(0, 0, DZ / 2); sol.position.copy(firma.sol).multiplyScalar(90).add(sol.target.position); sol.target.updateMatrixWorld();
  espaco.environment = firma.ambiente("dia"); espaco.environmentIntensity = 0.95; desenhista.toneMappingExposure = 0.98;
  espaco.fog = new T.Fog(0xc9bfa2, 120, 900);
  const nr = ruido(256, 33, 5, 5), am = (x, z) => { const f = (v) => ((v % 256) + 256) % 256, a = f(x), b = f(z), i = a | 0, j = b | 0, u = a - i, w = b - j, q = (p, r) => nr[(r % 256) * 256 + p % 256]; return (q(i, j) * (1 - u) + q(i + 1, j) * u) * (1 - w) + (q(i, j + 1) * (1 - u) + q(i + 1, j + 1) * u) * w; };
  const sm = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  const rioZ = (x) => 27.5 + Math.sin(x * 0.045) * 6 + Math.sin(x * 0.11 + 1) * 1.8;   // o ribeiro
  /** altura do chão: plano no meio do vale, um monte de cada lado */
  const alto = (x, z) => { const zz = z - DZ / 2, d = Math.abs(zz) + (am(x * 0.35 + 9, z * 0.35) - 0.5) * 46; let h = sm(46, 210, d) * (62 + (am(x * 0.22, z * 0.22 + 70) - 0.5) * 70) + sm(30, 60, d) * (am(x * 0.9, z * 0.9) - 0.4) * 9; h += (am(x * 1.7, z * 1.7) - 0.5) * 0.7 * sm(9, 24, Math.hypot(x * 0.8, zz)); h -= 1.15 * Math.exp(-(((z - rioZ(x)) / 2.6) ** 2)); return h; };
  { const S = 1100, N = 260, g = new T.PlaneGeometry(S, S, N, N); g.rotateX(-PI / 2); const p = g.attributes.position, cr = new Float32Array(p.count * 3), uvs = new Float32Array(p.count * 2), c = new T.Color(), relva = new T.Color(0x7d8248), seca = new T.Color(0xb29c62), terra = new T.Color(0x9c8359), rocha = new T.Color(0xb3a68c);
    for (let i = 0; i < p.count; i++) { let x = p.getX(i), z = p.getZ(i); x = Math.sign(x) * Math.pow(Math.abs(x) / 550, 1.9) * 550; z = Math.sign(z) * Math.pow(Math.abs(z) / 550, 1.9) * 550 + DZ / 2; p.setX(i, x); p.setZ(i, z); const h = alto(x, z), a = am(x * 1.3 + 50, z * 1.3), b = am(x * 0.4, z * 0.4 + 30); p.setY(i, h); uvs.set([x / 13, z / 13], i * 2);
      c.copy(relva).lerp(seca, sm(0.38, 0.62, a * 0.6 + b * 0.4)).lerp(terra, 0.75 * Math.exp(-(((z - rioZ(x)) / 3.4) ** 2)) + 0.5 * sm(0.62, 0.8, a)).lerp(rocha, sm(0.5, 0.7, b) * sm(6, 30, h) * 0.8); cr.set([c.r, c.g, c.b], i * 3); }
    g.setAttribute("color", new T.BufferAttribute(cr, 3)); g.setAttribute("uv", new T.BufferAttribute(uvs, 2)); g.computeVertexNormals(); const grao = texRuido(512, 21, 9, 9, (n, x, y) => { const k = 168 + n * 120; return [k, k * 0.99, k * 0.95]; }); const m = new T.Mesh(g, Mat({ map: tex(grao, 1), vertexColors: true, roughness: 1, bumpMap: tex(bGrao, 2), bumpScale: 1.6, envMapIntensity: 0.5 })); m.receiveShadow = true; m.frustumCulled = false; espaco.add(m); }
  serra(640, 80, 9, 0x8b8a66, 0xb5ab84); 
  const agua = (() => { const n = 90, v = [], ix = []; for (let i = 0; i <= n; i++) { const x = -200 + i / n * 400; for (const s of [-1, 1]) v.push(x, -0.62, rioZ(x) + s * 2.1); if (i < n) { const k = i * 2; ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } } const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(new Float32Array(v), 3)); g.setIndex(ix); g.computeVertexNormals(); const uv = new Float32Array(v.length / 3 * 2); for (let i = 0; i < uv.length / 2; i++) { uv[i * 2] = v[i * 3] * 0.3; uv[i * 2 + 1] = v[i * 3 + 2] * 0.3; } g.setAttribute("uv", new T.BufferAttribute(uv, 2)); const b = tex(bGrao, 1), m = new T.Mesh(g, Mat({ color: 0x4d5d52, roughness: 0.08, bumpMap: b, bumpScale: 2, envMapIntensity: 1.2 })); m.receiveShadow = true; espaco.add(m); return b; })();
  { // seixos do ribeiro, pedras, capim, árvores
    const r = acaso(4), s1 = [], s2 = [], cap = []; for (let i = 0; i < 900; i++) { const x = (r() - 0.5) * (i < 500 ? 34 : 150), d = (r() - 0.5), z = rioZ(x) + Math.sign(d) * (1.2 + Math.abs(d) * 4.2); s1.push([x, alto(x, z) + 0.03, z, 0.07 + r() * r() * 0.3, r() * 6, r()]); }
    const im = repetir(new T.SphereGeometry(1, 7, 5), mt.seixo, s1, ([x, y, z, s, g]) => matriz([x, y, z], [g * 0.1, g, 0], [s * 1.25, s * 0.62, s])), c = new T.Color(); s1.forEach((q, i) => im.setColorAt(i, c.setHSL(0.09, 0.08 + q[5] * 0.12, 0.3 + q[5] * 0.32)));
    for (let i = 0; i < 260; i++) { const x = (r() - 0.5) * 420, z = DZ / 2 + (r() - 0.5) * 420; if (Math.hypot(x, z - DZ / 2) < 17) continue; const s = 0.4 + r() * r() * 3.4; s2.push([x, alto(x, z) + s * 0.1, z, s, r() * 6]); } repetir(new T.SphereGeometry(1, 7, 5), mt.pedra, s2, ([x, y, z, s, g]) => matriz([x, y, z], [g, g * 2, 0], [s, s * 0.7, s * 0.85]));
    const lam = new T.BufferGeometry(), v = [], q = acaso(6); for (let i = 0; i < 9; i++) { const a = q() * 6, d = q() * 0.35, x = Math.cos(a) * d, z = Math.sin(a) * d, h = 0.35 + q() * 0.55, t = q() * 6, w = 0.035; v.push(x - Math.cos(t) * w, 0, z - Math.sin(t) * w, x + Math.cos(t) * w, 0, z + Math.sin(t) * w, x + Math.cos(a) * h * 0.35, h, z + Math.sin(a) * h * 0.35); }
    lam.setAttribute("position", new T.BufferAttribute(new Float32Array(v), 3)); lam.computeVertexNormals(); for (let i = 0; i < 5200; i++) { const a = r() * PI * 2, d = 3 + Math.pow(r(), 0.7) * 72, x = Math.cos(a) * d, z = DZ / 2 + Math.sin(a) * d; if (Math.abs(z - rioZ(x)) < 1.7 || am(x * 1.3 + 50, z * 1.3) > 0.6) continue; cap.push([x, alto(x, z) - 0.03, z, 0.55 + r() * 0.8, r() * 6]); }
    const ic = repetir(lam, Mat({ color: 0xffffff, roughness: 1, side: T.DoubleSide, envMapIntensity: 0.4 }), cap, ([x, y, z, s, g]) => matriz([x, y, z], [0, g, 0], [s, s, s])); ic.castShadow = false; cap.forEach((_, i) => ic.setColorAt(i, c.setHSL(0.15 + r() * 0.05, 0.36, 0.2 + r() * 0.16)));
    const arv = []; for (let i = 0; arv.length < 190 && i < 4000; i++) { const x = (r() - 0.5) * 560, z = DZ / 2 + (r() - 0.5) * 520; if (Math.abs(z - DZ / 2) < 48 && Math.abs(x) < 92) continue; const s = 0.7 + r() * 0.6; if (Math.abs(x) < 78 && Math.abs(z - DZ / 2) < 175) continue; arv.push([x, alto(x, z) - 0.3, z, s, r() > 0.35 ? "copa" : "oliveira"]); } bosque(arv, 8); }
  { // os dois acampamentos e as tropas olhando
    const r = acaso(14), ten = [], tro = [[], []]; for (const s of [-1, 1]) { for (let i = 0; i < 52; i++) { const x = (r() - 0.5) * 150, z = DZ / 2 + s * (112 + r() * 62); ten.push([x, alto(x, z) - 0.1, z, r() * 0.6 + (s > 0 ? 0 : 0.3), 1.1 + r() * 0.5, s > 0 ? 0.7 + r() * 0.3 : r() * 0.45]); } for (let i = 0; i < 170; i++) { const x = (r() - 0.5) * 128, z = DZ / 2 + s * (74 + (i % 4) * 4.6 + r() * 2.4); tro[s > 0 ? 1 : 0].push([x, alto(x, z) - 0.05, z, s > 0 ? PI : 0]); } } tendas(ten);
    const soldado = (escudo) => { const c = cesto(), m = Mat({ color: 0xffffff, roughness: 1, envMapIntensity: 0.6 }); c.por(m, torno([[0.02, 0], [0.62, 0.04], [0.42, 1.7], [0.55, 2.75], [0.5, 3], [0.18, 3.2], [0.17, 3.3]], 9), [0, 0, 0]).por(m, new T.SphereGeometry(0.25, 8, 6), [0, 3.5, 0]).por(m, vara(0.05, 5.4, 4), [-0.75, 2.7, 0.25]).por(m, new T.CylinderGeometry(0.01, 0.13, 0.6, 4), [-0.75, 5.7, 0.25]).por(m, escudo ? new T.CylinderGeometry(0.75, 0.75, 0.1, 12) : caixa(0.95, 1.7, 0.1), [0.45, 2.1, 0.5], escudo ? [PI / 2, 0, 0] : undefined); return [c.fechar().children[0].geometry, m]; };
    const ct = new T.Color(); for (const k of [0, 1]) { const im = repetir(...soldado(!k), tro[k], ([x, y, z, g]) => matriz([x, y, z], [0, g, 0])); tro[k].forEach((_, i) => im.setColorAt(i, k ? ct.setHSL(0.08 + r() * 0.05, 0.1 + r() * 0.22, 0.24 + r() * 0.26) : ct.setHSL(0.015 + r() * 0.05, 0.3 + r() * 0.25, 0.1 + r() * 0.13))); }
    fumaca(-34, alto(-34, DZ / 2 - 130), DZ / 2 - 130, 34, 4, 8, 0.24, 0xa39b8e); fumaca(28, alto(28, DZ / 2 + 134), DZ / 2 + 134, 30, 4, 8, 0.22, 0xb0a89a); }

  // ================= Golias =================
  const gGigante = new T.Group(); espaco.add(gGigante);
  const h = (x) => x * G;   // frações da altura → côvados
  { const c = cesto(corpos), W = 1.2, eu = matriz();
    homem(c, eu, G, gig, { forte: W, barra: 0.36, pregas: 0.05, cot: { d: [-0.226, 0.672, -0.03], e: [0.228, 0.662, -0.055] }, mao: { d: [-0.262, 0.62, 0.105], e: [0.215, 0.505, 0.045] }, joelho: { d: [-0.098, 0.284, 0.018], e: [0.1, 0.285, 0.045] }, pe: { d: [-0.112, 0.04, -0.035], e: [0.118, 0.04, 0.052] }, giraPe: { d: -0.42, e: 0.3 } }, "golias");
    const S = (mat, g, p, r, s) => c.porM(mat, g, matriz(p.map((v) => v * G), r, (s || [1, 1, 1]).map((v) => v * G)));
    // couraça: placas sobre o tronco, ombreiras e tiras de couro
    S(mt.escamas, loft([[0.495, 0, 0.113, 0.086, 0], [0.55, 0, 0.102, 0.076, 0], [0.61, 0, 0.0975, 0.071, 0], [0.7, 0.004, 0.1255, 0.085, 0], [0.77, 0, 0.1385, 0.085, 0], [0.812, -0.004, 0.122, 0.07, 0], [0.838, -0.004, 0.068, 0.055, 0]], 7, 64, 5), [0, 0, 0]);
    for (const s of [-1, 1]) { S(mt.escamas, new T.SphereGeometry(1, 28, 14, 0, PI * 2, 0, PI * 0.56), [s * 0.146, 0.794, -0.004], [0, 0, -s * 0.5], [0.053, 0.056, 0.053]); S(mt.bronze, new T.TorusGeometry(0.0515, 0.0036, 8, 36), [s * 0.157, 0.776, -0.004], [PI / 2, s * 0.5, 0]); }
    S(mt.bronze, new T.TorusGeometry(1, 0.055, 8, 56), [0, 0.838, -0.004], [PI / 2, 0, 0], [0.068, 0.055, 0.075]); S(mt.couro, loft([[0.578, 0, 0.1035, 0.076, 0], [0.606, 0, 0.1025, 0.0755, 0]], 7, 48, 2), [0, 0, 0]); S(mt.bronze, new T.CylinderGeometry(0.0225, 0.0225, 0.008, 26), [0, 0.592, 0.076], [PI / 2, 0, 0]);
    for (let i = 0; i < 22; i++) { const a = i / 22 * PI * 2, x = Math.cos(a) * 0.12, z = Math.sin(a) * 0.092; S(mt.couro, caixa(0.026, 0.115, 0.006), [x * 1.05, 0.443, z * 1.05], [Math.sin(a) * -0.12, PI / 2 - a, 0]); for (const y of [0.418, 0.44, 0.462]) S(mt.bronze, new T.SphereGeometry(0.0045, 6, 5), [x * 1.09 + Math.cos(a) * 0.002, y, z * 1.1]); }
    // capacete de bronze, aberto no rosto
    S(mt.bronze, new T.SphereGeometry(1, 40, 20, 0, PI * 2, 0, PI * 0.47), [0, 0.946, -0.002], [-0.1, 0, 0], [0.0625, 0.066, 0.0735]); S(mt.bronze, new T.TorusGeometry(1, 0.05, 8, 48), [0, 0.952, -0.002], [PI / 2 - 0.1, 0, 0], [0.0635, 0.0745, 0.075]);
    for (const s of [-1, 1]) S(mt.bronze, loft([[-0.062, 0.02, 0.006, 0.012, 0], [-0.04, 0.012, 0.007, 0.024, 0], [0, 0, 0.007, 0.032, 0], [0.012, 0, 0.006, 0.033, 0]], 3, 24, 4), [s * 0.0575, 0.94, 0.012], [0, 0, s * 0.08]);
    S(mt.bronze, loft([[-0.055, -0.03, 0.05, 0.008, 0], [-0.02, -0.02, 0.052, 0.012, 0], [0.012, -0.008, 0.054, 0.016, 0]], 3, 30, 4), [0, 0.94, -0.05]);
    for (let i = 0; i < 26; i++) { const a = -0.95 + i / 25 * 2.35, y = 0.946 + Math.cos(a) * 0.07, z = -0.004 - Math.sin(a) * 0.074; S(i % 3 ? gig.tunica : mt.ocre, new T.SphereGeometry(1, 7, 6), [0, y + Math.cos(a) * 0.014, z - Math.sin(a) * 0.014], [-a, 0, 0], [0.006, 0.03, 0.0062]); }
    // caneleiras de bronze
    for (const [j, p] of [[[-0.098, 0.284, 0.018], [-0.112, 0.04, -0.035]], [[0.1, 0.285, 0.045], [0.118, 0.04, 0.052]]]) { const q = (f, d = 0) => [j[0] + (p[0] - j[0]) * f, j[1] + (p[1] - j[1]) * f, j[2] + (p[2] - j[2]) * f + d]; S(mt.bronze, braco([q(-0.12, 0.007), q(0.06, 0.008), q(0.35, -0.004), q(0.68, 0), q(0.9, 0.002)], [0.042, 0.047, 0.0475, 0.034, 0.0305], 18, 22), [0, 0, 0]); for (const f of [0.2, 0.75]) S(mt.couro, new T.TorusGeometry(f < 0.5 ? 0.0485 : 0.0325, 0.0036, 6, 26), q(f, f < 0.5 ? 0.002 : 0), [PI / 2 + 0.15, 0, 0]); S(mt.bronze, new T.SphereGeometry(1, 16, 10), q(-0.02, 0.026), undefined, [0.03, 0.034, 0.024]); }
    // o dardo entre os ombros, preso por uma correia; a espada na bainha
    S(mt.madeira, vara(0.008, 0.56, 10), [0.012, 0.72, -0.112], [0, 0, 0.62]); S(mt.bronze, new T.SphereGeometry(1, 4, 12), [-0.176, 0.966, -0.112], [0, 0, 0.62], [0.019, 0.075, 0.006]); S(mt.bronze, vara(0.0105, 0.05, 10), [-0.128, 0.899, -0.112], [0, 0, 0.62]);
    S(mt.couro, tubo([[0.112, 0.79, 0.03], [0.05, 0.72, 0.094], [-0.045, 0.64, 0.084], [-0.1, 0.6, 0.0]], 0.0058, 24, 6), [0, 0, 0], undefined, [1, 1, 1]);
    { const g = [0.44, 0.1, -0.12], P = [0.147, 0.44, -0.03]; const m = matriz(P.map((v) => v * G), g, [G, G, G]), K = (mat, geo, p, r, s) => c.porM(mat, geo, m.clone().multiply(matriz(p, r, s)), "espada"); K(mt.couro2, caixa(0.036, 0.36, 0.014), [0, -0.07, 0]); K(mt.bronze, caixa(0.04, 0.03, 0.018), [0, -0.245, 0]); K(mt.bronze, caixa(0.04, 0.022, 0.018), [0, 0.1, 0]); K(mt.ferro, caixa(0.085, 0.014, 0.02), [0, 0.122, 0]); K(mt.couro, vara(0.0085, 0.085, 12), [0, 0.168, 0]); K(mt.bronze, new T.SphereGeometry(0.0155, 14, 10), [0, 0.216, 0]); }
    // a lança: a haste grossa e a ponta com o volume de 600 siclos de ferro
    const mx = -0.262 * G + 0.02, mz = 0.105 * G + 0.1, hl = NOSSO.lanca; c.por(mt.madeira, new T.CylinderGeometry(0.076, 0.084, hl, 16), [mx, hl / 2, mz]).por(mt.bronze, new T.CylinderGeometry(0.094, 0.04, 0.4, 16), [mx, 0.2, mz]);
    for (let k = 0; k < 5; k++) c.por(mt.couro, new T.TorusGeometry(0.083, 0.016, 6, 20), [mx, h(0.62) - 0.3 + k * 0.15, mz], [PI / 2, 0, 0]);
    const ponta = (() => { const g = cesto(), N = 14, v = [], perfil = (t) => 0.13 * Math.pow(Math.sin(PI * Math.min(1, 0.16 + t * 0.84)), 0.9) * (t > 0.98 ? 0 : 1), E = (t) => 0.034 * (1 - t * 0.75); for (let i = 0; i < N; i++) { const a = i / N, b = (i + 1) / N, A = [[perfil(a), 0], [0, E(a)], [-perfil(a), 0], [0, -E(a)]], B = [[perfil(b), 0], [0, i === N - 1 ? 0 : E(b)], [-perfil(b), 0], [0, i === N - 1 ? 0 : -E(b)]]; for (let k = 0; k < 4; k++) { const n = (k + 1) % 4; v.push(A[k][0], a, A[k][1], A[n][0], a, A[n][1], B[k][0], b, B[k][1], A[n][0], a, A[n][1], B[n][0], b, B[n][1], B[k][0], b, B[k][1]); } }
      const f = new T.BufferGeometry(); f.setAttribute("position", new T.BufferAttribute(new Float32Array(v), 3)); f.setAttribute("uv", new T.BufferAttribute(new Float32Array(v.length / 3 * 2), 2)); f.computeVertexNormals(); return f; })();
    { // volume da lâmina (as faces) mais o alvado (o tubo em que a haste entra)
      const p = ponta.attributes.position; let vol = 0; const a = new T.Vector3(), b = new T.Vector3(), d = new T.Vector3(); for (let i = 0; i < p.count; i += 3) { a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); d.fromBufferAttribute(p, i + 2); vol += a.dot(b.cross(d)) / 6; }
      vol = Math.abs(vol); const alvado = PI * (0.1 ** 2 - 0.076 ** 2) * 0.55, quer = M("ponta") * NOSSO.siclo / NOSSO.ferro / 45 ** 3, e = Math.cbrt(quer / (vol + alvado)); contas.ponta = (vol + alvado) * e ** 3 * 45 ** 3 * NOSSO.ferro / NOSSO.siclo; NOSSO.pontaC = e;
      c.por(mt.ferro, new T.CylinderGeometry(0.078, 0.1, 0.55 * e, 16), [mx, hl - 0.1, mz], undefined, [e, 1, e]).por(mt.ferro, ponta, [mx, hl + 0.12, mz], [0, 0.35, 0], [e, e, e], "ponta"); }
    gGigante.add(c.fechar()); }

  // ================= o escudeiro, com o escudo de corpo inteiro =================
  const EX = 3.3, EZ = 3.6;
  { const c = cesto(corpos), m = matriz([EX, 0, EZ], [0, -0.12, 0]); homem(c, m, NOSSO.escudeiro, esc, { barra: 0.3, cot: { e: [0.15, 0.66, 0.05], d: [-0.17, 0.665, 0.02] }, mao: { e: [0.06, 0.62, 0.165], d: [-0.09, 0.6, 0.165] }, pe: { d: [-0.075, 0.04, -0.05], e: [0.07, 0.04, 0.05] } });
    const f = new T.Shape(), q = (t) => { const a = t * PI * 2, x = Math.cos(a), y = Math.sin(a); return [Math.sign(x) * Math.pow(Math.abs(x), 0.62) * 0.95, Math.sign(y) * Math.pow(Math.abs(y), 0.62) * 1.75]; }; for (let i = 0; i <= 64; i++) { const [x, y] = q(i / 64); i ? f.lineTo(x, y) : f.moveTo(x, y); }
    const g = new T.ExtrudeGeometry(f, { depth: 0.1, bevelEnabled: false, curveSegments: 1 }), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) - p.getX(i) ** 2 * 0.22); g.computeVertexNormals();
    const por = (mat, geo, pp, r, s) => c.porM(mat, geo, m.clone().multiply(matriz([pp[0], pp[1] + 1.95, pp[2] + 0.8], r, s)), "escudo"); por(mt.couro2, g, [0, 0, 0]);
    por(mt.bronze, tubo([...Array(65)].map((_, i) => { const [x, y] = q(i / 64); return [x, y, 0.06 - x * x * 0.22]; }), 0.055, 160, 8), [0, 0, 0]); por(mt.bronze, new T.SphereGeometry(1, 28, 12, 0, PI * 2, 0, PI / 2), [0, 0, 0.06], [PI / 2, 0, 0], [0.36, 0.2, 0.36]); for (let i = 0; i < 18; i++) { const a = i / 18 * PI * 2, x = Math.cos(a) * 0.62, y = Math.sin(a) * 1.2; por(mt.bronze, new T.SphereGeometry(0.045, 8, 6), [x, y, 0.1 - x * x * 0.22]); }
    espaco.add(c.fechar()); }

  // ================= Davi: com o cajado, e lançando a pedra =================
  const DX = -0.6, dm = matriz([DX, 0, DZ], [0, PI, 0]), HD = NOSSO.davi;
  const saco = (c, m) => { const S = (mat, g, p, r, s) => c.porM(mat, g, m.clone().multiply(matriz(p.map((v) => v * HD), r, (s || [1, 1, 1]).map((v) => v * HD)))); S(mt.couro2, loft([[0, 0, 0.012, 0.008, 0], [0.01, 0, 0.045, 0.024, 0.05], [0.05, 0, 0.055, 0.032, 0.05], [0.1, 0, 0.038, 0.022, 0.1], [0.115, 0, 0.03, 0.018, 0.14], [0.125, 0, 0.036, 0.022, 0.16]], 9, 36, 5), [0.125, 0.45, 0.045], [0, 0.7, 0]); S(mt.couro, tubo([[0.115, 0.57, 0.055], [0.06, 0.69, 0.083], [-0.05, 0.81, 0.052], [-0.075, 0.838, -0.01], [-0.02, 0.74, -0.076], [0.08, 0.61, -0.064], [0.12, 0.565, 0.02]], 0.0052, 50, 6), [0, 0, 0]); };
  const daviA = (() => { const c = cesto(corpos); homem(c, dm, HD, dav, { forte: 0.92, cabeleira: true, barra: 0.35, cot: { e: [0.172, 0.665, 0.012], d: [-0.152, 0.64, -0.03] }, mao: { e: [0.185, 0.62, 0.115], d: [-0.165, 0.49, 0.02] }, pe: { d: [-0.055, 0.04, 0.05], e: [0.065, 0.04, -0.04] } }, "davi"); saco(c, dm);
    const S = (mat, g, p, r, s) => c.porM(mat, g, dm.clone().multiply(matriz(p, r, s))), mx = 0.185 * HD + 0.02, mz = 0.115 * HD + 0.09;
    S(mt.madeira, tubo([[mx, 0, mz], [mx + 0.03, 1.5, mz], [mx - 0.01, 3, mz + 0.02], [mx, 4.05, mz], [mx, 4.5, mz + 0.02], [mx, 4.7, mz + 0.22], [mx, 4.62, mz + 0.42], [mx, 4.42, mz + 0.46]], 0.058, 60, 9), [0, 0, 0]);
    const bx = -0.165 * HD, by = 0.47 * HD; S(mt.couro, tubo([[bx, by, 0.12], [bx - 0.05, by - 0.5, 0.17], [bx - 0.03, by - 0.95, 0.2], [bx, by - 1.05, 0.2]], 0.02, 20, 6), [0, 0, 0]); S(mt.couro, tubo([[bx, by, 0.1], [bx + 0.05, by - 0.5, 0.1], [bx + 0.03, by - 0.95, 0.17], [bx, by - 1.05, 0.2]], 0.02, 20, 6), [0, 0, 0]); S(mt.couro2, new T.SphereGeometry(1, 16, 10), [bx, by - 1.09, 0.2], undefined, [0.13, 0.06, 0.1]);
    const g = c.fechar(); espaco.add(g); return g; })();
  const daviB = (() => { const c = cesto(), m = dm.clone().multiply(matriz([0, -0.1, 0], [0.12, 0, 0])); homem(c, m, HD, dav, { forte: 0.92, cabeleira: true, barra: 0.35, balanca: -0.03, vira: 0, cot: { d: [-0.2, 0.86, -0.02], e: [0.15, 0.73, 0.1] }, mao: { d: [-0.175, 0.99, 0.055], e: [0.14, 0.74, 0.225] }, joelho: { d: [-0.05, 0.3, -0.05], e: [0.06, 0.32, 0.13] }, pe: { d: [-0.05, 0.075, -0.2], e: [0.065, 0.055, 0.2] }, giraPe: { d: 0, e: 0 }, pisa: { d: -0.035 } }); saco(c, m);
    const S = (mat, g, p) => c.porM(mat, g, m.clone().multiply(matriz(p))), a = [-0.175 * HD, 1.0 * HD, 0.075 * HD]; S(mt.couro, tubo([a, [a[0] + 0.1, a[1] + 0.25, a[2] + 0.5], [a[0] + 0.25, a[1] + 0.3, a[2] + 1.05]], 0.02, 16, 6), [0, 0, 0]); S(mt.couro, tubo([a, [a[0] - 0.05, a[1] + 0.05, a[2] + 0.55], [a[0] - 0.05, a[1] - 0.25, a[2] + 1.0]], 0.02, 16, 6), [0, 0, 0]); S(mt.couro2, new T.SphereGeometry(0.075, 10, 8), [a[0] + 0.25, a[1] + 0.3, a[2] + 1.08]);
    const g = c.fechar(); g.visible = false; espaco.add(g); return g; })();
  const caja = (() => { const c = cesto(); c.por(mt.madeira, tubo([[0, 0.07, 0], [1.5, 0.08, 0.04], [3, 0.09, 0], [4.05, 0.08, 0], [4.5, 0.09, 0.02], [4.7, 0.09, 0.22], [4.62, 0.09, 0.42], [4.42, 0.09, 0.46]], 0.058, 50, 8), [DX + 1.3, 0, DZ + 0.5], [0, 0.7, 0]); const g = c.fechar(); g.visible = false; espaco.add(g); return g; })();   // o cajado largado
  // as cinco pedras lisas, numa pedra chata junto do ribeiro
  const px = DX + 2.5, pz = DZ - 0.7;
  { const c = cesto(corpos), r = acaso(5); c.por(mt.pedra, new T.SphereGeometry(1, 16, 10), [px, 0.12, pz], [0.05, 0.4, 0.04], [0.95, 0.36, 0.62]); for (let i = 0; i < M("pedras"); i++) { c.por(Mat({ color: [0xd8cdb8, 0xb9a78e, 0xe6ddca, 0xa8a095, 0xc9b290][i % 5], roughness: 0.42 }), new T.SphereGeometry(1, 18, 12), [px - 0.42 + i * 0.21, 0.535 - Math.abs(i - 2) * 0.026, pz + (i % 2 ? 0.1 : -0.06)], [0, r() * 3, 0], [0.088 + r() * 0.012, 0.066, 0.078]); contas.pedras = (contas.pedras || 0) + 1; } espaco.add(c.fechar()); }
  // a pedra no ar, da funda à testa
  const de = new T.Vector3(DX + 0.5, 4.2, DZ - 2.2), ate = new T.Vector3(0, G * 0.957, G * 0.075), arco = new T.CatmullRomCurve3([de, new T.Vector3(DX * 0.75, 5.7, DZ * 0.58), new T.Vector3(DX * 0.35, 6.55, DZ * 0.27), ate]);
  const gPedra = new T.Group(); gPedra.visible = false; espaco.add(gPedra);
  { const m = new T.MeshBasicMaterial({ color: 0xfff6e2, transparent: true, opacity: 0.92, depthWrite: false }); for (let i = 1; i < 26; i++) { const o = new T.Mesh(new T.SphereGeometry(0.05, 8, 6), m); o.position.copy(arco.getPointAt(i / 26)); gPedra.add(o); } }
  const voa = new T.Mesh(new T.SphereGeometry(0.1, 18, 12), Mat({ color: 0xd8cdb8, roughness: 0.5 })); voa.scale.set(1, 0.78, 0.9); voa.castShadow = true; gPedra.add(voa);
  // três alturas para comparar, só na parada da altura
  const regua = (() => { const g = new T.Group(), c = cesto(), a = Mat({ color: 0xe9dcc0, roughness: 0.8 }), b = Mat({ color: 0x8c2d23, roughness: 0.8 }); for (let i = 0; i < Math.ceil(G); i++) c.por(i % 2 ? a : b, caixa(0.16, Math.min(1, G - i), 0.16), [2.35, i + Math.min(1, G - i) / 2, 0.1]); boneco(c, barro, matriz([3.6, 0, 0.3]), NOSSO.homem); g.add(c.fechar()); g.visible = false; espaco.add(g); return g; })();

  // ================= o que o motor precisa =================
  const gente = pessoa(corpos), fora = [-120, 0.5, -90, 120, 90, 110];
  const paradas = {
    visao: { pos: [27, 5.2, 11.4], alvo: [0, 3.2, 9.4], emPe: [[20, 6.4, 34], [0.6, 3.3, 4]], fov: 42, recuo: 0.3, caixa: fora, ph: [0.4, 1.56], zoom: [0.25, 1.9] },
    altura: { pos: [-4.6, 3.6, 13.4], alvo: [1.2, 3.5, 0], emPe: [[-3.6, 3.8, 17], [1.5, 3.5, 0]], fov: 40, recuo: 0.24, caixa: fora, ph: [0.4, 1.6], zoom: [0.3, 1.8] },
    couraca: { pos: [2.6, 5.3, 5.2], alvo: [0, 5.25, 0], fov: 38, recuo: 0.1, caixa: fora, ph: [0.5, 1.9], zoom: [0.4, 2.4] },
    pernas: { pos: [4.6, 4.4, -8.4], alvo: [-0.1, 3.5, 0], fov: 44, recuo: 0.25, caixa: fora, ph: [0.5, 1.9], zoom: [0.4, 2.2] },
    lanca: { pos: [-5.4, 7.6, 8.4], alvo: [-1, 7.4, 0.4], fov: 40, recuo: 0.2, caixa: fora, ph: [0.4, 2.1], zoom: [0.35, 2.2] },
    escudeiro: { pos: [10.8, 3.2, 6.2], alvo: [1.7, 3, 2.1], fov: 42, recuo: 0.3, caixa: fora, ph: [0.4, 1.7], zoom: [0.4, 2] },
    davi: { pos: [3, 3.5, DZ - 6.2], alvo: [0.1, 1.95, DZ], fov: 42, recuo: 0.12, caixa: fora, ph: [0.4, 1.7], zoom: [0.3, 2] },
    pedra: { pos: [3.6, 4.7, DZ + 8.2], alvo: [-0.4, 4, 3], emPe: [[2.3, 4.3, DZ + 7.6], [-0.3, 4.3, 3]], fov: 40, recuo: 0, caixa: fora, ph: [0.5, 1.75], zoom: [0.4, 1.4] },
  };
  alvoCaixa("altura", [-2, 0, -1.4], [1.9, G, 1.6], [0, G + 1.3, 0], true);
  alvoCaixa("couraca", [-1.1, 3.2, -0.6], [1.1, 7, 0.7], [0.1, 5, 0.7]);
  alvoCaixa("pernas", [-1.1, 0, -0.6], [1.1, 2, 0.8], [0.75, 1.3, 0.8]);
  alvoCaixa("lanca", [-2.1, 6.6, 0.3], [-1.3, 9.8, 1.2], [-1.7, 9.3, 0.8]);
  alvoCaixa("escudeiro", [2.3, 0, 2.8], [4.4, 4, 5], [3.3, 4.5, 4]);
  alvoCaixa("davi", [DX - 1, 0, DZ - 1], [DX + 1.2, 4.2, DZ + 0.8], [DX, 4.5, DZ]);
  const alcance = (id) => ({ visao: ["altura", "escudeiro", "davi", "lanca"], pedra: [], davi: ["davi"] })[id] || ["couraca", "pernas", "lanca", "escudeiro"];
  const cotas = { visao: [[[-1.6, 0, -1.2], [-1.6, G, -1.2], "golias.a"]], altura: [[[-2.6, 0, 0.2], [-2.6, G, 0.2], "golias.a"]] };
  const lugarPessoa = { visao: [2.6, -1.4, 0], couraca: [-2.6, 0.4, 0], pernas: [2, 0.4, 0], lanca: [-3, 0.2, 0], pedra: [1.9, 0.3, 0] };

  const est = { menor: 0, quer: 0, id: "", voo: 1 }, bt = document.getElementById("btCena");
  const trocar = (v) => { est.quer = v; if (bt) bt.querySelector("span").textContent = v ? "Com seis e um palmo" : "E com quatro e um palmo?"; mundo.avisar?.(); };
  bt?.addEventListener("click", () => trocar(est.quer ? 0 : 1));
  const mundo = {
    zonas: ["fora"], paradas, alvos, alcance, cotas, lugarPessoa, pessoa: gente, corpos, contas, NOSSO, portais: [], longe: 1500,
    andar: {
      caixa: [-62, -42, 62, 74], corte: 4.2, fundo: -6, semente: [22, 9], inicio: [13, 11], como: { pedra: "davi" },
      perto: { altura: [0.5, 5, 8], couraca: [1.6, 3.4, 1.8], lanca: [-3.4, 3.2, 2], pernas: [2.6, -3.4, 3], escudeiro: [6.4, 5.4, 3.4], davi: [DX, DZ, 9] },
      arrumar() { const v = regua.visible; regua.visible = false; return () => { regua.visible = v; }; },
    },
    mexendo: () => est.menor !== est.quer || (est.id === "pedra" && est.voo < 1),
    aoChegar(id) { est.id = id; if (bt) bt.hidden = !["visao", "altura"].includes(id); if (!["visao", "altura"].includes(id)) trocar(0); regua.visible = id === "altura"; const p = id === "pedra"; daviA.visible = !p; daviB.visible = gPedra.visible = caja.visible = p; est.voo = calmo ? 0.62 : 0; desenhista.shadowMap.needsUpdate = true; },
    quadro(t, dt, camera) {
      firma.seguir(camera, t); arder(t); if (!calmo) agua.offset.set(t * 0.12, t * 0.02);
      if (est.menor !== est.quer) { est.menor = calmo ? est.quer : T.MathUtils.clamp(est.menor + Math.sign(est.quer - est.menor) * dt / 1.1, 0, 1); const k = est.menor * est.menor * (3 - 2 * est.menor), e = 1 + (NOSSO.menor / G - 1) * k; gGigante.scale.setScalar(e); desenhista.shadowMap.needsUpdate = true; }
      if (est.id === "pedra" && (est.voo < 1 || calmo)) { if (!calmo) est.voo = Math.min(1, est.voo + dt / 5.2); const f = calmo ? 0.62 : Math.min(0.62, Math.max(0, est.voo - 0.35) * 1.1 + 0.02); arco.getPointAt(f, voa.position); voa.rotation.x = f * 20; if (!calmo) desenhista.shadowMap.needsUpdate = true; }
    },
  };
  trocar(0);
  return mundo;
}
