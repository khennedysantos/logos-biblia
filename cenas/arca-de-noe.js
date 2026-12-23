/* A arca de Noé, Gênesis 6–9, em 3D. Unidade: 1 = 1 côvado. x é o comprimento, z a largura (a porta fica em +z), y para cima.
   As medidas do texto vêm de M("<id>") (data/cenas/arca-de-noe.json); o que ele não diz está em NOSSO e a página avisa.
   A mesma arca passa por quatro momentos (TEMPOS): antes da chuva, nas águas, na hora da janela e nos montes de Ararate. */

const NOSSO = { portaX: 0, portaL: 8.4, portaA: 9, rampa: 36, janelaX: -46, janelaL: 2, corredor: 5, aposento: 10, pessoa: 1.7 / 0.45, noe: 1.75 / 0.45 };

export function montar(ctx) {
  const { T, espaco, M, desenhista, calmo, cesto, braco, caixa, torno, tubo, vara, matriz, acaso, pintar, ruido, texRuido, Mat, tex, ceu, luzDeFora, serra, boneco, pessoa, chama, halo, fumaca, arder, alvos, alvoCaixa } = ctx;
  const PI = Math.PI, corpos = {}, contas = {}, rnd = acaso(601), mist = T.MathUtils.lerp;
  const C = M("arca.c"), L = M("arca.l"), A = M("arca.a"), X = C / 2, Z = L / 2, PISOS = M("pisos"), JA = M("janela.a"), TOPO = A - 1;
  const pisoY = [...Array(PISOS)].map((_, i) => 0.6 + i * (TOPO - 0.9) / PISOS), PY = pisoY[1], DX = NOSSO.portaX, DL = NOSSO.portaL / 2, DA = PY + NOSSO.portaA;

  // ================= texturas e materiais =================
  const bGrao = texRuido(256, 5, 5, 8, (n) => { const c = 90 + n * 130; return [c, c, c]; }, { cor: false });
  /** tábuas deitadas, de um côvado; betume = o quanto a emenda está coberta */
  function tabuas(l, a, larg, alt, base, betume, sem) {
    return [true, false].map((cor) => pintar(l, a, (c) => {
      const r = acaso(sem), p = a / alt, q = l / larg;
      c.fillStyle = cor ? "#000" : "#888"; c.fillRect(0, 0, l, a);
      for (let j = 0; j < alt; j++) {
        let x = -r() * 7 * q; const y = j * p;
        while (x < l) {
          const w = (11 + r() * 12) * q, v = 0.86 + r() * 0.26, m = r() * 0.05;
          c.fillStyle = cor ? `rgb(${base.map((b, i) => Math.min(255, b * v * (1 + (i ? -m : m) * 0.6)) | 0)})` : `rgb(${150 + r() * 40 | 0},0,0)`.replace(/,0,0\)/, (_, k) => ",150,150)");
          c.fillRect(x, y, w, p);
          for (let i = 0; i < 26; i++) { c.fillStyle = `rgba(${r() > 0.6 ? (cor ? "255,214,160" : "220,220,220") : "0,0,0"},${0.03 + r() * 0.1})`; c.fillRect(x + r() * w * 0.8, y + r() * p, w * (0.1 + r() * 0.5), 1 + r() * 1.4); }
          if (r() > 0.6) { const kx = x + w * (0.2 + r() * 0.6), ky = y + p * (0.3 + r() * 0.4); c.fillStyle = `rgba(20,10,4,${cor ? 0.45 : 0.3})`; c.beginPath(); c.ellipse(kx, ky, 5, 3, 0, 0, 7); c.fill(); }
          c.fillStyle = cor ? "rgba(18,11,7,.8)" : "#444"; c.fillRect(x, y, 2 + betume, p);
          for (const k of [0.16, 0.84]) for (const o of [9, w - 9]) { c.fillStyle = cor ? "rgba(24,14,8,.8)" : "#444"; c.beginPath(); c.arc(x + o, y + p * k, 2.4, 0, 7); c.fill(); }
          x += w;
        }
        c.fillStyle = cor ? "rgba(16,10,7,.95)" : "#2a2a2a"; c.fillRect(0, y, l, 2 + betume * 3);
        if (betume) for (let i = 0; i < 90; i++) {   // a mão de betume: larga e rala junto da emenda, com fios que escorrem
          const x0 = r() * l, h = p * (0.2 + r() * r() * 1.3), w = i % 3 ? 1 + r() * 1.6 : 14 + r() * 60, g = c.createLinearGradient(0, y, 0, y + (i % 3 ? h : p * 0.4)); g.addColorStop(0, cor ? `rgba(14,9,7,${i % 3 ? 0.7 : 0.45})` : "rgba(70,70,70,.4)"); g.addColorStop(1, "rgba(14,9,7,0)"); c.fillStyle = g; c.fillRect(x0 - w, y, w * 2, i % 3 ? h : p * 0.4);
        }
      }
    }, { cor, repete: [1 / larg, 1 / alt] }));
  }
  const [tFora, bFora] = tabuas(2048, 1024, 40, 20, [98, 70, 48], 1, 3), [tDentro, bDentro] = tabuas(1024, 1024, 20, 20, [168, 134, 96], 0, 8);
  const mt = {
    casco: Mat({ map: tFora, bumpMap: bFora, bumpScale: 2, roughness: 0.62 }),
    viga: Mat({ color: 0x46362a, roughness: 0.7, bumpMap: tex(bGrao, 0.4, 0.12), bumpScale: 1.2 }),
    dentro: Mat({ map: tDentro, bumpMap: bDentro, bumpScale: 1.4, roughness: 0.85 }),
    poste: Mat({ color: 0x8f7355, roughness: 0.82, bumpMap: tex(bGrao, 0.5, 0.15), bumpScale: 1.2 }),
    nova: Mat({ color: 0xb98a58, roughness: 0.86, bumpMap: tex(bGrao, 0.7, 0.2), bumpScale: 1.4 }),
    tora: Mat({ color: 0x7a5638, roughness: 1, bumpMap: tex(bGrao, 3, 1), bumpScale: 3 }),
    betume: Mat({ color: 0x0d0a08, roughness: 0.22 }),
    ferro: Mat({ color: 0x4a3c33, roughness: 0.6, metalness: 0.5 }),
    pedra: Mat({ color: 0x9a8f80, roughness: 1, bumpMap: tex(bGrao, 0.8), bumpScale: 3 }),
    barro: Mat({ color: 0xa9643c, roughness: 0.85 }),
    palha: Mat({ color: 0xb79a5e, roughness: 1, bumpMap: tex(bGrao, 2), bumpScale: 5 }),
    folha: Mat({ color: 0xffffff, roughness: 1, envMapIntensity: 0.6 }),
    bicho: Mat({ color: 0xffffff, roughness: 0.95, envMapIntensity: 0.7 }),
    tunica: Mat({ color: 0x9c8b76, roughness: 1, envMapIntensity: 0.6 }),
    tunica2: Mat({ color: 0x7c4a3c, roughness: 1, envMapIntensity: 0.6 }),
    brasa: Mat({ color: 0x2a120a, roughness: 1, emissive: 0xff3c08, emissiveIntensity: 0.9 }),
  };
  // o lado da porta e o teto saem de cena para mostrar os pisos: um plano que corre ao longo da arca
  desenhista.localClippingEnabled = true;
  const plano = { normal: new T.Vector3(1, 0, 0), constant: X + 2 }, F = {};
  for (const k of ["casco", "viga", "dentro"]) { F[k] = mt[k].clone(); F[k].clippingPlanes = [plano]; F[k].clipShadows = true; }

  // ================= o casco =================
  const lado = (c, m, mv, s, buracos = []) => {   // parede comprida em s = ±1, com as aberturas [x0, x1, y0, y1]
    const z = s * (Z - 0.6), cortes = [...new Set([-X + 0.35, X - 0.35, ...buracos.flatMap((b) => [b[0], b[1]])])].sort((a, b) => a - b);
    for (let i = 0; i < cortes.length - 1; i++) {
      const [a, b] = [cortes[i], cortes[i + 1]], furos = buracos.filter((f) => f[0] <= a && f[1] >= b).sort((p, q) => p[2] - q[2]); let y = 0;
      for (const f of [...furos, [0, 0, TOPO, TOPO]]) { if (f[2] - y > 0.01) { const g = caixa(b - a, f[2] - y, 0.5), uv = g.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) + a + X, uv.getY(k) + y); c.por(m, g, [(a + b) / 2, (y + f[2]) / 2, z], undefined, undefined, "casco"); } y = f[3]; }
    }
    for (let x = -X + 5; x < X; x += 10) c.por(mv, caixa(0.8, TOPO, 0.36), [x, TOPO / 2, s * (Z - 0.18)], undefined, undefined, "casco");   // as costelas ficam por fora e dão a largura exata
    for (const y of [0.5, PY - 0.2, pisoY[2] - 0.2, TOPO - 0.4]) for (const [a, b] of s > 0 && y > PY && y < DA ? [[-X, DX - DL], [DX + DL, X]] : [[-X, X]]) c.por(mv, caixa(b - a, 0.8, 0.3), [(a + b) / 2, y, s * (Z - 0.2)], undefined, undefined, "casco");
  };
  const jx = NOSSO.janelaX, jl = NOSSO.janelaL / 2, JY = TOPO - 0.8 - JA;
  const cCasco = cesto(corpos), cFrente = cesto(corpos);
  lado(cCasco, mt.casco, mt.viga, -1);
  lado(cFrente, F.casco, F.viga, 1, [[DX - DL, DX + DL, PY, DA], [jx - jl, jx + jl, JY, JY + JA]]);
  for (const s of [-1, 1]) {
    cCasco.por(mt.casco, caixa(0.5, TOPO, L - 0.7), [s * (X - 0.6), TOPO / 2, 0], undefined, undefined, "casco");
    for (let z = -20; z <= 20; z += 10) cCasco.por(mt.viga, caixa(0.36, TOPO, 0.8), [s * (X - 0.18), TOPO / 2, z]);
    for (const z of [-1, 1]) cCasco.por(mt.viga, caixa(0.7, TOPO, 0.7), [s * (X - 0.35), TOPO / 2, z * (Z - 0.35)], undefined, undefined, "casco");
    for (const y of [0.5, PY - 0.2, pisoY[2] - 0.2, TOPO - 0.4]) cCasco.por(mt.viga, caixa(0.3, 0.8, L), [s * (X - 0.2), y, 0]);
  }
  { // o teto: sobe um côvado dos lados ao meio
    const f = new T.Shape(); [[-Z, TOPO - 0.5], [-Z, TOPO], [0, A], [Z, TOPO], [Z, TOPO - 0.5], [0, A - 0.5]].forEach(([x, y], i) => i ? f.lineTo(x, y) : f.moveTo(x, y));
    const g = new T.ExtrudeGeometry(f, { depth: C, bevelEnabled: false }); g.translate(0, 0, -X); g.rotateY(PI / 2);
    cFrente.por(F.casco, g, [0, 0, 0], undefined, undefined, "casco");
  }
  // moldura da porta e da janela
  for (const s of [-1, 1]) cFrente.por(F.viga, caixa(0.7, NOSSO.portaA + 0.6, 0.9), [DX + s * (DL + 0.35), PY + NOSSO.portaA / 2, Z - 0.46]).por(F.viga, caixa(0.25, JA + 0.5, 0.75), [jx + s * (jl + 0.12), JY + JA / 2, Z - 0.42]);
  cFrente.por(F.viga, caixa(NOSSO.portaL + 1.4, 0.7, 0.9), [DX, DA + 0.3, Z - 0.46]);
  for (const y of [JY - 0.12, JY + JA + 0.12]) cFrente.por(F.viga, caixa(NOSSO.janelaL + 0.5, 0.25, 0.75), [jx, y, Z - 0.42]);
  const folha = (s) => { const c = cesto(); c.por(mt.casco, caixa(DL - 0.05, NOSSO.portaA - 0.1, 0.35), [-s * DL / 2, NOSSO.portaA / 2, 0]); for (const y of [1.2, 4.5, 7.8]) c.por(mt.viga, caixa(DL - 0.3, 0.6, 0.6), [-s * DL / 2, y, 0]); const g = c.fechar(); g.position.set(DX + s * DL, PY + 0.02, Z - 0.42); espaco.add(g); return g; };
  const folhas = [[folha(1), 1], [folha(-1), -1]];
  const tampa = (() => { const c = cesto(); c.por(mt.casco, caixa(NOSSO.janelaL, JA, 0.14), [0, -JA / 2, 0]).por(mt.viga, caixa(NOSSO.janelaL * 0.9, 0.2, 0.24), [0, -JA * 0.3, 0]); const g = c.fechar(); g.position.set(jx, JY + JA, Z - 0.3); espaco.add(g); return g; })();   // a janela: a tampa abre para cima

  // ================= os três pisos e os aposentos =================
  const K = NOSSO.corredor, ap = NOSSO.aposento;
  for (let p = 0; p < PISOS; p++) {
    const y = pisoY[p], teto = p < PISOS - 1 ? pisoY[p + 1] - 0.5 : TOPO - 0.4, h = teto - y;
    cCasco.por(mt.dentro, caixa(C - 1.4, 0.5, L - 1.8), [0, y - 0.25, 0], undefined, undefined, "piso" + p); contas.pisos = (contas.pisos || 0) + 1;
    for (let x = -X + 5; x <= X - 5; x += ap) {
      for (const s of [-1, 1]) {
        cCasco.por(mt.poste, caixa(0.7, h, 0.7), [x, y + h / 2, s * K]).por(mt.poste, caixa(0.6, 0.6, Z - K - 0.9), [x, teto - 0.3, s * (Z + K - 0.9) / 2]);
        const comp = Z - K - 1.2, cz = s * (K + 0.3 + comp / 2), alto = p === 2 ? 6 : 4.2;   // a divisória entre dois aposentos
        cCasco.por(mt.dentro, caixa(0.25, alto - 2.2, comp), [x, y + (alto - 2.2) / 2, cz]).por(mt.poste, caixa(0.3, 0.3, comp), [x, y + alto - 1.4, cz]).por(mt.poste, caixa(0.4, 0.35, comp), [x, y + alto, cz]).por(mt.poste, caixa(0.4, alto, 0.4), [x, y + alto / 2, s * (Z - 8)]);
        if (x < X - 6 && !(p === 1 && s > 0 && x === DX - 5)) { contas.aposentos = (contas.aposentos || 0) + 1; for (const k of p === 2 ? [0.6, 2, 3.4] : [0.7, 1.9, 3.1]) cCasco.por(mt.poste, caixa(ap - 0.7, 0.35, 0.22), [x + ap / 2, y + k, s * K]); }
      }
      cCasco.por(mt.poste, caixa(0.6, 0.6, K * 2), [x, teto - 0.3, 0]);
    }
  }
  const gCasco = cCasco.fechar(), gFrente = cFrente.fechar(); espaco.add(gCasco, gFrente);
  corpos.arca = corpos.casco;

  // lamparinas penduradas no corredor
  const luzesDentro = new T.Group(); espaco.add(luzesDentro);
  { const c = cesto(); for (let p = 0; p < PISOS; p++) for (let x = -X + 10; x < X; x += 20) { const y = pisoY[p] + 6.6; c.por(mt.ferro, torno([[0, 0], [0.35, 0.05], [0.42, 0.25], [0.36, 0.25], [0, 0.12]], 14), [x, y, 0]).por(mt.ferro, vara(0.03, 2.2, 5), [x, y + 1.3, 0]); luzesDentro.add(halo(x, y + 0.45, 0, 2.6, luzesDentro)); } luzesDentro.add(c.fechar(false)); }
  const l1 = new T.PointLight(0xffc98e, 0, 46, 1.5), l2 = new T.PointLight(0xffc98e, 0, 46, 1.5); l1.position.set(10, PY + 6, 0); l2.position.set(-18, PY + 6, 0); espaco.add(l1, l2);

  // ================= os animais: figuras lisas, só para dar o tamanho =================
  const esf = new T.SphereGeometry(1, 10, 8);
  function bicho({ comp, alt, r, perna, pesc, cab, corpoY = 0, orelha = 0.18, extra }) {
    const c = cesto(), m = mt.bicho, y = alt - r, h = comp / 2, [pc, pa, pr] = pesc, [cc, cr] = cab, nx = h + pc, ny = y + pa;
    c.por(m, braco([[-h, y - corpoY, 0], [-h * 0.5, y, 0], [h * 0.4, y - r * 0.04, 0], [h, y + r * 0.12, 0]], [r * 0.72, r * 0.94, r, r * 0.68], 10, 10)).por(m, esf, [-h, y - corpoY, 0], undefined, [r * 0.5, r * 0.73, r * 0.72]).por(m, esf, [h, y + r * 0.12, 0], undefined, [r * 0.5, r * 0.7, r * 0.68]);
    for (const a of [-1, 1]) for (const b of [-1, 1]) c.por(m, braco([[a * h * 0.86, y, b * r * 0.5], [a * h * 0.9 + (a < 0 ? -0.06 : 0.02) * alt, y * 0.5, b * r * 0.52], [a * h * 0.86, 0, b * r * 0.52]], [perna * 1.7, perna, perna * 1.05], 6, 7));
    c.por(m, braco([[h * 0.8, y + r * 0.2, 0], [h + pc * 0.55, y + pa * 0.55, 0], [nx, ny, 0]], [pr * 1.45, pr, pr * 0.85], 7, 8));
    c.por(m, braco([[nx - cr * 0.6, ny + cr * 0.1, 0], [nx + cc * 0.4, ny - cc * 0.12, 0], [nx + cc, ny - cc * 0.45, 0]], [cr * 0.95, cr * 0.9, cr * 0.5], 6, 8)).por(m, esf, [nx - cr * 0.4, ny + cr * 0.1, 0], undefined, [cr * 0.8, cr, cr * 0.96]).por(m, esf, [nx + cc, ny - cc * 0.45, 0], undefined, [cr * 0.42, cr * 0.5, cr * 0.5]);
    for (const b of [-1, 1]) if (orelha) c.por(m, esf, [nx - cr * 0.5, ny + cr * 0.75, b * cr * 0.95], [b * 0.5, 0, 0.3], [orelha * 0.5, orelha, orelha * 0.35]);
    extra?.(c, m, { nx, ny, y, h, r }); const g = c.fechar(); return g.children[0].geometry;
  }
  const cauda = (c, m, x, y, l, e) => c.por(m, braco([[x, y, 0], [x - l * 0.35, y - l * 0.35, 0], [x - l * 0.4, y - l, 0]], [e, e * 0.7, e * 1.2], 6, 6));
  const chifre = (c, m, x, y, z, l, e, cur) => { for (const b of [-1, 1]) c.por(m, braco([[x, y, b * z], [x - l * 0.2 * cur, y + l * 0.55, b * (z + l * 0.4)], [x + l * 0.15 * cur, y + l, b * (z + l * 0.3)]], [e, e * 0.7, e * 0.15], 6, 6)); };
  const BICHOS = {
    ovelha: { cor: [0.1, 0.22, 0.72], l: 2.9, g: bicho({ comp: 1.7, alt: 1.75, r: 0.58, perna: 0.1, pesc: [0.3, 0.36, 0.24], cab: [0.42, 0.2], extra: (c, m, o) => { for (let i = 0; i < 12; i++) c.por(m, esf, [-o.h + i % 6 * 0.34, o.y + 0.2 + (i % 3) * 0.12, (i < 6 ? 1 : -1) * 0.3], undefined, [0.34, 0.32, 0.3]); } }) },
    gazela: { cor: [0.07, 0.42, 0.46], l: 3.4, g: bicho({ comp: 1.7, alt: 2, r: 0.42, perna: 0.075, pesc: [0.42, 0.82, 0.16], cab: [0.42, 0.16], extra: (c, m, o) => { chifre(c, m, o.nx - 0.05, o.ny + 0.1, 0.07, 0.8, 0.05, 1); cauda(c, m, -o.h - 0.1, o.y, 0.4, 0.06); } }) },
    jumento: { cor: [0.08, 0.1, 0.4], l: 4.4, g: bicho({ comp: 2.4, alt: 2.7, r: 0.62, perna: 0.13, pesc: [0.6, 0.86, 0.3], cab: [0.78, 0.25], orelha: 0.46, extra: (c, m, o) => { cauda(c, m, -o.h - 0.2, o.y, 1.3, 0.07); c.por(m, braco([[o.h * 0.8, o.y + 0.75, 0], [o.nx - 0.15, o.ny + 0.32, 0]], [0.12, 0.12], 4, 5)); } }) },
    boi: { cor: [0.045, 0.45, 0.24], l: 5.6, g: bicho({ comp: 3.2, alt: 3.2, r: 0.88, perna: 0.18, pesc: [0.62, 0.35, 0.46], cab: [0.85, 0.36], orelha: 0.3, extra: (c, m, o) => { chifre(c, m, o.nx - 0.1, o.ny + 0.25, 0.2, 0.9, 0.1, 1); cauda(c, m, -o.h - 0.35, o.y + 0.3, 1.9, 0.07); } }) },
    leao: { cor: [0.095, 0.52, 0.42], l: 4.6, g: bicho({ comp: 2.8, alt: 2.25, r: 0.55, perna: 0.19, pesc: [0.45, 0.42, 0.42], cab: [0.42, 0.34], orelha: 0.17, extra: (c, m, o) => { c.por(m, esf, [o.nx - 0.42, o.ny + 0.02, 0], undefined, [0.52, 0.8, 0.72]); c.por(m, braco([[-o.h - 0.2, o.y + 0.1, 0], [-o.h - 0.9, o.y - 0.5, 0], [-o.h - 1.5, o.y - 0.1, 0]], [0.09, 0.06, 0.12], 8, 6)); } }) },
    camelo: { cor: [0.085, 0.36, 0.5], l: 6.8, g: bicho({ comp: 3.3, alt: 4.1, r: 0.82, perna: 0.17, pesc: [1.35, 1.2, 0.3], cab: [0.85, 0.27], orelha: 0.16, extra: (c, m, o) => { c.por(m, esf, [-0.1, o.y + 0.75, 0], undefined, [0.85, 0.85, 0.5]).por(m, braco([[o.h * 0.8, o.y, 0], [o.h + 0.75, o.y - 0.1, 0], [o.nx - 0.1, o.ny - 0.1, 0]], [0.5, 0.36, 0.26], 8, 8)); cauda(c, m, -o.h - 0.3, o.y, 1.2, 0.07); } }) },
    elefante: { cor: [0.07, 0.05, 0.36], l: 12, g: bicho({ comp: 5.6, alt: 7, r: 2, perna: 0.62, pesc: [1.2, 0.5, 1.25], cab: [1.1, 1.15], orelha: 0, extra: (c, m, o) => {
      c.por(m, braco([[o.nx + 0.7, o.ny - 0.3, 0], [o.nx + 1.9, o.ny - 2, 0], [o.nx + 1.9, o.ny - 4, 0], [o.nx + 2.4, o.ny - 5, 0]], [0.62, 0.42, 0.28, 0.2], 14, 9));
      for (const b of [-1, 1]) c.por(m, esf, [o.nx - 0.6, o.ny - 0.4, b * 1.5], [0, b * 0.5, 0], [1.05, 1.5, 0.14]).por(m, braco([[o.nx + 0.8, o.ny - 1, b * 0.55], [o.nx + 1.9, o.ny - 1.9, b * 0.75], [o.nx + 2.9, o.ny - 1.6, b * 0.7]], [0.17, 0.14, 0.03], 8, 6)); cauda(c, m, -o.h - 0.9, o.y + 0.4, 2.8, 0.1); } }) },
  };
  /** lista de [espécie, x, y, z, giro, inclinação]: uma malha repetida por espécie */
  function rebanho(lista) {
    const g = new T.Group(), cor = new T.Color();
    for (const k in BICHOS) {
      const eles = lista.filter((b) => b[0] === k); if (!eles.length) continue;
      const im = new T.InstancedMesh(BICHOS[k].g, mt.bicho, eles.length); im.castShadow = im.receiveShadow = true; im.frustumCulled = false;
      eles.forEach(([, x, y, z, giro, sobe = 0], i) => { const e = 0.93 + rnd() * 0.12; im.setMatrixAt(i, new T.Matrix4().multiplyMatrices(matriz([x, y, z], [0, giro, 0]), matriz([0, 0, 0], [0, 0, sobe], [e, e, e]))); const [a, b, c] = BICHOS[k].cor; im.setColorAt(i, cor.setHSL(a + (rnd() - 0.5) * 0.015, b, c * (0.85 + rnd() * 0.3))); });
      g.add(im);
    }
    espaco.add(g); return g;
  }
  const rz = Z + NOSSO.rampa, naRampa = (z) => z < rz ? PY * (rz - z) / NOSSO.rampa : 0;
  // a fila: dois a dois, da porta para o campo
  const caminho = new T.CatmullRomCurve3([[DX, 27], [DX, 48], [DX + 1, 66], [DX + 14, 88], [DX + 48, 108], [DX + 96, 122], [DX + 150, 150]].map(([x, z]) => new T.Vector3(x, 0, z))), fila = [];
  { let s = 5; const tot = caminho.getLength(); for (const k of ["ovelha", "gazela", "ovelha", "jumento", "leao", "gazela", "boi", "jumento", "ovelha", "camelo", "boi", "gazela", "leao", "camelo", "elefante", "jumento", "boi", "ovelha", "gazela", "camelo", "boi", "leao", "elefante", "gazela", "ovelha", "jumento", "camelo", "boi", "gazela", "ovelha", "leao", "jumento", "camelo", "boi", "ovelha", "gazela"]) {
    const l = BICHOS[k].l; s += l / 2; if (s / tot > 1) break; const p = caminho.getPointAt(s / tot), t = caminho.getTangentAt(s / tot), a = Math.atan2(t.z, -t.x), larg = k === "elefante" ? 3.1 : 1.6, y = naRampa(p.z);
    for (const b of [-1, 1]) { const d = (rnd() - 0.5) * l * 0.18; fila.push([k, p.x - t.z * b * larg + t.x * d, naRampa(p.z + t.z * d), p.z + t.x * b * larg + t.z * d, a, y > 0.05 ? Math.atan(PY / NOSSO.rampa) : 0]); }
    s += l / 2 + 2.2;
  } }
  const gFila = rebanho(fila);
  // dentro: um casal por aposento
  const guardados = [], palhas = [], potes = [];
  { const baixo = ["elefante", "boi", "camelo", "boi", "jumento"], meio = ["ovelha", "leao", "gazela", "jumento", "ovelha", "gazela"]; let n = 0;
    for (let p = 0; p < PISOS; p++) for (let x = -X + 10; x < X - 5; x += ap) for (const s of [-1, 1]) {
      const y = pisoY[p]; n++; if (p === 1 && s > 0 && x === DX) continue;
      if (p === 2 || (n % 7 === 3 && !(p === 1 && Math.abs(x + 12) < 30))) { for (let i = 0; i < 9; i++) (p === 2 && n % 3 === 0 ? potes : palhas).push([x - 3 + (i % 3) * 3 + rnd() * 0.5, y, s * (Z - 4 - (i / 3 | 0) * 4 - rnd()), rnd() * 6]); continue; }
      const k = (p ? meio : baixo)[(n * 7 + (n >> 2)) % (p ? 6 : 5)], e = k === "elefante";
      for (const b of e ? [0] : [-1, 1]) guardados.push([k, x + b * 2, y, s * (K + (e ? 9.5 : 4.5 + rnd() * 4)), (s > 0 ? PI / 2 : -PI / 2) + (rnd() - 0.5) * (e ? 0.1 : 0.7)]);
    } }
  const gDentro = rebanho(guardados);
  const repetir = (geo, mat, lista, f, onde) => { const im = new T.InstancedMesh(geo, mat, lista.length); lista.forEach((o, i) => im.setMatrixAt(i, f(o, i))); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; onde.add(im); return im; };
  { const feixe = cesto().por(mt.palha, new T.CylinderGeometry(0.75, 1.05, 2.4, 9), [0, 1.2, 0]).por(mt.palha, new T.CylinderGeometry(1.15, 0.75, 0.9, 9), [0, 2.8, 0]).fechar().children[0].geometry;
    repetir(feixe, mt.palha, palhas, ([x, y, z, g]) => matriz([x, y, z], [0, g, 0]), gDentro);
    repetir(torno([[0, 0], [0.4, 0], [0.75, 0.7], [0.82, 1.4], [0.45, 2.1], [0.4, 2.35], [0.52, 2.5], [0.4, 2.45], [0, 2.3]], 16), mt.barro, potes, ([x, y, z, g]) => matriz([x, y, z], [0, g, 0]), gDentro); }

  // ================= a rampa =================
  const gRampa = (() => { const c = cesto(), ang = Math.atan(PY / NOSSO.rampa), comp = Math.hypot(PY, NOSSO.rampa), q = (z) => [DX, naRampa(z), z];
    c.por(mt.nova, caixa(8, 0.4, comp), [DX, PY / 2 - 0.22, Z + NOSSO.rampa / 2], [ang, 0, 0]);
    for (let z = Z + 1.5; z < rz - 0.5; z += 1.5) c.por(mt.poste, caixa(7.6, 0.16, 0.24), [DX, naRampa(z) + 0.05, z], [ang, 0, 0]);
    for (const s of [-1, 1]) { for (let z = Z + 3; z < rz - 2; z += 5.5) { const h = naRampa(z); c.por(mt.poste, caixa(0.5, h + 2.4, 0.5), [DX + s * 4.1, (h + 2.4) / 2, z]); if (s > 0 && h > 2) c.por(mt.poste, caixa(8, 0.4, 0.4), [DX, h - 0.7, z]); } c.por(mt.poste, caixa(0.35, 0.35, comp - 3), [DX + s * 4.1, PY / 2 + 2.1, Z + NOSSO.rampa / 2], [ang, 0, 0]); }
    const g = c.fechar(); espaco.add(g); return g; })();

  // ================= antes da chuva: o campo, o bosque e a obra =================
  const antes = new T.Group(), depois = new T.Group(); espaco.add(antes, depois); depois.visible = false;
  const tChao = texRuido(512, 21, 6, 5, (n, x, y) => { const v = 0.7 + n * 0.62, s = Math.max(0, Math.min(1, (n - 0.4) * 4)); return [(136 + 44 * s) * v, (122 + 20 * s) * v, (72 + 18 * s) * v]; });
  const chao = new T.Mesh(new T.CircleGeometry(1100, 48), Mat({ map: tex(tChao, 40), bumpMap: tex(bGrao, 210), bumpScale: 3, roughness: 1, envMapIntensity: 0.5 })); chao.rotation.x = -PI / 2; chao.receiveShadow = true; antes.add(chao);
  serra(780, 90, 12, 0x5f6b45, 0x9a9466, antes); serra(980, 170, 5, 0x56615a, 0x87907a, antes);
  { // árvores: longe da arca e do caminho da fila
    const copa = cesto(), cop2 = cesto(), r = acaso(5);
    copa.por(mt.folha, torno([[0.02, 1], [0.5, 1.4], [1.35, 3], [1.5, 4.6], [1.2, 7.4], [0.6, 10], [0.02, 11.4]], 7), [0, 0, 0]);
    for (const [x, y, z, s] of [[0, 6.6, 0, 3], [1.9, 5.7, 0.8, 2.2], [-1.6, 5.8, -0.8, 2.3]]) cop2.por(mt.folha, new T.SphereGeometry(1, 7, 5), [x, y, z], [r() * 3, r() * 3, 0], [s, s * 0.8, s]);
    const lugares = [], perto = (x, z) => { for (let i = 0; i <= 12; i++) { const p = caminho.getPoint(i / 12); if (Math.hypot(x - p.x, z - p.z) < 26) return true; } return false; };
    for (let i = 0; lugares.length < 1300 && i < 20000; i++) { const a = r() * PI * 2, d = 84 + Math.pow(r(), 0.8) * 560, x = Math.cos(a) * d * 1.25, z = Math.sin(a) * d; if (Math.abs(x) < 195 && z > -62 && z < 130) continue; if (perto(x, z) || (x > 60 && z > 100 && d < 330)) continue; lugares.push([x, z, 0.75 + r() * 0.45, r() > 0.45, r() * 6, r()]); }
    for (const [tipo, geo] of [[true, copa], [false, cop2]]) {
      const eles = lugares.filter((l) => l[3] === tipo), c = new T.Color(), im = repetir(geo.fechar().children[0].geometry, mt.folha, eles, ([x, z, s, , g]) => matriz([x, 0, z], [0, g, 0], [s, s * (tipo ? 1.1 : 1), s]), antes);
      eles.forEach((l, i) => im.setColorAt(i, c.setHSL(0.2 + l[5] * 0.06, 0.3 + l[5] * 0.12, tipo ? 0.12 + l[5] * 0.05 : 0.17 + l[5] * 0.07)));
      repetir(new T.CylinderGeometry(0.18, 0.34, 5, 5, 1, true), mt.tora, eles, ([x, z, s, , g]) => matriz([x, 2.4 * s, z], [0, g, 0], [s, s, s]), antes);
    }
    const tocos = []; for (let i = 0; i < 90; i++) { const x = -190 + r() * 380, z = r() > 0.5 ? 72 + r() * 60 : -40 - r() * 30; if (!perto(x, z)) tocos.push([x, z, 0.5 + r() * 0.6]); }
    repetir(new T.CylinderGeometry(0.8, 1.05, 1.4, 9), mt.tora, tocos, ([x, z, s]) => matriz([x, 0.6 * s, z], [0, x, 0], [s, s, s]), antes);
  }
  { // a obra: toras, tábuas, andaime e a panela de betume
    const c = cesto(), r = acaso(9), pilha = (x, z, g, n, comp, raio) => { const b = matriz([x, 0, z], [0, g, 0]); let y = raio; for (let k = n; k > 0; k--) { for (let i = 0; i < k; i++) c.porM(mt.tora, vara(raio * (0.9 + r() * 0.12), comp + r() * 2, 11), b.clone().multiply(matriz([0, y, (i - (k - 1) / 2) * raio * 2.05], [0, 0, PI / 2]))); y += raio * 1.75; } };
    pilha(-96, 58, 0.12, 5, 24, 0.95); pilha(-64, 66, -0.2, 4, 20, 0.8); pilha(60, 52, 0.1, 5, 26, 0.9); pilha(-150, 60, 0.7, 4, 22, 0.85);
    for (let i = 0; i < 9; i++) c.por(mt.nova, caixa(15, 0.35, 1), [-118 + (i % 2) * 0.6, 0.6 + i * 0.4, 49.5 + (i % 3) * 0.25], [0, 0.05 + (i % 3) * 0.02, 0]);
    for (const x of [-124, -112]) c.por(mt.tora, caixa(0.8, 0.6, 3), [x, 0.3, 49.6]);
    // andaime no canto da arca
    for (let x = -146; x <= -126; x += 6.66) for (const z of [27, 31]) c.por(mt.tora, vara(0.22, 24, 7), [x, 12, z], [0, 0, (r() - 0.5) * 0.015]);
    for (const y of [7.6, 14.8, 21.6]) { for (const z of [27, 31]) c.por(mt.tora, vara(0.17, 23, 7), [-136, y, z], [0, 0, PI / 2]); for (let k = 0; k < 4; k++) c.por(mt.nova, caixa(21.5, 0.2, 0.92), [-136, y + 0.3, 27.4 + k * 1.02]); }
    for (const [x, y0, y1] of [[-128, 0, 8.6], [-143, 7.8, 15.8], [-130, 15, 22.6]]) { const h = y1 - y0; for (const s of [-0.55, 0.55]) c.por(mt.tora, vara(0.12, h * 1.05, 6), [x + s, y0 + h / 2, 32.2], [-0.2, 0, 0]); for (let k = 0.6; k < h; k += 1) c.por(mt.tora, vara(0.08, 1.2, 5), [x, y0 + k, 32.2 - (k - h / 2) * 0.2], [0, 0, PI / 2]); }
    for (let k = 0; k < 11; k++) { const a = k / 11 * PI * 2; c.por(mt.pedra, new T.SphereGeometry(0.62, 7, 5), [-126 + Math.cos(a) * 2, 0.4, 41 + Math.sin(a) * 2], [k, k * 2, 0], [1, 0.8, 0.9]); }
    c.por(mt.ferro, torno([[0, 0.9], [1, 1], [1.6, 1.7], [1.72, 2.5], [1.6, 2.95], [1.76, 3.05], [1.5, 3.0], [1.45, 2.5]], 26), [-126, 0, 41]).por(mt.betume, new T.CylinderGeometry(1.5, 1.5, 0.06, 26), [-126, 2.72, 41]).por(mt.brasa, new T.SphereGeometry(1.2, 10, 6), [-126, 0.2, 41], undefined, [1, 0.5, 1]);
    for (const [x, z] of [[-131, 43.6], [-120.5, 38.4], [-119, 40.2]]) c.por(mt.barro, torno([[0, 0], [0.5, 0], [0.72, 0.8], [0.66, 1.3], [0.56, 1.2], [0, 1.05]], 16), [x, 0, z]).por(mt.betume, new T.CylinderGeometry(0.55, 0.55, 0.05, 16), [x, 1.12, z]);
    boneco(c, mt.tunica, matriz([-129.6, 0, 40.2], [0, 0.6, 0]), 3.7); boneco(c, mt.tunica2, matriz([-138, 8.02, 29.6], [0, PI, 0]), 3.8); boneco(c, mt.tunica, matriz([-131, 15.2, 29.4], [0, PI, 0]), 3.8);
    antes.add(c.fechar());
    chama(-126.9, 0.3, 42.6, 2.2, 0.7, antes); chama(-125, 0.3, 42.8, 1.8, 0.6, antes); fumaca(-126, 3, 41, 26, 3.2, 12, 0.3, 0x5a524c, antes);
  }
  // as oito pessoas: Noé, a mulher, Sem, Cam, Jafé e as três mulheres
  const OITO = [[1, NOSSO.noe, 0], [1, 3.55, 1], [1, 3.9, 0], [1, 3.5, 1], [1, 3.85, 1], [1, 3.5, 0], [1, 3.8, 0], [1, 3.45, 1]];
  const familia = (onde, lugar) => { const c = cesto(); OITO.forEach(([, h, m], i) => { const [x, z, g] = lugar(i); boneco(c, m ? mt.tunica2 : mt.tunica, matriz([x, 0, z], [0, g, 0]), h, undefined, i % 2 ? 0.92 : 1); }); onde.add(c.fechar()); };
  familia(antes, (i) => [DX - 7.5 - (i >> 1) * 2.8 - (i % 2) * 1.1, rz - 2 + (i % 2) * 2.4 + (i >> 1) * 1.3, 1.2 + (i % 3) * 0.3]); contas.pessoas = OITO.length;

  // ================= as águas =================
  const agua = (() => {
    const g = new T.PlaneGeometry(2400, 2400, 200, 200); g.rotateX(-PI / 2);
    const u = { tm: { value: 0 }, forca: { value: 1 }, escuma: { value: 1 } }, m = Mat({ color: 0x2b3f45, roughness: 0.16, metalness: 0, envMapIntensity: 1.1 });
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, u);
      const onda = `uniform float tm, forca; varying vec3 pW;
        float onda(vec2 p){ return forca * (sin(dot(p, vec2(.041, .031)) + tm * .9) * .75 + sin(dot(p, vec2(-.052, .066)) + tm * 1.15) * .5 + sin(dot(p, vec2(.02, -.107)) + tm * 1.4) * .32); }\n`;
      s.vertexShader = onda + s.vertexShader.replace("#include <begin_vertex>", "vec3 transformed = position; transformed.y += onda(position.xz) * smoothstep(1100., 300., length(position.xz)); pW = transformed;");
      s.fragmentShader = onda + `uniform float escuma;
        float h2(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
        float rd(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1., 0.)), f.x), mix(h2(i + vec2(0., 1.)), h2(i + vec2(1., 1.)), f.x), f.y); }
        float marola(vec2 p, float d){ return rd(p * .11 + vec2(tm * .12, tm * .05)) * 2.2 + rd(p * .29 - vec2(tm * .1, -tm * .19)) * .8 / (1. + d * .006) + rd(p * .8 + vec2(-tm * .3, tm * .26)) * .26 / (1. + d * .03) + rd(p * 2.1 + tm * .5) * .09 / (1. + d * .12); }
        ` + s.fragmentShader.replace("#include <normal_fragment_maps>", `
        { vec2 p = pW.xz; float dist = length(vViewPosition), e = max(.12, dist * .0035), k = (.35 + .5 * forca) / (1. + dist * .0025), a = marola(p, dist) * k + onda(p), b = marola(p + vec2(e, 0.), dist) * k + onda(p + vec2(e, 0.)), c = marola(p + vec2(0., e), dist) * k + onda(p + vec2(0., e));
          normal = normalize((viewMatrix * vec4(normalize(vec3((a - b) / e, 1., (a - c) / e)), 0.)).xyz);
          float beira = max(abs(p.x) - ${X.toFixed(1)}, abs(p.y) - ${Z.toFixed(1)}), v1 = 1. - abs(2. * rd(p * .19 + tm * .06) - 1.), v2 = 1. - abs(2. * rd(p * .62 - tm * .1) - 1.), esp = smoothstep(1.28, 1.7, v1 + v2 * .45 + rd(p * 2.3) * .3) * smoothstep(-.2, 1.4, onda(p));
          esp = max(esp * min(1., forca) * .8, smoothstep(3.4 * (.4 + forca), 0., beira + rd(p * .8 + tm * .5) * 3.) * .6);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.72, .77, .78), esp * escuma); roughnessFactor = mix(roughnessFactor, .8, esp * escuma); }`);
    };
    const w = new T.Mesh(g, m); w.receiveShadow = true; w.frustumCulled = false; w.visible = false; espaco.add(w); return { m: w, u };
  })();
  const chuva = (() => { const n = 2600, v = new Float32Array(n * 6), r = acaso(3); for (let i = 0; i < n; i++) { const a = r() * PI * 2, d = 3 + Math.sqrt(r()) * 90, x = Math.cos(a) * d, z = Math.sin(a) * d, y = r() * 120, l = 1.6 + r() * 2.6; v.set([x, y, z, x + l * 0.16, y + l, z + l * 0.05], i * 6); }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(v, 3)); const m = new T.LineBasicMaterial({ color: 0xb9c6cc, transparent: true, opacity: 0, depthWrite: false, fog: false }), a = new T.LineSegments(g, m), b = new T.LineSegments(g, m), gr = new T.Group(); b.position.y = 120; gr.add(a, b); gr.visible = false; a.frustumCulled = b.frustumCulled = false; espaco.add(gr); return { gr, m }; })();

  // ================= Ararate: o monte, o altar =================
  { const n = ruido(256, 91, 6, 4), S = 1500, N = 190, g = new T.PlaneGeometry(S, S, N, N); g.rotateX(-PI / 2);
    const am = (x, z) => { const f = (v) => ((v % 256) + 256) % 256, a = f(x), b = f(z), i = a | 0, j = b | 0, u = a - i, w = b - j, q = (p, r) => n[(r % 256) * 256 + p % 256]; return (q(i, j) * (1 - u) + q(i + 1, j) * u) * (1 - w) + (q(i, j + 1) * (1 - u) + q(i + 1, j + 1) * u) * w; };
    const p = g.attributes.position, cr = new Float32Array(p.count * 3), c = new T.Color(), pedra = new T.Color(0x8c7f6c), verde = new T.Color(0x77794a), claro = new T.Color(0xb9a98a);
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), fora = Math.max(0, Math.hypot(Math.max(0, Math.abs(x) - 176), Math.max(0, Math.abs(z - 30) - 92))), k = Math.min(1, fora / 90), r = am(x * 0.3 + 40, z * 0.3 + 90), r2 = am(x * 1.1, z * 1.1);
      const y = -Math.pow(fora / 26, 1.35) + k * ((r - 0.45) * 130 + (r2 - 0.5) * 22); p.setY(i, y - 0.02); c.copy(verde).lerp(pedra, Math.min(1, k * 0.9 + r2 * 0.5)).lerp(claro, Math.max(0, r2 - 0.45) * 1.3); cr.set([c.r, c.g, c.b], i * 3); }
    g.setAttribute("color", new T.BufferAttribute(cr, 3)); g.computeVertexNormals(); const m = new T.Mesh(g, Mat({ vertexColors: true, roughness: 1, bumpMap: tex(bGrao, 90), bumpScale: 1.2, envMapIntensity: 0.5 })); m.receiveShadow = true; depois.add(m);
    serra(640, 150, 31, 0x7d7264, 0xa79a84, depois, -40); serra(900, 260, 44, 0x7c7f86, 0xa8a69e, depois, -40);
    const a = cesto(), r = acaso(12), ax = -138, az = 100;
    for (let j = 0; j < 4; j++) for (let i = 0; i < 12; i++) { const q = i / 12 * PI * 2 + j * 0.27, R = 2.3 - j * 0.12; a.por(mt.pedra, new T.SphereGeometry(0.8, 7, 5), [ax + Math.cos(q) * R, 0.45 + j * 0.8, az + Math.sin(q) * R * 0.85], [r() * 3, r() * 3, 0], [1 + r() * 0.2, 0.68, 0.85]); }
    a.por(mt.pedra, new T.CylinderGeometry(2.3, 2.5, 3.2, 10), [ax, 1.6, az]); for (let i = 0; i < 7; i++) a.por(mt.tora, vara(0.2, 3.6, 7), [ax + (i % 3 - 1) * 0.6, 3.4 + (i / 3 | 0) * 0.35, az + (i % 2 - 0.5) * 0.8], [0, i % 2 * 1.4, PI / 2]);
    depois.add(a.fechar()); chama(ax, 3.4, az, 4.6, 1, depois); chama(ax - 0.9, 3.4, az + 0.4, 3.2, 0.8, depois); chama(ax + 0.9, 3.4, az - 0.2, 3.4, 0.8, depois); fumaca(ax, 6, az, 46, 5, 18, 0.34, 0xb8b0a6, depois);
    familia(depois, (i) => { const q = -2.5 + i * 0.42; return [ax + Math.cos(q) * 8.5 - 1, az + Math.sin(q) * -7 + 2, Math.atan2(-Math.cos(q), Math.sin(q))]; });
  }
  const soltos = []; { const r = acaso(33), ks = ["ovelha", "ovelha", "gazela", "boi", "jumento", "camelo", "ovelha", "gazela", "elefante", "boi", "leao", "ovelha"]; ks.forEach((k, i) => { const x = -84 + i * 15 + r() * 8, z = 46 + r() * 52 + (i % 2) * 14, g = r() * 6; soltos.push([k, x, 0, z, g], [k, x + 3 + r() * 2, 0, z + (k === "elefante" ? 6 : 2.4), g + r() * 0.8]); }); }
  const gSoltos = rebanho(soltos); gSoltos.visible = false;

  // a pomba e o corvo (Gênesis 8:7–11)
  const ave = (m, s) => { const c = cesto(); c.por(m, braco([[-0.62, 0.02, 0], [-0.2, 0, 0], [0.25, 0.05, 0], [0.5, 0.16, 0]], [0.05, 0.17, 0.19, 0.1], 10, 9)).por(m, esf, [0.56, 0.2, 0], undefined, [0.12, 0.11, 0.105]).por(mt.ferro, new T.CylinderGeometry(0.005, 0.035, 0.16, 6), [0.72, 0.18, 0], [0, 0, -PI / 2 - 0.15]);
    for (let i = -2; i <= 2; i++) c.por(m, esf, [-0.82, 0.02, i * 0.07], [0, i * 0.16, 0], [0.3, 0.015, 0.06]);
    for (const b of [-1, 1]) for (let i = 0; i < 9; i++) { const f = i / 8; c.por(m, esf, [0.04 - f * 0.16, 0.14 + f * 0.72, b * (0.16 + f * 0.52)], [b * -0.95, b * (0.15 + f * 0.3), 0], [0.34 - f * 0.08, 0.016, 0.1]); } const g = c.fechar(); g.scale.setScalar(s); espaco.add(g); return g; };
  const pomba = ave(Mat({ color: 0xf6f1e8, roughness: 0.9 }), 1), corvo = ave(Mat({ color: 0x17161a, roughness: 0.5 }), 1.15);
  { const c = cesto(), v = Mat({ color: 0x6f7f3e, roughness: 0.8 }); c.por(v, tubo([[0.76, 0.15, -0.02], [0.9, 0.08, 0.05], [1.08, 0.1, 0.1]], 0.012, 8, 5)); for (let i = 0; i < 6; i++) c.por(v, esf, [0.84 + i * 0.045, 0.1 + (i % 2 ? 0.05 : -0.04), 0.03 + i * 0.014], [0, 0.4, i % 2 ? 0.7 : -0.7], [0.075, 0.01, 0.026]); pomba.add(c.fechar()); }
  pomba.position.set(jx + 4.6, JY - 0.5, Z + 2.7); pomba.rotation.set(0.1, 3.0, 0.16); pomba.scale.setScalar(1.25); corvo.position.set(jx - 26, JY + 5, Z + 26); corvo.rotation.set(0.2, 0.6, 0);
  const mao = (() => { const c = cesto(); c.por(mt.tunica, braco([[0, -0.3, -1.6], [0.05, 0, -0.4], [0.1, 0.12, 0.35]], [0.36, 0.28, 0.2], 10, 9)).por(Mat({ color: 0xa87c5a, roughness: 0.9 }), braco([[0.1, 0.12, 0.3], [0.14, 0.12, 0.8], [0.2, 0.06, 1.12]], [0.1, 0.085, 0.05], 8, 7)); const g = c.fechar(); g.position.set(jx, JY + 0.28, Z - 0.3); espaco.add(g); return g; })();   // "ele estendeu sua mão"

  // ================= o céu e os quatro momentos =================
  const CEUS = {
    antes: { baixo: [0.72, 0.62, 0.47], meio: [0.42, 0.54, 0.66], alto: [0.13, 0.26, 0.46], luz: [1, 0.76, 0.46], chao: [0.3, 0.27, 0.17], nuvem: 0.8, escuro: 0.66 },
    aguas: { baixo: [0.27, 0.31, 0.32], meio: [0.13, 0.16, 0.18], alto: [0.05, 0.065, 0.08], luz: [0.3, 0.32, 0.32], chao: [0.06, 0.085, 0.095], nuvem: 1, escuro: 0.92, disco: 0 },
    janela: { baixo: [0.86, 0.68, 0.46], meio: [0.46, 0.55, 0.62], alto: [0.16, 0.27, 0.42], luz: [1, 0.72, 0.4], chao: [0.12, 0.17, 0.19], nuvem: 0.66, escuro: 0.2 },
    arco: { baixo: [0.5, 0.52, 0.52], meio: [0.27, 0.34, 0.42], alto: [0.1, 0.17, 0.29], luz: [1, 0.76, 0.45], chao: [0.32, 0.29, 0.2], nuvem: 0.62, escuro: 0.62, arco: 1 },
  };
  const firma = ceu([-0.5, 0.4, 0.75], CEUS, 900), { sol, ar } = luzDeFora(firma.sol, 178, { longe: 330, forca: 3.4, ar: 0.8, arBaixo: 0x8a7a58, vies: 0.12 });
  const TEMPOS = {   // sol, ar, reflexo, exposição, névoa (cor, perto, longe), nível da água, ondas, chuva, porta aberta, cor da água
    antes: { sol: 3.5, ar: 0.8, amb: 0.9, exp: 0.95, nev: 0xa79c84, nP: 260, nL: 1250, y: -9, onda: 0.4, chuva: 0, porta: 1, mar: 0x3a4a44 },
    aguas: { sol: 0.12, ar: 0.9, amb: 1.25, exp: 1.12, nev: 0x646e70, nP: 60, nL: 760, y: M("aguas.a"), onda: 1.5, chuva: 1, porta: 0, mar: 0x243338 },
    janela: { sol: 3, ar: 0.7, amb: 1, exp: 0.98, nev: 0xb9a78a, nP: 200, nL: 1300, y: M("aguas.a"), onda: 0.32, chuva: 0, porta: 0, mar: 0x35505a },
    arco: { sol: 3.7, ar: 0.7, amb: 1, exp: 1, nev: 0x838a8c, nP: 260, nL: 1500, y: -34, onda: 0.3, chuva: 0, porta: 1, mar: 0x35505a },
  };
  espaco.fog = new T.Fog(TEMPOS.antes.nev, 260, 1250);
  const est = { de: "antes", para: "antes", k: 1, porta: 1, passa: 0, corte: 0, quer: 0, dentro: -1 }, corA = new T.Color(), corB = new T.Color();
  const mudar = (n) => { if (n !== est.para) { est.de = est.para; est.para = n; est.k = 0; } };
  const TEMPO_DE = { aguas: "aguas", janela: "janela", arco: "arco" };

  // ================= o que o motor precisa =================
  const gente = pessoa(corpos);
  const S = [X + 40, 1.5, Z + 1.5], campo = [-420, 1.6, Z + 2.5, 420, 260, 420];
  const paradas = {
    visao: { pos: [234, 46, 186], alvo: [22, 3, 20], emPe: [[250, 70, 214], [34, 0, 30]], fov: 46, recuo: 0.3, caixa: [-420, 2, -420, 420, 300, 420], ph: [0.15, 1.5], zoom: [0.35, 1.5] },
    tamanho: { pos: [-226, 13, 92], alvo: [-60, 13, 10], fov: 56, recuo: 0.2, caixa: [-420, 2, -420, 420, 300, 420], ph: [0.2, 1.53], zoom: [0.4, 1.8] },
    madeira: { pos: [-112.5, 7.4, 53], alvo: [-131, 7.6, 30], recuo: 0.3, caixa: campo, ph: [0.4, 1.55], zoom: [0.4, 1.8] },
    porta: { pos: [25, 10.5, 74], alvo: [-1.5, 9.4, 33], fov: 50, recuo: 0.35, caixa: campo, ph: [0.3, 1.55], zoom: [0.4, 1.8] },
    pisos: { pos: [37, 38, 88], alvo: [-9, 11.5, 0], emPe: [[24, 40, 88], [-4, 12, 0]], fov: 48, recuo: 0.12, caixa: campo, ph: [0.2, 1.5], zoom: [0.3, 2.6] },
    aposentos: { pos: [10.5, PY + 5.2, 3.7], alvo: [-6, PY + 1.4, -7.6], fov: 60, recuo: 0, caixa: [-140, PY + 1, -K + 0.8, 140, PY + 8, K - 0.8], ph: [0.9, 1.75], zoom: [0.3, 1.5] },
    aguas: { pos: [208, 27, 116], alvo: [20, 19, 0], emPe: [[232, 34, 120], [30, 16, 0]], fov: 44, recuo: 0.25, caixa: [-420, 19.5, -420, 420, 200, 420], ph: [0.4, 1.55], zoom: [0.4, 1.6] },
    janela: { pos: [jx - 1.6, JY + 1.3, Z + 11.6], alvo: [jx + 2.3, JY - 0.5, Z + 0.6], fov: 46, recuo: 0.3, caixa: [-420, 18.5, Z + 1.6, 420, 120, 420], ph: [0.5, 1.75], zoom: [0.45, 3] },
    arco: { pos: [-178, 11, 139], alvo: [-66, 30, 4], emPe: [[-178, 11, 139], [-84, 40, 20]], fov: 64, recuo: 0.05, caixa: [-420, 4, -300, 420, 200, 420], ph: [0.3, 1.72], zoom: [0.4, 1.4] },
  };
  alvoCaixa("tamanho", [-X, 0, -Z], [-X + 24, A, Z], [-X + 10, A + 4, 0], true);
  alvoCaixa("madeira", [-148, 0, 26], [-112, 24, 53], [-131, 26, 30]);
  alvoCaixa("porta", [DX - 6, 0, Z - 1], [DX + 6, 20, Z + 36], [DX, 21.6, Z + 0.6]);
  alvoCaixa("janela", [jx - 5, TOPO - 6, Z - 1], [jx + 5, TOPO + 0.5, Z + 1], [jx, TOPO + 2.6, Z]);
  alvoCaixa("pisos", [30, 0, -Z], [X, A, Z], [84, A + 3, 0], true);
  alvoCaixa("aposentos", [-30, PY, -Z + 1], [-8, PY + 9, Z - 1], [-20, PY + 4.6, 6]);
  const alcance = (id) => ({ visao: est.quer ? ["tamanho", "pisos", "aposentos"] : ["tamanho", "madeira", "porta", "janela", "pisos"], tamanho: ["madeira", "porta", "janela"], madeira: ["porta", "madeira"], porta: ["porta", "janela", "madeira"], pisos: ["aposentos", "pisos"] })[id] || [];
  const cotas = {
    visao: [[[-X, A + 0.4, Z + 0.5], [X, A + 0.4, Z + 0.5], "arca.c"], [[X + 0.6, A + 0.4, -Z], [X + 0.6, A + 0.4, Z], "arca.l"], [[X + 0.6, 0, Z + 0.6], [X + 0.6, A, Z + 0.6], "arca.a"]],
    tamanho: [[[-X, A + 0.5, Z + 0.4], [X, A + 0.5, Z + 0.4], "arca.c", 0.16], [[-X - 0.6, A + 0.3, -Z], [-X - 0.6, A + 0.3, Z], "arca.l"], [[-X - 0.6, 0, Z + 0.6], [-X - 0.6, A, Z + 0.6], "arca.a"]],
    pisos: [[[-X, A + 0.4, -Z], [X, A + 0.4, -Z], "arca.c"], [[28, 0, Z], [28, A, Z], "arca.a", 0.8]],
    aguas: [[[X + 0.8, 0, Z + 0.8], [X + 0.8, A, Z + 0.8], "arca.a", 0.86]],
    janela: [[[jx + jl + 0.5, JY, Z + 0.1], [jx + jl + 0.5, JY + JA, Z + 0.1], "janela.a"]],
  };
  const lugarPessoa = { visao: [X + 8, Z + 6, 0.6], tamanho: [-X - 4, Z + 5, 1.2], madeira: [-119, 46, 0.4], porta: [9.5, 62, 1] };

  const bt = document.getElementById("btCena"), abrirArca = (sim) => { est.quer = sim ? 1 : 0; if (bt) bt.querySelector("span").textContent = sim ? "Fechar a arca" : "Abrir a arca"; mundo.avisar?.(); };
  bt?.addEventListener("click", () => abrirArca(!est.quer));
  const valor = (n, k) => mist(TEMPOS[est.de][n], TEMPOS[est.para][n], k);

  const mundo = {
    perto: 0.3, longe: 2100,
    zonas: ["fora", "dentro"], paradas, alvos, alcance, cotas, lugarPessoa, pessoa: gente, corpos, contas, NOSSO,
    portais: [{ ponto: [DX, PY + 4.6, Z + 1], dentro: [0, 0, -1], raio: 46, abrir: (k) => { est.passa = k; } }],
    andar: {   // anda-se no campo, pela rampa e no corredor do segundo piso
      caixa: [-172, -58, 172, 118], corte: PY + 3.9, fundo: -2, semente: [DX + 20, 70], inicio: [DX + 9, 80],
      muro: [[-X, -K - 0.4, X, -K + 0.4], [-X, K - 0.4, DX - 5, K + 0.4], [DX + 5, K - 0.4, X, K + 0.4], [DX - 5.4, K, DX - 4.8, Z], [DX + 4.8, K, DX + 5.4, Z]],
      passagem: [[DX - DL + 0.8, Z - 1.6, DX + DL - 0.8, Z + 1.4, PY]], pode: (id) => !TEMPO_DE[id], mira: () => est.quer ? [PY, -X + 1, -Z + 1, X - 1, Z - 1] : null,
      zona: (x, z) => Math.abs(x) < X && Math.abs(z) < Z ? "dentro" : "fora", entrar: () => abrirArca(false),
      perto: { porta: [DX + 3, Z + 34, 30], madeira: [-131, 48, 24], tamanho: [158, 30, 40], aposentos: [DX - 14, 0, 300] },
      arrumar() { const v = [gDentro.visible, gFila.visible]; gDentro.visible = gFila.visible = true; return () => { [gDentro.visible, gFila.visible] = v; }; },
    },
    mexendo: () => est.k < 1 || est.corte !== est.quer,
    aoChegar(id) {
      if (id !== "pisos" && est.id === "pisos" && id !== "visao") abrirArca(false);
      if (id === "pisos") abrirArca(true); else if (!["visao", "tamanho", "porta"].includes(id)) abrirArca(false);
      est.id = id; mudar(TEMPO_DE[id] || "antes"); if (bt) bt.hidden = !["visao", "tamanho", "porta", "pisos"].includes(id);
      gente.position.y = 0;
    },
    quadro(t, dt, camera) {
      const p = camera.position; firma.seguir(camera, t); arder(t);
      const abriu = est.corte; est.corte = calmo ? est.quer : T.MathUtils.clamp(est.corte + Math.sign(est.quer - est.corte) * dt * 0.8, Math.min(est.quer, est.corte), Math.max(est.quer, est.corte));
      if (abriu !== est.corte || est.k === 0) { const k = est.corte; plano.normal.x = -1; plano.constant = X + 1 - k * k * (3 - 2 * k) * (C + 2); for (const [f] of folhas) f.visible = k < 0.5; tampa.visible = k < 0.6; desenhista.shadowMap.needsUpdate = true; }
      const dentro = est.corte < 0.5 && Math.abs(p.x) < X && Math.abs(p.z) < Z - 0.5 && p.y < A;
      if (est.k < 1 || est.pronto === undefined) {
        est.pronto = 1; est.k = calmo ? 1 : Math.min(1, est.k + dt / 3.6); const k = est.k * est.k * (3 - 2 * est.k), a = TEMPOS[est.de], b = TEMPOS[est.para];
        firma.misturar(est.de, est.para, k); sol.intensity = valor("sol", k); ar.intensity = valor("ar", k);
        espaco.fog.color.copy(corA.set(a.nev)).lerp(corB.set(b.nev), k); espaco.fog.near = valor("nP", k); espaco.fog.far = valor("nL", k);
        const y = valor("y", k); agua.m.position.y = y; agua.m.visible = y > -8.5 && (est.de !== "antes" || est.para !== "arco") || est.para === "arco"; agua.u.forca.value = valor("onda", k); agua.m.material.color.copy(corA.set(a.mar)).lerp(corB.set(b.mar), k);
        chuva.m.opacity = 0.34 * valor("chuva", k); chuva.gr.visible = chuva.m.opacity > 0.01;
        const era = antes.visible + depois.visible * 2, noAntes = est.para === "antes" ? est.de !== "arco" || k > 0.5 : est.de === "antes" && k < (est.para === "arco" ? 0.5 : 0.97), noArco = est.para === "arco" ? est.de !== "antes" || k >= 0.5 : est.de === "arco" && k < 0.5;
        antes.visible = noAntes; depois.visible = noArco; gRampa.visible = noAntes && y < 2 || noArco; gSoltos.visible = noArco;
        pomba.visible = corvo.visible = mao.visible = est.para === "janela"; tampa.rotation.x = est.para === "janela" || est.para === "arco" ? -1.25 * k : est.de === "janela" || est.de === "arco" ? -1.25 * (1 - k) : 0;
        if (era !== antes.visible + depois.visible * 2 || est.k === 1) desenhista.shadowMap.needsUpdate = true;
        est.dentro = -1;
      }
      const quer = Math.max(valor("porta", est.k), est.passa); if (quer !== est.porta) { est.porta = quer; desenhista.shadowMap.needsUpdate = true; }
      for (const [f, s] of folhas) f.rotation.y = s * est.porta * 1.92;
      const cheia = dentro || est.quer > 0 || est.corte > 0; gDentro.visible = luzesDentro.visible = cheia; gFila.visible = !cheia && antes.visible && est.para === "antes";
      if (est.cheia !== cheia) { est.cheia = cheia; desenhista.shadowMap.needsUpdate = true; }
      const q = dentro ? 1 : 0;
      if (est.dentro !== q) { est.dentro = q; const a = TEMPOS[est.para]; espaco.environment = firma.ambiente(est.k > 0.5 ? est.para : est.de); espaco.environmentIntensity = dentro ? 0.3 : a.amb; ar.intensity = dentro ? 0.3 : a.ar; desenhista.toneMappingExposure = dentro ? 1.25 : a.exp; }
      const tr = calmo ? 0 : Math.sin(t * 9.1) * 0.05 + Math.sin(t * 23.7) * 0.035; l1.intensity = dentro ? 62 * (1 + tr) : est.corte * 60; l2.intensity = dentro ? 62 * (1 - tr) : est.corte * 60;
      // a pé, as lamparinas acesas são as do trecho em que a pessoa está
      if (mundo.aPe && dentro) { const f = camera.matrixWorld.elements[8]; l1.position.x = camera.position.x; l2.position.x = camera.position.x - f * 28; } else { l1.position.x = 10; l2.position.x = -18; }
      if (agua.m.visible) agua.u.tm.value = calmo ? 4 : t;
      if (chuva.gr.visible) { chuva.gr.position.set(p.x, p.y - 60 - (calmo ? 0 : (t * 95) % 120), p.z); }
      if (pomba.visible && !calmo) { pomba.position.y = JY - 0.5 + Math.sin(t * 1.3) * 0.22; corvo.position.x = jx - 26 + Math.sin(t * 0.3) * 7; corvo.position.y = JY + 5 + Math.sin(t * 0.7) * 1.2; }
    },
  };
  abrirArca(false);
  return mundo;
}
