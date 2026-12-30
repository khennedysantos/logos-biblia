/* Desenhos à mão do vídeo da palavra Aleluia, com o motor da Animation Studio (motorDesenho() no comum.cjs) e as ferramentas
   de ../tracos.js. O fio de tudo é a voz: uma linha dourada que sai de uma pessoa, chama as outras, passa pela Páscoa e pela
   ceia, some depois da cruz e volta no Apocalipse como um mar. Nada de figura de Deus nem de Cristo: só lugares, coisas e luz. */
(() => {
  const { S, K, H, TINTA, OURO, OURO2, CREME, VINHO, estilo, corta, linha, mancha, cheio, elipse, curva, brilho, texto, ceuEstrelado, ovelha } = window.TRACOS;
  const DES = {};
  const mix = (a, b, k) => a + (b - a) * k;
  const io = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
  const cai = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x);
  const lim = (x) => Math.max(0, Math.min(1, x));
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const cor2 = (a, b, k) => { const x = hex(a), y = hex(b); return `rgb(${x.map((v, i) => Math.round(mix(v, y[i], lim(k)))).join(",")})`; };
  const sol = (g, x, y, r, cor, a = 1) => { g.save(); g.globalCompositeOperation = "screen"; brilho(g, x, y, r, cor, a); g.restore(); };
  const disco = (g, x, y, r, cor, a = 1) => { if (a <= 0) return; g.save(); g.globalAlpha *= a; g.fillStyle = cor; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.restore(); };
  const fundo = (g, ...cs) => { const f = g.createLinearGradient(0, 0, 0, 1920); cs.forEach((c, i) => f.addColorStop(i / (cs.length - 1), c)); g.fillStyle = f; g.fillRect(0, 0, 1080, 1920); };
  const recorte = (g, pts, fn) => { g.save(); g.beginPath(); pts.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q))); g.closePath(); g.clip(); fn(); g.restore(); };

  DES.papel = (g) => { g.drawImage(G.paperTex, 0, 0); };

  // a voz: a linha dourada que vibra (amp = a força dela; env = onde ela é mais forte)
  const voz = (g, x0, x1, y, amp, t, { k = 1, a = 1, cor = OURO2, lw = 5, fase = 0, luz = 0.5, passo = 9, y1 = y, escuro = true } = {}) => {
    if (k <= 0 || a <= 0) return;
    const pts = [], n = Math.max(2, Math.round((x1 - x0) / passo));
    for (let i = 0; i <= n; i++) { const u = i / n, e = Math.sin(Math.PI * u) ** 0.7; pts.push([mix(x0, x1, u), mix(y, y1, u) + e * amp * (Math.sin(u * 34 - t * 9 + fase) * 0.62 + Math.sin(u * 71 + t * 13 + fase * 2) * 0.28)]); }
    const p = corta(pts, k);
    if (p.length < 2) return;
    g.save(); g.globalAlpha *= a; g.lineJoin = g.lineCap = "round"; g.beginPath(); p.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q)));
    if (escuro) { g.globalCompositeOperation = "screen"; g.strokeStyle = `rgba(226,160,70,${0.3 * luz})`; g.lineWidth = lw * 6; g.stroke(); g.strokeStyle = `rgba(240,190,110,${0.45 * luz})`; g.lineWidth = lw * 2.6; g.stroke(); g.globalCompositeOperation = "source-over"; }
    g.strokeStyle = cor; g.lineWidth = lw; g.stroke(); g.restore();
    return p[p.length - 1];
  };
  // o som que se espalha: arcos que crescem a partir da boca
  const ondas = (g, x, y, t, t0, { cada = 0.42, vel = 430, vida = 2, a0 = -Math.PI * 0.92, a1 = -Math.PI * 0.08, a = 1, lw = 6, ate = 1e9, cor = "242,217,166" } = {}) => {
    for (let i = 0; ; i++) {
      const ti = t0 + i * cada; if (ti > t || ti > ate) break;
      const v = t - ti; if (v > vida) continue;
      const r = 60 + v * vel, al = a * (1 - v / vida) * lim(v / 0.15);
      linha(g, elipse(x, y, r, r, 46, a0, a1), 1, { color: `rgba(${cor},${0.75 * al})`, lw: lw * (1 - 0.5 * v / vida), seed: 300 + (i % 9), amp: 2.4, step: 20 });
    }
  };
  // uma pessoa de túnica, sem rosto (y = o chão); maos 0..1 = os braços que se levantam
  const pessoa = (g, x, y, s, { cor = "#1A1512", tinta = OURO, a = 1, seed = 1, maos = 0, lw = 3 } = {}) => {
    if (a <= 0) return;
    g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(s, s);
    if (maos > 0) for (const l of [-1, 1]) {
      const c = [l * 17, -98], co = [l * mix(24, 42, maos), mix(-62, -112, maos)], m = [l * mix(22, 50, maos), mix(-34, -168, maos)];
      g.lineCap = g.lineJoin = "round"; g.strokeStyle = tinta; g.lineWidth = 15; g.beginPath(); g.moveTo(...c); g.lineTo(...co); g.lineTo(...m); g.stroke();
      g.strokeStyle = cor; g.lineWidth = 15 - lw * 1.7; g.stroke();
    }
    const corpo = curva([[-30, 0], [-26, -60], [-22, -104], [0, -118], [22, -104], [26, -60], [32, 0]], 6), cab = elipse(0, -140, 18, 21, 20);
    cheio(g, corpo, cor); cheio(g, cab, cor);
    linha(g, corpo.concat([[-30, 0]]), 1, { color: tinta, lw, seed, amp: 0.7 }); linha(g, cab, 1, { color: tinta, lw, seed: seed + 1, amp: 0.5 });
    g.restore();
  };

  // ————————————————————————————————————————— 0. uma pessoa diz a palavra
  DES.ordem = (g, t, p) => {
    fundo(g, "#241E19", "#171310", "#0C0A08");
    const f = 1 + 0.06 * Math.sin(t * 5);
    sol(g, 540, 1130, 520 * f, "196,120,46", 0.75); sol(g, 540, 1130, 220, "255,220,150", 0.6);
    ondas(g, 540, 1130, t, p.t0, { ate: p.ate ?? 1e9 });
    if (p.tb && t > p.tb) { const v = t - p.tb; sol(g, 540, 800, 900, "226,150,62", Math.exp(-v * 2.2)); ondas(g, 540, 1130, t, p.tb, { cada: 0.12, vel: 900, vida: 1.1, ate: p.tb + 0.4, lw: 10 }); }
    linha(g, [[120, 1404], [960, 1404]], 1, { color: "rgba(212,174,106,.6)", lw: 3, seed: 4 });
    pessoa(g, 540, 1400, 1.72, { maos: K(t, p.tb ?? 1e9, 0.7), seed: 7, cor: "#2A211A", tinta: OURO2, lw: 2.4 });
  };

  // ————————————————————————————————————————— 1. duas palavras coladas: os dois pedaços de pergaminho
  DES.coladas = (g, t, p) => {
    const k = K(t, p.t0, 0.8), sep = io((t - p.sep) / 0.9) * (1 - io((t - p.junta) / 0.55)), d = 40 * sep, bate = t > p.junta + 0.5 ? Math.exp(-(t - p.junta - 0.5) * 5) : 0;
    const y = 760, h = 400, kh = K(t, p.h, 0.7), ky = K(t, p.y, 0.7), kj = K(t, p.junta + 0.5, 1);
    if (kj > 0) { brilho(g, 540, y + 200, 640, "212,174,106", 0.9 * kj); estilo("paper"); g.save(); g.globalAlpha = 0.3 * kj; G.rays(g, 540, y + 200, { n: 34, r0: 470, r1: 760, color: OURO, lw: 5, spin: t * 0.04, seed: 8 }); g.restore(); }
    const parte = (x, w, heb, tam, l, s, kk, ang, seed) => {
      g.save(); g.globalAlpha *= k; g.translate(x + w / 2, y + h / 2 + 30 * (1 - k) - 14 * bate); g.rotate(ang * sep); g.translate(-w / 2, -h / 2);
      estilo("paper"); G.tornPaper(g, 0, 0, w, h, { fill: "#FBF6EA", seed, tear: 5 });
      if (kk > 0) { g.save(); g.globalAlpha *= 0.55 * kk * (1 - kj); g.fillStyle = "#F0DDB0"; g.fillRect(16, 16, w - 32, h - 32); g.restore(); }
      texto(g, heb, w / 2, 178, { font: `400 ${tam}px Cardo`, cor: VINHO, al: "center" });
      texto(g, l, w / 2, 292, { font: "600 44px Inter", cor: "#6D665A", al: "center", a: kk });
      texto(g, s, w / 2, 360, { font: '600 62px "Cormorant Garamond"', cor: TINTA, al: "center", a: kk });
      g.restore();
    };
    // o hebraico se lê da direita para a esquerda: halelu à direita, Yah à esquerda
    parte(118 - d, 372, "יָהּ", 178, "Yah", "o SENHOR", ky, -0.045, 5);
    parte(478 + d, 484, "הַלְלוּ", 178, "halelu", "louvai", kh, 0.04, 9);
    if (bate > 0.03) for (let i = 0; i < 22; i++) { const v = t - p.junta - 0.5, an = H(i, 3) * 6.28; disco(g, 484 + Math.cos(an) * 420 * S(v * 1.4), y + 200 + Math.sin(an) * 260 * S(v * 1.4), 3 + H(i, 5) * 4, "#B8862E", 1 - v / 0.8); }
  };

  // ————————————————————————————————————————— 2. o plural: a voz que chama os outros
  const GENTE = (() => { const l = []; for (let j = 7; j >= 0; j--) { const n = 5 + j, s = 0.92 - j * 0.075; for (let i = 0; i < n; i++) l.push({ x: 540 + (i - (n - 1) / 2) * (1040 / n) * (0.98 - 0.008 * j) + (H(i, j) - 0.5) * 26, y: 1306 - j * 58 + (H(i, j, 4) - 0.5) * 8, s, j }); } return l; })();
  DES.chamar = (g, t, p) => {
    fundo(g, "#1E1915", "#171310", "#0C0A08");
    const ox = 540, oy = 1190, r = Math.max(0, (t - p.chama) * 330), viz = K(t, p.viz, 0.8), tudo = lim((t - p.chama) / 2.4);
    sol(g, ox, 1180, 300 + 760 * tudo, "196,120,46", 0.55 + 0.35 * tudo);
    const doisLados = (q) => q.j === 0 && Math.abs(q.x - 540) > 100 && Math.abs(q.x - 540) < 280;
    for (const [i, q] of GENTE.entries()) {
      if (q.j === 0 && Math.abs(q.x - 540) < 90) continue;                    // o lugar de quem chamou
      const dist = Math.hypot(q.x - ox, (q.y - 1306) * 1.7), c = Math.max(doisLados(q) ? viz : 0, lim((r - dist) / 80));
      const k = K(t, p.t0 + H(i, 6) * 0.9, 0.7);
      if (c > 0) sol(g, q.x, q.y - 100 * q.s, 130 * q.s, "242,190,110", 0.6 * c);
      pessoa(g, q.x, q.y, q.s, { cor: cor2("#17120F", "#5A3F22", c), tinta: c > 0 ? cor2("#6E5C40", OURO2, c) : "rgba(212,174,106,.3)", a: k * (0.62 + 0.38 * c), seed: 100 + i * 4, maos: S(c) * (0.8 + 0.2 * Math.sin(t * 3 + i)), lw: 2.6 });
    }
    for (let i = 0; i < 9; i++) { const v = t - p.chama - i * 0.36; if (v < 0 || v > 2.4) continue; linha(g, elipse(ox, 1300, 60 + v * 330, 24 + v * 170, 50), 1, { color: `rgba(242,217,166,${0.5 * (1 - v / 2.4)})`, lw: 4, seed: 200 + i, amp: 2, step: 22 }); }
    ondas(g, ox, 1168, t, p.t0, { cada: 0.5, vel: 380, vida: 2, a: 0.8 });
    linha(g, [[60, 1404], [1020, 1404]], 1, { color: "rgba(212,174,106,.5)", lw: 3, seed: 4 });
    pessoa(g, ox, 1400, 1.24, { maos: 1, seed: 7, cor: "#3A2B1D", tinta: OURO2, lw: 2.8 });
  };

  // ————————————————————————————————————————— 3 e 9. a estante: os livros da Bíblia, e os que têm a palavra
  const AT = [["Gênesis", "Êxodo", "Levítico", "Números", "Deuteronômio", "Josué", "Juízes", "Rute", "1 Samuel", "2 Samuel", "1 Reis", "2 Reis", "1 Crônicas"], ["2 Crônicas", "Esdras", "Neemias", "Ester", "Jó", "Salmos", "Provérbios", "Eclesiastes", "Cantares", "Isaías", "Jeremias", "Lamentações", "Ezequiel"], ["Daniel", "Oseias", "Joel", "Amós", "Obadias", "Jonas", "Miqueias", "Naum", "Habacuque", "Sofonias", "Ageu", "Zacarias", "Malaquias"]];
  const NT = [["Mateus", "Marcos", "Lucas", "João", "Atos", "Romanos", "1 Coríntios", "2 Coríntios", "Gálatas", "Efésios", "Filipenses", "Colossenses", "1 Tessalon.", "2 Tessalon."], ["1 Timóteo", "2 Timóteo", "Tito", "Filemom", "Hebreus", "Tiago", "1 Pedro", "2 Pedro", "1 João", "2 João", "3 João", "Judas", "Apocalipse"]];
  const LARGO = { Salmos: 1.75, Isaías: 1.25, Jeremias: 1.2, Gênesis: 1.2, Mateus: 1.2, Lucas: 1.2, Atos: 1.25, Apocalipse: 1.5, Obadias: 0.72, Ageu: 0.72, Naum: 0.76, Joel: 0.78, Rute: 0.78, Filemom: 0.72, Tito: 0.76, "2 João": 0.72, "3 João": 0.72, Judas: 0.74 };
  const COURO = ["#5B2A22", "#3E3A2A", "#4A3526", "#2F3B3C", "#54402A", "#46262A"];
  const PRAT = (nt) => {
    const e = nt ? NT : AT, h = nt ? 268 : 196, y0 = nt ? 1076 : 940, dy = nt ? 316 : 222, out = [];
    e.forEach((l, j) => { const tot = l.reduce((s, n) => s + (LARGO[n] || 1), 0), u = 872 / tot; let x = 104; l.forEach((n, i) => { const w = u * (LARGO[n] || 1), al = h - 10 - H(i, j, 7) * 26; out.push({ n, x, w, y: y0 + j * dy, h: al, cor: COURO[Math.floor(H(i, j, 2) * 6)], i, j }); x += w; }); });
    return { out, y0, dy, n: e.length, h };
  };
  const P1 = PRAT(false), P2 = PRAT(true);
  DES.estante = (g, t, p) => {
    const P = p.nt ? P2 : P1, k = K(t, p.t0, 0.9), ka = K(t, p.acha, 0.9), apaga = 1 - 0.55 * Math.max(ka, K(t, p.some ?? 1e9, 1));
    fundo(g, "#211B16", "#171310", "#0C0A08");
    const alvo = P.out.find((l) => l.n === p.livro);
    sol(g, 540, 1000, 760, "150,92,40", 0.42 * k * apaga);
    for (let j = 0; j < P.n; j++) { const y = P.y0 + j * P.dy; cheio(g, [[84, y], [996, y], [996, y + 18], [84, y + 18]], "#3A2A1C", k); linha(g, [[84, y], [996, y], [996, y + 18], [84, y + 18], [84, y]], k, { color: "rgba(212,174,106,.6)", lw: 2.6, seed: 5 + j }); }
    const livro = (l, i, luz, z, tira) => {
      const kk = K(t, p.t0 + 0.1 + i * 0.018, 0.5); if (kk <= 0) return;
      g.save(); g.globalAlpha *= kk; g.translate(l.x + l.w / 2, l.y - tira + (1 - kk) * -26); g.scale(z, z);
      const w = l.w - 5, q = [[-w / 2, 0], [-w / 2, -l.h], [w / 2, -l.h], [w / 2, 0]];
      cheio(g, q, luz > 0 ? cor2(l.cor, "#A8322A", luz) : l.cor, luz > 0 ? 1 : apaga);
      g.globalAlpha *= luz > 0 ? 1 : apaga;
      linha(g, q.concat([q[0]]), 1, { color: luz > 0 ? OURO2 : "rgba(212,174,106,.55)", lw: luz > 0 ? 3 : 2, seed: 20 + i, amp: 0.5 });
      for (const f of [0.09, 0.91]) linha(g, [[-w / 2 + 3, -l.h * f], [w / 2 - 3, -l.h * f]], 1, { color: luz > 0 ? OURO2 : "rgba(212,174,106,.5)", lw: 2, seed: 70 + i, amp: 0.3 });
      g.save(); g.translate(0, -l.h / 2); g.rotate(-Math.PI / 2); const tam = p.nt ? 33 : l.n.length > 10 ? 27 : 30; texto(g, l.n, 0, tam * 0.32, { font: `600 ${Math.min(tam + (luz > 0 ? 8 : 0), w * 0.92)}px "Cormorant Garamond"`, cor: luz > 0 ? "#FFF3D1" : "#E4D3AE", al: "center" }); g.restore();
      g.restore();
    };
    P.out.forEach((l, i) => { if (l !== alvo) livro(l, i, 0, 1, 0); });
    // onde se procura e não se acha: um contorno que passa e se apaga
    (p.busca || []).forEach(([t0, a, b, ate], z) => {
      const kb = K(t, t0, 0.6) * (1 - K(t, ate, 0.5)); if (kb <= 0) return;
      for (let j = 0; j < P.n; j++) { const ls = P.out.filter((l, i) => i >= a && i <= b && l.j === j); if (!ls.length) continue; const x0 = ls[0].x - 5, x1 = ls[ls.length - 1].x + ls[ls.length - 1].w, y = ls[0].y;
        g.save(); g.globalCompositeOperation = "screen"; g.fillStyle = `rgba(214,150,70,${0.22 * kb})`; g.fillRect(x0, y - P.h, x1 - x0, P.h); g.restore();
        linha(g, [[x0, y - 2], [x0, y - P.h - 4], [x1, y - P.h - 4], [x1, y - 2], [x0, y - 2]], K(t, t0, 0.6), { color: OURO2, lw: 4.4, seed: 90 + z + j, alpha: kb }); }
    });
    // a linha da voz por cima da estante: onde a palavra some, a linha fica reta e apagada
    if (p.linha) voz(g, 90, 990, P.y0 - P.h - 44, 34 * (1 - io((t - p.some) / 1.2)) + 46 * ka, t, { a: k * (1 - 0.72 * K(t, p.some, 1.2) + 0.72 * ka), luz: 1 - K(t, p.some, 1.2) + ka, lw: 5 });
    if (ka > 0) { const lx = alvo.x + alvo.w / 2, ly = alvo.y - alvo.h / 2; sol(g, lx, ly - 20, 420 * ka, "236,170,84", ka * (0.9 + 0.1 * Math.sin(t * 3))); sol(g, lx, ly - 20, 190, "255,230,170", 0.7 * ka); }
    livro(alvo, P.out.indexOf(alvo), ka, 1 + 0.3 * ka, 26 * ka);
  };

  // ————————————————————————————————————————— 4, 5 e 11. o vale: os espinhos que viram cinza e o sol que nasce (Sl 104:35; 150:6)
  const RAMOS = (() => { const l = []; for (let i = 0; i < 15; i++) { const x = 30 + i * 74 + (H(i, 1) - 0.5) * 30, h = 210 + H(i, 2) * 250, v = (H(i, 3) - 0.5) * 210, b = 1330 + H(i, 4) * 60; l.push(curva([[x, b], [x + v * 0.1 - 24, b - h * 0.3], [x + v * 0.5 + 34, b - h * 0.62], [x + v, b - h * 0.86], [x + v * 1.6 + 26, b - h]], 9)); } return l; })();
  const COLINAS = [[[-60, 1010], [150, 930], [330, 975], [560, 905], [790, 960], [980, 900], [1140, 940]], [[-60, 1120], [200, 1050], [450, 1110], [700, 1040], [900, 1090], [1140, 1030]], [[-60, 1290], [230, 1215], [520, 1262], [820, 1200], [1140, 1250]]].map((c) => curva(c, 10));
  DES.vale = (g, t, p) => {
    const L = io((t - p.sol) / 3.2), k = K(t, p.t0, 0.9);
    fundo(g, cor2("#1B1715", "#F6E3B4", L), cor2("#241B18", "#FAE9C6", L), cor2("#120E0C", "#E9D6A8", L));
    if (L < 1) { sol(g, 540, 1010, 720, "150,54,30", 0.75 * k * (1 - L)); sol(g, 540, 1000, 330, "214,110,60", 0.4 * k * (1 - L)); }
    const sy = mix(1080, 770, L);
    if (L > 0) { brilho(g, 540, sy, 760, "240,176,80", L); estilo("paper"); g.save(); g.globalAlpha = 0.5 * L; G.rays(g, 540, sy, { n: 34, r0: 150, r1: 980, color: "#E9B85C", lw: 6, spin: t * 0.03, seed: 5 }); g.restore(); disco(g, 540, sy, 104, "#FFF3CF", L); linha(g, elipse(540, sy, 104, 104, 40), 1, { color: "#D99A3A", lw: 4, seed: 6, alpha: L }); }
    // as colinas: noite → manhã
    const C1 = ["#241D19", "#1E1815", "#171210"], C2 = ["#CFC79A", "#B4BA82", "#94A568"];
    COLINAS.forEach((c, i) => {
      cheio(g, c.concat([[1140, 2000], [-60, 2000]]), cor2(C1[i], C2[i], L), 1); linha(g, c, k, { color: L > 0.5 ? "rgba(74,66,40,.75)" : "rgba(212,174,106,.35)", lw: 3, seed: 10 + i });
      if (L > 0.05) for (let j = 0; j < 16; j++) { const q = c[Math.floor(H(i, j, 3) * (c.length - 1))]; linha(g, [[q[0], q[1] + 24 + H(i, j) * 60], [q[0] + 24, q[1] + 30 + H(i, j) * 60]], K(t, p.sol + 0.8 + H(j, i) * 1.4, 0.5), { color: "rgba(74,82,40,.5)", lw: 2.6, seed: 40 + i * 20 + j }); }
      // o rio que aparece com a luz
      if (i === 2 && L > 0.1) { const rio = curva([[610, 1238], [560, 1256], [640, 1284], [590, 1330], [470, 1392], [520, 1500], [420, 1680], [470, 1960]], 12), n = Math.max(2, Math.round(rio.length * L)), la = (j) => 5 + 170 * (j / rio.length) ** 1.7, r2 = rio.slice(0, n), mg = r2.map(([x, y], j) => [x - la(j), y]).concat(r2.map(([x, y], j) => [x + la(j), y]).reverse()); cheio(g, mg, "#9CC0C2", 0.95 * L); linha(g, r2.map(([x, y], j) => [x - la(j), y]), 1, { color: "rgba(70,96,96,.55)", lw: 3, seed: 36 }); linha(g, r2.map(([x, y], j) => [x + la(j), y]), 1, { color: "rgba(70,96,96,.55)", lw: 3, seed: 37 }); for (let j = 24; j < n; j += 9) linha(g, [[r2[j][0] - la(j) * 0.4, r2[j][1]], [r2[j][0] + la(j) * 0.35, r2[j][1] + 3]], 1, { color: "rgba(255,255,255,.6)", lw: 3, seed: 50 + j }); }
    });
    // a árvore (cresce com o sol), as ovelhas, as pessoas e os pássaros
    if (L > 0.2) {
      const ka = K(t, p.sol + 1, 1.6), x = 880, y = 1262;
      linha(g, curva([[x, y], [x - 6, y - 90], [x + 6, y - 190 * ka]], 6), ka, { color: "#5C4430", lw: 17, seed: 60 }); linha(g, [[x, y - 100], [x - 62, y - 176]], ka, { color: "#5C4430", lw: 8, seed: 61 }); linha(g, [[x + 2, y - 120], [x + 64, y - 196]], ka, { color: "#5C4430", lw: 8, seed: 62 });
      for (let i = 0; i < 9; i++) { const an = i * 0.7, r = i ? 78 : 0, kf = K(t, p.sol + 1.6 + i * 0.09, 0.7), f = elipse(x + Math.cos(an) * r * 1.15, y - 236 + Math.sin(an) * r * 0.72, 58 * kf, 48 * kf, 16); mancha(g, f, i % 2 ? "#7F9A55" : "#93AB62", 0.95 * kf, 70 + i); if (kf > 0.9) linha(g, f.slice(2, 9), 1, { color: "rgba(60,74,34,.6)", lw: 2.6, seed: 80 + i }); }
      [[170, 1330, 1.0], [286, 1360, 0.85], [90, 1384, 0.8]].forEach(([x1, y1, s], i) => ovelha(g, x1, y1, s, { seed: 5 + i, a: K(t, p.sol + 1.6 + i * 0.15, 0.6) }));
    }
    if (p.ave && t > p.ave) for (let i = 0; i < 15; i++) {
      const v = t - p.ave - H(i, 1) * 0.8; if (v < 0) continue;
      const x = 1120 - v * (150 + H(i, 2) * 60) + (i % 5) * 52 - 60, y = 1010 - v * 62 - (i % 5) * 34 + H(i, 3) * 140, b = Math.sin(t * 11 + i * 2) * 13, s = 0.8 + H(i, 4) * 0.7;
      linha(g, curva([[x - 28 * s, y - b * s], [x - 12 * s, y - 6 * s], [x, y + 3], [x + 12 * s, y - 6 * s], [x + 28 * s, y - b * s]], 4), 1, { color: "#4A3A2A", lw: 4, seed: 100 + i, amp: 0.3 });
    }
    if (p.vida && t > p.vida - 0.4) {
      [[330, 1392, 1.02], [430, 1376, 0.8], [520, 1398, 1.1], [622, 1380, 0.72], [720, 1396, 1.0], [800, 1386, 0.86]].forEach(([x, y, s], i) => pessoa(g, x, y, s, { cor: ["#B98A56", "#8C5A3C", "#D9B98A", "#A0522D", "#7C6A46", "#C79A6A"][i], tinta: TINTA, a: K(t, p.vida - 0.3 + i * 0.12, 0.5), maos: K(t, p.louve + i * 0.1, 0.7), seed: 200 + i * 3, lw: 2.6 }));
      // o fôlego: fios de ouro que sobem de tudo o que respira
      const fo = [[330, 1220], [430, 1230], [520, 1200], [622, 1250], [720, 1220], [800, 1240], [200, 1290], [310, 1330], [880, 1000]];
      fo.forEach(([x, y], i) => { const v = t - p.vida - i * 0.13; if (v <= 0) return; const pts = []; for (let j = 0; j <= 30; j++) pts.push([x + Math.sin(j * 0.32 - t * 2.2 + i) * (6 + j * 1.1) + (540 - x) * (j / 30) * 0.45, y - j * 14]); linha(g, pts, S(v / 1.6), { color: "rgba(176,118,30,.8)", lw: 5, seed: 230 + i, amp: 0.6 }); });
    }
    // os espinhos: cada ramo se desfaz em cinza que o vento leva
    RAMOS.forEach((r, i) => {
      const t0 = p.limpa + H(i, 8) * 2.6, z = lim((t - t0) / 1.5), a = 1 - z;
      if (a > 0) {
        const pr = corta(r, K(t, p.t0 + H(i, 5) * 0.4, 0.8) * (1 - z * 0.92));
        if (pr.length > 1) { linha(g, pr, 1, { color: "#070504", lw: 15, seed: 120 + i, amp: 1.2 }); linha(g, pr, 1, { color: "rgba(160,92,70,.6)", lw: 2.4, seed: 121 + i, amp: 1.2 }); for (let j = 5; j < pr.length - 1; j += 5) { const [x, y] = pr[j], l = j % 2 ? 1 : -1; linha(g, [[x, y], [x + l * 32, y - 24]], 1, { color: "#070504", lw: 7, seed: 140 + i + j, amp: 0.3 }); linha(g, [[x + l * 6, y - 6], [x + l * 34, y - 26]], 1, { color: "rgba(160,92,70,.6)", lw: 2, seed: 160 + i + j, amp: 0.3 }); } }
      }
      if (z > 0 && z < 1.0 || (t > t0 && t < t0 + 3)) { const v = t - t0; for (let j = 0; j < 12; j++) { const q = r[Math.floor((1 - j / 12) * (r.length - 1))], ti = v - j * 0.11; if (ti < 0) continue; disco(g, q[0] + ti * (140 + 120 * H(i, j)) + Math.sin(ti * 4 + j) * 14, q[1] - ti * (90 + 80 * H(j, i)), 2.6 + H(i, j, 6) * 4, j % 4 ? "#6E5A4C" : "#D98A5A", Math.max(0, 1 - ti / 1.8)); } }
    });
  };

  // ————————————————————————————————————————— 6. a Páscoa: a lua cheia, as casas, e o rolo dos Salmos 113 a 118
  const lua = (g, x, y, r, a = 1) => { sol(g, x, y, r * 4.4, "190,176,140", 0.6 * a); disco(g, x, y, r, "#F6EBCB", a); for (const [dx, dy, rr] of [[-0.3, -0.2, 0.2], [0.25, 0.15, 0.27], [-0.1, 0.45, 0.14], [0.4, -0.4, 0.11]]) disco(g, x + dx * r, y + dy * r, rr * r, "rgba(196,178,134,.45)", a); linha(g, elipse(x, y, r, r, 40), 1, { color: "#C9A862", lw: 3, seed: 3, alpha: a }); };
  const CASAS = [[40, 120, 120], [150, 96, 170], [240, 130, 128], [362, 100, 190], [456, 150, 146], [600, 110, 196], [704, 136, 130], [832, 100, 176], [926, 126, 124]];
  const casas = (g, t, t0, yb, luz = 1) => CASAS.forEach(([x, w, h], i) => {
    const ki = K(t, t0 + i * 0.08, 0.7), y = yb + (i % 3) * 12, c = [[x, y + 120], [x, y - h], [x + w, y - h], [x + w, y + 120]];
    cheio(g, c, i % 2 ? "#2C231B" : "#352A1F", ki); linha(g, c.concat([c[0]]), ki, { color: "rgba(212,174,106,.7)", lw: 2.6, seed: 10 + i, amp: 0.7 }); linha(g, [[x - 5, y - h], [x + w + 5, y - h]], ki, { color: "rgba(212,174,106,.8)", lw: 4, seed: 30 + i, amp: 0.5 });
    const wx = x + w / 2 - 15, wy = y - h + 38, fl = (0.82 + 0.18 * Math.sin(t * 5 + i * 3)) * luz; cheio(g, curva([[wx, wy + 44], [wx, wy + 10], [wx + 15, wy - 4], [wx + 30, wy + 10], [wx + 30, wy + 44]], 4), "#FFD27C", ki * fl); sol(g, wx + 15, wy + 20, 90, "255,190,100", 0.8 * ki * fl);
  });
  DES.pascoa = (g, t, p) => {
    fundo(g, "#1B1A22", "#1D1814", "#0E0B09"); ceuEstrelado(g, t, p.t0 - 2.4, 34, 0.6, 700); lua(g, 860, 330, 74, K(t, p.t0, 0.9));
    casas(g, t, p.t0, 1290);
    CASAS.forEach(([x, w, h], i) => { const v = t - p.canta - i * 0.16; if (v <= 0) return; const x0 = x + w / 2, y0 = 1290 - h + 20, pts = []; for (let j = 0; j <= 34; j++) { const u = j / 34; pts.push([mix(x0, 200 + (i % 6) * 136, u * u) + Math.sin(j * 0.6 - t * 5 + i) * (3 + 9 * u), mix(y0, 1012, u)]); } linha(g, pts, S(v / 1.3), { color: `rgba(242,217,166,${0.62 + 0.2 * Math.sin(t * 3 + i)})`, lw: 3.6, seed: 60 + i, amp: 0.5 }); });
    // o rolo que se abre: seis colunas, e o lugar de cada aleluia (Bíblia Livre: 113:1, 113:9, 115:18, 116:19 e 117:2)
    const a = io((t - p.abre) / 1.7), w = 40 + 415 * a, y0 = 560, y1 = 1000, ka = K(t, p.abre - 0.3, 0.5);
    if (ka <= 0) return;
    g.save(); g.globalAlpha = ka;
    const ret = [[540 - w, y0], [540 + w, y0], [540 + w, y1], [540 - w, y1]]; cheio(g, ret, "#EFE0BE"); linha(g, ret.concat([ret[0]]), 1, { lw: 3, seed: 5, color: "#7A5B39" });
    recorte(g, ret, () => {
      for (let i = 0; i < 6; i++) {
        const x = 134 + i * 137, cx = x + 63; texto(g, String(113 + i), cx, y0 + 74, { font: '600 62px "Cormorant Garamond"', cor: VINHO, al: "center" });
        for (let l = 0; l < 10; l++) { const y = y0 + 122 + l * 31; linha(g, [[x + 8, y], [x + 8 + 108 * (0.68 + 0.32 * H(i, l)), y]], 1, { color: "rgba(92,72,54,.42)", lw: 5, seed: 100 + i * 12 + l, amp: 1.2 }); }
        if (i) linha(g, [[x - 5, y0 + 26], [x - 5, y1 - 24]], 1, { color: "rgba(92,72,54,.3)", lw: 2, seed: 90 + i });
      }
      [[0, 0], [0, 9], [2, 9], [3, 9], [4, 9]].forEach(([i, l], n) => { const kk = K(t, p.rep + n * 0.42, 0.35); if (kk <= 0) return; const cx = 134 + i * 137 + 63, y = y0 + 122 + l * 31, pul = 1 + 0.5 * Math.exp(-(t - p.rep - n * 0.42) * 5); g.save(); g.translate(cx, y); g.scale(pul, pul); g.globalAlpha *= kk; g.fillStyle = "#EFE0BE"; g.fillRect(-64, -20, 128, 38); g.fillStyle = "#E2B95C"; g.beginPath(); g.roundRect(-62, -19, 124, 37, 8); g.fill(); texto(g, "aleluia", 0, 10, { font: "700 29px Inter", cor: "#6E1F18", al: "center" }); g.restore(); });
    });
    for (const s of [-1, 1]) { const x = 540 + s * w; const r = [[x - 22, y0 - 30], [x + 22, y0 - 30], [x + 22, y1 + 30], [x - 22, y1 + 30]]; cheio(g, r, "#8A623A"); linha(g, r.concat([r[0]]), 1, { color: OURO2, lw: 3, seed: 8 + s }); for (const y of [y0 - 44, y1 + 44]) { disco(g, x, y, 15, "#B98A56"); linha(g, elipse(x, y, 15, 15, 14), 1, { color: OURO2, lw: 2.4, seed: 12 + s }); } }
    g.restore();
  };

  // ————————————————————————————————————————— 7. a mesa da ceia: o pão, o cálice, a lâmpada, e a voz que sai pela janela
  DES.mesa = (g, t, p) => {
    fundo(g, "#1A1512", "#241A13", "#0E0B09");
    const k = K(t, p.t0, 0.9), f = 1 + 0.05 * Math.sin(t * 9) + 0.03 * Math.sin(t * 23);
    // a parede e a janela com a lua da Páscoa
    const jan = curva([[770, 900], [770, 700], [790, 640], [850, 612], [910, 640], [930, 700], [930, 900]], 6).concat([[770, 900]]);
    cheio(g, jan, "#1D2230", k); recorte(g, jan, () => { ceuEstrelado(g, t, p.t0 - 3, 60, 0.7, 900); lua(g, 868, 720, 40, k); }); linha(g, jan, k, { color: OURO, lw: 5, seed: 6 });
    for (let i = 0; i < 14; i++) { const x = 90 + H(i, 1) * 600, y = 600 + H(i, 2) * 500; linha(g, [[x, y], [x + 60 + H(i, 3) * 50, y + 4]], k, { color: "rgba(212,174,106,.13)", lw: 3, seed: 20 + i }); }
    sol(g, 430, 860, 640 * f, "214,130,48", 0.85 * k); sol(g, 430, 850, 240 * f, "255,214,140", 0.8 * k);
    // a lâmpada de barro, pendurada
    for (const dx of [-46, 46]) linha(g, [[430 + dx * 0.2, 560], [430 + dx, 850]], k, { color: OURO, lw: 3, seed: 30 + dx });
    const lam = curva([[372, 852], [386, 892], [430, 904], [476, 892], [510, 856], [480, 852], [430, 860], [372, 852]], 5); cheio(g, lam, "#9A6238", k); linha(g, lam, k, { color: OURO2, lw: 3.4, seed: 33 });
    const ch = curva([[508, 852], [498 - 3 * f, 832], [506, 806 - 12 * f], [512 + 3 * Math.sin(t * 8), 786 - 16 * f], [516, 812], [520 + 3 * f, 834], [508, 852]], 4); cheio(g, ch, "#FFD98A", k); sol(g, 508, 822, 120 * f, "255,224,150", k);
    // a mesa baixa, à moda da época, com almofadas em volta
    const alm = [[90, 1306], [200, 1240], [880, 1240], [990, 1306], [250, 1424], [540, 1444], [830, 1424]]; alm.slice(0, 4).forEach(([x, y], i) => { const e = elipse(x, y, 96, 34, 24); cheio(g, e, i % 2 ? "#4A2420" : "#3A3A2C", k); linha(g, e, k, { color: "rgba(212,174,106,.55)", lw: 3, seed: 40 + i }); });
    const mesa = [[230, 1150], [850, 1150], [960, 1300], [120, 1300]], bo = [[120, 1300], [960, 1300], [960, 1336], [120, 1336]];
    cheio(g, mesa, "#7A5230", k); cheio(g, bo, "#4C321E", k); linha(g, mesa.concat([mesa[0]]), k, { color: OURO2, lw: 4, seed: 50 }); linha(g, [[120, 1300], [120, 1336], [960, 1336], [960, 1300]], k, { color: OURO2, lw: 4, seed: 51 });
    for (let i = 1; i < 5; i++) linha(g, [[230 - i * 22, 1150 + i * 30], [850 + i * 22, 1150 + i * 30]], k, { color: "rgba(40,24,12,.4)", lw: 2.6, seed: 52 + i });
    // o pão partido e o cálice
    const pao = (x, y, r, sd) => { const e = elipse(x, y, r, r * 0.42, 26); cheio(g, e.map(([a, b]) => [a, b + 12]), "#8A5A2C", k); cheio(g, e, "#DCA868", k); linha(g, e, k, { color: "#5C3A1E", lw: 3, seed: sd }); for (let i = 0; i < 6; i++) disco(g, x + (H(sd, i) - 0.5) * r * 1.3, y + (H(sd, i, 2) - 0.5) * r * 0.45, 3.4, "rgba(110,64,28,.7)", k); };
    pao(300, 1206, 76, 60); pao(452, 1246, 62, 64);
    for (const [x, l] of [[660, -1], [770, 1]]) { const m = l < 0 ? [[x - 60, 1238], [x - 30, 1214], [x + 30, 1212], [x + 40, 1228], [x + 26, 1244], [x + 36, 1262], [x - 26, 1264]] : [[x - 34, 1214], [x + 30, 1216], [x + 58, 1240], [x + 28, 1264], [x - 26, 1262], [x - 38, 1246], [x - 24, 1230]]; cheio(g, m.map(([a, b]) => [a, b + 10]), "#8A5A2C", k); cheio(g, m, "#E3B578", k); linha(g, m.concat([m[0]]), k, { color: "#5C3A1E", lw: 3, seed: 66 + x }); }
    const cx = 552, cy = 1212, cal = curva([[cx - 46, cy - 118], [cx - 42, cy - 66], [cx - 12, cy - 44], [cx - 9, cy - 14], [cx - 36, cy]], 6), cal2 = cal.map(([x, y]) => [2 * cx - x, y]).reverse(), c = cal.concat(cal2); cheio(g, c, "#A87B3E", k); linha(g, c.concat([c[0]]), k, { color: OURO2, lw: 3.6, seed: 70 }); cheio(g, elipse(cx, cy - 118, 46, 13, 24), "#6E1F18", k); linha(g, elipse(cx, cy - 118, 46, 13, 24), k, { color: OURO2, lw: 3.4, seed: 71 });
    // o hino: a voz que se levanta da mesa e sai pela janela
    for (let i = 0; i < 5; i++) { const v = t - p.hino - i * 0.18; if (v <= 0) continue; const base = curva([[220 + i * 130, 1130], [260 + i * 100, 1010 - i * 14], [480 + i * 50, 940 - i * 18], [700, 820 + i * 14], [850, 760 + i * 16], [960, 690 + i * 18]], 12).map(([x, y], j) => [x, y + Math.sin(j * 0.55 - t * 8 + i) * 9]); const q = corta(base, S(v / 1.7)); g.save(); g.globalCompositeOperation = "screen"; g.lineCap = "round"; g.strokeStyle = "rgba(236,170,84,.28)"; g.lineWidth = 16; g.beginPath(); q.forEach((z, j) => (j ? g.lineTo(...z) : g.moveTo(...z))); g.stroke(); g.restore(); linha(g, q, 1, { color: OURO2, lw: 4, seed: 80 + i, amp: 0.4 }); }
  };

  // ————————————————————————————————————————— 7b. do portão ao monte das Oliveiras, à luz da lua: só as tochas andando
  const oliveira = (g, x, y, s, k, sd) => { linha(g, curva([[x - 8 * s, y], [x - 16 * s, y - 46 * s], [x + 6 * s, y - 92 * s]], 5), k, { color: "#8A7450", lw: 15 * s, seed: sd }); linha(g, [[x - 6 * s, y - 50 * s], [x + 44 * s, y - 104 * s]], k, { color: "#8A7450", lw: 8 * s, seed: sd + 1 }); for (let i = 0; i < 7; i++) { const e = elipse(x + (H(sd, i) - 0.5) * 130 * s, y - (112 + H(sd, i, 2) * 60) * s, 40 * s, 30 * s, 14); cheio(g, e, i % 2 ? "#39422E" : "#445036", 0.95 * k); linha(g, e.slice(6, 13), k, { color: "rgba(214,206,150,.55)", lw: 2.6, seed: sd + 3 + i }); } };
  DES.monte = (g, t, p) => {
    fundo(g, "#1A1C28", "#1F1D20", "#0D0B09"); ceuEstrelado(g, t, p.t0 - 3, 60, 0.7, 860); lua(g, 300, 560 + 0, 78, K(t, p.t0 - 1, 0.8));
    const z = 1.02 + 0.05 * io((t - p.t0) / 5), k = K(t, p.t0 - 0.4, 0.9);
    g.save(); g.translate(540, 1100); g.scale(z, z); g.translate(-540, -1100);
    const monte = curva([[250, 1330], [430, 1230], [600, 1070], [760, 940], [900, 884], [1030, 910], [1180, 980]], 10); cheio(g, monte.concat([[1180, 2000], [250, 2000]]), "#26261F", k); linha(g, monte, k, { color: "rgba(212,190,130,.7)", lw: 3.4, seed: 5 });
    [[720, 990, 0.7, 11], [860, 916, 0.8, 21], [990, 930, 0.95, 31], [800, 1110, 1.05, 41], [970, 1090, 1.15, 51], [690, 1240, 1.2, 61], [930, 1290, 1.35, 71]].forEach(([x, y, s, sd]) => oliveira(g, x, y, s, k, sd));
    // a muralha e o portão
    const mu = [[-80, 1330], [-80, 960]]; for (let x = -80, i = 0; x < 330; x += 41, i++) mu.push([x, i % 2 ? 960 : 930], [x + 41, i % 2 ? 960 : 930]); mu.push([330, 1330]); cheio(g, mu, "#3B2F24", k); linha(g, mu, k, { color: OURO, lw: 3.6, seed: 80 });
    for (let j = 0; j < 7; j++) for (let i = 0; i < 6; i++) linha(g, [[-60 + i * 66 + (j % 2) * 30, 1000 + j * 44], [-14 + i * 66 + (j % 2) * 30, 1000 + j * 44]], k, { color: "rgba(212,174,106,.2)", lw: 2.6, seed: 200 + i + j * 7 });
    const por = curva([[196, 1330], [196, 1180], [214, 1130], [250, 1110], [286, 1130], [304, 1180], [304, 1330]], 5); cheio(g, por, "#F0B45E", 0.85 * k); sol(g, 250, 1230, 190, "240,170,84", 0.9 * k); linha(g, por, k, { color: OURO2, lw: 4, seed: 82 });
    const chao = curva([[-80, 1322], [200, 1330], [460, 1344], [760, 1360], [1180, 1330]], 10); cheio(g, chao.concat([[1180, 2000], [-80, 2000]]), "#15120E", k); linha(g, chao, k, { color: "rgba(212,174,106,.5)", lw: 3, seed: 6 });
    // as tochas: saem do portão, atravessam o vale e sobem o monte
    const cam = curva([[250, 1322], [380, 1340], [510, 1330], [610, 1270], [600, 1180], [700, 1110], [840, 1060], [880, 990], [900, 930]], 14);
    for (let i = 0; i < cam.length - 2; i += 3) linha(g, [cam[i], cam[i + 1]], k, { color: "rgba(212,190,130,.38)", lw: 5, seed: 300 + i, amp: 0.4 });
    for (let i = 0; i < 9; i++) { const u = lim((t - p.t0 - i * 0.19) / 6.4) * 0.9; if (u <= 0) continue; const q = cam[Math.floor(u * (cam.length - 1))], y = q[1] - 18 - Math.abs(Math.sin(t * 6 + i)) * 5, f = 1 + 0.16 * Math.sin(t * 13 + i * 2); sol(g, q[0], y, 74 * f, "250,176,84", 0.95); disco(g, q[0], y, 7.5, "#FFF0C4"); }
    g.restore();
  };

  // ————————————————————————————————————————— 8. horas antes da cruz: o monte, a cruz contra o céu vermelho, e a voz que passa por ela
  DES.cruz = (g, t, p) => {
    const k = K(t, p.t0 - 0.4, 1.2), z = 1 + 0.06 * io((t - p.t0) / 6);
    fundo(g, "#1C1114", "#5A1F1A", "#A3512A", "#120C0A", "#0B0807");
    g.save(); g.translate(540, 1000); g.scale(z, z); g.translate(-540, -1000);
    sol(g, 540, 1060, 700, "226,120,50", 0.8 * k); const kv = K(t, p.canta, 1); sol(g, 540, 900, 520, "255,214,140", 0.75 * kv);
    if (kv > 0) { estilo("paper"); g.save(); g.globalAlpha = 0.34 * kv; G.rays(g, 540, 890, { n: 30, r0: 200, r1: 900, color: OURO2, lw: 5, spin: t * 0.04, seed: 5 }); g.restore(); }
    for (let i = 0; i < 6; i++) voz(g, -40, 1120, 800 + i * 74, 7, t * 0.12, { a: 0.18 * k, lw: 9, cor: "#2A1214", luz: 0, fase: i * 2 });
    const mo = curva([[-80, 1330], [180, 1240], [390, 1150], [540, 1120], [700, 1150], [900, 1230], [1160, 1310]], 10); cheio(g, mo.concat([[1160, 2100], [-80, 2100]]), "#0E0A08"); linha(g, mo, k, { color: "rgba(242,180,110,.7)", lw: 3.4, seed: 3 });
    for (const [q, s] of [[[[522, 1130], [522, 740], [558, 740], [558, 1130]], 7], [[[410, 826], [670, 826], [670, 862], [410, 862]], 9]]) { cheio(g, q, "#120C0A", k); linha(g, q.concat([q[0]]), k, { color: cor2("#C98A4E", "#FFE9B8", kv), lw: 3.6, seed: s }); }
    g.restore();
    voz(g, -30, 1110, 1010, 54 * kv, t, { k: io((t - p.canta + 0.2) / 1.3), lw: 6, luz: 1 }); voz(g, -30, 1110, 1010, 34 * kv, t, { k: io((t - p.canta) / 1.5), lw: 3, luz: 0.5, fase: 2, a: 0.7 });
  };

  // ————————————————————————————————————————— 8b. a pedra rejeitada (Sl 118:22): a quina do muro, em perspectiva de cima
  const iso = (u, v, z) => [540 + (v - u) * 0.86, 1316 - (u + v) * 0.4 - z];
  const cubo = (g, u0, u1, v0, v1, z0, z1, cs, tinta, seed, k = 1, lw = 3) => {
    const f = [[iso(u0, v0, z0), iso(u1, v0, z0), iso(u1, v0, z1), iso(u0, v0, z1)], [iso(u0, v0, z0), iso(u0, v1, z0), iso(u0, v1, z1), iso(u0, v0, z1)], [iso(u0, v0, z1), iso(u1, v0, z1), iso(u1, v1, z1), iso(u0, v1, z1)]];
    f.forEach((q, i) => { cheio(g, q, cs[i], k); linha(g, q.concat([q[0]]), k, { color: tinta, lw, seed: seed + i, amp: 0.9 }); });
  };
  DES.esquina = (g, t, p) => {
    const T0 = 132, HC = 92, N = 4, pe = ["#D8C39C", "#C2A97E", "#EBDCBC"];
    const ch = elipse(540, 1330, 520, 120, 40); mancha(g, ch, "#E2D3B2", K(t, p.t0 - 0.6, 0.6), 4);
    const kp = K(t, p.poe + 0.55, 1); if (kp > 0) { const [x, y] = iso(60, 60, N * HC); brilho(g, x, y, 520, "226,170,70", kp); estilo("paper"); g.save(); g.globalAlpha = 0.5 * kp; G.rays(g, x, y - 20, { n: 30, r0: 150, r1: 520, color: "#D9A545", lw: 6, spin: t * 0.05, seed: 8 }); g.restore(); }
    for (let c = 0; c < N; c++) {
      const kc = K(t, p.t0 - 0.7 + c * 0.16, 0.5), z = c * HC, of = c % 2 ? 72 : 0, q = [];
      for (let u = T0 + of, i = 0; u < 560; i++) { const f = Math.min(560, u + 146); q.push([u, f, i]); u = f; }
      if (of) q.unshift([T0, T0 + of, 9]);
      q.slice().reverse().forEach(([a, b, i]) => { cubo(g, a, b, 0, T0, z, z + HC, pe, TINTA, 10 + c * 20 + i, kc); cubo(g, 0, T0, a, b, z, z + HC, pe, TINTA, 100 + c * 20 + i, kc); });
      if (c < N - 1) cubo(g, 0, T0, 0, T0, z, z + HC, pe, TINTA, 200 + c * 5, kc);
    }
    // a pedra: tirada do lugar, jogada no chão, e posta como cabeça da esquina
    const v = lim((t - p.joga) / 0.95), s = io((t - p.sobe) / 0.9), d = cai((t - p.poe) / 0.55), ouro = K(t, p.sobe, 0.7);
    const A = [0, -(N * HC) - 40], B = [270, 96], Cc = [0, -(N * HC) - 210];
    let x = mix(A[0], B[0], v), y = mix(A[1], B[1], v * v) - Math.sin(v * Math.PI) * 60, an = 0.5 * v;
    if (s > 0) { x = mix(B[0], Cc[0], s); y = mix(B[1], Cc[1], s) - Math.sin(s * Math.PI) * 40; an = 0.5 * (1 - s); }
    if (d > 0) { y = mix(Cc[1], -((N - 1) * HC), d); an = 0; }
    const m = iso(66, 66, 46), kk = K(t, p.t0 - 0.2, 0.5);
    if (ouro > 0) brilho(g, m[0] + x, m[1] + y, 240, "226,170,70", ouro);
    g.save(); g.globalAlpha = kk; g.translate(m[0] + x, m[1] + y); g.rotate(an); g.translate(-m[0], -m[1]);
    cubo(g, 0, T0, 0, T0, 0, HC, [cor2("#A79C8C", "#D9A545", ouro), cor2("#8F8475", "#B8812C", ouro), cor2("#BDB3A3", "#F2CE7E", ouro)], ouro > 0.5 ? "#5E3A10" : TINTA, 300, 1, 4);
    g.restore();
    if (v >= 1 && t < p.joga + 2) { const w = t - p.joga - 0.95; for (let i = 0; i < 14; i++) disco(g, m[0] + B[0] + (H(i, 1) - 0.5) * 320 * S(w * 1.6), m[1] + B[1] + 60 - 60 * H(i, 2) * S(w * 2), 9 + 14 * w, "rgba(160,136,100,.6)", Math.max(0, 0.7 - w)); }
  };

  // ————————————————————————————————————————— 10. a voz de uma grande multidão, de muitas águas e de fortes trovões (Ap 19:6)
  DES.aguas = (g, t, p) => {
    const e = 0.18 + 0.82 * io((t - p.sobe) / 4), kb = K(t, p.grita, 0.5), bt = t > p.grita ? Math.exp(-(t - p.grita) * 1.5) : 0, hy = 900;
    fundo(g, cor2("#15131A", "#4A2A18", kb), cor2("#241A16", "#9A5A26", kb), cor2("#100D0C", "#2A180E", kb), "#0B0908");
    sol(g, 540, hy, 360 + 820 * kb + 90 * e, "236,160,74", 0.55 * e + 0.8 * kb); sol(g, 540, hy - 10, 200 + 380 * kb, "255,236,190", 0.35 * e + 0.75 * kb);
    if (kb > 0) { estilo("paper"); g.save(); g.globalAlpha = 0.5 * kb; G.rays(g, 540, hy, { n: 40, r0: 130, r1: 1100, color: "#FFE3A6", lw: 7, spin: t * 0.05, seed: 5 }); g.restore(); }
    // os trovões
    (p.raios || []).forEach((tr, i) => { const v = t - tr; if (v < 0 || v > 0.7) return; const a = (v < 0.08 ? 1 : v < 0.16 ? 0.35 : 1 - (v - 0.16) / 0.54), x0 = [120, 930, 330][i % 3], pts = [[x0, 40]]; for (let j = 1; j < 9; j++) pts.push([x0 + (H(i, j) - 0.5) * 170 + j * (i % 2 ? -14 : 14), 40 + j * 106]); g.save(); g.globalAlpha = 0.24 * a; g.fillStyle = "#FFF3D6"; g.fillRect(0, 0, 1080, 1920); g.restore(); for (const [lw, c] of [[30, "rgba(250,200,120,.25)"], [12, "rgba(255,226,170,.6)"], [5, "#FFFBEF"]]) linha(g, pts, 1, { color: c, lw, seed: 400 + i, alpha: a, amp: 2 }); const m = pts[4]; linha(g, [m, [m[0] + 90, m[1] + 80], [m[0] + 70, m[1] + 170]], 1, { color: "#FFF3D6", lw: 4, seed: 410 + i, alpha: a }); });
    // as águas: fileiras de ondas, da linha do horizonte até perto; em cada crista, as luzes da multidão
    for (let j = 0; j < 13; j++) {
      const u = j / 12, y = hy + 16 + 620 * u * u + 60 * u, am = (5 + 46 * u) * (0.35 + 0.9 * e), fr = 0.021 - 0.0145 * u, pts = [];
      for (let x = -30; x <= 1110; x += 15) pts.push([x, y + Math.sin(x * fr + t * (1.5 + u) + j * 1.7) * am * 0.62 + Math.sin(x * fr * 2.3 - t * 1.9 + j) * am * 0.3]);
      const c = cor2("#2B1E16", "#7A4A1E", (1 - u) * (0.4 * e + 0.6 * kb) + 0.25 * kb); cheio(g, pts.concat([[1110, 2000], [-30, 2000]]), c);
      g.save(); g.lineJoin = "round"; g.strokeStyle = `rgba(242,205,140,${(0.3 + 0.5 * e) * (0.65 + 0.35 * (1 - u))})`; g.lineWidth = 2 + 4 * u; g.beginPath(); pts.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q))); g.stroke(); g.restore();
      const n = 34 - j; for (let i = 0; i < n; i++) { if (H(i, j, 9) > e * 1.05) continue; const q = pts[Math.floor(H(i, j, 1) * (pts.length - 1))], r = 1.6 + 4.6 * u, tw = 0.6 + 0.4 * Math.sin(t * 5 + i * 3 + j); sol(g, q[0], q[1] - r * 2, r * 7, "255,206,120", tw * (0.55 + 0.45 * kb)); disco(g, q[0], q[1] - r * 2, r, "#FFF3D1", tw); }
    }
    if (bt > 0.02) { g.save(); g.globalAlpha = 0.26 * bt; g.fillStyle = "#FFF0CC"; g.fillRect(0, 0, 1080, 1920); g.restore(); for (let i = 0; i < 4; i++) { const v = t - p.grita - i * 0.16; if (v > 0 && v < 1.6) linha(g, elipse(540, hy, 90 + v * 820, 90 + v * 820, 60, Math.PI, Math.PI * 2), 1, { color: `rgba(255,240,205,${0.7 * (1 - v / 1.6)})`, lw: 8, seed: 420 + i, amp: 2, step: 24 }); } }
  };

  // ————————————————————————————————————————— 11a. os Salmos por dentro: a linha que treme, cai no fundo e sobe
  DES.salterio = (g, t, p) => {
    const cam = curva([[80, 960], [170, 985], [250, 1090], [330, 1110], [410, 1040], [500, 1075], [580, 1215], [660, 1290], [735, 1240], [800, 1090], [870, 900], [980, 760]], 12);
    const u = t < p.vira ? 0.7 * lim((t - p.t0 + 0.3) / (p.vira - p.t0)) : 0.7 + 0.3 * io((t - p.vira) / 1.6);
    const fk = 1 - Math.pow(1 - lim((t - p.vira) / 1.6), 2); if (fk > 0) { brilho(g, 980, 760, 420, "226,170,70", fk); estilo("paper"); g.save(); g.globalAlpha = 0.55 * fk; G.rays(g, 980, 760, { n: 26, r0: 60, r1: 330, color: "#D9A545", lw: 5, spin: t * 0.05, seed: 6 }); g.restore(); }
    // a sombra do vale
    const som = cam.concat([[980, 1400], [80, 1400]]); g.save(); g.globalAlpha = 0.5; recorte(g, som, () => { const f = g.createLinearGradient(80, 0, 980, 0); f.addColorStop(0, "rgba(120,130,140,.35)"); f.addColorStop(0.6, "rgba(50,44,54,.7)"); f.addColorStop(0.85, "rgba(212,174,106,.45)"); f.addColorStop(1, "rgba(242,205,130,.8)"); g.fillStyle = f; g.fillRect(80, 700, corta(cam, u).slice(-1)[0]?.[0] - 80 || 0, 720); }); g.restore();
    linha(g, [[80, 1400], [1000, 1400]], K(t, p.t0 - 0.4, 0.8), { lw: 3, seed: 2 });
    linha(g, corta(cam, u), 1, { color: VINHO, lw: 9, seed: 3, amp: t < p.vira ? 2.6 : 1 });
    const q = corta(cam, u).slice(-1)[0]; if (q) { brilho(g, q[0], q[1], 80, "212,174,106", 1); disco(g, q[0], q[1], 14, VINHO); disco(g, q[0], q[1], 6, "#FFF3D1"); }
    const rot = (x, y, a, b, t0) => { const k = K(t, t0 + 0.2, 0.5); texto(g, a, x, y, { font: '600 52px "Cormorant Garamond"', cor: VINHO, al: "center", a: k }); texto(g, b, x, y + 42, { font: "600 28px Inter", cor: "#6D665A", al: "center", a: k }); };
    // choro (Sl 6:6), medo (Sl 56:3), perguntas (Sl 88:14)
    if (t > p.choro) for (let i = 0; i < 12; i++) { const c = 1.25, v = ((t - p.choro + H(i, 1) * c) % c) / c, x = 172 + H(i, 2) * 190, y = 812 + v * 220; if (t - p.choro < H(i, 1) * 0.5) continue; const go = curva([[x, y - 24], [x + 9, y - 2], [x, y + 9], [x - 9, y - 2], [x, y - 24]], 5); cheio(g, go, "#7E9FAB", Math.sin(v * Math.PI)); }
    rot(258, 742, "choro", "Salmo 6", p.choro);
    { const k = K(t, p.medo, 0.7); if (k > 0) { const nv = curva([[366, 960], [360, 915], [396, 900], [410, 858], [462, 846], [502, 872], [546, 880], [562, 930], [544, 968], [366, 960]], 6); mancha(g, nv, "#5E5A66", k, 9); linha(g, nv, k, { lw: 3.6, seed: 12 }); linha(g, [[466, 972], [446, 1006], [474, 1006], [454, 1040]], K(t, p.medo + 0.35, 0.3), { color: "#B8812C", lw: 7, seed: 13 }); } }
    rot(462, 782, "medo", "Salmo 56", p.medo);
    [[668, 1160, 124], [748, 1096, 84], [596, 1092, 66]].forEach(([x, y, s], i) => texto(g, "?", x, y + Math.sin(t * 2 + i) * 6, { font: `600 ${s}px "Cormorant Garamond"`, cor: "#4A3F4E", al: "center", a: K(t, p.per + i * 0.18, 0.4) }));
    rot(696, 948, "perguntas", "Salmo 88", p.per);
    { const k = K(t, p.vira + 1.1, 0.6); texto(g, "150", 905, 716, { font: '600 88px "Cormorant Garamond"', cor: VINHO, al: "center", a: k }); }
  };

  // ————————————————————————————————————————— 11b. os cinco últimos salmos: aleluia na primeira linha e na última
  DES.cinco = (g, t, p) => {
    for (let i = 0; i < 5; i++) {
      const w = 172, x = 78 + i * 188, y = 850 - i * 34, h = 440, k = K(t, p.t0 - 0.4 + i * 0.12, 0.6), k1 = K(t, p.ini + i * 0.13, 0.35), k2 = K(t, p.fim + i * 0.17, 0.35);
      if (k2 > 0) brilho(g, x + w / 2, y + h / 2, 300, "226,170,70", 0.6 * k2);
      g.save(); g.globalAlpha = k; g.translate(0, 40 * (1 - k)); estilo("paper"); G.tornPaper(g, x, y, w, h, { fill: "#FBF6EA", seed: 5 + i, tear: 4 });
      texto(g, String(146 + i), x + w / 2, y + 158, { font: '600 84px "Cormorant Garamond"', cor: VINHO, al: "center" });
      for (let l = 0; l < 6; l++) linha(g, [[x + 24, y + 202 + l * 29], [x + 24 + 124 * (0.66 + 0.34 * H(i, l)), y + 202 + l * 29]], 1, { color: "rgba(92,72,54,.36)", lw: 5, seed: 40 + i * 8 + l, amp: 1 });
      for (const [kk, yy, t0] of [[k1, y + 50, p.ini + i * 0.13], [k2, y + h - 46, p.fim + i * 0.17]]) { if (kk <= 0) continue; const s = 1 + 0.45 * Math.exp(-(t - t0) * 6); g.save(); g.translate(x + w / 2, yy); g.scale(s, s); g.globalAlpha *= kk; g.fillStyle = "#E2B95C"; g.beginPath(); g.roundRect(-74, -25, 148, 48, 10); g.fill(); texto(g, "Aleluia!", 0, 11, { font: "700 32px Inter", cor: "#6E1F18", al: "center" }); g.restore(); }
      g.restore();
    }
  };

  // ————————————————————————————————————————— 12. do povo na terra ao céu: as luzes que sobem e se juntam
  DES.ceu = (g, t, p) => {
    const e = io((t - p.sobe) / 2.4), kc = K(t, p.canta, 1.6);
    fundo(g, cor2("#1C1A26", "#6A4420", kc), cor2("#1B1717", "#3A281A", kc), "#0D0B09"); ceuEstrelado(g, t, p.t0 - 1.4, 110, 0.9, 1100);
    sol(g, 540, 860, 500 + 620 * kc, "240,176,90", 0.3 * e + 0.5 * kc); sol(g, 540, 860, 240 + 260 * kc, "255,226,170", 0.2 * e + 0.45 * kc);
    if (kc > 0) { estilo("paper"); g.save(); g.globalAlpha = 0.3 * kc; G.rays(g, 540, 860, { n: 34, r0: 160, r1: 1200, color: "#FFE3A6", lw: 6, spin: t * 0.03, seed: 5 }); g.restore(); }
    for (let i = 0; i < 150; i++) { const v = (t - p.sobe - H(i, 1) * 4.6) / (3 + H(i, 2) * 2); if (v <= 0) continue; const u = Math.min(1, v), x0 = 60 + H(i, 3) * 960, x = mix(x0, 540 + (H(i, 4) - 0.5) * 820 * (0.4 + 0.6 * H(i, 5)), u) + Math.sin(t * 1.3 + i) * 16, y = mix(1240, 200 + H(i, 6) * 860, S(u)), r = 2.4 + H(i, 7) * 3.6; sol(g, x, y, r * 8, "255,206,120", 0.75); disco(g, x, y, r, "#FFF3D1", 0.7 + 0.3 * Math.sin(t * 4 + i)); }
    const mo = curva([[-60, 1330], [240, 1262], [540, 1240], [840, 1262], [1140, 1330]], 10); cheio(g, mo.concat([[1140, 2000], [-60, 2000]]), "#14100D"); linha(g, mo, 1, { color: "rgba(212,174,106,.5)", lw: 3, seed: 4 });
    for (let i = 0; i < 15; i++) { const x = 70 + i * 67 + (H(i, 1) - 0.5) * 18, y = 1262 + Math.abs(i - 7) ** 2 * 1.2 + H(i, 2) * 40; pessoa(g, x, y + 50, 0.62 + H(i, 3) * 0.14, { cor: "#241B14", tinta: OURO2, maos: K(t, p.sobe - 0.6 + H(i, 4) * 1.4, 0.8), seed: 100 + i * 3, lw: 3.4, a: K(t, p.t0, 0.6) }); }
  };

  // ————————————————————————————————————————— 13. a última folha do ano: a chuva na janela, e a manhã que chega
  DES.janela = (g, t, p) => {
    const L = io((t - p.dia) / 3.6), k = K(t, p.t0 - 0.5, 0.8), jx = 170, jy = 590, jw = 740, jh = 640;
    fundo(g, cor2("#1D1917", "#E9D9B6", L), cor2("#191513", "#F3E6C9", L), cor2("#0F0C0A", "#D9C59A", L));
    const v = [[jx, jy], [jx + jw, jy], [jx + jw, jy + jh], [jx, jy + jh]];
    recorte(g, v, () => {
      const f = g.createLinearGradient(0, jy, 0, jy + jh); f.addColorStop(0, cor2("#20242F", "#F2C67E", L)); f.addColorStop(1, cor2("#2C2B30", "#FCE9BE", L)); g.fillStyle = f; g.fillRect(jx, jy, jw, jh);
      if (L > 0) { const sy = mix(1190, 930, L); brilho(g, 540, sy, 520, "250,180,80", L); g.save(); g.globalAlpha = 0.6 * L; estilo("paper"); G.rays(g, 540, sy, { n: 28, r0: 110, r1: 640, color: "#FFE9B8", lw: 6, spin: t * 0.03, seed: 5 }); g.restore(); disco(g, 540, sy, 78, "#FFF8E2", L); }
      const mo = curva([[120, 1130], [320, 1060], [520, 1110], [720, 1040], [960, 1100]], 10); cheio(g, mo.concat([[960, 1300], [120, 1300]]), cor2("#17161A", "#A8A46C", L)); linha(g, mo, 1, { color: L > 0.5 ? "rgba(80,72,40,.7)" : "rgba(212,174,106,.35)", lw: 3, seed: 4 });
      for (let i = 0; i < 9; i++) { const x = 230 + i * 78 + H(i, 1) * 30, y = 1120 + H(i, 2) * 70; sol(g, x, y, 30, "255,190,100", 0.7 * (1 - L)); disco(g, x, y, 4, "#FFD98A", 1 - L); }
      // a chuva, que para
      const ch = 1 - lim((t - p.dia + 0.6) / 1.4); if (ch > 0) for (let i = 0; i < 60; i++) { const x = jx + H(i, 1) * (jw + 100), y = jy + ((H(i, 2) * 700 + t * (700 + H(i, 3) * 300)) % 700) - 30; linha(g, [[x, y], [x - 9, y + 46]], 1, { color: `rgba(178,196,206,${0.4 * ch})`, lw: 2.2, seed: 100 + i, amp: 0.2 }); }
      // as gotas no vidro: escorrem devagar; com a manhã, acendem
      for (let i = 0; i < 34; i++) { const x = jx + 20 + H(i, 4) * (jw - 40), an = 1 - 0.85 * L, y = jy + ((H(i, 5) * 640 + Math.min(t, p.dia + 1) * (10 + H(i, 6) * 34)) % 640), r = 5 + H(i, 7) * 8; cheio(g, curva([[x, y - r * 2.2], [x + r, y], [x, y + r], [x - r, y], [x, y - r * 2.2]], 5), cor2("#A9BCC6", "#FFF6DA", L), 0.75); disco(g, x - r * 0.3, y - r * 0.1, r * 0.3, "#FFFFFF", 0.8); if (L > 0.3) sol(g, x, y, 40, "255,214,140", L * (0.5 + 0.4 * Math.sin(t * 4 + i))); if (i % 4 === 0 && an > 0.3) linha(g, [[x, y - r * 2], [x + 3, y - 60], [x - 2, y - 110]], 1, { color: `rgba(190,205,214,${0.28 * an})`, lw: 3, seed: 200 + i, amp: 0.6 }); }
    });
    // o caixilho e o peitoril
    const md = cor2("#4A3524", "#8A6238", L); g.save(); g.globalAlpha = k; g.strokeStyle = md; g.lineWidth = 34; g.strokeRect(jx, jy, jw, jh); g.lineWidth = 20; g.beginPath(); g.moveTo(540, jy); g.lineTo(540, jy + jh); g.moveTo(jx, 880); g.lineTo(jx + jw, 880); g.stroke(); g.restore();
    linha(g, [[jx - 17, jy - 17], [jx + jw + 17, jy - 17], [jx + jw + 17, jy + jh + 17], [jx - 17, jy + jh + 17], [jx - 17, jy - 17]], k, { color: L > 0.5 ? TINTA : OURO, lw: 3.4, seed: 7 }); linha(g, v.concat([v[0]]), k, { color: L > 0.5 ? TINTA : OURO, lw: 2.6, seed: 8 });
    const pt = [[120, 1246], [960, 1246], [990, 1296], [90, 1296]]; cheio(g, pt, cor2("#5A412C", "#A87B4A", L), k); linha(g, pt.concat([pt[0]]), k, { color: L > 0.5 ? TINTA : OURO, lw: 3.4, seed: 9 });
    // o calendário de folhas no peitoril: cai a folha do 30, fica o 31
    const folha = (n, x, y, an, a) => { g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(an); estilo("paper"); g.fillStyle = "#FBF6EA"; g.fillRect(-104, -124, 208, 236); g.fillStyle = VINHO; g.fillRect(-104, -124, 208, 54); linha(g, [[-104, -124], [104, -124], [104, 112], [-104, 112], [-104, -124]], 1, { lw: 3.4, seed: 30 + n }); texto(g, "DEZEMBRO", 0, -87, { font: "700 27px Inter", cor: "#FBF6EA", al: "center" }); texto(g, String(n), 0, 76, { font: '600 164px "Cormorant Garamond"', cor: TINTA, al: "center" }); g.restore(); };
    cheio(g, [[668, 1268], [900, 1268], [884, 1290], [684, 1290]], "rgba(0,0,0,.35)", k); folha(31, 784, 1150, 0, k);
    const c = (t - p.folha) / 1.8; if (c < 1) { const z = Math.max(0, c); folha(30, 784 - 330 * z - 40 * Math.sin(z * 9), 1150 + 300 * z * z - 60 * Math.sin(z * 3.1), -1.3 * z + 0.3 * Math.sin(z * 10), k * (1 - lim((z - 0.6) / 0.4))); }
  };

  window.DES = DES;
})();
