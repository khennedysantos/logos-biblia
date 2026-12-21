/* Desenhos à mão do vídeo de Natal (Sermão 38 de Gregório de Nazianzo), feitos com o motor de desenho da Animation
   Studio (window.G: traço que "ferve" como animação feita à mão, aquarela e papel; veja motorDesenho() no comum.cjs).
   Cada desenho é window.DES[nome](g, t, p): g = contexto do canvas 1080×1920, t = segundos do áudio original,
   p = os instantes (e o que mais o cenas.cjs mandar no data-p). Nada de figura de Cristo: só lugares, coisas e símbolos. */
(() => {
  const S = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(1 - x, 3));
  const K = (t, t0, d = 1) => S((t - t0) / d);
  const H = (...xs) => U.hash(...xs);
  const TINTA = "#3B2B22", OURO = "#D4AE6A", OURO2 = "#F2D9A6", CREME = "#F4EFE4", VINHO = "#8C2D23", BARRO = "#B7693F";

  const estilo = (n) => { if (G.styleName !== n) G.setStyle(n); };
  // o começo de uma linha: a fração k do comprimento dela
  const corta = (pts, k) => {
    if (k >= 1) return pts;
    if (k <= 0 || pts.length < 2) return [];
    const L = [0];
    for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const alvo = L[L.length - 1] * k, out = [pts[0]];
    for (let i = 1; i < pts.length; i++) {
      if (L[i] <= alvo) { out.push(pts[i]); continue; }
      const f = (alvo - L[i - 1]) / (L[i] - L[i - 1] || 1);
      out.push([pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f]);
      break;
    }
    return out;
  };
  const linha = (g, pts, k = 1, o = {}) => {
    estilo("paper");
    const p = corta(pts, k);
    if (p.length > 1) G.line(g, p, Object.assign({ color: TINTA, lw: 4, step: 12, amp: 1.1 }, o));
  };
  const mancha = (g, pts, cor, a = 1, seed = 3) => { estilo("watercolor"); if (a > 0) G.shape(g, pts, { fill: cor, stroke: null, seed, alpha: a }); };
  const cheio = (g, pts, cor, a = 1) => {
    g.save(); g.globalAlpha *= a; g.fillStyle = cor; g.beginPath();
    pts.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); g.fill(); g.restore();
  };
  const elipse = (cx, cy, rx, ry = rx, n = 40, a0 = 0, a1 = Math.PI * 2) =>
    Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
  // curva suave pelos pontos (Catmull-Rom)
  const curva = (pts, n = 10) => {
    const out = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      for (let k = 0; k < n; k++) {
        const s = k / n, s2 = s * s, s3 = s2 * s;
        out.push([0, 1].map((j) => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * s + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * s2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * s3)));
      }
    }
    out.push(pts[pts.length - 1]);
    return out;
  };
  const brilho = (g, x, y, r, cor = "242,217,166", a = 1) => {
    if (a <= 0) return;
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, `rgba(${cor},${0.55 * a})`); gr.addColorStop(1, `rgba(${cor},0)`);
    g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r);
  };
  const texto = (g, s, x, y, { font = '600 44px "Cormorant Garamond"', cor = TINTA, al = "left", a = 1 } = {}) => {
    if (a <= 0) return;
    g.save(); g.globalAlpha *= a; g.font = font; g.fillStyle = cor; g.textAlign = al; g.fillText(s, x, y); g.restore();
  };
  const ceuEstrelado = (g, t, t0, n, a = 1, y1 = 1100) => {
    for (let i = 0; i < n; i++) {
      const ti = t0 + H(i, 9) * 2.2, k = K(t, ti, 0.8) * a;
      if (k <= 0) continue;
      const x = 60 + H(i, 1) * 960, y = 140 + H(i, 2) * (y1 - 140), r = 1.4 + H(i, 3) * 2.6, tw = 0.55 + 0.45 * Math.sin(t * (1.5 + H(i, 4) * 2.5) + i);
      brilho(g, x, y, r * 7, "247,227,181", k * tw);
      g.fillStyle = `rgba(255,246,224,${k * tw})`; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    }
  };
  const ovelha = (g, x, y, s = 1, { cor = "#F7F1E3", tinta = TINTA, seed = 1, a = 1 } = {}) => {
    if (a <= 0) return;
    g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(s, s);
    estilo("paper");
    for (const [lx, ly] of [[-26, 18], [-10, 22], [14, 22], [30, 18]]) G.line(g, [[lx, ly], [lx, ly + 34]], { color: tinta, lw: 5, amp: 0.6, seed: seed + lx });
    const corpo = [];
    for (let i = 0; i < 14; i++) { const a2 = (i / 14) * Math.PI * 2, r = 1 + 0.16 * Math.sin(i * 2.7 + seed); corpo.push([Math.cos(a2) * 48 * r, Math.sin(a2) * 30 * r]); }
    G.shape(g, curva(corpo.concat([corpo[0]]), 4), { fill: cor, stroke: tinta, lw: 3, seed, amp: 1 });
    G.shape(g, elipse(52, -10, 15, 11, 18), { fill: "#3A302A", stroke: tinta, lw: 2.5, seed: seed + 2 });
    g.restore();
  };

  const DES = {};

  // ——— papel por cima das cenas claras (multiplica, no CSS)
  DES.papel = (g) => { g.drawImage(G.paperTex, 0, 0); };

  // ——— 0. o mapa: o mar, a terra em aquarela, o litoral a nanquim que se desenha, Constantinopla
  DES.mapa = (g, t, p) => {
    const M = window.MAPA;
    g.fillStyle = "#D3DCD6"; g.fillRect(0, 0, 1080, 1920);
    const a = K(t, p.t0, 1.4);
    for (const pol of M.terra) mancha(g, pol, "#EBDFC4", a, 5);
    const k = K(t, p.t0 + 0.1, 2.6);
    for (const l of M.costa) linha(g, l, k, { color: "#5C4836", lw: 2.6, step: 8, amp: 0.8 });
    for (const l of M.rios) linha(g, l, k, { color: "#7C98A0", lw: 1.6, step: 8, amp: 0.5, alpha: 0.7 });
    // ondinhas no mar
    M.ondas.forEach(([x, y], i) => linha(g, curva([[x, y], [x + 16, y - 8], [x + 32, y], [x + 48, y - 8]], 5), K(t, p.t0 + 1 + i * 0.12, 0.8), { color: "#7E949A", lw: 2, amp: 0.6, seed: 40 + i }));
    if (p.cart) G.tornPaper(g, 110, 236, 860, 290, { fill: "#FBF6EA", seed: 4, tear: 5 });
    const [cx, cy] = M.pontos.constantinopla, kc = K(t, p.tc, 0.8);
    if (kc > 0) {
      const f = ((t - p.tc) % 1.8) / 1.8;
      g.save(); g.strokeStyle = `rgba(140,45,35,${0.6 * (1 - f) * kc})`; g.lineWidth = 4; g.beginPath(); g.arc(cx, cy, 18 + 70 * f, 0, 7); g.stroke(); g.restore();
      brilho(g, cx, cy, 90, "212,174,106", kc);
      estilo("paper"); G.star(g, cx, cy, 26 * kc, { fill: OURO, lw: 3 });
      texto(g, "Constantinopla", cx + 40, cy + 14, { font: '600 54px "Cormorant Garamond"', cor: VINHO, a: kc });
      texto(g, "hoje, Istambul", cx + 42, cy + 58, { font: '500 28px Inter', cor: "#6D5E4C", a: K(t, p.tc + 0.6, 0.8) });
    }
  };

  // ——— 1. Constantinopla em 380: muralha, basílicas (sem cúpulas: a Santa Sofia de cúpula é de 537), a coluna de Constantino e o mar
  const CIDADE = (() => {
    const B = 1190, pecas = [];
    const basilica = (x, w, h) => [[x, B], [x, B - h], [x + w / 2, B - h - w * 0.26], [x + w, B - h], [x + w, B]];
    const torre = (x, w, h) => { const p = [[x, B], [x, B - h]]; for (let i = 0; i < 5; i++) { const a = x + (w * i) / 5, b = x + (w * (i + 1)) / 5; p.push(i % 2 ? [a, B - h] : [a, B - h - 16], i % 2 ? [b, B - h] : [b, B - h - 16]); } p.push([x + w, B - h], [x + w, B]); return p; };
    pecas.push({ p: curva([[40, B - 120], [220, B - 230], [420, B - 180], [640, B - 260], [860, B - 190], [1040, B - 230]], 12), aberta: true, fundo: true });
    pecas.push({ p: torre(70, 64, 170), cor: "#D9C7A7" });
    pecas.push({ p: basilica(150, 170, 120), cor: "#E3D0AE", cruz: [235, B - 120 - 170 * 0.26] });
    pecas.push({ p: basilica(340, 120, 170), cor: "#D7BE97", cruz: [400, B - 170 - 120 * 0.26] });
    pecas.push({ p: [[488, B], [488, B - 360], [482, B - 360], [482, B - 378], [524, B - 378], [524, B - 360], [518, B - 360], [518, B]], cor: "#CDB58F", estatua: [503, B - 378] });
    pecas.push({ p: basilica(560, 210, 140), cor: "#E3D0AE", cruz: [665, B - 140 - 210 * 0.26] });
    pecas.push({ p: torre(790, 60, 190), cor: "#D9C7A7" });
    pecas.push({ p: basilica(870, 150, 110), cor: "#D7BE97", cruz: [945, B - 110 - 150 * 0.26] });
    const muro = [[40, B + 4], [40, B - 64]];
    for (let x = 40, i = 0; x < 1040; x += 30, i++) muro.push(i % 2 ? [x, B - 64] : [x, B - 82], i % 2 ? [x + 30, B - 64] : [x + 30, B - 82]);
    muro.push([1040, B - 64], [1040, B + 4]);
    return { B, pecas, muro };
  })();
  DES.cidade = (g, t, p) => {
    const C = CIDADE;
    CIDADE.pecas.forEach((q, i) => {
      const t0 = p.t0 + (q.fundo ? 0 : 0.25 + i * 0.22), k = K(t, t0, 1.1);
      if (q.fundo) { linha(g, q.p, k, { color: "#8C7A63", lw: 2.5, seed: 70 }); return; }
      mancha(g, q.p, q.cor, K(t, t0 + 0.7, 0.8), 10 + i);
      linha(g, q.p.concat([q.p[0]]), k, { lw: 3.6, seed: 20 + i });
      if (q.cruz && k >= 1) { const [x, y] = q.cruz, kk = K(t, t0 + 1, 0.5); linha(g, [[x, y], [x, y - 40]], kk, { lw: 3 }); linha(g, [[x - 13, y - 27], [x + 13, y - 27]], kk, { lw: 3 }); }
      if (q.estatua && k >= 1) { const [x, y] = q.estatua; G.shape(g, elipse(x, y - 16, 9, 16, 16), { fill: "#BDA37B", stroke: TINTA, lw: 2.5, seed: 4 }); }
      // janelas
      if (!q.estatua && k >= 1) for (let j = 0; j < 3; j++) { const xs = q.p.map((v) => v[0]), x0 = Math.min(...xs), x1 = Math.max(...xs), wx = x0 + ((x1 - x0) * (j + 1)) / 4; linha(g, [[wx, C.B - 50], [wx, C.B - 22]], K(t, t0 + 1.1, 0.4), { lw: 6, color: "#5A4636", seed: 90 + i * 3 + j }); }
    });
    const km = K(t, p.t0 + 2.2, 1.6);
    mancha(g, C.muro, "#E9DCC0", km, 31);
    linha(g, C.muro, km, { lw: 3.6, seed: 33 });
    // o mar (Bósforo e Corno de Ouro)
    for (let i = 0; i < 7; i++) {
      const y = C.B + 40 + i * 34, x0 = 60 + H(i, 3) * 160, x1 = 1020 - H(i, 4) * 160, pts = [];
      for (let x = x0; x <= x1; x += 24) pts.push([x, y + Math.sin(x / 26 + i) * 5]);
      linha(g, pts, K(t, p.t0 + 1.4 + i * 0.12, 1.2), { color: "#6F8C94", lw: 2.2, seed: 60 + i });
    }
  };

  // ——— 2. Gregório no púlpito, à luz das velas (silhueta: sem rosto)
  DES.pulpito = (g, t, p) => {
    const a = K(t, p.t0, 1.2), fl = (i) => 1 + 0.08 * Math.sin(t * 9 + i * 2) + 0.05 * Math.sin(t * 23 + i);
    for (const [x, i] of [[250, 0], [830, 1]]) brilho(g, x, 900, 420 * fl(i), "255,190,110", 0.55 * a);
    brilho(g, 540, 980, 560, "212,174,106", 0.35 * a);
    // a pessoa
    const corpo = curva([[430, 1110], [436, 990], [470, 930], [540, 912], [610, 930], [644, 990], [650, 1110]], 6);
    const ouro = (x) => `rgba(212,174,106,${x * a})`;
    estilo("paper");
    G.shape(g, corpo.concat([[430, 1110]]), { fill: `rgba(26,21,18,${a})`, stroke: ouro(0.75), lw: 3.4, seed: 7 });
    G.shape(g, elipse(540, 852, 46, 54, 26), { fill: `rgba(26,21,18,${a})`, stroke: ouro(0.75), lw: 3.2, seed: 8 });
    // a barba
    G.shape(g, curva([[504, 870], [520, 930], [540, 948], [560, 930], [576, 870]], 5), { fill: `rgba(26,21,18,${a})`, stroke: ouro(0.5), lw: 2, seed: 9, closed: false });
    // o braço que se levanta para pregar: a manga da túnica, mais larga no ombro
    const k = K(t, p.t0 + 0.4, 1.6), sx = 604, sy = 954, hx = 650 + 72 * k, hy = 1046 - 256 * k;
    const dx = hx - sx, dy = hy - sy, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
    const manga = [[sx + nx * 36, sy + ny * 36], [hx + nx * 24, hy + ny * 24], [hx - nx * 24, hy - ny * 24], [sx - nx * 36, sy - ny * 36]];
    cheio(g, manga, "#1A1512", a);
    linha(g, manga.concat([manga[0]]), 1, { color: ouro(0.75), lw: 3, seed: 5, amp: 0.7 });
    G.shape(g, elipse(hx + (dx / L) * 20, hy + (dy / L) * 20, 15, 19, 14), { fill: "#1A1512", stroke: ouro(0.7), lw: 2.5, seed: 11 });
    // o ambão (a estante de pedra), com uma cruz em relevo, e o livro aberto
    const amb = [[392, 1330], [408, 1094], [672, 1094], [688, 1330], [392, 1330]];
    cheio(g, amb, "#3A2E24", a);
    g.save(); g.beginPath(); amb.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.clip();
    for (let i = 0; i < 26; i++) linha(g, [[300 + i * 18, 1330], [440 + i * 18, 1094]], 1, { color: ouro(0.1), lw: 1.6, seed: 120 + i, amp: 0.5 });
    g.restore();
    linha(g, amb, 1, { color: ouro(0.85), lw: 3.4, seed: 12 });
    linha(g, [[404, 1134], [676, 1134]], 1, { color: ouro(0.55), lw: 2.4, seed: 15 });
    linha(g, [[540, 1172], [540, 1296]], 1, { color: ouro(0.7), lw: 4, seed: 16 });
    linha(g, [[504, 1212], [576, 1212]], 1, { color: ouro(0.7), lw: 4, seed: 17 });
    for (const pg of [[[422, 1100], [432, 1076], [537, 1064], [537, 1096]], [[658, 1100], [648, 1076], [543, 1064], [543, 1096]]]) {
      cheio(g, pg, "#F4EFE4", 0.92 * a);
      linha(g, pg.concat([pg[0]]), 1, { color: ouro(1), lw: 2, seed: 13 + pg[0][0] });
    }
    // degraus e chão
    linha(g, [[300, 1330], [780, 1330]], K(t, p.t0, 1), { color: OURO, lw: 3, alpha: a });
    linha(g, [[330, 1370], [750, 1370]], K(t, p.t0 + 0.2, 1), { color: OURO, lw: 2.4, alpha: 0.6 * a });
    // velas
    for (const [x, i] of [[250, 0], [830, 1]]) {
      linha(g, [[x, 1330], [x, 980]], K(t, p.t0 + 0.4, 1), { color: OURO, lw: 5, alpha: a, seed: 50 + i });
      linha(g, [[x - 46, 1330], [x, 1290], [x + 46, 1330]], K(t, p.t0 + 0.4, 1), { color: OURO, lw: 4, alpha: a, seed: 52 + i });
      G.shape(g, [[x - 14, 980], [x - 14, 920], [x + 14, 920], [x + 14, 980]], { fill: `rgba(244,239,228,${a})`, stroke: `rgba(212,174,106,${a})`, lw: 2, seed: 54 + i });
      const f = fl(i), ch = [[x, 918], [x - 12 * f, 896], [x - 5, 868 - 14 * f], [x + 2 * Math.sin(t * 7 + i), 846 - 18 * f], [x + 7, 870 - 12 * f], [x + 12 * f, 896]];
      cheio(g, curva(ch.concat([[x, 918]]), 4), "#FFD98A", a);
      cheio(g, curva([[x, 914], [x - 5, 898], [x, 878], [x + 5, 898], [x, 914]], 3), "#FFF6DA", a);
      brilho(g, x, 880, 120 * f, "255,214,140", a);
    }
  };

  // ——— 5. as trevas passam: a luz que nasce no meio, com raios
  DES.luz = (g, t, p) => {
    const k = K(t, p.t1, 2.4);
    if (k <= 0) return;
    brilho(g, 540, 620, 200 + 900 * k, "242,217,166", 0.9 * k);
    brilho(g, 540, 620, 120 + 240 * k, "255,246,224", k);
    estilo("paper");
    g.save(); g.globalAlpha = 0.22 * k;
    G.rays(g, 540, 620, { n: 28, r0: 90, r1: 420 + 900 * k, color: OURO2, lw: 5, spin: t * 0.05, seed: 3 });
    g.restore();
  };

  // ——— 11. feitos do mesmo barro: duas figuras iguais de barro, uma com a tigela cheia e a outra com a vazia
  DES.barro = (g, t, p) => {
    const fig = (cx, t0, cheia, seed) => {
      const a = K(t, t0, 0.9), base = 1300;
      if (a <= 0) return;
      g.save(); g.globalAlpha = a; g.translate(0, (1 - a) * 30);
      const corpo = curva([[cx - 130, base], [cx - 112, base - 190], [cx - 70, base - 262], [cx, base - 276], [cx + 70, base - 262], [cx + 112, base - 190], [cx + 130, base]], 6);
      mancha(g, corpo.concat([[cx - 130, base]]), BARRO, 1, seed);
      linha(g, corpo.concat([[cx - 130, base]]), K(t, t0, 1.2), { lw: 3.6, seed });
      const cab = elipse(cx, base - 350, 62, 68, 30);
      mancha(g, cab, BARRO, 1, seed + 1);
      linha(g, cab, K(t, t0, 1.2), { lw: 3.6, seed: seed + 1 });
      // marcas de dedo no barro
      for (let i = 0; i < 4; i++) linha(g, [[cx - 60 + i * 34, base - 120 - (i % 2) * 40], [cx - 46 + i * 34, base - 96 - (i % 2) * 40]], 1, { color: "rgba(90,50,30,.45)", lw: 2.4, seed: seed + 10 + i });
      // a tigela
      const tg = elipse(cx, base - 150, 96, 46, 20, 0, Math.PI);
      const bowl = [[cx - 96, base - 150]].concat(tg).concat([[cx - 96, base - 150]]);
      mancha(g, bowl, "#C9A27A", 1, seed + 3);
      linha(g, bowl, 1, { lw: 3.4, seed: seed + 3 });
      if (cheia) {
        for (let i = 0; i < 4; i++) { const pao = elipse(cx - 54 + i * 36, base - 160 - (i % 2) * 14, 30, 20, 16); mancha(g, pao, "#D9A35E", 1, seed + 20 + i); linha(g, pao, 1, { lw: 2.6, seed: seed + 20 + i }); }
        linha(g, curva([[cx + 60, base - 210], [cx + 76, base - 244], [cx + 64, base - 276]], 5), K(t, t0 + 0.6, 1), { color: "rgba(120,100,80,.5)", lw: 2.4, seed: seed + 30 });
      }
      g.restore();
    };
    fig(300, p.ta, true, 3);
    fig(780, p.tb, false, 9);
    const kf = K(t, p.tf, 0.8);
    if (kf > 0) { brilho(g, 780, 1150, 220, "140,45,35", 0.5 * kf); linha(g, elipse(780, 1145, 140, 80, 40), kf, { color: VINHO, lw: 4, seed: 77 }); }
  };

  // ——— 13. os modos de Deus corrigir o homem: a lei, os profetas, as bênçãos e os castigos; e a doença que piorava
  DES.icones = (g, t, p) => {
    const L = p.l;
    g.save(); g.translate(0, -80); // os quatro desenhos um pouco acima, para a linha que cai caber antes da legenda
    // a lei: as duas tábuas
    const tab = (x0) => curva([[x0, 900], [x0, 720], [x0 + 6, 690], [x0 + 45, 676], [x0 + 84, 690], [x0 + 90, 720], [x0 + 90, 900]], 4).concat([[x0, 900]]);
    [[208, 0], [300, 1]].forEach(([x0, i]) => {
      const k = K(t, L[0] + i * 0.2, 0.9);
      mancha(g, tab(x0), "#D8CBB1", k, 40 + i); linha(g, tab(x0), k, { lw: 3.6, seed: 40 + i });
      for (let j = 0; j < 4; j++) linha(g, [[x0 + 18, 744 + j * 34], [x0 + 72, 744 + j * 34]], K(t, L[0] + 0.6 + j * 0.08, 0.4), { lw: 2.4, seed: 44 + i * 5 + j, color: "#6D5E4C" });
    });
    // os profetas: um rolo
    { const k = K(t, L[1], 0.9), ret = [[640, 726], [920, 726], [920, 862], [640, 862], [640, 726]];
      mancha(g, ret, "#EADBBE", k, 50); linha(g, ret, k, { lw: 3.4, seed: 50 });
      for (const x of [640, 920]) { const ro = elipse(x, 794, 22, 84, 24); mancha(g, ro, "#D3BE98", k, 51 + x); linha(g, ro, k, { lw: 3.4, seed: 51 + x }); }
      for (let j = 0; j < 4; j++) linha(g, [[680, 756 + j * 26], [880 - (j % 2) * 50, 756 + j * 26]], K(t, L[1] + 0.5 + j * 0.08, 0.4), { lw: 2.2, color: "#6D5E4C", seed: 55 + j }); }
    // as bênçãos: um feixe de trigo
    { const k = K(t, L[2], 0.9);
      for (let i = 0; i < 7; i++) {
        const tx = 254 + i * 15, ty = 1010 + Math.abs(i - 3) * 14;
        linha(g, curva([[300, 1240], [298 + (tx - 300) * 0.4, 1140], [tx, ty]], 6), k, { color: "#8F6E35", lw: 3, seed: 60 + i });
        if (k >= 1) for (let j = 0; j < 4; j++) { const gr = elipse(tx + (j % 2 ? 7 : -7), ty + 10 + j * 13, 6, 11, 10); mancha(g, gr, "#D4AE6A", K(t, L[2] + 0.8 + i * 0.03, 0.4), 70 + i * 4 + j); }
      }
      linha(g, [[276, 1150], [324, 1150]], K(t, L[2] + 0.7, 0.3), { color: VINHO, lw: 6, seed: 69 }); }
    // os castigos: nuvem e raio
    { const k = K(t, L[3], 0.9), nv = curva([[690, 1080], [700, 1040], [740, 1030], [770, 996], [820, 1004], [850, 1040], [880, 1050], [874, 1086], [690, 1086]], 5);
      mancha(g, nv, "#B9BCB8", k, 80); linha(g, nv, k, { lw: 3.4, seed: 80 });
      const r = [[790, 1090], [764, 1150], [794, 1150], [762, 1236]];
      linha(g, r, K(t, L[3] + 0.5, 0.4), { color: "#B8860B", lw: 7, seed: 81 }); brilho(g, 776, 1160, 120, "242,217,166", K(t, L[3] + 0.5, 0.4) * (0.6 + 0.4 * Math.sin(t * 13))); }
    g.restore();
    // a doença só piorava: a linha que cai
    const kd = K(t, p.td, 1.6);
    if (kd > 0) {
      const pts = []; for (let i = 0; i <= 16; i++) pts.push([110 + i * 54, 1262 + i * 5 + (i % 2 ? 22 : -8) + i * i * 0.12]);
      linha(g, pts, kd, { color: VINHO, lw: 5, seed: 90, amp: 0.8 });
      if (kd >= 1) { const [x, y] = pts[pts.length - 1]; linha(g, [[x - 26, y - 14], [x, y], [x - 6, y - 30]], 1, { color: VINHO, lw: 5, seed: 91 }); }
    }
  };

  // ——— 16. a imagem: uma medalha "εἰκών" que racha e é restaurada
  DES.selo = (g, t, p) => {
    const a = K(t, p.t0, 1), q = K(t, p.tq, 0.9), r = K(t, p.tr, 1.4), cx = 540, cy = 900;
    if (a <= 0) return;
    g.save(); g.globalAlpha = a; g.translate(cx, cy); g.scale(0.85 + 0.15 * a, 0.85 + 0.15 * a); g.translate(-cx, -cy);
    const cinza = q * (1 - r);
    brilho(g, cx, cy, 460, "212,174,106", 0.5 + 0.5 * r - 0.5 * cinza);
    const cor = cinza > 0.5 ? "#B8B1A5" : "#E2C27E";
    mancha(g, elipse(cx, cy, 250, 250, 60), cor, 1, 3);
    linha(g, elipse(cx, cy, 250, 250, 60), 1, { lw: 4.4, seed: 4 });
    linha(g, elipse(cx, cy, 206, 206, 60), 1, { lw: 2.6, seed: 5 });
    // letras em volta
    const s = "À IMAGEM DE DEUS  ·  GÊNESIS 1:27  ·  ";
    g.save(); g.font = '600 30px Inter'; g.fillStyle = cinza > 0.5 ? "#6E675C" : "#6B4A1E"; g.textAlign = "center";
    for (let i = 0; i < s.length; i++) { const ang = -Math.PI / 2 + (i / s.length) * Math.PI * 2; g.save(); g.translate(cx + Math.cos(ang) * 228, cy + Math.sin(ang) * 228); g.rotate(ang + Math.PI / 2); g.fillText(s[i], 0, 10); g.restore(); }
    g.restore();
    texto(g, "εἰκών", cx, cy + 34, { font: '400 128px Cardo', cor: cinza > 0.5 ? "#6E675C" : VINHO, al: "center" });
    texto(g, "imagem", cx, cy + 100, { font: '600 30px Inter', cor: "#6B4A1E", al: "center", a: 0.8 });
    // as rachaduras
    const rach = [[[cx - 40, cy - 250], [cx - 10, cy - 150], [cx - 50, cy - 60], [cx + 10, cy + 30], [cx - 20, cy + 140], [cx + 30, cy + 250]],
      [[cx - 50, cy - 60], [cx - 150, cy - 20], [cx - 240, cy + 40]], [[cx + 10, cy + 30], [cx + 130, cy + 60], [cx + 220, cy + 140]]];
    if (q > 0) rach.forEach((rr, i) => linha(g, rr, q, { color: `rgba(40,30,25,${1 - r})`, lw: 5 - i, seed: 30 + i, amp: 1.4 }));
    if (r > 0) { estilo("paper"); g.save(); g.globalAlpha *= 0.35 * r; G.rays(g, cx, cy, { n: 32, r0: 260, r1: 520, color: OURO2, lw: 4, spin: t * 0.04, seed: 8 }); g.restore(); }
    g.restore();
  };

  // ——— 17. o bom pastor: colinas, a ovelha perdida, o caminho de quem a buscou, e a cruz
  DES.campo = (g, t, p) => {
    const ka = K(t, p.t0, 1.2);
    // as colinas vão além da tela (a aquarela arredonda os cantos do contorno, e assim eles ficam fora)
    const colina = (pts, cor, tinta, seed) => {
      const crista = curva([[-320, pts[0][1] + 20]].concat(pts, [[1400, pts[pts.length - 1][1] - 10]]), 10);
      mancha(g, crista.concat([[1400, 2700], [-320, 2700]]), cor, ka, seed);
      linha(g, crista.filter((q) => q[0] > -40 && q[0] < 1120), ka, { color: tinta, lw: 2.6, seed });
    };
    colina([[0, 980], [180, 900], [360, 940], [560, 880], [800, 900], [1080, 860]], "#CFCCAE", "#7A6E57", 1);
    colina([[0, 1130], [260, 1040], [520, 1090], [760, 1020], [1080, 1080]], "#BCC09B", "#6E6A50", 2);
    colina([[0, 1330], [300, 1270], [640, 1320], [1080, 1250]], "#A9B388", "#63603F", 3);
    // a cruz no monte, ao longe
    const kc = K(t, p.t3, 1.2);
    if (kc > 0) { brilho(g, 230, 800, 200, "212,174,106", 0.8 * kc); linha(g, [[230, 905], [230, 700]], kc, { lw: 6, seed: 31 }); linha(g, [[180, 752], [280, 752]], K(t, p.t3 + 0.5, 0.6), { lw: 6, seed: 32 }); }
    // o caminho de quem buscou a ovelha (tracejado)
    const cam = curva([[300, 1330], [420, 1250], [560, 1150], [680, 1060], [790, 975], [850, 935]], 10);
    const kp = corta(cam, K(t, p.t1, 2.2));
    for (let i = 0; i < kp.length - 1; i += 2) linha(g, [kp[i], kp[i + 1]], 1, { color: "#8C2D23", lw: 4, seed: 100 + i, amp: 0.4 });
    // a ovelha: perdida lá em cima; depois levada de volta pelo caminho
    const kv = K(t, p.t2, 1.8), pos = corta(cam.slice().reverse(), kv), [ox, oy] = kv > 0 ? pos[pos.length - 1] : [850, 925];
    if (kv > 0) brilho(g, ox, oy - 10, 140, "242,217,166", kv);
    ovelha(g, ox, oy - 30 - 40 * kv, 0.9 + 0.5 * kv, { seed: 5, a: K(t, p.t0 + 0.4, 0.8) });
    // e o caminho que segue até a cruz
    if (kc > 0) { const ida = curva([[ox, oy], [262, 1150], [236, 1010], [232, 915]], 10), pk = corta(ida, K(t, p.t3 + 0.3, 1.4)); for (let i = 0; i < pk.length - 1; i += 2) linha(g, [pk[i], pk[i + 1]], 1, { color: "#8C2D23", lw: 4, seed: 200 + i, amp: 0.4 }); }
  };

  // ——— 18. Belém, à noite, no alto do monte
  DES.belem = (g, t, p) => {
    const a = K(t, p.t0, 1.2);
    ceuEstrelado(g, t, p.t0, 46, 0.8, 1000);
    const monte = curva([[-320, 1600], [0, 1500], [200, 1330], [420, 1250], [640, 1240], [860, 1300], [1080, 1420], [1400, 1520]], 10);
    cheio(g, monte.concat([[1400, 2000], [-320, 2000]]), "#1F1A15", a);
    linha(g, monte.filter((q) => q[0] > -40 && q[0] < 1120), a, { color: "rgba(212,174,106,.5)", lw: 2.6, seed: 2 });
    // casas de teto plano, uma atrás da outra (cantos retos: o contorno à mão, o preenchimento liso)
    const casas = [[300, 70, 80], [360, 90, 120], [440, 80, 95], [510, 110, 150], [610, 76, 110], [676, 96, 90], [760, 70, 70]];
    casas.forEach(([x, w, h], i) => {
      const y = 1262 - (i === 3 ? 6 : 0), ki = K(t, p.t0 + 0.3 + i * 0.12, 0.8), c = [[x, y], [x, y - h], [x + w, y - h], [x + w, y], [x, y]];
      cheio(g, c, "#2A221C", ki);
      linha(g, c, ki, { color: "rgba(212,174,106,.8)", lw: 2.6, seed: 10 + i, amp: 0.7 });
      linha(g, [[x - 4, y - h], [x + w + 4, y - h]], ki, { color: "rgba(212,174,106,.8)", lw: 3.4, seed: 30 + i, amp: 0.5 });
      for (let j = 0; j < (w > 80 ? 2 : 1); j++) {
        const wx = x + 18 + j * 40, wy = y - h + 30, fl = 0.75 + 0.25 * Math.sin(t * 5 + i * 3 + j);
        cheio(g, [[wx, wy], [wx + 18, wy], [wx + 18, wy + 24], [wx, wy + 24]], "#FFD98A", ki * fl);
        brilho(g, wx + 9, wy + 12, 46, "255,214,140", ki * fl * 0.8);
      }
    });
  };

  // ——— 19. os presentes dos magos: ouro (o baú), incenso (o turíbulo, com fumaça) e mirra (o frasco)
  DES.presentes = (g, t, p) => {
    const [t1, t2, t3] = p.tt, O = { color: OURO, lw: 4 };
    ceuEstrelado(g, t, p.t0, 30, 0.6, 700);
    // ouro
    { const k = K(t, t1, 1), x = 220, y = 1170, bau = [[x - 90, y], [x - 90, y - 90], [x + 90, y - 90], [x + 90, y], [x - 90, y]];
      if (k > 0) brilho(g, x, y - 80, 180, "242,217,166", k);
      linha(g, bau, k, O); linha(g, curva([[x - 90, y - 90], [x - 60, y - 140], [x, y - 152], [x + 60, y - 140], [x + 90, y - 90]], 6), k, O);
      linha(g, [[x - 90, y - 50], [x + 90, y - 50]], k, { color: OURO, lw: 3 }); linha(g, elipse(x, y - 50, 12, 14, 14), k, { color: OURO, lw: 3 });
      for (let i = 0; i < 5; i++) { const c = elipse(x - 50 + i * 25, y - 170 - (i % 2) * 14, 16, 8, 16); if (k >= 1) { cheio(g, c, "#E7C878", K(t, t1 + 0.6 + i * 0.08, 0.4)); linha(g, c, 1, { color: "#B8862E", lw: 2 }); } } }
    // incenso
    { const k = K(t, t2, 1), x = 540, y = 1120;
      linha(g, curva([[x - 80, y - 40], [x - 70, y + 20], [x, y + 40], [x + 70, y + 20], [x + 80, y - 40]], 6), k, O);
      linha(g, [[x - 80, y - 40], [x + 80, y - 40]], k, O);
      for (const dx of [-70, 0, 70]) linha(g, [[x + dx, y - 40], [x, y - 230]], k, { color: OURO, lw: 2.4 });
      linha(g, elipse(x, y - 246, 16, 16, 16), k, { color: OURO, lw: 3 });
      if (k > 0) for (let i = 0; i < 3; i++) { // a fumaça que sobe
        const fum = []; for (let j = 0; j <= 20; j++) { const yy = y - 50 - j * 24; fum.push([x - 20 + i * 20 + Math.sin(t * 1.4 + j * 0.45 + i * 2) * (10 + j * 2.2), yy]); }
        linha(g, fum, K(t, t2 + 0.4 + i * 0.2, 1.4), { color: `rgba(244,239,228,${0.55 - i * 0.12})`, lw: 3.4 - i * 0.6, amp: 0.5, seed: 300 + i });
      } }
    // mirra
    { const k = K(t, t3, 1), x = 860, y = 1170;
      const fr = curva([[x - 18, y - 180], [x - 22, y - 140], [x - 70, y - 90], [x - 74, y - 30], [x - 40, y], [x + 40, y], [x + 74, y - 30], [x + 70, y - 90], [x + 22, y - 140], [x + 18, y - 180]], 6);
      linha(g, fr, k, O); linha(g, [[x - 30, y - 196], [x + 30, y - 196], [x + 18, y - 180], [x - 18, y - 180], [x - 30, y - 196]], k, O);
      if (k >= 1) for (let i = 0; i < 3; i++) linha(g, [[x - 50 + i * 10, y - 60 - i * 18], [x + 50 - i * 10, y - 60 - i * 18]], K(t, t3 + 0.6 + i * 0.1, 0.4), { color: OURO, lw: 2 }); }
    // a estrela que corre por cima
    const ks = K(t, p.te, 3.2), sx = 120 + 840 * ks, sy = 720 - Math.sin(ks * Math.PI) * 120;
    if (t > p.te - 0.4) { brilho(g, sx, sy, 160, "247,227,181", 1); estilo("paper"); G.star(g, sx, sy, 30, { fill: "#F7E3B5", lw: 2 });
      const rastro = []; for (let i = 0; i <= 20; i++) { const kk = Math.max(0, ks - i * 0.02); rastro.push([120 + 840 * kk, 720 - Math.sin(kk * Math.PI) * 120]); }
      linha(g, rastro, 1, { color: "rgba(247,227,181,.5)", lw: 3, amp: 0.3 }); }
  };

  // ——— 20. com os pastores e com os anjos: o campo à noite, as ovelhas e o céu que se enche de luz
  DES.pastores = (g, t, p) => {
    ceuEstrelado(g, t, p.t0 - 0.6, 40, 0.8, 1100);
    ceuEstrelado(g, t, p.t1, 90, 1, 1150);
    const k = K(t, p.t1, 2);
    brilho(g, 540, 520, 300 + 500 * k, "247,227,181", 0.55 * k);
    const monte = curva([[-320, 1440], [0, 1390], [260, 1300], [560, 1330], [820, 1270], [1080, 1320], [1400, 1360]], 10);
    cheio(g, monte.concat([[1400, 2000], [-320, 2000]]), "#1F1A15");
    linha(g, monte.filter((q) => q[0] > -40 && q[0] < 1120), 1, { color: "rgba(212,174,106,.5)", lw: 2.6, seed: 4 });
    [[210, 1300, 0.8], [330, 1320, 0.7], [690, 1286, 0.85], [800, 1276, 0.7], [910, 1290, 0.75]].forEach(([x, y, s], i) =>
      ovelha(g, x, y, s, { cor: "#E9E0CC", tinta: "#D4AE6A", seed: 20 + i, a: K(t, p.t0 - 0.6 + i * 0.1, 0.6) }));
  };

  // ——— 21. em cada passo: quatro degraus que sobem, com pegadas, e a coroa no alto
  DES.degraus = (g, t, p) => {
    const D = p.td, ka = K(t, p.t0, 1.4), Wd = 215;
    const deg = [0, 1, 2, 3].map((i) => ({ x: 110 + i * Wd, y: 1360 - i * 150 }));
    deg.forEach((d, i) => {
      const bloco = [[d.x, d.y], [d.x + Wd, d.y], [d.x + Wd, 1440], [d.x, 1440]];
      cheio(g, bloco, "#E4D6BA", ka);
      const kl = K(t, D[i], 0.9);
      if (kl > 0) { cheio(g, bloco, "#E8C46C", 0.9 * kl); brilho(g, d.x + Wd / 2, d.y - 10, 200, "242,217,166", kl); }
      if (i) linha(g, [[d.x, deg[i - 1].y], [d.x, 1440]], ka, { lw: 2.2, seed: 40 + i, color: "rgba(59,43,34,.45)" });
      // pegadas
      if (kl > 0) for (let j = 0; j < 2; j++) { const px = d.x + 78 + j * 56, py = d.y - 12 - (j % 2) * 6; cheio(g, elipse(px, py, 14, 7, 12), "#5A4636", K(t, D[i] + 0.2 + j * 0.15, 0.3)); }
    });
    // o contorno da escada, de um traço só
    const esc = [[110, 1440]]; deg.forEach((d) => esc.push([d.x, d.y], [d.x + Wd, d.y])); esc.push([110 + 4 * Wd, 1440]);
    linha(g, esc, ka, { lw: 3.6, seed: 30 });
    linha(g, [[80, 1440], [1000, 1440]], ka, { lw: 3, seed: 39 });
    // a coroa no alto
    const kc = K(t, p.tc, 1);
    if (kc > 0) { const x = 110 + 3.5 * Wd, y = 690, c = [[x - 80, y + 50], [x - 90, y - 30], [x - 45, y + 10], [x, y - 50], [x + 45, y + 10], [x + 90, y - 30], [x + 80, y + 50], [x - 80, y + 50]];
      brilho(g, x, y, 220, "242,217,166", kc); mancha(g, c, "#E2C27E", kc, 50); linha(g, c, kc, { lw: 4, seed: 51 });
      for (const dx of [-90, 0, 90]) cheio(g, elipse(x + dx, y + (dx ? -36 : -56), 9, 9, 10), VINHO, K(t, p.tc + 0.5, 0.4)); }
  };

  window.DES = DES;
})();
