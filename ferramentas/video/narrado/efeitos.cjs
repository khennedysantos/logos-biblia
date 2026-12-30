/* Efeitos sonoros discretos dos vídeos narrados, sintetizados aqui (nada de terceiros): o cenas.cjs devolve
   efeitos: [{ t, tipo, vol }] (t no tempo do áudio original) e o renderizar.cjs os mistura baixinho, por baixo da voz.
   Tipos: vento, madeira, queda, baque, corrente, pedra, carimbo, pagina, lapis, pincel, brilho, trovao, mar, chuva. */
const fs = require("fs");
const FS = 44100;
let sem = 7; const rnd = () => ((sem = (sem * 16807) % 2147483647) / 2147483647) * 2 - 1;
const cria = (s) => new Float32Array(Math.round(s * FS));
// ruído filtrado (passa-baixa e passa-alta de um polo), com envelope
const ruido = (s, lp, hp, env) => { const o = cria(s); let a = 0, b = 0, ant = 0; for (let i = 0; i < o.length; i++) { const t = i / FS, f = typeof lp === "function" ? lp(t) : lp, k = 1 - Math.exp((-2 * Math.PI * f) / FS), kh = Math.exp((-2 * Math.PI * hp) / FS); a += k * (rnd() - a); b = kh * (b + a - ant); ant = a; o[i] = b * env(t); } return o; };
const tom = (s, f, env) => { const o = cria(s); let fa = 0; for (let i = 0; i < o.length; i++) { const t = i / FS; fa += (2 * Math.PI * (typeof f === "function" ? f(t) : f)) / FS; o[i] = Math.sin(fa) * env(t); } return o; };
const soma = (s, ...p) => { const o = cria(s); for (const [x, t0 = 0, v = 1] of p) { const d = Math.round(t0 * FS); for (let i = 0; i < x.length && i + d < o.length; i++) o[i + d] += x[i] * v; } return o; };
const sobe = (t, a) => Math.min(1, t / a), cai = (t, d) => Math.exp(-t / d), sino = (t, s) => Math.sin(Math.PI * Math.min(1, t / s)) ** 2;
const TIPOS = {
  vento: () => ruido(7, (t) => 340 + 180 * Math.sin(t * 1.1), 90, (t) => 2.4 * sino(t, 7)),
  madeira: () => { const p = []; for (let i = 0; i < 6; i++) p.push([ruido(0.12, 2600, 300, (t) => 3 * cai(t, 0.012 + i * 0.002)), 0.02 * i * i, 1 - i * 0.12]); return soma(0.9, ...p, [tom(0.3, (t) => 190 - 240 * t, (t) => 0.7 * cai(t, 0.06)), 0.05]); },
  queda: () => ruido(1.3, (t) => 1500 - 900 * t, 160, (t) => 1.8 * sino(t, 1.3)),
  baque: () => soma(2.2, [tom(2.2, (t) => 46 + 40 * cai(t, 0.07), (t) => 1.5 * sobe(t, 0.004) * cai(t, 0.5))], [ruido(1.2, 420, 40, (t) => 3 * cai(t, 0.16))]),
  corrente: () => { const p = []; for (let i = 0; i < 13; i++) { const f = 1400 + 1700 * Math.abs(rnd()); p.push([soma(0.5, [tom(0.5, f, (t) => 0.32 * cai(t, 0.07))], [tom(0.5, f * 1.61, (t) => 0.2 * cai(t, 0.05))], [ruido(0.05, 6000, 1500, (t) => cai(t, 0.008))]), i ? 0.05 + i * 0.075 + 0.03 * rnd() : 0, i ? 0.55 * (1 - i / 16) : 1.3]); } return soma(1.7, ...p); },
  pedra: () => ruido(2.6, (t) => 230 + 80 * Math.sin(t * 23), 35, (t) => 5 * sino(t, 2.6) * (0.75 + 0.25 * Math.sin(t * 31))),
  carimbo: () => soma(0.6, [tom(0.5, (t) => 80 + 90 * cai(t, 0.03), (t) => 1.4 * cai(t, 0.09))], [ruido(0.2, 1800, 120, (t) => 2.6 * cai(t, 0.02))]),
  pagina: () => ruido(0.5, (t) => 2600 + 3800 * t, 900, (t) => 1.7 * sino(t, 0.5) * (0.7 + 0.3 * Math.sin(t * 90))),
  lapis: () => ruido(1.6, 5200, 1900, (t) => 1.2 * sino(t, 1.6) * Math.abs(Math.sin(t * 13)) ** 0.7),
  pincel: () => ruido(2.6, 2400, 700, (t) => 1.1 * sino(t, 2.6) * (0.35 + 0.65 * Math.abs(Math.sin(t * 3.4)))),
  trovao: () => soma(3.4, [ruido(3.4, (t) => 900 * cai(t, 0.35) + 130, 30, (t) => 4 * sobe(t, 0.02) * cai(t, 0.9) * (0.7 + 0.3 * Math.sin(t * 17)))], [tom(2.4, (t) => 52 - 8 * t, (t) => 0.8 * sobe(t, 0.03) * cai(t, 0.7))]),
  mar: () => ruido(8, (t) => 700 + 500 * Math.sin(t * 0.9), 120, (t) => 2 * sino(t, 8) * (0.7 + 0.3 * Math.sin(t * 1.7))),
  chuva: () => ruido(8, 5200, 1400, (t) => 1.1 * sino(t, 8)),
  brilho: () => soma(4.5, ...[523.25, 783.99, 1046.5, 1318.5, 1568].map((f, i) => [tom(4.2, f, (t) => (0.34 / (1 + i * 0.45)) * sobe(t, 0.5) * cai(t, 1.3)), i * 0.09])),
};
// vol 1 = o trecho mais forte do efeito (0,2 s) uns 20 dB abaixo da voz já pronta (~−13 dB); nunca passa disso, e o estalo fica limitado
function ganho(x) { let pico = 0, forte = 0; const w = Math.round(FS / 5); for (const v of x) pico = Math.max(pico, Math.abs(v)); for (let i = 0; i < x.length; i += w >> 1) { let s = 0; for (let j = i; j < Math.min(x.length, i + w); j++) s += x[j] * x[j]; forte = Math.max(forte, Math.sqrt(s / w)); } return Math.min(0.028 / forte, 0.14 / pico); }
function gravar(lista, dur, vel, arquivo) {
  const o = cria(dur);
  for (const { t, tipo, vol = 1 } of lista) { const x = TIPOS[tipo](); const g = ganho(x) * vol; const d = Math.max(0, Math.round((t / vel) * FS)); for (let i = 0; i < x.length && i + d < o.length; i++) o[i + d] += x[i] * g; }
  const b = Buffer.alloc(44 + o.length * 2); b.write("RIFF", 0); b.writeUInt32LE(36 + o.length * 2, 4); b.write("WAVEfmt ", 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(FS, 24); b.writeUInt32LE(FS * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write("data", 36); b.writeUInt32LE(o.length * 2, 40);
  for (let i = 0; i < o.length; i++) b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, o[i])) * 32767), 44 + i * 2);
  fs.writeFileSync(arquivo, b);
}
module.exports = { gravar, TIPOS };
