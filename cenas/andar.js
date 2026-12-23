/* Sola em 3D: andar a pé pelas cenas. Clicar no chão leva até lá, na altura dos olhos de uma pessoa, desviando do que está
   no caminho; arrastar olha em volta; no teclado, W A S D (e as setas) andam. Ninguém escreve à mão onde se pode pisar: a
   própria cena é fotografada de cima, cortada na altura da cabeça (mapear), e a foto diz a altura do chão e o que é
   obstáculo. O que a foto não vê (uma cortina de perfil, uma porta fechada) a cena declara em mundo.andar:

     caixa      [x0, z0, x1, z1]: até onde se anda       passo     lado de cada quadradinho do mapa, em côvados
     corte      a altura em que a cena é cortada         raio      a folga entre a pessoa e as coisas
     degrau     o maior degrau que se sobe               semente   [x, z] de um lugar onde dá para pisar
     inicio     [x, z] de quem chega pelo botão          perto     {parada: [x, z, raio]}: chegando ali, a explicação muda
     passagem   [[x0, z0, x1, z1, y]]: portas, livres    muro      [[x0, z0, x1, z1]]: não se passa
     teto       (x, z) => altura máxima dos olhos        pode      (parada) => dá para andar a partir dela?
     como       {parada: outra}: de onde se começa       mira      (parada) => [y, x0, z0, x1, z1]: o piso de uma casa aberta
     olhar      a que distância se para diante de uma peça ou parede
     zona       (x, z) => zona do lugar                  arrumar   () => desfazer: deixa à vista o que o mapa precisa ver
     entrar     () => prepara a cena para quem vai andar */

const OLHOS = 1.6 / 0.45, CAMADA = 5;

export function aPe(T, { espaco, desenhista, camera, mundo, zonaDe, calmo, acordar, abrirPainel }) {
  const A = mundo.andar;
  if (!A) return null;
  const { clamp, lerp } = T.MathUtils, [X0, Z0, X1, Z1] = A.caixa, c = A.passo ?? 0.5, W = Math.round((X1 - X0) / c), H = Math.round((Z1 - Z0) / c);
  const raio = A.raio ?? 0.9, degrau = A.degrau ?? 0.9, corte = A.corte, OLHAR = A.olhar ?? 4.5, FUNDO = A.fundo ?? corte - 12;
  const cel = (x, z) => { const i = Math.floor((x - X0) / c), j = Math.floor((z - Z0) / c); return i < 0 || j < 0 || i >= W || j >= H ? -1 : j * W + i; };
  const cx = (k) => X0 + (k % W + 0.5) * c, cz = (k) => Z0 + (Math.floor(k / W) + 0.5) * c;

  // ---------- o mapa do chão ----------
  const vs = "varying vec3 vM; void main() { vec4 p = vec4(position, 1.);\n#ifdef USE_INSTANCING\np = instanceMatrix * p;\n#endif\nvec4 w = modelMatrix * p; vM = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }";
  const lado = (frag, uniforms) => new T.ShaderMaterial({ vertexShader: vs, fragmentShader: "varying vec3 vM; uniform float a, b;\n" + frag, uniforms, side: T.DoubleSide });
  const matAltura = lado("void main() { float v = floor(clamp((vM.y - a) / b, 0., 1.) * 65535.), t = floor(v / 256.); gl_FragColor = vec4(t / 255., (v - t * 256.) / 255., gl_FrontFacing ? 1. : 0., 1.); }", { a: { value: FUNDO }, b: { value: corte + 0.5 - FUNDO } });
  const matLonge = lado("void main() { float v = clamp(distance(vM, cameraPosition) / b, 0., 1.) * 255., r = floor(v), g = floor((v - r) * 255.), t = ((v - r) * 255. - g) * 255.; gl_FragColor = vec4(r / 255., g / 255., floor(t) / 255., 1.); }", { a: { value: 0 }, b: { value: camera.far } });

  /** desenha só o que é sólido (sem céu, fumaça, água, brilhos, nem o capim, que não faz sombra) num quadro à parte e devolve os pixels */
  function fotografar(cam, material, l, a) {
    const alvo = new T.WebGLRenderTarget(l, a), px = new Uint8Array(l * a * 4), fundo = espaco.background, sombra = desenhista.shadowMap.needsUpdate, antes = cam.layers.mask;
    espaco.traverse((o) => { const m = o.material; if (o.isMesh && m && !m.transparent && m.depthWrite !== false && m.side !== T.BackSide && !o.userData.anel && !(o.isInstancedMesh && !o.castShadow)) o.layers.enable(CAMADA); else o.layers.disable(CAMADA); });
    const pessoa = mundo.pessoa?.visible; if (mundo.pessoa) mundo.pessoa.visible = false;
    espaco.background = null; espaco.overrideMaterial = material; desenhista.shadowMap.needsUpdate = false; cam.layers.set(CAMADA);
    desenhista.setRenderTarget(alvo); desenhista.setClearColor(0, 0); desenhista.clear(); desenhista.render(espaco, cam);
    desenhista.readRenderTargetPixels(alvo, 0, 0, l, a, px);
    desenhista.setRenderTarget(null); desenhista.setClearColor(0, 1); cam.layers.mask = antes; espaco.overrideMaterial = null; espaco.background = fundo; desenhista.shadowMap.needsUpdate = sombra;
    if (mundo.pessoa) mundo.pessoa.visible = pessoa;
    alvo.dispose(); return px;
  }

  let mapa = null;
  function mapear() {
    if (mapa) return mapa;
    const cam = new T.OrthographicCamera(-(X1 - X0) / 2, (X1 - X0) / 2, (Z1 - Z0) / 2, -(Z1 - Z0) / 2, 0, corte - FUNDO + 1);
    cam.position.set((X0 + X1) / 2, corte, (Z0 + Z1) / 2); cam.rotation.set(-Math.PI / 2, 0, 0); cam.updateMatrixWorld();
    const desfazer = A.arrumar?.(); espaco.updateMatrixWorld();
    const px = fotografar(cam, matAltura, W, H); desfazer?.();
    const alt = new Float32Array(W * H), chao = new Uint8Array(W * H);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const q = ((H - 1 - j) * W + i) * 4, k = j * W + i;
      alt[k] = FUNDO + (px[q] * 256 + px[q + 1]) / 65535 * (corte + 0.5 - FUNDO); chao[k] = px[q + 3] && px[q + 2] > 127 ? 1 : 0;
    }
    const pintar = (r, f) => { for (let j = Math.max(0, Math.floor((r[1] - Z0) / c)); j < Math.min(H, Math.ceil((r[3] - Z0) / c)); j++) for (let i = Math.max(0, Math.floor((r[0] - X0) / c)); i < Math.min(W, Math.ceil((r[2] - X0) / c)); i++) f(j * W + i); };
    for (const r of A.muro || []) pintar(r, (k) => { chao[k] = 0; });
    for (const r of A.passagem || []) pintar(r, (k) => { chao[k] = 1; alt[k] = r[4]; });

    // onde os pés chegam, saindo da semente; depois, a folga em volta de tudo
    const viz = (k) => { const i = k % W, r = []; if (i) r.push(k - 1); if (i < W - 1) r.push(k + 1); if (k >= W) r.push(k - W); if (k < W * (H - 1)) r.push(k + W); return r; };
    const encher = (livre) => { let s = -1, m = 1e9; for (let k = 0; k < W * H; k++) if (livre(k)) { const d = Math.hypot(cx(k) - A.semente[0], cz(k) - A.semente[1]); if (d < m) { m = d; s = k; } } const v = new Uint8Array(W * H), fila = [s]; if (s < 0) return v; v[s] = 1; while (fila.length) { const k = fila.pop(); for (const n of viz(k)) if (!v[n] && livre(n) && Math.abs(alt[n] - alt[k]) <= degrau) { v[n] = 1; fila.push(n); } } return v; };
    const viva = encher((k) => chao[k]), dist = new Float32Array(W * H).fill(1e6);
    for (let k = 0; k < W * H; k++) if (!viva[k] || viz(k).some((n) => viva[n] && Math.abs(alt[n] - alt[k]) > degrau)) dist[k] = 0;
    for (const dir of [1, -1]) for (let q = 0; q < W * H; q++) { const k = dir > 0 ? q : W * H - 1 - q, i = k % W, v = (di, dj, p) => { const a = i + di, b = k + dj * W; if (a >= 0 && a < W && b >= 0 && b < W * H) dist[k] = Math.min(dist[k], dist[b + di] + p); }; v(-dir, 0, c); v(0, -dir, c); v(-dir, -dir, c * 1.414); v(dir, -dir, c * 1.414); }
    const anda = encher((k) => viva[k] && dist[k] > raio);
    return (mapa = { alt, chao, viva, dist, anda });
  }

  /** o lugar de pisar mais perto de um ponto (e, no empate, do lado de quem anda); com `ver`, a uma distância boa de olhar para ele */
  function pisar(x, z, max = 16, deX, deZ, ver) {
    const m = mapear(), px = clamp(x, X0 + c, X1 - c), pz = clamp(z, Z0 + c, Z1 - c), i0 = Math.floor((px - X0) / c), j0 = Math.floor((pz - Z0) / c), R = Math.ceil(max / c);
    let bom = -1, menor = 1e9;
    for (let r = 0; r <= R; r++) {
      if (bom >= 0 && r * c > menor) break;   // daqui para fora só fica mais longe
      for (let j = j0 - r; j <= j0 + r; j++) { if (j < 0 || j >= H) continue; const borda = j === j0 - r || j === j0 + r;
        for (let i = i0 - r; i <= i0 + r; i += borda ? 1 : 2 * r || 1) { if (i < 0 || i >= W) continue; const k = j * W + i; if (!m.anda[k]) continue;
          const d = Math.hypot(cx(k) - px, cz(k) - pz) + (deX === undefined ? 0 : 0.12 * Math.hypot(cx(k) - deX, cz(k) - deZ)) + Math.max(0, raio * 1.8 - m.dist[k]) * 0.8 + (ver ? 2.5 * Math.max(0, OLHAR - Math.hypot(cx(k) - ver.x, cz(k) - ver.z)) : 0); if (d < menor) { menor = d; bom = k; } } }
    }
    return bom;
  }
  const reto = (a, b) => { const m = mapa, ax = cx(a), az = cz(a), bx = cx(b), bz = cz(b), n = Math.ceil(Math.hypot(bx - ax, bz - az) / (c * 0.5)); for (let i = 1; i < n; i++) if (!m.anda[cel(lerp(ax, bx, i / n), lerp(az, bz, i / n))]) return false; return true; };
  /** o caminho mais curto pelo mapa (A*), já sem as voltinhas dos quadradinhos */
  function rota(de, ate) {
    const m = mapear(); if (de < 0 || ate < 0) return null; if (de === ate || reto(de, ate)) return [de, ate];
    const g = new Float32Array(W * H).fill(1e9), pai = new Int32Array(W * H).fill(-1), feito = new Uint8Array(W * H), q = [], tx = ate % W, tz = Math.floor(ate / W);
    const h = (k) => { const a = Math.abs(k % W - tx), b = Math.abs(Math.floor(k / W) - tz); return Math.max(a, b) + 0.414 * Math.min(a, b); };
    const por = (f, k) => { let i = q.push([f, k]) - 1; while (i) { const p = (i - 1) >> 1; if (q[p][0] <= q[i][0]) break; [q[p], q[i]] = [q[i], q[p]]; i = p; } };
    const tirar = () => { const t = q[0], u = q.pop(); if (q.length) { q[0] = u; let i = 0; for (;;) { let s = i * 2 + 1; if (s >= q.length) break; if (s + 1 < q.length && q[s + 1][0] < q[s][0]) s++; if (q[i][0] <= q[s][0]) break; [q[s], q[i]] = [q[i], q[s]]; i = s; } } return t[1]; };
    g[de] = 0; por(h(de), de);
    while (q.length) {
      const k = tirar(); if (k === ate) break; if (feito[k]) continue; feito[k] = 1; const i = k % W;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { if (!di && !dj || i + di < 0 || i + di >= W) continue; const n = k + dj * W + di; if (n < 0 || n >= W * H || !m.anda[n] || feito[n] || (di && dj && (!m.anda[k + di] || !m.anda[k + dj * W]))) continue; const v = g[k] + (di && dj ? 1.414 : 1) * (m.dist[n] < raio * 1.8 ? 1.35 : 1); if (v < g[n]) { g[n] = v; pai[n] = k; por(v + h(n), n); } }
    }
    if (pai[ate] < 0) return null;
    const p = []; for (let k = ate; k >= 0; k = pai[k]) p.push(k); p.reverse();
    const r = [p[0]]; let i = 0; while (i < p.length - 1) { let f = Math.min(p.length - 1, i + 400); while (f > i + 1 && !reto(p[i], p[f])) f = i + Math.max(1, Math.floor((f - i) * 0.8)); r.push(p[f]); i = f; }
    return r;
  }

  // ---------- quem anda ----------
  const eu = { x: 0, z: 0, y: 0, yaw: 0, pitch: 0 }, desvio = new T.Vector3(), teclas = new Set(), dir = new T.Vector3(), tmp = new T.Vector3();
  let ativo = false, ida = null, chegada = null, olhar = null, perto = null, empurra = 0, vai = null, fov0 = 50, inercia = 0;
  const altura = (x, z) => { const k = cel(x, z), m = mapear(); return Math.min((k < 0 ? 0 : m.alt[k]) + (A.olhos ?? OLHOS), A.teto?.(x, z) ?? 1e9); };
  const praFrente = () => dir.set(Math.cos(eu.yaw) * Math.cos(eu.pitch), Math.sin(eu.pitch), Math.sin(eu.yaw) * Math.cos(eu.pitch));
  const volta = (a) => Math.atan2(Math.sin(a), Math.cos(a));

  const anel = new T.Mesh(new T.RingGeometry(0.62, 0.8, 40), new T.MeshBasicMaterial({ color: 0xfff3d2, transparent: true, opacity: 0.85, depthWrite: false, side: T.DoubleSide, fog: false }));
  anel.rotation.x = -Math.PI / 2; anel.visible = false; anel.renderOrder = 15; anel.userData.anel = true; espaco.add(anel);
  const porAnel = (x, z) => { const k = cel(x, z); anel.position.set(x, (k < 0 ? 0 : mapa.alt[k]) + 0.07, z); const d = camera.position.distanceTo(anel.position); anel.scale.setScalar(clamp(d * 0.045, 0.55, 6)); anel.visible = true; };

  /** o que está debaixo do dedo ou do mouse: o ponto da cena, se é chão de pisar e o lugar aonde ir */
  function mirar(fx, fy, l, a, parada) {
    const m = mapear(), aberto = !ativo && A.mira?.(parada);
    tmp.set(fx / l * 2 - 1, 1 - fy / a * 2, 0.5).unproject(camera).sub(camera.position).normalize(); const raioV = tmp.clone(), P = new T.Vector3();
    let achou = false;
    if (aberto && raioV.y < 0) { P.copy(camera.position).addScaledVector(raioV, (aberto[0] - camera.position.y) / raioV.y); achou = P.x > aberto[1] && P.x < aberto[3] && P.z > aberto[2] && P.z < aberto[4]; }
    if (!achou) {
      camera.setViewOffset(l, a, Math.floor(fx), Math.floor(fy), 1, 1); const px = fotografar(camera, matLonge, 1, 1); camera.clearViewOffset();
      if (!px[3]) return null;
      P.copy(camera.position).addScaledVector(raioV, (px[0] + (px[1] + px[2] / 255) / 255) / 255 * camera.far);
    }
    const k = cel(P.x, P.z), chao = k >= 0 && !!m.viva[k] && Math.abs(P.y - m.alt[k]) < 0.7;
    if (!chao) for (const p of mundo.portais) {   // clicou na cortina ou na porta: passa para o outro lado
      const d = tmp.copy(P).sub(dir.fromArray(p.ponto)), n = p.dentro, frente = d.x * n[0] + d.z * n[2], deLado = Math.abs(d.x * n[2] - d.z * n[0]);
      if (Math.abs(frente) < (p.fundo ?? 1.2) && deLado < (p.meia ?? 5)) { const s = (camera.position.x - p.ponto[0]) * n[0] + (camera.position.z - p.ponto[2]) * n[2] < 0 ? 1 : -1, q = pisar(p.ponto[0] + n[0] * s * 4, p.ponto[2] + n[2] * s * 4, 5); if (q >= 0) return { P, chao: true, k: q }; }
    }
    const q = pisar(P.x, P.z, chao ? 6 : A.busca ?? 16, camera.position.x, camera.position.z, chao ? null : P);
    return q < 0 ? null : { P, chao, k: q };
  }

  /** começa a andar a partir da vista em que a pessoa está: de perto, os pés vão para o chão ali mesmo; do alto, ela desce */
  function entrar(k) {
    const p = camera.position; mapear(); camera.getWorldDirection(dir);
    eu.yaw = Math.atan2(dir.z, dir.x); eu.pitch = Math.asin(clamp(dir.y, -1, 1)); fov0 = camera.fov; perto = null;
    const aqui = pisar(p.x, p.z, 5), chao = aqui < 0 ? 0 : mapa.alt[aqui], rasante = aqui >= 0 && p.y - chao < 9 && (k === undefined || rota(aqui, k));
    const s = rasante ? aqui : k ?? pisar(...(A.perto[mundo.ficou?.()] || A.inicio).slice(0, 2), 12);
    if (s < 0) return false;
    ativo = true; mundo.aPe = true; A.entrar?.();
    eu.x = cx(s); eu.z = cz(s); eu.y = altura(eu.x, eu.z);
    desvio.set(p.x - eu.x, p.y - eu.y, p.z - eu.z);
    const d = desvio.length(); chegada = { t: 0, dur: calmo ? 0.001 : clamp(0.5 + Math.sqrt(d) * 0.24, 0.6, 3.4), de: desvio.clone(), pitch: eu.pitch, yaw: eu.yaw, alvo: d > 12 ? Math.atan2(eu.z - p.z, eu.x - p.x) : eu.yaw };
    return true;
  }
  function seguir(k, alvo) {
    const p = rota(pisar(eu.x, eu.z, 6), k); if (!p) return;
    const pts = [[eu.x, eu.z], ...p.slice(1).map((q) => [cx(q), cz(q)])], ac = [0]; for (let i = 1; i < pts.length; i++) ac.push(ac[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const L = ac[ac.length - 1]; olhar = alvo || null;
    if (L < 0.2) { ida = null; return; }
    if (calmo) { eu.x = cx(k); eu.z = cz(k); eu.y = altura(eu.x, eu.z); ida = null; if (!alvo && L > 2) eu.yaw = Math.atan2(pts[pts.length - 1][1] - pts[pts.length - 2][1], pts[pts.length - 1][0] - pts[pts.length - 2][0]); return; }
    ida = { pts, ac, L, s: 0, v: ida ? ida.v : 0, vmax: clamp(L / 3.2, 5, 26), solto: false };
  }
  const noCaminho = (r, s) => { let i = 1; while (i < r.ac.length - 1 && r.ac[i] < s) i++; const t = clamp((s - r.ac[i - 1]) / Math.max(1e-6, r.ac[i] - r.ac[i - 1]), 0, 1), a = r.pts[i - 1], b = r.pts[i]; return [lerp(a[0], b[0], t), lerp(a[1], b[1], t)]; };

  function mover(dx, dz) {   // um passo do teclado: se bate, escorrega pela parede
    const m = mapa, ok = (x, z) => { const k = cel(x, z); return k >= 0 && m.anda[k]; };
    if (ok(eu.x + dx, eu.z + dz)) { eu.x += dx; eu.z += dz; } else if (ok(eu.x + dx, eu.z)) eu.x += dx; else if (ok(eu.x, eu.z + dz)) eu.z += dz;
  }

  const ANDA = { KeyW: [1, 0, 0], ArrowUp: [1, 0, 0], KeyS: [-1, 0, 0], ArrowDown: [-1, 0, 0], KeyA: [0, -1, 0], KeyD: [0, 1, 0], ArrowLeft: [0, 0, -1], ArrowRight: [0, 0, 1], KeyQ: [0, 0, -1], KeyE: [0, 0, 1] };

  /** um quadro a pé: anda, vira, assenta a câmera no chão e vê de que peça a pessoa chegou perto */
  function quadro(dt) {
    let fr = empurra, la = 0, gi = 0; empurra *= Math.pow(0.002, dt); if (Math.abs(empurra) < 0.02) empurra = 0;
    for (const t of teclas) { const m = ANDA[t]; if (m) { fr += m[0]; la += m[1]; gi += m[2]; } }
    if (fr || la) { ida = null; olhar = null; const v = (teclas.has("ShiftLeft") || teclas.has("ShiftRight") ? 15 : 7) * dt, n = Math.max(1, Math.hypot(fr, la)); const C = Math.cos(eu.yaw), S = Math.sin(eu.yaw), passos = Math.ceil(v / (c * 0.6)); for (let i = 0; i < passos; i++) mover((C * fr - S * la) / n * v / passos, (S * fr + C * la) / n * v / passos); }
    if (gi) { eu.yaw += gi * dt * 1.5; olhar = null; }
    if (inercia && !fr && !la) { eu.yaw += inercia; inercia *= 0.88; if (Math.abs(inercia) < 1e-4) inercia = 0; }
    if (ida) {
      const falta = ida.L - ida.s; ida.v = Math.min(ida.v + ida.vmax * dt * 2.2, ida.vmax, 0.7 + falta * 2.4); ida.s = Math.min(ida.L, ida.s + ida.v * dt);
      [eu.x, eu.z] = noCaminho(ida, ida.s);
      if (!ida.solto && !(chegada && chegada.dur > 1.4) && (ida.L > 2.5 || ida.pts.length > 2)) { const [fx, fz] = noCaminho(ida, Math.min(ida.L, ida.s + 2 + ida.v * 0.35)); if (Math.hypot(fx - eu.x, fz - eu.z) > 0.5) virar(Math.atan2(fz - eu.z, fx - eu.x), -0.05, dt, 2.6); }
      if (ida.s >= ida.L - 0.01) ida = null;
    }
    const hy = altura(eu.x, eu.z); eu.y += (hy - eu.y) * Math.min(1, dt * 9);
    if (!ida && olhar) { const dx = olhar.x - eu.x, dz = olhar.z - eu.z, a = Math.atan2(dz, dx), b = clamp(Math.atan2(olhar.y - eu.y, Math.hypot(dx, dz)), -0.75, 0.6); virar(a, b, calmo ? 1 : dt, 3.2); if (Math.abs(volta(a - eu.yaw)) < 0.01 && Math.abs(b - eu.pitch) < 0.01) olhar = null; }
    if (chegada) {
      const q = chegada; q.t = Math.min(1, q.t + dt / q.dur); const e = q.t * q.t * q.t * (q.t * (q.t * 6 - 15) + 10); desvio.copy(q.de).multiplyScalar(1 - e);
      if (q.dur > 1.4) { eu.pitch = lerp(q.pitch, -0.05, e); eu.yaw = q.yaw + volta(q.alvo - q.yaw) * e; } else if (!olhar) eu.pitch += (clamp(eu.pitch, -0.35, 0.3) - eu.pitch) * Math.min(1, dt * 4);
      if (q.t >= 1) { chegada = null; desvio.set(0, 0, 0); }
    }
    camera.position.set(eu.x + desvio.x, eu.y + desvio.y, eu.z + desvio.z); camera.lookAt(praFrente().add(camera.position));
    const zona = A.zona?.(eu.x, eu.z), vale = (id) => !zona || zonaDe(id) === zona;
    let bom = null, menor = perto && A.perto[perto] && vale(perto) ? Math.hypot(eu.x - A.perto[perto][0], eu.z - A.perto[perto][1]) / A.perto[perto][2] * 0.85 : 1;   // quem já está perto de uma peça só troca por outra bem mais perto
    if (!chegada) for (const id in A.perto) { const [x, z, r] = A.perto[id], d = Math.hypot(eu.x - x, eu.z - z) / r; if (id !== perto && vale(id) && d < Math.min(1, menor)) { menor = d; bom = id; } }
    if (bom && !vai) { perto = bom; abrirPainel(bom); }
    if (!ida && !chegada) vai = null;
    anel.material.opacity = ida ? 0.55 + 0.3 * Math.sin(performance.now() / 140) : 0.85; if (!ida && !teclas.size && anel.userData.indo) { anel.visible = false; anel.userData.indo = false; }
  }
  function virar(a, b, dt, rap) { const f = 1 - Math.exp(-dt * rap); eu.yaw += clamp(volta(a - eu.yaw) * f, -dt * 2.6, dt * 2.6); eu.pitch += (b - eu.pitch) * f; if (dt >= 1) { eu.yaw = a; eu.pitch = b; } }

  return {
    get ativo() { return ativo; }, get indo() { return !!ida; }, eu, mapear, pisar, rota,
    pode: (id) => A.pode?.(id) ?? true,
    mexendo: () => ativo && (ida || chegada || olhar || teclas.size || empurra || inercia),
    fov: (f) => chegada ? lerp(fov0, f, chegada.t) : f,
    quadro, mirar,
    /** clique ou toque num ponto da tela; diz se saiu do lugar */
    clicar(m) {
      if (!m) return false;
      const alvo = m.chao ? null : m.P.clone(); vai = null;
      if (!ativo && !entrar(m.k)) return false;
      seguir(m.k, alvo); porAnel(cx(m.k), cz(m.k)); anel.userData.indo = true; acordar(); return true;
    },
    mostrar(m) { if (anel.userData.indo) return; if (m?.chao) porAnel(cx(m.k), cz(m.k)); else anel.visible = false; },
    /** vai até uma peça (tocada no nome dela) e olha para ela */
    ir(id) { const p = A.perto[id]; if (!p) return false; const [x, y, z] = mundo.paradas[id].alvo, alvo = new T.Vector3(x, y, z), k = pisar(p[0], p[1], 12, undefined, undefined, alvo); if (k < 0 || (!ativo && !entrar(k))) return false; seguir(k, alvo); vai = perto = id; abrirPainel(id); acordar(); return true; },
    /** a cortina ou a porta deve estar aberta? só para quem vai passar por ela (ou já está nela) */
    passa(p) {
      const [px, , pz] = p.ponto, [nx, , nz] = p.dentro, m = p.meia ?? 5, f = (x, z) => (x - px) * nx + (z - pz) * nz, l = (x, z) => Math.abs((x - px) * nz - (z - pz) * nx);
      if (Math.abs(f(eu.x, eu.z)) < 2.4 && l(eu.x, eu.z) < m) return true;
      if (!ida || Math.abs(f(eu.x, eu.z)) > 9) return false;
      for (let i = 1, a = [eu.x, eu.z]; i < ida.pts.length; i++) { if (ida.ac[i] <= ida.s) continue; const b = ida.pts[i], u = f(...a), v = f(...b); if (u * v < 0) { const t = u / (u - v); if (l(lerp(a[0], b[0], t), lerp(a[1], b[1], t)) < m) return true; } a = b; }
      return false;
    },
    comecar: () => entrar(),
    sair() { ativo = false; mundo.aPe = false; ida = olhar = chegada = null; teclas.clear(); empurra = inercia = 0; anel.visible = false; anel.userData.indo = false; },
    girar(dx, dy) { eu.yaw -= dx; eu.pitch = clamp(eu.pitch + dy, -1.25, 1.1); inercia = -dx * 0.6; olhar = null; if (ida) ida.solto = true; if (chegada) { chegada.dur > 1.4 && (chegada.yaw -= dx); } },
    parar() { inercia = 0; },
    avancar(k) { empurra = clamp(empurra + k, -1.6, 1.6); acordar(); },
    tecla(e, desce) { if (!(e.code in ANDA) && !e.code.startsWith("Shift")) return false; if (desce) teclas.add(e.code); else teclas.delete(e.code); return e.code in ANDA; },
    soltarTeclas() { teclas.clear(); },
    refazer() { mapa = null; },
  };
}
