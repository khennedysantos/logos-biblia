/* Sola em 3D: o cenário comum das cenas que vieram depois do tabernáculo. Céu com sol, nuvens, tempestade e arco-íris; serras
   ao longe; gente sem rosto, para dar o tamanho; fogo e fumaça; as caixas invisíveis em que se clica. Nada aqui é medida do
   texto. O motor chama cenario() e entrega estas funções à cena junto com as da oficina. */

export function cenario({ T, espaco, desenhista, calmo, matriz, acaso, pintar, texRuido, cesto, torno, tubo, braco, loft, caixa }) {
  const PI = Math.PI, Mat = (o) => new T.MeshStandardMaterial(o), rnd = acaso(77);
  const tex = (t, x, y = x) => { const k = t.clone(); k.repeat.set(x, y); k.needsUpdate = true; return k; };

  // ================= céu =================
  const vs = "varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }";
  const fs = `varying vec3 d; uniform vec3 sol, baixo, meio, alto, luz, chao; uniform float nuvem, escuro, arco, disco, t, amb;
    float h2(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
    float rd(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1., 0.)), f.x), mix(h2(i + vec2(0., 1.)), h2(i + vec2(1., 1.)), f.x), f.y); }
    float fb(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 5; i++) { s += a * rd(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 3.7; a *= .5; } return s; }
    vec3 cores(float x){ return clamp(vec3(1.5 - abs(4. * x - 3.2), 1.45 - abs(4. * x - 2.1), 1.5 - abs(4. * x - .95)), 0., 1.); }
    void main(){ vec3 v = normalize(d); float h = max(v.y, 0.), s = max(dot(v, sol), 0.);
      vec3 c = mix(baixo, meio, smoothstep(0., .26, h)); c = mix(c, alto, smoothstep(.2, .85, h));
      c += luz * (pow(s, 6.) * .16 + pow(s, 80.) * .55) * disco;
      if (nuvem > .01) {
        vec2 q = v.xz / (h + .16) * .9 + vec2(t * .006, t * .002);
        float n = fb(q * 1.5), n2 = fb(q * 1.5 + normalize(sol.xz + .001) * .22), lim = mix(.78, .22, nuvem);
        float cob = smoothstep(lim, lim + .2, n) * smoothstep(-.01, .1, v.y), claro = clamp(.55 + (n - n2) * 2.6, 0., 1.);
        vec3 nv = mix(mix(vec3(.30, .32, .37), vec3(.055, .066, .082), escuro), mix(vec3(1.05, .98, .88), vec3(.24, .27, .30), escuro), claro) * (1. - .35 * escuro * smoothstep(lim, 1., n));
        nv += luz * pow(s, 9.) * .3 * disco; nv = mix(nv, mix(c, nv, .45), smoothstep(.16, .0, h)); c = mix(c, nv, cob);
      }
      if (arco > .01) {   // o arco fica do lado oposto ao sol, a 42 graus; o segundo, mais fraco e de cores trocadas, a 51
        float g = degrees(acos(clamp(dot(v, -sol), -1., 1.))), a1 = (g - 40.2) / 2.5, a2 = (53.8 - g) / 3.4;
        float f1 = smoothstep(0., .18, a1) * smoothstep(1., .8, a1), f2 = smoothstep(0., .2, a2) * smoothstep(1., .8, a2);
        c = mix(c, c * 1.12 + .02, smoothstep(41., 34., g) * arco * .7);
        c += (cores(1. - a1) * f1 * .42 + cores(1. - a2) * f2 * .1) * arco * smoothstep(-.01, .06, v.y);
      }
      if (amb > .5) { c += luz * 16. * smoothstep(.985, .995, s) * disco; c = mix(c, chao, smoothstep(.02, -.1, v.y)); }
      gl_FragColor = vec4(c, 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`;
  const CEU = { baixo: [0.8, 0.64, 0.44], meio: [0.38, 0.54, 0.72], alto: [0.1, 0.24, 0.5], luz: [1, 0.74, 0.42], chao: [0.4, 0.31, 0.2], nuvem: 0, escuro: 0, arco: 0, disco: 1 };
  const uni = (o, sol, amb) => { const u = { sol: { value: sol }, t: { value: 0 }, amb: { value: amb } }; for (const k in CEU) { const x = o[k] ?? CEU[k]; u[k] = { value: Array.isArray(x) ? new T.Vector3(...x) : x }; } return u; };
  const matCeu = (o, sol, amb) => new T.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, uniforms: uni(o, sol, amb), side: T.BackSide, depthWrite: false, fog: false });

  /** o céu da cena: estados = {nome: opções de CEU}. por(a) mostra um estado; misturar(a, b, k) passa de um ao outro;
      ambiente(nome) dá o reflexo dele para os materiais; seguir(camera) mantém o céu em volta de quem olha */
  function ceu(dirSol, estados, raio = 800) {
    const sol = new T.Vector3(...dirSol).normalize(), nomes = Object.keys(estados), mat = matCeu(estados[nomes[0]], sol, 0);
    const malha = new T.Mesh(new T.SphereGeometry(raio, 32, 20), mat); malha.renderOrder = -1; malha.frustumCulled = false; espaco.add(malha);
    const pm = new T.PMREMGenerator(desenhista), feitos = {}, val = (e, k) => estados[e][k] ?? CEU[k];
    return {
      sol, malha, u: mat.uniforms,
      ambiente(nome) {
        if (!feitos[nome]) { const c = new T.Scene(), m = matCeu(estados[nome], sol, 1); c.add(new T.Mesh(new T.SphereGeometry(50, 32, 20), m)); feitos[nome] = pm.fromScene(c, 0.01, 0.1, 100).texture; }
        return feitos[nome];
      },
      misturar(a, b, k) { for (const n in CEU) { const x = val(a, n), y = val(b, n); if (Array.isArray(x)) mat.uniforms[n].value.set(x[0] + (y[0] - x[0]) * k, x[1] + (y[1] - x[1]) * k, x[2] + (y[2] - x[2]) * k); else mat.uniforms[n].value = x + (y - x) * k; } },
      seguir(camera, t) { malha.position.copy(camera.position); mat.uniforms.t.value = calmo ? 0 : t; },
    };
  }
  /** a luz de fora: sol com sombra (alcance = metade do lado da área sombreada) e o ar */
  function luzDeFora(sol, alcance, { forca = 3.4, cor = 0xffe4ba, ar = 0.8, arCima = 0xbcd2ee, arBaixo = 0xb09468, longe = 200, mapa = 2048, vies = 0.06 } = {}) {
    const s = new T.DirectionalLight(cor, forca); s.position.copy(sol).multiplyScalar(longe); s.castShadow = true; s.shadow.mapSize.set(mapa, mapa);
    Object.assign(s.shadow.camera, { left: -alcance, right: alcance, top: alcance, bottom: -alcance, near: 1, far: longe * 2.2 }); s.shadow.bias = -0.0004; s.shadow.normalBias = vies;
    const h = new T.HemisphereLight(arCima, arBaixo, ar); espaco.add(s, s.target, h);
    return { sol: s, ar: h };
  }

  // ================= chão e serras =================
  /** serra em anel, de faces chapadas, mais clara no pé */
  function serra(raio, alt, sem, cor, claro = 0xe0bd8d, onde = espaco, base = -0.5) {
    const r = acaso(sem), n = 220, fase = [r() * 9, r() * 9, r() * 9, r() * 9], v = [], ix = [], cr = [], c1 = new T.Color(cor), c2 = new T.Color(claro);
    for (let i = 0; i <= n; i++) for (let j = 0; j < 4; j++) {
      const a = i / n * PI * 2, h = Math.max(0.12, 0.45 + 0.3 * Math.sin(a * 5 + fase[0]) + 0.2 * Math.sin(a * 13 + fase[1]) + 0.12 * Math.sin(a * 31 + fase[2]) + 0.08 * Math.sin(a * 67 + fase[3]));
      const t = j / 3, R = raio - (1 - t) * alt * (1.1 + 0.5 * Math.sin(a * 23 + j)); v.push(Math.cos(a) * R, h * alt * Math.pow(t, 1.4) * (0.92 + 0.16 * Math.sin(a * 41 * (j + 1))) + base, Math.sin(a) * R);
      const c = c1.clone().lerp(c2, (1 - t) * 0.6 + 0.12 * Math.sin(a * 53 + j * 2)); cr.push(c.r, c.g, c.b);
      if (i < n && j < 3) { const k = i * 4 + j; ix.push(k, k + 1, k + 4, k + 1, k + 5, k + 4); }
    }
    let g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(new Float32Array(v), 3)); g.setAttribute("color", new T.BufferAttribute(new Float32Array(cr), 3)); g.setIndex(ix); g = g.toNonIndexed(); g.computeVertexNormals();
    const m = new T.Mesh(g, Mat({ vertexColors: true, roughness: 1, flatShading: true, side: T.DoubleSide, envMapIntensity: 0.5 })); onde.add(m); return m;
  }

  // ================= gente =================
  const barro = Mat({ color: 0x7d7468, roughness: 1, envMapIntensity: 0.6 });
  /** uma pessoa de túnica, sem rosto; alt = altura em côvados */
  function boneco(c, mat, base, alt, corpo, larg = 1) {
    const k = alt / 3.8, por = (g, p, r, s) => c.porM(mat, g, base.clone().multiply(matriz(p, r, s)), corpo);
    por(torno([[0, 0], [0.55, 0], [0.5, 0.5], [0.42, 1.6], [0.46, 2.4], [0.5, 2.9], [0.4, 3.12], [0.15, 3.2], [0.14, 3.3]].map(([a, b]) => [a * k * larg, b * k]), 20), [0, 0, 0], undefined, [1, 1, 0.66]);
    por(new T.SphereGeometry(0.27 * k, 16, 12), [0, 3.53 * k, 0], undefined, [0.86, 1, 0.95]);
    for (const s of [1, -1]) por(tubo([[s * 0.44 * k * larg, 2.95 * k, 0], [s * 0.6 * k * larg, 2.2 * k, 0.03], [s * 0.56 * k * larg, 1.5 * k, 0.12]], 0.12 * k * larg, 10, 7));
  }
  /** a pessoa que aparece nas medidas, com 1,70 m */
  function pessoa(corpos) { const c = cesto(corpos); boneco(c, barro, matriz(), 1.7 / 0.45, "pessoa"); const g = c.fechar(); g.visible = false; espaco.add(g); return g; }

  // ================= figura esculpida (Golias, Davi…) =================
  const g2 = (a, b, s) => Math.exp(-(a * a + b * b) / (s * s)), esfera = new T.SphereGeometry(1, 14, 10);
  /** cabeça de escultura, de olhos sem pupila: raio 1, o rosto em +z */
  const cabeca = (() => {
    const g = new T.SphereGeometry(1, 56, 44), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const f = Math.max(0, z), ax = Math.abs(x);
      const q = y < 0 ? 1 - 0.3 * y * y : 1; let r = 0;
      r += 0.07 * g2(ax - 0.24, y - 0.24, 0.17) - 0.13 * g2(ax - 0.33, y - 0.05, 0.15) + 0.05 * g2(ax - 0.33, y - 0.04, 0.085);   // sobrancelha, órbita, olho
      r += 0.2 * Math.exp(-(x * x) / 0.011) * Math.min(1, Math.max(0, (0.2 - y) / 0.42)) * Math.min(1, Math.max(0, (y + 0.34) / 0.07)) + 0.06 * g2(ax - 0.1, y + 0.22, 0.07);   // nariz
      r += 0.05 * g2(ax - 0.45, y + 0.16, 0.2) + 0.05 * g2(x, y + 0.44, 0.13) - 0.055 * Math.exp(-((y + 0.47) ** 2) / 0.0007 - x * x / 0.06) + 0.1 * g2(x, y + 0.82, 0.24);   // maçã, boca, queixo
      p.setXYZ(i, x * 0.76 * q, y, (z * (z > 0 ? 0.88 : 0.98)) + r * Math.min(1, f * 2.2));
    }
    g.computeVertexNormals(); return g;
  })();
  /** uma pessoa inteira, de frente para +z, em frações da altura H. mats: {pele, cabelo, barba, tunica, sola}; o: forte (largura),
      barra (altura da barra da túnica), cot, mao, joelho, pe = {e, d} (a direita da pessoa é -x), torso: false para não vestir */
  const olhos = { branco: Mat({ color: 0xe9e2d6, roughness: 0.5 }), iris: Mat({ color: 0x24160e, roughness: 0.3 }), boca: Mat({ color: 0x7d4234, roughness: 0.8 }) };
  function homem(c, base, H, mats, o = {}, corpo) {
    const w = o.forte ?? 1, m = base.clone().multiply(matriz([0, 0, 0], [0, 0, 0], [H, H, H])), por = (mat, g, p, r, s) => c.porM(mat, g, m.clone().multiply(matriz(p, r, s)), corpo);
    const ombro = 0.118 * w, y0 = 0.935, R = 0.0655;
    por(mats.pele, cabeca, [0, 1 - R, 0.012], [o.olha ?? 0, o.vira ?? 0, 0], [R, R, R]);
    const ro = m.clone().multiply(matriz([0, 1 - R, 0.012], [o.olha ?? 0, o.vira ?? 0, 0], [R, R, R])), rosto = (mat, g, p, r, s) => c.porM(mat, g, ro.clone().multiply(matriz(p, r, s)), corpo);
    for (const s of [-1, 1]) { rosto(olhos.branco, esfera, [s * 0.262, 0.045, 0.735], [0, s * 0.35, 0], [0.105, 0.05, 0.05]); rosto(olhos.iris, esfera, [s * 0.255, 0.042, 0.765], [0, s * 0.3, 0], [0.046, 0.046, 0.03]); rosto(mats.barba || mats.cabelo, tubo([[s * 0.11, 0.2, 0.86], [s * 0.25, 0.25, 0.83], [s * 0.4, 0.2, 0.72]], 0.026, 8, 6), [0, 0, 0]); }
    rosto(olhos.boca, tubo([[-0.13, -0.475, 0.775], [0, -0.462, 0.825], [0.13, -0.475, 0.775]], 0.018, 8, 6), [0, 0, 0]);
    for (const s of [-1, 1]) por(mats.pele, esfera, [s * 0.05, y0 - 0.004, 0.006], [0, s * 0.4, 0], [0.007, 0.017, 0.011]);
    if (mats.cabelo) { por(mats.cabelo, esfera, [0, y0 + 0.007, -0.006], undefined, [0.0555, 0.058, 0.0625]); por(mats.cabelo, esfera, [0, 0.961, 0.002], undefined, [0.0545, 0.039, 0.066]); if (o.cabeleira) por(mats.cabelo, loft([[0, -0.018, 0.035, 0.026, 0.05], [0.04, -0.02, 0.054, 0.046, 0.06], [0.09, -0.012, 0.0585, 0.056, 0.05], [0.13, -0.004, 0.03, 0.04, 0.02]], 9, 40), [0, 0.865, 0.0]); }
    if (mats.barba) { por(mats.barba, esfera, [0, 0.894, 0.042], undefined, [0.039, 0.033, 0.034]); por(mats.barba, esfera, [0, 0.876, 0.046], undefined, [0.026, 0.032, 0.024]); for (const s of [-1, 1]) por(mats.barba, esfera, [s * 0.0335, 0.915, 0.026], undefined, [0.0145, 0.027, 0.022]); por(mats.barba, tubo([[-0.018, 0.9135, 0.063], [0, 0.918, 0.0685], [0.018, 0.9135, 0.063]], 0.0052, 8, 6), [0, 0, 0]); }
    por(mats.pele, braco([[0, 0.815, -0.012], [0, 0.86, 0], [0, 0.905, 0.008]], [0.046 * w, 0.034 * w, 0.033 * w], 8, 14), [0, 0, 0]);
    // tronco e túnica
    const T0 = o.nu ? mats.pele : mats.tunica;
    por(T0, loft([[0.5, 0, 0.084 * w, 0.06 * w, 0], [0.6, 0, 0.076 * w, 0.054 * w, 0], [0.7, 0.004, 0.1 * w, 0.066 * w, 0], [0.77, 0, 0.112 * w, 0.066 * w, 0], [0.815, -0.004, 0.1 * w, 0.054 * w, 0], [0.843, -0.004, 0.052 * w, 0.042 * w, 0], [0.852, -0.004, 0.03, 0.03, 0]], 7, 44, 4), [0, 0, 0]);
    const b = o.barra ?? 0.33, pg = o.pregas ?? 0.05;
    por(mats.tunica, loft([[b, o.balanca ?? 0, 0.125 * w, 0.1 * w, pg], [(b + 0.6) / 2, (o.balanca ?? 0) * 0.4, 0.111 * w, 0.087 * w, pg * 0.8], [0.54, 0, 0.096 * w, 0.071 * w, pg * 0.5], [0.585, 0, 0.081 * w, 0.0585 * w, 0.02], [0.61, 0, 0.079 * w, 0.057 * w, 0]], 13, 72, 5), [0, 0, 0]);
    // braços e pernas
    const J = { cot: { e: [0.165 * w, 0.645, -0.02], d: [-0.165 * w, 0.645, -0.02] }, mao: { e: [0.17 * w, 0.49, 0.03], d: [-0.17 * w, 0.49, 0.03] }, joelho: { e: [0.06 * w, 0.285, 0.02], d: [-0.06 * w, 0.285, 0.02] }, pe: { e: [0.066 * w, 0.04, 0], d: [-0.066 * w, 0.04, 0] } };
    for (const k in J) for (const l of ["e", "d"]) if (o[k]?.[l]) J[k][l] = o[k][l];
    for (const l of ["e", "d"]) {
      const s = l === "e" ? 1 : -1, om = [s * ombro, 0.8, -0.004], ct = J.cot[l], mo = J.mao[l], jo = J.joelho[l], pe = J.pe[l], meio = (a, b2, f) => a.map((x, i) => x + (b2[i] - x) * f);
      por(o.nu ? mats.pele : mats.tunica, esfera, om, undefined, [0.036 * w, 0.04 * w, 0.038 * w]);
      por(mats.pele, braco([om, meio(om, ct, 0.5), ct], [0.036 * w, 0.0355 * w, 0.0255 * w], 9, 12), [0, 0, 0]); por(mats.pele, esfera, ct, undefined, [0.0265 * w, 0.0265 * w, 0.0265 * w]);
      por(mats.pele, braco([ct, meio(ct, mo, 0.35), mo], [0.026 * w, 0.0275 * w, 0.0165 * w], 9, 12), [0, 0, 0]);
      if (!o.nu) por(mats.tunica, braco([om, meio(om, ct, 0.62)], [0.041 * w, 0.044 * w], 5, 14), [0, 0, 0]);
      const d = new T.Vector3(mo[0] - ct[0], mo[1] - ct[1], mo[2] - ct[2]).normalize(), pm = [mo[0] + d.x * 0.02, mo[1] + d.y * 0.02, mo[2] + d.z * 0.02];   // a mão fechada
      por(mats.pele, esfera, pm, [Math.atan2(d.z, -d.y), 0, 0], [0.0175 * w, 0.026 * w, 0.021 * w]);
      for (let i = 0; i < 4; i++) por(mats.pele, esfera, [pm[0] - s * 0.004, pm[1] + (i - 1.5) * 0.0105 * w * Math.abs(d.z) - 0.004, pm[2] + 0.014 * w + (Math.abs(d.y) * (i - 1.5) * 0.004)], undefined, [0.0135 * w, 0.0068 * w, 0.0125 * w]);
      const q = [s * 0.042 * w, 0.52, 0], pant = [(jo[0] + pe[0]) / 2, jo[1] * 0.68 + pe[1] * 0.32, (jo[2] * 0.68 + pe[2] * 0.32) - 0.012];
      por(mats.pele, braco([q, meio(q, jo, 0.5), jo], [0.044 * w, 0.046 * w, 0.0335 * w], 10, 14), [0, 0, 0]); por(mats.pele, esfera, jo, undefined, [0.034 * w, 0.034 * w, 0.034 * w]);
      por(mats.pele, braco([jo, pant, pe], [0.033 * w, 0.036 * w, 0.0205 * w], 12, 14), [0, 0, 0]);
      const gp = o.giraPe?.[l] ?? s * 0.18, fr = (u, y, lat = 0) => [pe[0] + Math.sin(gp) * u + Math.cos(gp) * lat, pe[1] + y, pe[2] + Math.cos(gp) * u - Math.sin(gp) * lat], y1 = o.pisa?.[l] ?? 0;
      por(mats.pele, braco([fr(-0.028, -0.016), fr(0.012, -0.006), fr(0.062, -0.02 + y1), fr(0.104, -0.027 + y1)], [0.021 * w, 0.026 * w, 0.021 * w, 0.013 * w], 9, 10), [0, 0, 0]); por(mats.pele, esfera, fr(-0.028, -0.016), undefined, [0.021 * w, 0.021 * w, 0.021 * w]); por(mats.pele, esfera, fr(0.104, -0.026 + y1), undefined, [0.017 * w, 0.0125 * w, 0.013 * w]);
      if (mats.sola) { por(mats.sola, new T.BoxGeometry(0.047 * w, 0.007, 0.158), fr(0.038, -0.0365 + y1 / 2), [y1 ? -Math.atan(y1 / 0.13) : 0, gp, 0]); for (const u of [0.02, 0.058]) por(mats.sola, new T.TorusGeometry(0.0245 * w, 0.0036, 5, 16, PI), fr(u, -0.026 + y1 * u / 0.1), [0, gp, 0]); }
    }
    return { J, m };
  }

  // ================= árvores e tendas =================
  const folha = Mat({ color: 0xffffff, roughness: 1, envMapIntensity: 0.6 }), casca = Mat({ color: 0x6e5239, roughness: 1 });
  const repetir = (geo, mat, lista, f, onde = espaco) => { const im = new T.InstancedMesh(geo, mat, lista.length); lista.forEach((x, i) => im.setMatrixAt(i, f(x, i))); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; onde.add(im); return im; };
  /** lugares = [x, y, z, escala, tipo ("cipreste" | "copa" | "oliveira")] */
  function bosque(lugares, sem = 5, onde = espaco) {
    const r = acaso(sem), c = new T.Color(), geo = {
      cipreste: () => torno([[0.02, 1], [0.5, 1.4], [1.35, 3], [1.5, 4.6], [1.2, 7.4], [0.6, 10], [0.02, 11.4]], 8),
      copa: () => { const k = cesto(); for (const [x, y, z, s] of [[0, 6.6, 0, 3], [1.9, 5.7, 0.8, 2.2], [-1.6, 5.8, -0.8, 2.3], [0.2, 5.6, 1.9, 1.9]]) k.por(folha, new T.SphereGeometry(1, 9, 7), [x, y, z], [r() * 3, r() * 3, 0], [s, s * 0.8, s]); return k.fechar().children[0].geometry; },
      oliveira: () => { const k = cesto(); for (let i = 0; i < 9; i++) { const a = i * 2.4, d = i ? 1.6 + r() * 0.8 : 0, s = 1.1 + r() * 0.6; k.por(folha, new T.SphereGeometry(1, 8, 6), [Math.cos(a) * d, 4 + r() * 1.7, Math.sin(a) * d], [r() * 3, r() * 3, 0], [s, s * 0.7, s]); } return k.fechar().children[0].geometry; },
    }, cor = { cipreste: [0.22, 0.34, 0.12], copa: [0.21, 0.36, 0.17], oliveira: [0.21, 0.24, 0.21] };
    for (const t in geo) {
      const eles = lugares.filter((l) => l[4] === t); if (!eles.length) continue;
      const giro = eles.map(() => r() * 6), im = repetir(geo[t](), folha, eles, ([x, y, z, s], i) => matriz([x, y, z], [0, giro[i], 0], [s, s, s]), onde);
      eles.forEach((l, i) => im.setColorAt(i, c.setHSL(cor[t][0] + r() * 0.04, cor[t][1] + r() * 0.08, cor[t][2] * (0.85 + r() * 0.4))));
      repetir(new T.CylinderGeometry(0.2, 0.42, 5.4, 6, 1, true), casca, eles, ([x, y, z, s], i) => matriz([x, y + 2.5 * s, z], [t === "oliveira" ? 0.12 : 0, giro[i], 0], [s, s, s]), onde);
    }
  }
  /** tendas de duas águas: lugares = [x, y, z, giro, escala, claridade] */
  function tendas(lugares, onde = espaco) {
    const v = [], L = 3.2, H = 2.5, P = 2.4, f = (...p) => p.forEach((q) => v.push(...q)), A = [-L, 0, -P], B = [L, 0, -P], C = [L, 0, P], D = [-L, 0, P], E = [-L * 0.8, H, 0], F = [L * 0.8, H, 0];
    f(A, E, F, A, F, B); f(D, F, E, D, C, F); f(A, D, E); f(B, F, C);
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(new Float32Array(v), 3)); g.computeVertexNormals();
    const c = new T.Color(), im = repetir(g, Mat({ color: 0xffffff, roughness: 1, side: T.DoubleSide }), lugares, ([x, y, z, gi, s]) => matriz([x, y, z], [0, gi, 0], [s, s, s]), onde);
    lugares.forEach((l, i) => im.setColorAt(i, c.setHSL(0.075 + (l[5] ?? 0.5) * 0.02, 0.2, 0.14 + (l[5] ?? 0.5) * 0.3))); return im;
  }

  // ================= fogo e fumaça =================
  const tFogo = pintar(128, 256, (c, l, a) => {
    c.clearRect(0, 0, l, a); c.globalCompositeOperation = "lighter";
    for (const [w, h, cor] of [[0.46, 0.92, "255,90,20"], [0.34, 0.72, "255,150,40"], [0.2, 0.48, "255,225,140"]]) { const g = c.createRadialGradient(l / 2, a * 0.8, 0, l / 2, a * 0.72, a * h * 0.72); g.addColorStop(0, `rgba(${cor},.85)`); g.addColorStop(1, `rgba(${cor},0)`); c.fillStyle = g; c.beginPath(); c.moveTo(l / 2, a * (1 - h)); c.bezierCurveTo(l * (0.5 + w * 0.5), a * 0.55, l * (0.5 + w), a * 0.72, l * (0.5 + w * 0.8), a * 0.88); c.quadraticCurveTo(l / 2, a, l * (0.5 - w * 0.8), a * 0.88); c.bezierCurveTo(l * (0.5 - w), a * 0.72, l * (0.5 - w * 0.5), a * 0.55, l / 2, a * (1 - h)); c.fill(); }
  });
  const tFumo = pintar(128, 128, (c, l) => { c.clearRect(0, 0, l, l); const r = acaso(4); for (let i = 0; i < 26; i++) { const x = l / 2 + (r() - 0.5) * l * 0.5, y = l / 2 + (r() - 0.5) * l * 0.5, R = l * (0.1 + r() * 0.16), g = c.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, "rgba(255,255,255,.2)"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(0, 0, l, l); } });
  const tHalo = pintar(128, 128, (c, l) => { c.clearRect(0, 0, l, l); const g = c.createRadialGradient(l / 2, l / 2, 0, l / 2, l / 2, l / 2); g.addColorStop(0, "rgba(255,214,140,.95)"); g.addColorStop(0.12, "rgba(255,180,90,.42)"); g.addColorStop(1, "rgba(255,150,60,0)"); c.fillStyle = g; c.fillRect(0, 0, l, l); });
  const chamas = [], fumos = [];
  function chama(x, y, z, h, forca = 1, onde = espaco) { const s = new T.Sprite(new T.SpriteMaterial({ map: tFogo, blending: T.AdditiveBlending, depthWrite: false, transparent: true, color: new T.Color(forca, forca, forca), fog: false })); s.center.set(0.5, 0.12); s.position.set(x, y, z); s.scale.set(h * 0.62, h, 1); onde.add(s); chamas.push({ s, h, f: rnd() * 90 }); return s; }
  function halo(x, y, z, r, onde = espaco) { const s = new T.Sprite(new T.SpriteMaterial({ map: tHalo, blending: T.AdditiveBlending, depthWrite: false, transparent: true, fog: false })); s.position.set(x, y, z); s.scale.set(r, r, 1); onde.add(s); return s; }
  function fumaca(x, y, z, alt, tam, n, op, cor = 0x777068, onde = espaco) { for (let i = 0; i < n; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: tFumo, depthWrite: false, transparent: true, color: cor, opacity: 0 })); onde.add(s); fumos.push({ s, x, y, z, alt, tam, op, f: i / n, g: rnd() * 9 }); } }
  function arder(t) {
    for (const f of chamas) { if (calmo) continue; const k = 1 + 0.12 * Math.sin(t * 11 + f.f) + 0.09 * Math.sin(t * 19.3 + f.f * 2), l = 1 + 0.08 * Math.sin(t * 14 + f.f * 3); f.s.scale.set(f.h * 0.62 * l, f.h * k, 1); }
    for (const f of fumos) { const u = calmo ? f.f : (f.f + t * 0.055) % 1, s = f.tam * (0.5 + u * 2.1); f.s.position.set(f.x + u * u * f.alt * 0.22 + Math.sin(u * 7 + f.g) * f.tam * 0.3, f.y + u * f.alt, f.z - u * u * f.alt * 0.12 + Math.cos(u * 6 + f.g) * f.tam * 0.3); f.s.scale.set(s, s, 1); f.s.material.opacity = f.op * Math.sin(Math.min(1, u * 5) * PI / 2) * Math.pow(1 - u, 1.5); }
  }

  // ================= clicar =================
  const alvos = [];
  /** caixa invisível de clicar: id da parada, cantos, ponto do nome; casca: não esconde o que está dentro */
  function alvoCaixa(id, min, max, nome, casca) {
    const o = new T.Mesh(new T.BoxGeometry(max[0] - min[0], max[1] - min[1], max[2] - min[2]), new T.MeshBasicMaterial()); o.position.set((min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2);
    o.visible = false; o.userData = { id, nome, casca }; o.updateMatrixWorld(); espaco.add(o); alvos.push(o);
  }
  return { Mat, tex, ceu, luzDeFora, serra, boneco, pessoa, homem, bosque, tendas, repetir, barro, chama, halo, fumaca, arder, alvos, alvoCaixa };
}
