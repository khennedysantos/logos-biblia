/* O sepulcro novo no jardim, Mateus 27–28, Marcos 16, Lucas 24 e João 19–20, em 3D. Unidade: 1 = 1 côvado. A porta está em
   x = 0 e olha para o oriente (+x); a rocha e a câmara ficam em x < 0; à direita de quem entra é o norte (-z); y = 0 é o chão.
   O texto não dá medida nenhuma do sepulcro: o tamanho está em NOSSO, tirado dos sepulcros daquela época em volta de Jerusalém.
   A cena passa por três momentos (TEMPOS): a tarde do sepultamento, a noite da guarda e a manhã. Cristo não é desenhado. */

const NOSSO = { porta: [1.7, 2.2], parede: 1.7, camara: [6, 6.2, 4.5], poco: 0.9, banco: 0.55, pedra: [1.85, 0.72], aberta: 4.05, leito: [4.7, 1.55] };

export function montar(ctx) {
  const { T, espaco, M, desenhista, calmo, cesto, loft, braco, caixa, torno, tubo, vara, matriz, acaso, pintar, ruido, texRuido, Mat, tex, ceu, luzDeFora, serra, boneco, pessoa, bosque, repetir, chama, halo, arder, alvos, alvoCaixa } = ctx;
  const PI = Math.PI, corpos = {}, contas = {}, [pl, pa] = NOSSO.porta, E = NOSSO.parede, [cx, cz, ch] = NOSSO.camara, X0 = -E, X1 = -E - cx, Z = cz / 2, esf = new T.SphereGeometry(1, 18, 12);

  // ================= materiais =================
  const bGrao = texRuido(256, 5, 5, 8, (n) => { const c = 90 + n * 130; return [c, c, c]; }, { cor: false });
  const cor1 = texRuido(512, 31, 4, 4, (n, x, y) => { const f = 0.5 + 0.5 * Math.sin((y / 512) * PI * 14 + n * 7), k = 150 + n * 90 - f * 16; return [k, k * 0.92, k * 0.79]; });
  /** a rocha talhada: riscos de picão, na diagonal, em faixas */
  const talho = pintar(512, 512, (c, l) => { c.fillStyle = "#8a8a8a"; c.fillRect(0, 0, l, l); const r = acaso(9); for (let i = 0; i < 1500; i++) { const y = r() * l, x = r() * l, f = Math.floor(y / 128) % 2 ? 1 : -1, L = 16 + r() * 40, v = r(); c.strokeStyle = v > 0.5 ? `rgba(255,255,255,${0.12 + r() * 0.3})` : `rgba(0,0,0,${0.15 + r() * 0.4})`; c.lineWidth = 1 + r() * 2.4; c.beginPath(); c.moveTo(x, y); c.lineTo(x + f * L * 0.62, y + L); c.stroke(); } }, { cor: false });
  const grao1 = texRuido(512, 8, 7, 7, (n) => { const k = 118 + n * 175; return [k, k * 0.96, k * 0.88]; });
  const mt = {
    rocha: Mat({ map: tex(grao1, 1), bumpMap: tex(bGrao, 1.7), bumpScale: 7, roughness: 1, vertexColors: true, envMapIntensity: 0.7 }),
    talhada: Mat({ map: tex(cor1, 0.14), bumpMap: tex(talho, 0.22), bumpScale: 2, roughness: 1, color: 0xfff1d8, envMapIntensity: 0.75 }),
    dentro: Mat({ map: tex(cor1, 0.16), bumpMap: tex(talho, 0.26), bumpScale: 1.5, roughness: 1, color: 0xf5e4c8, side: T.DoubleSide, envMapIntensity: 0.55 }),
    pedra: Mat({ map: tex(grao1, 1.3), bumpMap: tex(bGrao, 2.2), bumpScale: 6, roughness: 1, color: 0xd9bf92, envMapIntensity: 0.75 }),
    linho: Mat({ color: 0xe9dfc9, roughness: 0.95, side: T.DoubleSide, bumpMap: tex(pintar(64, 64, (c) => { c.fillStyle = "#888"; c.fillRect(0, 0, 64, 64); for (let i = 0; i < 64; i += 4) { c.fillStyle = i % 8 ? "#aaa" : "#666"; c.fillRect(i, 0, 2, 64); c.fillRect(0, i, 64, 2); } }, { cor: false }), 14), bumpScale: 0.35, envMapIntensity: 0.9 }),
    barro: Mat({ color: 0xa8653c, roughness: 0.85, bumpMap: tex(bGrao, 2), bumpScale: 0.8 }), madeira: Mat({ color: 0x5b4029, roughness: 1, bumpMap: tex(bGrao, 0.4, 3), bumpScale: 2 }), ferro: Mat({ color: 0x93908a, metalness: 0.9, roughness: 0.4 }), corda: Mat({ color: 0xb79a68, roughness: 1 }), cera: Mat({ color: 0x8c2d23, roughness: 0.5 }),
    capa: Mat({ color: 0x7a2a22, roughness: 1, envMapIntensity: 0.6 }), escudo: Mat({ color: 0x8d2f22, roughness: 0.7 }), folha: Mat({ color: 0xffffff, roughness: 1, side: T.DoubleSide, envMapIntensity: 0.5 }), muro: Mat({ color: 0xd2bf97, roughness: 1, bumpMap: tex(bGrao, 0.1), bumpScale: 2 }),
  };

  // ================= céu, luz, tempos =================
  const TEMPOS = {
    tarde: { sol: 0.85, corSol: [1, 0.68, 0.42], ar: 0.75, amb: 0.85, exp: 1.02, nev: [0xc79d80, 60, 620], aberta: 1 },
    noite: { sol: 1.0, corSol: [0.56, 0.68, 1], ar: 0.4, amb: 0.6, exp: 1.25, nev: [0x1b2740, 40, 520], aberta: 0 },
    manha: { sol: 4.2, corSol: [1, 0.8, 0.55], ar: 0.7, amb: 0.95, exp: 0.95, nev: [0xe9cfa6, 90, 760], aberta: 1 },
  };
  const firma = ceu([0.93, 0.21, 0.3], {
    tarde: { baixo: [0.92, 0.58, 0.38], meio: [0.5, 0.46, 0.56], alto: [0.16, 0.22, 0.42], luz: [0.9, 0.5, 0.3], chao: [0.36, 0.28, 0.2], nuvem: 0.45, escuro: 0.15, disco: 0 },
    noite: { baixo: [0.07, 0.11, 0.2], meio: [0.035, 0.06, 0.135], alto: [0.012, 0.022, 0.065], luz: [0.45, 0.55, 0.78], chao: [0.03, 0.04, 0.06], nuvem: 0.25, escuro: 0.55, disco: 0.8 },
    manha: { baixo: [1, 0.79, 0.52], meio: [0.58, 0.68, 0.79], alto: [0.2, 0.38, 0.66], luz: [1, 0.86, 0.6], chao: [0.42, 0.36, 0.24], nuvem: 0.4, escuro: 0.04, disco: 1 },
  }, 760);
  const { sol, ar } = luzDeFora(firma.sol, 21, { longe: 70, forca: 1, ar: 0.7, arBaixo: 0x94805c, vies: 0.025 }); sol.target.position.set(-1, 0, 0); sol.position.copy(firma.sol).multiplyScalar(70).add(sol.target.position); sol.target.updateMatrixWorld();
  espaco.fog = new T.Fog(0xe9cfa6, 90, 760); for (const k in TEMPOS) firma.ambiente(k);
  const estrelas = (() => { const r = acaso(12), v = []; for (let i = 0; i < 900; i++) { const a = r() * PI * 2, h = 0.06 + r() * 0.94, q = Math.sqrt(1 - h * h); v.push([Math.cos(a) * q * 700, h * 700, Math.sin(a) * q * 700, 0.5 + r() * r() * 1.6]); } const m = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, fog: false, depthWrite: false }), im = new T.InstancedMesh(new T.SphereGeometry(1, 5, 4), m, v.length); v.forEach((p, i) => im.setMatrixAt(i, matriz([p[0], p[1], p[2]], undefined, [p[3], p[3], p[3]]))); im.frustumCulled = false; espaco.add(im); return im; })();

  // ================= o jardim =================
  const nr = ruido(256, 40, 5, 5), am = (x, z) => { const f = (v) => ((v % 256) + 256) % 256, a = f(x), b = f(z), i = a | 0, j = b | 0, u = a - i, w = b - j, q = (p, r) => nr[(r % 256) * 256 + p % 256]; return (q(i, j) * (1 - u) + q(i + 1, j) * u) * (1 - w) + (q(i, j + 1) * (1 - u) + q(i + 1, j + 1) * u) * w; }, sm = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  const caminho = (x, z) => { const c = z - Math.sin(x * 0.12) * 2.2 * sm(3, 14, x); return Math.exp(-((c / 1.7) ** 2)) * sm(-1, 1, x); };
  const alto = (x, z) => x < -0.2 ? 0 : (am(x * 1.2 + 20, z * 1.2) - 0.5) * 0.9 * sm(4, 16, Math.hypot(x, z)) + (am(x * 0.3, z * 0.3 + 60) - 0.45) * 16 * sm(26, 120, Math.hypot(x, z)) - sm(60, 200, x) * 12;
  { const N = 170, g = new T.PlaneGeometry(1300, 1300, N, N); g.rotateX(-PI / 2); const p = g.attributes.position, cr = new Float32Array(p.count * 3), uv = new Float32Array(p.count * 2), c = new T.Color(), a1 = new T.Color(0x6f7d41), a2 = new T.Color(0xa09257), a3 = new T.Color(0xb89c6d); for (let i = 0; i < p.count; i++) { let x = p.getX(i), z = p.getZ(i); x = Math.sign(x) * Math.pow(Math.abs(x) / 650, 2) * 650; z = Math.sign(z) * Math.pow(Math.abs(z) / 650, 2) * 650; p.setX(i, x); p.setZ(i, z); p.setY(i, alto(x, z) - 0.02); uv.set([x / 9, z / 9], i * 2); c.copy(a1).lerp(a2, sm(0.35, 0.65, am(x * 1.7, z * 1.7 + 9))).lerp(a3, Math.max(caminho(x, z), sm(5, 1.5, Math.hypot(x, z * 0.62)) * 0.9)); cr.set([c.r, c.g, c.b], i * 3); }
    g.setAttribute("color", new T.BufferAttribute(cr, 3)); g.setAttribute("uv", new T.BufferAttribute(uv, 2)); g.computeVertexNormals(); const grao = texRuido(512, 21, 9, 9, (n) => { const k = 160 + n * 130; return [k, k * 0.99, k * 0.94]; }), m = new T.Mesh(g, Mat({ map: tex(grao, 1), vertexColors: true, roughness: 1, bumpMap: tex(bGrao, 2), bumpScale: 2, envMapIntensity: 0.5 })); m.receiveShadow = true; m.position.x = 0; // o chão não entra na câmara
    const ix = g.index.array, bons = []; for (let i = 0; i < ix.length; i += 3) if ([0, 1, 2].some((k) => p.getX(ix[i + k]) > -0.6 || Math.abs(p.getZ(ix[i + k])) > 6)) bons.push(ix[i], ix[i + 1], ix[i + 2]); g.setIndex(bons); espaco.add(m); }
  { const r = acaso(3), c = new T.Color(), v = [], lam = new T.BufferGeometry(); for (let i = 0; i < 9; i++) { const a = r() * 6, d = r() * 0.24, x = Math.cos(a) * d, z = Math.sin(a) * d, h = 0.22 + r() * 0.34, t = r() * 6; v.push(x - Math.cos(t) * 0.025, 0, z - Math.sin(t) * 0.025, x + Math.cos(t) * 0.025, 0, z + Math.sin(t) * 0.025, x + Math.cos(a) * h * 0.4, h, z + Math.sin(a) * h * 0.4); } lam.setAttribute("position", new T.BufferAttribute(new Float32Array(v), 3)); lam.computeVertexNormals();
    const cap = [], flo = []; for (let i = 0; i < 7000 && cap.length < 3600; i++) { const x = 0.9 + Math.pow(r(), 1.5) * 52, z = (r() - 0.5) * (14 + x * 1.7); if (caminho(x, z) > 0.32 || Math.hypot(x, z * 0.62) < 2.6 || am(x * 3, z * 3) < 0.36) continue; cap.push([x, alto(x, z), z, 0.6 + r() * 0.9, r() * 6]); if (r() > 0.8 && am(x * 2 + 80, z * 2) > 0.47) flo.push([x + r() * 0.3, alto(x, z) + 0.2 + r() * 0.2, z, 0.05 + r() * 0.035, r() * 6, r()]); }
    const ic = repetir(lam, mt.folha, cap, ([x, y, z, s, g]) => matriz([x, y, z], [0, g, 0], [s, s, s])); ic.castShadow = false; cap.forEach((_, i) => ic.setColorAt(i, c.setHSL(0.2 + r() * 0.06, 0.38, 0.17 + r() * 0.14)));
    const pet = new T.SphereGeometry(1, 7, 5), ifl = repetir(pet, mt.folha, flo, ([x, y, z, s, g]) => matriz([x, y, z], [g * 0.1, g, 0], [s, s * 0.55, s])); ifl.castShadow = false; flo.forEach((f, i) => ifl.setColorAt(i, f[5] > 0.72 ? c.setHSL(0.13, 0.25, 0.86) : f[5] > 0.55 ? c.setHSL(0.78, 0.35, 0.5) : c.setHSL(0.005, 0.75, 0.4)));   // anêmonas da primavera
    const pe = []; for (let i = 0; i < 90; i++) { const x = 1.2 + r() * 40, z = (r() - 0.5) * 56, s = 0.12 + r() * r() * 0.75; if (caminho(x, z) > 0.3) continue; pe.push([x, alto(x, z) + s * 0.1, z, s, r() * 6]); } repetir(new T.SphereGeometry(1, 8, 6), mt.pedra, pe, ([x, y, z, s, g]) => matriz([x, y, z], [g, g * 2, 0], [s, s * 0.65, s * 0.8])); }
  /** uma oliveira velha, de perto: tronco torcido, galhos e folhas miúdas */
  function oliveira(x, z, s, sem) { const r = acaso(sem), c = cesto(), y = alto(x, z), pts = [], b = matriz([x, y - 0.1, z], [0, r() * 6, 0], [s, s, s]), por = (m, g) => c.porM(m, g, b); for (let k = 0; k < 3; k++) por(mt.madeira, braco([[Math.cos(k * 2.1) * 0.42, 0, Math.sin(k * 2.1) * 0.42], [Math.cos(k * 2.1 + 0.7) * 0.24, 1, Math.sin(k * 2.1 + 0.7) * 0.24], [Math.cos(k * 2.1 + 1.6) * 0.2, 2.1, Math.sin(k * 2.1 + 1.6) * 0.2], [Math.cos(k * 2.1 + 2.2) * 0.7, 3.2, Math.sin(k * 2.1 + 2.2) * 0.7]], [0.42, 0.3, 0.27, 0.2], 18, 9));
    for (let k = 0; k < 9; k++) { const a = k * 0.7 + r() * 0.4, d = 1.6 + r() * 1.3, h = 4.1 + r() * 1.8, p0 = [Math.cos(a) * 0.45, 2.6 + r() * 0.6, Math.sin(a) * 0.45], p2 = [Math.cos(a) * d, h, Math.sin(a) * d]; por(mt.madeira, braco([p0, [Math.cos(a) * d * 0.6, (p0[1] + h) / 2 - 0.1, Math.sin(a) * d * 0.6], p2], [0.17, 0.1, 0.04], 10, 7)); for (let q = 0; q < 175; q++) { const u = r() * 6.3, w = r() * 2 - 1, R = Math.cbrt(r()) * 1.15, e = Math.sqrt(1 - w * w); pts.push([p2[0] + Math.cos(u) * e * R, p2[1] + w * R * 0.72, p2[2] + Math.sin(u) * e * R, r() * 6, r() * 6, 0.8 + r() * 0.5]); } }
    espaco.add(c.fechar()); const f = new T.CircleGeometry(1, 6), co = new T.Color(), im = repetir(f, mt.folha, pts, ([a, h, d, g1, g2, e]) => b.clone().multiply(matriz([a, h, d], [g1, g2, 0], [0.05 * e, 0.17 * e, 1]))); pts.forEach((_, i) => im.setColorAt(i, co.setHSL(0.2 + r() * 0.05, 0.2 + r() * 0.12, 0.2 + r() * 0.2))); }
  oliveira(8.6, -7.4, 1.1, 5); oliveira(14.5, 6.6, 1.25, 9); oliveira(4.6, 9.8, 0.95, 14); oliveira(23, -10, 1.2, 21); oliveira(30, 9, 1.3, 33);
  { const r = acaso(4), a = []; for (let i = 0; i < 90; i++) { const x = 40 + r() * 210, z = (r() - 0.5) * 330; if (Math.abs(z) < 14 && x < 130) continue; a.push([x, alto(x, z) - 0.3, z, 0.8 + r() * 0.6, r() > 0.25 ? "oliveira" : "cipreste"]); } bosque(a, 6); serra(700, 70, 9, 0x8a8468, 0xbcab85);
    // o muro da cidade ao longe e, mais perto, o lugar da cruz: as cruzes já vazias
    const c = cesto(), mx = 250, my = alto(mx, 60) + 2; c.por(mt.muro, caixa(5, 26, 210), [mx, my + 6, 120]); for (let i = 0; i < 7; i++) c.por(mt.muro, caixa(13, 36, 13), [mx, my + 11, 18 + i * 34]); for (let i = 0; i < 46; i++) c.por(mt.muro, caixa(5, 2.2, 2.2), [mx, my + 20, 17 + i * 4.5]); for (let i = 0; i < 44; i++) c.por(mt.muro, caixa(9 + r() * 10, 10 + r() * 16, 9 + r() * 9), [mx + 14 + r() * 70, my + 14 + r() * 8, 24 + r() * 190]);
    const gx = 66, gz = -46, gy = alto(gx, gz); c.por(mt.pedra, new T.SphereGeometry(1, 40, 20), [gx, gy - 2, gz], undefined, [17, 9.5, 14]); for (const [d, h] of [[-5, 5.6], [0, 6.4], [5, 5.6]]) { const y = gy + 7.2 - Math.abs(d) * 0.13; c.por(mt.madeira, caixa(0.42, h, 0.42), [gx + 1, y + h / 2 - 0.4, gz + d]).por(mt.madeira, caixa(0.38, 0.4, 3.4), [gx + 1, y + h * 0.78, gz + d]); } espaco.add(c.fechar()); }

  // ================= a rocha e a fachada =================
  const F = { z0: -3.6, z1: 6.4, y1: 4.4 }, k = cesto(corpos);
  { // o paredão, com o lugar da fachada recortado
    const nz = 150, ny = 70, g = new T.PlaneGeometry(1, 1, nz, ny), p = g.attributes.position, cr = new Float32Array(p.count * 3), uv = new Float32Array(p.count * 2), c = new T.Color(), a1 = new T.Color(0xd9c39b), a2 = new T.Color(0x9d8762), a3 = new T.Color(0x6f7446);
    // as linhas da malha passam exatamente pelas bordas da fachada, para o recorte sair reto
    const zs = [...Array(nz + 1)].map((_, i) => { const u = i / nz * 2 - 1; return 1.4 + Math.sign(u) * (Math.abs(u) * 9 + Math.pow(Math.abs(u), 3) * 62); }), ys = [...Array(ny + 1)].map((_, j) => j / ny * 22 - 0.3), prende = (l, v) => { l[l.reduce((m, x, i) => (Math.abs(x - v) < Math.abs(l[m] - v) ? i : m), 0)] = v; }; prende(zs, F.z0); prende(zs, F.z1); prende(ys, F.y1);
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nz; i++) { const q = j * (nz + 1) + i, z = zs[i], y = ys[j], fora = Math.max(0, F.z0 - z, z - F.z1, y - F.y1), d = sm(0, 2.2, fora), topo = 9 + (am(z * 0.9 + 12, 3) - 0.35) * 9 - Math.max(0, Math.abs(z) - 26) * 0.14, yy = Math.min(y, topo), deita = Math.max(0, y - topo);
      const x = d * ((am(z * 3.1, y * 3.4 + 40) - 0.5) * 2.6 + (am(z * 9 + 7, y * 9) - 0.5) * 1.1 + (am(z * 5, y * 30 + 50) - 0.5) * 0.75 + (am(z * 24, y * 27) - 0.5) * 0.4 + 0.45) - yy * 0.1 * d - deita * 5.4 - Math.max(0, Math.abs(z) - 20) * 0.1 * d; p.setXYZ(q, x, yy + deita * (0.32 + am(z, y * 4) * 0.3) * 0.7, z); uv.set([z / 3.4, y / 3.4], q * 2); c.copy(a1).lerp(a2, sm(0.42, 0.7, am(z * 2.2, y * 5 + 90))).lerp(a3, sm(0, 1.4, deita) * 0.85 + sm(0.62, 0.72, am(z * 4 + 30, y * 3)) * 0.35 * d); cr.set([c.r, c.g, c.b], q * 3); }
    const ix = g.index.array, bons = []; for (let i = 0; i < ix.length; i += 3) { const t = [ix[i], ix[i + 1], ix[i + 2]], zc = t.reduce((s, q) => s + p.getZ(q), 0) / 3, yc = t.reduce((s, q) => s + p.getY(q), 0) / 3; if (zc > F.z0 && zc < F.z1 && yc < F.y1) continue; bons.push(...t); } g.setIndex(bons);
    g.setAttribute("color", new T.BufferAttribute(cr, 3)); g.setAttribute("uv", new T.BufferAttribute(uv, 2)); g.computeVertexNormals(); mt.rocha.side = T.DoubleSide; const m = new T.Mesh(g, mt.rocha); m.castShadow = m.receiveShadow = true; espaco.add(m); }
  { // a fachada lisa, com a porta baixa; atrás dela, a entrada
    const f = new T.Shape(); f.moveTo(F.z0 - 0.9, -0.4); f.lineTo(F.z1 + 0.9, -0.4); f.lineTo(F.z1 + 0.9, F.y1 + 0.9); f.lineTo(F.z0 - 0.9, F.y1 + 0.9); f.closePath(); const b = new T.Shape(); b.moveTo(-pl / 2, 0); b.lineTo(-pl / 2, pa); b.lineTo(pl / 2, pa); b.lineTo(pl / 2, 0); b.closePath(); f.holes.push(b);
    k.por(mt.talhada, new T.ExtrudeGeometry(f, { depth: E + 0.02, bevelEnabled: false }), [-0.35, 0, 0], [0, PI / 2, 0], [-1, 1, -1]);
    const r2 = pl / 2 + 0.34; for (const [a, b2, c, d] of [[pl / 2, r2, 0, pa + 0.34], [-r2, -pl / 2, 0, pa + 0.34], [-r2, r2, pa, pa + 0.34]]) k.por(mt.talhada, caixa(0.2, d - c, b2 - a), [-0.3, (c + d) / 2, (a + b2) / 2]);
    // a calha em que a pedra corre
    k.por(mt.talhada, caixa(0.34, 0.62, 10), [0.94, 0.02, 1.4]).por(mt.talhada, caixa(1.2, 0.1, 10), [0.2, -0.09, 1.4]).por(mt.talhada, caixa(2.6, 0.08, 3), [2.3, -0.03, 0]); }
  // ================= a câmara =================
  { const P = NOSSO.poco, B = NOSSO.banco, [ll, la] = NOSSO.leito, zp = Z - 1.45, xp = X1 + 1.45, por = (x0, x1, y0, y1, z0, z1) => k.por(mt.dentro, caixa(x1 - x0, y1 - y0, z1 - z0), [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2]);
    // a entrada; o piso do meio é mais fundo, para se ficar em pé, com bancos em volta
    por(X0 - 0.03, 0, -0.42, 0, -pl / 2, pl / 2); por(X0 - 0.95, X0 - 0.02, -P - 0.3, -P * 0.5, -pl / 2, pl / 2); por(X1, X0, -P - 0.3, -P, -zp, zp); por(X1, X0, -P - 0.3, B - 0.35, zp, Z); por(X1, xp, -P - 0.3, B - 0.35, -zp, zp); por(xp, X0, -P - 0.3, B, -Z, -zp); por(X1, xp, -P - 0.3, B - 0.35, -Z, -zp);
    por(X1 - 0.4, X0, ch, ch + 0.4, -Z - 0.4, Z + 0.4); por(X1 - 0.4, X1, -P, ch, -Z - 0.4, Z + 0.4); por(X1, X0, -P, ch, Z, Z + 0.4);
    const f = new T.Shape(); f.moveTo(-Z, -P); f.lineTo(Z, -P); f.lineTo(Z, ch); f.lineTo(-Z, ch); f.closePath(); const h = new T.Shape(); h.moveTo(-pl / 2, -P * 0.5); h.lineTo(-pl / 2, pa); h.lineTo(pl / 2, pa); h.lineTo(pl / 2, -P * 0.5); h.closePath(); f.holes.push(h); k.por(mt.dentro, new T.ExtrudeGeometry(f, { depth: 0.05, bevelEnabled: false }), [X0 - 0.03, 0, 0], [0, PI / 2, 0], [-1, 1, -1]);
    // à direita, o leito debaixo de um arco cavado na rocha
    const xc = (X0 + xp) / 2 + 0.05, R = ll / 2, y0 = B, alt = 2.5, n = 26, a = new T.Shape(); a.moveTo(X1, -P); a.lineTo(X0, -P); a.lineTo(X0, ch); a.lineTo(X1, ch); a.closePath(); const o = new T.Shape(); o.moveTo(xc - R, y0); for (let i = 0; i <= n; i++) { const t = PI - i / n * PI; o.lineTo(xc + Math.cos(t) * R, y0 + 0.7 + Math.sin(t) * (alt - 0.7)); } o.lineTo(xc + R, y0); o.closePath(); a.holes.push(o); k.por(mt.dentro, new T.ExtrudeGeometry(a, { depth: 0.1, bevelEnabled: false }), [0, 0, -Z - 0.1]);
    const v = [], uv = [], ix = [], pts = [[xc - R, y0], ...[...Array(n + 1)].map((_, i) => { const t = PI - i / n * PI; return [xc + Math.cos(t) * R, y0 + 0.7 + Math.sin(t) * (alt - 0.7)]; }), [xc + R, y0]]; pts.forEach(([x, y], i) => { for (const z of [0, 1]) { v.push(x, y, -Z - z * la); uv.push(i * 0.35, z * la); } if (i) { const q = i * 2; ix.push(q - 2, q - 1, q, q - 1, q + 1, q); } }); const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(new Float32Array(v), 3)); g.setAttribute("uv", new T.BufferAttribute(new Float32Array(uv), 2)); g.setIndex(ix); g.computeVertexNormals(); k.por(mt.dentro, g, [0, 0, 0]);
    por(xc - R - 0.3, xc + R + 0.3, y0 - 0.5, y0, -Z - la - 0.3, -Z + 0.02); por(xc - R - 0.3, xc + R + 0.3, y0, y0 + alt + 0.4, -Z - la - 0.35, -Z - la); k.por(mt.dentro, caixa(0.62, 0.16, la * 0.7), [xc + R - 0.45, y0 + 0.08, -Z - la / 2]);   // a cabeceira
    NOSSO.leitoX = xc; NOSSO.leitoY = y0; NOSSO.leitoZ = -Z - la / 2; }
  espaco.add(k.fechar());

  // ================= os lençóis e o lenço =================
  { const c = cesto(corpos), { leitoX: lx, leitoY: ly, leitoZ: lz } = NOSSO, r = acaso(7);
    /** pano caído: uma folha com dobras, assentada em volta de um eixo */
    const pano = (comp, larg, altura, sem, dobra = 1) => { const g = new T.PlaneGeometry(comp, larg, 110, 40), p = g.attributes.position, q = acaso(sem), f = [...Array(6)].map(() => [q() * 3 + 1, q() * 6, q() * 0.6 + 0.3, q() * 4 - 2]); for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), u = Math.abs(y) / (larg / 2), e = Math.abs(x) / (comp / 2); let h = altura * Math.pow(Math.cos(Math.min(1, u) * PI / 2), 0.7) * (0.75 + 0.25 * Math.cos(x * 1.5)) * (1 - 0.55 * e ** 6); for (const [w, s, a, inc] of f) h += dobra * 0.03 * a * Math.sin(x * w * 2.4 + y * inc * 2 + s) * (1 - u * 0.4); p.setXYZ(i, x + 0.03 * Math.sin(y * 8 + x * 3), Math.max(0.012, h), y * (0.96 + 0.07 * Math.sin(x * 3.2)) + 0.05 * Math.sin(x * 2.3)); } g.computeVertexNormals(); return g; };
    c.por(mt.linho, pano(3.5, 1.16, 0.2, 3), [lx - 0.45, ly, lz + 0.05]); c.por(mt.linho, pano(1.5, 0.95, 0.24, 8, 1.4), [lx - 1.25, ly + 0.09, lz + 0.12], [0, 0.35, 0]); for (let i = 0; i < 4; i++) c.por(mt.linho, pano(1.05, 0.34, 0.1, 20 + i, 0.7), [lx - 1.6 + i * 0.72, ly + 0.15, lz + (r() - 0.5) * 0.25], [0, 1.3 + r() * 0.5, 0.02]);
    { const g = pano(1.1, 0.5, 0.06, 31, 0.6), p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getZ(i) > 0.18) { const d = p.getZ(i) - 0.18; p.setZ(i, 0.18 + d * 0.15); p.setY(i, p.getY(i) - d * 2.2); } g.computeVertexNormals(); c.por(mt.linho, g, [lx - 0.4, ly + 0.02, -Z - 0.14]); }
    // o lenço, dobrado, num lugar à parte: na cabeceira
    const ex = lx + NOSSO.leito[0] / 2 - 0.45, ey = ly + 0.16; NOSSO.lenco = [ex, ey, lz]; const dob = new T.Shape(), W = 0.23, D = 0.034; dob.moveTo(-W, 0); dob.lineTo(W, 0); dob.quadraticCurveTo(W + D / 2, D / 2, W, D); dob.lineTo(-W, D); dob.quadraticCurveTo(-W - D / 2, D / 2, -W, 0); for (let i = 0; i < 4; i++) { const g = new T.ExtrudeGeometry(dob, { depth: 0.62 - i * 0.014, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.01, bevelSegments: 2 }); c.por(mt.linho, g, [ex + (i % 2 ? 0.006 : -0.004), ey + 0.012 + i * 0.045, lz - 0.31 + i * 0.006], [0, (i % 2 ? 0.02 : -0.015), 0], undefined, "lenco"); }
    espaco.add(c.fechar()); }

  // ================= a pedra =================
  const [rP, eP] = NOSSO.pedra, gPedra = new T.Group(), roda = new T.Group(); gPedra.add(roda); espaco.add(gPedra);
  { const c = cesto(), g = new T.CylinderGeometry(rP, rP, eP, 56, 5), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), a = Math.atan2(z, x), r = Math.hypot(x, z), f = r > 0.1 ? 1 + 0.022 * Math.sin(a * 5 + 1) + 0.016 * Math.sin(a * 11) : 1; p.setX(i, x * f); p.setZ(i, z * f); if (Math.abs(p.getY(i)) > eP / 2 - 0.01 && r > rP * 0.9) { p.setY(i, p.getY(i) * 0.86); } } const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, p.getX(i) / 3 + p.getY(i) / 3, p.getZ(i) / 3); g.computeVertexNormals(); c.por(mt.pedra, g, [0, 0, 0], [0, 0, PI / 2]); roda.add(c.fechar()); roda.position.set(0.38, rP * 1.02, 0); }
  const selo = (() => { const c = cesto(); c.por(mt.corda, tubo([[-0.25, 2.9, -2.2], [0.8, 2.75, -1.5], [0.82, 2.6, 0], [0.8, 2.75, 1.5], [-0.25, 2.9, 2.2]], 0.035, 50, 7), [0, 0, 0]); for (const z of [-2.2, 2.2]) c.por(mt.cera, new T.SphereGeometry(1, 16, 10), [-0.28, 2.9, z], undefined, [0.09, 0.17, 0.17]); const g = c.fechar(); g.visible = false; espaco.add(g); return g; })();

  // ================= gente: a guarda, as mulheres =================
  const guarda = (() => { const c = cesto(), s = (x, z, g) => { const m = matriz([x, alto(x, z), z], [0, g, 0]); boneco(c, mt.capa, m, 3.75); const P = (mat, geo, p, r) => c.porM(mat, geo, m.clone().multiply(matriz(p, r))); P(mt.ferro, new T.SphereGeometry(0.33, 18, 10, 0, PI * 2, 0, PI * 0.55), [0, 3.46, 0]); P(mt.madeira, vara(0.045, 4.9, 8), [-0.72, 2.45, 0.28]); P(mt.ferro, new T.CylinderGeometry(0.005, 0.085, 0.5, 4), [-0.72, 5.1, 0.28]); P(mt.escudo, loft([[0, 0, 0.62, 0.2, 0], [0.2, 0, 0.72, 0.24, 0], [2, 0, 0.72, 0.24, 0], [2.2, 0, 0.62, 0.2, 0]], 3, 30, 3), [0.55, 0.12, 0.42]); }; s(3.2, -3.4, 1.2); s(3.6, 3.7, 1.9); s(9.4, -2.5, 1.3); s(8.6, 3.2, -1.1);
    for (let i = 0; i < 5; i++) c.por(mt.madeira, vara(0.07, 1.1, 6), [6.6, alto(6.6, 5.4) + 0.14, 5.4], [PI / 2 - 0.2, i * 1.26, 0]); const g = c.fechar(); g.visible = false; espaco.add(g); const f = new T.Group(); f.visible = false; espaco.add(f); const y = alto(6.6, 5.4) + 0.25; for (const [a, b, h] of [[0, 0, 1.5], [-0.2, 0.15, 1], [0.2, -0.12, 1.1]]) chama(6.6 + a, y, 5.4 + b, h, 1, f); halo(6.6, y + 0.4, 5.4, 6, f); return [g, f]; })();
  const lFogo = new T.PointLight(0xff9a4a, 0, 22, 1.5); lFogo.position.set(6.6, 1.5, 5.4); espaco.add(lFogo);
  const mulheres = (() => { const c = cesto(), cores = [0x5d6f86, 0x8c6a55, 0x6d5a72]; [[9.6, 0.5, -1.62], [10.9, 1.9, -1.72], [11.9, 0.2, -1.6]].forEach(([x, z, g], i) => { const m = matriz([x, alto(x, z), z], [0, g, 0]), mm = Mat({ color: cores[i], roughness: 1, envMapIntensity: 0.6 }); boneco(c, mm, m, 3.5); c.porM(mm, loft([[-1.1, -0.18, 0.36, 0.2, 0.08], [-0.5, -0.1, 0.42, 0.3, 0.05], [0, 0, 0.32, 0.33, 0.03], [0.26, 0, 0.2, 0.22, 0], [0.33, 0, 0.02, 0.02, 0]], 11, 40), m.clone().multiply(matriz([0, 3.2, -0.03]))); c.porM(mt.barro, torno([[0, 0], [0.16, 0], [0.25, 0.14], [0.27, 0.32], [0.13, 0.5], [0.1, 0.6], [0.15, 0.68], [0, 0.66]], 20), m.clone().multiply(matriz([0.12, 1.95, 0.5]))); }); const g = c.fechar(); g.visible = false; espaco.add(g); return g; })();
  { const c = cesto(); for (const [x, z, s] of [[2.3, -2.6, 1], [2.75, -2.2, 0.8]]) c.por(mt.barro, torno([[0, 0], [0.2, 0], [0.36, 0.25], [0.38, 0.5], [0.17, 0.78], [0.14, 0.95], [0.22, 1.05], [0, 1]], 24), [x, alto(x, z), z], undefined, [s, s, s]); const g = c.fechar(); espaco.add(g); }

  // ================= luz de dentro =================
  const lD = new T.PointLight(0xffe2b8, 0, 12, 1.4); lD.position.set(X0 - 1.6, 2.4, 0.7); const lL = new T.PointLight(0xfff0d8, 0, 6, 1.5); lL.position.set(NOSSO.leitoX + 0.6, NOSSO.leitoY + 1.8, -Z + 0.7); espaco.add(lD, lL);
  const clarao = halo(16, 4.4, 1.6, 21); clarao.material.color.set(0xffdca0); clarao.visible = false;   // o nascer do sol, visto de dentro

  // ================= o que o motor precisa =================
  const gente = pessoa(corpos), fora = [1.4, 0.7, -14, 40, 13, 14], den = [X1 + 0.5, 0, -Z + 0.5, X0 - 0.2, ch - 0.4, Z - 0.5];
  const paradas = {
    visao: { pos: [21.5, 4.7, -1.4], alvo: [0.4, 3.3, 0.9], emPe: [[25, 5.4, -1.6], [0, 4, 0.9]], fov: 42, recuo: 0.2, caixa: fora, ph: [0.6, 1.56], zoom: [0.3, 1.5] },
    pedra: { pos: [8.6, 2.9, 4.8], alvo: [0.2, 1.8, 0.5], fov: 44, recuo: 0.24, caixa: fora, ph: [0.6, 1.6], zoom: [0.4, 1.8] },
    guarda: { pos: [16.5, 3.7, 1.4], alvo: [1.4, 2.5, 0], emPe: [[23, 4.4, 1.6], [1.4, 3, 0]], fov: 44, recuo: 0.2, caixa: fora, ph: [0.6, 1.58], zoom: [0.4, 1.6] },
    manha: { pos: [19.6, 4.5, -4.6], alvo: [1.4, 2.3, 1], emPe: [[24.5, 5, -4.4], [1.4, 3, 0.9]], fov: 44, recuo: 0.2, caixa: fora, ph: [0.6, 1.58], zoom: [0.4, 1.6] },
    porta: { pos: [3.9, 1.55, 0.55], alvo: [-3, 0.85, -0.6], fov: 50, recuo: 0, caixa: fora, ph: [0.9, 1.75], zoom: [0.5, 1.8] },
    lugar: { pos: [-3.3, 2.7, 1.9], alvo: [NOSSO.leitoX - 0.1, 1.15, -Z - 0.5], fov: 62, recuo: 0, caixa: den, ph: [0.7, 1.9], zoom: [0.4, 1.2] },
    lenco: { pos: [NOSSO.leitoX + 0.75, 1.95, -Z + 1.25], alvo: [NOSSO.lenco[0] - 0.28, NOSSO.lenco[1] + 0.02, NOSSO.lenco[2]], fov: 50, recuo: 0, caixa: den, ph: [0.5, 1.8], zoom: [0.5, 2] },
    fim: { pos: [-5.1, 1.5, -0.45], alvo: [2.4, 1.32, 0.1], fov: 52, recuo: 0, caixa: den, ph: [1.1, 1.8], zoom: [0.5, 1.2] },
  };
  alvoCaixa("pedra", [0, 0, NOSSO.aberta - 1.9], [0.9, 3.7, NOSSO.aberta + 1.9], [0.6, 4.1, NOSSO.aberta]); alvoCaixa("porta", [-1, 0, -pl / 2], [0.1, pa, pl / 2], [0.1, pa + 0.5, 0]); alvoCaixa("lugar", [NOSSO.leitoX - 2.3, NOSSO.leitoY, -Z - 1.5], [NOSSO.leitoX + 1, NOSSO.leitoY + 0.8, -Z], [NOSSO.leitoX - 0.7, NOSSO.leitoY + 0.75, NOSSO.leitoZ]); alvoCaixa("lenco", [NOSSO.lenco[0] - 0.35, NOSSO.lenco[1] - 0.1, NOSSO.lenco[2] - 0.45], [NOSSO.lenco[0] + 0.35, NOSSO.lenco[1] + 0.4, NOSSO.lenco[2] + 0.45], [NOSSO.lenco[0], NOSSO.lenco[1] + 0.55, NOSSO.lenco[2]]);
  const alcance = (id) => ({ visao: ["pedra", "porta"], pedra: [], guarda: [], manha: ["pedra", "porta"], porta: ["lugar"], lugar: ["lenco"], lenco: ["lugar"], fim: [] })[id] || [], cotas = {}, lugarPessoa = { visao: [3, 2.4, 1.2], pedra: [2.4, -2.5, 1.2], manha: [3, 2.4, 1.2] };
  const HORA = { visao: "tarde", pedra: "tarde", guarda: "noite", manha: "manha", porta: "manha", lugar: "manha", lenco: "manha", fim: "manha" };

  const est = { de: "tarde", para: "tarde", k: 1, pronto: 0, id: "", rola: 1, quer: 1, passa: 0, dentro: null }, bt = document.getElementById("btCena"), mist = (a, b, t) => a + (b - a) * t, c1 = new T.Color(), c2 = new T.Color();
  const rolar = (v) => { est.quer = v; if (bt) bt.querySelector("span").textContent = v ? "Rolar a pedra para a porta" : "Tirar a pedra"; mundo.avisar?.(); };
  bt?.addEventListener("click", () => rolar(est.quer ? 0 : 1));
  const porPedra = () => { const f = Math.max(est.rola, est.passa), e = f * f * (3 - 2 * f), z = e * NOSSO.aberta; gPedra.position.set(0, e * 0.06, z); roda.rotation.x = z / rP; desenhista.shadowMap.needsUpdate = true; };
  const mundo = {
    zonas: ["fora", "dentro"], paradas, alvos, alcance, cotas, lugarPessoa, pessoa: gente, corpos, contas, NOSSO, perto: 0.06, longe: 1500,
    portais: [{ ponto: [0, 1.35, 0], dentro: [-1, 0, 0], raio: 11, abrir: (v) => { est.passa = v; porPedra(); } }],
    andar: {   // anda-se na manhã, com a pedra já removida
      caixa: [-8.6, -13, 38, 13], corte: 2.9, fundo: -4, passo: 0.15, raio: 0.42, degrau: 0.5, semente: [14, 0], inicio: [13, -1], busca: 8, olhar: 2,
      muro: [[X0, -13, 0.35, -0.85], [X0, 0.85, 0.35, 13]],
      passagem: [[X0 - 0.45, -0.8, 0.5, 0.8, 0]], teto: (x, z) => x > X0 - 1 && x < 1.2 && Math.abs(z) < 1.6 ? 1.6 : x < 0 ? ch - 0.8 : 1e9,
      zona: (x) => x < X0 + 0.6 ? "dentro" : "fora", como: { visao: "manha", pedra: "manha", guarda: "manha" },
      perto: { manha: [16, -3, 11], porta: [3.2, 0.3, 4.5], lugar: [X0 - 2, 0.6, 3.2], lenco: [X0 - 1, -Z + 1.7, 1.2] },
      arrumar() { const v = [mulheres.visible, est.rola]; mulheres.visible = true; const z = gPedra.position.z; gPedra.position.z = NOSSO.aberta; for (const g of guarda) { g.userData.v = g.visible; g.visible = false; } return () => { mulheres.visible = v[0]; gPedra.position.z = z; for (const g of guarda) g.visible = g.userData.v; }; },
    },
    mexendo: () => est.k < 1 || est.rola !== est.quer,
    aoChegar(id) { est.id = id; const h = HORA[id]; if (h !== est.para) { est.de = est.para; est.para = h; est.k = calmo ? 1 : 0; est.pronto = 0; } if (bt) bt.hidden = id !== "pedra"; rolar(id === "pedra" || id === "guarda" ? 0 : 1); if (calmo) { est.rola = est.quer; porPedra(); } },
    quadro(t, dt, camera) {
      firma.seguir(camera, t); arder(t); const p = camera.position, d = p.x < -0.1;
      if (est.rola !== est.quer) { est.rola = T.MathUtils.clamp(est.rola + Math.sign(est.quer - est.rola) * dt / 3.2, 0, 1); porPedra(); }
      if (!est.pronto || est.k < 1) {
        est.pronto = 1; est.k = calmo ? 1 : Math.min(1, est.k + dt / 3.4); const q = est.k * est.k * (3 - 2 * est.k), a = TEMPOS[est.de], b = TEMPOS[est.para], v = (n) => mist(a[n], b[n], q);
        firma.misturar(est.de, est.para, q); sol.intensity = v("sol"); sol.color.setRGB(...[0, 1, 2].map((i) => mist(a.corSol[i], b.corSol[i], q))); est.ar = v("ar"); est.amb = v("amb"); est.exp = v("exp"); espaco.fog.color.copy(c1.set(a.nev[0])).lerp(c2.set(b.nev[0]), q); espaco.fog.near = mist(a.nev[1], b.nev[1], q); espaco.fog.far = mist(a.nev[2], b.nev[2], q);
        const n = mist(est.de === "noite" ? 1 : 0, est.para === "noite" ? 1 : 0, q); estrelas.material.opacity = n * 0.9; estrelas.visible = n > 0.01; est.n = n; for (const g of guarda) g.visible = n > 0.5; selo.visible = n > 0.62 && est.rola < 0.02; espaco.environment = firma.ambiente(q > 0.5 ? est.para : est.de); desenhista.shadowMap.needsUpdate = true;
      }
      mulheres.visible = (est.id === "manha" || (mundo.aPe && est.para === "manha")) && est.k > 0.55; lFogo.intensity = est.n * 34 * (calmo ? 1 : 0.88 + 0.08 * Math.sin(t * 9) + 0.06 * Math.sin(t * 15.7));
      const al = d ? 1 : 0; est.l = calmo || est.l === undefined ? al : est.l + (al - est.l) * Math.min(1, dt * 3); const l = est.l, man = est.para === "manha" ? est.k : 0;
      ar.intensity = mist(est.ar, 0.16, l); espaco.environmentIntensity = mist(est.amb, 0.17, l); desenhista.toneMappingExposure = mist(est.exp, 1.12, l); est.f = calmo || est.f === undefined ? (est.id === "fim" ? 1 : 0) : est.f + ((est.id === "fim" ? 1 : 0) - est.f) * Math.min(1, dt * 1.5); clarao.material.opacity = 0.9 * l * est.f; clarao.visible = l * est.f > 0.01; lD.intensity = man * mist(4, 5.2, l) * (1 - 0.72 * est.f); lL.intensity = man * mist(2, 2.6, l);
      if (est.k >= 1) { const n = TEMPOS[est.para].nev; espaco.fog.color.copy(c1.set(n[0])).lerp(c2.set(0xffe9c4), l); espaco.fog.near = mist(n[1], 7 - 2 * est.f, l); espaco.fog.far = mist(n[2], 62 - 28 * est.f, l); }   // de dentro, o jardim aparece banhado de luz
    },
  };
  porPedra(); rolar(1);
  return mundo;
}
