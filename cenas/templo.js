/* O templo de Salomão, 1 Reis 6–8 e 2 Crônicas 3–4, em 3D. Unidade: 1 = 1 côvado. A porta da casa está em x = 0 e olha para o
   oriente (+x); a casa vai até x = -60; +z é o sul; y = 0 é o piso.
   As medidas do texto vêm de M("<id>") (data/cenas/templo.json); o resto está em NOSSO e a página avisa. */

const NOSSO = { muro: [5, 4, 3], fora: 2, colunaX: 17, colunaZ: 6.6, porta: [10, 15], portaInt: [8, 12], mar: [38, 25], altarX: 58, boi: 3.3, atrio: [-92, 104, 66], candelabro: 5.4, janelas: 5 };

export function montar(ctx) {
  const { T, espaco, M, desenhista, calmo, cesto, loft, braco, caixa, torno, tubo, vara, matriz, acaso, pintar, ruido, texRuido, Mat, tex, ceu, luzDeFora, serra, boneco, pessoa, bosque, repetir, chama, halo, fumaca, arder, alvos, alvoCaixa } = ctx;
  const PI = Math.PI, corpos = {}, contas = {}, C = M("casa.c"), L = M("casa.l") / 2, A = M("casa.a"), CS = M("santissimo.c"), xs = -(C - CS), PX = M("portico.l"), esf = new T.SphereGeometry(1, 18, 12);

  // ================= materiais =================
  const bGrao = texRuido(256, 5, 5, 8, (n) => { const c = 90 + n * 130; return [c, c, c]; }, { cor: false });
  /** pedras grandes, aparelhadas, com a margem mais funda: 512 px = 12 × 8 côvados */
  const blocos = (cor) => pintar(768, 512, (c, l, a) => { const r = acaso(3); c.fillStyle = cor ? "#b7a888" : "#222"; c.fillRect(0, 0, l, a); for (let j = 0; j < 4; j++) for (let i = -1; i < 4; i++) { const x = (i + (j % 2) / 2) * 256, y = j * 128, v = 0.93 + r() * 0.1; c.fillStyle = cor ? `rgb(${222 * v | 0},${208 * v | 0},${176 * v | 0})` : "#888"; c.fillRect(x + 3, y + 3, 250, 122); c.fillStyle = cor ? `rgb(${230 * v | 0},${217 * v | 0},${188 * v | 0})` : "#ddd"; c.fillRect(x + 13, y + 13, 230, 102); } for (let k = 0; k < 3800; k++) { c.fillStyle = r() > 0.5 ? "rgba(255,250,232,.13)" : "rgba(120,100,66,.11)"; c.fillRect(r() * l, r() * a, 1 + r() * 7, 1 + r() * 3); } }, { cor });
  const tBl = blocos(true), bBl = blocos(false), veio = (a, b, sem) => pintar(512, 512, (c, l) => { c.fillStyle = a; c.fillRect(0, 0, l, l); const r = acaso(sem); c.strokeStyle = b; for (let i = 0; i < 240; i++) { c.globalAlpha = 0.05 + r() * 0.17; c.lineWidth = 0.6 + r() * 2.2; c.beginPath(); let y = r() * l; c.moveTo(0, y); for (let x = 0; x <= l; x += 32) c.lineTo(x, y += (r() - 0.5) * 5); c.stroke(); } c.globalAlpha = 0.5; c.fillStyle = b; for (let k = 0; k < 4; k++) c.fillRect(0, k * 128, l, 2.5); });
  /** o entalhe das paredes: querubins, palmas e flores abertas (1Rs 6:29). 1024 × 1024 px = 10 × 10 côvados; o querubim não tem rosto */
  const entalhe = (cor) => pintar(1024, 1024, (c, l) => {
    const F = cor ? ["#d8a94c", "#f7d98c", "#80551b"] : ["#6a6a6a", "#f2f2f2", "#101010"], S = (w) => { c.lineWidth = w; c.strokeStyle = F[2]; c.stroke(); }, cheia = () => { c.fillStyle = F[1]; c.fill(); S(5); }; c.fillStyle = F[0]; c.fillRect(0, 0, l, l); c.lineJoin = "round";
    const flor = (x, y, r) => { for (let i = 0; i < 8; i++) { const a = i * PI / 4; c.beginPath(); c.ellipse(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * 0.46, r * 0.21, a, 0, 7); cheia(); } c.beginPath(); c.arc(x, y, r * 0.24, 0, 7); cheia(); };
    for (const y of [46, 978]) { c.fillStyle = F[2]; c.fillRect(0, y - 46, l, 6); c.fillRect(0, y + 40, l, 6); for (let i = 0; i < 12; i++) flor((i + 0.5) * l / 12, y, 35); }
    for (const x of [0, 512, 1024]) { c.fillStyle = F[1]; c.fillRect(x - 13, 92, 26, 840); c.fillStyle = F[2]; c.fillRect(x - 17, 92, 5, 840); c.fillRect(x + 12, 92, 5, 840); }
    { const x = 256; c.beginPath(); c.moveTo(x - 23, 905); c.quadraticCurveTo(x - 12, 600, x - 15, 385); c.lineTo(x + 15, 385); c.quadraticCurveTo(x + 12, 600, x + 23, 905); c.closePath(); cheia(); for (let y = 420; y < 900; y += 34) { c.beginPath(); c.moveTo(x - 17, y); c.lineTo(x, y + 15); c.lineTo(x + 17, y); S(5); } for (let i = 0; i < 9; i++) { const a = -PI / 2 + (i - 4) * 0.42; c.save(); c.translate(x, 372); c.rotate(a + PI / 2); c.beginPath(); c.moveTo(0, 14); c.bezierCurveTo(-58, -70, -36, -190, 0, -238 + Math.abs(i - 4) * 12); c.bezierCurveTo(36, -190, 58, -70, 0, 14); cheia(); for (let q = -40; q > -200; q -= 24) { c.beginPath(); c.moveTo(-24, q - 16); c.lineTo(0, q); c.lineTo(24, q - 16); S(3); } c.restore(); } for (const s of [-1, 1]) { c.beginPath(); c.ellipse(x + s * 34, 412, 17, 30, s * 0.3, 0, 7); cheia(); } }
    { const x = 768; for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const a = s * (0.5 + i * 0.27); c.save(); c.translate(x + s * 20, 430); c.rotate(PI - a * 0.92); c.beginPath(); c.moveTo(-15, 0); c.quadraticCurveTo(-27, 160, 0, 212 + i * 3 - (i > 6 ? 30 : 0)); c.quadraticCurveTo(27, 160, 15, 0); c.closePath(); cheia(); c.restore(); }
      c.beginPath(); c.moveTo(x - 44, 400); c.quadraticCurveTo(x - 38, 640, x - 84, 905); c.lineTo(x + 84, 905); c.quadraticCurveTo(x + 38, 640, x + 44, 400); c.closePath(); cheia(); for (let k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(x + k * 11, 600); c.lineTo(x + k * 28, 900); S(4); } c.fillStyle = F[2]; c.fillRect(x - 42, 585, 84, 9); c.beginPath(); c.ellipse(x, 335, 37, 48, 0, 0, 7); cheia(); c.beginPath(); c.arc(x, 322, 42, PI, 0); cheia(); }
  }, { cor });
  const tEn = entalhe(true), bEn = entalhe(false);
  const mt = {
    pedra: Mat({ map: tex(tBl, 1 / 12, 1 / 8), bumpMap: tex(bBl, 1 / 12, 1 / 8), bumpScale: 1.5, roughness: 0.95, color: 0xf3deb4, envMapIntensity: 0.7 }),
    laje: Mat({ map: tex(tBl, 1 / 18, 1 / 12), bumpMap: tex(bBl, 1 / 18, 1 / 12), bumpScale: 1.4, roughness: 0.9, color: 0xd9c49c, envMapIntensity: 0.55 }),
    cedro: Mat({ map: tex(veio("#8d5a33", "#4c2a12", 6), 0.12, 0.12), roughness: 0.7 }),
    ouro: Mat({ color: 0xf2c25e, metalness: 1, roughness: 0.27, bumpMap: tex(bGrao, 0.4), bumpScale: 0.35 }),
    parede: Mat({ map: tex(tEn, 0.1), bumpMap: tex(bEn, 0.1), bumpScale: 9, metalness: 0.88, roughness: 0.4, side: T.DoubleSide }),
    piso: Mat({ color: 0xe9b04c, metalness: 0.7, roughness: 0.36, envMapIntensity: 0.7, map: tex(pintar(256, 256, (c, l) => { c.fillStyle = "#fff"; c.fillRect(0, 0, l, l); const r = acaso(5); for (let i = 0; i < 4; i++) { c.fillStyle = `rgba(150,110,50,${0.05 + r() * 0.16})`; c.fillRect((i % 2) * 128, (i >> 1) * 128, 128, 128); } c.strokeStyle = "rgba(92,58,18,.75)"; c.lineWidth = 3; c.strokeRect(0, 0, 128, 128); c.strokeRect(128, 128, 128, 128); c.strokeRect(0, 0, 256, 256); }), 0.2, 0.2) }),
    bronze: Mat({ color: 0xc58447, metalness: 0.95, roughness: 0.33, bumpMap: tex(bGrao, 0.4), bumpScale: 0.6 }),
    bronze2: Mat({ color: 0x8f5b30, metalness: 0.9, roughness: 0.45, bumpMap: tex(bGrao, 0.4), bumpScale: 0.8 }),
    janela: new T.MeshBasicMaterial({ color: 0xfff0cf }), escuro: Mat({ color: 0x1a130c, roughness: 1 }),
    fogo: new T.MeshBasicMaterial({ color: 0xffd27a }), pao: Mat({ color: 0xc99355, roughness: 0.95 }), linho: Mat({ color: 0xffffff, roughness: 1, envMapIntensity: 0.7 }), casas: Mat({ color: 0xe2cba2, roughness: 1, envMapIntensity: 0.6 }),
  };
  // a metade de cá da casa (parede do sul, câmaras do sul e telhados) usa cópias dos materiais, cortadas por um plano que desce
  const corte = { normal: new T.Vector3(0, -1, 0), constant: 60 }; desenhista.localClippingEnabled = true;
  const sul = {}; for (const k of ["pedra", "cedro", "parede", "ouro", "janela", "escuro"]) { sul[k] = mt[k].clone(); sul[k].clippingPlanes = [corte]; sul[k].side = T.DoubleSide; }

  // ================= céu, luz, monte =================
  const firma = ceu([0.62, 0.62, 0.5], { dia: { baixo: [0.84, 0.8, 0.7], meio: [0.44, 0.62, 0.82], alto: [0.12, 0.3, 0.6], luz: [1, 0.9, 0.72], chao: [0.5, 0.45, 0.34], nuvem: 0.35, escuro: 0.02 }, ouro: { baixo: [0.4, 0.28, 0.14], meio: [0.32, 0.22, 0.11], alto: [0.64, 0.48, 0.27], luz: [1, 0.85, 0.6], chao: [0.28, 0.19, 0.09], nuvem: 0, escuro: 0, disco: 0 } }, 1100);
  const { sol, ar } = luzDeFora(firma.sol, 112, { longe: 230, forca: 3.3, ar: 0.8, arBaixo: 0xa8946c, vies: 0.09, mapa: 4096 });
  sol.target.position.set(0, 0, 0); sol.position.copy(firma.sol).multiplyScalar(230); sol.target.updateMatrixWorld();
  const amb = { fora: firma.ambiente("dia"), dentro: firma.ambiente("ouro") }; espaco.fog = new T.Fog(0xcfc8b2, 380, 1500);
  const lA = new T.PointLight(0xffd7a0, 0, 60, 1.35); lA.position.set(-11, 13, 0); const lB = new T.PointLight(0xffd298, 0, 60, 1.35); lB.position.set(-30, 12, 0); const lC = new T.PointLight(0xffd6a2, 0, 42, 1.3); lC.position.set(-44.5, 13, 0); espaco.add(lA, lB, lC);
  { const nr = ruido(256, 12, 5, 5), am = (x, z) => nr[((z | 0) & 255) * 256 + ((x | 0) & 255)], S = 2400, N = 120, g = new T.PlaneGeometry(S, S, N, N); g.rotateX(-PI / 2); const p = g.attributes.position, cr = new Float32Array(p.count * 3), c = new T.Color(), a1 = new T.Color(0x9a8d5c), a2 = new T.Color(0xb7a377), a3 = new T.Color(0x737b48);
    for (let i = 0; i < p.count; i++) { let x = p.getX(i), z = p.getZ(i); x = Math.sign(x) * Math.pow(Math.abs(x) / 1200, 1.7) * 1200; z = Math.sign(z) * Math.pow(Math.abs(z) / 1200, 1.7) * 1200; p.setX(i, x); p.setZ(i, z); const d = Math.max(0, Math.max(Math.abs(x - 6) - 108, Math.abs(z) - 76)), n = am(x * 0.5 + 400, z * 0.5 + 400), h = d ? -Math.pow(Math.min(1, d / 150), 1.3) * 74 + Math.max(0, d - 170) * 0.36 * (0.6 + n * 0.7) + (n - 0.5) * Math.min(16, d * 0.2) : 0; p.setY(i, h - 3); c.copy(a1).lerp(a2, n).lerp(a3, Math.max(0, am(x + 90, z + 300) - 0.45) * 1.4); cr.set([c.r, c.g, c.b], i * 3); }
    g.setAttribute("color", new T.BufferAttribute(cr, 3)); g.computeVertexNormals(); const m = new T.Mesh(g, Mat({ vertexColors: true, roughness: 1, bumpMap: tex(bGrao, 220), bumpScale: 2, envMapIntensity: 0.5 })); m.receiveShadow = true; espaco.add(m); m.updateMatrixWorld();
    const raio = new T.Raycaster(), y = (x, z) => { raio.set(new T.Vector3(x, 400, z), new T.Vector3(0, -1, 0)); return raio.intersectObject(m)[0]?.point.y ?? 0; }, r = acaso(8), casas = [], arv = [];
    for (let i = 0; i < 230; i++) { const x = -70 + r() * 190, z = 100 + r() * 190; casas.push([x, y(x, z), z, 7 + r() * 8, 5 + r() * 5, 7 + r() * 7, (r() - 0.5) * 0.5]); } const k = new T.Color(), im = repetir(new T.BoxGeometry(1, 1, 1), mt.casas, casas, ([x, h, z, a, b, d, g2]) => matriz([x, h + b / 2 - 1.2, z], [0, g2, 0], [a, b + 2.4, d])); casas.forEach((_, i) => im.setColorAt(i, k.setHSL(0.1 + r() * 0.02, 0.25 + r() * 0.1, 0.5 + r() * 0.18)));
    for (let i = 0; i < 430; i++) { const a = r() * PI * 2, d = 175 + r() * 380, x = Math.cos(a) * d, z = Math.sin(a) * d; if (z > 80 && z < 300 && x > -80 && x < 130) continue; arv.push([x, y(x, z) - 0.6, z, 1.7 + r() * 1.5, r() > 0.3 ? "oliveira" : "cipreste"]); } bosque(arv, 4); serra(1080, 120, 14, 0x9c9474, 0xc2b691); }

  // ================= a casa =================
  const casa = cesto(corpos), tampa = cesto(corpos), [m1, m2, m3] = NOSSO.muro, ha = M("camara.a"), hz = [0, ha + 0.5, 2 * ha + 1, 3 * ha + 1.5], zf = L + m1 + M("camara1"), topo = A + 1.6, FX = 3;
  const cx = (c, mat, x0, x1, y0, y1, z0, z1, corpo) => c.por(mat, caixa(x1 - x0, y1 - y0, z1 - z0), [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], undefined, undefined, corpo);
  const f = 0.14;   // a espessura do forro de ouro
  for (const [s, c, m] of [[-1, casa, mt], [1, tampa, sul]]) {
    const Z = (a, b) => s < 0 ? [-b, -a] : [a, b], par = (y0, y1, e) => cx(c, m.pedra, -C - e, FX, y0, y1, ...Z(L + f, L + e));
    par(-0.3, hz[1], m1); par(hz[1], hz[2], m2); par(hz[2], topo, m3);   // a parede recua um côvado a cada andar, e as vigas se apoiam no recuo
    cx(c, m.parede, -C, xs, 0, M("santissimo.a"), ...Z(L, L + f), s < 0 ? "paredeN" : "paredeS"); cx(c, m.parede, xs, 0, 0, A, ...Z(L, L + f), s < 0 ? "paredeN" : "paredeS");
    [["camara1", m1], ["camara2", m2], ["camara3", m3]].forEach(([id, e], i) => { cx(c, m.cedro, -C - m1 - 5, FX, hz[i + 1] - 0.5, hz[i + 1], ...Z(L + e - (i < 2 ? 1 : 0), zf + 0.2)); contas[id] = zf - L - e; for (let x = -C + 3; x < FX; x += 9) cx(c, m.pedra, x, x + 0.8, hz[i], hz[i + 1] - 0.5, ...Z(L + e, zf)); });
    cx(c, m.pedra, -C - m1 - 5 - NOSSO.fora, FX, -0.3, hz[3] + 0.9, ...Z(zf, zf + NOSSO.fora)); for (let i = 0; i < 3; i++) for (let x = -C + 7; x < 0; x += 9) cx(c, m.escuro, x - 0.35, x + 0.35, hz[i] + 2.4, hz[i] + 3.9, ...Z(zf + NOSSO.fora - 0.1, zf + NOSSO.fora + 0.03));
    [m1, m2, m3].forEach((e, i) => cx(c, m.pedra, FX - 1.6, FX + 0.02, i ? hz[i] - 0.5 : -0.3, i < 2 ? hz[i + 1] - 0.5 : hz[3] + 0.9, ...Z(L + e - 0.05, zf + 0.05)));
    for (let i = 0; i < NOSSO.janelas; i++) { const x = -5 - i * 7.4; cx(c, m.janela, x - 1.4, x + 1.4, 21, 26.6, ...Z(L - 0.02, L + 0.05)); for (const q of [-1.6, 1.6]) cx(c, m.ouro, x + q - 0.22, x + q + 0.22, 20.6, 27, ...Z(L - 0.2, L + 0.1)); for (const y of [20.8, 26.8]) cx(c, m.ouro, x - 1.8, x + 1.8, y - 0.22, y + 0.22, ...Z(L - 0.22, L + 0.1)); for (let q = -1; q <= 1; q++) cx(c, m.ouro, x + q * 0.7 - 0.08, x + q * 0.7 + 0.08, 21, 26.6, ...Z(L - 0.1, L + 0.05)); cx(c, m.escuro, x - 0.45, x + 0.45, 21.6, 26, ...Z(L + m3 - 0.1, L + m3 + 0.03)); cx(c, m.pedra, x - 1.1, x + 1.1, 26, 26.7, ...Z(L + m3, L + m3 + 0.25)); cx(c, m.pedra, x - 1.1, x + 1.1, 20.9, 21.6, ...Z(L + m3, L + m3 + 0.35)); }
    cx(c, m.pedra, -C - m3, FX + PX + 1.2, topo, topo + 1.7, ...Z(L + m3 - 1.2, L + m3)); // parapeito
    cx(c, m.pedra, FX, FX + PX, -0.3, topo, ...Z(L, L + 3), s < 0 ? "porticoN" : "porticoS"); }
  // fundo, frente, repartição, pisos e forros
  { const xo = -C - m1 - 5, zc = L + 1; [m1, m2, m3].forEach((e, i) => { cx(casa, mt.pedra, -C - e, -C - f, i ? hz[i] : -0.3, i < 2 ? hz[i + 1] : topo, -L - 1, zc); cx(casa, mt.cedro, xo, -C - e + (i < 2 ? 1 : 0), hz[i + 1] - 0.5, hz[i + 1], -zf, zc); for (const z of [-13, -4.6, 3.8]) cx(casa, mt.pedra, xo, -C - e, hz[i], hz[i + 1] - 0.5, z, z + 0.8); });
    cx(casa, mt.pedra, xo - NOSSO.fora, xo, -0.3, hz[3] + 0.9, -zf, zc); cx(tampa, sul.pedra, xo - NOSSO.fora, xo, -0.3, hz[3] + 0.9, zc, zf + NOSSO.fora); }
  cx(casa, mt.parede, -C - f, -C, 0, M("santissimo.a"), -L, L, "fundo"); const [pl, pa] = NOSSO.porta, [il, ia] = NOSSO.portaInt;
  for (const s of [-1, 1]) { const Z = (a, b) => s < 0 ? [-b, -a] : [a, b]; cx(casa, mt.pedra, f, FX, 0, topo, ...Z(pl / 2, L + 3)); cx(casa, mt.parede, 0, f, 0, A, ...Z(pl / 2, L), "frente"); cx(casa, mt.parede, xs - 0.25, xs + 0.25, 0, A, ...Z(il / 2, L), "reparte"); cx(casa, mt.ouro, -0.1, FX + 0.15, 0, pa + 0.6, ...Z(pl / 2 - 0.6, pl / 2 + 0.2)); cx(casa, mt.ouro, xs - 0.45, xs + 0.45, 0, ia + 0.5, ...Z(il / 2 - 0.5, il / 2 + 0.2)); }
  cx(casa, mt.pedra, f, FX, pa, topo, -pl / 2, pl / 2); cx(casa, mt.parede, 0, f, pa, A, -pl / 2, pl / 2); cx(casa, mt.ouro, -0.1, FX + 0.15, pa, pa + 0.8, -pl / 2, pl / 2); cx(casa, mt.parede, xs - 0.25, xs + 0.25, ia, A, -il / 2, il / 2); cx(casa, mt.ouro, xs - 0.45, xs + 0.45, ia, ia + 0.7, -il / 2, il / 2);
  cx(casa, mt.piso, -C, 0, -0.3, 0, -L, L, "piso"); cx(casa, mt.pedra, -C - 12, FX + PX, -1, -0.3, -zf - 2, zf + 2); cx(casa, mt.laje, 0, FX + PX, -0.3, 0, -L, L); cx(casa, mt.cedro, -C - 10, FX, -0.32, -0.02, -zf, -L - m1); cx(tampa, sul.cedro, -C - 10, FX, -0.32, -0.02, L + m1, zf);
  cx(tampa, sul.ouro, xs, 0, A, A + 0.3, -L, L, "teto"); cx(tampa, sul.ouro, -C, xs, M("santissimo.a"), M("santissimo.a") + 0.3, -L, L, "tetoS"); for (let x = xs + 2; x < 0; x += 4) cx(tampa, sul.ouro, x - 0.4, x + 0.4, A - 0.9, A, -L, L); for (let x = -C + 2; x < xs; x += 4) cx(tampa, sul.ouro, x - 0.35, x + 0.35, M("santissimo.a") - 0.6, M("santissimo.a"), -L, L);
  cx(tampa, sul.pedra, -C - m3, FX + PX, A + 0.3, topo, -L - 2, L + 2); cx(tampa, sul.pedra, -C - m3, -C - m3 + 1.2, topo, topo + 1.7, -L - 2, L + 2); cx(tampa, sul.pedra, FX + PX, FX + PX + 1.2, topo - 7, topo + 1.7, -L - 3, L + 3); cx(tampa, sul.cedro, FX, FX + PX, A - 0.5, A + 0.3, -L, L);
  for (let i = 0; i < 4; i++) cx(casa, mt.laje, FX + PX, FX + PX + 7.5 - i * 1.8, -1.5 + i * 0.38 - 0.01, -1.12 + i * 0.38, -L - 5 + i, L + 5 - i);   // degraus baixos
  // cadeias de ouro diante do compartimento interno
  for (const y of [ia + 3.6, ia + 1.9]) for (let i = 0; i <= 40; i++) { const u = i / 20 - 1; casa.por(mt.ouro, new T.TorusGeometry(0.2, 0.055, 6, 12), [xs + 0.6, y + u * u * 1.7, u * 8.6], [i % 2 ? PI / 2 : 0, PI / 2, 0], [1.35, 1, 1]); }
  const gCasa = casa.fechar(), gTampa = tampa.fechar(); espaco.add(gCasa, gTampa);
  // portas: duas folhas em cada vão; véu no compartimento interno
  const folhas = (x, l, a, abre) => { const g = [-1, 1].map((s) => { const c = cesto(), w = l / 2 - 0.62; c.por(mt.cedro, caixa(0.3, a - 0.1, w), [0, a / 2, -s * w / 2]); for (const e of [-1, 1]) { const p = new T.PlaneGeometry(w * 0.9, a * 0.94), u = p.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * w * 1.35 + (s > 0 ? 0 : 5), u.getY(i) * 10); c.por(mt.parede, p, [e * 0.17, a / 2, -s * w / 2], [0, e * PI / 2, 0]); } const k = new T.Group(); k.add(c.fechar()); k.position.set(x, 0, s * (l / 2 - 0.6)); espaco.add(k); return k; }); const por = (k) => { g[0].rotation.y = abre * k * 1.62; g[1].rotation.y = -abre * k * 1.62; }; por(0); return por; };
  const abrePorta = folhas(0.6, pl, pa, 1);
  const veu = (() => { const t = pintar(1024, 1024, (c, l) => { const cs = ["#25345f", "#54254f", "#8b1f2a", "#e2d6bd"]; for (let y = 0; y < 8; y++) { c.fillStyle = cs[y % 4 === 3 ? 3 : y % 4]; c.fillRect(0, y * 128, l, y % 4 === 3 ? 60 : 128); if (y % 4 === 3) { c.fillStyle = cs[0]; c.fillRect(0, y * 128 + 60, l, 68); } } const r = acaso(3); c.globalAlpha = 0.12; for (let i = 0; i < l; i += 3) { c.fillStyle = r() > 0.5 ? "#000" : "#fff"; c.fillRect(i, 0, 1, l); c.fillRect(0, i, l, 1); } c.globalAlpha = 1; c.strokeStyle = "#e8bd62"; c.fillStyle = "#d9a94c"; c.lineWidth = 7; for (const [x, y] of [[256, 300], [768, 300], [256, 780], [768, 780]]) { for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { c.save(); c.translate(x + s * 14, y - 40); c.rotate(PI - s * (0.6 + i * 0.3)); c.beginPath(); c.ellipse(0, 78, 13, 78, 0, 0, 7); c.fill(); c.strokeStyle = "#6b431a"; c.lineWidth = 3; c.stroke(); c.restore(); } c.beginPath(); c.moveTo(x - 24, y - 60); c.lineTo(x - 48, y + 150); c.lineTo(x + 48, y + 150); c.lineTo(x + 24, y - 60); c.fill(); c.beginPath(); c.arc(x, y - 88, 26, 0, 7); c.fill(); } });
    const pan = [-1, 1].map((s) => { const g = new T.PlaneGeometry(il / 2, ia, 40, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 7) * 0.16); g.translate(-s * il / 4 * 1, ia / 2, 0); g.computeVertexNormals(); const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, u.getX(i) / 2 + (s > 0 ? 0 : 0.5)); const m = new T.Mesh(g, Mat({ map: t, roughness: 0.95, side: T.DoubleSide, envMapIntensity: 0.7 })), k = new T.Group(); k.rotation.y = PI / 2; k.position.set(xs - 0.1, 0, 0); m.position.x = s * il / 2; k.add(m); espaco.add(k); return m; }); return (k) => { for (const m of pan) { m.scale.x = 1 - 0.86 * k; m.scale.z = 1 + k * 1.6; } }; })();
  veu(0);

  // ================= dentro: candelabros, mesas, altar do incenso =================
  const dentro = cesto(corpos), H = NOSSO.candelabro;
  const cand = (() => { const c = cesto(), g = mt.ouro; c.por(g, torno([[0, 0], [0.85, 0], [0.85, 0.12], [0.6, 0.3], [0.22, 0.5], [0.14, 0.9], [0.13, H - 0.3], [0, H - 0.3]], 20), [0, 0, 0]); for (const y of [1.2, 1.9, 2.6, 3.3]) c.por(g, torno([[0.13, 0], [0.3, 0.1], [0.22, 0.24], [0.13, 0.3]], 14), [0, y, 0]); for (let i = 1; i <= 3; i++) { const r = i * 0.62, y0 = H - 0.62 - r * 1.02; c.por(g, tubo([...Array(13)].map((_, k) => { const a = PI + k / 12 * PI; return [Math.cos(a) * r, H - 0.62 + Math.sin(a) * r * 1.02, 0]; }), 0.075, 40, 8), [0, 0, 0]); for (const s of [-1, 1]) { c.por(g, new T.CylinderGeometry(0.075, 0.075, 0.36, 8), [s * r, H - 0.46, 0]); c.por(g, esf, [s * r * 0.7, H - 0.62 - r * 0.73, 0], undefined, [0.13, 0.13, 0.13]); } c.por(g, esf, [0, y0, 0], undefined, [0.17, 0.12, 0.17]); } for (let i = -3; i <= 3; i++) c.por(g, torno([[0, 0], [0.13, 0], [0.26, 0.12], [0.24, 0.2], [0, 0.16]], 12), [i * 0.62, H - 0.3, 0]); return c.fechar().children[0].geometry; })();
  const onde = []; for (let i = 0; i < M("candelabros") / 2; i++) for (const s of [-1, 1]) onde.push([-6 - i * 7.2, s * 7.9]);
  repetir(cand, mt.ouro, onde, ([x, z]) => matriz([x, 0, z], [0, z > 0 ? 0.35 : -0.35, 0])); contas.candelabros = onde.length;
  { const ch = []; for (const [x, z] of onde) for (let i = -3; i <= 3; i++) { const a = z > 0 ? 0.35 : -0.35; ch.push([x + Math.cos(a) * i * 0.62, H - 0.02, z - Math.sin(a) * i * 0.62]); } const im = repetir(new T.SphereGeometry(1, 8, 8), mt.fogo, ch, (p) => matriz(p, [0, 0, 0], [0.075, 0.2, 0.075])); im.castShadow = false; contas.lampadas = ch.length; for (const [x, z] of onde) halo(x, H + 0.1, z, 3.6); }
  for (let i = 0; i < M("mesas") / 2; i++) for (const s of [-1, 1]) { const x = -9.6 - i * 7.2, z = s * 7.9; dentro.por(mt.ouro, caixa(2, 0.18, 1), [x, 1.5, z]).por(mt.ouro, caixa(1.9, 0.26, 0.9), [x, 1.28, z]); for (const a of [-0.85, 0.85]) for (const b of [-0.38, 0.38]) dentro.por(mt.ouro, vara(0.07, 1.4, 8), [x + a, 0.7, z + b]); for (const a of [-0.45, 0.45]) for (let k = 0; k < 6; k++) dentro.por(mt.pao, new T.CylinderGeometry(0.34, 0.34, 0.1, 14), [x + a, 1.65 + k * 0.11, z]); contas.mesas = (contas.mesas || 0) + 1; }
  dentro.por(mt.ouro, caixa(1.1, 1.8, 1.1), [xs + 4.5, 0.9, 0]).por(mt.ouro, caixa(1.35, 0.18, 1.35), [xs + 4.5, 1.88, 0]).por(mt.escuro, caixa(1, 0.05, 1), [xs + 4.5, 1.98, 0]); for (const a of [-1, 1]) for (const b of [-1, 1]) dentro.por(mt.ouro, new T.CylinderGeometry(0.02, 0.11, 0.4, 8), [xs + 4.5 + a * 0.58, 2.12, b * 0.58], [b * 0.25, 0, -a * 0.25]); fumaca(xs + 4.5, 2.1, 0, 5, 0.5, 6, 0.16, 0xd9cbb0);

  // ================= os querubins e a arca =================
  /** em pé, com as asas estendidas para os lados (1Rs 6:27; 2Cr 3:13); sem rosto, porque o texto não descreve */
  function querubim(c, base, corpo) {
    const em = (g, p, r, s) => c.porM(mt.ouro, g, base.clone().multiply(matriz(p, r, s)), corpo), pena = new T.SphereGeometry(1, 8, 6);
    em(loft([[0, 0, 1.25, 0.95, 0.07], [0.5, 0, 1.15, 0.88, 0.07], [2.5, -0.05, 0.95, 0.74, 0.055], [4.3, -0.05, 0.78, 0.58, 0.03], [5.3, 0, 0.72, 0.52, 0.01], [6.6, 0.05, 0.92, 0.6, 0], [7.5, 0, 0.94, 0.52, 0], [7.95, 0, 0.55, 0.42, 0], [8.2, 0.02, 0.32, 0.32, 0], [8.7, 0.05, 0.29, 0.3, 0]], 15, 80), [0, 0, 0]); em(new T.TorusGeometry(0.76, 0.09, 8, 40), [0, 5.1, -0.02], [PI / 2, 0, 0], [1, 0.74, 1]);
    em(esf, [0, 9.25, 0.12], undefined, [0.5, 0.66, 0.56]); em(loft([[-1.5, -0.2, 0.42, 0.24, 0.1], [-0.9, -0.12, 0.62, 0.42, 0.07], [0, 0, 0.6, 0.6, 0.04], [0.5, 0.05, 0.44, 0.46, 0.03], [0.745, 0.05, 0.02, 0.02, 0]], 15, 60), [0, 9.25, -0.08]); em(new T.TorusGeometry(0.575, 0.055, 8, 40), [0, 9.62, 0.0], [PI / 2 - 0.12, 0, 0], [0.98, 0.99, 1.4]);
    for (const s of [-1, 1]) {
      em(braco([[s * 0.82, 7.3, 0], [s * 1.08, 6.2, 0.15], [s * 0.85, 5.55, 0.6], [s * 0.18, 5.95, 0.8]], [0.32, 0.3, 0.25, 0.15]), [0, 0, 0]);
      const ln = new T.CatmullRomCurve3([[s * 0.35, 7.1, -0.4], [s * 1.2, 8.3, -0.55], [s * 2.4, 9.1, -0.45], [s * 3.8, 9.05, -0.35], [s * (M("asa") - 0.13), 8.2, -0.3]].map((p) => new T.Vector3(...p))); em(new T.TubeGeometry(ln, 40, 0.13, 8, false), [0, 0, 0]); em(esf, [s * (M("asa") - 0.13), 8.2, -0.3], undefined, [0.13, 0.13, 0.13]);
      const fila = (n, comp, larg, x, t0, t1) => { for (let i = 0; i < n; i++) { const q = i / (n - 1), p = ln.getPoint(t0 + (t1 - t0) * q), le = comp * (0.55 + 0.62 * Math.sin(PI * (0.12 + q * 0.72))), inc = s * (0.05 + q * 0.12) * (q > 0.93 ? 0 : 1), dx = Math.sin(inc) * 0.6; const m = matriz([Math.sign(p.x) * Math.min(Math.abs(p.x), M("asa") - larg - 0.05 - Math.abs(dx) * le * 0.6) , p.y - le * 0.48, p.z + x], [0.05, 0, inc * 0.5], [larg, le / 2, 0.045]); c.porM(mt.ouro, pena, base.clone().multiply(m), corpo); } };
      fila(24, 5.2, 0.17, 0, 0.12, 0.985); fila(21, 3.2, 0.165, 0.07, 0.1, 0.97); fila(18, 1.6, 0.16, 0.13, 0.08, 0.95); }
  }
  const QX = -53.4; for (const s of [-1, 1]) querubim(dentro, matriz([QX, 0, s * L / 2], [0, PI / 2, 0]), s < 0 ? "querubimN" : "querubimS");
  { const x = QX + 3.2, o = mt.ouro, c = dentro; c.por(o, caixa(2.5, 1.35, 1.5), [x, 0.95, 0]).por(o, caixa(2.62, 0.12, 1.62), [x, 1.66, 0]).por(o, caixa(2.62, 0.1, 1.62), [x, 0.34, 0]); for (const a of [-1.1, 1.1]) for (const b of [-0.6, 0.6]) c.por(o, caixa(0.2, 0.3, 0.2), [x + a, 0.15, b]); for (const b of [-0.86, 0.86]) { c.por(o, vara(0.075, 8.6, 10), [x + 0.9, 0.62, b], [0, 0, PI / 2]); for (const a of [-1, 1]) c.por(o, new T.TorusGeometry(0.13, 0.035, 8, 16), [x + a, 0.62, b], [0, PI / 2, 0]); }   // as varas saem na direção da porta (1Rs 8:8)
    for (const s of [-1, 1]) { const m = matriz([x + s * 1.02, 1.72, 0], [0, -s * PI / 2, 0], [0.142, 0.142, 0.142]); querubim(c, m); } }
  espaco.add(dentro.fechar());

  // ================= as colunas Jaquim e Boaz =================
  const fora = cesto(corpos), hC = M("coluna.a"), rC = M("coluna.v") / (2 * PI), hK = M("capitel.a"), chaoY = -1.5; contas.volta = 2 * PI * rC;
  const petala = (() => { const s = new T.Shape(); s.moveTo(0, 0); s.bezierCurveTo(0.95, 0.8, 0.9, 2.4, 0, 3.7); s.bezierCurveTo(-0.9, 2.4, -0.95, 0.8, 0, 0); const g = new T.ShapeGeometry(s, 10), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 3.7; p.setZ(i, 0.35 * y + 1.5 * y ** 3 - p.getX(i) ** 2 * 0.35); } g.computeVertexNormals(); return g; })();
  const roma = []; mt.petala = mt.bronze.clone(); mt.petala.side = T.DoubleSide;
  for (const [s, id] of [[1, "jaquim"], [-1, "boaz"]]) { const x = NOSSO.colunaX, z = s * NOSSO.colunaZ, y = 0;
    fora.por(mt.pedra, caixa(5.4, 1.5, 5.4), [x, chaoY + 0.75, z]).por(mt.bronze, torno([[0, 0], [rC, 0], [rC, 0.7], [rC - 0.09, 0.85], [rC - 0.09, 1.2], [rC, 1.35], [rC, hC - 1.2], [rC - 0.09, hC - 1.05], [rC - 0.09, hC - 0.55], [rC, hC - 0.4], [rC, hC], [0, hC]], 56), [x, y, z], undefined, undefined, id);
    fora.por(mt.bronze2, torno([[0, 0], [rC * 0.98, 0], [rC + 0.25, 0.5], [rC + 0.3, 1.1], [rC - 0.05, 1.7], [rC - 0.35, 2.4], [rC - 0.2, 3.3], [rC + 0.25, 4.2], [rC + 0.3, 4.5], [0, 4.5]], 48), [x, y + hC, z], undefined, undefined, "capitel" + id);
    for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2 + (i % 2) * 0.01, k = i % 2 ? 0.94 : 1; fora.porM(mt.petala, petala, matriz([x, y + hC + 1.15, z], [0, a, 0]).multiply(matriz([0, 0, rC - 0.62 - (i % 2) * 0.16], undefined, [0.92, k * 0.985, 0.8]))); }
    for (let j = 0; j < 2; j++) for (let i = 0; i < M("romas") / 2; i++) { const a = (i + j / 2) / (M("romas") / 2) * PI * 2, r = rC + 0.4 - j * 0.12; roma.push([x + Math.cos(a) * r, y + hC + 0.72 + j * 0.62, z + Math.sin(a) * r]); }
    for (let j = 0; j < 4; j++) for (const d of [-1, 1]) { const pts = [...Array(9)].map((_, k) => { const a = j / 4 * PI * 2 + d * k / 8 * PI * 0.5, h = 0.2 + k / 8 * 1.5; return [x + Math.cos(a) * (rC + 0.22), y + hC + h, z + Math.sin(a) * (rC + 0.22)]; }); fora.por(mt.bronze, tubo(pts, 0.045, 16, 5), [0, 0, 0]); }
    fora.por(mt.bronze, new T.TorusGeometry(rC + 0.12, 0.09, 8, 56), [x, y + hC + 0.06, z], [PI / 2, 0, 0]).por(mt.bronze, new T.SphereGeometry(1, 40, 14, 0, PI * 2, 0, PI / 2), [x, y + hC + 4.35, z], undefined, [1.7, hK - 4.35, 1.7], "capitel" + id); }
  repetir(new T.SphereGeometry(0.105, 8, 6), mt.bronze, roma, (p) => matriz(p)); contas.romas = roma.length / 2;

  // ================= o mar de bronze sobre doze bois =================
  const [mx, mz] = NOSSO.mar, rM = M("mar.d") / 2, hM = M("mar.a"), yM = chaoY + NOSSO.boi;
  fora.por(mt.bronze, torno([[0, 0], [2.8, 0], [3.9, 0.35], [4.55, 1.2], [4.78, 2.4], [4.74, 3.5], [4.76, 4.2], [4.86, 4.6], [rM, hM - 0.06], [rM - 0.04, hM], [rM - 0.12, hM - 0.04], [4.68, 4.5], [4.56, 4.0], [4.56, 3]], 72), [mx, yM, mz], undefined, undefined, "mar"); mt.agua = Mat({ color: 0x3f6470, roughness: 0.04, metalness: 0.1, envMapIntensity: 1.5, bumpMap: tex(bGrao, 2), bumpScale: 0.5 }); fora.por(mt.agua, new T.CircleGeometry(4.6, 48), [mx, yM + 4.15, mz], [-PI / 2, 0, 0]);
  { const b = []; for (let j = 0; j < 2; j++) for (let i = 0; i < 300; i++) { const a = (i + j / 2) / 300 * PI * 2; b.push([mx + Math.cos(a) * 4.8, yM + 4.02 - j * 0.16, mz + Math.sin(a) * 4.8]); } repetir(new T.SphereGeometry(0.058, 6, 5), mt.bronze2, b, (p) => matriz(p)); contas.bolas = b.length;
    for (let i = 0; i < 20; i++) { const a = i / 20 * PI * 2; fora.porM(mt.petala, petala, matriz([mx, yM + 1.4, mz], [0, a, 0]).multiply(matriz([0, 0, 4.62], [-0.03, 0, 0], [0.7, 0.62, 0.05]))); } }
  const boi = (() => { const c = cesto(), g = mt.bronze2, e = (p, s, r) => c.por(g, esf, p, r, s); c.por(g, loft([[-1.55, 0, 0.12, 0.2, 0], [-1.45, 0, 0.42, 0.5, 0], [-1, 0.02, 0.6, 0.64, 0], [-0.2, 0.06, 0.6, 0.64, 0], [0.7, -0.02, 0.6, 0.72, 0], [1.2, -0.12, 0.46, 0.62, 0], [1.5, -0.2, 0.25, 0.36, 0]], 5, 32), [0, 2.2, 0], [PI / 2, 0, 0]);
    c.por(g, braco([[0, 2.45, 1], [0, 2.75, 1.6], [0, 2.85, 2.05]], [0.6, 0.45, 0.32]), [0, 0, 0]); c.por(g, braco([[0, 2.98, 1.95], [0, 2.85, 2.35], [0, 2.55, 2.75]], [0.32, 0.3, 0.2]), [0, 0, 0]); e([0, 2.5, 2.8], [0.21, 0.17, 0.14]); for (const s of [-1, 1]) { e([s * 0.42, 2.98, 2.02], [0.24, 0.09, 0.05], [0, s * 0.4, -s * 0.2]); c.por(g, braco([[s * 0.2, 3.14, 2.06], [s * 0.6, 3.22, 2.08], [s * 0.74, 3.5, 2.16]], [0.095, 0.075, 0.02], 10, 8), [0, 0, 0]); e([s * 0.22, 2.92, 2.4], [0.06, 0.06, 0.05]);
      for (const [z, d] of [[0.95, 0.08], [-1.05, -0.12]]) { c.por(g, braco([[s * 0.36, 2, z], [s * 0.38, 1.25, z + d], [s * 0.38, 0.65, z - d * 0.4], [s * 0.38, 0.14, z]], [0.36, 0.23, 0.13, 0.13], 14, 10), [0, 0, 0]); c.por(g, new T.CylinderGeometry(0.15, 0.2, 0.2, 10), [s * 0.38, 0.1, z + 0.03]); } } c.por(g, braco([[0, 2.6, -1.45], [0, 2.2, -1.72], [0, 1.2, -1.66]], [0.07, 0.05, 0.1], 10, 6), [0, 0, 0]); return c.fechar().children[0].geometry; })();
  { const b = []; for (let q = 0; q < 4; q++) for (let i = -1; i <= 1; i++) { const a = q * PI / 2; b.push([a, i]); } repetir(boi, mt.bronze2, b, ([a, i]) => matriz([mx, chaoY, mz], [0, a, 0]).multiply(matriz([i * 2.2, 0, 3 - Math.abs(i) * 0.25], undefined, [1, NOSSO.boi / 3.05, 1]))); contas.bois = b.length; }

  // ================= as dez pias sobre as bases com rodas =================
  const pia = (() => { const c = cesto(corpos), B = M("base.c"), hB = M("base.a"), g = mt.bronze, rr = M("roda") / 2; const y0 = rr + 0.25; c.por(mt.bronze2, caixa(B - 0.3, hB - y0 - 0.25, B - 0.3), [0, (hB + y0) / 2 - 0.1, 0]); for (const y of [y0 + 0.02, hB - 0.13]) c.por(g, caixa(B, 0.26, B), [0, y, 0], undefined, undefined, "base"); for (const a of [-1, 1]) for (const b of [-1, 1]) c.por(g, caixa(0.3, hB - y0, 0.3), [a * (B / 2 - 0.15), (hB + y0) / 2 - 0.07, b * (B / 2 - 0.15)]);
    for (const s of [-1, 1]) for (let k = -1; k <= 1; k++) { c.por(g, caixa(1.02, 1.15, 0.08), [k * 1.2, (hB + y0) / 2 - 0.05, s * (B / 2 - 0.13)]).por(g, caixa(0.08, 1.15, 1.02), [s * (B / 2 - 0.13), (hB + y0) / 2 - 0.05, k * 1.2]); }
    for (const a of [-1, 1]) { c.por(g, vara(0.09, B + 0.5, 8), [a * (B / 2 - 0.85), rr, 0], [PI / 2, 0, 0]); for (const b of [-1, 1]) { const p = [a * (B / 2 - 0.85), rr, b * (B / 2 + 0.16)]; c.por(g, new T.TorusGeometry(rr - 0.075, 0.075, 8, 28), p, undefined, undefined, "roda").por(g, new T.CylinderGeometry(0.15, 0.15, 0.24, 12), p, [PI / 2, 0, 0]); for (let k = 0; k < 4; k++) c.por(g, caixa(rr * 1.9, 0.08, 0.08), p, [0, 0, k * PI / 4]); } }
    c.por(g, torno([[0, 0], [1.2, 0], [1.05, 0.25], [0.75, 0.5], [0.8, 0.62], [1.4, 0.95], [1.85, 1.5], [M("fonte.d") / 2, 1.95], [1.9, 1.97], [1.7, 1.5], [1.2, 1.25], [0, 1.2]], 40), [0, hB, 0], undefined, undefined, "fonte"); c.por(mt.agua, new T.CircleGeometry(1.82, 32), [0, hB + 1.78, 0], [-PI / 2, 0, 0]); return c.fechar(); })();
  { const p = []; for (let i = 0; i < M("bases") / 2; i++) for (const s of [-1, 1]) p.push([-2 - i * 9, s * (zf + 12)]); for (const m of pia.children) repetir(m.geometry, m.material, p, ([x, z]) => matriz([x, chaoY, z])); contas.bases = p.length; for (const k of ["base", "roda", "fonte"]) corpos[k].translate(new T.Vector3(-2, chaoY, zf + 12)); }

  // ================= o altar, o átrio, os sacerdotes =================
  const ax = NOSSO.altarX, aA = M("altar.a"), aC = M("altar.c") / 2, aL = M("altar.l") / 2;
  fora.por(mt.bronze2, caixa(aC * 2, 1.6, aL * 2), [ax, chaoY + 0.8, 0], undefined, undefined, "altar").por(mt.bronze, caixa(aC * 2 - 1.6, aA - 2.6, aL * 2 - 1.6), [ax, chaoY + 1.6 + (aA - 2.6) / 2, 0]).por(mt.bronze2, caixa(aC * 2, 1, aL * 2), [ax, chaoY + aA - 0.5, 0], undefined, undefined, "altar").por(mt.escuro, caixa(aC * 2 - 3, 0.1, aL * 2 - 3), [ax, chaoY + aA + 0.03, 0]);
  for (const a of [-1, 1]) for (const b of [-1, 1]) fora.por(mt.bronze, new T.CylinderGeometry(0.1, 0.75, 1.9, 4), [ax + a * (aC - 0.75), chaoY + aA + 0.9, b * (aL - 0.75)], [0, PI / 4, 0]); for (let i = 0; i < 26; i++) { const r = acaso(i + 3), k = i % 2; fora.por(mt.cedro, vara(0.3, 9 + r() * 3, 7), [ax + (k ? 0 : (r() - 0.5) * 10), chaoY + aA + 0.4 + (i / 9 | 0) * 0.55, k ? (r() - 0.5) * 10 : 0], [k ? 0 : PI / 2, 0, k ? PI / 2 : 0]); }
  { const s = new T.Shape(); s.moveTo(0, 0); s.lineTo(26, 0); s.lineTo(0, aA - 0.2); s.closePath(); fora.por(mt.laje, new T.ExtrudeGeometry(s, { depth: 7, bevelEnabled: false }), [ax + 3.5, chaoY, aL], [0, -PI / 2, 0], [1, 1, 1]); }
  { const r = acaso(2); for (let i = 0; i < 17; i++) { const a = i * 2.4, d = Math.sqrt(i / 17) * 4.6; chama(ax + Math.cos(a) * d, chaoY + aA + 1.1, Math.sin(a) * d, 4.6 - d * 0.45 + r() * 1.1, 0.8); } } fumaca(ax, chaoY + aA + 5, 0, 62, 8, 12, 0.28, 0x9a9184);
  const [tx0, tx1, tz] = NOSSO.atrio;
  { const g = new T.PlaneGeometry(tx1 - tx0, tz * 2); const u = g.attributes.uv; for (let i = 0; i < 4; i++) u.setXY(i, u.getX(i) * (tx1 - tx0), u.getY(i) * tz * 2); fora.por(mt.laje, g, [(tx0 + tx1) / 2, chaoY, 0], [-PI / 2, 0, 0]);
    const muro = (x0, x1, z0, z1) => { for (let j = 0; j < 3; j++) cx(fora, mt.pedra, x0 + j * 0.12, x1 - j * 0.12, chaoY + j * 2, chaoY + j * 2 + 1.95, z0 + j * 0.12, z1 - j * 0.12); cx(fora, mt.cedro, x0, x1, chaoY + 6, chaoY + 7, z0, z1); }; cx(fora, mt.pedra, tx0 - 5, tx1 + 5, chaoY - 14, chaoY - 0.05, -tz - 5, tz + 5); muro(tx0, tx1, -tz - 3, -tz); muro(tx0, tx1, tz, tz + 3); muro(tx0 - 3, tx0, -tz - 3, tz + 3); muro(tx1, tx1 + 3, -tz - 3, -8); muro(tx1, tx1 + 3, 8, tz + 3); }
  { const c = cesto(); boneco(c, mt.linho, matriz(), 3.75); const g = c.fechar().children[0].geometry, r = acaso(6), p = [[ax - 14, 6], [ax - 13, -7], [ax + 13, -5], [ax + 7, aL + 24], [mx + 8, mz + 4], [mx + 6, mz - 8], [NOSSO.colunaX + 9, -12], [4, zf + 16], [-20, zf + 17], [84, 5], [86, -3], [-14, -zf - 16], [70, -26]]; const k = new T.Color(), im = repetir(g, mt.linho, p, ([x, z]) => matriz([x, chaoY, z], [0, r() * 6, 0])); p.forEach((_, i) => im.setColorAt(i, k.setHSL(0.1, 0.18, 0.6 + r() * 0.14))); }
  espaco.add(fora.fechar());

  // ================= o que o motor precisa =================
  const gente = pessoa(corpos), livre = [-130, chaoY + 1, -140, 190, 150, 150], no = [-39, 1.2, -8.6, -1, 27, 8.6], ss = [-46.5, 1.2, -8.8, -40.8, 18, 8.8];
  const paradas = {
    visao: { pos: [118, 58, 92], alvo: [4, 6, 2], emPe: [[150, 92, 128], [4, 4, 0]], fov: 40, recuo: 0.2, caixa: livre, ph: [0.25, 1.5], zoom: [0.2, 1.7] },
    casa: { pos: [-8, 57, 88], alvo: [-34, 8, -1], emPe: [[14, 92, 128], [-27, 6, 0]], fov: 42, recuo: 0.2, caixa: livre, ph: [0.2, 1.5], zoom: [0.25, 1.8] },
    altar: { pos: [96, 15, 26], alvo: [55, 6.5, 0], fov: 46, recuo: 0.24, caixa: livre, ph: [0.4, 1.55], zoom: [0.35, 1.9] },
    mar: { pos: [54, 9.6, 39], alvo: [mx, 3.6, mz], fov: 44, recuo: 0.24, caixa: livre, ph: [0.4, 1.6], zoom: [0.45, 1.9] },
    pias: { pos: [13, 4.8, zf + 22], alvo: [-3.4, 1.5, zf + 12], fov: 44, recuo: 0.24, caixa: livre, ph: [0.4, 1.55], zoom: [0.45, 1.8] },
    colunas: { pos: [45.5, 4.4, 11.5], alvo: [15, 12, 0], emPe: [[46.5, 4.4, 8], [15, 12.6, 0]], fov: 56, recuo: 0, caixa: livre, ph: [0.7, 1.75], zoom: [0.3, 1.6] },
    santo: { pos: [-2.6, 7.6, 2.4], alvo: [-26, 8.6, -1], fov: 66, recuo: 0, caixa: no, ph: [0.9, 1.9], zoom: [0.3, 1.1] },
    candelabros: { pos: [-15.5, 6, 3.6], alvo: [-24, 3.6, -7.6], fov: 52, recuo: 0, caixa: no, ph: [0.8, 1.9], zoom: [0.4, 1.3] },
    santissimo: { pos: [-41.2, 7.6, 2.6], alvo: [-52.4, 4.9, 0], fov: 74, recuo: 0, caixa: ss, ph: [0.8, 1.95], zoom: [0.4, 1.1] },
    maior: { pos: [-168, 104, -128], alvo: [16, -8, 34], emPe: [[-214, 142, -164], [10, -8, 30]], fov: 40, recuo: 0.2, caixa: [-330, 2, -330, 330, 260, 330], ph: [0.2, 1.5], zoom: [0.2, 1.4] },
  };
  alvoCaixa("casa", [-72, 0, -22], [3, 33, 22], [-34, 36, 0], true); alvoCaixa("altar", [ax - 10, 0, -10], [ax + 10, 9, 10], [ax, 17, 0]); alvoCaixa("mar", [mx - 5, chaoY, mz - 5], [mx + 5, 7, mz + 5], [mx, 9, mz]); alvoCaixa("pias", [-4, chaoY, zf + 10], [0, 4, zf + 14], [-2, 5.4, zf + 12]);
  alvoCaixa("colunas", [NOSSO.colunaX - 2, 0, -9], [NOSSO.colunaX + 2, 23, 9], [NOSSO.colunaX, 25.5, 6.6]); alvoCaixa("santo", [0, 0, -5], [2, 15, 5], [2.6, 8, 0]); alvoCaixa("candelabros", [-22, 0, -9.5], [-19, 6, -6], [-20.4, 6.3, -7.9]); alvoCaixa("santissimo", [xs - 0.4, 0, -4], [xs + 0.4, 12, 4], [xs + 0.8, 8, 0]);
  const alcance = (id) => ({ visao: ["casa", "altar", "mar", "pias", "colunas"], casa: ["altar", "mar", "pias", "colunas"], altar: ["mar", "colunas"], mar: ["altar", "colunas"], pias: ["mar"], colunas: ["santo", "mar"], santo: ["candelabros", "santissimo"], candelabros: ["santissimo"], santissimo: [], maior: [] })[id] || [];
  const w = L + m3, cotas = {
    casa: [[[-C, 0.4, L], [0, 0.4, L], "casa.c"], [[-1, 0.4, -L], [-1, 0.4, L], "casa.l"], [[-C, 0, -L + 0.3], [-C, A, -L + 0.3], "casa.a"], [[xs, 0.5, -L + 1], [-C, 0.5, -L + 1], "santissimo.c"]],
    altar: [[[ax + aC, chaoY + 0.2, -aL], [ax + aC, chaoY + 0.2, aL], "altar.l"], [[ax + aC + 0.3, chaoY, aL], [ax + aC + 0.3, chaoY + aA, aL], "altar.a"]],
    mar: [[[mx - rM, yM + hM + 0.3, mz], [mx + rM, yM + hM + 0.3, mz], "mar.d"], [[mx + rM + 0.4, yM, mz], [mx + rM + 0.4, yM + hM, mz], "mar.a"]],
    pias: [[[0.2, chaoY, zf + 10], [0.2, chaoY, zf + 14], "base.c"], [[0.3, chaoY, zf + 14.2], [0.3, chaoY + M("base.a"), zf + 14.2], "base.a"], [[-4, chaoY + 5.2, zf + 12], [0, chaoY + 5.2, zf + 12], "fonte.d"]],
    colunas: [[[NOSSO.colunaX, 0, 9.4], [NOSSO.colunaX, hC, 9.4], "coluna.a"], [[NOSSO.colunaX, hC, 9.4], [NOSSO.colunaX, hC + hK, 9.4], "capitel.a"]],
    santo: [[[xs + 0.5, 0.3, -5.6], [0, 0.3, -5.6], "santo.c"]],
    santissimo: [[[QX + 1.4, 0, -9.2], [QX + 1.4, M("querubim.a"), -9.2], "querubim.a"], [[QX + 0.6, 9.4, 0], [QX + 0.6, 9.4, -5], "asa"]],
  };
  const lugarPessoa = { visao: [30, -8, 0.5], casa: [-6, 0, 0.6], altar: [ax + 14, -3, 0], mar: [mx + 7.4, mz + 2.4, 1], pias: [3, zf + 11, 0.6], colunas: [NOSSO.colunaX + 10, 5, 1.2], santo: [-13, -2.6, 1.4], candelabros: [-23, -4.6, 0.6], santissimo: [QX + 4.4, -4, 1.2] };

  const est = { k: 0, quer: 0, dentro: null, id: "" }, bt = document.getElementById("btCena"), FORA = ["visao", "casa", "maior"];
  const trocar = (v) => { est.quer = v; if (bt) bt.querySelector("span").textContent = v ? "Fechar a casa" : "Abrir a casa"; mundo.avisar?.(); };
  bt?.addEventListener("click", () => trocar(est.quer ? 0 : 1));
  const mundo = {
    zonas: ["fora", "santo", "santissimo"], paradas, alvos, alcance, cotas, lugarPessoa, pessoa: gente, corpos, contas, NOSSO, longe: 2600, perto: 0.2,
    portais: [{ ponto: [1.5, 7.2, 0], dentro: [-1, 0, 0], raio: 30, meia: 5.6, fundo: 2.6, abrir: abrePorta }, { ponto: [xs, 6, 0], dentro: [-1, 0, 0], raio: 15, abrir: veu }],
    andar: {
      caixa: [-90, -64, 118, 64], corte: 3.7, fundo: -6, semente: [84, 14], inicio: [88, 7], raio: 0.8,
      muro: [[-C - 6, -L - 12, FX, -L], [-C - 6, L, FX, L + 12], [-C - 12, -L, -C, L], [xs - 0.5, -L, xs + 0.5, L], [0, -L, FX, L]],
      passagem: [[-1.4, -2.9, FX + 0.6, 2.9, 0], [xs - 1.4, -2.4, xs + 1.4, 2.4, 0]], pode: (id) => id !== "maior", mira: () => est.quer ? [0, -C, -L, 0, L] : null,
      zona: (x, z) => x > 0 || x < -C || Math.abs(z) > L ? "fora" : x > xs ? "santo" : "santissimo", entrar: () => trocar(0),
      perto: { altar: [ax + 4, 0, 24], mar: [mx, mz, 13], pias: [-4, zf + 17, 24], colunas: [NOSSO.colunaX + 6, 0, 14], santo: [-6, 0, 12], candelabros: [-19, -3, 7], santissimo: [xs - 5, 0, 20] },
    },
    mexendo: () => est.k !== est.quer,
    aoChegar(id) { est.id = id; if (bt) bt.hidden = !FORA.includes(id); trocar(id === "casa" ? 1 : 0); },
    quadro(t, dt, camera) {
      firma.seguir(camera, t); arder(t);
      if (est.k !== est.quer) { est.k = calmo ? est.quer : T.MathUtils.clamp(est.k + Math.sign(est.quer - est.k) * dt / 1.5, 0, 1); const k = est.k * est.k * (3 - 2 * est.k); corte.constant = (A + 5) * (1 - k) - 0.35 * k; gTampa.visible = est.k < 1; desenhista.shadowMap.needsUpdate = true; }
      const p = camera.position, d = p.x < 1.5 && p.x > -C && Math.abs(p.z) < L && p.y < A;
      if (d !== est.dentro) { est.dentro = d; espaco.environment = d ? amb.dentro : amb.fora; }
      const alvo = d ? 1 : 0; est.l = calmo || est.l === undefined ? alvo : est.l + (alvo - est.l) * Math.min(1, dt * 3.2); const l = est.l, br = calmo ? 1 : 0.96 + Math.sin(t * 7.3) * 0.02 + Math.sin(t * 11.7) * 0.02;
      const ab = est.k * 0.5; lA.intensity = 190 * Math.max(l, ab) * br; lB.intensity = 190 * Math.max(l, ab) * br; lC.intensity = 105 * Math.max(l, ab) * br; ar.intensity = 0.8 - 0.62 * l; espaco.environmentIntensity = 0.95 - 0.1 * l; desenhista.toneMappingExposure = 0.92 + 0.1 * l;
    },
  };
  trocar(0);
  return mundo;
}
