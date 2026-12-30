/* Palavra da semana (quarta, 30/12/2026): Aleluia — "louvai ao SENHOR", um chamado no plural. Dos Salmos (a primeira vez é o
   Sl 104:35) à Páscoa (Sl 113 a 118), ao hino da última ceia, ao silêncio do Novo Testamento e ao Apocalipse 19; e o fim do
   Saltério como palavra para o fim do ano. ~2 min 10, desenhado à mão. Os desenhos estão em desenhos.js; os instantes vêm do
   tempos.json, achados pelo começo da frase (T("Halelu quer")). Voz do Eleven v4 pelo voz.yml. */
const path = require("path");
const C = require("../comum.cjs");
const { verso, calv, topo, des } = C;

const telas = {
  salmo: { url: "/biblia/salmos/150/#v6", preparar: async (p) => {
    const v = p.locator('.verso[data-v="1"]'); await v.locator("p").first().click(); await p.waitForTimeout(500);
    await v.locator('.acao[data-acao="original"]').click(); await p.waitForTimeout(1200);
    await v.evaluate((e) => window.scrollTo(0, e.getBoundingClientRect().top + scrollY - 150)); await p.waitForTimeout(400);
  } },
};

function montar({ tempos, tela, cartaoFinal }) {
  const T = (ini, d = 0) => { const l = tempos.frases.find((x) => x.texto.startsWith(ini)); if (!l) throw new Error("frase não encontrada: " + ini); return +(l.ini + d).toFixed(2); };
  const fim = tempos.duracao + 1.6;
  const papel = des("papel", {}, "mix-blend-mode:multiply;opacity:.42;z-index:7");
  const letras = (s, t) => [...s].map((c, i) => `<i class="e" data-t="${(t + i * 0.09).toFixed(2)}">${c}</i>`).join("");
  const tOrdem = T("você está convocando", 0.42), tNaPrimeira = T("A primeira aleluia");
  // "Aleluia!" aparece três vezes nas frases (Sl 104:35, Ap 19:6 e Sl 150:6): pega cada uma pela ordem
  const [al1, al2, al3] = tempos.frases.filter((x) => x.texto === "Aleluia!").map((x) => x.ini);
  const vale = (p) => des("vale", Object.assign({ t0: T("E a primeira vez", -0.3), limpa: T("Os pecadores", 0.9), sol: T("Bendize", -0.5), ave: al1 - 0.1 }, p));
  const vale2 = des("vale", { t0: -20, limpa: -20, sol: -20, ave: T("Tudo quanto", -2), vida: T("Tudo quanto", -0.6), louve: T("louve ao") });
  const estNT = des("estante", { nt: 1, t0: T("Depois disso", -0.4), livro: "Apocalipse", acha: T("no Apocalipse", 0.1), some: T("a palavra some", 0.2), linha: 1,
    busca: [[T("No livro de Atos", 0.2), 4, 4, T("Nas cartas", -0.1)], [T("Nas cartas", 0.1), 5, 17, T("Ela só volta", 0.1)]] });
  const aguas = des("aguas", { sobe: T("e uma multidão", -0.6), raios: [T("com voz", 1.9), T("com voz", 2.75), al2 + 0.05], grita: al2 + 0.05 });
  const janela = des("janela", { t0: T("O ano está"), folha: T("O ano está", 0.75), dia: T("Mas eles não", -0.1) });
  const cen = (classe, ini, fim, html) => ({ classe, ini, fim, html: `${classe.startsWith("claro") ? html.replace("<!--p-->", papel) : html.replace("<!--p-->", "")}<div class="mold"></div>` });
  const centro = (px, html) => `<!--p--><div class="centro" ${topo(px)}>${html}</div>`;
  return {
    css: C.CSS + `
.s,.s *{font-variant-numeric:lining-nums!important}
.cel.larga img{left:0;width:100%}
.calv{border-radius:0 20px 20px 0} .calv.fd{background:linear-gradient(90deg,rgba(16,11,8,.82),rgba(16,11,8,.62));padding:34px 40px 34px 44px}
.palavra{font:600 236px/1 "Cormorant Garamond";color:#F4EFE4;white-space:nowrap;text-shadow:0 0 70px rgba(8,6,5,.9);letter-spacing:.005em}
.palavra i{font-style:normal;display:inline-block}
.palavra .bate,.gritao .bate{display:inline-block;color:#F2D9A6;transform-origin:50% 80%}
.gritao{font:600 230px/1 "Cormorant Garamond";color:#FFF6DF;white-space:nowrap;text-shadow:0 4px 50px rgba(40,18,4,.85);display:inline-block}
.ig{font:600 84px/1.12 "Cormorant Garamond";color:#1D1B18}.ig b{color:#8C2D23;font-weight:600}
.luz .frase,.luz .rot{text-shadow:0 0 22px #FBF0D2,0 0 40px #FBF0D2,0 0 8px #FBF0D2}
.esc .frase{text-shadow:0 2px 28px rgba(8,6,5,.95),0 0 60px rgba(8,6,5,.7)} .esc .rot,.esc .sub0{text-shadow:0 2px 18px rgba(8,6,5,.95)}
.zero{font:600 200px/1 "Cormorant Garamond";color:#8A7A64} .zero small{display:block;font:500 40px/1.4 Inter;color:rgba(244,239,228,.8);margin-top:6px}
.quatro{display:flex;gap:22px;margin-top:28px} .quatro b{font:600 44px Inter;color:#6E1F18;background:#E9C574;border-radius:14px;padding:16px 26px}
.limpo{text-shadow:0 0 8px #1d1712,0 0 12px #1d1712,0 0 16px #1d1712,0 0 22px #1d1712!important}
.duo{position:absolute;left:0;right:0;top:0;height:0}`,
    semLegenda: [13],
    cenas: [
      // 0 — você está convocando todos para louvar a Deus
      cen("escuro esc", 0, T("Aleluia são duas"), des("ordem", { t0: -1.4, tb: tOrdem }) + centro(330, `
        <p class="palavra">${letras("Aleluia", -0.75)}<span class="bate" data-t="${tOrdem}">!</span></p>
        <p class="frase e" data-t="${tOrdem - 0.45}" style="font-size:88px;margin-top:26px">é <em>um chamado</em></p>
        <p class="sub0 limpo e" data-t="${T("você está convocando", 1.3)}" style="font-size:46px;margin-top:18px">para louvar a Deus</p>`)),
      // 1 — duas palavras coladas
      cen("claro", T("Aleluia são duas"), T("Aleluia é:"), des("coladas", { t0: T("Aleluia são duas", -0.3), sep: T("Aleluia são duas", 1.5), h: T("Halelu"), y: T("E Yah"), junta: T("Aleluia é:", -0.2) }) + centro(330, `
        <p class="rot e" data-t="${T("Aleluia são duas")}">A palavra por dentro</p>
        <p class="frase e" data-t="${T("Aleluia são duas", 0.5)}" style="margin-top:26px;font-size:92px">duas palavras<br><em>hebraicas coladas</em></p>`)),
      cen("claro", T("Aleluia é:"), T("E o chamado"), des("coladas", { t0: -9, sep: T("Aleluia são duas", 1.5), h: T("Halelu"), y: T("E Yah"), junta: T("Aleluia é:", -0.2) }) + centro(330, `
        <p class="rot e" data-t="${T("Aleluia é:")}">Aleluia</p>
        <p class="frase e" data-t="${T("louvai ao SENHOR", -0.1)}" style="margin-top:26px;font-size:124px"><em>louvai<br>ao SENHOR</em></p>`)),
      // 2 — no plural
      cen("escuro esc", T("E o chamado"), T("No Antigo"), des("chamar", { t0: T("E o chamado", -0.4), viz: T("Quem diz", 1.1), chama: T("Está chamando", 0.1) }) + centro(270, `
        <p class="frase e" data-t="${T("E o chamado", 0.1)}" style="font-size:104px">no plural</p>
        <p class="sub0 e" data-t="${T("E o chamado", 0.6)}" style="font-size:46px;margin-top:20px">não é “louva”, é <b style="color:#F2D9A6">“louvai”</b></p>
        <p class="frase e" data-t="${T("Está chamando")}" style="font-size:72px;margin-top:34px">Um chama. <em>Muitos respondem.</em></p>`)),
      // 3 — só nos Salmos
      cen("escuro esc", T("No Antigo"), T("E a primeira vez"), des("estante", { t0: T("No Antigo", -0.4), livro: "Salmos", acha: T("os Salmos", -0.05) }) + centro(290, `
        <p class="rot e" data-t="${T("No Antigo")}">Antigo Testamento · 39 livros</p>
        <p class="frase e" data-t="${T("ela só aparece")}" style="margin-top:26px;font-size:92px">só num deles</p>
        <p class="frase e" data-t="${T("os Salmos")}" style="font-size:132px;margin-top:8px"><em>os Salmos</em></p>`)),
      // 4 — a primeira vez (Sl 104:35)
      cen("escuro esc", T("E a primeira vez"), T("Bendize", -0.2), vale({}) + centro(250, `
        <p class="rot e" data-t="${T("E a primeira vez")}">A primeira vez · Salmo 104:35</p>
        <p class="cit e" data-t="${T("Os pecadores")}" style="margin-top:34px;font-size:64px;text-shadow:0 2px 24px #0a0806">Os pecadores serão<br>consumidos da terra,<br><span class="e" data-t="${T("e os maus")}">e os maus não existirão mais.</span></p>`)),
      cen("claro luz", T("Bendize", -0.2), tNaPrimeira, vale({}) + centro(250, `
        <p class="cit e" data-t="${T("Bendize")}" style="font-size:66px;text-shadow:0 0 20px #FBF0D2,0 0 34px #FBF0D2">Bendize, ó minha alma,<br>ao SENHOR!</p>
        <p class="gritao" style="font-size:190px;color:#8C2D23;margin-top:14px;text-shadow:0 0 34px #FBF0D2,0 0 60px #FBF0D2"><span class="bate" data-t="${al1}" style="color:#8C2D23">Aleluia!</span></p>`)),
      cen("claro luz", tNaPrimeira, T("Na Páscoa"), vale({}) + centro(262, `
        <p class="frase e" data-t="${tNaPrimeira + 0.1}" style="font-size:74px">A primeira aleluia da Bíblia</p>
        <p class="frase e" data-t="${(tNaPrimeira + 1.6).toFixed(2)}" style="font-size:86px;margin-top:14px"><em>festeja o dia em que<br>o mal vai acabar</em></p>`)),
      // 5 — a Páscoa
      cen("escuro esc", T("Na Páscoa"), T("Agora volte"), des("pascoa", { t0: T("Na Páscoa", -0.4), canta: T("Israel cantava", 0.2), abre: T("Israel cantava", 0.7), rep: T("E ali a palavra", 0.4) }) + centro(262, `
        <p class="rot e" data-t="${T("Na Páscoa")}" style="align-self:flex-start">A noite da Páscoa</p>
        <p class="frase e" data-t="${T("Israel cantava", 0.3)}" style="font-size:92px;margin-top:20px;align-self:flex-start;text-align:left">Israel cantava<br><em>estes salmos</em></p>`)),
      // 6 — a última ceia
      cen("escuro esc", T("Agora volte"), T("saíram para", -0.1), des("mesa", { t0: T("Agora volte", -0.4), hino: T("depois de cantarem", -0.1) }) + centro(262, `
        <p class="rot e" data-t="${T("Agora volte")}">A última ceia · Mateus 26:30</p>
        <p class="cit e" data-t="${T("depois de cantarem", -0.3)}" style="font-size:70px;margin-top:30px">E depois de cantarem <span style="color:#F2D9A6">um hino</span>,</p>`)),
      cen("escuro esc", T("saíram para", -0.1), T("Se foi assim"), des("monte", { t0: T("saíram para", -0.2) }) + centro(262, `
        <p class="cit e" data-t="${T("saíram para")}" style="font-size:66px">saíram para<br>o monte das Oliveiras.</p>`)),
      // 7 — horas antes da cruz
      cen("escuro esc", T("Se foi assim"), T("A pedra", -0.35), des("cruz", { t0: T("Se foi assim"), canta: T("Jesus cantou") }) + centro(262, `
        <p class="sub0 e" data-t="${T("horas antes")}" style="font-size:52px;margin:0">horas antes da cruz</p>
        <p class="frase e" data-t="${T("Jesus cantou")}" style="font-size:116px;margin-top:18px">Jesus cantou<br><em>aleluia</em></p>`)),
      cen("claro", T("A pedra", -0.35), T("Depois disso"), des("esquina", { t0: T("A pedra", -0.3), joga: T("A pedra", 0.75), sobe: T("A pedra", 2.15), poe: T("A pedra", 3.05) }) + centro(262, `
        <p class="cit e" data-t="${T("A pedra")}" style="font-size:62px;color:#1D1B18">A pedra que os construtores<br>rejeitaram <span class="e" data-t="${T("A pedra", 2)}" style="color:#8C2D23">se tornou<br>cabeça de esquina.</span></p>
        <p class="aut e" data-t="${T("A pedra", 0.4)}" style="margin-top:20px">Salmo 118:22 · Bíblia Livre</p>`)),
      // 8 — a palavra some
      cen("escuro esc", T("Depois disso"), T("Ela só volta"), estNT + centro(262, `
        <p class="frase apaga e" data-t="${T("Depois disso")}" data-ta="${T("a palavra some", 0.3)}" style="font-size:112px"><em>aleluia</em></p>
        <div style="display:flex;gap:120px;margin-top:22px">
          <p class="zero e" data-t="${T("nenhuma aleluia", -0.1)}" style="font-size:130px">0<small>em Atos</small></p>
          <p class="zero e" data-t="${T("nenhuma.", -0.1)}" style="font-size:130px">0<small>nas cartas de Paulo</small></p></div>`)),
      cen("escuro esc", T("Ela só volta"), T("E volta como"), estNT + centro(280, `
        <p class="frase e" data-t="${T("no Apocalipse")}" style="font-size:124px"><em>Apocalipse 19</em></p>
        <div class="quatro">${[1, 3, 4, 6].map((v, i) => `<b class="e" data-t="${(T("quatro vezes", 0.1) + i * 0.22).toFixed(2)}">19:${v}</b>`).join("")}</div>`)),
      // 9 — a voz de muitas águas
      cen("escuro esc", T("E volta como"), al2 - 0.05, aguas + centro(290, `
        <p class="frase e" data-t="${T("O mal foi")}" style="font-size:80px">O mal foi julgado.</p>
        <p class="cit e" data-t="${T("e uma multidão")}" style="font-size:58px;margin-top:26px;text-shadow:0 2px 24px #0a0806">“…como a voz de uma grande multidão, <span class="e" data-t="${T("com voz")}">e como a voz de muitas águas, <span class="e" data-t="${T("com voz", 1.7)}">e como a voz de fortes trovões…”</span></span></p>`)),
      cen("escuro esc", al2 - 0.05, T("O livro dos"), aguas + centro(330, `
        <p class="gritao"><span class="bate" data-t="${al2}" style="color:#FFF6DF">Aleluia!</span></p>
        <p class="frase e" data-t="${T("Porque o Senhor")}" style="font-size:78px;margin-top:28px">Porque o Senhor Deus<br>Todo-Poderoso <em>reina!</em></p>
        <p class="aut e" data-t="${T("Porque o Senhor", 0.6)}" style="margin-top:26px;color:#FFF6DF;text-shadow:0 0 12px #3a1c08,0 0 26px #3a1c08,0 2px 6px #3a1c08">Apocalipse 19:6 · Bíblia Livre</p>`)),
      // 10 — os Salmos por dentro
      cen("claro", T("O livro dos"), T("Os cinco"), des("salterio", { t0: T("O livro dos"), choro: T("O livro dos", 1.35), medo: T("medo e", -0.05), per: T("medo e", 0.75), vira: T("Mas repare") }) + centro(262, `
        <p class="rot e" data-t="${T("O livro dos")}">O livro dos Salmos</p>
        <p class="frase e" data-t="${T("Mas repare")}" style="font-size:88px;margin-top:22px">Repare <em>como ele acaba</em></p>`)),
      cen("claro", T("Os cinco"), T("E o último"), des("cinco", { t0: T("Os cinco"), ini: T("Os cinco", 1.5), fim: T("Os cinco", 2.45) }) + centro(290, `
        <p class="rot e" data-t="${T("Os cinco")}">Os cinco últimos salmos</p>
        <p class="frase e" data-t="${T("Os cinco", 1.3)}" style="font-size:88px;margin-top:24px">começam e terminam<br><em>com aleluia</em></p>`)),
      // 11 — tudo quanto tem fôlego
      cen("claro luz", T("E o último"), T("Calvino diz"), vale2 + centro(250, `
        <p class="rot e" data-t="${T("E o último")}">Salmo 150:6 · o último verso</p>
        <p class="cit e" data-t="${T("Tudo quanto")}" style="font-size:72px;margin-top:22px;text-shadow:0 0 20px #FBF0D2,0 0 34px #FBF0D2">Tudo quanto tem fôlego,<br><span class="e" data-t="${T("louve ao")}">louve ao SENHOR!</span></p>
        <p class="gritao" style="font-size:180px;margin-top:4px;text-shadow:0 0 34px #FBF0D2,0 0 60px #FBF0D2"><span class="bate" data-t="${al3}" style="color:#8C2D23">Aleluia!</span></p>`)),
      // 12 — Calvino
      cen("escuro esc", T("Calvino diz"), T("O ano está"), des("ceu", { t0: T("Calvino diz", -0.3), sobe: T("Calvino diz", 0.9), canta: T("cantemos com") }) + centro(262, `
        ${calv(`…até que, recolhidos ao reino dos céus, <i class="e" data-t="${T("cantemos com")}">cantemos com os anjos eleitos <b style="color:#F2D9A6;font-weight:400">um eterno aleluia.</b>”</i>`, "Calvino, sobre o Salmo 150:6", T("recolhidos", -0.7), "margin-top:0;text-shadow:0 2px 22px rgba(8,6,5,.9)").replace("”</p>", "</p>").replace("calv e", "calv fd e")}`)),
      // 13 — o fim do ano
      cen("escuro esc", T("O ano está"), T("Mas eles não", 0.5), janela + centro(270, `
        <p class="frase e" data-t="${T("O ano está")}" style="font-size:84px">O ano está acabando.</p>
        <p class="sub0 e" data-t="${T("Talvez o seu")}" style="font-size:46px;margin-top:22px">Talvez com mais lágrimas do que festa.<br><span class="e" data-t="${T("Os Salmos também")}" style="color:#F2D9A6">Os Salmos também têm.</span></p>`)),
      cen("claro luz", T("Mas eles não", 0.5), T("No Sola,"), janela + centro(262, `
        <p class="frase e" data-t="${T("Mas eles não", 0.55)}" style="font-size:68px;white-space:nowrap">Mas não terminam em lágrimas.</p>
        <p class="frase e" data-t="${T("E a história")}" style="font-size:64px;margin-top:12px"><em>A história do povo de Deus<br>também não.</em></p>`)),
      // no Sola
      cen("claro", T("No Sola,"), T("Acesse"), centro(230, `
        <p class="rot e" data-t="${T("No Sola,")}">No Sola</p>
        <p class="frase e" data-t="${T("abra o Salmo")}" style="font-size:72px;margin-top:16px">Salmo 150 <em>com o original</em></p>
        <div class="cel larga e" data-t="${T("abra o Salmo", 0.2)}" style="top:450px;width:640px;height:950px"><div><img src="${tela("salmo")}"></div></div>`)),
      { classe: "verm", ini: T("Acesse"), fim, html: cartaoFinal(T("Acesse"), T("É gratuito"), T("Sola Scriptura")) },
    ],
    efeitos: [
      { t: tOrdem - 0.05, tipo: "baque", vol: 0.55 }, { t: T("Aleluia são duas", 1.5), tipo: "pagina", vol: 0.4 }, { t: T("Aleluia é:", 0.28), tipo: "carimbo", vol: 0.45 }, { t: T("Aleluia é:", 0.35), tipo: "brilho", vol: 0.34 },
      { t: T("Está chamando", 0.2), tipo: "brilho", vol: 0.34 }, { t: T("os Salmos", -0.1), tipo: "madeira", vol: 0.35 }, { t: T("os Salmos"), tipo: "brilho", vol: 0.34 },
      { t: T("Os pecadores", 0.2), tipo: "vento", vol: 0.4 }, { t: al1 - 0.1, tipo: "brilho", vol: 0.45 }, { t: T("Israel cantava", 0.7), tipo: "pagina", vol: 0.4 },
      { t: T("saíram para"), tipo: "vento", vol: 0.26 }, { t: T("Jesus cantou"), tipo: "brilho", vol: 0.42 },
      { t: T("A pedra", 1.65), tipo: "baque", vol: 0.55 }, { t: T("A pedra", 2.15), tipo: "pedra", vol: 0.4 }, { t: T("A pedra", 3.55), tipo: "baque", vol: 0.7 }, { t: T("A pedra", 3.6), tipo: "brilho", vol: 0.4 },
      { t: T("no Apocalipse", 0.1), tipo: "brilho", vol: 0.42 },
      { t: T("O mal foi", 0.4), tipo: "mar", vol: 0.7 }, { t: T("com voz", 1.9), tipo: "trovao", vol: 0.8 }, { t: al2, tipo: "trovao", vol: 0.8 }, { t: al2, tipo: "brilho", vol: 0.5 },
      { t: T("medo e"), tipo: "trovao", vol: 0.3 }, { t: T("Mas repare", 0.6), tipo: "brilho", vol: 0.3 }, { t: al3, tipo: "brilho", vol: 0.45 }, { t: T("cantemos com"), tipo: "brilho", vol: 0.4 },
      { t: T("O ano está", -0.4), tipo: "chuva", vol: 0.5 }, { t: T("O ano está", 0.75), tipo: "pagina", vol: 0.45 }, { t: T("Mas eles não", 0.6), tipo: "brilho", vol: 0.4 },
    ],
    dados: {},
    scripts: [...C.motorDesenho("paper"), { path: path.join(__dirname, "..", "tracos.js") }, { path: path.join(__dirname, "desenhos.js") }],
    // .bate: a palavra que chega batendo, no instante da voz
    atualizar: C.atualizar(`document.querySelectorAll(".bate[data-t]").forEach((x) => { const v = t - +x.dataset.t, k = Math.max(0, Math.min(1, v / .15)), q = v > .15 ? Math.exp(-(v - .15) * 7) * Math.sin((v - .15) * 30) * .05 : 0; x.style.opacity = k; x.style.transform = "scale(" + (1 + 1.6 * (1 - k) * (1 - k) + q) + ")"; });`),
  };
}
module.exports = { telas, montar };
