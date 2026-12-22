/* Desenhos à mão do vídeo do Emanuel (Is 7:14; Mt 1:23), com o motor da Animation Studio (../tracos.js e motorDesenho() no
   ../comum.cjs). Cada um é window.DES[nome](g, t, p): canvas 1080×1920, t = segundos do áudio original, p = os instantes.
   Só lugares, coisas e luz: nada de figura de Cristo, do anjo nem da nuvem da glória. */
(() => {
  const { S, K, H, TINTA, OURO, OURO2, CREME, VINHO, estilo, corta, linha, mancha, cheio, elipse, curva, brilho, texto, ceuEstrelado } = window.TRACOS;
  const DES = {};
  DES.papel = (g) => { g.drawImage(G.paperTex, 0, 0); };

  // uma cidade murada pequena, vista de frente
  const cidade = (g, x, y, s, k, cor, seed) => {
    if (k <= 0) return;
    g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha *= Math.min(1, k * 1.6);
    const torre = (cx, w, h) => [[cx - w, 0], [cx - w, -h], [cx - w - 5, -h], [cx - w - 5, -h - 14], [cx - w / 3, -h - 14], [cx - w / 3, -h - 4], [cx + w / 3, -h - 4], [cx + w / 3, -h - 14], [cx + w + 5, -h - 14], [cx + w + 5, -h], [cx + w, -h], [cx + w, 0]];
    [[-30, -62, 26, 22], [4, -74, 30, 34], [38, -60, 24, 18]].forEach(([a, b, w, h], i) => { const q = [[a - w / 2, -30], [a - w / 2, b], [a + w / 2, b], [a + w / 2, -30]]; cheio(g, q, "#EBDCBC"); linha(g, q, k, { lw: 2.6, seed: seed + i }); });
    const muro = [[-70, 0], [-70, -40], [70, -40], [70, 0], [-70, 0]];
    cheio(g, muro, cor); linha(g, muro, k, { lw: 3, seed: seed + 5 });
    for (const [c, i] of [[-72, 0], [0, 1], [72, 2]]) { const q = torre(c, 13, 52); cheio(g, q, cor); linha(g, q, k, { lw: 3, seed: seed + 7 + i }); }
    cheio(g, [[-9, 0], [-9, -20], [0, -30], [9, -20], [9, 0]], "#5A4636");
    g.restore();
  };
  // uma seta larga, de pincel, que avança
  const seta = (g, pts, k, cor, seed) => {
    if (k <= 0.02) return;
    const c = corta(curva(pts, 14), k), n = c.length, [x1, y1] = c[n - 1], [x0, y0] = c[Math.max(0, n - 4)], a = Math.atan2(y1 - y0, x1 - x0);
    linha(g, c, 1, { color: cor, lw: 15, seed, amp: 0.9 });
    const pt = (r, d) => [x1 + Math.cos(a + d) * r, y1 + Math.sin(a + d) * r];
    cheio(g, [pt(34, 0), pt(34, 2.3), pt(34, -2.3)], cor);
  };

  // ——— Jerusalém cercada: a Síria e Israel descem contra Judá
  DES.cerco = (g, t, p) => {
    const M = window.MAPA_IS7, a = K(t, p.t0, 1);
    g.fillStyle = "#D3DCD6"; g.fillRect(0, 0, 1080, 1920);
    for (const pol of M.terra) mancha(g, pol, "#EBDFC4", 1, 5);
    for (const l of M.lagos) { cheio(g, l, "#B9CBCB"); linha(g, l.concat([l[0]]), a, { color: "#6F8C94", lw: 2.4, step: 8 }); }
    for (const l of M.costa) linha(g, l, a, { color: "#5C4836", lw: 3, step: 8, amp: 0.8 });
    for (const l of M.rios) linha(g, l, a, { color: "#7C98A0", lw: 3, step: 8, amp: 0.6 });
    // serras: risquinhos
    for (let i = 0; i < 26; i++) { const x = 430 + H(i, 1) * 480, y = 560 + H(i, 2) * 760; if (Math.hypot(x - 516, y - 1330) < 130 || Math.hypot(x - 503, y - 1100) < 110 || Math.hypot(x - 880, y - 640) < 150) continue; linha(g, [[x - 16, y + 9], [x, y - 10], [x + 16, y + 9]], K(t, p.t0 + i * 0.03, 0.6), { color: "rgba(110,86,60,.45)", lw: 2.6, seed: 200 + i }); }
    const [dx, dy] = M.damasco, [sx, sy] = M.samaria, [jx, jy] = M.jerusalem;
    cidade(g, dx, dy + 20, 0.9, K(t, p.t1 + 1.3, 0.9), "#D9B98C", 10);
    cidade(g, sx, sy - 40, 0.8, K(t, p.t1 + 2.0, 0.9), "#D9B98C", 30);
    // Jerusalém treme um pouco quando as setas chegam
    const kj = K(t, p.t1 + 0.1, 0.9), bate = K(t, p.t1 + 2.9, 0.4), tr = bate * Math.sin(t * 26) * 1.6;
    if (bate > 0) { const f = (t * 0.7) % 1; g.save(); g.strokeStyle = `rgba(140,45,35,${0.55 * (1 - f) * bate})`; g.lineWidth = 5; g.beginPath(); g.arc(jx, jy + 60, 70 + 110 * f, 0, 7); g.stroke(); g.restore(); }
    cidade(g, jx + tr, jy + 100, 1.15, kj, "#E9C98A", 50);
    seta(g, [[dx - 30, dy + 60], [dx - 40, dy + 330], [jx + 250, jy + 30], [jx + 130, jy + 62]], K(t, p.t1 + 1.5, 1.7), VINHO, 71);
    seta(g, [[sx - 86, sy - 60], [sx - 170, sy + 60], [jx - 180, jy + 20], [jx - 122, jy + 52]], K(t, p.t1 + 2.2, 1.2), VINHO, 72);
    const nome = (s, sub, x, y, k, al = "left", cor = TINTA) => { texto(g, s, x, y, { font: '600 58px "Cormorant Garamond"', cor, a: k, al }); texto(g, sub, x, y + 40, { font: '600 27px Inter', cor: "#6D5E4C", a: k, al }); };
    G.tornPaper(g, 120, 214, 840, 274, { fill: "#FBF6EA", seed: 4, tear: 5 });
    nome("Síria", "o rei Rezim", dx - 112, dy - 46, K(t, p.t1 + 1.3, 0.8), "right");
    nome("Israel", "o rei Peca", sx - 110, sy - 120, K(t, p.t1 + 2.0, 0.8), "right");
    nome("Jerusalém", "o rei Acaz", jx + 130, jy + 118, kj, "left", VINHO);
  };

  // ——— "como as árvores do bosque com o vento"
  DES.bosque = (g, t, p) => {
    const forca = 0.35 + 0.65 * K(t, p.t0 + 0.6, 2), chao = 1392;
    const vento = (x) => forca * (0.55 + 0.32 * Math.sin(t * 2.1 - x / 260) + 0.16 * Math.sin(t * 5.3 - x / 120));
    // o vento: linhas compridas que passam
    for (let i = 0; i < 9; i++) {
      const v = 520 + H(i, 3) * 380, x = ((H(i, 1) * 2200 + t * v) % 2200) - 600, y = 640 + H(i, 2) * 560, L = 260 + H(i, 4) * 260, pts = [];
      for (let j = 0; j <= 14; j++) pts.push([x + (L * j) / 14, y + Math.sin(j / 2.2 + i) * 9]);
      const u = K(t, p.t0, 0.8); linha(g, pts, 1, { color: `rgba(111,140,148,${0.5 * u * forca})`, lw: 3.4, seed: 90 + i, amp: 0.4 });
    }
    linha(g, curva([[-40, chao], [300, chao - 16], [640, chao + 4], [1120, chao - 12]], 12), K(t, p.t0, 0.9), { color: "#7A6E57", lw: 4, seed: 3 });
    const arv = [[120, 0.8, 0], [930, 0.86, 1], [330, 1.0, 1], [760, 1.04, 0], [545, 1.24, 1], [218, 0.62, 0], [860, 0.6, 1], [648, 0.66, 0], [430, 0.64, 0]].sort((a, b) => a[1] - b[1]);
    arv.forEach(([x, s, tipo], i) => {
      const k = K(t, p.t0 + 0.05 + i * 0.07, 0.8); if (k <= 0) return;
      const h = 470 * s, d = vento(x) * 170 * s, eixo = (u) => [x + d * u * u, chao - h * u];   // o tronco se curva, mais no alto
      const tr = []; for (let j = 0; j <= 10; j++) tr.push(eixo(j / 10));
      g.save(); g.globalAlpha *= k;
      linha(g, tr.slice(0, tipo ? 7 : 4), 1, { color: "#5A4636", lw: 15 * s, seed: 10 + i, amp: 0.6 });
      if (tipo) {                                            // copa redonda, em tufos
        [[0.52, -62, 74], [0.56, 66, 76], [0.7, -44, 84], [0.74, 54, 80], [0.92, 4, 82]].forEach(([u, ox, r], j) => {
          const [cx, cy] = eixo(u), rr = r * s, tufo = elipse(cx + ox * s + Math.sin(t * 6 + j + i) * 3 * forca, cy, rr, rr * 0.8, 22);
          mancha(g, tufo, ["#8FA073", "#7E9166", "#9AAA7C"][j % 3], 0.95, 20 + i * 7 + j); linha(g, tufo.slice(2, 17), 1, { color: "rgba(59,60,34,.6)", lw: 2.8, seed: 30 + i * 7 + j });
        });
      } else {                                               // cipreste
        const esq = [], dir = []; for (let j = 0; j <= 12; j++) { const u = 0.2 + 0.86 * (j / 12), [cx, cy] = eixo(u), w = 56 * s * Math.sin(Math.PI * Math.pow(1 - j / 12, 0.75) * 0.92 + 0.08); esq.push([cx - w, cy]); dir.unshift([cx + w, cy]); }
        const c = curva(esq.concat(dir), 4); mancha(g, c, "#6F8660", 0.95, 40 + i); linha(g, c, 1, { color: "rgba(45,55,34,.65)", lw: 3, seed: 41 + i });
      }
      g.restore();
    });
    // folhas arrancadas
    for (let i = 0; i < 26; i++) {
      const v = 260 + H(i, 5) * 300, x = ((H(i, 6) * 1300 + t * v) % 1300) - 100, y = 720 + H(i, 7) * 600 + Math.sin(t * 3 + i) * 26, r = 9 + H(i, 8) * 7, a = t * 5 + i;
      const c = Math.cos(a), s = Math.sin(a), f = [[-r, 0], [0, -r * 0.45], [r, 0], [0, r * 0.45]].map(([u, w]) => [x + u * c - w * s, y + u * s + w * c]);
      cheio(g, f, H(i, 9) > 0.5 ? "#8FA073" : "#B08A4A", K(t, p.t0 + 0.8, 1) * 0.9);
    }
  };

  // ——— o sinal: "de baixo nas profundezas, ou de cima nas alturas"
  DES.sinal = (g, t, p) => {
    ceuEstrelado(g, t, p.t0 - 1.2, 60, 1, 760);
    const k = K(t, p.t0, 1.6);
    for (let i = 0; i < 7; i++) {
      const y = 1250 + i * 62, pts = []; for (let x = -40; x <= 1120; x += 26) pts.push([x, y + Math.sin(x / (46 + i * 6) + t * (1.1 - i * 0.1) + i * 1.7) * (9 + i)]);
      linha(g, pts, K(t, p.t0 + i * 0.07, 1), { color: `rgba(150,176,184,${0.5 - i * 0.055})`, lw: 3.2, seed: 60 + i, amp: 0.4 });
    }
    // o fio que vai do fundo às alturas
    const ap = K(t, p.t1, 0.9);
    for (let i = 0; i < 44; i++) { const u = i / 43, yy = 1560 - u * 1270; if (u > k) break; if (yy > 520 && yy < 1190) continue; g.fillStyle = `rgba(242,217,166,${(1 - ap) * (0.3 + 0.6 * (0.5 + 0.5 * Math.sin(t * 5 - i * 0.5)))})`; g.beginPath(); g.arc(540, yy, 4.6, 0, 7); g.fill(); }
  };

  // ——— Is 7:14: noite sobre Judá, e o céu que vai clareando até o nome
  DES.noite = (g, t, p) => {
    ceuEstrelado(g, t, p.t0 - 0.5, 90, 0.9, 1050);
    const kn = K(t, p.tn, 1.2);
    brilho(g, 540, 1010, 260 + 520 * kn, "242,217,166", 0.25 * K(t, p.t0, 2) + 0.65 * kn);
    const m1 = curva([[-320, 1500], [0, 1420], [240, 1300], [470, 1370], [720, 1280], [980, 1380], [1400, 1330]], 10), m2 = curva([[-320, 1640], [0, 1560], [330, 1470], [640, 1540], [900, 1470], [1080, 1510], [1400, 1500]], 10);
    [[m1, "#211B16", 0.35], [m2, "#17130F", 0.5]].forEach(([m, c, a], i) => { cheio(g, m.concat([[1400, 2000], [-320, 2000]]), c, K(t, p.t0 - 0.4, 0.8)); linha(g, m.filter((q) => q[0] > -40 && q[0] < 1120), K(t, p.t0 - 0.2, 1.4), { color: `rgba(212,174,106,${a})`, lw: 2.8, seed: 5 + i }); });
    if (kn > 0) { estilo("paper"); g.save(); g.globalAlpha = 0.3 * kn; G.rays(g, 540, 1130, { n: 34, r0: 300, r1: 520 + 420 * kn, color: OURO2, lw: 4, spin: t * 0.05, seed: 3 }); g.restore(); }
  };

  // ——— Is 8:10: os planos dos inimigos no papel, que não se confirmam
  DES.planos = (g, t, p) => {
    [[92, 640, 420, 330, -0.05, 3], [566, 700, 420, 330, 0.045, 8]].forEach(([x, y, w, h, r, seed], i) => {
      const k = K(t, p.t0 + i * 0.25, 0.7), q = K(t, p.tx + i * 0.25, 1.5); if (k <= 0) return;
      g.save(); g.globalAlpha = k * (1 - K(t, p.tx + 0.9 + i * 0.2, 1.3)); g.translate(x + w / 2, y + h / 2 + (1 - k) * 40 + q * 380); g.rotate(r + q * (i ? 0.2 : -0.2)); g.scale(1 - 0.12 * q, 1 - 0.12 * q); g.translate(-w / 2, -h / 2);
      G.tornPaper(g, 0, 0, w, h, { fill: "#FBF6EA", seed, tear: 6 });
      for (let j = 0; j < 5; j++) { const pts = [], L = w - 90 - (j % 3) * 60; for (let u = 0; u <= L; u += 9) pts.push([44 + u, 62 + j * 52 + Math.sin(u / 5 + j * 2) * 9 * (0.4 + H(j, Math.floor(u / 34), seed))]); linha(g, pts, K(t, p.t0 + 0.2 + i * 0.25 + j * 0.13, 0.7), { color: "#4A3A2E", lw: 4, seed: seed * 9 + j, amp: 0.7 }); }
      const kx = K(t, p.tx + i * 0.25, 0.45);
      linha(g, [[30, 36], [w - 30, h - 34]], kx, { color: VINHO, lw: 11, seed: seed + 40 }); linha(g, [[w - 34, 34], [34, h - 30]], K(t, p.tx + 0.2 + i * 0.25, 0.45), { color: VINHO, lw: 11, seed: seed + 41 });
      g.restore();
    });
  };

  // ——— Calvino: um nome grande demais. A coroa que não serve em cabeça de homem
  DES.coroa = (g, t, p) => {
    const k = K(t, p.t0, 1.3), kc = K(t, p.tc, 1.2), x = 540, y = 570;
    if (k <= 0) return;
    brilho(g, x, y, 330 + 240 * kc, "242,217,166", 0.35 * k + 0.6 * kc);
    if (kc > 0) { estilo("paper"); g.save(); g.globalAlpha = 0.45 * kc; G.rays(g, x, y, { n: 30, r0: 260, r1: 270 + 90 * kc, color: OURO2, lw: 4, spin: t * 0.06, seed: 4 }); g.restore(); }
    const c = [[x - 200, y + 110], [x - 232, y - 90], [x - 120, y + 6], [x - 62, y - 140], [x, y - 14], [x + 62, y - 140], [x + 120, y + 6], [x + 232, y - 90], [x + 200, y + 110], [x - 200, y + 110]];
    mancha(g, c, "#D9B05E", k, 5); linha(g, c, k, { color: "#F4E3B8", lw: 5, seed: 6 });
    const aro = [[x - 200, y + 110], [x - 194, y + 160], [x + 194, y + 160], [x + 200, y + 110], [x - 200, y + 110]]; mancha(g, aro, "#C2964A", k, 7); linha(g, aro, k, { color: "#F4E3B8", lw: 5, seed: 8 });
    for (const [a, b] of [[-232, -104], [-62, -156], [62, -156], [232, -104]]) { const o = elipse(x + a, y + b, 15, 15, 16); cheio(g, o, "#F2D9A6", K(t, p.t0 + 0.8, 0.5)); }
    for (let i = -2; i <= 2; i++) { const o = elipse(x + i * 76, y + 135, 12, 12, 14); cheio(g, o, i % 2 ? "#F2D9A6" : "#A63A2E", K(t, p.t0 + 0.9 + Math.abs(i) * 0.08, 0.5)); }
  };

  // ——— o sonho de José: a casa às escuras, quem dorme, e a luz que entra (o anjo não se desenha)
  DES.sonho = (g, t, p) => {
    const a = K(t, p.t0, 1), l = K(t, p.tl, 1.6), chao = 1370;
    ceuEstrelado(g, t, p.t0 - 0.5, 34, 0.7, 700);
    const casa = [[130, chao], [130, 800], [950, 800], [950, chao]];
    cheio(g, casa, "#201A15", a); linha(g, casa, a, { color: "rgba(212,174,106,.75)", lw: 4.4, seed: 2 });
    linha(g, [[96, 800], [984, 800]], a, { color: "rgba(212,174,106,.85)", lw: 6, seed: 3 }); linha(g, [[60, chao], [1020, chao]], a, { color: "rgba(212,174,106,.6)", lw: 4, seed: 4 });
    // a janela alta e a luz que desce por ela
    const jan = [[640, 1010], [640, 900], [690, 862], [740, 900], [740, 1010], [640, 1010]];
    cheio(g, jan, l > 0.05 ? "#F7E3B5" : "#2C3440", a); linha(g, jan, a, { color: OURO, lw: 4, seed: 5 });
    if (l > 0) {
      const gr = g.createLinearGradient(690, 900, 400, 1330); gr.addColorStop(0, `rgba(255,240,205,${0.62 * l})`); gr.addColorStop(1, "rgba(255,240,205,.05)");
      g.fillStyle = gr; g.beginPath(); g.moveTo(642, 905); g.lineTo(740, 1005); g.lineTo(690, 1330); g.lineTo(230, 1330); g.closePath(); g.fill();
      brilho(g, 690, 930, 330, "255,236,190", l * (0.9 + 0.1 * Math.sin(t * 2.4)));
    }
    // José dormindo: a esteira, o manto que sobe e desce com a respiração, a cabeça no travesseiro
    const r = Math.sin(t * 1.9) * 5, m = curva([[262, 1316], [300, 1262 - r * 0.4], [400, 1228 - r], [520, 1238 - r], [610, 1272 - r * 0.4], [690, 1300], [720, 1318]], 8);
    cheio(g, [[210, 1318], [760, 1318], [772, 1344], [198, 1344]], "#5B4630", a); linha(g, [[198, 1344], [210, 1318], [760, 1318], [772, 1344], [198, 1344]], a, { color: OURO, lw: 3, seed: 7 });
    const trav = elipse(246, 1300, 52, 24, 22); cheio(g, trav, "#8D7A5C", a); linha(g, trav, a, { color: OURO, lw: 3, seed: 8 });
    const cab = elipse(268, 1266, 31, 34, 24); cheio(g, cab, "#3A2D22", a); linha(g, cab, a, { color: OURO2, lw: 3.4, seed: 9 });
    cheio(g, m, "#4A3527", a); linha(g, m.concat([[262, 1316]]), a, { color: OURO2, lw: 3.6, seed: 10 });
    for (let i = 0; i < 4; i++) linha(g, curva([[360 + i * 84, 1240 - r + i * 6], [376 + i * 84, 1276], [366 + i * 84, 1312]], 6), a, { color: "rgba(242,217,166,.4)", lw: 2.6, seed: 12 + i });
    // as ferramentas do carpinteiro na parede
    linha(g, [[838, 930], [838, 1060]], a, { color: "rgba(212,174,106,.7)", lw: 7, seed: 20 }); cheio(g, [[806, 912], [872, 912], [872, 942], [806, 942]], "#6B5A44", a); linha(g, [[806, 912], [872, 912], [872, 942], [806, 942], [806, 912]], a, { color: OURO, lw: 3, seed: 21 });
    // uma tábua e o cavalete
    linha(g, [[786, 1230], [930, 1230]], a, { color: OURO, lw: 8, seed: 22 }); linha(g, [[816, 1230], [800, 1366]], a, { color: OURO, lw: 4, seed: 23 }); linha(g, [[900, 1230], [916, 1366]], a, { color: OURO, lw: 4, seed: 24 });
  };

  // ——— as tendas de Israel no deserto (a coluna de nuvem vai só escrita)
  DES.tendas = (g, t, p) => {
    const a = K(t, p.t0, 0.7), W = 900, X = 90, Y = p.y, A = p.h;
    if (a <= 0) return;
    g.save(); g.globalAlpha = a; g.translate(0, (1 - a) * 30); g.beginPath(); g.roundRect(X, Y, W, A, 22); g.clip();
    const c = g.createLinearGradient(0, Y, 0, Y + A); c.addColorStop(0, "#C9B58C"); c.addColorStop(0.62, "#EBD5A6"); c.addColorStop(1, "#C79F66"); g.fillStyle = c; g.fillRect(X, Y, W, A);
    const serra = curva([[X - 40, Y + A * 0.56], [260, Y + A * 0.34], [430, Y + A * 0.5], [640, Y + A * 0.28], [820, Y + A * 0.46], [X + W + 40, Y + A * 0.36]], 10); cheio(g, serra.concat([[1100, Y + A], [40, Y + A]]), "#B48E5E", 0.8); linha(g, serra, 1, { color: "rgba(90,60,36,.6)", lw: 2.6, seed: 2 });
    cheio(g, [[40, Y + A * 0.66], [1100, Y + A * 0.62], [1100, Y + A], [40, Y + A]], "#D3AE76");
    for (let f = 0; f < 3; f++) for (let i = 0; i < 9 - f * 2; i++) {
      const s = 0.42 + f * 0.27, x = 120 + f * 40 + i * (104 + f * 40) + H(f, i) * 20, y = Y + A * (0.72 + f * 0.115), q = [[x - 62 * s, y], [x, y - 76 * s], [x + 62 * s, y]];
      cheio(g, q, ["#5D4A3A", "#6D5743", "#7B6149"][(i + f) % 3]); linha(g, q.concat([q[0]]), 1, { color: "#2E231A", lw: 2.4, seed: 30 + f * 10 + i }); cheio(g, [[x - 10 * s, y], [x, y - 40 * s], [x + 10 * s, y]], "#2A2019");
    }
    g.restore();
  };

  // ——— a luz, para "Em Cristo"
  DES.luz = (g, t, p) => {
    const k = K(t, p.t0, 1.8); if (k <= 0) return;
    brilho(g, 540, 820, 240 + 900 * k, "242,217,166", 0.9 * k); brilho(g, 540, 820, 140 + 260 * k, "255,246,224", 0.8 * k);
    estilo("paper"); g.save(); g.globalAlpha = 0.2 * k; G.rays(g, 540, 820, { n: 30, r0: 120, r1: 420 + 860 * k, color: OURO2, lw: 5, spin: t * 0.05, seed: 3 }); g.restore();
  };

  // ——— o Evangelho de Mateus como um livro aberto: o começo e o fim
  DES.livro = (g, t, p) => {
    const k = K(t, p.t0, 1.1), cx = 540, y0 = 560, y1 = 1010; if (k <= 0) return;
    const pag = (s) => curva([[cx, y0 + 30], [cx + s * 130, y0 - 8], [cx + s * 300, y0 + 4], [cx + s * 420, y0 + 30]], 8).concat(curva([[cx + s * 420, y1], [cx + s * 300, y1 - 26], [cx + s * 130, y1 - 36], [cx, y1]], 8));
    for (const s of [-1, 1]) { const q = pag(s); mancha(g, q.map(([x, y]) => [x + s * 10, y + 16]), "#CDB891", k, 9 + s); cheio(g, q, "#FBF6EA", k); linha(g, q.concat([q[0]]), k, { lw: 4, seed: 11 + s }); }
    linha(g, [[cx, y0 + 30], [cx, y1]], k, { lw: 4, seed: 14 });
    // linhas de texto; a que importa em cada página fica dourada e depois se liga à outra
    for (const s of [-1, 1]) for (let j = 0; j < 9; j++) {
      const x0 = s < 0 ? cx - 386 : cx + 46, y = y0 + 84 + j * 38, alvo = s < 0 ? j === 1 : j === 7, L = [340, 322, 336, 300, 340, 318, 330, 336, 210][j];
      if (alvo) { const kk = K(t, s < 0 ? p.t1 : p.t2, 0.8); cheio(g, [[x0 - 8, y - 16], [x0 - 8 + (L + 16) * kk, y - 16], [x0 - 8 + (L + 16) * kk, y + 16], [x0 - 8, y + 16]], "#E7C878", 0.85); }
      linha(g, [[x0, y], [x0 + L, y]], K(t, p.t0 + 0.4 + j * 0.05, 0.6), { color: alvo ? VINHO : "rgba(90,70,54,.42)", lw: alvo ? 7 : 5, seed: 40 + j + s * 10, amp: 0.6 });
    }
  };

  window.DES = DES;
})();
