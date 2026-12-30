/* Desenhos à mão do Salmo 90 ("O salmo de sábado", nº 1), com o motor da Animation Studio (motorDesenho() no comum.cjs) e as
   ferramentas de ../tracos.js. O fio de tudo são os pontinhos dourados: um por sábado de uma vida de 70 anos (52 por linha,
   70 linhas). Eles viram céu, coração, areia e, no fim, luz. Nada de figura de Deus nem de Cristo: só lugares, coisas e luz. */
(() => {
  const { S, K, H, TINTA, OURO, OURO2, VINHO, estilo, corta, linha, mancha, cheio, elipse, curva, brilho, texto, ceuEstrelado } = window.TRACOS;
  const DES = {};
  const mix = (a, b, k) => a + (b - a) * k;
  const io = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
  const lim = (x) => Math.max(0, Math.min(1, x));
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const cor2 = (a, b, k) => { const x = hex(a), y = hex(b); return `rgb(${x.map((v, i) => Math.round(mix(v, y[i], lim(k)))).join(",")})`; };
  const sol = (g, x, y, r, cor, a = 1) => { g.save(); g.globalCompositeOperation = "screen"; brilho(g, x, y, r, cor, a); g.restore(); };
  const disco = (g, x, y, r, cor, a = 1) => { if (a <= 0 || r <= 0) return; g.save(); g.globalAlpha *= a; g.fillStyle = cor; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.restore(); };
  const fundo = (g, ...cs) => { const f = g.createLinearGradient(0, 0, 0, 1920); cs.forEach((c, i) => f.addColorStop(i / (cs.length - 1), c)); g.fillStyle = f; g.fillRect(0, 0, 1080, 1920); };
  const recorte = (g, pts, fn) => { g.save(); g.beginPath(); pts.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q))); g.closePath(); g.clip(); fn(); g.restore(); };
  const raios = (g, x, y, a, o) => { if (a <= 0) return; estilo("paper"); g.save(); g.globalAlpha *= a; G.rays(g, x, y, Object.assign({ n: 34, r0: 120, r1: 900, color: OURO2, lw: 5, seed: 5 }, o)); g.restore(); };

  // uma pessoa sem rosto (y = o chão); maos 0..1 = braços erguidos; passo = o balanço de quem anda
  const pessoa = (g, x, y, s, { cor = "#1A1512", tinta = OURO, a = 1, seed = 1, maos = 0, lw = 3, passo = 0, extra } = {}) => {
    if (a <= 0) return;
    g.save(); g.globalAlpha *= a; g.translate(x, y - Math.abs(Math.sin(passo)) * 5 * s); g.rotate(Math.sin(passo) * 0.03); g.scale(s, s);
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
  // Moisés: a túnica, o manto na cabeça, a barba branca e o cajado
  const moises = (g, x, y, s, o = {}) => {
    const tinta = o.tinta || OURO2, ld = o.lado || 1;
    pessoa(g, x, y, s, Object.assign({ cor: "#3A2C20", tinta, lw: 2.6, seed: 71 }, o, { extra: (q) => {
      const mt = curva([[-27, -104], [-27, -142], [0, -170], [27, -142], [27, -104], [0, -112], [-27, -104]], 6);
      cheio(q, mt, o.manto || "#8A5A34"); linha(q, mt, 1, { color: tinta, lw: 2.4, seed: 72, amp: 0.4 }); cheio(q, elipse(0, -138, 14, 17, 18), "#C79A70");
      cheio(q, curva([[-13, -132], [-15, -112], [0, -86], [15, -112], [13, -132], [0, -124], [-13, -132]], 6), "#EFE6D2"); linha(q, curva([[-13, -132], [-15, -112], [0, -86], [15, -112], [13, -132]], 6), 1, { color: "rgba(90,70,50,.7)", lw: 1.8, seed: 73, amp: 0.3 });
      if (!o.maos) { linha(q, curva([[ld * 44, 4], [ld * 45, -80], [ld * 42, -168], [ld * 30, -186], [ld * 24, -170]], 6), 1, { color: tinta, lw: 5, seed: 74, amp: 0.5 }); linha(q, [[ld * 18, -92], [ld * 32, -78], [ld * 44, -84]], 1, { color: tinta, lw: 6, seed: 75, amp: 0.3 }); }
    } }));
  };

  DES.papel = (g) => { g.drawImage(G.paperTex, 0, 0); };

  // ————————————————————————————————————————— os sábados de uma vida: 52 por linha, 70 linhas
  const X0 = 132, DX = 16, Y0 = 648, DY = 10.9, N = 3640;
  const lugar = (i) => [X0 + (i % 52) * DX, Y0 + Math.floor(i / 52) * DY];
  // o coração: 720 dos pontinhos cabem nele
  const CONT = Array.from({ length: 121 }, (_, i) => { const a = (i / 120) * 6.283; return [16 * Math.sin(a) ** 3, -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))]; });
  const dentro = (x, y) => { let d = false; for (let i = 0, j = 120; i < 121; j = i++) if ((CONT[i][1] > y) !== (CONT[j][1] > y) && x < ((CONT[j][0] - CONT[i][0]) * (y - CONT[i][1])) / (CONT[j][1] - CONT[i][1]) + CONT[i][0]) d = !d; return d; };
  const COR = []; { let n = 0; while (COR.length < 760) { if (COR.length % 5 < 2) { const a = H(n, 1) * 120, u = Math.floor(a); COR.push([mix(CONT[u][0], CONT[u + 1][0], a - u), mix(CONT[u][1], CONT[u + 1][1], a - u)]); } else { const x = (H(n, 2) - 0.5) * 32, y = -13 + H(n, 3) * 30; if (dentro(x, y)) COR.push([x * 0.94, y * 0.94]); } n++; } }
  DES.sabados = (g, t, p) => {
    fundo(g, "#221C18", "#161210", "#0C0A08");
    const cheia = t < p.enche ? 0 : lim((t - p.enche) / p.dur) * N, viv = lim((t - p.v40) / 1.7) * 40 * 52;
    sol(g, 540, 1020, 700, "190,120,46", 0.35 + 0.35 * (cheia / N));
    for (let i = 0; i < N; i++) {
      const [x, y] = lugar(i), r = Math.floor(i / 52);
      let c = "rgba(212,174,106,.17)", e = 1;
      if (cheia === 0) { const o = Math.max(0, Math.sin(t * 2.6 - (i % 52) * 0.09 - r * 0.07)) ** 8; c = `rgba(226,186,116,${0.15 + 0.5 * o})`; }
      if (i < cheia) { const n = cheia - i, q = n < 160 && cheia < N ? 1 - n / 160 : 0; c = q > 0 ? `rgba(255,240,205,${0.8 + 0.2 * q})` : `rgba(226,180,98,${0.72 + 0.2 * H(i, 3)})`; e = 1 + q * 0.5; }
      if (i < viv) { const q = Math.max(0, 1 - (viv - i) / 200); c = viv < 2080 && q > 0 ? `rgba(200,90,60,${0.4 + 0.6 * q})` : "rgba(122,98,80,.42)"; }
      g.fillStyle = c; g.fillRect(x - 5 * e, y - 3.2 * e, 10 * e, 6.4 * e);
    }
    const kr = K(t, p.enche + 0.2, 0.8);
    if (p.enche < 1e8) [10, 20, 30, 40, 50, 60, 70].forEach((n) => { const y = Y0 + n * DY - 4, a = kr * lim((cheia / 52 - n + 4) / 4); texto(g, String(n), 104, y + 4, { font: "600 25px Inter", cor: n === 40 && t > p.v40 ? "#F2D9A6" : "rgba(244,239,228,.6)", al: "right", a }); });
    if (t > p.v40) { const k = K(t, p.v40 + 1.3, 0.6), y = Y0 + 40 * DY - 5; linha(g, [[118, y], [974, y]], k, { color: "#F2D9A6", lw: 4, seed: 6 }); }
  };

  // ————————————————————————————————————————— os sábados viram o céu de Moisés, e o céu vira um coração
  DES.pedido = (g, t, p) => {
    const kc = io((t - p.cor) / 2.3), ks = io((t - p.ceu) / 1.9), bate = kc >= 1 ? 1 + 0.035 * Math.max(0, Math.sin((t - p.cor) * 4.2)) ** 6 : 1, cy = p.cy || 925, esc = p.esc || 15;
    fundo(g, cor2("#1B1816", "#171B2B", ks), cor2("#161210", "#1E1A20", ks), "#0C0A08");
    if (kc > 0) { sol(g, 540, cy, 560, "214,120,60", 0.75 * kc); sol(g, 540, cy, 300, "255,214,140", 0.45 * kc); raios(g, 540, cy, 0.2 * kc, { r0: 330, r1: 900, spin: t * 0.03 }); }
    const some = 1 - ks;
    for (let i = 0; i < N; i++) {
      const h = i % 5 === 0 && i / 5 < 728, j = i / 5; let [x, y] = lugar(i);
      if (!h) { if (some <= 0) continue; g.fillStyle = `rgba(150,128,104,${0.3 * some})`; g.fillRect(x - 5, y - 3.2 + ks * 60, 10, 6.4); continue; }
      const sx = 30 + H(j, 11) * 1020, sy = 150 + H(j, 12) * 1000; x = mix(x, sx, ks); y = mix(y, sy, ks);
      const kk = io((t - p.cor - H(j, 13) * 0.7) / 1.6);
      if (kk > 0) { const q = COR[j], cx2 = 540 + q[0] * esc * bate, cy2 = cy + q[1] * esc * bate; x = mix(x, cx2, kk) + Math.sin(kk * 3.14) * (H(j, 14) - 0.5) * 220; y = mix(y, cy2, kk); }
      const tw = 0.6 + 0.4 * Math.sin(t * (1.6 + H(j, 15) * 2.6) + j), r = mix(3.4, 2 + H(j, 16) * 2.6, ks) + 1.8 * kk;
      const na = y > 240 && y < 720 && x > 110 && x < 970 ? 1 - 0.8 * ks * (1 - kk) : 1; // atrás do texto, as estrelas quase somem
      if (j % 4 === 0 || kk > 0.9) sol(g, x, y, r * (kk > 0.9 ? 4.5 : 6), "255,206,130", (kk > 0.9 ? 0.3 : 0.5) * tw * Math.max(ks, 0.2) * na);
      disco(g, x, y, r, kk > 0.5 ? "#FFE3A4" : "#F3DDB0", (ks ? tw : 0.45) * na);
    }
    if (p.moises !== 0) {
      const km = K(t, p.ceu + 0.2, 1), mo = curva([[-60, 1460], [200, 1392], [470, 1330], [610, 1326], [860, 1392], [1140, 1440]], 10);
      cheio(g, mo.concat([[1140, 2000], [-60, 2000]]), "#110E0C", km); linha(g, mo, km, { color: "rgba(212,174,106,.6)", lw: 3, seed: 4 });
      moises(g, 540, 1332, 0.98, { a: km, maos: K(t, p.cor - 0.5, 1) });
    }
  };

  // ————————————————————————————————————————— quarenta anos no deserto
  const DUNAS = [curva([[-60, 1060], [160, 1000], [420, 1050], [700, 970], [940, 1020], [1140, 980]], 10), curva([[-60, 1180], [220, 1120], [520, 1172], [820, 1104], [1140, 1160]], 10), curva([[-60, 1330], [260, 1292], [560, 1322], [860, 1288], [1140, 1316]], 10)];
  const yDe = (c, x) => { for (let i = 1; i < c.length; i++) if (c[i][0] >= x) { const [a, b] = [c[i - 1], c[i]]; return mix(a[1], b[1], (x - a[0]) / (b[0] - a[0] || 1)); } return c[c.length - 1][1]; };
  DES.deserto = (g, t, p) => {
    const k = K(t, p.t0, 0.8), tarde = io((t - p.morre) / 3);
    fundo(g, cor2("#F6E2B4", "#E9B98A", tarde), cor2("#F9EBC8", "#F1CFA0", tarde), "#D9B076");
    const sx = 800, sy = mix(800, 890, tarde); brilho(g, sx, sy, 560, "240,176,80", 0.9); raios(g, sx, sy, 0.35, { r0: 120, r1: 620, color: "#E2A24C", spin: t * 0.03 }); disco(g, sx, sy, 82, "#FFF4D2"); linha(g, elipse(sx, sy, 82, 82, 40), 1, { color: "#D9903A", lw: 4, seed: 6 });
    ["#E3BE84", "#D3A566", "#C08D50"].forEach((c, i) => { cheio(g, DUNAS[i].concat([[1140, 2000], [-60, 2000]]), c); linha(g, DUNAS[i], k, { color: "rgba(94,62,32,.7)", lw: 3.4, seed: 10 + i }); for (let j = 0; j < 9; j++) { const x = ((H(i, j, 4) * 1200 - t * (6 + i * 7)) % 1200 + 1200) % 1200 - 60, y = yDe(DUNAS[i], Math.max(-50, Math.min(1100, x))) + 26 + H(j, i) * 74; linha(g, curva([[x, y], [x + 34, y - 7], [x + 74, y + 2]], 5), 1, { color: "rgba(94,62,32,.35)", lw: 2.6, seed: 30 + i * 12 + j }); } });
    // o povo: 21 pessoas em duas fileiras; uma a uma, viram areia; ficam um monte de pedras e os passos
    const povo = Array.from({ length: 21 }, (_, i) => ({ x: 262 + (i % 11) * 76 + (i > 10 ? 38 : 0) + (H(i, 1) - 0.5) * 16, f: i > 10 ? 1 : 2, m: H(i, 7) * 0.9 + (i % 11) * 0.02, s: (i > 10 ? 0.74 : 0.94) + H(i, 2) * 0.12 }));
    povo.sort((a, b) => a.f - b.f).forEach((q, i) => {
      const y = q.f === 1 ? 1208 + Math.sin(q.x * 0.013) * 10 : 1334 + Math.sin(q.x * 0.011) * 9, jovem = q.x > 640 && q.x < 700 || i === 14, tm = p.morre + 0.1 + q.m * 2.1, z = jovem ? 0 : lim((t - tm) / 0.9), anda = (t * 5 + i * 1.7) * (1 - z);
      pessoa(g, q.x + 40 * (1 - S((t - p.t0) / 6)), y, q.s, { cor: ["#9C5B38", "#B98A56", "#7A5A3C", "#8C3F2C", "#5F6B4A", "#C09A68"][i % 6], tinta: TINTA, a: k * (1 - z), passo: anda, seed: 100 + i * 3, lw: 2.8 });
      if (z > 0) { for (let j = 0; j < 14; j++) { const v = (t - tm) * 0.9 - j * 0.03; if (v <= 0 || v > 1.4) continue; disco(g, q.x + v * (90 + 90 * H(i, j)) + Math.sin(v * 6 + j) * 8, y - 150 * q.s * H(j, i) - v * 34, 3 + 3 * H(i, j, 3), j % 3 ? "#A97B45" : "#E9C98E", 1 - v / 1.4); }
        [[-22, 0, 15], [2, 2, 18], [24, 0, 13], [-8, -17, 13], [12, -16, 11], [2, -30, 9]].forEach(([dx, dy, r], j) => { const kk = K(t, tm + 0.4 + j * 0.05, 0.4); if (kk <= 0) return; const e = elipse(q.x + dx * q.s, y + dy * q.s, r * kk * q.s * 1.1, r * 0.75 * kk * q.s, 12); cheio(g, e, "#8F7D68"); linha(g, e, 1, { color: TINTA, lw: 2.2, seed: 200 + i * 7 + j, amp: 0.4 }); }); }
    });
    moises(g, 150, 1338, 1.12, { a: k, tinta: TINTA, manto: "#A6472F", cor: "#7A5230", lado: -1, passo: t * 4 * (1 - tarde) });
    // os quarenta riscos, de cinco em cinco
    for (let i = 0; i < 40; i++) { const gr = Math.floor(i / 5), j = i % 5, x = 118 + (gr % 8) * 108, y = 690, ti = p.anos + i * 0.043, kk = K(t, ti, 0.16); if (kk <= 0) continue; linha(g, j < 4 ? [[x + j * 17, y], [x + j * 17 + 3, y + 66]] : [[x - 12, y + 54], [x + 66, y + 10]], kk, { color: VINHO, lw: 6, seed: 300 + i, amp: 0.8 }); }
  };

  // ————————————————————————————————————————— três coisas: a correnteza, o sono, a erva
  DES.rio = (g, t, p) => {
    const k = K(t, p.t0, 0.7), v = t - p.t0;
    fundo(g, "#EFE9DA", "#DCE4DC", "#B9CFCB");
    const mg = curva([[-60, 700], [200, 742], [460, 690], [760, 752], [1140, 700]], 10); recorte(g, mg.concat([[1140, 2000], [-60, 2000]]), () => { const f = g.createLinearGradient(0, 690, 0, 1600); f.addColorStop(0, "#9CC0BF"); f.addColorStop(1, "#4F7F8A"); g.fillStyle = f; g.fillRect(0, 600, 1080, 1320); }); linha(g, mg, k, { color: "#3B5358", lw: 4, seed: 3 });
    for (let i = 0; i < 26; i++) { const y0 = 760 + i * 30, sp = 420 + H(i, 1) * 380, cp = 170 + H(i, 2) * 260, x = ((H(i, 3) * 1500 + t * sp) % 1500) - 300, pts = []; for (let j = 0; j <= 12; j++) pts.push([x + (cp * j) / 12, y0 + Math.sin(j * 0.6 + t * 5 + i) * 9]); linha(g, pts, 1, { color: i % 3 ? "rgba(255,255,255,.75)" : "rgba(40,74,82,.55)", lw: 3 + H(i, 5) * 3, seed: 20 + i }); }
    // o que a água leva: folhas do calendário, uma sandália, um barquinho, uma casa
    const boia = (i, y, sp, fn) => { const x = -240 + v * sp - i * 70, an = Math.sin(t * 3.4 + i) * 0.16; g.save(); g.translate(x, y + Math.sin(t * 4 + i * 2) * 16); g.rotate(an); fn(); g.restore(); };
    [[0, 860, 560, "SÁB"], [2.4, 1130, 620, "DOM"], [5.4, 960, 600, "SEG"], [8, 1250, 640, "TER"], [9.4, 830, 660, "QUA"]].forEach(([i, y, sp, d]) => boia(i, y, sp, () => { estilo("paper"); g.fillStyle = "#FBF6EA"; g.fillRect(-62, -70, 124, 140); g.fillStyle = VINHO; g.fillRect(-62, -70, 124, 34); linha(g, [[-62, -70], [62, -70], [62, 70], [-62, 70], [-62, -70]], 1, { lw: 3, seed: 40 + i }); texto(g, d, 0, 40, { font: '600 58px "Cormorant Garamond"', al: "center" }); }));
    boia(4, 1040, 520, () => { const c = [[-120, 0], [120, 0], [84, 52], [-84, 52]]; cheio(g, c, "#8A5A34"); linha(g, c.concat([c[0]]), 1, { lw: 4, seed: 51 }); cheio(g, [[-6, -150], [-6, -12], [86, -12]], "#F7EEDA"); linha(g, [[-6, 0], [-6, -150], [86, -12], [-6, -12]], 1, { lw: 4, seed: 52 }); });
    boia(0.6, 1330, 470, () => { const c = [[-90, 0], [-90, -90], [0, -160], [90, -90], [90, 0]]; cheio(g, c, "#D9B98A"); linha(g, c.concat([c[0]]), 1, { lw: 4, seed: 53 }); cheio(g, [[-20, 0], [-20, -56], [20, -56], [20, 0]], "#6A4A30"); linha(g, [[-104, -80], [0, -166], [104, -80]], 1, { color: VINHO, lw: 9, seed: 54 }); });
  };

  DES.sono = (g, t, p) => {
    const k = K(t, p.t0, 0.7), L = io((t - p.t0 - 0.9) / 1.7);
    fundo(g, cor2("#20222F", "#F0DDB4", L), cor2("#181720", "#F3E4C4", L), cor2("#0E0D11", "#CDB68C", L));
    // a janela: a noite inteira passa em segundos
    const jx = 300, jy = 690, jw = 480, jh = 380, q = [[jx, jy], [jx + jw, jy], [jx + jw, jy + jh], [jx, jy + jh]];
    recorte(g, q, () => { const f = g.createLinearGradient(0, jy, 0, jy + jh); f.addColorStop(0, cor2("#1A2036", "#8FB6C4", L)); f.addColorStop(1, cor2("#33344A", "#FBE2AE", L)); g.fillStyle = f; g.fillRect(jx, jy, jw, jh); for (let i = 0; i < 26; i++) disco(g, jx + H(i, 1) * jw - v2(t, p) * 30, jy + H(i, 2) * jh * 0.9, 1.6 + H(i, 3) * 2, "#FFF3D6", (1 - L) * (0.6 + 0.4 * Math.sin(t * 4 + i))); const u = lim((t - p.t0) / 2.3), mx = mix(jx + 90, jx + jw + 90, u), my = jy + 210 - Math.sin(u * 3.14) * 120; sol(g, mx, my, 170, "230,220,180", 0.7 * (1 - L)); disco(g, mx, my, 44, "#F8EFD2", 1 - L); const sy = mix(jy + jh + 90, jy + 210, L); brilho(g, 480, sy, 300, "250,190,90", L); disco(g, 480, sy, 56, "#FFF6DA", L); });
    const md = cor2("#4A3524", "#8A6238", L); g.save(); g.globalAlpha = k; g.strokeStyle = md; g.lineWidth = 26; g.strokeRect(jx, jy, jw, jh); g.lineWidth = 14; g.beginPath(); g.moveTo(540, jy); g.lineTo(540, jy + jh); g.stroke(); g.restore(); const ti = L > 0.5 ? TINTA : OURO; linha(g, q.concat([q[0]]), k, { color: ti, lw: 3, seed: 8 });
    // a cama, a manta que respira e quem dorme
    const r = Math.sin(t * 2.2) * 7, mt = curva([[322, 1362], [326, 1284 - r], [440, 1216 - r], [620, 1226 - r], [800, 1262 - r], [900, 1300], [916, 1362]], 10);
    cheio(g, [[150, 1120], [178, 1120], [178, 1440], [150, 1440]], "#6A4A30"); cheio(g, [[912, 1240], [940, 1240], [940, 1440], [912, 1440]], "#6A4A30"); cheio(g, [[150, 1352], [940, 1352], [940, 1404], [150, 1404]], "#7C5836");
    linha(g, [[150, 1440], [150, 1120], [178, 1120], [178, 1352], [912, 1352], [912, 1240], [940, 1240], [940, 1440]], k, { color: ti, lw: 3.4, seed: 20 });
    const tr = curva([[176, 1352], [182, 1288], [250, 1266], [330, 1290], [336, 1352]], 8); cheio(g, tr, cor2("#CFC4AE", "#FBF6EA", L)); linha(g, tr, k, { color: ti, lw: 3, seed: 21 }); const cb = elipse(270, 1252, 40, 36, 26); cheio(g, cb, "#C99A70"); linha(g, cb, k, { color: ti, lw: 3, seed: 22 }); linha(g, curva([[270, 1254], [281, 1261], [292, 1254]], 5), k, { color: TINTA, lw: 3, seed: 23, amp: 0.3 });
    cheio(g, mt, cor2("#5A2A22", "#A6472F", L)); linha(g, mt, k, { color: ti, lw: 3.4, seed: 24 }); for (let i = 0; i < 4; i++) linha(g, curva([[400 + i * 120, 1236 + i * 10 - r], [380 + i * 124, 1300], [404 + i * 122, 1350]], 6), k, { color: L > 0.5 ? "rgba(60,30,20,.5)" : "rgba(242,217,166,.35)", lw: 2.6, seed: 25 + i });
  };
  const v2 = (t, p) => t - p.t0;

  // a flor no centro do campo: de manhã brota e floresce; à tarde a foice passa, e ela seca
  DES.erva = (g, t, p) => {
    const dia = io((t - p.manha) / 1.6), tarde = io((t - p.tarde) / 1.4), seca = io((t - p.seca) / 1), k = K(t, p.t0, 0.7);
    const c = (a, b, d) => { const m = hex(a).map((v, i) => mix(v, hex(b)[i], dia)); return `rgb(${m.map((v, i) => Math.round(mix(v, hex(d)[i], tarde))).join(",")})`; };
    fundo(g, c("#CBB9A8", "#F5E6BE", "#D98E58"), c("#E6CFAE", "#FAF0D4", "#F0BE84"), "#C2A46A");
    const u = lim((t - p.manha + 0.6) / (p.seca - p.manha + 1.4)), sx = mix(130, 960, u), sy = 1050 - Math.sin(Math.min(1, u) * 3.0) * 330; brilho(g, sx, sy, 420, tarde > 0.5 ? "226,96,50" : "245,186,84", 0.9); disco(g, sx, sy, 64, tarde > 0.5 ? "#F6B37A" : "#FFF6D8"); linha(g, elipse(sx, sy, 64, 64, 36), 1, { color: "#C9762E", lw: 3.6, seed: 5 });
    const ch = curva([[-60, 1330], [260, 1300], [540, 1292], [820, 1304], [1140, 1326]], 10), vd = cor2("#8CA05C", "#B79A58", Math.max(tarde * 0.45, seca)); cheio(g, ch.concat([[1140, 2000], [-60, 2000]]), vd); linha(g, ch, k, { color: "rgba(60,50,24,.8)", lw: 3.6, seed: 6 });
    const corte = p.corte, fx = (x) => corte + ((x + 80) / 1240) * 0.62;
    // um ramo: cresce, balança, é cortado perto do chão, cai e seca
    const ramo = (x, y, h, s, i, flor) => {
      const kg = S((t - p.manha - H(i, 4) * 0.5) / 1.5), kf = S((t - p.flor - H(i, 5) * 0.4) / 0.7), tc = fx(x), z = lim((t - tc) / 0.7), cai = z * z, bal = Math.sin(t * 1.8 + i) * 0.05, seco = Math.max(seca, 0), hh = h * kg, dir = i % 3 ? 1 : 0.8, cc = cor2("#5E7A34", "#8A6A34", seco);
      if (hh < 6) return;
      linha(g, [[x, y], [x + 1, y - hh * 0.16]], 1, { color: cc, lw: 7 * s, seed: 60 + i });
      g.save(); g.translate(x, y - hh * 0.16 + cai * hh * 0.1); g.rotate(bal * (1 - z) + cai * 1.46 * dir); const c1 = curva([[0, 0], [6 * s, -hh * 0.3], [-5 * s, -hh * 0.58], [0, -hh * 0.84]], 6); linha(g, c1, 1, { color: cc, lw: 7 * s, seed: 90 + i });
      if (kg > 0.5) for (const l of [-1, 1]) { const f = curva([[0, -hh * (0.28 + 0.1 * l)], [l * 44 * s, -hh * (0.44 + 0.1 * l)], [l * 74 * s, -hh * (0.42 + 0.1 * l) + seco * 26], [l * 30 * s, -hh * (0.3 + 0.1 * l)], [0, -hh * (0.28 + 0.1 * l)]], 5); cheio(g, f, cc); linha(g, f, 1, { color: "rgba(50,46,20,.6)", lw: 2, seed: 120 + i + l }); }
      if (flor) { const cy = -hh * 0.84; for (let j = 0; j < 9; j++) { const an = (j / 9) * 6.283, a = 62 * s * kf * (1 - 0.35 * seco); g.save(); g.translate(0, cy); g.rotate(an); const pt = curva([[0, 0], [15 * s, -a * 0.5], [0, -a], [-15 * s, -a * 0.5], [0, 0]], 5); cheio(g, pt, cor2(i % 2 ? "#B7372A" : "#C9542E", "#8A6A4A", seco), kf); linha(g, pt, 1, { color: "rgba(70,20,14,.6)", lw: 2, seed: 140 + i + j, alpha: kf }); g.restore(); } if (kf <= 0.05) { cheio(g, elipse(0, cy, 13 * s, 21 * s, 14), "#8FA050"); } else disco(g, 0, cy, 17 * s * kf, cor2("#E9B85C", "#6E5230", seco)); }
      g.restore();
    };
    for (let i = 0; i < 26; i++) ramo(30 + i * 42 + H(i, 1) * 20, 1330 + H(i, 2) * 50, 120 + H(i, 3) * 130, 0.5 + H(i, 6) * 0.2, 10 + i, i % 3 === 0);
    ramo(540, 1372, 560, 1.75, 2, true);
    // a foice: atravessa da esquerda para a direita
    const zc = (t - corte) / 0.62; if (zc > -0.7 && zc < 1.6) { const x = mix(-80, 1160, zc), y = 1250 - Math.sin(lim(zc) * 3.14) * 24; g.save(); g.translate(x, y); g.rotate(-0.3 + zc * 0.35); const la = curva([[0, 0], [150, -40], [250, 30], [280, 140]], 10).concat(curva([[280, 140], [220, 60], [130, 14], [0, 26]], 10)); cheio(g, la, "#D8D3C6"); linha(g, la, 1, { lw: 4, seed: 180 }); linha(g, [[6, 14], [-120, 60]], 1, { color: "#6A4A30", lw: 22, seed: 181 }); g.restore(); if (zc > 0 && zc < 1.2) for (let j = 0; j < 5; j++) linha(g, curva([[x - 60 - j * 60, y + 40 + j * 16], [x + 60 - j * 40, y + 10 + j * 14], [x + 200 - j * 30, y + 70 + j * 12]], 6), 1, { color: `rgba(255,255,255,${0.5 - j * 0.08})`, lw: 4, seed: 190 + j }); }
    if (t > corte) for (let i = 0; i < 40; i++) { const x = H(i, 7) * 1080, v = t - fx(x); if (v < 0 || v > 1.6) continue; const px = x + v * (60 + 80 * H(i, 8)), py = 1220 - v * 190 * H(i, 9) + v * v * 170; g.save(); g.translate(px, py); g.rotate(v * 5 + i); g.fillStyle = i % 3 ? "#7E9448" : "#B7372A"; g.globalAlpha = 1 - v / 1.6; g.fillRect(-9, -3, 18, 6); g.restore(); }
  };

  // ————————————————————————————————————————— Calvino: medem o céu inteiro
  DES.astros = (g, t, p) => {
    const kl = K(t, p.lua, 0.9), kp = io((t - p.plan) / 1), k = K(t, p.t0, 0.8);
    fundo(g, "#161A2A", "#17161D", "#0D0B0C"); ceuEstrelado(g, t, p.t0 - 1.5, 90, 0.8, 1300);
    const mo = curva([[-60, 1330], [200, 1290], [420, 1346], [760, 1392], [1140, 1372]], 10); cheio(g, mo.concat([[1140, 2000], [-60, 2000]]), "#120F0D"); linha(g, mo, k, { color: "rgba(212,174,106,.6)", lw: 3, seed: 4 });
    // o astrônomo e a luneta
    pessoa(g, 190, 1302, 1.05, { cor: "#3A2C20", tinta: OURO2, a: k, seed: 9 }); g.save(); g.globalAlpha *= k; g.translate(268, 1190); g.rotate(-0.72); const lu = [[-70, -15], [40, -15], [40, -23], [150, -23], [150, 23], [40, 23], [40, 15], [-70, 15]]; cheio(g, lu, "#8A5A34"); linha(g, lu.concat([lu[0]]), 1, { color: OURO2, lw: 3, seed: 12 }); g.restore(); for (const dx of [-38, 0, 38]) linha(g, [[290, 1186], [290 + dx, 1312]], k, { color: OURO2, lw: 4, seed: 14 + dx });
    const m = [790, 860], r = 92, al = 1 - kp;
    if (al > 0) {
      g.save(); g.globalAlpha *= al; sol(g, ...m, 360, "220,206,160", 0.7 * k); disco(g, ...m, r, "#F4E9CA", k); for (const [dx, dy, q] of [[-0.3, -0.25, 0.22], [0.3, 0.1, 0.28], [-0.1, 0.45, 0.16], [0.42, -0.42, 0.12]]) disco(g, m[0] + dx * r, m[1] + dy * r, q * r, "rgba(190,172,128,.5)", k); linha(g, elipse(...m, r, r, 40), k, { color: "#C9A862", lw: 3, seed: 3 });
      // a régua até a lua: risquinhos de medida
      const a = [392, 1090], b = [m[0] - 84, m[1] + 74], n = 24; linha(g, [a, b], kl, { color: OURO2, lw: 4, seed: 20, amp: 0.4 }); const ux = (b[0] - a[0]) / n, uy = (b[1] - a[1]) / n, l = Math.hypot(ux, uy); for (let i = 0; i <= n; i++) { if (i / n > kl) break; const h = i % 4 ? 11 : 24; linha(g, [[a[0] + ux * i, a[1] + uy * i], [a[0] + ux * i + (uy / l) * -h, a[1] + uy * i + (ux / l) * h]], 1, { color: OURO2, lw: 3, seed: 30 + i, amp: 0.2 }); }
      g.restore();
    }
    if (kp > 0) {
      // os planetas que Calvino conhecia, com a medida de um ao outro
      const o = [300, 1240], P = [["Mercúrio", 250, -0.62, 13, "#B9A48A"], ["Vênus", 370, -1.02, 22, "#EBCB8A"], ["Marte", 510, -0.58, 18, "#C8623C"], ["Júpiter", 640, -1.0, 46, "#D9B083"], ["Saturno", 800, -0.72, 36, "#E3C88E"]];
      P.forEach(([n, d, an, rr, cor], i) => { const kk = S((t - p.plan - i * 0.2) / 0.7); if (kk <= 0) return; const a2 = an + (t - p.plan) * 0.035 / (i * 0.5 + 1), x = o[0] + Math.cos(a2) * d, y = o[1] + Math.sin(a2) * d * 0.86; linha(g, elipse(o[0], o[1], d, d * 0.86, 60, -1.62, 0.06), kk, { color: "rgba(212,174,106,.42)", lw: 2.6, seed: 60 + i }); sol(g, x, y, rr * 4, "240,200,130", 0.5 * kk); disco(g, x, y, rr * kk, cor); if (n === "Saturno") linha(g, elipse(x, y, rr * 1.9, rr * 0.55, 36), kk, { color: "#F2E2B8", lw: 5, seed: 70 }); if (n === "Júpiter") for (const q of [-14, 4, 20]) linha(g, [[x - Math.sqrt(rr * rr - q * q) + 3, y + q], [x + Math.sqrt(rr * rr - q * q) - 3, y + q]], kk, { color: "rgba(140,84,50,.6)", lw: 5, seed: 72 + q }); if (n !== "Saturno") linha(g, elipse(x, y, rr, rr, 26), kk, { color: OURO2, lw: 2.4, seed: 74 + i }); const ld = { "Mercúrio": [1, 24, 8], "Vênus": [-1, 34, 8], "Marte": [1, 32, 10], "Júpiter": [-1, 62, 8] }[n]; texto(g, n, ld ? x + ld[0] * ld[1] : x, ld ? y + ld[2] : y + rr + 40, { font: "600 25px Inter", cor: "rgba(244,239,228,.9)", al: ld ? (ld[0] > 0 ? "left" : "right") : "center", a: kk });
        if (i) { const q = P[i - 1], b2 = q[2] + (t - p.plan) * 0.035 / ((i - 1) * 0.5 + 1), x1 = o[0] + Math.cos(b2) * q[1], y1 = o[1] + Math.sin(b2) * q[1] * 0.86, L = Math.hypot(x - x1, y - y1), ex = (x - x1) / L, ey = (y - y1) / L, A = [x1 + ex * (q[3] + 10), y1 + ey * (q[3] + 10)], B = [x - ex * (rr + 12), y - ey * (rr + 12)], kd = S((t - p.plan - i * 0.24 - 0.3) / 0.5); linha(g, [A, B], kd, { color: OURO2, lw: 3.4, seed: 80 + i, amp: 0.3 }); for (let j = 0; j <= 6; j++) { if (j / 6 > kd) break; const h = j % 3 ? 8 : 16, qx = mix(A[0], B[0], j / 6), qy = mix(A[1], B[1], j / 6); linha(g, [[qx - ey * h, qy + ex * h], [qx + ey * h, qy - ex * h]], 1, { color: OURO2, lw: 2.8, seed: 90 + i * 7 + j, amp: 0.2 }); } }
      });
    }
  };
  // …exceto a de si mesmos: a régua da própria vida some na névoa
  DES.regua = (g, t, p) => {
    const k = K(t, p.t0, 0.9), y = 1190; fundo(g, "#F8F2E4", "#F3EAD6", "#E6D8BC");
    const x0 = 120, dx = 17; linha(g, [[x0, y], [1080, y]], k, { lw: 5, seed: 3 }); for (let i = 0; i <= 56; i++) { const x = x0 + i * dx, kk = K(t, p.t0 + i * 0.012, 0.3); linha(g, [[x, y], [x, y + (i % 10 ? (i % 5 ? 26 : 42) : 66)]], kk, { lw: i % 10 ? 3 : 5, seed: 10 + i, amp: 0.4 }); if (i % 10 === 0) texto(g, String(i), x, y + 116, { font: "600 38px Inter", cor: "#6D665A", al: "center", a: kk }); }
    const ax = mix(150, 640, S((t - p.t0) / 2.3)), an = 1 - lim((t - p.t0 - 1.9) / 0.5);
    for (let i = 0; i < 9; i++) { const x = 190 + i * 52; if (x < ax - 30) linha(g, curva([[x, y - 8], [x + 9, y - 12], [x + 18, y - 8]], 4), 1, { color: "rgba(59,43,34,.4)", lw: 5, seed: 90 + i }); }
    pessoa(g, ax, y - 4, 1.75, { cor: "#A6472F", tinta: TINTA, a: k, seed: 70, lw: 2.4, passo: t * 8 * an });
    const kn = K(t, p.nevoa, 1); for (let i = 0; i < 16; i++) { const x = 800 + H(i, 1) * 330 + Math.sin(t * 0.7 + i) * 26, yy = 850 + H(i, 2) * 520; const gr = g.createRadialGradient(x, yy, 0, x, yy, 230); gr.addColorStop(0, `rgba(248,241,226,${0.75 * kn})`); gr.addColorStop(1, "rgba(248,241,226,0)"); g.fillStyle = gr; g.fillRect(x - 230, yy - 230, 460, 460); }
    texto(g, "?", 888, 1160, { font: '600 330px "Cormorant Garamond"', cor: VINHO, al: "center", a: K(t, p.nevoa + 0.3, 0.6) });
  };

  // ————————————————————————————————————————— não é uma conta, é uma oração
  DES.lousa = (g, t, p) => {
    const k = K(t, p.t0, 0.6), ap = lim((t - p.apaga) / 1.05); fundo(g, "#2A211A", "#1D1712", "#120E0B");
    const q = [[130, 720], [950, 720], [950, 1330], [130, 1330]]; cheio(g, q, "#24382F", k); for (let i = 0; i < 9; i++) { mancha(g, elipse(260 + H(i, 1) * 580, 800 + H(i, 2) * 440, 130, 50, 18), "#4C6458", 0.16, 20 + i); } g.save(); g.globalAlpha = k; g.strokeStyle = "#8A5A34"; g.lineWidth = 30; g.strokeRect(130, 720, 820, 610); g.restore(); linha(g, [[113, 703], [967, 703], [967, 1347], [113, 1347], [113, 703]], k, { color: OURO, lw: 3, seed: 3 });
    const L = [["70 anos", 850, 0], ["× 52 semanas", 970, 0.35], ["= 3.640", 1180, 0.8]], xe = mix(100, 1040, ap);
    g.save(); g.beginPath(); g.rect(xe, 700, 1000, 660); g.clip(); L.forEach(([s, y, d]) => texto(g, s, 540, y, { font: '600 104px "Cormorant Garamond"', cor: "#F2EEDF", al: "center", a: K(t, p.t0 + d, 0.35) })); linha(g, [[270, 1040], [810, 1040]], K(t, p.t0 + 0.6, 0.4), { color: "#F2EEDF", lw: 6, seed: 8, amp: 2 }); g.restore();
    if (ap > 0 && ap < 1) { const y = 1010 + Math.sin(ap * 22) * 230; g.save(); g.translate(xe, y); g.rotate(0.2); g.fillStyle = "#B98A56"; g.fillRect(-50, -110, 90, 220); g.fillStyle = "#F3EAD6"; g.fillRect(-66, -110, 22, 220); linha(g, [[-66, -110], [40, -110], [40, 110], [-66, 110], [-66, -110]], 1, { lw: 3.4, seed: 9 }); g.restore(); }
    if (ap > 0) for (let i = 0; i < 46; i++) { const v = t - p.apaga - H(i, 3) * 1.05; if (v < 0 || v > 1.3) continue; disco(g, mix(130, 950, H(i, 3)) + (H(i, 4) - 0.5) * 80 * v, 800 + H(i, 5) * 460 + v * v * 160, 2 + H(i, 6) * 3, "#F2EEDF", 0.7 * (1 - v / 1.3)); }
  };
  DES.oracao = (g, t, p) => {
    const k = K(t, p.t0, 0.8), L = io((t - p.luz) / 1.6), f = 1 + 0.04 * Math.sin(t * 3); fundo(g, cor2("#1C1C26", "#4A3420", L), cor2("#17141A", "#2B2018", L), "#0D0B09"); ceuEstrelado(g, t, p.t0 - 2, 70, 0.7 * (1 - 0.6 * L), 1100);
    if (L > 0) { g.save(); g.globalCompositeOperation = "screen"; const gr = g.createLinearGradient(0, 0, 0, 1400); gr.addColorStop(0, `rgba(255,226,170,${0.62 * L})`); gr.addColorStop(1, `rgba(226,150,70,${0.05 * L})`); g.fillStyle = gr; g.beginPath(); g.moveTo(470, -20); g.lineTo(610, -20); g.lineTo(900 * f, 1420); g.lineTo(180 / f, 1420); g.fill(); g.restore(); sol(g, 540, 1120, 520, "240,170,90", 0.6 * L);
      for (let i = 0; i < 60; i++) { const u = (H(i, 1) + t * (0.05 + H(i, 2) * 0.06)) % 1, y = u * 1330, w = 60 + (y / 1420) * 300; disco(g, 540 + (H(i, 3) - 0.5) * 2 * w + Math.sin(t + i) * 8, y, 2 + H(i, 4) * 3, "#FFEFC8", L * Math.sin(u * 3.14) * 0.9); } }
    const mo = curva([[-60, 1440], [240, 1384], [540, 1352], [840, 1384], [1140, 1436]], 10); cheio(g, mo.concat([[1140, 2000], [-60, 2000]]), "#120F0D"); linha(g, mo, k, { color: "rgba(212,174,106,.6)", lw: 3, seed: 4 });
    moises(g, 540, 1356, 1.9, { a: k, maos: K(t, p.t0 + 0.2, 1), lw: 2 });
  };
  DES.crianca = (g, t, p) => {
    const k = K(t, p.t0, 0.6); fundo(g, "#FBF4E2", "#F7ECD0", "#E9D8B0"); brilho(g, 540, 1000, 640, "245,190,90", 0.55);
    const ch = curva([[-60, 1380], [300, 1356], [700, 1362], [1140, 1384]], 10); cheio(g, ch.concat([[1140, 2000], [-60, 2000]]), "#B4BA82"); linha(g, ch, k, { color: "rgba(60,50,24,.8)", lw: 3.6, seed: 6 });
    const n = Math.round(lim((t - p.t0 - 0.35) / 2) * 80), LX = [-1, 1];
    // o ábaco: cinco arames com dezesseis contas cada um = 80
    const ax = 420, ay = 800, aw = 560, ah = 470; cheio(g, [[ax - 26, ay - 26], [ax + aw + 26, ay - 26], [ax + aw + 26, ay + ah + 26], [ax - 26, ay + ah + 26]], "#8A5A34", k); cheio(g, [[ax, ay], [ax + aw, ay], [ax + aw, ay + ah], [ax, ay + ah]], "#FBF4E2", k); linha(g, [[ax - 26, ay - 26], [ax + aw + 26, ay - 26], [ax + aw + 26, ay + ah + 26], [ax - 26, ay + ah + 26], [ax - 26, ay - 26]], k, { lw: 4, seed: 7 }); linha(g, [[ax, ay], [ax + aw, ay], [ax + aw, ay + ah], [ax, ay + ah], [ax, ay]], k, { lw: 3, seed: 8 });
    for (const l of LX) linha(g, [[l < 0 ? ax + 40 : ax + aw - 40, ay + ah + 26], [l < 0 ? ax + 22 : ax + aw - 22, 1366]], k, { color: "#6A4A30", lw: 16, seed: 9 + l });
    for (let r = 0; r < 5; r++) { const y = ay + 48 + r * 94; linha(g, [[ax, y], [ax + aw, y]], k, { lw: 3, seed: 20 + r }); for (let i = 0; i < 16; i++) { const id = r * 16 + i, on = S((n - id) / 2), x = mix(ax + aw - 18 - (15 - i) * 25, ax + 18 + i * 25, on); const e = elipse(x, y, 13, 26, 16); cheio(g, e, [VINHO, "#D4AE6A", "#5F7F72", "#B7693F", "#3E5C76"][r], k); linha(g, e, k, { lw: 2.2, seed: 40 + id, amp: 0.3 }); } }
    pessoa(g, 240, 1372, 1.35, { cor: "#5F7F72", tinta: TINTA, a: k, seed: 60, lw: 2.8, passo: Math.sin(t * 6) * 0.6 }); linha(g, [[262, 1244], [338, 1190 + Math.sin(t * 9) * 8], [388, 1140 + Math.sin(t * 9) * 26]], k, { color: TINTA, lw: 19, seed: 61, amp: 0.4 }); linha(g, [[262, 1244], [338, 1190 + Math.sin(t * 9) * 8], [388, 1140 + Math.sin(t * 9) * 26]], k, { color: "#5F7F72", lw: 13, seed: 61, amp: 0.4 });
    for (let i = 0; i < 5; i++) linha(g, curva([[218 + i * 10, 1166], [214 + i * 12, 1146 - (i % 2) * 6], [224 + i * 9, 1160]], 4), k, { color: TINTA, lw: 6, seed: 64 + i, amp: 0.4 });
  };

  // ————————————————————————————————————————— onde o salmo começa: o rolo com os 17 versículos
  DES.rolo = (g, t, p) => {
    const k = io((t - p.t0) / 0.9), kd = K(t, p.dez, 0.5), kf = K(t, p.um - 0.25, 0.5), kl = K(t, p.um, 0.8); fundo(g, "#F3EAD6", "#EADCBD", "#D8C59C");
    if (kl > 0) brilho(g, 540, 800, 620, "245,190,90", kl);
    const y0 = 712, y1 = mix(y0 + 40, 1400, k); cheio(g, [[196, y0 + 14], [896, y0 + 14], [896, y1 + 14], [196, y1 + 14]], "rgba(80,56,30,.25)"); cheio(g, [[190, y0], [890, y0], [890, y1], [190, y1]], "#FBF3DF"); linha(g, [[190, y0], [190, y1]], 1, { lw: 3, seed: 3 }); linha(g, [[890, y0], [890, y1]], 1, { lw: 3, seed: 4 });
    for (let i = 0; i < 17; i++) { const y = y0 + 58 + i * 36.6; if (y > y1 - 24) break; const w = 420 + H(i, 1) * 150, um = i === 0, dz = i === 9; if (dz && kd > 0) { g.fillStyle = `rgba(140,45,35,${0.16 * kd * (1 - 0.8 * kf)})`; g.fillRect(222, y - 25, 640 * kd, 35); } if (um && kl > 0) { g.fillStyle = `rgba(233,184,92,${0.6 * kl})`; g.fillRect(222, y - 27, 640 * kl, 38); }
      texto(g, String(i + 1), 268, y + 3, { font: "600 24px Inter", cor: um && kl > 0 ? VINHO : "#8A7A64", al: "right" }); linha(g, [[290, y - 5], [290 + w, y - 5]], 1, { color: um && kl > 0.3 ? VINHO : dz && kd > 0.3 && kf < 0.5 ? VINHO : "rgba(59,43,34,.42)", lw: um && kl > 0 ? 9 : 6, seed: 10 + i, amp: 2 }); }
    for (const y of [y0 - 14, y1 + 6]) { cheio(g, [[164, y - 24], [916, y - 24], [916, y + 24], [164, y + 24]], "#8A5A34"); linha(g, [[164, y - 24], [916, y - 24], [916, y + 24], [164, y + 24], [164, y - 24]], 1, { lw: 3.4, seed: 40 }); for (const x of [140, 940]) { disco(g, x, y, 28, "#6A4A30"); linha(g, elipse(x, y, 28, 28, 24), 1, { lw: 3.4, seed: 42 }); } }
  };

  // ————————————————————————————————————————— a casa: as gerações passam, a luz da janela fica
  DES.casa = (g, t, p) => {
    const k = K(t, p.t0, 0.9), v = Math.max(0, t - p.t0), fica = io((t - p.fica) / 0.8), dia = (1 - fica) * (0.5 - 0.5 * Math.cos(Math.max(0, v - 0.8) * 1.75)); // dias e noites que passam
    fundo(g, cor2("#1B2034", "#4E6078", dia), cor2("#231E26", "#C08E66", dia), cor2("#0F0D0D", "#8E6C44", dia));
    if (dia < 0.9) { g.save(); g.globalAlpha = 1 - dia; ceuEstrelado(g, t, p.t0 - 2.4, 80, 1, 1000); g.restore(); }
    const an = Math.max(0, v - 0.8) * 1.75; for (const [f, c, r] of [[0, "#F4E9CA", 40], [Math.PI, "#FFF6D8", 58]]) { const a = an + f + 1.57, x = 540 + Math.cos(a + 1.57) * -470, y = 1160 - Math.max(-0.4, Math.sin(a)) * 500; if (y < 1200 && fica < 1) { brilho(g, x, y, 200, f ? "245,186,84" : "220,210,170", 0.6 * (1 - fica)); disco(g, x, y, r, c, 1 - fica); } }
    if (fica > 0) { sol(g, 540, 1080, 760, "240,160,70", 0.7 * fica); raios(g, 540, 1080, 0.28 * fica, { r0: 300, r1: 1000, spin: t * 0.03 }); }
    const ti = dia > 0.55 ? TINTA : OURO, ro = curva([[-60, 1330], [130, 1296], [250, 1232], [430, 1212], [660, 1212], [850, 1236], [960, 1300], [1140, 1326]], 10);
    cheio(g, ro.concat([[1140, 2000], [-60, 2000]]), cor2("#1E1914", "#A98B5E", dia)); linha(g, ro, k, { color: ti, lw: 4, seed: 4 }); for (let i = 0; i < 8; i++) { const x = 250 + i * 82, y = 1250 + H(i, 1) * 60; linha(g, [[x, y], [x + 30, y + 14], [x + 42, y + 40]], k, { color: dia > 0.55 ? "rgba(59,43,34,.4)" : "rgba(212,174,106,.3)", lw: 3, seed: 10 + i }); }
    const pr = cor2("#4A3828", "#E9D2A4", dia), q = [[360, 1216], [360, 960], [540, 800], [720, 960], [720, 1216]]; cheio(g, q, pr, k); linha(g, q, k, { color: ti, lw: 5, seed: 20 }); cheio(g, [[318, 978], [540, 776], [762, 978], [738, 1000], [540, 822], [342, 1000]], cor2("#6E2A20", "#A6472F", dia), k); linha(g, [[318, 978], [540, 776], [762, 978], [738, 1000], [540, 822], [342, 1000], [318, 978]], k, { color: ti, lw: 4, seed: 21 });
    const fl = 0.9 + 0.1 * Math.sin(t * 5), pt = curva([[492, 1214], [492, 1110], [540, 1070], [588, 1110], [588, 1214]], 6); cheio(g, pt, "#FFDC94", k); linha(g, pt, k, { color: ti, lw: 4, seed: 22 }); for (const x of [404, 624]) { cheio(g, [[x, 1010], [x + 52, 1010], [x + 52, 1072], [x, 1072]], "#FFDC94", k); linha(g, [[x, 1010], [x + 52, 1010], [x + 52, 1072], [x, 1072], [x, 1010]], k, { color: ti, lw: 4, seed: 23 + x }); linha(g, [[x + 26, 1010], [x + 26, 1072]], k, { color: ti, lw: 3, seed: 24 + x }); }
    sol(g, 540, 1150, 330 * fl, "255,186,90", k * mix(0.75, 0.25, dia)); 
    // o caminho de luz e as gerações: cada grupo com o traje do seu tempo
    const traj = [ (q2) => linha(q2, [[42, 4], [42, -150]], 1, { color: TINTA, lw: 5, seed: 31 }), null, (q2) => cheio(q2, [[-30, -152], [30, -152], [20, -160], [16, -190], [-16, -190], [-20, -160]], "#2B211A"), (q2) => { cheio(q2, elipse(0, -160, 30, 7, 16), "#6A4A30"); cheio(q2, elipse(0, -168, 17, 13, 16), "#6A4A30"); }, (q2) => { cheio(q2, [[-34, -100], [-20, -106], [-20, -52], [-36, -52]], "#3E5C76"); } ];
    const cs = ["#9C5B38", "#7A5A3C", "#3F3A4C", "#5F7F72", "#3E5C76"];
    for (let i = 0; i < 15; i++) { const ge = Math.floor(i / 3), u = (v - 0.3 - ge * 1.35 - (i % 3) * 0.3) / 3.5; if (u <= 0 || u >= 1) continue; const x = mix(-60, 1140, u), s = [1.05, 0.95, 0.62][i % 3], y = 1408 + Math.sin(x * 0.01) * 8; pessoa(g, x, y, s, { cor: cs[ge], tinta: dia > 0.55 ? TINTA : OURO2, a: Math.min(1, u * 8, (1 - u) * 3.2), passo: t * 8 + i, seed: 50 + i * 3, lw: 2.8, extra: i % 3 === 0 ? traj[ge] : null }); }
  };

  // ————————————————————————————————————————— a manhã farta: a erva cortada volta a florir
  DES.manha = (g, t, p) => {
    const L = io((t - p.sol) / 2.6), k = K(t, p.t0, 0.8), sy = mix(1120, 830, L); fundo(g, cor2("#8E7C80", "#F6DFA6", L), cor2("#C9A88C", "#FCEFCB", L), "#C6B377");
    brilho(g, 540, sy, 800, "245,176,74", 0.35 + 0.65 * L); raios(g, 540, sy, 0.5 * L, { r0: 150, r1: 1000, color: "#E9B25A", spin: t * 0.03 }); disco(g, 540, sy, 108, "#FFF5D4"); linha(g, elipse(540, sy, 108, 108, 44), 1, { color: "#D99A3A", lw: 4, seed: 6 });
    const C = [curva([[-60, 1120], [240, 1050], [540, 1096], [840, 1040], [1140, 1104]], 10), curva([[-60, 1250], [300, 1190], [640, 1226], [1140, 1176]], 10), curva([[-60, 1370], [320, 1336], [700, 1352], [1140, 1330]], 10)];
    C.forEach((c, i) => { cheio(g, c.concat([[1140, 2000], [-60, 2000]]), cor2(["#9C8B78", "#8C7C62", "#7C6E50"][i], ["#C4C68C", "#A9B870", "#8FA658"][i], L)); linha(g, c, k, { color: "rgba(60,56,28,.7)", lw: 3.4, seed: 10 + i }); });
    // as flores, uma a uma, do sol para as bordas
    for (let i = 0; i < 95; i++) { const f = i % 3, x = H(i, 1) * 1100 - 10, y = yDe(C[f], x) + 22 + H(i, 2) * [60, 80, 250][f], kk = S((t - p.sol - 0.9 - Math.abs(x - 540) / 540 * 1.3 - H(i, 3) * 0.8) / 0.8); if (kk <= 0) continue; const s = [0.42, 0.62, 0.95][f] * kk, b = Math.sin(t * 2 + i) * 4; linha(g, [[x, y], [x + b, y - 46 * s]], 1, { color: "#5E7A34", lw: 5 * s, seed: 30 + i }); for (let j = 0; j < 6; j++) { const a = j * 1.047 + i; disco(g, x + b + Math.cos(a) * 12 * s, y - 50 * s + Math.sin(a) * 12 * s, 9.5 * s, ["#B7372A", "#F3E6CF", "#D98A3A", "#8C4A6A"][i % 4]); } disco(g, x + b, y - 50 * s, 7 * s, "#F2C65A"); }
    [[170, 1, 0], [300, 0.62, 1], [420, 1.08, 2], [560, 0.95, 3], [676, 0.58, 4], [790, 1.05, 5], [916, 0.92, 6]].forEach(([x, s, i]) => { const kv = K(t, p.gente + i * 0.12, 0.6), al = K(t, p.alegra + i * 0.1, 0.7), pu = al * Math.abs(Math.sin(t * 5 + i)) * 20; pessoa(g, x, 1392 + (i % 2) * 14 - pu, s * 1.12, { cor: ["#9C5B38", "#D4AE6A", "#5F7F72", "#8C2D23", "#C9803A", "#3E5C76", "#7A5A3C"][i], tinta: TINTA, a: kv, maos: al, seed: 200 + i * 3, lw: 2.6 }); });
    if (t > p.alegra) for (let i = 0; i < 9; i++) { const v = t - p.alegra - H(i, 1) * 1.4; if (v < 0) continue; const x = -60 + v * (190 + H(i, 2) * 60) - (i % 5) * 95, y = 980 - v * 40 - ((i * 3) % 7) * 42, b = Math.sin(t * 11 + i * 2) * 13; linha(g, curva([[x - 28, y - b], [x - 12, y - 6], [x, y + 3], [x + 12, y - 6], [x + 28, y - b]], 4), 1, { color: "#4A3A2A", lw: 4, seed: 260 + i, amp: 0.3 }); }
  };

  // ————————————————————————————————————————— o Eterno entra nos dias contados
  DES.entra = (g, t, p) => {
    const kd = io((t - p.desce) / 1.7), km = K(t, p.longe, 0.9), k = K(t, p.t0, 1), ch = t - p.desce - 1.6; fundo(g, "#191C30", "#1B1820", "#0D0B0B"); ceuEstrelado(g, t, p.t0 - 1.6, 130, 1, 1250);
    // a eternidade: uma linha de luz sem começo nem fim
    const y = 760; sol(g, 540, y, 640, "226,176,96", 0.35 * k); const e = []; for (let x = -40; x <= 1120; x += 20) e.push([x, y + Math.sin(x * 0.006 + t * 0.9) * 16]); g.save(); g.globalCompositeOperation = "screen"; g.globalAlpha = k; for (const [w, a] of [[44, 0.12], [20, 0.25], [7, 1]]) { g.strokeStyle = `rgba(255,220,150,${a})`; g.lineWidth = w; g.beginPath(); e.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q))); g.stroke(); } g.restore();
    // os dias contados: uma fileira de pontos lá embaixo, e a luz que desce até um deles
    const Yd = 1290, alvo = 26; for (let r = 0; r < 5; r++) for (let i = 0; i < 52; i++) { const x = X0 + i * DX, y2 = Yd + r * 15, d = Math.hypot(i - alvo, (r - 2) * 1.2), on = ch > 0 ? lim((ch * 26 - d) / 3) : 0; disco(g, x, y2, 4.4 + on * 1.2, on > 0 ? cor2("#6E5C48", "#FFD98F", on) : "#6E5C48", k); }
    const ly = mix(y, Yd + 30, kd * kd), lx = X0 + alvo * DX; if (kd > 0) { linha(g, [[lx, y], [lx, ly]], 1, { color: "rgba(255,232,184,.7)", lw: 6, seed: 9, amp: 1 }); sol(g, lx, ly, 190 + 460 * (kd >= 1 ? Math.min(1, ch + 0.1) : 0), "255,206,120", 1); raios(g, lx, ly, 0.4 * Math.max(0.3, lim(ch)), { r0: 30, r1: 170 + 420 * lim(ch), n: 26, spin: t * 0.06 }); disco(g, lx, ly, 15 + 7 * lim(ch), "#FFF8E4"); }
    if (km > 0 && kd < 1) { const a = km * (1 - lim(kd * 2.4)), mo = curva([[-60, 1240], [60, 1130], [170, 1080], [290, 1104], [400, 1230]], 8); g.save(); g.globalAlpha *= a; cheio(g, mo.concat([[400, 1262], [-60, 1262]]), "#15110F"); linha(g, mo, 1, { color: OURO, lw: 3, seed: 12 }); moises(g, 180, 1084, 0.92, {}); g.restore(); }
  };
  // a manjedoura, os trinta e poucos anos, a cruz e o túmulo aberto
  const TRI = curva([[232, 1300], [330, 1262], [440, 1190], [540, 1090], [622, 1010]], 40);
  DES.vida = (g, t, p) => {
    const k = K(t, p.t0, 0.7), esc = io((t - p.morre) / 0.6) * (1 - io((t - p.vive) / 0.9)), L = io((t - p.vive) / 1.3), kp = lim((t - p.po) / 0.5);
    fundo(g, cor2("#1B1E30", "#6A4522", L), cor2("#201A1E", "#4A3220", L), cor2("#0E0C0B", "#1C140D", L)); ceuEstrelado(g, t, p.t0 - 2, 70, 0.9 * (1 - 0.8 * esc), 900);
    if (L > 0) { sol(g, 870, 1230, 900, "240,160,70", 0.85 * L); raios(g, 870, 1230, 0.32 * L, { r0: 130, r1: 1300, spin: t * 0.03 }); }
    const mo = curva([[-60, 1360], [180, 1332], [380, 1258], [560, 1110], [660, 1052], [760, 1100], [900, 1220], [1140, 1330]], 12); cheio(g, mo.concat([[1140, 2000], [-60, 2000]]), "#17120E"); linha(g, mo, k, { color: "rgba(212,174,106,.75)", lw: 3.6, seed: 4 });
    // a manjedoura e a estrela
    const m = 1 - 0.7 * esc; g.save(); g.globalAlpha *= m; sol(g, 170, 1290, 250, "255,190,100", 0.85 * k); const be = [[112, 1276], [228, 1276], [208, 1318], [132, 1318]]; cheio(g, be, "#6A4A30", k); linha(g, be.concat([be[0]]), k, { color: OURO2, lw: 3.4, seed: 10 }); for (const s of [-1, 1]) linha(g, [[170 + s * 42, 1318], [170 - s * 34, 1356]], k, { color: OURO2, lw: 5, seed: 11 + s }); for (let i = 0; i < 12; i++) linha(g, [[122 + i * 9, 1278], [114 + i * 10, 1258 - H(i, 1) * 12]], k, { color: "#E9C98E", lw: 3, seed: 14 + i }); disco(g, 170, 1264, 13, "#FFF3D1", k); sol(g, 170, 900, 170, "255,230,170", k); linha(g, [[170, 850], [170, 950]], k, { color: "#FFF3D1", lw: 5, seed: 30 }); linha(g, [[120, 900], [220, 900]], k, { color: "#FFF3D1", lw: 5, seed: 31 }); linha(g, [[146, 876], [194, 924]], k, { color: "#FFF3D1", lw: 3, seed: 32 }); linha(g, [[194, 876], [146, 924]], k, { color: "#FFF3D1", lw: 3, seed: 33 }); g.restore();
    // trinta e três pontos, um por ano, que sobem até a cruz
    for (let i = 0; i < 33; i++) { const q = TRI[Math.round((i / 32) * (TRI.length - 1))], on = K(t, p.anos + i * 0.066, 0.2); disco(g, q[0], q[1] - 26, 7, on > 0 ? cor2("#6E5C48", "#FFD98F", on * (1 - 0.7 * esc)) : "#5A4C3E", k); if (on > 0) sol(g, q[0], q[1] - 26, 34, "255,200,110", 0.8 * on * (1 - esc)); }
    const kc = K(t, p.morre - 0.5, 0.7), cx = 664; cheio(g, [[cx - 12, 1070], [cx - 12, 780], [cx + 12, 780], [cx + 12, 1070]], "#241A12", kc); cheio(g, [[cx - 88, 846], [cx + 88, 846], [cx + 88, 870], [cx - 88, 870]], "#241A12", kc); linha(g, [[cx - 12, 1066], [cx - 12, 870], [cx - 88, 870], [cx - 88, 846], [cx - 12, 846], [cx - 12, 780], [cx + 12, 780], [cx + 12, 846], [cx + 88, 846], [cx + 88, 870], [cx + 12, 870], [cx + 12, 1066]], kc, { color: OURO2, lw: 3.6, seed: 40 });
    if (esc > 0) { g.fillStyle = `rgba(6,4,4,${0.5 * esc})`; g.fillRect(0, 0, 1080, 1920); }
    // o túmulo aberto
    const kt = K(t, p.vive - 0.7, 0.7), pt = curva([[816, 1336], [816, 1230], [870, 1172], [924, 1230], [924, 1336]], 8), rc = curva([[748, 1340], [770, 1210], [860, 1110], [962, 1146], [1030, 1330]], 8); cheio(g, rc, "#2C241D", kt); linha(g, rc, kt, { color: OURO, lw: 3.4, seed: 50 }); cheio(g, pt, cor2("#0A0807", "#FFEBC0", L), kt); linha(g, pt, kt, { color: OURO2, lw: 3.6, seed: 51 }); if (L > 0) sol(g, 870, 1260, 260, "255,214,140", L); const rx = 870 + 118 * L; g.save(); g.translate(rx, 1272); g.rotate(L * 1.8); const pd = elipse(0, 0, 70, 70, 34); cheio(g, pd, "#4A3D30", kt); linha(g, pd, kt, { color: OURO2, lw: 3.6, seed: 52 }); linha(g, elipse(0, 0, 48, 48, 28), kt, { color: "rgba(212,174,106,.45)", lw: 2.4, seed: 53 }); linha(g, [[-30, -20], [20, 26]], kt, { color: "rgba(212,174,106,.4)", lw: 2.6, seed: 54 }); g.restore();
    // o pó que não fica no chão: sobe e acende
    if (kp > 0) for (let i = 0; i < 150; i++) { const v = (t - p.po - H(i, 1) * 1.5) / (2.2 + H(i, 2) * 1.6); if (v <= 0) continue; const u = Math.min(1, v), x = H(i, 3) * 1080 + Math.sin(t * 1.2 + i) * 20, y = mix(1500 + H(i, 6) * 200, 160 + H(i, 5) * 900, S(u)), r = 2.4 + H(i, 7) * 3.6; sol(g, x, y, r * 7, "255,206,120", 0.8 * u); disco(g, x, y, r, cor2("#7A6650", "#FFF0C6", u * 1.6), 0.9); }
  };

  // ————————————————————————————————————————— o primeiro sábado do ano
  DES.folha = (g, t, p) => {
    const k = K(t, p.t0, 0.6), kp = K(t, p.planos, 0.6), sai = io((t - p.conte + 0.1) / 0.8); fundo(g, "#FBF5E7", "#F5ECD7", "#E4D5B4"); brilho(g, 540, 1040, 640, "245,200,110", 0.5);
    // a lista de planos, atrás, que perde a cor
    if (kp > 0) { g.save(); g.globalAlpha *= kp * (1 - 0.72 * sai); g.translate(792 + 40 * (1 - kp), 1050); g.rotate(0.07); g.fillStyle = "#FFFDF6"; g.fillRect(-190, -280, 380, 560); linha(g, [[-190, -280], [190, -280], [190, 280], [-190, 280], [-190, -280]], 1, { lw: 3.4, seed: 60 }); texto(g, "Planos", 0, -200, { font: '600 66px "Cormorant Garamond"', al: "center" }); for (let i = 0; i < 6; i++) { const y = -130 + i * 66, kk = K(t, p.planos + 0.15 + i * 0.1, 0.35); linha(g, [[-150, y - 16], [-118, y - 16], [-118, y + 16], [-150, y + 16], [-150, y - 16]], kk, { lw: 3, seed: 62 + i }); linha(g, [[-92, y], [40 + H(i, 1) * 110, y]], kk, { color: "rgba(59,43,34,.5)", lw: 6, seed: 70 + i, amp: 2 }); } g.restore(); }
    const x = mix(540, 372, kp), q = mix(1, 0.92, kp) + 0.05 * sai, pu = Math.exp(-Math.max(0, t - p.conte) * 4) * (t > p.conte ? 0.06 : 0); g.save(); g.globalAlpha *= k; g.translate(x, 1050 + 40 * (1 - k)); g.rotate(-0.025); g.scale(q + pu, q + pu);
    g.fillStyle = "rgba(80,56,30,.22)"; g.fillRect(-226, -286, 480, 620); g.fillStyle = "#FFFDF6"; g.fillRect(-240, -300, 480, 620); g.fillStyle = VINHO; g.fillRect(-240, -300, 480, 136); linha(g, [[-240, -300], [240, -300], [240, 320], [-240, 320], [-240, -300]], 1, { lw: 4.4, seed: 30 }); for (const dx of [-130, 130]) { disco(g, dx, -270, 13, "#5A1C15"); linha(g, curva([[dx, -270], [dx - 14, -318], [dx, -336], [dx + 14, -318], [dx, -276]], 5), 1, { color: "#6D665A", lw: 7, seed: 31 }); }
    texto(g, "JANEIRO", 0, -206, { font: "700 58px Inter", cor: "#FBF6EA", al: "center" }); texto(g, "2", 0, 176, { font: '600 400px "Cormorant Garamond"', cor: TINTA, al: "center" }); texto(g, "sábado", 0, 268, { font: 'italic 500 78px "Cormorant Garamond"', cor: VINHO, al: "center" }); linha(g, elipse(0, 40, 168, 152, 50, -1.4, 5.1), K(t, p.conte, 0.7), { color: "#C9803A", lw: 9, seed: 36, amp: 2.4 }); g.restore();
  };

  window.DES = DES;
})();
