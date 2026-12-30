/* Catecismo de Heidelberg, Domingo 7 (domingo, 03/01/2027): perguntas 20 a 23 — quem é salvo, o que é a verdadeira fé e o que é
   preciso crer. ~2 min 17, desenhado à mão. As imagens que guiam: a serpente que crê e estremece; a pessoa em que a luz desce da
   cabeça para o coração (saber e confiar); o ramo enxertado; e a ponte do Domingo 6. Os desenhos estão em desenhos.js (e no do
   Domingo 6, carregado antes); os instantes vêm do tempos.json, achados pelo começo da frase. */
const path = require("path");
const C = require("../comum.cjs");
const { calv, topo, des } = C;

const telas = { pergunta: { url: "/confissoes/heidelberg/21/" }, credo: { url: "/confissoes/heidelberg/23/" } };

function montar({ tempos, tela, cartaoFinal }) {
  const T = (ini, d = 0) => { const l = tempos.frases.find((x) => x.texto.startsWith(ini)); if (!l) throw new Error("frase não encontrada: " + ini); return +(l.ini + d).toFixed(2); };
  const fim = tempos.duracao + 1.6;
  const papel = des("papel", {}, "mix-blend-mode:multiply;opacity:.42;z-index:7");
  const cen = (classe, ini, fim, html) => ({ classe, ini, fim, html: `${html.replace("<!--p-->", classe.startsWith("claro") ? papel : "")}<div class="mold"></div>` });
  const centro = (px, html) => `<!--p--><div class="centro" ${topo(px)}>${html}</div>`;
  const e = (t, html, st = "", cl = "frase") => `<p class="${cl} e" data-t="${t}" style="${st}">${html}</p>`;
  const ref = (t, s) => `<p class="aut e" data-t="${t}" style="margin-top:22px">${s}</p>`;
  const perg = (n, txt, t, st = "") => `<p class="rot e" data-t="${t}">Pergunta ${n}</p><p class="perg e" data-t="${+(t + 0.2).toFixed(2)}" style="${st}">${txt}</p>`;
  const mk = (t, txt) => `<mark data-t="${t}">${txt}</mark>`;

  const cobra = des("serpente", { t0: -1.6, luz: T("Tu crês", -0.2), treme: T("e estremecem", -0.1) });
  const saber = des("busto", { t0: T("Então,", -0.4), cab: T("se fé for", 0.3), falta: T("está faltando") });
  const arv = (cam) => des("enxerto", { t0: T("Não;", -0.5), une: T("Enxertados.", 0.25), seiva: T("A vida vem", -0.15), raiz: T("Não é o ramo", 0.5), cam });
  const camArv = [[0, 540, 1010, 1], [T("Enxertados.", -0.2), 470, 955, 1.5, 1.4], [T("Não é o ramo", -0.1), 540, 1130, 1.08, 1.6], [T("A vida vem", -0.1), 450, 915, 1.42, 1.6]];
  const peito = des("busto", { esc: 1, t0: T("Primeiro,", -0.4), livro: T("ter por", -0.3), cab: T("é um conhecimento", 0.3) });
  const coracao = des("busto", { esc: 1, t0: T("Mas não é só", -9), cab: T("Mas não é só", -9), falta: T("Mas não é só", 0.1), desce: T("É também uma", 0.2), cor: T("É também uma", 1.75) });
  const outros = des("outros", { t0: T("E em que", -0.4), outros: T("que não só", 0.1), mim: T("mas também", 0.55) });
  const calvario = des("calvario", { t0: T("Mas Paulo", -0.3), mim: T("e entregou", 1.3) });
  const pai = des("pai", { t0: T("Um pai", -0.3), clama: T("com lágrimas", -0.1), cura: T("E Jesus o", 0.1) });
  const andaT = T("A ponte não", -0.3);
  return {
    css: C.CSS + `
.s,.s *{font-variant-numeric:lining-nums!important}
.esc .frase,.esc .cit,.esc .perg,.esc .resp{text-shadow:0 2px 28px rgba(8,6,5,.95),0 0 60px rgba(8,6,5,.7)} .esc .rot,.esc .sub0,.esc .aut{text-shadow:0 2px 18px rgba(8,6,5,.95)}
.perg{font:600 76px/1.14 "Cormorant Garamond";max-width:900px;margin-top:22px;color:#1D1B18} .escuro .perg{color:#F4EFE4}
.perg em{font-style:italic;font-weight:500;color:#8C2D23} .escuro .perg em{color:#F2D9A6}
.resp{width:900px;font:400 50px/1.38 Cardo;color:#1D1B18} .escuro .resp{color:#EDE6D8}
.resp mark,.cit mark{color:#8C2D23;background:linear-gradient(rgba(201,168,106,.55),rgba(201,168,106,.55)) no-repeat 0 92%/0% 40%}
.escuro .resp mark,.escuro .cit mark{color:#F2D9A6;background-image:linear-gradient(rgba(201,168,106,.35),rgba(201,168,106,.35))}
.duas .cel img{left:0;width:100%}
.bate{display:inline-block;transform-origin:50% 80%}
.dom{position:absolute;left:470px;width:540px;text-align:left} .dom .frase{font-size:78px}
.calv.fd{border-radius:0 20px 20px 0;background:linear-gradient(90deg,rgba(12,10,14,.8),rgba(12,10,14,.55));padding:26px 40px 26px 44px;margin-top:26px} .calv.fd p{font-size:50px}`,
    semLegenda: [],
    cenas: [
      // 0 — a serpente crê, e estremece (Tg 2:19)
      cen("escuro esc", 0, T("É Tiago"), cobra + centro(290, `${e(-1, "O diabo<br><em>acredita em Deus</em>", "font-size:136px")}`)),
      cen("escuro esc", T("É Tiago"), T("Então,"), cobra + centro(258, `
        ${e(T("É Tiago"), `Tu crês que há um só Deus?<br>Fazes bem;<br><span class="e" data-t="${T("os demônios")}">${mk(T("os demônios", 0.3), "os demônios também creem")},<br><span class="e" data-t="${T("e estremecem", -0.1)}">e estremecem.</span></span>`, "font-size:64px", "cit")}
        ${ref(T("É Tiago", 0.3), "Tiago 2:19 · Bíblia Livre")}`)),
      // 1 — o que falta
      cen("claro", T("Então,"), T("O Catecismo de"), saber + centro(258, `
        ${e(T("Então,"), "Saber que Deus existe", "font-size:88px")}
        ${e(T("está faltando"), "<em>ainda não é fé</em>", "font-size:104px;margin-top:4px")}`)),
      cen("claro", T("O Catecismo de"), T("Pergunta vinte:"), saber + centro(290, `
        ${e(T("O Catecismo de"), "Catecismo de Heidelberg", "font-size:92px")}
        ${e(T("O Catecismo de", 0.5), "Domingo 7 · a verdadeira fé", "font-size:42px;margin-top:20px", "sub0")}`)),
      // 2 — pergunta 20
      cen("escuro esc", T("Pergunta vinte:"), T("Não;"), des("multidao", { t0: T("Pergunta vinte:", -0.3), ta: T("assim como", -0.2), tc: 1e9 }) + centro(258, perg(20, "Então todos os homens são salvos por Cristo, assim como pereceram por Adão?", T("Pergunta vinte:"), "font-size:68px"))),
      cen("claro", T("Não;"), T("Enxertados."), arv(camArv) + centro(246, `
        ${e(T("Não;"), `Não; somente aqueles que, por verdadeira fé, ${mk(T("são enxertados", 0.2), "são enxertados nele")} e recebem todos os seus benefícios.`, "", "resp")}
        ${ref(T("Não;", 0.4), "Resposta 20")}`)),
      cen("claro luz", T("Enxertados."), T("Não é o ramo"), arv(camArv) + centro(262, `${e(T("Enxertados."), "<em>Enxertados</em>", "font-size:150px")}`)),
      cen("claro luz", T("Não é o ramo"), T("Pergunta vinte e um"), arv(camArv) + centro(256, `
        <p class="frase apaga e" data-t="${T("Não é o ramo")}" data-ta="${T("A vida vem")}" style="font-size:70px">Não é o ramo que<br>sustenta a árvore.</p>
        ${e(T("A vida vem"), "<em>A vida vem dela.</em>", "font-size:112px;margin-top:4px")}`)),
      // 3 — pergunta 21: o conhecimento
      cen("escuro esc", T("Pergunta vinte e um"), T("Primeiro,"), des("ponte", { t0: -20, dz: 230, cruz: -20, cam: [[0, 540, 1010, 1], [T("Pergunta vinte e um", -0.2), 500, 1000, 1.14, 3.4]] }) + centro(290, perg(21, "Que é a <em>verdadeira fé?</em>", T("Pergunta vinte e um"), "font-size:104px"))),
      cen("escuro esc", T("Primeiro,"), T("Fé não é"), peito + centro(246, `
        ${e(T("Primeiro,"), "1. Um conhecimento <em>seguro</em>", "font-size:78px;white-space:nowrap")}
        ${e(T("ter por"), "ter por verdadeiro tudo o que Deus nos revelou na sua Palavra", "margin-top:20px;font-size:46px", "resp")}`)),
      cen("escuro esc", T("Fé não é"), T("Mas não é só"), des("lampada", { luz: T("Fé não é", 0.75) }) + centro(300, `
        ${e(T("Fé não é", -0.1), `Fé não é um<br><span class="risca" data-t="${T("Fé não é", 0.95)}">pulo no escuro</span>`, "font-size:120px")}`)),
      // 4 — a confiança
      cen("escuro esc", T("Mas não é só"), T("Calvino diz"), coracao + centro(246, `
        <p class="frase apaga e" data-t="${T("Mas não é só")}" data-ta="${T("É também uma")}" style="font-size:66px">Mas não é só isso.</p>
        ${e(T("É também uma"), "2. Uma confiança<br><em>de coração</em>", "font-size:98px;margin-top:4px")}`)),
      cen("escuro esc", T("Calvino diz"), T("É a diferença"), coracao + centro(250, calv("a sede da fé não está na cabeça (…), mas no coração.", "João Calvino, sobre Romanos 10:10", T("Calvino diz", 0.2), "margin-top:0").replace('class="calv', 'class="calv fd'))),
      cen("escuro esc", T("É a diferença"), T("E em que"), des("ponte", { t0: -20, dz: 230, cruz: -20, anda: T("e pisar", -0.35), passo: 1.5, ate: 0.24, cam: [[0, 520, 1000, 1.05], [T("É a diferença"), 400, 960, 1.4, 3.6], [T("e pisar", -0.5), 400, 925, 1.9, 0.9]], pisa: T("e pisar", 0.25), px: 520, py: 1236 }) + centro(262, `
        <p class="frase apaga e" data-t="${T("É a diferença")}" data-ta="${T("e pisar")}" style="font-size:72px">Olhar para a ponte<br>e dizer que ela aguenta…</p>
        <p class="frase e" data-t="${T("e pisar", -0.1)}" style="font-size:124px;margin-top:4px"><span class="bate" data-t="${T("e pisar")}"><em>e pisar nela</em></span></p>`)),
      // 5 — também a mim
      cen("escuro esc", T("E em que"), T("Deus deu"), outros + centro(256, `
        <p class="frase apaga e" data-t="${T("E em que")}" data-ta="${T("que não só")}" style="font-size:70px">Em que o coração confia?</p>
        ${e(T("que não só"), `que não só a outros,<br><span class="e" data-t="${T("mas também")}">mas <em>também a mim</em></span>`, "font-size:98px;margin-top:8px")}`)),
      cen("claro", T("Deus deu"), T("Também a mim."), des("dons", { ts: [T("Deus deu", 1.2), T("a justiça eterna", -0.1), T("a justiça eterna", 1.1)] }) + centro(262, `
        ${e(T("Deus deu"), "Deus deu <em>gratuitamente</em>", "font-size:90px;white-space:nowrap")}`) + `
        <div class="dom" style="top:642px"><p class="frase e" data-t="${T("Deus deu", 1.3)}">o perdão<br>dos pecados</p></div>
        <div class="dom" style="top:934px"><p class="frase e" data-t="${T("a justiça eterna")}">a justiça<br>eterna</p></div>
        <div class="dom" style="top:1270px"><p class="frase e" data-t="${T("a justiça eterna", 1.2)}">a salvação</p></div>`),
      cen("escuro esc", T("Também a mim."), T("Mas Paulo"), des("outros", { longe: 1, t0: T("Também a mim.", -0.5), outros: T("é mais fácil", 0.7) }) + centro(256, `
        <p class="frase apaga e" data-t="${T("Também a mim.")}" data-ta="${T("Às vezes")}" style="font-size:112px"><em>Também a mim.</em></p>
        ${e(T("Às vezes"), "Às vezes, é mais fácil crer<br>que Deus perdoa os outros", "font-size:72px;margin-top:10px")}`)),
      cen("escuro esc", T("Mas Paulo"), T("E essa confiança"), calvario + centro(258, `
        ${e(T("Mas Paulo"), `…no Filho de Deus,<br><span class="e" data-t="${T("que me amou")}">que ${mk(T("que me amou", 0.2), "me amou")},<br><span class="e" data-t="${T("e entregou")}">e entregou a si mesmo<br><b style="font-weight:400;color:#F2D9A6">por mim.</b></span></span>`, "font-size:74px", "cit")}
        ${ref(T("Mas Paulo", 0.4), "Gálatas 2:20 · Bíblia Livre")}`)),
      // 6 — quem a opera
      cen("escuro esc", T("E essa confiança"), T("E se a minha"), des("busto", { esc: 1, t0: T("E essa confiança", -0.4), falta: T("E essa confiança", 0.2), livro: T("O Espírito", -0.3), sopro: T("O Espírito", 0.2), cor: T("O Espírito", 1.75) }) + centro(246, `
        <p class="frase apaga e" data-t="${T("E essa confiança")}" data-ta="${T("O Espírito")}" style="font-size:66px">Não nasce da nossa força.</p>
        ${e(T("O Espírito"), `<em>O Espírito Santo</em><br>a opera em nós,<br><span class="e" data-t="${T("pelo Evangelho")}">pelo Evangelho</span>`, "font-size:78px;margin-top:6px;white-space:nowrap")}`)),
      // 7 — a fé pequena
      cen("escuro esc", T("E se a minha"), T("Um pai"), des("ponte", { t0: -20, dz: 230, cruz: -20, tremor: 1, cam: [[0, 420, 960, 1.35], [T("E se a minha", -0.2), 330, 960, 1.75, 2.2]] }) + centro(280, `${e(T("E se a minha"), "E se a minha fé<br><em>é pequena?</em>", "font-size:124px")}`)),
      cen("escuro esc", T("Um pai"), T("A ponte não"), pai + centro(256, `
        ${e(T("Um pai", 0.1), `Creio, Senhor!<br><span class="e" data-t="${T("Ajuda-me")}">${mk(T("Ajuda-me", 0.2), "Ajuda-me na minha incredulidade.")}</span>`, "font-size:62px;white-space:nowrap", "cit")}
        ${ref(T("Um pai", 0.4), "Marcos 9:24 · Bíblia Livre")}
        ${e(T("E Jesus o"), "<em>E Jesus o atendeu.</em>", "font-size:84px;margin-top:26px")}`)),
      cen("escuro esc", T("A ponte não"), T("E o que é preciso"), des("ponte", { t0: -20, dz: 230, cruz: -20, tremor: 1, anda: andaT, passo: 5.2, cam: [[0, 380, 960, 1.6], [andaT + 0.9, 560, 960, 1.25, 3.4]] }) + centro(262, `
        ${e(T("A ponte não"), "A ponte <em>não fica mais fraca</em>", "font-size:82px;white-space:nowrap")}
        ${e(T("A ponte não", 1.5), "porque alguém atravessa tremendo", "font-size:62px;margin-top:10px;white-space:nowrap")}`)),
      // 8 — o que é preciso crer
      cen("claro", T("E o que é preciso"), T("A Igreja antiga"), des("evangelho", { t0: T("E o que é preciso", -0.3), luz: T("Tudo o que", -0.1) }) + centro(262, `
        ${perg(22, "O que é preciso crer?", T("E o que é preciso"), "font-size:92px;white-space:nowrap")}
        ${e(T("Tudo o que"), `Tudo o que nos é prometido<br>${mk(T("Tudo o que", 1.3), "no Evangelho")}`, "margin-top:22px;font-size:54px", "resp")}`)),
      cen("claro", T("A Igreja antiga"), T("Creio em Deus"), des("credo", { t0: T("A Igreja antiga", -0.2) }) + centro(280, `
        ${e(T("A Igreja antiga"), "A Igreja antiga resumiu", "font-size:74px")}
        ${e(T("A Igreja antiga", 1.4), "<em>no Credo</em>", "font-size:130px")}`)),
      cen("escuro esc", T("Creio em Deus"), T("Nos próximos"), des("criacao", { ceu: T("Creio em Deus", 0.1), terra: T("criador do céu", 0.6) }) + centro(262, `
        ${e(T("Creio em Deus"), `Creio em Deus Pai<br>todo-poderoso,<br><span class="e" data-t="${T("criador do céu")}"><em>criador do céu e da terra</em></span>`, "font-size:92px;white-space:nowrap")}`)),
      cen("claro", T("Nos próximos"), T("No Sola,"), des("credo", { t0: -20, partes: [T("Nos próximos", 0.7), T("vamos percorrer", 0.2), T("vamos percorrer", 1.15)] }) + centro(280, `
        ${e(T("Nos próximos"), "Nos próximos domingos", "font-size:74px")}
        ${e(T("vamos percorrer"), "<em>o Credo, parte por parte</em>", "font-size:88px;white-space:nowrap")}`)),
      // no Sola
      cen("claro", T("No Sola,"), T("Acesse"), `${papel}<div class="centro" ${topo(230)}>
        <p class="rot e" data-t="${T("No Sola,")}">No Sola</p>
        <div class="duas">
          <div><div class="cel e" data-t="${T("leia o Domingo")}" style="top:0"><div><img src="${tela("pergunta")}"></div></div><p class="leg-cel e" data-t="${T("leia o Domingo", 0.3)}">A verdadeira fé</p></div>
          <div><div class="cel e" data-t="${T("leia o Domingo", 1.6)}" style="top:0"><div><img src="${tela("credo")}"></div></div><p class="leg-cel e" data-t="${T("leia o Domingo", 1.9)}">O Credo</p></div>
        </div></div>`),
      { classe: "verm", ini: T("Acesse"), fim, html: cartaoFinal(T("Acesse"), T("É gratuito"), T("Sola Scriptura")) },
    ],
    efeitos: [
      { t: 0.05, tipo: "vento", vol: 0.34 }, { t: T("Tu crês", -0.1), tipo: "brilho", vol: 0.34 }, { t: T("e estremecem", -0.1), tipo: "trovao", vol: 0.4 },
      { t: T("se fé for", 0.3), tipo: "brilho", vol: 0.3 }, { t: T("está faltando"), tipo: "lapis", vol: 0.45 }, { t: T("assim como", -0.1), tipo: "vento", vol: 0.42 },
      { t: T("Enxertados.", 0.3), tipo: "madeira", vol: 0.35 }, { t: T("Enxertados.", 1.65), tipo: "madeira", vol: 0.45 }, { t: T("A vida vem", -0.1), tipo: "brilho", vol: 0.45 },
      { t: T("ter por", -0.3), tipo: "pagina", vol: 0.42 }, { t: T("Fé não é", 0.75), tipo: "brilho", vol: 0.4 },
      { t: T("É também uma", 1.75), tipo: "brilho", vol: 0.45 }, { t: T("e pisar", 0.25), tipo: "baque", vol: 0.55 }, { t: T("e pisar", 0.25), tipo: "madeira", vol: 0.4 },
      { t: T("mas também", 0.55), tipo: "brilho", vol: 0.45 }, { t: T("Deus deu", 1.65), tipo: "carimbo", vol: 0.45 }, { t: T("a justiça eterna", 1.3), tipo: "madeira", vol: 0.35 },
      { t: T("e entregou", 1.3), tipo: "brilho", vol: 0.42 }, { t: T("O Espírito", 0.1), tipo: "vento", vol: 0.42 }, { t: T("O Espírito", 1.75), tipo: "brilho", vol: 0.45 },
      { t: T("E Jesus o", 0.1), tipo: "brilho", vol: 0.5 }, ...[0.6, 1.5, 2.4].map((d) => ({ t: T("A ponte não", d), tipo: "madeira", vol: 0.22 })),
      { t: T("Tudo o que", -0.1), tipo: "pagina", vol: 0.42 }, { t: T("A Igreja antiga", 0.2), tipo: "lapis", vol: 0.45 }, { t: T("criador do céu", 0.6), tipo: "mar", vol: 0.55 }, { t: T("criador do céu", 0.7), tipo: "brilho", vol: 0.42 },
      { t: T("Nos próximos", 0.7), tipo: "lapis", vol: 0.35 },
    ],
    dados: {},
    scripts: [...C.motorDesenho("paper"), { path: path.join(__dirname, "..", "tracos.js") }, { path: path.join(__dirname, "..", "heidelberg-06", "desenhos.js") }, { path: path.join(__dirname, "desenhos.js") }],
    atualizar: C.atualizar(`document.querySelectorAll(".bate[data-t]").forEach((x) => { const v = t - +x.dataset.t, k = Math.max(0, Math.min(1, v / .15)), q = v > .15 ? Math.exp(-(v - .15) * 7) * Math.sin((v - .15) * 30) * .05 : 0; x.style.opacity = k; x.style.transform = "scale(" + (1 + 1.6 * (1 - k) * (1 - k) + q) + ")"; });`),
  };
}
module.exports = { telas, montar };
