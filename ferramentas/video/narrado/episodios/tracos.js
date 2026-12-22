/* As ferramentas de desenho à mão dos episódios (linha que se desenha, aquarela, brilho, céu estrelado, ovelha…), por cima
   do motor da Animation Studio (window.G; veja motorDesenho() no comum.cjs). Cada desenhos.js as pega de window.TRACOS.
   Uso no cenas.cjs:  scripts: [...C.motorDesenho(), { path: ".../tracos.js" }, { path: ".../<ep>/desenhos.js" }] */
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

  window.TRACOS = { S, K, H, TINTA, OURO, OURO2, CREME, VINHO, BARRO, estilo, corta, linha, mancha, cheio, elipse, curva, brilho, texto, ceuEstrelado, ovelha };
})();
