/* Desenhos à mão do Domingo 7 do Heidelberg (perguntas 20 a 23, a verdadeira fé), com o motor da Animation Studio e as ferramentas de
   ../tracos.js. Vem depois do desenhos.js do Domingo 6, de onde usa o abismo com a cruz (a "ponte") e a multidão. As imagens que
   guiam: a serpente que crê e treme; a pessoa em que a luz desce da cabeça para o coração; o ramo enxertado; a ponte.
   Nada de figura de Deus nem de Cristo: só lugares, coisas e luz. */
(() => {
  const { S, K, H, TINTA, OURO, OURO2, CREME, VINHO, estilo, corta, linha, mancha, cheio, elipse, curva, brilho, texto, ceuEstrelado } = window.TRACOS;
  const DES = window.DES;
  const mix = (a, b, k) => a + (b - a) * k;
  const io = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
  const lim = (x) => Math.max(0, Math.min(1, x));
  const NUNCA = 1e9;
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const cor2 = (a, b, k) => { const x = hex(a), y = hex(b); return `rgb(${x.map((v, i) => Math.round(mix(v, y[i], lim(k)))).join(",")})`; };
  const sol = (g, x, y, r, cor, a = 1) => { g.save(); g.globalCompositeOperation = "screen"; brilho(g, x, y, r, cor, a); g.restore(); };
  const disco = (g, x, y, r, cor, a = 1) => { if (a <= 0 || r <= 0) return; g.save(); g.globalAlpha *= a; g.fillStyle = cor; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.restore(); };
  const fundo = (g, ...cs) => { const f = g.createLinearGradient(0, 0, 0, 1920); cs.forEach((c, i) => f.addColorStop(i / (cs.length - 1), c)); g.fillStyle = f; g.fillRect(-600, -600, 2300, 3200); };
  const raios = (g, x, y, a, o) => { if (a <= 0) return; estilo("paper"); g.save(); g.globalAlpha *= a; G.rays(g, x, y, Object.assign({ n: 30, r0: 120, r1: 900, color: OURO2, lw: 5, seed: 5 }, o)); g.restore(); };
  const recorte = (g, pts, fn) => { g.save(); g.beginPath(); pts.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q))); g.closePath(); g.clip(); fn(); g.restore(); };
  const camera = (g, t, cam, fn) => {                // [[t, x, y, zoom, duração], …]: o centro da câmera anda de um ponto ao outro
    let [, x, y, s] = cam[0];
    for (const [q, X, Y, Z, d] of cam.slice(1)) { const k = io((t - q) / (d || 2)); x = mix(x, X, k); y = mix(y, Y, k); s = mix(s, Z, k); }
    g.save(); g.translate(540, 1010); g.scale(s, s); g.translate(-x, -y); fn(); g.restore();
  };

  // uma pessoa sem rosto (y = o chão); maos 0..1 = braços erguidos
  const pessoa = (g, x, y, s, { cor = "#3A2C20", tinta = OURO2, a = 1, seed = 1, maos = 0, lw = 3, gira = 0, passo = 0, extra } = {}) => {
    if (a <= 0) return;
    g.save(); g.globalAlpha *= a; g.translate(x, y - Math.abs(Math.sin(passo)) * 5 * s); g.rotate(gira + Math.sin(passo) * 0.03); g.scale(s, s);
    if (maos > 0) for (const l of [-1, 1]) {
      const c = [l * 17, -98], co = [l * mix(24, 42, maos), mix(-62, -112, maos)], m = [l * mix(22, 50, maos), mix(-34, -168, maos)];
      g.lineCap = g.lineJoin = "round"; g.strokeStyle = tinta; g.lineWidth = 15; g.beginPath(); g.moveTo(...c); g.lineTo(...co); g.lineTo(...m); g.stroke();
      g.strokeStyle = cor; g.lineWidth = 15 - lw * 1.7; g.stroke();
    }
    const corpo = curva([[-30, 0], [-26, -60], [-22, -104], [0, -118], [22, -104], [26, -60], [32, 0]], 6), cab = elipse(0, -140, 18, 21, 20);
    cheio(g, corpo, cor); cheio(g, cab, cor);
    linha(g, corpo.concat([[-30, 0]]), 1, { color: tinta, lw, seed, amp: 0.7 }); linha(g, cab, 1, { color: tinta, lw, seed: seed + 1, amp: 0.5 });
    if (extra) extra(g);
    g.restore();
  };
  // um livro aberto, visto de frente (centro x, y; meia largura w)
  const livro = (g, x, y, w, k, esc) => {
    if (k <= 0) return;
    const tinta = esc ? OURO2 : TINTA;
    g.save(); g.translate(x, y); g.globalAlpha *= Math.min(1, k * 1.6);
    for (const l of [-1, 1]) {
      const p = curva([[0, 0], [l * w * 0.3, -w * 0.13], [l * w * 0.72, -w * 0.1], [l * w, 0]], 8).concat(curva([[l * w * 0.98, w * 0.62], [l * w * 0.7, w * 0.53], [l * w * 0.3, w * 0.5], [0, w * 0.64]], 8));
      cheio(g, p, esc ? "#EADBB8" : "#FBF6E9"); linha(g, p.concat([p[0]]), k, { color: tinta, lw: 4, seed: 20 + l, amp: 0.8 });
      for (let i = 0; i < 5; i++) linha(g, curva([[l * w * 0.13, w * (0.04 + i * 0.095)], [l * w * 0.45, w * (-0.02 + i * 0.095)], [l * w * (i === 4 ? 0.6 : 0.86), w * (0.02 + i * 0.095)]], 5), K(k, 0.3 + i * 0.1, 0.5), { color: "rgba(70,48,34,.55)", lw: 3, seed: 30 + i + l, amp: 0.6 });
    }
    linha(g, [[0, 0], [0, w * 0.64]], k, { color: tinta, lw: 4, seed: 19 }); g.restore();
  };
  // o coração
  const CORACAO = Array.from({ length: 61 }, (_, i) => { const a = (i / 60) * 6.283; return [Math.sin(a) ** 3, -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16]; });
  const coracao = (x, y, r) => CORACAO.map(([a, b]) => [x + a * r, y + b * r]);

  // ————————————————————————————————————————— a serpente que crê, e estremece
  const COBRA = curva([[-90, 1470], [120, 1545], [420, 1480], [700, 1545], [930, 1500], [960, 1372], [790, 1300], [540, 1345], [270, 1330], [170, 1210], [290, 1100], [500, 1110], [690, 1130], [800, 1030], [760, 910], [620, 868]], 14);
  DES.serpente = (g, t, p) => {
    fundo(g, "#1B1815", "#120F0D", "#070605");
    const luz = K(t, p.luz ?? NUNCA, 1.6), tr = t > (p.treme ?? NUNCA) ? 1 - 0.55 * lim((t - p.treme) / 2.2) : 0;
    if (luz) { sol(g, 540, -60, 1500, "236,190,110", 0.95 * luz); sol(g, 540, -40, 700, "255,240,205", 0.9 * luz); raios(g, 540, -120, 0.26 * luz, { n: 36, r0: 260, r1: 1500, spin: t * 0.02 }); }
    sol(g, 560, 1250, 620, "120,40,26", 0.35);
    const jx = (i) => Math.sin(t * 58 + i * 0.6) * 9 * tr, enc = 46 * io((t - (p.treme ?? NUNCA)) / 0.5), n = COBRA.length;
    const pt = COBRA.map(([x, y], i) => { const u = i / (n - 1), c = u > 0.72 ? (u - 0.72) / 0.28 : 0; return [x + jx(i) + Math.sin(t * 1.4 + i * 0.11) * 7 + enc * 1.4 * c, y + Math.cos(t * 1.1 + i * 0.13) * 5 + enc * 2.2 * c]; });
    const raio = (u) => (u < 0.55 ? mix(6, 58, S(u / 0.55)) : mix(58, 36, (u - 0.55) / 0.45));
    const lado = (i, l) => { const a = pt[Math.max(0, i - 1)], b = pt[Math.min(n - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, r = raio(i / (n - 1)); return [pt[i][0] - ((b[1] - a[1]) / d) * r * l, pt[i][1] + ((b[0] - a[0]) / d) * r * l]; };
    const passo = 15, kd = K(t, p.t0, 1.3);
    for (let i0 = 0; i0 < n - 1; i0 += passo) {
      const i1 = Math.min(n - 1, i0 + passo + 1), A = [], B = [];
      if (i0 / n > kd) break;
      for (let i = i0; i <= i1; i++) { A.push(lado(i, 1)); B.push(lado(i, -1)); }
      cheio(g, A.concat(B.slice().reverse()), "#1E241C");
      recorte(g, A.concat(B.slice().reverse()), () => { for (let i = i0; i < i1; i += 2) { const [x, y] = pt[i], r = raio(i / n); for (const f of [-0.52, 0, 0.52]) { const q = lado(i, f); disco(g, q[0], q[1], r * 0.17, f ? "rgba(156,150,96,.34)" : "rgba(212,174,106,.5)"); } } });
      linha(g, A, 1, { color: cor2("#8E8250", "#F2D9A6", luz * 0.8), lw: 3.6, seed: 10 + i0, amp: 0.7 }); linha(g, B, 1, { color: "#6A6340", lw: 3.2, seed: 11 + i0, amp: 0.7 });
    }
    // a cabeça, o olho em brasa, a língua
    const c = pt[n - 1], b = pt[n - 5], ang = Math.atan2(c[1] - b[1], c[0] - b[0]);
    g.save(); g.globalAlpha *= K(t, p.t0 + 0.2, 0.7); g.translate(c[0], c[1]); g.rotate(ang);
    const lg = Math.max(0, Math.sin(t * 5.2)) ** 3 * (tr ? 0 : 1);
    if (lg > 0.05) { linha(g, [[86, 6], [86 + 62 * lg, 8]], 1, { color: "#C2483A", lw: 5, seed: 5 }); linha(g, [[86 + 62 * lg, 8], [86 + 92 * lg, -8]], 1, { color: "#C2483A", lw: 4, seed: 6 }); linha(g, [[86 + 62 * lg, 8], [86 + 92 * lg, 24]], 1, { color: "#C2483A", lw: 4, seed: 7 }); }
    const cb = curva([[-22, -36], [20, -56], [66, -38], [94, -4], [92, 14], [58, 36], [16, 48], [-22, 36]], 7);
    cheio(g, cb, "#262D22"); linha(g, cb, 1, { color: OURO2, lw: 4, seed: 8, amp: 0.7 }); linha(g, curva([[94, 8], [62, 16], [30, 14]], 5), 1, { color: "#8E8250", lw: 3, seed: 9 });
    const ol = 0.8 + 0.2 * Math.sin(t * 4);
    sol(g, 46, -16, 110, "240,90,40", ol); cheio(g, elipse(46, -16, 15, 10, 18), "#F0702E"); cheio(g, elipse(47, -16, 3, 9, 12), "#160C08"); g.restore();
  };

  // ————————————————————————————————————————— a pessoa: a luz na cabeça e no coração
  const CABECA = elipse(540, 878, 112, 142, 48, -Math.PI / 2, Math.PI * 1.5);
  const OMBROS = curva([[196, 1600], [214, 1420], [286, 1296], [420, 1218], [484, 1158], [490, 1000]], 10).concat(curva([[590, 1000], [596, 1158], [660, 1218], [794, 1296], [866, 1420], [884, 1600]], 10));
  const HX = 540, HY = 1366;
  DES.busto = (g, t, p) => {
    const esc = p.esc, tinta = esc ? OURO : TINTA;
    if (esc) { fundo(g, "#241E1A", "#17130F", "#0B0908"); sol(g, 540, 1100, 900, "150,100,50", 0.35 * K(t, p.t0, 1)); }
    g.save(); g.translate(540, 650); g.scale(0.92, 0.92); g.translate(-540, -700);
    const kc = K(t, p.cab ?? NUNCA, 1.3), ko = K(t, p.cor ?? NUNCA, 1.2), kd = io((t - (p.desce ?? NUNCA)) / 1.7), bate = ko >= 0.9 ? 1 + 0.05 * Math.max(0, Math.sin((t - p.cor) * 4.2)) ** 6 : 1;
    const luz = (x, y, r, c, a) => (esc ? sol(g, x, y, r, c, a) : brilho(g, x, y, r, c, a));
    const cabA = kc * (1 - 0.55 * kd);
    cheio(g, OMBROS, esc ? "#2A221B" : "#E7D5B1", K(t, p.t0, 0.8)); cheio(g, CABECA, esc ? "#2A221B" : "#E7D5B1", K(t, p.t0, 0.8));
    // o livro e o que sai dele
    if (p.livro != null) {
      const kl = K(t, p.livro, 0.9); livro(g, 212, 1000, 132, kl, esc); luz(212, 1010, 300, "255,226,160", 0.6 * kl);
      const alvo = p.sopro != null ? [[212, 1050], [150, 1240], [300, 1420], [420, 1330], [HX, HY]] : [[250, 960], [330, 850], [430, 850], [540, 880]];
      const q0 = p.sopro ?? p.livro + 0.6;
      for (let j = 0; j < (p.sopro != null ? 5 : 3); j++) {
        const c = curva(alvo.map(([x, y], i) => [x + Math.sin(i * 2 + j * 1.7) * 22 * (i && i < alvo.length - 1 ? 1 : 0.3), y + (j - 2) * 15 * (i && i < alvo.length - 1 ? 1 : 0.4) + Math.sin(t * 2 + j + i) * 6]), 10);
        const k = K(t, q0 + j * 0.13, 1.5); linha(g, c, k, { color: esc ? `rgba(255,232,180,${0.75 - j * 0.1})` : `rgba(176,129,47,${0.8 - j * 0.12})`, lw: 5 - j * 0.6, seed: 60 + j, amp: 0.6 });
      }
      for (let j = 0; j < 16; j++) { const u = ((t - q0) * 0.45 + j / 16) % 1; if (t < q0 + u) continue; const c = curva(alvo, 10), i = Math.floor(u * (c.length - 1)); disco(g, c[i][0] + Math.sin(j * 9) * 12, c[i][1] + Math.cos(j * 7) * 12, 4 + H(j, 2) * 4, esc ? "#FFE9B8" : "#B0812F", 0.85 * Math.sin(u * 3.14)); }
    }
    // a luz na cabeça: saber
    if (cabA > 0) { luz(540, 878, 330, "255,214,140", 0.95 * cabA); recorte(g, CABECA, () => { luz(540, 860, 190, "255,240,200", 0.9 * cabA); disco(g, 540, 860, 46 * kc, esc ? "#FFEFC6" : "#E3B24F", cabA); });
      for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.283 + t * 0.15; linha(g, [[540 + Math.cos(a) * 62, 860 + Math.sin(a) * 62], [540 + Math.cos(a) * 88, 860 + Math.sin(a) * 88]], cabA > 0.3 ? kc : 0, { color: esc ? "#F2D9A6" : "#B0812F", lw: 5, seed: 40 + i }); } }
    // a luz que desce
    if (kd > 0 && kd < 1) { const y = mix(870, HY, kd); luz(540, y, 190, "255,226,160", 1); disco(g, 540, y, 26, "#FFF0C8"); }
    // o coração: contorno tracejado (falta), depois aceso
    const kf = K(t, p.falta ?? NUNCA, 0.8), cr = coracao(HX, HY, 88 * bate);
    if (kf > 0 || ko > 0) {
      if (ko > 0) { luz(HX, HY, 620 * ko, "226,130,60", 0.95 * ko); luz(HX, HY, 260, "255,226,160", 0.8 * ko); cheio(g, cr, cor2(esc ? "#3A241C" : "#D9A48C", esc ? "#E8A24A" : "#A3231A", ko)); linha(g, cr, 1, { color: esc ? "#FFF0C8" : VINHO, lw: 5, seed: 81, amp: 0.8 }); if (esc) raios(g, HX, HY, 0.3 * ko, { r0: 130, r1: 560, spin: t * 0.05 }); }
      else { const pul = 0.7 + 0.3 * Math.sin(t * 4); for (let i = 0; i < 60; i += 5) linha(g, cr.slice(i, i + 4), kf, { color: esc ? `rgba(242,217,166,${pul})` : `rgba(140,45,35,${pul})`, lw: 6, seed: 82 + i, amp: 0.5 }); }
    }
    linha(g, CABECA, K(t, p.t0, 1.2), { color: tinta, lw: 5, seed: 2 }); linha(g, OMBROS.slice(0, OMBROS.length / 2), K(t, p.t0 + 0.2, 1.2), { color: tinta, lw: 5, seed: 3 }); linha(g, OMBROS.slice(OMBROS.length / 2 | 0).filter((q) => q[0] > 560), K(t, p.t0 + 0.2, 1.2), { color: tinta, lw: 5, seed: 4 });
    const e = g.createLinearGradient(0, 1500, 0, 1620); e.addColorStop(0, esc ? "rgba(13,10,9,0)" : "rgba(250,247,240,0)"); e.addColorStop(1, esc ? "#0D0A09" : "#FAF7F0"); g.fillStyle = e; g.fillRect(-60, 1500, 1200, 620); g.restore();
  };

  // ————————————————————————————————————————— o ramo enxertado
  const CHAO = 1420;
  const TRONCO = curva([[520, 1440], [566, 1390], [584, 1260], [580, 1130], [560, 1010], [520, 910]], 8).concat(curva([[590, 930], [628, 990], [660, 900]], 8), curva([[720, 920], [690, 1020], [676, 1130], [680, 1260], [706, 1390], [760, 1440]], 8));
  const GALHOS = [[[560, 960], [470, 860], [360, 800], [270, 790]], [[600, 950], [590, 820], [540, 720]], [[670, 950], [700, 820], [770, 720]], [[690, 960], [800, 870], [910, 830], [980, 850]], [[640, 960], [650, 800], [655, 690]]];
  const RAIZ = [[[560, 1430], [480, 1490], [380, 1510], [270, 1560]], [[610, 1440], [590, 1530], [530, 1600]], [[660, 1440], [690, 1530], [760, 1590]], [[720, 1430], [810, 1480], [920, 1500], [1010, 1550]], [[640, 1440], [640, 1540], [650, 1620]]];
  const FOLHAS = []; GALHOS.forEach((q, j) => { const c = curva(q, 14); for (let i = 0; i < 74; i++) { const b = c[Math.floor(mix(0.35, 1, H(i, j)) * (c.length - 1))]; FOLHAS.push([b[0] + (H(i, j, 2) - 0.5) * 190, b[1] + (H(i, j, 3) - 0.55) * 150, H(i, j, 4) * 6.283, 15 + H(i, j, 5) * 13, H(i, j, 6)]); } });
  const folha = (g, x, y, a, r, cor, al = 1) => { g.save(); g.globalAlpha *= al; g.translate(x, y); g.rotate(a); g.fillStyle = cor; g.beginPath(); g.moveTo(-r, 0); g.quadraticCurveTo(0, -r * 0.72, r, 0); g.quadraticCurveTo(0, r * 0.72, -r, 0); g.fill(); g.strokeStyle = "rgba(40,52,30,.45)"; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-r, 0); g.lineTo(r * 0.8, 0); g.stroke(); g.restore(); };
  const uva = (g, x, y, s, k) => { if (k <= 0) return; for (const [a, b] of [[-1, 0], [0, 0], [1, 0], [-0.5, 0.9], [0.5, 0.9], [0, 1.8]]) { disco(g, x + a * 15 * s, y + b * 15 * s, 9.5 * s * k, "#7A2A3A"); disco(g, x + a * 15 * s - 3, y + b * 15 * s - 3, 2.6 * s * k, "rgba(255,235,220,.7)"); } };
  const RAMO = [[[0, 0], [-70, -44], [-150, -96], [-236, -120]], [[-96, -62], [-120, -130], [-170, -176]], [[-150, -96], [-210, -70], [-262, -44]]];
  DES.enxerto = (g, t, p) => {
    camera(g, t, p.cam || [[0, 540, 1010, 1]], () => {
      const k = K(t, p.t0, 1.6), viva = lim((t - (p.seiva ?? NUNCA)) / 2.4), kr = K(t, p.raiz ?? NUNCA, 1.1);
      brilho(g, 650, 860, 640, "240,206,130", 0.75 * k); if (viva) brilho(g, 480, 1060, 420, "255,214,120", 0.8 * viva);
      // o chão e as raízes
      cheio(g, curva([[-400, CHAO + 14], [240, CHAO + 4], [540, CHAO + 18], [820, CHAO + 6], [1500, CHAO + 14]], 10).concat([[1500, 2400], [-400, 2400]]), "#E6D3AC", 0.75 * k);
      linha(g, curva([[-60, CHAO + 14], [240, CHAO + 4], [540, CHAO + 18], [820, CHAO + 6], [1140, CHAO + 14]], 10), k, { lw: 4, seed: 3 });
      for (let i = 0; i < 26; i++) { const x = 20 + i * 42 + H(i, 1) * 20; linha(g, [[x, CHAO + 8], [x + 6 - H(i, 2) * 14, CHAO - 14 - H(i, 3) * 16]], K(t, p.t0 + 0.3 + i * 0.02, 0.5), { color: "#6E7A45", lw: 3, seed: 100 + i }); }
      RAIZ.forEach((q, i) => { const c = curva(q, 8); linha(g, c, k, { color: "#6B4A2C", lw: 15 - (i % 2) * 4, seed: 30 + i, amp: 1.4 }); if (kr) { linha(g, c, kr, { color: "#D8942E", lw: 8, seed: 36 + i, amp: 1 }); brilho(g, c[c.length - 1][0], c[c.length - 1][1], 110, "226,160,60", 0.7 * kr); } });
      // o tronco e os galhos
      GALHOS.forEach((q, i) => { const c = curva(q, 10); linha(g, c, K(t, p.t0 + 0.3, 1.2), { color: "#4E3520", lw: 25, seed: 40 + i, amp: 1 }); linha(g, c, K(t, p.t0 + 0.3, 1.2), { color: "#7C5836", lw: 17, seed: 40 + i, amp: 1 }); });
      recorte(g, [[300, 600], [1000, 600], [1000, CHAO + 12], [300, CHAO + 12]], () => { cheio(g, TRONCO, "#7C5836", k); linha(g, TRONCO, k, { color: "#3F2A19", lw: 5, seed: 6, amp: 1.4 }); });
      for (let i = 0; i < 9; i++) linha(g, curva([[596 + i * 11, 1400 - H(i, 1) * 60], [600 + i * 9, 1240], [590 + i * 11, 1040 + H(i, 2) * 90]], 8), K(t, p.t0 + 0.5, 1.2), { color: "rgba(50,32,18,.42)", lw: 3, seed: 50 + i, amp: 2 });
      FOLHAS.forEach(([x, y, a, r, c], i) => { const q = K(t, p.t0 + 0.6 + H(i, 9) * 0.8, 0.6); if (q > 0) folha(g, x + Math.sin(t * 1.2 + i) * 3, y, a + Math.sin(t * 1.6 + i) * 0.09, r * q, cor2("#5E7A3C", "#9DB05A", c)); });
      [[330, 850], [560, 790], [760, 800], [900, 905], [420, 900]].forEach(([x, y], i) => uva(g, x, y, 1.25, K(t, p.t0 + 1.2 + i * 0.1, 0.6)));
      // o ramo cortado: no chão, seco; o jardineiro o une ao tronco
      const u = io((t - (p.une ?? NUNCA)) / 1.5), bx = mix(330, 588, u), by = mix(1392, 1120, u) - Math.sin(u * 3.14) * 110, gi = mix(-0.42, 0, u);
      if (u > 0.05 || kr) { cheio(g, [[566, 1088], [612, 1118], [568, 1152]], "#E9CF9C", lim(u * 4)); linha(g, [[566, 1088], [612, 1118], [568, 1152]], lim(u * 4), { color: "#3F2A19", lw: 3.4, seed: 7 }); }
      g.save(); g.translate(bx, by); g.rotate(gi); g.globalAlpha *= K(t, p.t0 + 0.5, 0.8);
      RAMO.forEach((q, i) => { const c = curva(q, 10); linha(g, c, 1, { color: cor2("#6F665A", "#4E3520", viva), lw: 25 - i * 7, seed: 70 + i }); linha(g, c, 1, { color: cor2("#A79C8A", "#8A6239", viva), lw: 16 - i * 6, seed: 70 + i }); });
      if (viva === 0) [[-250, -116, 0.4], [-172, -168, 1.2], [-258, -38, -0.5]].forEach(([x, y, a], i) => folha(g, x, y, a + Math.sin(t * 2 + i) * 0.05, 17, "#A08A66"));
      for (let i = 0; i < 34; i++) { const c = curva(RAMO[i % 3], 10), b = c[Math.floor(mix(0.25, 1, H(i, 21)) * (c.length - 1))], q = K(t, (p.seiva ?? NUNCA) + 0.9 + H(i, 22) * 1.5, 0.6); if (q > 0) folha(g, b[0] + (H(i, 23) - 0.5) * 70, b[1] + (H(i, 24) - 0.55) * 74, H(i, 25) * 6.283 + Math.sin(t * 1.7 + i) * 0.1, (15 + H(i, 26) * 11) * q, cor2("#7FA04A", "#B9CC6A", H(i, 27))); }
      uva(g, -190, -52, 1.2, K(t, (p.seiva ?? NUNCA) + 2.6, 0.7)); uva(g, -108, -20, 1, K(t, (p.seiva ?? NUNCA) + 2.9, 0.7));
      g.restore();
      // o cordão do jardineiro
      for (let i = 0; i < 5; i++) linha(g, curva([[538 + i * 5, 1062 + i * 24], [612, 1080 + i * 24], [690, 1066 + i * 24]], 6), K(t, (p.une ?? NUNCA) + 1.35 + i * 0.14, 0.35), { color: "#E8D3A2", lw: 9, seed: 90 + i, amp: 1 });
      // a seiva: da raiz para o ramo
      if (p.seiva != null && t > p.seiva) { const via = curva([[640, 1600], [640, 1440], [630, 1280], [620, 1140], [588, 1120], [518, 1076], [438, 1024], [352, 1000]], 12); linha(g, via, lim((t - p.seiva) / 1.6), { color: "rgba(255,206,96,.6)", lw: 15, seed: 95, amp: 0.8 });
        for (let j = 0; j < 18; j++) { const v = ((t - p.seiva) * 0.42 + j / 18) % 1; if (v > (t - p.seiva) / 1.6) continue; const q = via[Math.floor(v * (via.length - 1))]; brilho(g, q[0], q[1], 34, "255,220,120", 1); disco(g, q[0], q[1], 7, "#FFF3CF"); } }
    });
  };

  // ————————————————————————————————————————— a Palavra: a lâmpada no caminho
  DES.lampada = (g, t, p) => {
    fundo(g, "#14120F", "#0D0B0A", "#060504");
    const k = K(t, p.luz, 1.1), x = 330 + 210 * io((t - p.luz - 0.5) / 4.5), y = 1390, lx = x + 62, ly = y - 158;
    sol(g, lx, ly, 640 * k, "222,150,60", 0.95 * k); sol(g, lx, ly, 260 * k, "255,232,170", 0.95 * k); raios(g, lx, ly, 0.24 * k, { r0: 70, r1: 520, spin: t * 0.05 });
    const est = (l) => curva([[-60, y + 60 + l * 74], [260, y + 34 + l * 60], [560, y + 6 + l * 40], [860, y - 60 + l * 22], [1140, y - 150 + l * 10]], 12);
    const claro = (px) => k * lim(1.25 - Math.abs(px - lx - 90) / 560);
    for (const l of [-0.3, 1]) { const e = est(l); for (let i = 0; i < e.length - 3; i += 3) linha(g, e.slice(i, i + 4), 1, { color: `rgba(242,217,166,${0.9 * claro(e[i][0])})`, lw: 4, seed: 10 + i }); }
    for (let i = 0; i < 44; i++) { const u = H(i, 1), a = est(-0.3), b = est(1), j = Math.floor(u * (a.length - 1)), v = 0.15 + 0.7 * H(i, 2), px = a[j][0], py = mix(a[j][1], b[j][1], v); cheio(g, elipse(px, py, 15 + H(i, 3) * 15, 6 + H(i, 4) * 5, 14), "#C9A56A", 0.55 * claro(px)); }
    pessoa(g, x, y, 1.35, { cor: cor2("#1C1713", "#8A6438", k), tinta: cor2("#5A4830", "#FFE9B8", k), passo: t > p.luz + 0.5 ? t * 5 : 0, seed: 4, extra: (q) => { linha(q, [[18, -94], [36, -100], [46, -108]], 1, { color: cor2("#5A4830", "#FFE9B8", k), lw: 9, seed: 6, amp: 0.4 }); } });
    disco(g, lx, ly, 17, "#FFF3CF", k); linha(g, elipse(lx, ly, 26, 32, 20), 1, { color: cor2("#5A4830", "#F2D9A6", k), lw: 4, seed: 7 });
  };

  // ————————————————————————————————————————— os outros, e eu
  const GENTE = []; for (let j = 0; j < 5; j++) for (let i = 0; i < 8; i++) GENTE.push([118 + i * 121 + (j % 2) * 34 - 17 + (H(i, j) - 0.5) * 18, 770 + j * 82]);
  DES.outros = (g, t, p) => {
    fundo(g, "#241D18", "#181310", "#0A0807");
    const kl = K(t, p.outros, 1.2), km = K(t, p.mim ?? NUNCA, 0.9), mx = p.longe ? 770 : 540;
    sol(g, 540, 960, 800, "214,150,66", 0.55 * kl);
    GENTE.forEach(([x, y], i) => { const q = K(t, p.outros + H(i, 3) * 0.8, 0.7); if (q > 0) sol(g, x, y - 40, 74, "255,226,160", 0.5 * q); pessoa(g, x, y, 0.5, { cor: cor2("#2C241D", "#F2D9A6", q), tinta: cor2("#6E5A3E", "#FFF3D1", q), a: K(t, p.t0 + H(i, 5) * 0.4, 0.5), seed: 100 + i * 3, lw: 3.4 }); });
    if (km) { sol(g, mx, 1300, 620, "226,150,60", 0.95 * km); sol(g, mx, 1300, 280, "255,240,200", 0.95 * km); raios(g, mx, 1300, 0.32 * km, { r0: 150, r1: 620, spin: t * 0.04 });
      const o = (t - p.mim) / 1.1; if (o < 1) { g.save(); g.strokeStyle = `rgba(255,236,190,${0.8 * (1 - o)})`; g.lineWidth = 9 * (1 - o) + 1; g.beginPath(); g.arc(mx, 1300, 80 + 560 * S(o), 0, 7); g.stroke(); g.restore(); } }
    pessoa(g, mx, 1412, 1.28, { cor: cor2("#2A221C", "#F7E3B5", km), tinta: cor2("#A48A5E", "#FFF8E4", km), a: K(t, p.t0, 0.6), seed: 7, maos: p.mim ? 0.9 * km : 0, lw: 3 });
  };

  // ————————————————————————————————————————— três dons de graça: o perdão, a justiça, a salvação
  DES.dons = (g, t, p) => {
    p.ts.forEach((q, i) => { const y = 690 + i * 292, k = K(t, q, 0.9); if (k <= 0) return; brilho(g, 280, y, 210, "226,184,100", 0.8 * k);
      if (i === 0) { const f = [[196, y - 112], [364, y - 118], [370, y + 108], [190, y + 114]]; cheio(g, f, "#FBF3DF", k); linha(g, f.concat([f[0]]), k, { lw: 4, seed: 3 }); for (let j = 0; j < 6; j++) linha(g, [[214, y - 82 + j * 32], [214 + 90 + H(j, 1) * 40, y - 84 + j * 32]], K(t, q + 0.1 + j * 0.04, 0.4), { color: "rgba(70,48,34,.6)", lw: 4, seed: 5 + j });
        linha(g, [[176, y + 92], [386, y - 92]], K(t, q + 0.45, 0.35), { color: "#A3231A", lw: 15, seed: 12, amp: 1.6 }); }
      if (i === 1) { const r = curva([[248, y - 118], [280, y - 100], [312, y - 118], [392, y - 62], [364, y - 12], [328, y - 34], [344, y + 122], [216, y + 122], [232, y - 34], [196, y - 12], [168, y - 62], [248, y - 118]], 5); cheio(g, r, "#FFFDF6", k); linha(g, r, k, { lw: 4.4, seed: 20 }); for (const x of [250, 280, 310]) linha(g, curva([[x, y + 4], [x + (x - 280) * 0.12, y + 60], [x + (x - 280) * 0.3, y + 112]], 4), K(t, q + 0.4, 0.6), { color: "rgba(176,129,47,.7)", lw: 3, seed: x }); linha(g, curva([[228, y - 16], [280, y - 4], [332, y - 16]], 5), K(t, q + 0.5, 0.5), { color: "#B0812F", lw: 9, seed: 26 }); }
      if (i === 2) { const ab = io((t - q - 0.2) / 0.9), v = curva([[198, y + 122], [198, y - 50], [280, y - 128], [362, y - 50], [362, y + 122]], 8); cheio(g, v, "#FFE7AE", k); brilho(g, 280, y + 10, 190, "255,206,90", k); linha(g, v, k, { lw: 6, seed: 30 }); const w = mix(164, 52, ab), pt = [[198, y - 48], [198 + w * 0.5, y - mix(126, 92, ab)], [198 + w, y - mix(48, 30, ab)], [198 + w, y + 122 + 18 * ab], [198, y + 122]]; cheio(g, pt, "#8A5A34", k); linha(g, pt.concat([pt[0]]), k, { lw: 4, seed: 31 }); linha(g, [[160, y + 124], [400, y + 124]], k, { lw: 4, seed: 32 }); }
    });
  };

  // ————————————————————————————————————————— a cruz: "por mim"
  DES.calvario = (g, t, p) => {
    fundo(g, "#1F1A22", "#4A2B24", "#120D0B");
    const k = K(t, p.t0, 1.4), m = K(t, p.mim, 1.2);
    sol(g, 540, 1060, 900, "206,104,50", 0.85 * k); sol(g, 540, 1040, 420 + 160 * m, "255,214,140", 0.7 * k + 0.35 * m); raios(g, 540, 1000, 0.2 * k + 0.16 * m, { r0: 190, r1: 1100, spin: t * 0.02, n: 34 });
    for (let j = 0; j < 5; j++) { const y = 800 + j * 74, x = ((j * 330 + t * 9) % 1500) - 200; g.save(); g.globalAlpha = 0.2 * k; cheio(g, curva([[x - 190, y], [x - 60, y - 22], [x + 90, y - 12], [x + 220, y], [x + 40, y + 16], [x - 190, y]], 6), j % 2 ? "#7A3B2A" : "#D98A5A"); g.restore(); }
    for (const [q, s] of [[[[522, 760], [558, 760], [560, 1330], [520, 1330]], 1], [[[402, 876], [678, 876], [678, 912], [402, 912]], 2]]) { cheio(g, q, "#241510", k); linha(g, q.concat([q[0]]), k, { color: "#F2C98A", lw: 4, seed: s }); }
    const mo = curva([[-60, 1560], [160, 1440], [380, 1330], [540, 1300], [700, 1326], [930, 1450], [1140, 1560]], 10); cheio(g, mo.concat([[1140, 1960], [-60, 1960]]), "#160F0C"); linha(g, mo, k, { color: "#C98B54", lw: 4, seed: 5 });
    if (m) sol(g, 700, 1290, 170, "255,226,160", 0.8 * m);
    pessoa(g, 706, 1336, 0.74, { cor: cor2("#2A1D17", "#F2D9A6", m), tinta: "#F2C98A", a: k, seed: 9, maos: 0.85 * m });
  };

  // ————————————————————————————————————————— o pai que clama, e o menino que se levanta
  DES.pai = (g, t, p) => {
    fundo(g, "#23201E", "#1B1613", "#0B0908");
    const c = io((t - p.cura) / 1.0), k = K(t, p.t0, 1);
    g.save(); g.translate(0, -62);
    sol(g, 540, 1240, 520, "150,100,52", 0.5 * k); if (c) { sol(g, 620, 1200, 760, "226,150,60", 0.9 * c); sol(g, 620, 1230, 330, "255,236,190", 0.8 * c); raios(g, 640, 1230, 0.28 * c, { r0: 210, r1: 820, spin: t * 0.03 }); }
    linha(g, [[90, 1452], [990, 1456]], k, { color: OURO, lw: 3.4, seed: 2 });
    pessoa(g, 420, 1448, 2.15, { cor: "#4A3626", tinta: OURO2, a: k, seed: 3, maos: mix(K(t, p.clama, 0.8), 0.35, c), lw: 2.3, extra: (q) => { cheio(q, elipse(0, -138, 13, 16, 18), "#C79A70"); cheio(q, curva([[-13, -134], [-14, -114], [0, -94], [14, -114], [13, -134], [0, -125], [-13, -134]], 6), "#33241A"); } });
    if (!c && t > p.clama) for (let j = 0; j < 6; j++) { const v = ((t - p.clama) * 0.7 + j / 6) % 1; disco(g, 420 + (j % 2 ? 14 : -14), 1160 + v * 190, 5, "#BFD3DA", 0.9 * Math.sin(v * 3.14)); }
    pessoa(g, mix(860, 700, c), mix(1430, 1448, c), 1.4, { cor: cor2("#5E4B38", "#F2D9A6", c), tinta: cor2("#C9AE7C", "#FFF8E4", c), a: k, seed: 6, gira: mix(-1.5, 0, c), maos: 0.95 * lim(c * 2 - 1), lw: 2.6 });
    g.restore();
  };

  // ————————————————————————————————————————— o Evangelho aberto
  DES.evangelho = (g, t, p) => {
    const k = K(t, p.t0, 1), l = K(t, p.luz, 1.4), y = 1130 + Math.sin(t * 1.3) * 5;
    brilho(g, 540, y - 30, 420 + 380 * l, "226,184,100", 0.6 * k + 0.4 * l);
    if (l) { estilo("paper"); g.save(); g.globalAlpha = 0.5 * l; G.rays(g, 540, y - 30, { n: 34, r0: 300, r1: 300 + 220 * l, color: "#B0812F", lw: 5, spin: t * 0.03, seed: 5 }); g.restore(); }
    livro(g, 540, y, 380, k, false);
    for (let i = 0; i < 22; i++) { const v = ((t - p.luz) * 0.28 + i / 22) % 1; if (t < p.luz + v * 3) continue; disco(g, 540 + (H(i, 1) - 0.5) * 620 * (0.4 + v), y - 20 - v * 420, 4 + H(i, 2) * 6, "#C9983C", 0.9 * Math.sin(v * 3.14)); }
  };

  // ————————————————————————————————————————— o pergaminho do Credo
  const CREDO = [["Creio em Deus Pai todo-poderoso,", "criador do céu e da terra."], ["E em Jesus Cristo, seu único Filho, nosso Senhor,", "que foi concebido pelo Espírito Santo,", "nasceu da virgem Maria, padeceu sob Pôncio Pilatos,", "foi crucificado, morto e sepultado; desceu ao inferno;", "ao terceiro dia ressurgiu dos mortos; subiu ao céu", "e está sentado à direita de Deus Pai todo-poderoso,", "de onde há de vir para julgar os vivos e os mortos."], ["Creio no Espírito Santo, na santa Igreja católica,", "na comunhão dos santos, na remissão dos pecados,", "na ressurreição do corpo e na vida eterna."]];
  DES.credo = (g, t, p) => {
    const ab = io((t - p.t0) / 1.1), y0 = p.y0 || 600, alt = 806 * ab, x0 = 92, x1 = 988;
    brilho(g, 540, y0 + 380, 720, "226,184,100", 0.6 * ab);
    cheio(g, [[x0, y0], [x1, y0 - 4], [x1 - 6, y0 + alt], [x0 + 8, y0 + alt + 4]], "#F6E8C6"); linha(g, [[x0, y0], [x0 + 8, y0 + alt]], 1, { lw: 4, seed: 2 }); linha(g, [[x1, y0], [x1 - 6, y0 + alt]], 1, { lw: 4, seed: 3 });
    let y = y0 + 84, n = 0;
    CREDO.forEach((parte, i) => {
      const h = K(t, p.partes?.[i] ?? NUNCA, 0.6), ap = p.partes?.[i + 1] != null && t > p.partes[i + 1] ? 1 : 0;
      if (h > 0) { cheio(g, [[x0 + 22, y - 46], [x0 + 22 + 850 * h, y - 48], [x0 + 22 + 850 * h, y - 32 + parte.length * 53], [x0 + 22, y - 30 + parte.length * 53]], "#E2B85C", 0.62 - 0.3 * ap); linha(g, [[x0 + 30, y - 40], [x0 + 30, y - 36 + parte.length * 53]], h, { color: VINHO, lw: 9, seed: 40 + i }); }
      parte.forEach((s, j) => { const q = lim((t - p.t0 - 0.35 - n * (p.passo || 0.16)) / 0.6); n++; if (q > 0 && y < y0 + alt - 20) { g.save(); g.beginPath(); g.rect(x0, y - 50, 40 + 856 * q, 74); g.clip(); texto(g, s, x0 + 56, y, { font: '600 38px "Cormorant Garamond"', cor: j ? "#3B2B22" : VINHO }); g.restore(); } y += 53; });
      y += 28;
    });
    for (const [yy, s] of [[y0 - 8, 5], [y0 + alt, 8]]) { const r = [[x0 - 34, yy - 24], [x1 + 34, yy - 26], [x1 + 34, yy + 24], [x0 - 34, yy + 26]]; cheio(g, r, "#B98A50"); linha(g, r.concat([r[0]]), 1, { lw: 4, seed: s }); for (const x of [x0 - 48, x1 + 48]) { cheio(g, elipse(x, yy, 18, 34, 20), "#7A5230"); linha(g, elipse(x, yy, 18, 34, 20), 1, { lw: 3.4, seed: s + 1 }); } }
  };

  // ————————————————————————————————————————— criador do céu e da terra
  DES.criacao = (g, t, p) => {
    const c = K(t, p.ceu, 1.6), te = K(t, p.terra, 1.6);
    fundo(g, cor2("#0B0A0C", "#152040", c), cor2("#0B0A0C", "#6A4A58", te), cor2("#0B0A0C", "#E6A65C", te * 0.9), "#0B0A0C");
    ceuEstrelado(g, t, p.ceu - 0.3, 120, 1 - 0.35 * te, 1000);
    if (te) { sol(g, 540, 1180, 900 * te, "250,180,90", 0.95 * te); sol(g, 540, 1180, 300, "255,240,200", te); raios(g, 540, 1180, 0.26 * te, { r0: 130, r1: 1100, spin: t * 0.02, n: 36 }); disco(g, 540, mix(1330, 1180, te), 74, "#FFF3CF", te); }
    [[1290, "#7A5560", 1, 120], [1370, "#4E3C46", 5, 150], [1470, "#2C2A30", 9, 110]].forEach(([y, cor, s, h], j) => { const pts = []; for (let i = 0; i <= 14; i++) pts.push([-60 + i * 86, y - h * H(i, s) * te + (j === 0 ? 20 : 0) + (1 - te) * 260]); const cr = curva(pts, 5); if (te > 0.02) { cheio(g, cr.concat([[1160, 1960], [-60, 1960]]), cor, te); linha(g, cr, te, { color: "rgba(255,222,160,.6)", lw: 3.4, seed: 20 + s }); } });
    if (te) for (let i = 0; i < 26; i++) { const y = 1500 + i * 13, x = 540 + (H(i, 4) - 0.5) * (180 + i * 34), w = 26 + H(i, 5) * 70; linha(g, [[x - w + Math.sin(t * 1.4 + i) * 10, y], [x + w, y]], te, { color: `rgba(255,226,160,${0.55 - i * 0.013})`, lw: 4, seed: 60 + i }); }
  };

  // ————————————————————————————————————————— a ponte de perto: a cruz sobre o abismo (Domingo 6), com a câmera na pessoa
  DES.ponte = (g, t, p) => {
    g.fillStyle = "#14100D"; g.fillRect(0, 0, 1080, 1920);
    camera(g, t, p.cam, () => DES.abismo(g, t, p));
    if (p.pisa && t > p.pisa) { const o = (t - p.pisa) / 1; if (o < 1) { g.save(); g.strokeStyle = `rgba(255,236,190,${0.85 * (1 - o)})`; g.lineWidth = 10 * (1 - o) + 1; g.beginPath(); g.ellipse(p.px || 540, p.py || 1150, 60 + 520 * S(o), 20 + 150 * S(o), 0, 0, 7); g.stroke(); g.restore(); } }
  };
})();
