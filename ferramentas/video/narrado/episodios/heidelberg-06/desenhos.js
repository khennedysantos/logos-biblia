/* Desenhos à mão do Domingo 6 do Heidelberg (perguntas 16 a 19), com o motor da Animation Studio (motorDesenho() no comum.cjs)
   e as ferramentas de ../tracos.js. Dois mundos:
   · DES.abismo — o homem de um lado, Deus do outro; as pontes que caem e a cruz, que chega aos dois lados;
   · DES.caminho — a resposta 19 num caminho só, do Paraíso ao túmulo vazio, com a câmera subindo por ele: primeiro o esboço
     a grafite, depois as cores (a comparação de Calvino em Hb 10:1). O fio carmim é a promessa.
   Nada de figura de Cristo: só lugares, coisas e símbolos. */
(() => {
  const { S, K, H, TINTA, OURO, OURO2, CREME, VINHO, estilo, corta, linha, mancha, cheio, elipse, curva, brilho, texto, ceuEstrelado, ovelha } = window.TRACOS;
  const DES = {};
  const mix = (a, b, k) => a + (b - a) * k;
  const io = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));          // entra e sai devagar (câmera)
  const cai = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x);                       // acelera (queda)
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const cor2 = (a, b, k) => { const x = hex(a), y = hex(b); return `rgb(${x.map((v, i) => Math.round(mix(v, y[i], k))).join(",")})`; };
  // brilho que soma luz (cenas escuras): sem isto, a luz sobre o preto fica cinza
  const sol = (g, x, y, r, cor, a = 1) => { g.save(); g.globalCompositeOperation = "screen"; brilho(g, x, y, r, cor, a); g.restore(); };
  const oval = (g, x, y, rx, ry, cor, a = 1) => { g.save(); g.globalAlpha *= a; g.fillStyle = cor; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); g.restore(); };

  DES.papel = (g) => { g.drawImage(G.paperTex, 0, 0); };

  // ——— uma pessoa pequena, de túnica, sem rosto (y = o chão); anda = balanço dos passos
  const pessoa = (g, x, y, s, { cor = "#1A1512", tinta = OURO, a = 1, seed = 1, cajado = false, braco = 0, vira = 1, lw = 3, tracejado = false } = {}) => {
    if (a <= 0) return;
    g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(s * vira, s);
    const corpo = curva([[-30, 0], [-26, -60], [-22, -104], [0, -118], [22, -104], [26, -60], [32, 0]], 6);
    const cab = elipse(0, -140, 18, 21, 20);
    if (tracejado) {
      const tr2 = (pts) => { for (let i = 0; i < pts.length - 2; i += 4) linha(g, pts.slice(i, i + 3), 1, { color: tinta, lw, amp: 0.3, seed: seed + i }); };
      tr2(corpo.concat([[-30, 0]])); tr2(cab.concat([cab[0]])); g.restore(); return;
    }
    if (cor) { cheio(g, corpo, cor); cheio(g, cab, cor); }
    linha(g, corpo.concat([[-30, 0]]), 1, { color: tinta, lw, seed, amp: 0.7 });
    linha(g, cab, 1, { color: tinta, lw, seed: seed + 1, amp: 0.5 });
    if (braco) linha(g, [[16, -98], [44, -98 - 34 * braco], [58, -112 - 60 * braco]], 1, { color: tinta, lw: lw * 2.2, seed: seed + 2, amp: 0.5 });
    if (cajado) linha(g, curva([[44, 4], [44, -130], [52, -160], [66, -150]], 6), 1, { color: tinta, lw, seed: seed + 3, amp: 0.5 });
    g.restore();
  };

  // ————————————————————————————————————————— o abismo
  const CH = 1040, E = 352, D = 728;    // a altura das bordas e onde cada lado acaba
  const PEN = (() => {                   // os dois penhascos: a borda de pedra quebrada que desce
    const lado = (x0, sinal, seed) => { const p = []; for (let i = 0; i <= 14; i++) p.push([x0 + sinal * (H(seed, i) * 46 + i * 3.2) , CH + i * 68]); return p; };
    const e = lado(E, -1, 11), d = lado(D, 1, 23);
    return { e: [[-260, CH - 16], [-40, CH - 12], [120, CH + 4], [E, CH]].concat(e.slice(1), [[-260, 2100]]), d: [[1340, 2100]].concat(d.slice(1).reverse(), [[D, CH], [950, CH - 6], [1120, CH - 18], [1340, CH - 14]]), be: e, bd: d };
  })();
  const prancha = (g, x, y, ang, comp, nome, a) => {
    g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(ang);
    const q = [[0, -15], [comp, -15], [comp, 15], [0, 15]];
    cheio(g, q, "#7A5B39"); linha(g, q.concat([q[0]]), 1, { color: OURO2, lw: 3, seed: 40, amp: 0.8 });
    for (let i = 1; i < 4; i++) linha(g, [[12, -15 + i * 8], [comp - 12, -15 + i * 8 + (i % 2) * 2]], 1, { color: "rgba(40,26,14,.55)", lw: 2, seed: 44 + i, amp: 0.6 });
    g.restore();
    if (nome) texto(g, nome, x + 34 + Math.cos(ang) * comp * 0.5, y + Math.sin(ang) * comp * 0.5 - 40, { font: '600 52px "Cormorant Garamond"', cor: OURO2, al: "center", a });
  };
  DES.abismo = (g, t, p) => {
    const a = K(t, p.t0, 1.4), z = 1 + 0.045 * io((t - p.t0) / (p.dz || 16));
    // o fundo: noite do lado do homem, luz do lado de Deus
    const f = g.createLinearGradient(0, 0, 0, 1920); f.addColorStop(0, "#241F1B"); f.addColorStop(0.55, "#191512"); f.addColorStop(1, "#060504");
    g.fillStyle = f; g.fillRect(0, 0, 1080, 1920);
    g.save(); g.translate(540, 1000); g.scale(z, z); g.translate(-540, -1000);
    const luz = a * (0.75 + 0.05 * Math.sin(t * 1.3)) + 0.5 * K(t, p.dir ?? 1e9, 1.2) + 0.4 * K(t, p.cruz ?? 1e9, 1.5);
    sol(g, 1060, 820, 820, "214,138,52", Math.min(1.5, luz)); sol(g, 1040, 850, 420, "255,226,160", 0.9 * luz);
    estilo("paper"); g.save(); g.globalAlpha = 0.16 * Math.min(1, luz); G.rays(g, 1060, 840, { n: 30, r0: 150, r1: 1000, color: OURO2, lw: 4, spin: t * 0.03, seed: 5 }); g.restore();
    // o fundo do abismo: névoa que passa
    for (let i = 0; i < 7; i++) { const x = 540 + Math.sin(t * 0.25 + i * 1.9) * 130, y = 1420 + i * 62; sol(g, x, y, 230, "120,96,72", 0.16 * a); }
    // os penhascos
    for (const [pol, borda, cor, fio, s] of [[PEN.e, PEN.be, "#2B231C", "rgba(212,174,106,.75)", 3], [PEN.d, PEN.bd, "#4A3A27", OURO2, 4]]) {
      cheio(g, pol, cor, a);
      linha(g, pol, K(t, p.t0 + 0.1, 1.8), { color: fio, lw: 3.6, seed: s, amp: 1.4 });
      g.save(); g.beginPath(); pol.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.clip();
      for (let i = 0; i < 22; i++) { const x0 = s === 3 ? -40 + H(i, 7) * 380 : 740 + H(i, 8) * 360, y0 = CH + 30 + i * 24, c = 40 + H(i, 9) * 90; linha(g, [[x0, y0], [x0 + c * 0.5, y0 + c * 0.7], [x0 + c * 0.4, y0 + c * 1.3]], K(t, p.t0 + 0.7 + i * 0.03, 0.7), { color: s === 3 ? "rgba(212,174,106,.2)" : "rgba(242,217,166,.32)", lw: 2.2, seed: 60 + i + s }); }
      const es = g.createLinearGradient(0, CH + 120, 0, 1800); es.addColorStop(0, "rgba(6,5,4,0)"); es.addColorStop(1, "rgba(6,5,4,.95)"); g.fillStyle = es; g.fillRect(-300, CH, 1700, 1100);
      g.restore();
    }
    // o homem na beira, pequeno; e o que cada lado exige
    const anda = p.anda ? io((t - p.anda) / (p.passo || 3.4)) * (p.ate ?? 1) : 0;   // passo, ate e tremor: usados no Domingo 7
    const ke = K(t, p.esq ?? 1e9, 0.9), kd = K(t, p.dir ?? 1e9, 0.9);
    const pulsa = 0.8 + 0.2 * Math.sin(t * 3);
    if (ke) { sol(g, E - 70, CH, 230, "224,90,72", 0.8 * ke * pulsa); linha(g, [[60, CH - 2], [E - 4, CH - 2]], ke, { color: "#E9826F", lw: 9, seed: 71, amp: 0.8 }); }
    if (kd) { sol(g, D + 70, CH, 300, "240,176,90", kd * pulsa); linha(g, [[1030, CH - 4], [D + 4, CH - 2]], kd, { color: "#FFF1CC", lw: 9, seed: 72, amp: 0.8 }); }
    // as pontes que não chegam: cada uma avança, falta um pedaço, e ela tomba no abismo
    (p.pranchas || []).forEach((q, i) => {
      const k = K(t, q.t, 0.55); if (k <= 0) return;
      const comp = 90 + 236 * k, tq = t - (q.t + (q.dura || 0.75)), c = cai(tq / 1.25);
      if (tq > 1.4) return;
      const treme = tq < 0 && tq > -0.25 ? Math.sin(t * 70) * 0.012 : 0;
      prancha(g, E - 60 + 70 * c, CH - 16 + 900 * c, treme + 1.35 * Math.min(1, Math.max(0, tq) / 0.7) , comp, q.nome, 1 - Math.max(0, tq - 0.75) / 0.6);
      if (tq > 0 && tq < 0.9) for (let j = 0; j < 9; j++) { const v = tq; oval(g, E - 10 + H(i, j) * 120 - 30, CH + 8 + v * v * 620 * (0.6 + H(j, i, 2)) - v * 60 * H(j, 5), 3 + H(j, 3) * 4, 3 + H(j, 4) * 3, "#A98A5C", 1 - v / 0.9); }
    });
    // a cruz: desce e firma nos dois lados ao mesmo tempo
    if (p.cruz && t > p.cruz) {
      const tc = t - p.cruz, desce = cai(tc / 0.9), y = mix(-1250, 0, desce), bate = tc > 0.9 ? Math.exp(-(tc - 0.9) * 4) : 0;
      g.save(); g.translate(0, y + Math.sin(tc * 46) * 7 * bate);
      sol(g, 540, CH - 60, 620, "236,170,84", 0.9 * Math.min(1, desce) + 0.8 * bate);
      const hor = [[E - 66, CH - 34], [D + 66, CH - 34], [D + 66, CH + 8], [E - 66, CH + 8]], ver = [[516, CH - 330], [564, CH - 330], [566, 2200], [514, 2200]];
      cheio(g, ver, "#6B4A2C"); linha(g, ver.concat([ver[0]]), 1, { color: OURO2, lw: 4, seed: 80, amp: 1 });
      cheio(g, hor, "#7D5733"); linha(g, hor.concat([hor[0]]), 1, { color: OURO2, lw: 4, seed: 81, amp: 1 });
      for (let i = 0; i < 6; i++) linha(g, [[E - 50 + i * 74, CH - 22 + (i % 3) * 9], [E + 10 + i * 74, CH - 22 + (i % 3) * 9]], 1, { color: "rgba(35,22,12,.5)", lw: 2.4, seed: 84 + i });
      for (let i = 0; i < 7; i++) linha(g, [[526 + (i % 3) * 11, CH - 300 + i * 34], [528 + (i % 3) * 11, CH - 276 + i * 34]], 1, { color: "rgba(35,22,12,.5)", lw: 2.4, seed: 94 + i });
      const es = g.createLinearGradient(0, CH + 160, 0, 1720); es.addColorStop(0, "rgba(6,5,4,0)"); es.addColorStop(1, "rgba(6,5,4,.96)"); g.fillStyle = es; g.fillRect(505, CH + 120, 70, 1100);
      g.restore();
      if (tc > 0.9) { const o = (tc - 0.9) / 1.1; if (o < 1) { g.save(); g.strokeStyle = `rgba(255,236,190,${0.8 * (1 - o)})`; g.lineWidth = 10 * (1 - o) + 1; g.beginPath(); g.ellipse(540, CH - 14, 120 + 760 * S(o), 40 + 250 * S(o), 0, 0, 7); g.stroke(); g.restore(); }
        for (let j = 0; j < 26; j++) { const v = tc - 0.9; if (v > 1.4) break; const l = j % 2 ? D + 20 : E - 20; oval(g, l + (H(j, 1) - 0.5) * 260 * v, CH - 10 - 200 * H(j, 2) * v + 340 * v * v, 4, 3, "#D9BE8E", 1 - v / 1.4); } }
    }
    // a pessoa: na beira, ou atravessando pela cruz
    const px = mix(E - 96, D + 150, anda) + (p.tremor ? Math.sin(t * 41) * 2.4 : 0), py = CH - 6 - (anda > 0.02 && anda < 0.98 ? Math.abs(Math.sin(t * 7)) * 7 : 0) - 28 * Math.min(1, Math.max(0, Math.min((px - (E - 80)) / 24, (D + 80 - px) / 24)));
    if (anda) sol(g, px, py - 80, 150, "255,236,190", 0.6 * anda);
    pessoa(g, px, py, 0.92, { cor: cor2("#171310", "#EADBBE", anda), tinta: anda > 0.5 ? "#8C6A35" : OURO, a, seed: 7 });
    g.restore();
  };

  // ————————————————————————————————————————— P16: a mesma natureza humana, e todos com a mesma mancha; falta um
  DES.fila = (g, t, p) => {
    const xs = [150, 345, 540, 735, 930];
    linha(g, [[60, 1330], [1020, 1330]], K(t, p.t0, 1.2), { lw: 3.4, seed: 2 });
    xs.forEach((x, i) => {
      const meio = i === 2, k = K(t, p.t0 + 0.2 + i * 0.16, 0.9);
      if (meio) {
        const kv = K(t, p.tv, 1);
        if (kv > 0) { brilho(g, x, 1190, 260, "212,174,106", 0.9 * kv); pessoa(g, x, 1326, 1.62, { tracejado: true, tinta: "#B0812F", a: kv, lw: 2.8, seed: 90 }); texto(g, "sem pecado", x, 1018, { font: '600 40px "Cormorant Garamond"', cor: "#8A6420", al: "center", a: K(t, p.tv + 0.4, 0.8) }); }
        return;
      }
      g.save(); g.globalAlpha = k; g.translate(0, 24 * (1 - k));
      pessoa(g, x, 1326, 1.62, { cor: "#D9C4A0", tinta: TINTA, seed: 10 + i * 5, lw: 2.4 });
      g.restore();
      const km = K(t, p.tm + (i > 2 ? i - 1 : i) * 0.22, 1.1);
      if (km > 0) { const m = []; for (let j = 0; j < 11; j++) { const an = (j / 11) * 6.283, r = (22 + 15 * H(i, j, 5)) * km; m.push([x + Math.cos(an) * r, 1226 + Math.sin(an) * r * 1.15]); }
        mancha(g, curva(m.concat([m[0]]), 4), "#7A1E17", 0.95 * km, 30 + i); cheio(g, curva(m.concat([m[0]]), 4), "#7A1E17", 0.55 * km); }
    });
  };

  // ————————————————————————————————————————— Rm 5:19: a queda de um chega a muitos; a obediência de um, também
  const GENTE = (() => { const l = []; for (let j = 0; j < 7; j++) for (let i = 0; i < 9; i++) l.push([112 + i * 107 + (j % 2) * 26 - 13 + (H(i, j) - 0.5) * 16, 880 + j * 78 + (H(i, j, 4) - 0.5) * 8]); return l; })();
  DES.multidao = (g, t, p) => {
    const um = GENTE[0], outro = GENTE[40];
    const da = K(t, p.ta, 0.5), dr = 1500 * io((t - p.ta - 0.3) / 3.2), cl = K(t, p.tc, 0.6), cr = 700 * io((t - p.tc - 0.3) / 3.4);
    if (cl > 0) sol(g, outro[0], outro[1] - 40, 260 + cr * 0.9, "196,126,48", 0.8 * cl);
    GENTE.forEach(([x, y], i) => {
      const k = K(t, p.t0 + H(i, 3) * 0.8, 0.6), d1 = Math.hypot(x - um[0], y - um[1]), d2 = Math.hypot(x - outro[0], y - outro[1]);
      const esc = i === 0 ? da : Math.max(0, Math.min(1, (dr - d1) / 90));
      // "muitos", não todos: alguns, espalhados, ficam como estavam (é a pergunta do próximo domingo)
      const alc = i === 40 ? cl : i === 0 || H(i, 17) < 0.2 ? 0 : Math.max(0, Math.min(1, (cr - d2) / 90));
      const base = cor2("#8F7B5C", "#3A1512", esc), cor = alc > 0 ? cor2("#3A1512", "#F2D9A6", alc) : base;
      if (alc > 0) sol(g, x, y - 36, 60, "242,217,166", 0.5 * alc);
      const pul = i === 40 ? 1.16 : i === 0 ? 1.08 : 1;
      pessoa(g, x, y, 0.42 * pul, { cor, tinta: alc > 0.5 ? "#FFF3D1" : esc > 0.5 ? "#C2483A" : "rgba(242,217,166,.55)", a: k, seed: 100 + i * 4, lw: 4 });
    });
  };

  // ————————————————————————————————————————— P17: o peso que ninguém aguenta, e a cruz que o sustenta
  const PEDRA = [[96, 60], [150, -96], [262, -148], [330, -262], [520, -304], [676, -262], [788, -276], [930, -150], [1000, 10], [946, 128], [812, 158], [700, 236], [560, 226], [430, 240], [270, 176], [150, 158], [96, 60]];
  const FACES = [[[262, -148], [420, -120], [520, -304]], [[420, -120], [390, 40], [150, 158]], [[390, 40], [560, 226]], [[420, -120], [640, -90], [676, -262]], [[640, -90], [700, 60], [560, 226]], [[700, 60], [946, 128]], [[640, -90], [930, -150]], [[96, 60], [390, 40]], [[390, 40], [700, 60]]];
  const LADOS = [[[[262, -148], [420, -120], [520, -304], [330, -262]], 0.1], [[[420, -120], [640, -90], [676, -262], [520, -304]], 0.14], [[[640, -90], [930, -150], [788, -276], [676, -262]], 0.09], [[[96, 60], [390, 40], [420, -120], [262, -148], [150, -96]], 0.05]];
  DES.peso = (g, t, p) => {
    const f = g.createLinearGradient(0, 0, 0, 1920); f.addColorStop(0, "#2A211C"); f.addColorStop(1, "#0F0C0A"); g.fillStyle = f; g.fillRect(0, 0, 1080, 1920);
    const d = K(t, p.t0, 0.1) ? cai((t - p.t0) / (p.dur || 2.2)) : 0, y = mix(-480, 872, d), bate = t > p.t0 + (p.dur || 2.2) ? Math.exp(-(t - p.t0 - (p.dur || 2.2)) * 5) : 0;
    const tr1 = Math.sin(t * 60) * 5 * bate, kl = K(t, p.tl ?? 1e9, 2.4);
    linha(g, [[90, 1402], [990, 1402]], K(t, p.t0 - 0.2, 1), { color: OURO, lw: 3.4, seed: 5 });
    if (kl > 0) sol(g, 540, 1080, 300 + 600 * kl, "214,138,52", 0.9 * kl);
    g.save(); g.translate(0, tr1);
    // a cruz que sustenta (de pé, por baixo da pedra)
    const kc = K(t, p.t0 - 0.2, 1.2);
    for (const [q, s] of [[[[514, 1102], [566, 1102], [568, 1400], [512, 1400]], 11], [[[410, 1186], [670, 1186], [670, 1230], [410, 1230]], 12]]) { cheio(g, q, "#7D5733", kc); linha(g, q.concat([q[0]]), kc, { color: OURO2, lw: 4, seed: s }); }
    // a pedra
    g.translate(-10, y + bate * 10);
    sol(g, 550, 0, 520, "110,20,14", 0.8);
    cheio(g, PEDRA, "#1B1512"); linha(g, PEDRA, 1, { color: "#A8473A", lw: 5, seed: 21, amp: 2 });
    LADOS.forEach(([q, a]) => cheio(g, q, "#D98A72", a)); FACES.forEach((q, i) => linha(g, q, 1, { color: "rgba(190,92,74,.6)", lw: 3, seed: 24 + i, amp: 1.4 }));
    g.save(); g.beginPath(); PEDRA.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q))); g.clip(); for (let i = 0; i < 60; i++) { const x0 = 100 + i * 16, y0 = 60 + 90 * H(i, 2); linha(g, [[x0, y0], [x0 - 40, y0 + 130]], 1, { color: "rgba(190,92,74,.16)", lw: 2, seed: 40 + i }); } g.restore();
    // a luz que abre a pedra: a justiça e a vida
    const R = [[[550, 228], [530, 120], [575, 30], [540, -70], [580, -170], [556, -298]], [[575, 30], [700, 0], [800, -70], [960, -80]], [[530, 120], [410, 80], [270, 110], [120, 90]], [[540, -70], [430, -120], [330, -120], [240, -150]], [[700, 0], [790, 80], [860, 140]]];
    if (kl > 0) R.forEach((r, i) => { linha(g, r, K(t, p.tl + i * 0.25, 1), { color: "#FFE9B8", lw: 9 - i, seed: 50 + i, amp: 1.6 }); const m = r[Math.floor(r.length / 2)]; sol(g, m[0], m[1], 190, "255,226,160", 0.8 * kl); });
    g.restore();
    if (bate > 0.05) for (let j = 0; j < 20; j++) { const v = t - p.t0 - (p.dur || 2.2); oval(g, 540 + (H(j, 1) - 0.5) * 900 * S(v), 1390 - 90 * H(j, 2) * S(v * 2), 22 * v + 4, 12 * v + 3, "rgba(190,160,120,.5)", Math.max(0, 0.6 - v)); }
  };

  // ————————————————————————————————————————— At 2:24: a corrente que não o pôde reter, e a pedra que rola
  DES.tumulo = (g, t, p) => {
    const f = g.createLinearGradient(0, 0, 0, 1920); f.addColorStop(0, "#1C1916"); f.addColorStop(1, "#0D0B09"); g.fillStyle = f; g.fillRect(0, 0, 1080, 1920);
    const k = K(t, p.t0, 1.2), ab = io((t - p.ta) / 2), cx = 540, cy = 1130;
    const rocha = curva([[-80, 1420], [40, 1120], [180, 900], [400, 770], [640, 760], [850, 860], [1000, 1080], [1160, 1420]], 10);
    cheio(g, rocha.concat([[1160, 2000], [-80, 2000]]), "#2C241D", k); linha(g, rocha, k, { color: "rgba(212,174,106,.7)", lw: 3.6, seed: 3 });
    for (let i = 0; i < 26; i++) { const x0 = 80 + H(i, 1) * 900, y0 = 960 + H(i, 2) * 420; if (Math.hypot(x0 - cx, y0 - cy) < 260) continue; linha(g, [[x0, y0], [x0 + 34, y0 + 16], [x0 + 50, y0 + 44]], k, { color: "rgba(212,174,106,.22)", lw: 2.4, seed: 10 + i }); }
    // a porta, com a luz lá dentro
    const porta = [[cx - 150, 1330], [cx - 150, cy - 40], [cx - 110, cy - 140], [cx, cy - 180], [cx + 110, cy - 140], [cx + 150, cy - 40], [cx + 150, 1330]], pc = curva(porta, 8);
    cheio(g, pc, cor2("#0A0807", "#FFEBC0", ab), k); if (ab > 0) { sol(g, cx, cy + 20, 300 + 700 * ab, "226,150,62", ab); g.save(); g.globalAlpha = 0.28 * ab; estilo("paper"); G.rays(g, cx, cy, { n: 26, r0: 190, r1: 900, color: OURO2, lw: 5, spin: t * 0.05, seed: 9 }); g.restore(); }
    linha(g, pc, k, { color: OURO, lw: 4, seed: 40 });
    // a pedra redonda, que rola para a direita
    const rx = cx + 385 * ab, ang = ab * 2.2, R = 208;
    g.save(); g.translate(rx, 1140); g.rotate(ang);
    const pd = elipse(0, 0, R, R, 50); cheio(g, pd, "#4A3D30", k); linha(g, pd, k, { color: OURO, lw: 4.4, seed: 41 });
    linha(g, elipse(0, 0, R - 34, R - 34, 40), k, { color: "rgba(212,174,106,.4)", lw: 2.6, seed: 42 });
    for (let i = 0; i < 7; i++) { const an = i * 0.9; linha(g, [[Math.cos(an) * 60, Math.sin(an) * 60], [Math.cos(an + 0.3) * 130, Math.sin(an + 0.3) * 130]], k, { color: "rgba(212,174,106,.3)", lw: 2.6, seed: 43 + i }); }
    g.restore();
    // a corrente atravessada na pedra: estica e arrebenta
    const kq = t - p.ta, n = 17;
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1), x = 60 + u * 960, y = 1010 + u * 230 + Math.sin(u * 3.14) * 26 * (1 - K(t, p.ta - 0.9, 0.7));
      let dx = 0, dy = 0, r = 0, al = K(t, p.t0 + 0.4 + i * 0.05, 0.4);
      if (kq > 0) { const v = kq, dir = u < 0.5 ? -1 : 1, fo = 1 - Math.abs(u - 0.5) * 1.3; dx = dir * v * 320 * fo + (H(i, 3) - 0.5) * 120 * v; dy = -v * 260 * fo * H(i, 4) + 760 * v * v; r = v * (H(i, 6) - 0.5) * 12; al *= Math.max(0, 1 - v / 1.5); }
      else dx = Math.sin(t * 55 + i) * 2.4 * K(t, p.ta - 0.7, 0.6);
      if (al <= 0) continue;
      g.save(); g.globalAlpha *= al; g.translate(x + dx, y + dy); g.rotate(0.235 + r + (i % 2 ? 0 : 0.05)); g.scale(1, i % 2 ? 0.45 : 1);
      g.strokeStyle = "#0B0908"; g.lineWidth = 22; g.beginPath(); g.ellipse(0, 0, 38, 23, 0, 0, 7); g.stroke();
      g.strokeStyle = "#9A8B78"; g.lineWidth = 13; g.beginPath(); g.ellipse(0, 0, 38, 23, 0, 0, 7); g.stroke();
      g.strokeStyle = "rgba(255,245,225,.45)"; g.lineWidth = 3; g.beginPath(); g.ellipse(-1, -3, 38, 22, 0, 3.4, 5.6); g.stroke(); g.restore();
    }
    if (kq > 0 && kq < 0.5) { sol(g, cx, 1130, 500, "255,246,224", 1 - kq / 0.5); }
  };

  // ————————————————————————————————————————— P18: a conta, e o carimbo
  DES.conta = (g, t, p) => {
    const k = K(t, p.t0, 0.8), c = t - p.tc, kc = Math.max(0, Math.min(1, c / 0.16));
    g.save(); g.translate(540, 1010 + 60 * (1 - k)); g.rotate(-0.025 + (c > 0 ? Math.sin(c * 40) * 0.012 * Math.exp(-c * 7) : 0)); g.globalAlpha = k;
    estilo("paper"); G.tornPaper(g, -340, -330, 680, 690, { fill: "#FBF6EA", seed: 6, tear: 5 });
    texto(g, "A dívida", 0, -226, { font: '600 84px "Cormorant Garamond"', cor: TINTA, al: "center" });
    linha(g, [[-270, -186], [270, -186]], 1, { color: "#8A7A64", lw: 2.4, seed: 3 });
    [0.86, 0.7, 0.92, 0.6, 0.8, 0.74].forEach((w, i) => { const y = -126 + i * 54, kk = K(t, p.t0 + 0.4 + i * 0.12, 0.6), pts = []; for (let x = -270; x < -270 + 400 * w; x += 9) pts.push([x, y + Math.sin(x * 0.42 + i * 2) * 8 * (0.5 + H(Math.floor(x / 9), i))]); linha(g, pts, kk, { color: "#6D5E4C", lw: 2.8, seed: 10 + i, amp: 0.6 }); linha(g, [[190, y], [270, y]], kk, { color: "#6D5E4C", lw: 2.8, seed: 20 + i }); });
    linha(g, [[-270, 214], [270, 214]], 1, { color: "#8A7A64", lw: 2.4, seed: 4 });
    texto(g, "a pagar:", -270, 290, { font: '500 40px Inter', cor: "#6D5E4C" }); texto(g, "nós", 270, 294, { font: '600 76px "Cormorant Garamond"', cor: TINTA, al: "right" });
    if (kc > 0) {
      const e = 1 + 1.7 * (1 - kc); g.rotate(-0.2); g.scale(e, e); g.globalAlpha = kc * 0.94;
      g.strokeStyle = VINHO; g.lineWidth = 13; g.beginPath(); g.roundRect(-262, -100, 524, 206, 24); g.stroke(); g.lineWidth = 4; g.beginPath(); g.roundRect(-238, -78, 476, 162, 14); g.stroke();
      texto(g, "PAGO", 0, 60, { font: "800 160px Inter", cor: VINHO, al: "center" });
    }
    g.restore();
  };

  // ————————————————————————————————————————— P19: o livro que se folheia para trás, de Mateus ao Gênesis
  const LV = ["Mateus", "Malaquias", "Isaías", "Salmos", "Êxodo", "Gênesis"];
  DES.livro = (g, t, p) => {
    const k = K(t, p.t0, 1), cx = 540, y0 = 820, w = 400, h = 500, n = LV.length - 1, pr = Math.max(0, Math.min(n, ((t - p.tv) / p.dur) * n)), i0 = Math.floor(pr), fr = io(pr - i0);
    if (pr >= n) brilho(g, cx - 200, 1050, 520, "212,174,106", 0.8 * K(t, p.tv + p.dur, 1));
    g.save(); g.globalAlpha = k; g.translate(0, 40 * (1 - k));
    const capa = [[cx - w - 34, y0 + 26], [cx + w + 34, y0 + 26], [cx + w + 34, y0 + h + 40], [cx - w - 34, y0 + h + 40]];
    cheio(g, capa, "#6E1F18"); linha(g, capa.concat([capa[0]]), 1, { lw: 4, seed: 2 });
    const pag = (lado, nome, i, larg = 1, a = 1, sombra = 0) => {
      const x1 = cx + lado * w * larg, sob = 26 * Math.sin(Math.acos(Math.min(1, larg))), q = curva([[cx, y0 + 18], [cx + lado * w * larg * 0.45, y0 - 6 - sob], [x1, y0 + 12 - sob * 2.2]], 6).concat(curva([[x1, y0 + h - sob * 2.2], [cx + lado * w * larg * 0.45, y0 + h - 18 - sob], [cx, y0 + h + 6]], 6));
      cheio(g, q, cor2("#FBF6EA", "#D9CBAE", sombra), a); linha(g, q.concat([q[0]]), 1, { lw: 3, seed: 5 + lado, color: "#5C4836", amp: 0.8 });
      if (larg < 0.35) return;
      g.save(); g.translate(cx + lado * w * larg * 0.5, 0); g.scale(larg, 1);
      if (nome) texto(g, nome, 0, y0 + 92, { font: '600 70px "Cormorant Garamond"', cor: VINHO, al: "center", a });
      for (let c = 0; c < 2; c++) for (let l = 0; l < 13; l++) { const x = -170 + c * 178, y = y0 + (nome ? 136 : 60) + l * (nome ? 26 : 32); g.fillStyle = `rgba(92,72,54,${0.42 * a})`; g.fillRect(x, y, 158 * (0.72 + 0.28 * H(i, c, l)), 4); }
      g.restore();
    };
    for (let j = 3; j > 0; j--) linha(g, [[cx + w + 4 + j * 6, y0 + 16 + j * 3], [cx + w + 4 + j * 6, y0 + h + j * 4]], 1, { color: "#A8977A", lw: 2, seed: 60 + j });
    pag(1, pr >= 1 ? "" : "Mateus", 90 + i0); pag(-1, LV[Math.min(n, i0 + 1)], i0 + 1);
    // a folha que vira da esquerda para a direita (para trás no livro)
    if (pr < n && fr > 0) { const c = Math.cos(fr * Math.PI); if (c > 0) pag(-1, i0 ? LV[i0] : "", i0, c, 1, 0.5 * (1 - c)); else pag(1, "", i0 + 30, -c, 1, 0.5 * (1 + c)); }
    else if (pr === 0) pag(-1, "", 77);
    linha(g, [[cx, y0 + 18], [cx, y0 + h + 6]], 1, { lw: 4, color: "#5C4836", seed: 9 });
    g.restore();
  };

  // ————————————————————————————————————————— P19: o caminho, do Paraíso ao túmulo vazio
  // cada estação é desenhada em volta de (0,0), ~900×700; k = o quanto o traço já andou, c = o quanto a cor já entrou
  const GRAF = "#6A6258";
  const tin = (c) => cor2(GRAF, TINTA, c);
  // forma a grafite que depois ganha cor
  const cx = (pts) => { let a = [1e9, 1e9, -1e9, -1e9]; for (const [x, y] of pts) a = [Math.min(a[0], x), Math.min(a[1], y), Math.max(a[2], x), Math.max(a[3], y)]; return a; };
  const F = (g, pts, cor, k, c, seed, lw = 3.6) => { const fe = pts.concat([pts[0]]); cheio(g, pts, "#FBF7EE", 0.9 * Math.min(1, k * 1.6)); if (c < 1 && k > 0.35) { g.save(); g.beginPath(); pts.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q))); g.closePath(); g.clip(); const b = cx(pts); for (let x = b[0]; x < b[2] + (b[3] - b[1]) * 0.6; x += 15) linha(g, [[x, b[1]], [x - (b[3] - b[1]) * 0.6, b[3]]], K(k, 0.35, 0.6), { color: `rgba(106,98,88,${0.26 * (1 - c)})`, lw: 1.8, seed: 700 + seed + Math.round(x), step: 40, amp: 0.8 }); g.restore(); }
    if (c > 0) mancha(g, pts.length <= 9 ? G.polyPts(pts.slice(0, pts.length), 14) : pts, cor, c, seed); linha(g, fe, k, { color: tin(c), lw, seed, amp: 1.1 }); };
  const L = (g, pts, k, c, seed, lw = 3.4, cor) => linha(g, pts, k, { color: cor ? cor2(GRAF, cor, c) : tin(c), lw, seed, amp: 1 });
  const hach = (g, x, y, n, k, c, seed, dx = 14, h = 26) => { for (let i = 0; i < n; i++) L(g, [[x + i * dx, y], [x + i * dx - 10, y + h]], k, c, seed + i, 2); };
  const colina = (g, y, cor, k, c, seed) => { const cr = curva([[-560, y + 60], [-330, y + 10], [-60, y + 26], [220, y - 8], [430, y + 20], [580, y + 70]], 8); if (c > 0) mancha(g, cr.concat([[520, y + 190], [0, y + 230], [-500, y + 190]]), cor, 0.9 * c, seed); L(g, cr, k, c, seed); };

  const EST = {
    eden(g, t, k, c, p) {
      colina(g, 250, "#9DB07C", k, c, 1);
      // a copa e o tronco
      const copa = []; for (let i = 0; i < 18; i++) { const a = (i / 18) * 6.283, r = 1 + 0.12 * Math.sin(i * 2.6); copa.push([40 + Math.cos(a) * 270 * r, -150 + Math.sin(a) * 180 * r]); }
      const tronco = [[-6, 270], [14, 150], [6, 20], [-40, -60], [120, -60], [78, 20], [74, 150], [104, 270]];
      F(g, tronco, "#8A6238", k, c, 4); F(g, curva(copa.concat([copa[0]]), 5), "#7E9C5E", k, c, 3);
      for (let i = 0; i < 14; i++) { const x = -150 + H(i, 1) * 380, y = -270 + H(i, 2) * 230; L(g, curva([[x, y], [x + 18, y - 14], [x + 36, y]], 4), K(k, 0.4 + i * 0.03, 0.3), c, 20 + i, 2.6); }
      for (let i = 0; i < 8; i++) { const x = -140 + H(i, 5) * 370, y = -250 + H(i, 6) * 210, fr = elipse(x, y, 15, 16, 14); F(g, fr, "#B4372A", K(k, 0.5 + i * 0.04, 0.2), c, 40 + i, 2.8); }
      // a serpente, em volta do tronco
      const s = curva([[-250, 262], [-170, 236], [-90, 262], [-10, 236], [60, 206], [112, 170], [60, 130], [-16, 108], [-34, 70], [30, 40], [104, 26], [150, -14], [196, -20]], 9), ks = K(k, 0.3, 0.7), ps = corta(s, ks);
      if (ps.length > 2) { linha(g, ps, 1, { color: tin(c), lw: 27, seed: 60, amp: 0.8 }); linha(g, ps, 1, { color: c > 0 ? cor2("#EFE9DC", "#5E7A3C", c) : "#EFE9DC", lw: 20, seed: 60, amp: 0.8 }); for (let i = 6; i < ps.length - 4; i += 5) oval(g, ps[i][0], ps[i][1], 5, 5, tin(c), 0.55); }
      if (ks >= 1) { const cb = elipse(206, -22, 27, 17, 18); F(g, cb, "#5E7A3C", 1, c, 61, 3.4); oval(g, 214, -27, 3.6, 3.6, tin(c)); const li = 8 * Math.sin(t * 9); L(g, [[232, -20], [252, -18 + li * 0.4], [262, -26 + li]], 1, c, 62, 3, "#B4372A"); const kc = K(t, p.cab, 0.8); if (kc > 0) { linha(g, elipse(212, -22, 70, 56, 40, -2.2, 4.6), kc, { color: "#A3231A", lw: 7, seed: 66, amp: 1.6 }); brilho(g, 212, -22, 130, "200,60,44", 0.6 * kc * (0.7 + 0.3 * Math.sin(t * 4))); } }
      // os dois, saindo do jardim
      pessoa(g, -330, 300, 0.95, { cor: cor2("#FBF7EE", "#CDA377", c), tinta: tin(c), seed: 70, a: K(k, 0.6, 0.3) }); pessoa(g, -400, 306, 1.02, { cor: cor2("#FBF7EE", "#B98C5F", c), tinta: tin(c), seed: 75, a: K(k, 0.6, 0.3) });
    },
    abraao(g, t, k, c) {
      // o céu da promessa: as estrelas que ele não pôde contar
      if (c > 0) mancha(g, curva([[-480, -330], [0, -380], [470, -320], [500, -60], [260, 60], [-240, 70], [-500, -40], [-480, -330]], 6), "#39465E", 0.92 * c, 9);
      for (let i = 0; i < 34; i++) { const x = -430 + H(i, 1) * 860, y = -330 + H(i, 2) * 330, r = 5 + H(i, 3) * 9, ke = K(k, 0.15 + H(i, 4) * 0.7, 0.15), pi = 0.75 + 0.25 * Math.sin(t * 3 + i); if (ke <= 0) continue; const e = r * ke * pi, co = c > 0.3 ? "#F7E3B5" : GRAF; if (c > 0) brilho(g, x, y, r * 5, "247,227,181", 0.6 * c * pi); linha(g, [[x - e, y], [x + e, y]], 1, { color: co, lw: 2.6, seed: 200 + i, amp: 0.3 }); linha(g, [[x, y - e], [x, y + e]], 1, { color: co, lw: 2.6, seed: 240 + i, amp: 0.3 }); }
      colina(g, 250, "#D8B77E", k, c, 11);
      // a tenda
      const td = [[-30, 268], [40, 96], [190, 50], [350, 100], [430, 268]]; F(g, td, "#A9784A", k, c, 12); F(g, [[150, 268], [190, 60], [240, 268]], "#4A3423", k, c, 13); L(g, [[40, 96], [-96, 276]], k, c, 14, 2.6); L(g, [[350, 100], [478, 276]], k, c, 15, 2.6); for (const x of [80, 280, 330]) L(g, [[x + 6, 110], [x - 8, 262]], k, c, 16 + x, 2, "#6E4A2A");
      pessoa(g, -240, 296, 1.35, { cor: cor2("#FBF7EE", "#8C6B94", c), tinta: tin(c), cajado: true, braco: K(k, 0.5, 0.5), seed: 80, a: K(k, 0.2, 0.3) });
      ovelha(g, -410, 262, 0.8, { cor: "#F7F1E3", tinta: tin(c), seed: 3, a: K(k, 0.6, 0.3) }); ovelha(g, -350, 300, 0.7, { cor: "#F7F1E3", tinta: tin(c), seed: 6, a: K(k, 0.7, 0.3) });
    },
    profeta(g, t, k, c) {
      // o rolo aberto de Isaías, com a pena e a lamparina
      F(g, [[-350, -210], [350, -210], [350, 210], [-350, 210]], "#EAD6AC", k, c, 21);
      for (const x of [-350, 350]) { F(g, [[x - 34, -250], [x + 34, -250], [x + 34, 250], [x - 34, 250]], "#C9A36B", k, c, 22 + x); for (const s of [-1, 1]) F(g, elipse(x, s * 272, 17, 24, 16), "#7A5230", k, c, 24 + x + s); hach(g, x - 18, -220, 3, k, c, 26 + x, 16, 430); }
      const an = K(k, 0.35, 0.65), tx = ["ele foi ferido", "por nossas transgressões"];
      g.save(); g.beginPath(); g.rect(-310, -200, 620 * an, 400); g.clip(); tx.forEach((s, i) => texto(g, s, 0, -52 + i * 76, { font: '500 italic 64px "Cormorant Garamond"', cor: cor2("#4E473F", VINHO, c), al: "center" })); g.restore();
      for (let i = 0; i < 6; i++) { const y = i < 2 ? -164 + i * 28 : 84 + (i - 2) * 28; const pts = []; for (let x = -280; x < 270 - H(i, 3) * 110; x += 12) pts.push([x, y + Math.sin(x * 0.4 + i) * 3.6]); L(g, pts, K(k, 0.2 + i * 0.08, 0.4), c, 30 + i, 2.2, "#8A6E4A"); }
      const px = -300 + 600 * ((an * 2) % 1), py = an < 0.5 ? -70 : 6; if (an > 0 && an < 1) { const w = Math.sin(t * 26) * 7; F(g, curva([[px, py], [px + 40, py - 60 + w], [px + 130, py - 170 + w], [px + 110, py - 90 + w], [px + 26, py - 14], [px, py]], 5), "#F4EFE4", 1, 0, 38, 3); }
      const f = 1 + 0.1 * Math.sin(t * 11) + 0.06 * Math.sin(t * 23); F(g, curva([[-66, 330], [-40, 366], [50, 366], [84, 330], [130, 312], [70, 318], [0, 306], [-66, 330]], 5), "#B7693F", K(k, 0.4, 0.4), c, 39); if (k > 0.8) { brilho(g, 132, 286, 150 * f, "255,206,130", 0.35 + 0.65 * c); F(g, curva([[132, 314], [118, 292], [134, 256 - 14 * f], [148, 292], [132, 314]], 5), "#F2B84B", 1, c, 37, 2.6); }
    },
    pascoa(g, t, k, c) {
      if (c > 0) mancha(g, curva([[-500, -300], [0, -350], [500, -300], [510, 100], [0, 160], [-510, 100], [-500, -300]], 6), "#4B4560", 0.8 * c, 40);
      colina(g, 260, "#C9A876", k, c, 41);
      // a casa, a porta e o sangue na verga e nos umbrais (Êx 12)
      F(g, [[-420, 280], [-420, -190], [90, -190], [90, 280]], "#D9BF92", k, c, 42); L(g, [[-446, -190], [116, -190]], k, c, 43, 7); for (let i = 0; i < 9; i++) L(g, [[-400 + H(i, 1) * 420, -150 + H(i, 2) * 370], [-360 + H(i, 1) * 420, -150 + H(i, 2) * 370]], k, c, 140 + i, 2);
      F(g, [[-272, 280], [-272, -52], [-58, -52], [-58, 280]], "#4A3220", k, c, 44); for (const x of [-220, -165, -110]) L(g, [[x, -46], [x, 276]], k, c, 45 + x, 2.2);
      for (const q of [[[-306, 280], [-306, -88], [-272, -88], [-272, 280]], [[-58, 280], [-58, -88], [-24, -88], [-24, 280]], [[-306, -88], [-24, -88], [-24, -50], [-306, -50]]]) F(g, q, "#8A6238", k, c, 50 + q[0][0]);
      const ksg = K(k, 0.55, 0.45); if (ksg > 0) { const sg = "#A3231A"; linha(g, [[-289, 150], [-289, -60]], ksg, { color: sg, lw: 21, seed: 55, amp: 2.4 }); linha(g, [[-41, 150], [-41, -60]], ksg, { color: sg, lw: 21, seed: 56, amp: 2.4 }); linha(g, [[-296, -69], [-34, -69]], ksg, { color: sg, lw: 22, seed: 57, amp: 2.4 }); for (let i = 0; i < 5; i++) linha(g, [[-270 + i * 54, -60], [-270 + i * 54, -40 + H(i, 9) * 34]], ksg, { color: sg, lw: 7, seed: 58 + i }); }
      ovelha(g, 176, 238, 1.3, { cor: "#FBF7EE", tinta: tin(c), seed: 8, a: K(k, 0.45, 0.3) });
      // o altar com o fogo
      const kf = K(k, 0.6, 0.4), fl = (i) => 1 + 0.16 * Math.sin(t * 10 + i * 2); F(g, [[318, 280], [330, 128], [500, 128], [512, 280]], "#B9B0A0", kf, c, 64); for (let i = 0; i < 4; i++) L(g, [[330, 168 + i * 30], [502, 168 + i * 30]], kf, c, 65 + i, 2); for (const x of [330, 484]) F(g, [[x, 128], [x + 4, 96], [x + 16, 128]], "#B9B0A0", kf, c, 70 + x);
      if (kf >= 1) { brilho(g, 415, 60, 230 * fl(1), "255,150,70", 0.25 + 0.6 * c); [[375, 0.8], [415, 1.15], [455, 0.85]].forEach(([x, s], i) => F(g, curva([[x, 126], [x - 22 * s, 92], [x - 6, 50 - 20 * fl(i)], [x + 2, 20 * (1 - s) - 30 * fl(i) * s], [x + 12, 60], [x + 24 * s, 96], [x, 126]], 4), i === 1 ? "#E8752E" : "#F2B84B", 1, c, 72 + i, 2.8)); }
    },
    belem(g, t, k, c) {
      if (c > 0) mancha(g, curva([[-500, -330], [0, -400], [500, -330], [510, 60], [0, 130], [-510, 60], [-500, -330]], 6), "#2F3B58", 0.92 * c, 80);
      const ke = K(k, 0.3, 0.5); if (ke > 0) { const fe = [[-60, -230], [60, -230], [150, 200], [-150, 200]]; const lg = g.createLinearGradient(0, -230, 0, 200); lg.addColorStop(0, `rgba(255,232,170,${0.75 * ke})`); lg.addColorStop(1, "rgba(255,232,170,0)"); g.fillStyle = lg; g.beginPath(); fe.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q))); g.closePath(); g.fill(); brilho(g, 0, -262, 220, "255,232,170", ke); estilo("paper"); G.star(g, 0, -262, 44 * ke, { fill: "#F7E3B5", lw: 3, rot: Math.sin(t) * 0.08 }); }
      colina(g, 262, "#8E8A62", k, c, 81);
      // o abrigo e a manjedoura, com a luz (sem figura)
      for (const x of [-330, 300]) F(g, [[x, 280], [x, -20], [x + 32, -20], [x + 32, 280]], "#7A5230", k, c, 82 + x); F(g, [[-410, 0], [0, -150], [410, 0], [396, 34], [0, -108], [-396, 34]], "#A9784A", k, c, 84); for (let i = 0; i < 9; i++) L(g, [[-330 + i * 82, -14 - (4 - Math.abs(i - 4)) * 26], [-318 + i * 82, 16 - (4 - Math.abs(i - 4)) * 26]], k, c, 86 + i, 2.6);
      brilho(g, 0, 130, 330, "255,226,160", 0.5 * ke + 0.5 * c * ke);
      F(g, [[-150, 110], [150, 110], [110, 210], [-110, 210]], "#8A6238", k, c, 95); L(g, [[-124, 280], [60, 200]], k, c, 96, 9, "#5E3F22"); L(g, [[124, 280], [-60, 200]], k, c, 97, 9, "#5E3F22"); L(g, [[-138, 150], [138, 150]], k, c, 98, 2.6);
      for (let i = 0; i < 22; i++) { const x = -140 + i * 13; L(g, [[x, 116], [x + (H(i, 1) - 0.5) * 44, 74 + H(i, 2) * 24]], K(k, 0.4 + i * 0.01, 0.3), c, 100 + i, 3, "#C99A3C"); }
      F(g, curva([[-70, 104], [-40, 66], [20, 58], [76, 84], [88, 110], [-70, 104]], 5), "#FBF7EE", K(k, 0.6, 0.3), c * 0.6, 130, 2.8);
      ovelha(g, -236, 262, 0.85, { cor: "#F7F1E3", tinta: tin(c), seed: 12, a: K(k, 0.6, 0.3) });
    },
    cruz(g, t, k, c) {
      // a cruz no monte e, ao lado, o túmulo aberto com a manhã
      const kl = K(k, 0.45, 0.55); if (c > 0) mancha(g, curva([[-560, -420], [0, -520], [560, -420], [570, 80], [0, 170], [-570, 80], [-560, -420]], 6), "#F0C987", 0.85 * c, 140);
      brilho(g, 330, 60, 300 + 420 * kl, "255,226,160", kl); brilho(g, 330, 90, 260, "255,250,235", kl);
      const mo = curva([[-560, 300], [-430, 210], [-330, 110], [-210, 60], [-90, 100], [20, 190], [110, 130], [230, 40], [370, 0], [500, 70], [580, 250]], 9); if (c > 0) mancha(g, mo.concat([[560, 460], [0, 520], [-560, 460]]), "#A98F62", 0.95 * c, 141); else cheio(g, mo.concat([[580, 320], [-560, 320]]), "#FBF7EE", 0.8 * Math.min(1, k * 1.6)); L(g, mo, k, c, 142);
      F(g, [[-236, 76], [-234, -330], [-196, -330], [-192, 76]], "#7D5733", k, c, 143); F(g, [[-340, -236], [-90, -236], [-90, -198], [-340, -198]], "#7D5733", k, c, 144);
      const pt = curva([[250, 260], [250, 150], [282, 92], [340, 74], [398, 92], [430, 150], [430, 260]], 6); cheio(g, pt, cor2("#3A302A", "#FFF1CC", kl), Math.min(1, k * 1.5)); L(g, pt, k, c, 146, 4.4); const rx = mix(340, 520, kl), pd = elipse(rx, 176, 88, 90, 30); F(g, pd, "#9C8B70", K(k, 0.2, 0.3), c, 147); L(g, elipse(rx, 176, 62, 64, 24), K(k, 0.3, 0.3), c, 148, 2.2);
      if (kl > 0) { estilo("paper"); g.save(); g.globalAlpha *= 0.3 * kl; G.rays(g, 340, 160, { n: 26, r0: 130, r1: 620, color: "#E0A93E", lw: 5, spin: t * 0.04, seed: 9 }); g.restore(); }
      for (let i = 0; i < 9; i++) { const x = -20 + i * 26 + H(i, 1) * 14, y = 262 + H(i, 2) * 30; L(g, [[x, y], [x + 4, y - 26]], kl, c, 150 + i, 2.4, "#5E7A3C"); if (kl > 0.6) for (let j = 0; j < 5; j++) oval(g, x + 4 + Math.cos(j * 1.257) * 6, y - 30 + Math.sin(j * 1.257) * 6, 4, 4, cor2("#EFE9DC", "#D9634F", c)); }
    },
  };
  // onde cada estação fica no mundo (3000 × 5000) e o fio que as liga
  const LUG = { eden: [760, 4180], abraao: [2230, 3620], profeta: [770, 3050], pascoa: [2230, 2480], belem: [780, 1900], cruz: [2060, 1190] }, NOMES = Object.keys(LUG);
  const FIO = curva([[330, 4500], [620, 4476], [1050, 4490], [1480, 4260], [1700, 3990], [1960, 3930], [2420, 3950], [2700, 3860], [2660, 3560], [2200, 3400], [1700, 3470], [1340, 3500], [900, 3470], [420, 3500], [210, 3260], [330, 2850], [760, 2700], [1240, 2830], [1640, 2860], [2100, 2800], [2560, 2830], [2800, 2600], [2720, 2230], [2300, 2080], [1760, 2170], [1300, 2260], [860, 2220], [420, 2240], [190, 1960], [330, 1560], [780, 1440], [1280, 1540], [1640, 1560], [1880, 1500], [1860, 1330], [1846, 1262]], 12);
  const NFIO = [0.0, 0.2, 0.42, 0.62, 0.84, 1];                    // até onde o fio vai em cada estação (fração do comprimento)
  DES.caminho = (g, t, p) => {
    // a câmera: p.cam = [[t, x, y, escala]…]; entre um ponto e outro, devagar no começo e no fim
    const cm = p.cam; let i = 0; while (i < cm.length - 1 && t >= cm[i + 1][0]) i++;
    let [, x, y, s] = cm[i]; if (cm[i + 1]) { const n = cm[i + 1], q = io((t - (n[0] - (n[4] || 1.6))) / (n[4] || 1.6)); x = mix(x, n[1], q); y = mix(y, n[2], q); s = Math.exp(mix(Math.log(s), Math.log(n[3]), q)); if (n[5]) s *= 1 - n[5] * Math.sin(q * Math.PI); }
    x += Math.sin(t * 0.5) * 7 / s; y += Math.cos(t * 0.37) * 6 / s;    // a câmera respira
    // o fundo: papel; quando a cor entra, o céu vai da terra à luz
    const cg = K(t, p.cor ?? 1e9, 4);
    g.fillStyle = "#F7F1E4"; g.fillRect(0, 0, 1080, 1920);
    g.save(); g.translate(540, p.cy || 980); g.scale(s, s); g.translate(-x, -y);
    if (cg > 0) { const lg = g.createLinearGradient(0, 5200, 0, 200); [[0, "168,176,128"], [0.25, "226,200,150"], [0.5, "236,212,166"], [0.72, "240,214,168"], [0.9, "252,226,166"], [1, "255,244,214"]].forEach(([o, c2]) => lg.addColorStop(o, `rgba(${c2},${0.55 * cg})`)); g.fillStyle = lg; g.fillRect(-4000, -3000, 11000, 12000); }
    const vis = (cx, cy, r) => Math.abs(cx - x) * s < 540 + r * s && Math.abs(cy - y) * s < 1000 + r * s;
    // montes ao longe, a lápis
    for (let j = 0; j < 9; j++) { const by = 4560 - j * 470, pts = []; for (let q = 0; q <= 12; q++) pts.push([-900 + q * 400, by - 60 * Math.sin(q * 1.1 + j * 2) - 50 * H(j, q)]); const cr = curva(pts, 6); if (Math.abs(by - y) * s < 1200) { if (cg > 0) { const gr = g.createLinearGradient(0, by - 90, 0, by + 700), cc = ["132,154,98", "196,160,104", "170,164,116", "206,168,112", "160,164,120", "196,158,110", "206,176,120", "226,186,120", "240,208,140"][j]; gr.addColorStop(0, `rgba(${cc},${0.42 * cg})`); gr.addColorStop(1, `rgba(${cc},0)`); g.save(); g.fillStyle = gr; g.beginPath(); cr.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q))); g.lineTo(3900, by + 720); g.lineTo(-900, by + 720); g.fill(); g.restore(); } linha(g, cr, K(t, p.t0 - 0.5, 1.4), { color: "rgba(106,98,88,.34)", lw: 2.6, seed: 300 + j, step: 26 }); } }
    // o fio da promessa: segue até a estação aberta
    let kf = 0; NOMES.forEach((n, j) => { if (p.est[j] == null) return; const antes = j ? NFIO[j - 1] : 0, q = io((t - (p.est[j] - 1.3)) / 1.9); if (j && q > 0) kf = Math.max(kf, mix(antes, NFIO[j], q)); if (!j) kf = Math.max(kf, 0.07 * io((t - p.fio) / 1.6)); });
    const desF = () => { const fp = corta(FIO, kf); if (fp.length > 1) { linha(g, fp, 1, { color: "rgba(140,45,35,.22)", lw: 26, seed: 400, amp: 0.4, step: 24 }); linha(g, fp, 1, { color: "#A3231A", lw: s < 0.6 ? 17 : 9, seed: 401, amp: 1, step: 24 }); const u = fp[fp.length - 1]; brilho(g, u[0], u[1], 80, "200,60,44", 0.9); oval(g, u[0], u[1], 13, 13, "#A3231A"); } };
    desF();
    // as estações
    NOMES.forEach((n, j) => {
      const [ex, ey] = LUG[n]; if (p.est[j] == null || t < p.est[j] - 1.2 || !vis(ex, ey, 760)) return;
      const k = Math.min(1, Math.max(0, (t - (p.est[j] - 0.9)) / (p.tr || 2.4))), c = K(t, (p.cor ?? 1e9) + (p.corPasso ?? 0.55) * j, 1.8);
      g.save(); g.translate(ex, ey); g.scale(1.06, 1.06); EST[n](g, t, S(k), j > 3 ? Math.max(c, K(t, p.est[j] - 0.2, 1.6)) : c, p); g.restore();
    });
    // o pincel que leva a cor
    const kp = p.cor ? (t - p.cor) / 3.4 : -1;
    if (kp > -0.12 && kp < 1.08) { const u = Math.max(0, Math.min(1, kp)), bx = 1500 + Math.sin(u * 15) * 1150, by = mix(4500, 2250, u); g.save(); g.translate(bx, by); g.scale(3.1, 3.1); g.rotate(0.5 + 0.18 * Math.cos(u * 15)); g.globalAlpha = Math.min(1, (kp + 0.12) * 9, (1.08 - kp) * 9); cheio(g, curva([[0, 0], [-20, -34], [-15, -74], [15, -74], [20, -34], [0, 0]], 5), "#A3231A"); cheio(g, [[-16, -74], [16, -74], [14, -110], [-14, -110]], "#C9A24E"); cheio(g, [[-12, -110], [12, -110], [5, -330], [-5, -330]], "#5E3F22"); linha(g, [[-12, -110], [-5, -330], [5, -330], [12, -110]], 1, { lw: 2.4, seed: 500 }); g.restore(); }
    g.restore();
    const per = Math.max(0, Math.min(1, (s - 0.5) / 0.4)); if (per > 0) { const e = g.createLinearGradient(0, 1500, 0, 1760); e.addColorStop(0, "rgba(247,241,228,0)"); e.addColorStop(1, `rgba(247,241,228,${per})`); g.fillStyle = e; g.fillRect(0, 1500, 1080, 420); }
  };

  window.DES = DES;
})();
