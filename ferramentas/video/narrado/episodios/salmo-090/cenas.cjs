/* O salmo de sábado, nº 1 (02/01/2027): Salmo 90, "Ensina-nos a contar nossos dias". ~2 min 05, desenhado à mão. O fio são os
   3.640 pontinhos de luz, um por sábado de uma vida de 70 anos: viram o céu de Moisés, um coração, e no fim a luz do Eterno que
   entra nos dias contados. Os desenhos estão em desenhos.js; os instantes vêm do tempos.json, achados pelo começo da frase. */
const path = require("path");
const C = require("../comum.cjs");
const { calv, topo, des } = C;

const telas = {
  salmo: { url: "/biblia/salmos/90/#v12", preparar: async (p) => {
    const v = p.locator('.verso[data-v="12"]'); await v.locator("p").first().click(); await p.waitForTimeout(500);
    await v.locator('.acao[data-acao="comentario"]').click(); await p.waitForTimeout(1500);
    await v.evaluate((e) => window.scrollTo(0, e.getBoundingClientRect().top + scrollY - 150)); await p.waitForTimeout(400);
  } },
};

function montar({ tempos, tela, cartaoFinal }) {
  const T = (ini, d = 0) => { const l = tempos.frases.find((x) => x.texto.startsWith(ini)); if (!l) throw new Error("frase não encontrada: " + ini); return +(l.ini + d).toFixed(2); };
  const fim = tempos.duracao + 1.6;
  const papel = des("papel", {}, "mix-blend-mode:multiply;opacity:.42;z-index:7");
  const cen = (classe, ini, fim, html) => ({ classe, ini, fim, html: `${html.replace("<!--p-->", classe.startsWith("claro") ? papel : "")}<div class="mold"></div>` });
  const centro = (px, html) => `<!--p--><div class="centro" ${topo(px)}>${html}</div>`;
  const e = (t, html, st = "", cl = "frase") => `<p class="${cl} e" data-t="${t}" style="${st}">${html}</p>`;
  const ref = (t, s) => `<p class="aut e" data-t="${t}" style="margin-top:22px">${s}</p>`;
  const sab = des("sabados", { enche: T("Setenta anos", 0.1), dur: 3.6, v40: T("Quem tem quarenta", 0.5) });
  const erva = des("erva", { t0: T("E à erva", -0.2), manha: T("E à erva", 0.4), flor: T("e brota", -0.1), tarde: T("à tarde", -0.3), corte: T("à tarde", 0.85), seca: T("e se seca", 0.1) });
  const casa = des("casa", { t0: T("Senhor,", -0.3), fica: T("A casa fica", -0.1) });
  const manha = des("manha", { t0: T("Então", -0.4), sol: T("contar os dias não", 0.2), gente: T("Moisés pede alegria"), alegra: T("e nos alegraremos", 0.4) });
  const oracao = (t0, luz) => des("oracao", { t0, luz });
  return {
    css: C.CSS + `
.s,.s *{font-variant-numeric:lining-nums!important}
.esc .frase,.esc .cit{text-shadow:0 2px 28px rgba(8,6,5,.95),0 0 60px rgba(8,6,5,.7)} .esc .rot,.esc .sub0,.esc .aut{text-shadow:0 2px 18px rgba(8,6,5,.95)}
.luz .frase,.luz .rot,.luz .cit,.luz .aut{text-shadow:0 0 22px #FBF0D2,0 0 40px #FBF0D2,0 0 8px #FBF0D2} .luz .aut,.luz .rot{color:#6E4A24}
.gde{font:600 180px/1 "Cormorant Garamond";color:#F2D9A6;white-space:nowrap}
.gde small{font:500 46px Inter;color:#F4EFE4;margin-left:18px}
.bate{display:inline-block;transform-origin:50% 80%}
.cel.larga img{left:0;width:100%}
.calv{border-radius:0 20px 20px 0} .calv.fd{background:linear-gradient(90deg,rgba(12,10,14,.8),rgba(12,10,14,.55));padding:30px 40px 30px 44px}
.verde{color:#2F4A3E}`,
    semLegenda: [],
    cenas: [
      // 0 — quantos sábados você ainda tem?
      cen("escuro esc", 0, T("Setenta anos"), sab + centro(262, `
        ${e(-1, "Quantos sábados<br><em>você ainda tem?</em>", "font-size:124px")}`)),
      cen("escuro esc", T("Setenta anos"), T("Quem tem quarenta"), sab + centro(250, `
        ${e(T("Setenta anos"), "70 anos de vida", "font-size:44px;margin:0", "sub0")}
        <p class="gde e" data-t="${T("Setenta anos", 0.5)}" style="margin-top:6px"><span class="conta" data-t0="${T("Setenta anos", 0.5)}" data-t1="${T("Setenta anos", 3.6)}" data-n="3650">0</span></p>
        ${e(T("Setenta anos", 1.4), "sábados", "font-size:72px;margin-top:-8px")}`)),
      cen("escuro esc", T("Quem tem quarenta"), T("Parece uma"), sab + centro(262, `
        ${e(T("Quem tem quarenta"), "Aos 40 anos,", "font-size:84px")}
        ${e(T("Quem tem quarenta", 1.5), "mais de <em>2.000</em> já se foram", "font-size:80px;margin-top:10px;white-space:nowrap")}`)),
      // 1 — quem ensinou a pedir por essa conta
      cen("escuro esc", T("Parece uma"), T("Ensina-nos"), des("pedido", { ceu: T("Mas foi", -0.2), cor: T("Ensina-nos", 1.6) }) + centro(262, `
        <p class="frase apaga e" data-t="${T("Parece uma")}" data-ta="${T("Mas foi")}" style="font-size:80px">Parece uma conta triste.</p>
        ${e(T("Mas foi", 0.2), "Foi <em>Moisés</em><br>quem pediu por ela", "font-size:100px;margin-top:18px")}`)),
      cen("escuro esc", T("Ensina-nos"), T("Está no Salmo"), des("pedido", { ceu: T("Mas foi", -0.2), cor: T("Ensina-nos", 1.6) }) + centro(250, `
        ${e(T("Ensina-nos"), `Ensina-nos a contar nossos dias<br><span class="e" data-t="${T("Ensina-nos", 2)}">de tal maneira que alcancemos<br><span style="color:#F2D9A6">um coração sábio.</span></span>`, "font-size:62px", "cit")}
        ${ref(T("Ensina-nos", 0.8), "Salmo 90:12 · Bíblia Livre")}`)),
      // 2 — o deserto
      cen("claro luz", T("Está no Salmo"), T("Foram quarenta"), des("deserto", { t0: T("Está no Salmo", -0.3), anos: T("Foram quarenta", 0.2), morre: T("vendo uma", 0.2) }) + centro(250, `
        ${e(T("Está no Salmo"), "Oração de Moisés,<br>homem de Deus", "font-size:74px", "cit")}
        ${ref(T("o único que", 0.1), "Título do Salmo 90, o único com o nome dele")}`)),
      cen("claro luz", T("Foram quarenta"), T("Ele compara"), des("deserto", { t0: T("Está no Salmo", -0.3), anos: T("Foram quarenta", 0.2), morre: T("vendo uma", 0.2) }) + centro(250, `
        ${e(T("Foram quarenta"), "40 anos no deserto", "font-size:104px")}
        ${e(T("vendo uma", 0.3), "<em>uma geração inteira<br>pelo caminho</em>", "font-size:84px;margin-top:14px")}`)),
      // 3 — a três coisas
      cen("claro", T("Ele compara"), T("A um sono"), des("rio", { t0: T("Ele compara", 1.5) }) + centro(262, `
        ${e(T("Ele compara"), "A nossa vida é como…", "font-size:78px")}
        ${e(T("A uma correnteza"), "<em>uma correnteza</em>", "font-size:124px;margin-top:14px")}`)),
      cen("escuro esc", T("A um sono"), T("E à erva"), des("sono", { t0: T("A um sono", -0.2) }) + centro(330, `
        ${e(T("A um sono"), "<em>um sono</em>", "font-size:140px")}`)),
      cen("claro luz", T("E à erva"), T("Calvino comenta"), erva + centro(250, `
        ${e(T("E à erva"), "<em>a erva</em>", "font-size:116px")}
        ${e(T("De madrugada"), `De madrugada floresce, e brota;<br><span class="e" data-t="${T("à tarde")}">à tarde é cortada, e se seca.</span>`, "font-size:54px;margin-top:14px;max-width:820px", "cit")}
        ${ref(T("De madrugada", 0.4), "Salmo 90:6 · Bíblia Livre")}`)),
      // 4 — Calvino, com ironia
      cen("escuro esc", T("Calvino comenta"), T("exceto a de"), des("astros", { t0: T("Calvino comenta", -0.3), lua: T("Ele diz que", 1.2), plan: T("sabem o espaço", 0.1) }) + centro(250, `
        ${e(T("Calvino comenta"), "João Calvino, sobre o Salmo 90", "", "rot")}
        ${e(T("Ele diz que"), "Sabem a distância <em>da lua</em>", "font-size:78px;margin-top:22px")}
        ${e(T("sabem o espaço"), "e o espaço entre <em>os planetas</em>", "font-size:66px;margin-top:8px")}`)),
      cen("claro", T("exceto a de"), T("Por isso"), des("regua", { t0: T("exceto a de", -0.3), nevoa: T("exceto a de", 0.7) }) + centro(300, `
        ${e(T("exceto a de"), "“…possam medir todas as distâncias, <b style='color:#8C2D23;font-weight:400'>exceto a de si mesmos.”</b>", "font-size:66px;color:#1D1B18", "cit")}
        ${ref(T("exceto a de", 0.3), "Calvino, sobre o Salmo 90:12")}`)),
      // 5 — não é uma conta: é uma oração
      cen("escuro esc", T("Por isso"), T("Ele faz uma"), des("lousa", { t0: T("Por isso", -0.5), apaga: T("Por isso", 1.05) }) + centro(330, `
        ${e(T("Por isso"), `Moisés não faz <span class="risca" data-t="${T("Por isso", 1.5)}">uma conta</span>`, "font-size:92px")}`)),
      cen("escuro esc", T("Ele faz uma"), T("Qualquer criança"), oracao(T("Ele faz uma", -0.3), T("Ele faz uma", 0.2)) + centro(300, `
        ${e(T("Ele faz uma"), "Ele faz<br><em>uma oração</em>", "font-size:128px")}`)),
      cen("claro", T("Qualquer criança"), T("Viver como"), des("crianca", { t0: T("Qualquer criança", -0.3) }) + centro(262, `
        ${e(T("Qualquer criança"), "Contar até", "font-size:80px")}
        <p class="gde e" data-t="${T("Qualquer criança", 0.2)}" style="color:#8C2D23"><span class="conta" data-t0="${T("Qualquer criança", 0.05)}" data-t1="${T("Qualquer criança", 2.05)}" data-n="80">0</span></p>`)),
      cen("escuro esc", T("Viver como"), T("Mas repare"), oracao(T("Viver como", -0.6), T("só Deus", -0.5)) + centro(262, `
        ${e(T("Viver como"), "Viver como quem sabe<br>que a vida é curta,", "font-size:76px")}
        ${e(T("só Deus"), "<em>só Deus ensina</em>", "font-size:116px;margin-top:14px")}`)),
      // 6 — onde o salmo começa
      cen("claro", T("Mas repare"), T("Senhor,"), des("rolo", { t0: T("Mas repare", -0.2), dez: T("Não é na", 0.3), um: T("É em Deus", 0.05) }) + centro(262, `
        ${e(T("Mas repare"), "Onde o salmo começa?", "font-size:84px")}
        <p class="frase apaga e" data-t="${T("Não é na")}" data-ta="${T("É em Deus")}" style="font-size:66px;margin-top:14px">Não é na nossa vida curta.</p>
        ${e(T("É em Deus"), "<em>É em Deus.</em>", "font-size:110px;margin-top:4px")}`)),
      cen("escuro esc", T("Senhor,"), T("Habitação"), casa + centro(262, `
        ${e(T("Senhor,"), `Senhor, <span class="e" data-t="${T("tu tens sido")}">tu tens sido<br><span style="color:#F2D9A6">nossa habitação,</span></span><br><span class="e" data-t="${T("de geração")}">de geração em geração.</span>`, "font-size:70px", "cit")}
        ${ref(T("Senhor,", 0.5), "Salmo 90:1 · Bíblia Livre")}`)),
      cen("escuro esc", T("Habitação"), T("Então"), casa + centro(262, `
        <p class="frase apaga e" data-t="${T("Habitação")}" data-ta="${T("Nós passamos")}" style="font-size:88px">Habitação. <span class="e" data-t="${T("Casa.")}">Casa.</span></p>
        ${e(T("Nós passamos"), "Nós passamos.", "font-size:84px;margin-top:10px")}
        <p class="frase e" data-t="${T("A casa fica", -0.1)}" style="font-size:128px;margin-top:6px"><span class="bate" data-t="${T("A casa fica")}"><em>A casa fica.</em></span></p>`)),
      // 7 — a alegria
      cen("claro luz", T("Então"), T("Farta-nos"), manha + centro(262, `
        ${e(T("contar os dias não"), "Contar os dias<br>não é desespero.", "font-size:92px")}
        ${e(T("Moisés pede alegria"), "<em>Moisés pede alegria</em>", "font-size:92px;margin-top:10px")}`)),
      cen("claro luz", T("Farta-nos"), T("E o Deus eterno"), manha + centro(240, `
        ${e(T("Farta-nos"), `Farta-nos de manhã com tua bondade;<br><span class="e" data-t="${T("e nos alegraremos")}">e nos alegraremos<br><span class="e" data-t="${T("e nos alegraremos", 1.5)}">e seremos cheios de alegria<br>por todos os nossos dias.</span></span>`, "font-size:56px;white-space:nowrap;color:#1D1B18", "cit")}
        ${ref(T("Farta-nos", 0.6), "Salmo 90:14 · Bíblia Livre")}`)),
      // 8 — o Eterno entra nos dias contados
      cen("escuro esc", T("E o Deus eterno"), T("Cristo nasceu"), des("entra", { t0: T("E o Deus eterno", -0.3), longe: T("E o Deus eterno", 1.9), desce: T("Ele entrou", -0.5) }) + centro(262, `
        <p class="frase apaga e" data-t="${T("E o Deus eterno")}" data-ta="${T("Ele entrou")}" style="font-size:84px;white-space:nowrap">O Deus eterno respondeu</p>
        ${e(T("Ele entrou"), "Ele entrou nos nossos<br><em>dias contados</em>", "font-size:100px;margin-top:14px")}`)),
      cen("escuro esc", T("Cristo nasceu"), T("Hoje é o primeiro"), des("vida", { t0: T("Cristo nasceu", -0.4), anos: T("viveu pouco"), morre: T("morreu e", -0.05), vive: T("morreu e", 0.75), po: T("para que a", 0.1) }) + centro(250, `
        ${e(T("Cristo nasceu"), `Cristo nasceu, <span class="e" data-t="${T("viveu pouco")}">viveu,</span><br><span class="e" data-t="${T("morreu e", -0.05)}">morreu</span> <span class="e" data-t="${T("morreu e", 0.7)}">e <em>ressuscitou</em></span>`, "font-size:96px")}
        ${e(T("para que a"), "para a nossa história não terminar no pó", "font-size:44px;margin-top:20px", "sub0")}`)),
      // 9 — o primeiro sábado do ano
      cen("claro", T("Hoje é o primeiro"), T("E peça a Deus"), des("folha", { t0: T("Hoje é o primeiro", -0.3), planos: T("Antes de contar", -0.1), conte: T("conte os dias") }) + centro(262, `
        <p class="frase apaga e" data-t="${T("Hoje é o primeiro")}" data-ta="${T("conte os dias")}" style="font-size:74px">O primeiro sábado do ano</p>
        ${e(T("Antes de contar"), `Antes dos planos, <span class="e" data-t="${T("conte os dias")}"><em>conte os dias.</em></span>`, "font-size:80px;margin-top:14px;white-space:nowrap")}`)),
      cen("escuro esc", T("E peça a Deus"), T("No Sola,"), des("pedido", { ceu: -20, cor: T("E peça a Deus", -0.9), moises: 0, cy: 1030, esc: 21 }) + centro(290, `
        ${e(T("E peça a Deus"), "Peça a Deus<br><em>um coração sábio</em>", "font-size:112px")}`)),
      // no Sola
      cen("claro", T("No Sola,"), T("Acesse"), centro(230, `
        ${e(T("No Sola,"), "No Sola", "", "rot")}
        ${e(T("leia o Salmo"), "Salmo 90 <em>com Calvino</em>", "font-size:76px;margin-top:16px")}
        <div class="cel larga e" data-t="${T("leia o Salmo", 0.2)}" style="top:450px;width:640px;height:950px"><div><img src="${tela("salmo")}"></div></div>`)),
      { classe: "verm", ini: T("Acesse"), fim, html: cartaoFinal(T("Acesse"), T("É gratuito"), T("Sola Scriptura")) },
    ],
    efeitos: [
      { t: T("Setenta anos", 0.4), tipo: "brilho", vol: 0.32 }, { t: T("Quem tem quarenta", 0.5), tipo: "vento", vol: 0.3 }, { t: T("Mas foi"), tipo: "brilho", vol: 0.3 }, { t: T("Ensina-nos", 3), tipo: "brilho", vol: 0.42 },
      { t: T("Está no Salmo"), tipo: "vento", vol: 0.42 }, { t: T("Foram quarenta", 0.2), tipo: "lapis", vol: 0.45 }, { t: T("vendo uma", 0.3), tipo: "vento", vol: 0.45 },
      { t: T("Ele compara", 1.6), tipo: "mar", vol: 0.7 }, { t: T("De madrugada", 0.3), tipo: "brilho", vol: 0.3 }, { t: T("à tarde", 0.85), tipo: "pagina", vol: 0.5 },
      { t: T("Ele diz que", 1.2), tipo: "lapis", vol: 0.4 }, { t: T("sabem o espaço", 0.2), tipo: "brilho", vol: 0.3 }, { t: T("exceto a de", 0.7), tipo: "vento", vol: 0.28 },
      { t: T("Por isso", -0.3), tipo: "lapis", vol: 0.4 }, { t: T("Por isso", 1.05), tipo: "pincel", vol: 0.5 }, { t: T("Ele faz uma", 0.2), tipo: "brilho", vol: 0.35 }, { t: T("Qualquer criança", 0.3), tipo: "madeira", vol: 0.3 }, { t: T("só Deus", -0.3), tipo: "brilho", vol: 0.42 },
      { t: T("Mas repare"), tipo: "pagina", vol: 0.42 }, { t: T("É em Deus"), tipo: "brilho", vol: 0.42 }, { t: T("Nós passamos", 0.1), tipo: "vento", vol: 0.32 }, { t: T("A casa fica"), tipo: "baque", vol: 0.5 }, { t: T("A casa fica"), tipo: "brilho", vol: 0.4 },
      { t: T("contar os dias não", 0.3), tipo: "brilho", vol: 0.32 }, { t: T("e nos alegraremos", 0.4), tipo: "brilho", vol: 0.42 }, { t: T("Ele entrou", 1.1), tipo: "brilho", vol: 0.5 },
      { t: T("morreu e", -0.05), tipo: "trovao", vol: 0.4 }, { t: T("morreu e", 0.75), tipo: "pedra", vol: 0.45 }, { t: T("morreu e", 0.85), tipo: "brilho", vol: 0.48 },
      { t: T("Hoje é o primeiro", -0.1), tipo: "pagina", vol: 0.45 }, { t: T("conte os dias"), tipo: "lapis", vol: 0.42 }, { t: T("E peça a Deus", 0.6), tipo: "brilho", vol: 0.42 },
    ],
    dados: {},
    scripts: [...C.motorDesenho("paper"), { path: path.join(__dirname, "..", "tracos.js") }, { path: path.join(__dirname, "desenhos.js") }],
    atualizar: C.atualizar(`document.querySelectorAll(".bate[data-t]").forEach((x) => { const v = t - +x.dataset.t, k = Math.max(0, Math.min(1, v / .15)), q = v > .15 ? Math.exp(-(v - .15) * 7) * Math.sin((v - .15) * 30) * .05 : 0; x.style.opacity = k; x.style.transform = "scale(" + (1 + 1.6 * (1 - k) * (1 - k) + q) + ")"; });`),
  };
}
module.exports = { telas, montar };
