/* Ouvir (dez/2026): lê em voz alta o capítulo da Bíblia (no app) e os textos das páginas avulsas (confissões, catecismos,
   credos, Pais da Igreja, leituras clássicas e leituras em família), com a voz do próprio navegador (Web Speech API,
   speechSynthesis). Custo zero: nada de servidor nem de arquivos de áudio. Algumas vozes do navegador (as "Google" do
   Chrome, as "Natural" do Edge) funcionam pela internet: o texto lido vai para quem fornece a voz (a página de
   privacidade explica).

   O app chama window.SolaOuvir.tocar(itens, opcoes) com os versículos; nas páginas avulsas (main.lex, sem o #leitor do
   app), este arquivo acha sozinho os textos e põe o botão "Ouvir" debaixo do título. Desde dez/2026 as páginas avulsas
   também têm a voz gravada do Sola (gerada no repositório sola-audio, como a da Bíblia): veja paginaGravada() no fim. A barra de controle (voltar,
   pausar, avançar, velocidade, voz, fechar) é a mesma nos dois lugares e traz o próprio CSS, com as cores do site.

   A velocidade e a voz escolhidas no meio da leitura valem a partir do próximo trecho (a fala em curso não muda de
   velocidade, e recomeçá-la fazia a pessoa ouvir o versículo de novo).

   Cuidados com os navegadores: o texto vai em trechos curtos (o Chrome corta falas longas depois de ~15 s), "pausar"
   cancela e "continuar" recomeça o trecho (o pause() falha no Android), e a fala só começa num toque (o Chrome e o
   Safari exigem um gesto da pessoa); por isso, na página seguinte, a barra aparece parada, esperando o toque. Sem
   lookbehind nem sintaxe nova: o iOS antigo precisa entender este arquivo. */
(function(){
  "use strict";
  var S = window.speechSynthesis;
  if(!S || typeof window.SpeechSynthesisUtterance === "undefined"){ window.SolaOuvir = null; return; }

  var TXT = {
    pt: { ouvir: "Ouvir", pausar: "Pausar", continuar: "Ouvir", voltar: "Trecho anterior", avancar: "Próximo trecho",
          fechar: "Parar e fechar", vel: "Velocidade da voz", voz: "Voz", ouvindo: "Ouvindo", pausado: "Pausado",
          fim: "Fim da leitura", seguir: "Continuar:", semVoz: "Sem voz em português neste aparelho; o navegador usa a que tiver.",
          versiculo: "versículo", versiculos: "versículos", a: "a", paragrafo: "parágrafo", rotulo: "Ouvir o texto",
          ajustes: "Velocidade, volume e voz", velRot: "Velocidade", volRot: "Volume", vozRot: "Voz", padrao: "a do aparelho",
          dicaIos: "Para uma voz mais natural no iPhone: Ajustes › Acessibilidade › Leitura e Fala › Vozes › Português e baixe uma versão aprimorada (como a Luciana ou o Felipe). Depois, feche e abra o Safari e escolha a voz aqui.",
          dicaOutros: "Para uma voz mais natural, instale uma voz em português de alta qualidade nas configurações de fala do aparelho. No computador, o navegador Edge tem as vozes “Natural”, as melhores.",
          vozSola: "Sola (voz gravada)", carregando: "Carregando o áudio…", dicaSola: "A voz gravada do Sola toca mesmo com o celular no silencioso e com a tela bloqueada. Prefere a voz do aparelho? Escolha acima." },
    en: { ouvir: "Listen", pausar: "Pause", continuar: "Listen", voltar: "Previous", avancar: "Next",
          fechar: "Stop and close", vel: "Speech rate", voz: "Voice", ouvindo: "Listening", pausado: "Paused",
          fim: "End of reading", seguir: "Continue:", semVoz: "No English voice on this device; the browser uses what it has.",
          versiculo: "verse", versiculos: "verses", a: "to", paragrafo: "paragraph", rotulo: "Listen to the text",
          ajustes: "Speed, volume and voice", velRot: "Speed", volRot: "Volume", vozRot: "Voice", padrao: "device default",
          dicaIos: "For a more natural voice on iPhone: Settings › Accessibility › Read & Speak (Spoken Content on older versions) › Voices › English and download an Enhanced version. Then reopen Safari and pick it here.",
          dicaOutros: "For a more natural voice, install a high-quality voice in your device’s speech settings. On a computer, the Edge browser has the “Natural” voices, the best ones.",
          vozSola: "Sola (recorded voice)", carregando: "Loading audio…", dicaSola: "Sola’s recorded voice plays even with the phone on silent and the screen locked. Prefer the device voice? Choose it above." },
    es: { ouvir: "Escuchar", pausar: "Pausar", continuar: "Escuchar", voltar: "Anterior", avancar: "Siguiente",
          fechar: "Detener y cerrar", vel: "Velocidad de la voz", voz: "Voz", ouvindo: "Escuchando", pausado: "En pausa",
          fim: "Fin de la lectura", seguir: "Continuar:", semVoz: "No hay voz en español en este aparato; el navegador usa la que tenga.",
          versiculo: "versículo", versiculos: "versículos", a: "a", paragrafo: "párrafo", rotulo: "Escuchar el texto",
          ajustes: "Velocidad, volumen y voz", velRot: "Velocidad", volRot: "Volumen", vozRot: "Voz", padrao: "la del aparato",
          dicaIos: "Para una voz más natural en el iPhone: Ajustes › Accesibilidad › Leer y hablar (Contenido leído en versiones anteriores) › Voces › Español y descarga una versión mejorada. Después, vuelve a abrir Safari y elígela aquí.",
          dicaOutros: "Para una voz más natural, instala una voz en español de alta calidad en los ajustes de voz del aparato. En la computadora, el navegador Edge tiene las voces “Natural”, las mejores.",
          vozSola: "Sola (voz grabada)", carregando: "Cargando el audio…", dicaSola: "La voz grabada de Sola suena incluso con el teléfono en silencio y la pantalla bloqueada. ¿Prefieres la voz del aparato? Elígela arriba." }
  };
  var VELOCIDADES = [0.8, 1, 1.15, 1.3, 1.5];
  var ICO = {
    tocar: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>',
    pausar: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" fill="currentColor"/></svg>',
    voltar: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5h2v14H6zM19 5.5v13L9.5 12z" fill="currentColor"/></svg>',
    avancar: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16 5h2v14h-2zM5 5.5v13l9.5-6.5z" fill="currentColor"/></svg>',
    fechar: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.4 5 5 6.4 10.6 12 5 17.6 6.4 19l5.6-5.6 5.6 5.6 1.4-1.4-5.6-5.6L19 6.4 17.6 5 12 10.6z" fill="currentColor"/></svg>',
    ajustes: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h9M17 7h3M4 17h3M11 17h9" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/><circle cx="15" cy="7" r="2.2" stroke="currentColor" stroke-width="2" fill="none"/><circle cx="9" cy="17" r="2.2" stroke="currentColor" stroke-width="2" fill="none"/></svg>',
    som: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9zm11.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4zM13 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z" fill="currentColor"/></svg>'
  };
  var CSS =
    ".ouvir-botao{display:inline-flex;align-items:center;gap:.4rem;border:1px solid var(--fio,var(--borda,#ccc));border-radius:999px;" +
    "padding:.32rem .85rem;cursor:pointer;font:700 .7rem var(--ui,system-ui,sans-serif);letter-spacing:.08em;text-transform:uppercase;" +
    "color:var(--tinta,#222);background:var(--painel,#fff);min-height:2rem}" +
    ".ouvir-botao svg{width:1rem;height:1rem;color:var(--rubrica,#8C2D23)}" +
    ".ouvir-botao:hover{border-color:var(--rubrica,#8C2D23);color:var(--rubrica,#8C2D23)}" +
    ".ouvir-botao.ativo{background:var(--tinta,#1D1B18);color:var(--papel,#FAF7F0);border-color:var(--tinta,#1D1B18)}.ouvir-botao.ativo svg{color:inherit}" +
    ".ouvir-linha{margin:.6rem 0 1rem}" +
    ".ouvir-barra{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(1rem + env(safe-area-inset-bottom));z-index:60;" +
    "display:flex;align-items:center;gap:.25rem;width:min(36rem,calc(100% - 1.5rem));padding:.4rem .45rem .4rem .5rem;" +
    "background:var(--tinta,#1D1B18);color:var(--papel,#FAF7F0);border-radius:999px;box-shadow:0 10px 30px rgba(0,0,0,.28);" +
    "font:500 .8rem var(--ui,system-ui,sans-serif)}" +
    ".ouvir-barra button,.ouvir-barra select{border:0;background:none;color:inherit;cursor:pointer;font:inherit;min-height:2.4rem;" +
    "min-width:2.4rem;border-radius:999px;display:inline-flex;align-items:center;justify-content:center;padding:0}" +
    ".ouvir-barra button:hover,.ouvir-barra select:hover{background:rgba(255,255,255,.12)}" +
    ".ouvir-barra svg{width:1.15rem;height:1.15rem}" +
    ".ouvir-barra .ouvir-tocar{background:var(--rubrica-cheia,var(--rubrica,#8C2D23));color:#fff;min-width:2.6rem;min-height:2.6rem}" +
    ".ouvir-barra .ouvir-tocar:hover{background:var(--rubrica-cheia,var(--rubrica,#8C2D23));filter:brightness(1.1)}" +
    ".ouvir-rot{flex:1;min-width:0;display:flex;flex-direction:column;line-height:1.2;padding:0 .35rem}" +
    ".ouvir-rot small{font-size:.62rem;letter-spacing:.1em;text-transform:uppercase;opacity:.7}" +
    ".ouvir-rot b{font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
    ".ouvir-rot button{min-height:0;min-width:0;justify-content:flex-start;font-weight:700;color:var(--ouro-noite,#E3C27F);" +
    "text-decoration:underline;text-underline-offset:.15em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}" +
    ".ouvir-ajustes{display:none;position:absolute;left:0;right:0;bottom:calc(100% + .55rem);background:var(--papel,#FAF7F0);" +
    "color:var(--tinta,#1D1B18);border:1px solid var(--borda,#DDD5C4);border-radius:18px;padding:.85rem 1rem 1rem;" +
    "box-shadow:0 14px 34px rgba(0,0,0,.22);font:500 .82rem/1.45 var(--ui,system-ui,sans-serif)}" +
    ".ouvir-barra.com-ajustes .ouvir-ajustes{display:block}" +
    ".ouvir-ajustes b{display:block;font-size:.64rem;letter-spacing:.12em;text-transform:uppercase;color:var(--rubrica,#8C2D23);margin:.2rem 0 .4rem}" +
    ".ouvir-ajustes .ouvir-chips{display:flex;flex-wrap:wrap;gap:.35rem;margin-bottom:.7rem}" +
    ".ouvir-barra .ouvir-ajustes .ouvir-chips button{min-height:2.2rem;min-width:3.1rem;padding:0 .7rem;border:1px solid var(--borda,#DDD5C4);" +
    "background:var(--painel,#fff);color:var(--tinta,#1D1B18);font-weight:700}" +
    ".ouvir-barra .ouvir-ajustes .ouvir-chips button.ativo{background:var(--tinta,#1D1B18);color:var(--papel,#FAF7F0);border-color:var(--tinta,#1D1B18)}" +
    ".ouvir-ajustes select{width:100%;min-height:2.5rem;border:1px solid var(--borda,#DDD5C4);border-radius:10px;padding:0 .6rem;" +
    "background:var(--painel,#fff);color:var(--tinta,#1D1B18);font:inherit;margin-bottom:.65rem}" +
    ".ouvir-ajustes .ouvir-vol{width:100%;margin:0 0 .75rem;accent-color:var(--rubrica,#8C2D23);cursor:pointer}" +
    ".ouvir-ajustes p{margin:0;color:var(--tinta-2,#454038);font-size:.78rem}" +
    ".ouvindo{background:color-mix(in srgb,var(--ouro-vivo,#C9A55A) 22%,transparent)!important;border-radius:.3rem;" +
    "box-shadow:0 0 0 .3rem color-mix(in srgb,var(--ouro-vivo,#C9A55A) 22%,transparent)}" +
    "body.ouvir-aberto{padding-bottom:4.5rem}" +
    "@media (max-width:759px){.ouvir-barra{bottom:calc(4.6rem + env(safe-area-inset-bottom))}" +
    "body.ouvir-aberto{padding-bottom:9rem}body.ouvir-aberto .rodape-nav{display:none}}";

  var e = { itens: [], partes: [], i: 0, tocando: false, op: {}, ger: 0, erros: 0, barra: null, el: null, u: null, botao: null, mudo: null,
            modo: "voz", player: null, parte: 0 };
  var EH_IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  // vozes de brincadeira que o iPhone e o Mac trazem (e as falam em português): ficam fora da lista
  var VOZES_FORA = /^(Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Eddy|Flo|Fred|Good News|Grandma|Grandpa|Jester|Junior|Kathy|Organ|Ralph|Reed|Rocko|Sandy|Shelley|Superstar|Trinoids|Whisper|Wobble|Zarvox|Vovó|Vovô)\b/i;

  /* o silencioso do iPhone cala a voz do Safari: um áudio mudo tocando junto (e a sessão de áudio em "playback", no
     Safari 17+) faz a página falar como um player de mídia, que ignora a chave do silencioso. Só no iPhone/iPad, e
     sempre dentro de um toque (o Safari só deixa tocar áudio assim) */
  var URL_MUDO = null;
  function urlMudo(){
    if(URL_MUDO) return URL_MUDO;
    var n = 8000, b = new Uint8Array(44 + n), dv = new DataView(b.buffer);
    function txt(o, t){ for(var k = 0; k < t.length; k++) b[o + k] = t.charCodeAt(k); }
    txt(0, "RIFF"); dv.setUint32(4, 36 + n, true); txt(8, "WAVE"); txt(12, "fmt "); dv.setUint32(16, 16, true);
    dv.setUint16(20, 1, true); dv.setUint16(22, 1, true); dv.setUint32(24, 8000, true); dv.setUint32(28, 8000, true);
    dv.setUint16(32, 1, true); dv.setUint16(34, 8, true); txt(36, "data"); dv.setUint32(40, n, true);
    for(var k = 44; k < b.length; k++) b[k] = 128;                       // 1 s de silêncio (8 bits, 8 kHz)
    return (URL_MUDO = URL.createObjectURL(new Blob([b], { type: "audio/wav" })));
  }
  function audioMudo(){
    if(e.mudo) return e.mudo;
    var a = new Audio(urlMudo());
    a.loop = true; a.setAttribute("playsinline", ""); a.setAttribute("aria-hidden", "true");
    return (e.mudo = a);
  }
  function liberarSom(){
    try{ if(navigator.audioSession) navigator.audioSession.type = "playback"; }catch(x){}
    if(!EH_IOS) return;
    try{ var p = audioMudo().play(); if(p && p.catch) p.catch(function(){}); }catch(x){}
  }
  function soltarSom(){ if(e.mudo) try{ e.mudo.pause(); }catch(x){} }

  function lerLS(k, padrao){ try{ var v = localStorage.getItem(k); return v === null ? padrao : JSON.parse(v); }catch(x){ return padrao; } }
  function gravarLS(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(x){} }
  function idioma(){ var l = (e.op.lang || document.documentElement.lang || "pt").slice(0, 2); return TXT[l] ? l : "pt"; }
  function T(){ return TXT[idioma()]; }

  /* o texto como se fala: "João 3:16-18" -> "João 3, versículos 16 a 18"; "§ 4" -> "parágrafo 4"; sem os [n] */
  function falado(t){
    var w = T();
    return String(t).replace(/\[\d+\]/g, "").replace(/§\s*/g, w.paragrafo + " ")
      .replace(/(\d+):(\d+)(?:\s*[-–]\s*(\d+))?/g, function(m, c, v, v2){
        return c + ", " + (v2 ? w.versiculos + " " + v + " " + w.a + " " + v2 : w.versiculo + " " + v);
      }).replace(/\s+/g, " ").trim();
  }
  /* trechos de até ~220 letras, cortados no fim da frase (ou da oração, quando a frase é longa demais) */
  function trechos(t){
    var frases = t.match(/[^.!?;:]+[.!?;:]*["”’»)]*\s*/g) || [t], saida = [], atual = "";
    frases.forEach(function(f){
      while(f.length > 260){
        var corte = f.lastIndexOf(", ", 220); if(corte < 80) corte = f.lastIndexOf(" ", 220); if(corte < 40) corte = 220;
        if(atual){ saida.push(atual); atual = ""; }
        saida.push(f.slice(0, corte + 1)); f = f.slice(corte + 1);
      }
      if((atual + f).length > 220 && atual){ saida.push(atual); atual = ""; }
      atual += f;
    });
    if(atual.trim()) saida.push(atual);
    return saida.map(function(s){ return s.trim(); }).filter(Boolean);
  }

  function vozes(){
    var pref = (e.op.lang || "pt-BR").toLowerCase(), base = pref.slice(0, 2);
    return S.getVoices().filter(function(v){
        return (v.lang || "").toLowerCase().replace("_", "-").slice(0, 2) === base && !VOZES_FORA.test(v.name || "");
      }).map(function(v){
        var n = v.name || "", lang = (v.lang || "").toLowerCase().replace("_", "-"), p = 0;
        if(lang === pref) p += 4;
        if(/natural|neural|online|premium|enhanced|aprimorad|melhorad/i.test(n + " " + (v.voiceURI || ""))) p += 5;
        if(/google/i.test(n)) p += 2;
        if(/luciana|francisca|thalita|antonio|daniel|felipe|samantha|monica|paulina|jorge/i.test(n)) p += 1;
        return { v: v, p: p };
      }).sort(function(a, b){ return b.p - a.p; }).map(function(x){ return x.v; });
  }
  function vozEscolhida(){
    var lista = vozes(), nome = lerLS("logos_voz_" + idioma(), "");
    for(var k = 0; k < lista.length; k++) if(lista[k].name === nome) return lista[k];
    return lista[0] || null;
  }
  function velocidade(){ var v = +lerLS("logos_voz_vel", 1); return VELOCIDADES.indexOf(v) >= 0 ? v : 1; }
  // volume (dez/2026, pedido do mantenedor: no computador não havia como baixar o som). No iPhone o Safari ignora o volume
  // da página (só os botões do aparelho), então o controle não aparece lá
  function volume(){ var v = +lerLS("logos_voz_volume", 1); return v >= 0 && v <= 1 ? v : 1; }

  function estilo(){
    if(document.getElementById("ouvirEstilo")) return;
    var s = document.createElement("style"); s.id = "ouvirEstilo"; s.textContent = CSS; document.head.appendChild(s);
  }
  function montarBarra(){
    estilo();
    if(e.barra) return e.barra;
    var b = document.createElement("div");
    b.className = "ouvir-barra"; b.setAttribute("role", "region");
    b.innerHTML = '<button type="button" data-o="voltar"></button><button type="button" class="ouvir-tocar" data-o="tocar"></button>' +
      '<button type="button" data-o="avancar"></button><span class="ouvir-rot" aria-live="polite"><small></small><b></b></span>' +
      '<button type="button" data-o="ajustes"></button><button type="button" data-o="fechar"></button>' +
      '<div class="ouvir-ajustes"><b></b><div class="ouvir-chips"></div>' +
      (EH_IOS ? "" : '<b class="ouvir-vol-rot"></b><input type="range" class="ouvir-vol" min="0" max="100" step="5">') +
      '<b class="ouvir-voz-rot"></b><select></select><p></p></div>';
    b.addEventListener("click", function(ev){
      var alvo = ev.target.closest ? ev.target.closest("button") : null;
      if(!alvo) return;
      var o = alvo.getAttribute("data-o");
      if(o === "tocar") e.tocando ? pausar() : continuar();
      else if(o === "voltar") pular(-1);
      else if(o === "avancar") pular(1);
      else if(o === "vel"){
        gravarLS("logos_voz_vel", +alvo.getAttribute("data-v")); atualizarBarra();   // vale do próximo trecho em diante: sem repetir
        if(e.modo === "audio" && e.player) e.player.playbackRate = velocidade();       // no áudio gravado, na hora
      } else if(o === "ajustes"){ b.classList.toggle("com-ajustes"); alvo.setAttribute("aria-expanded", b.classList.contains("com-ajustes")); }
      else if(o === "fechar") parar();
      else if(o === "seguir" && e.op.seguir){ liberarSom(); e.op.seguir.acao(); }
    });
    var vol = b.querySelector(".ouvir-vol");
    if(vol){
      vol.value = Math.round(volume() * 100);
      vol.addEventListener("input", function(){
        gravarLS("logos_voz_volume", +vol.value / 100);
        if(e.player) e.player.volume = volume();          // na voz gravada, na hora; na do aparelho, do próximo trecho
        b.querySelector(".ouvir-vol-rot").textContent = T().volRot + " · " + vol.value + "%";
      });
    }
    b.querySelector("select").addEventListener("change", function(ev){
      var v = ev.target.value;
      if(v === "__sola__"){ gravarLS("logos_voz_sola", true); if(e.modo !== "audio") trocarModo(); return; }
      gravarLS("logos_voz_" + idioma(), v);                 // a voz nova entra no próximo trecho, sem repetir o atual
      if(e.modo === "audio"){ gravarLS("logos_voz_sola", false); trocarModo(); }
    });
    document.body.appendChild(b);
    e.barra = b;
    return b;
  }
  function preencherVozes(){
    if(!e.barra) return;
    var sel = e.barra.querySelector("select"), lista = vozes(), atual = vozEscolhida();
    sel.innerHTML = lista.map(function(v){
      return '<option value="' + v.name.replace(/"/g, "&quot;") + '"' + (atual && v.name === atual.name ? " selected" : "") + ">" +
        v.name.replace(/</g, "&lt;").replace(/^(Microsoft|Google)\s+/, "").replace(/\s*Online \(Natural\)/, " ✦").replace(/\s*-\s*(Portuguese|Português|English|Spanish|Español).*$/i, "") + "</option>";
    }).join("");
    if(!lista.length) sel.innerHTML = "<option>" + T().padrao + "</option>";
    if(temAudio()) sel.innerHTML = '<option value="__sola__"' + (e.modo === "audio" ? " selected" : "") + ">" + T().vozSola + "</option>" +
      sel.innerHTML.replace(/ selected/g, e.modo === "audio" ? "" : " selected");
    sel.title = T().voz; sel.setAttribute("aria-label", T().voz);
  }
  function atualizarBarra(fim){
    var b = montarBarra(), w = T(), it = e.itens[e.partes[e.i] ? e.partes[e.i].item : e.itens.length - 1];
    b.setAttribute("aria-label", w.rotulo);
    b.querySelector('[data-o="voltar"]').innerHTML = ICO.voltar;
    b.querySelector('[data-o="voltar"]').title = w.voltar; b.querySelector('[data-o="voltar"]').setAttribute("aria-label", w.voltar);
    b.querySelector('[data-o="avancar"]').innerHTML = ICO.avancar;
    b.querySelector('[data-o="avancar"]').title = w.avancar; b.querySelector('[data-o="avancar"]').setAttribute("aria-label", w.avancar);
    var tb = b.querySelector('[data-o="tocar"]');
    tb.innerHTML = e.tocando ? ICO.pausar : ICO.tocar; tb.title = e.tocando ? w.pausar : w.continuar; tb.setAttribute("aria-label", tb.title);
    var fc = b.querySelector('[data-o="fechar"]');
    fc.innerHTML = ICO.fechar; fc.title = w.fechar; fc.setAttribute("aria-label", w.fechar);
    var aj = b.querySelector('[data-o="ajustes"]');
    aj.innerHTML = ICO.ajustes; aj.title = w.ajustes; aj.setAttribute("aria-label", w.ajustes);
    var pa = b.querySelector(".ouvir-ajustes");
    pa.querySelector("b").textContent = w.velRot; pa.querySelector(".ouvir-voz-rot").textContent = w.vozRot;
    if(pa.querySelector(".ouvir-vol")){
      pa.querySelector(".ouvir-vol-rot").textContent = w.volRot + " · " + Math.round(volume() * 100) + "%";
      pa.querySelector(".ouvir-vol").setAttribute("aria-label", w.volRot);
    }
    pa.querySelector(".ouvir-chips").innerHTML = VELOCIDADES.map(function(v){
      return '<button type="button" data-o="vel" data-v="' + v + '"' + (v === velocidade() ? ' class="ativo" aria-pressed="true"' : ' aria-pressed="false"') +
        ">" + String(v).replace(".", idioma() === "en" ? "." : ",") + "×</button>";
    }).join("");
    pa.querySelector("p").textContent = e.modo === "audio" ? w.dicaSola : EH_IOS ? w.dicaIos : w.dicaOutros;
    var rot = b.querySelector(".ouvir-rot");
    if(fim){
      rot.querySelector("small").textContent = w.fim;
      rot.querySelector("b").innerHTML = e.op.seguir ? '<button type="button" data-o="seguir">' + w.seguir + " " +
        String(e.op.seguir.rotulo).replace(/</g, "&lt;") + " ›</button>" : (e.op.titulo || "").replace(/</g, "&lt;");
    } else {
      rot.querySelector("small").textContent = e.aviso || (e.tocando ? w.ouvindo : w.pausado);
      rot.querySelector("b").textContent = it ? (it.rot || e.op.titulo || "") : (e.op.titulo || "");
    }
    preencherVozes();
    document.body.classList.add("ouvir-aberto");
    if(e.botao){ e.botao.setAttribute("aria-pressed", "true"); e.botao.classList.add("ativo"); }
  }

  function marcar(item){
    var el = item && item.el;
    if(e.el && e.el !== el) e.el.classList.remove("ouvindo");
    e.el = el || null;
    if(!el || !el.isConnected) return;
    el.classList.add("ouvindo");
    var r = el.getBoundingClientRect(), alto = window.innerHeight || 600;
    if(r.top < 70 || r.bottom > alto - 150){
      var calmo = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollIntoView({ block: "center", behavior: calmo ? "auto" : "smooth" });
    }
  }

  function falar(){
    var p = e.partes[e.i];
    if(!p){ terminar(); return; }
    if(e.modo === "audio"){ tocarAudio(p); return; }
    var ger = ++e.ger, u = new SpeechSynthesisUtterance(p.t), voz = vozEscolhida();
    u.lang = voz ? voz.lang : (e.op.lang || "pt-BR");
    if(voz) u.voice = voz;
    u.rate = velocidade(); u.volume = volume();
    u.onend = function(){
      if(ger !== e.ger || !e.tocando) return;
      e.erros = 0; e.i++;
      if(e.i >= e.partes.length) terminar(); else { atualizarBarra(); marcar(e.itens[e.partes[e.i].item]); falar(); }
    };
    u.onerror = function(ev){
      if(ger !== e.ger || !e.tocando) return;
      if(ev && (ev.error === "interrupted" || ev.error === "canceled")) return;
      if(++e.erros >= 3){ e.tocando = false; atualizarBarra(); return; }      // a voz não funciona: para, sem girar em falso
      e.i++; if(e.i >= e.partes.length) terminar(); else falar();
    };
    e.u = u;                                         // guardado: o Chrome perde o onend de uma fala sem referência
    marcar(e.itens[p.item]);
    S.speak(u);
  }
  function recomecar(){
    if(e.modo === "audio"){
      try{ if(navigator.audioSession) navigator.audioSession.type = "playback"; }catch(x){}
      e.tocando = true; atualizarBarra(); falar();     // sem esperar: o Safari só deixa tocar dentro do toque
      return;
    }
    liberarSom();
    e.ger++; S.cancel(); e.tocando = true; atualizarBarra();
    setTimeout(falar, 80);                           // logo depois do cancel, o Chrome às vezes engole a fala nova
  }
  function continuar(){
    if(e.i >= e.partes.length) e.i = 0;
    recomecar();
  }
  function pausar(){ e.tocando = false; e.ger++; e.aviso = ""; S.cancel(); soltarSom(); if(e.player) e.player.pause(); atualizarBarra(); }
  function pular(d){
    if(!e.partes.length) return;
    var atual = e.partes[Math.min(e.i, e.partes.length - 1)].item, alvo = Math.max(0, Math.min(e.itens.length - 1, atual + d)), k;
    if(d > 0){ for(k = 0; k < e.partes.length; k++) if(e.partes[k].item >= alvo){ e.i = k; break; } }
    else for(k = e.partes.length - 1; k >= 0; k--) if(e.partes[k].item <= alvo){ e.i = k; break; }
    if(e.tocando) recomecar(); else { if(e.modo === "audio") irAudio(e.partes[e.i].t0); atualizarBarra(); marcar(e.itens[e.partes[e.i].item]); }
  }
  function terminar(){
    e.tocando = false; e.i = e.partes.length; soltarSom();
    if(e.el) e.el.classList.remove("ouvindo");
    atualizarBarra(true);
    if(e.op.aoFim) e.op.aoFim();
    // no áudio gravado, segue sozinho para o próximo capítulo, como um audiolivro (o mesmo player já foi liberado)
    if(e.modo === "audio" && e.op.seguir){ var seg = e.op.seguir; setTimeout(function(){ if(e.op.seguir === seg && !e.tocando) seg.acao(); }, 700); }
  }
  function parar(){
    e.tocando = false; e.ger++; S.cancel(); soltarSom(); if(e.player) e.player.pause();
    if(e.el) e.el.classList.remove("ouvindo");
    e.el = null;
    if(e.barra){ e.barra.remove(); e.barra = null; }
    document.body.classList.remove("ouvir-aberto");
    if(e.botao){ e.botao.setAttribute("aria-pressed", "false"); e.botao.classList.remove("ativo"); }
    try{ sessionStorage.removeItem("sola_ouvir_seguir"); }catch(x){}
  }

  /* ---------- áudio gravado (dez/2026): a Bíblia Livre na voz "faber" do Piper, gerada antes no repositório sola-audio.
     O app passa opcoes.audio = {src, reserva, inicios: [segundo em que cada item começa, ou null], proximo: {src, reserva}}; as
     páginas avulsas passam {partes: [{src, reserva, ini}], inicios} (texto longo vem em arquivos de até ~15 min, e o
     segundo de cada item conta desde o começo da 1ª parte; ini = onde a parte começa). Um <audio> comum toca no
     silencioso e com a tela bloqueada; a voz do navegador fica de reserva (aparelho sem Opus, erro, ou a pessoa escolheu
     a voz do aparelho nos ajustes: logos_voz_sola = false). Um player só, reaproveitado: depois do primeiro toque o
     Safari deixa o mesmo player tocar o capítulo seguinte sozinho. */
  var OPUS = (function(){ try{ return document.createElement("audio").canPlayType('audio/ogg; codecs="opus"') !== ""; }catch(x){ return false; } })();
  function temAudio(){ var au = e.op.audio; return !!(OPUS && au && (au.src || (au.partes && au.partes.length))); }
  function parteDe(t){
    var ps = e.op.audio.partes, k = 0;
    while(k + 1 < ps.length && ps[k + 1].ini <= t + 0.01) k++;
    return k;
  }
  function player(){
    if(e.player) return e.player;
    var a = document.createElement("audio");
    a.preload = "auto"; a.setAttribute("playsinline", ""); a.setAttribute("aria-hidden", "true");
    a.addEventListener("timeupdate", function(){
      if(e.modo !== "audio" || !e.tocando || e.mudando || !e.op.audio) return;
      var pa = e.op.audio.partes[e.parte], t = (pa ? pa.ini : 0) + a.currentTime + 0.05, k = e.i, p = e.partes[e.i];
      // o trecho acabou e o seguinte não vem logo depois (resposta escondida no "Memorizar"): pula para ele
      if(p && p.fim !== null && t >= p.fim && (k + 1 >= e.partes.length || e.partes[k + 1].t0 > p.fim + 0.1)){
        if(k + 1 >= e.partes.length){ a.pause(); terminar(); return; }
        e.i = k + 1; atualizarBarra();
        if(!irAudio(e.partes[e.i].t0)) falar(); else marcar(e.itens[e.partes[e.i].item]);
        return;
      }
      while(k + 1 < e.partes.length && e.partes[k + 1].t0 <= t) k++;
      while(k > 0 && e.partes[k].t0 > t) k--;
      if(k !== e.i){ e.i = k; marcar(e.itens[e.partes[k].item]); atualizarBarra(); }
    });
    a.addEventListener("ended", function(){
      if(e.modo !== "audio" || !e.tocando || e.mudando) return;
      var au = e.op.audio, k;
      if(au && au.partes && e.parte + 1 < au.partes.length){        // texto longo: segue na parte seguinte
        for(k = 0; k < e.partes.length; k++) if(e.partes[k].t0 >= au.partes[e.parte + 1].ini - 0.01) break;
        if(k < e.partes.length){ e.i = k; atualizarBarra(); falar(); return; }
      }
      terminar();
    });
    a.addEventListener("pause", function(){ if(e.modo === "audio" && e.tocando && !a.ended && !e.mudando){ e.tocando = false; atualizarBarra(); } });  // pausado pela tela de bloqueio
    a.addEventListener("play", function(){ if(e.modo === "audio" && !e.tocando && !e.mudando){ e.tocando = true; atualizarBarra(); } });
    a.addEventListener("playing", function(){
      if(e.mudando && !a.loop && a.getAttribute("data-src")) e.mudando = false;
      var au = e.op.audio, px = au && au.partes && e.parte + 1 < au.partes.length ? au.partes[e.parte + 1] : au && au.proximo;   // enquanto toca, já baixa a parte ou o capítulo seguinte
      if(!e.mudando && px) baixar(px.src, px.reserva).catch(function(){});
    });
    a.addEventListener("error", function(){
      if(e.modo !== "audio" || !e.barra || e.mudando) return;
      e.op.audio = null; trocarModo();                 // o áudio não veio: segue com a voz do navegador, do mesmo ponto
    });
    return (e.player = a);
  }
  function irLocal(t){
    var a = player();
    if(a.readyState >= 1){ if(Math.abs(a.currentTime - t) > 0.25) a.currentTime = t; }
    else a.addEventListener("loadedmetadata", function(){ a.currentTime = t; }, { once: true });
  }
  // vai ao segundo t (contado desde o começo da 1ª parte); false se ele está noutra parte (o tocarAudio a carrega)
  function irAudio(t){
    var au = e.op.audio, a = player();
    if(!au || !au.partes) return false;
    var k = parteDe(t), pa = au.partes[k];
    if(a.getAttribute("data-src") !== pa.src || k !== e.parte) return false;
    irLocal(t - pa.ini);
    return true;
  }
  /* o capítulo vem inteiro para a memória (blob) antes de tocar: o Cloudflare, onde o áudio mora, não responde a pedidos
     por trecho, que o Safari usa para tocar e pular; da memória, pular de versículo não depende do servidor. Guarda os
     últimos capítulos baixados; se o endereço principal falhar, tenta o de reserva (GitHub Pages) */
  var blobs = {}, ordemBlobs = [];
  function baixar(url, reserva){
    if(blobs[url]) return blobs[url];
    function pegar(u){ return fetch(u).then(function(r){ if(!r.ok) throw new Error("http " + r.status); return r.blob(); }); }
    var pr = pegar(url).catch(function(err){ if(reserva) return pegar(reserva); throw err; })
      .then(function(b){ return URL.createObjectURL(b); });
    blobs[url] = pr; ordemBlobs.push(url);
    pr.catch(function(){ delete blobs[url]; });
    while(ordemBlobs.length > 4){
      var velho = ordemBlobs.shift(), pv = blobs[velho];
      if(e.player && e.player.getAttribute("data-src") === velho){ ordemBlobs.push(velho); break; }
      delete blobs[velho];
      if(pv) pv.then(function(u){ URL.revokeObjectURL(u); }, function(){});
    }
    return pr;
  }
  function tentarTocar(a){
    var pr = a.play();
    if(pr && pr.catch) pr.catch(function(err){
      if(err && err.name === "NotAllowedError"){ e.mudando = false; e.tocando = false; atualizarBarra(); }   // sem toque: espera o botão
    });
  }
  function tocarAudio(p){
    var a = player(), au = e.op.audio, ger = e.ger, k = parteDe(p.t0), pa = au.partes[k];
    marcar(e.itens[p.item]);
    if(a.getAttribute("data-src") === pa.src && !e.mudando){ e.parte = k; a.playbackRate = velocidade(); a.volume = volume(); irLocal(p.t0 - pa.ini); tentarTocar(a); return; }
    // ainda não está na memória: dentro do toque, o player toca um silêncio (o Safari só libera o player assim) e o
    // capítulo entra quando chegar
    if(!a.getAttribute("data-src") || e.mudando){ e.mudando = true; a.loop = true; a.src = urlMudo(); tentarTocar(a); }
    e.aviso = T().carregando; atualizarBarra();
    baixar(pa.src, pa.reserva).then(function(url){
      if(ger !== e.ger || e.op.audio !== au || e.modo !== "audio" || !e.tocando){ e.aviso = ""; return; }
      e.mudando = true; a.loop = false; e.parte = k;
      a.setAttribute("data-src", pa.src); a.src = url; a.playbackRate = velocidade(); a.volume = volume();
      e.aviso = ""; irLocal(p.t0 - pa.ini); atualizarBarra(); tentarTocar(a);
    }, function(){
      if(e.op.audio !== au) return;
      e.mudando = false; e.aviso = ""; e.op.audio = null; trocarModo();   // sem áudio: segue com a voz do navegador
    });
  }
  function trocarModo(){
    var item = e.partes[Math.min(e.i, e.partes.length - 1)], estava = e.tocando, op = {}, k;
    for(k in e.op) op[k] = e.op[k];
    op.inicio = item ? item.item : 0; op.parado = !estava;
    if(e.player) e.player.pause();
    S.cancel(); e.tocando = false;
    tocar(e.itens, op);
  }
  function sessaoMidia(){
    if(!("mediaSession" in navigator)) return;
    try{
      navigator.mediaSession.metadata = new window.MediaMetadata({ title: e.op.titulo || "", artist: "Sola", album: e.op.album || "Bíblia Livre" });
      navigator.mediaSession.setActionHandler("previoustrack", function(){ pular(-1); });
      navigator.mediaSession.setActionHandler("nexttrack", function(){ pular(1); });
      navigator.mediaSession.setActionHandler("play", function(){ continuar(); });
      navigator.mediaSession.setActionHandler("pause", function(){ pausar(); });
    }catch(x){}
  }

  /* itens: [{texto, el (opcional, para destacar), rot (o que a barra mostra)}]; opcoes: {lang, titulo, inicio, botao, seguir:
     {rotulo, acao}, parado (abre a barra sem falar: a fala só começa num toque)} */
  function tocar(itens, op){
    e.op = op || {}; e.itens = itens || []; e.partes = []; e.erros = 0; e.aviso = "";
    if(e.op.botao) e.botao = e.op.botao;
    if(e.player && !e.player.paused) e.player.pause();
    e.modo = temAudio() && lerLS("logos_voz_sola", true) !== false ? "audio" : "voz";
    // it.pular: trecho que não se lê agora (a resposta escondida no "Memorizar"); no áudio gravado ele continua no
    // arquivo, e o timeupdate salta por cima dele (fim = onde começa o item seguinte)
    if(e.modo === "audio"){
      var au = e.op.audio, ini = au.inicios;
      if(!au.partes) au.partes = [{ src: au.src, reserva: au.reserva, ini: 0 }];
      e.itens.forEach(function(it, k){
        var t0 = ini[k], fim = null, j;
        if(typeof t0 !== "number" || it.pular) return;
        for(j = k + 1; j < ini.length; j++) if(typeof ini[j] === "number"){ fim = ini[j]; break; }
        e.partes.push({ item: k, t0: t0, fim: fim });
      });
      player().playbackRate = velocidade();
      sessaoMidia();
    } else
    e.itens.forEach(function(it, k){ if(!it.pular) trechos(falado(it.texto)).forEach(function(t){ e.partes.push({ item: k, t: t }); }); });
    e.i = 0;
    if(e.op.inicio) for(var k = 0; k < e.partes.length; k++) if(e.partes[k].item >= e.op.inicio){ e.i = k; break; }
    if(e.modo === "voz" && S.getVoices().length && !vozes().length) e.aviso = T().semVoz;
    if(e.op.parado){ e.tocando = false; atualizarBarra(); return; }
    recomecar();
  }
  if(S.addEventListener) S.addEventListener("voiceschanged", function(){ if(e.barra) preencherVozes(); });
  else S.onvoiceschanged = function(){ if(e.barra) preencherVozes(); };
  S.getVoices();
  S.cancel();                                       // fala que ficou da página anterior
  window.addEventListener("pagehide", function(){ S.cancel(); if(e.player) e.player.pause(); });

  window.SolaOuvir = { tocar: tocar, parar: parar, pausar: pausar, ativo: function(){ return !!e.barra; },
                       textos: function(){ return T(); }, ICO: ICO };

  /* ---------- páginas avulsas: confissões, catecismos, credos, Pais, leituras e família ---------- */
  var SEL_PAGINA = "h1, .lex-resumo, .pa-epigrafe, .fa-bloco > h2, .fa-tit, .fa-verso, .cf-texto, .pa-hino, h2.pa-cap, h2.cf-n";

  /* os trechos que se leem numa página (o gerar.py do sola-audio escolhe os mesmos, com os mesmos seletores, para o
     áudio gravado: mudou aqui, mude lá). Cada item: {texto, el, rot, resp (está na resposta de um catecismo)} */
  function trechosPagina(main){
    var h1 = main.querySelector("h1");
    if(!h1) return null;
    var todos = [].filter.call(main.querySelectorAll(SEL_PAGINA), function(el){
      return !el.closest("details, .cf-contexto, .cf-provas, nav, .lt-eventos");
    });
    if(!todos.some(function(el){ return el.matches(".cf-texto, .lex-resumo, .fa-verso"); })) return null;
    var titulo = h1.textContent.trim(), secao = "", lista = [];
    todos.forEach(function(el){
      if(el.matches("h2.cf-n")){ secao = el.textContent.trim(); return; }     // "1.1", "§ 3": só o rótulo da barra
      var c = el.cloneNode(true);
      [].forEach.call(c.querySelectorAll("sup, button, .cf-ver"), function(x){ x.parentNode.removeChild(x); });
      var t = c.textContent.replace(/\s+/g, " ").trim();
      if(t) lista.push({ texto: t, el: el, rot: secao ? titulo + " · " + secao : titulo, resp: !!el.closest(".cf-resposta") });
    });
    return { titulo: titulo, itens: lista };
  }

  /* ---------- voz gravada nas páginas (dez/2026): o mesmo esquema da Bíblia no app. O sola-audio publica, por coleção
     (confissoes/heidelberg, familia/marco, leituras/calvino/institutas…), audio/p/<coleção>/tempos.json com, para cada
     página, o início de cada trecho (t), o hash do texto (h) e o início de cada parte (p: texto longo vem em arquivos de
     até ~15 min, audio/p/<página>/<n>.ogg). Página sem áudio, ou com o texto mudado depois de gerar (hash diferente),
     fica com a voz do aparelho, como antes. ---------- */
  var AUDIO_SOLA = ["https://sola-audio-pages.pages.dev/audio/", "https://khennedysantos.github.io/sola-audio/audio/"];
  var SECOES = { confissoes: 2, familia: 2, leituras: 3, livros: 2, pais: 3 };   // partes do endereço que formam a coleção (gerar.py)
  var idxAudio = null, temposCol = {};
  function lerIndiceAudio(){
    if(idxAudio) return idxAudio;
    function tentar(k){
      return fetch(AUDIO_SOLA[k] + "indice.json", { cache: "no-cache" }).then(function(r){ if(!r.ok) throw new Error("http " + r.status); return r.json(); })
        .then(function(idx){ idx.base = k; return idx; });
    }
    return (idxAudio = tentar(0).catch(function(){ return tentar(1); }).catch(function(){ return {}; }));
  }
  function sha1Curto(texto){
    if(!(window.crypto && crypto.subtle && window.TextEncoder)) return Promise.resolve(null);
    return crypto.subtle.digest("SHA-1", new TextEncoder().encode(texto)).then(function(h){
      return [].map.call(new Uint8Array(h), function(b){ return ("0" + b.toString(16)).slice(-2); }).join("").slice(0, 10);
    });
  }
  function enderecoPagina(caminho){ return caminho.replace(/^\/+|\/+$/g, ""); }
  // {partes, inicios} do áudio gravado da página, ou null (sem áudio, texto mudado, sem rede…)
  function paginaGravada(pg, itens){
    var p = pg.split("/"), n = SECOES[p[0]], col = n && p.length >= n ? p.slice(0, n).join("/") : null;
    if(!col || !OPUS) return Promise.resolve(null);
    return lerIndiceAudio().then(function(idx){
      if(!idx.paginas || !idx.paginas[col]) return null;
      var base = AUDIO_SOLA[idx.base];
      if(!temposCol[col]) temposCol[col] = fetch(base + "p/" + col + "/tempos.json?v=" + idx.gerado)
        .then(function(r){ return r.ok ? r.json() : null; }).catch(function(){ return null; });
      return temposCol[col].then(function(tempos){
        var ent = tempos && tempos[pg];
        if(!ent || !ent.t || ent.t.length !== itens.length) return null;
        return sha1Curto(itens.map(function(it){ return it.texto; }).join("\n")).then(function(h){
          if(!h || h !== ent.h) return null;                   // o texto mudou depois de gerar o áudio
          return { inicios: ent.t, partes: (ent.p || [0]).map(function(ini, k){
            var arq = "p/" + pg + "/" + (k + 1) + ".ogg?v=" + idx.gerado;
            return { src: base + arq, reserva: idx.base === 0 ? AUDIO_SOLA[1] + arq : null, ini: ini };
          }) };
        });
      });
    }).catch(function(){ return null; });
  }

  // o "Memorizar" dos catecismos: o script da própria página não roda quando o conteúdo é trocado (trocarPagina)
  function ligarMemorizar(main){
    var m = main.querySelector(".cf-memo"), r = main.querySelector(".cf-resposta"), on = false;
    if(!m || !r){ document.body.classList.remove("cf-memorizar"); return; }
    try{ on = JSON.parse(localStorage.getItem("logos_memorizar")) === true; }catch(x){}
    function por(v, salvar){
      on = v; document.body.classList.toggle("cf-memorizar", v); m.setAttribute("aria-pressed", v); r.classList.remove("vista");
      if(salvar) gravarLS("logos_memorizar", v);
    }
    por(on);
    m.onclick = function(){ por(!on, true); };
    var ver = r.querySelector(".cf-ver");
    if(ver) ver.onclick = function(){ r.classList.add("vista"); };
  }

  var trocouPagina = false;
  /* "Continuar:" com a voz gravada tocando: em vez de abrir a página seguinte (o que pararia o áudio e pediria outro toque),
     traz o conteúdo dela para esta, troca o endereço e segue no mesmo <audio>, como um audiolivro, inclusive com a tela
     bloqueada. Sem áudio gravado na seguinte (ou se algo falhar), abre a página como antes. */
  function trocarPagina(url){
    function abrir(){ try{ sessionStorage.setItem("sola_ouvir_seguir", "1"); }catch(x){} location.href = url; }
    fetch(url).then(function(r){ if(!r.ok) throw new Error("http " + r.status); return r.text(); }).then(function(html){
      var doc = new DOMParser().parseFromString(html, "text/html"), novo = doc.querySelector("main.lex");
      if(!novo) throw new Error("sem conteúdo");
      [].forEach.call(novo.querySelectorAll("script"), function(x){ x.parentNode.removeChild(x); });
      var achados = trechosPagina(novo), destino = new URL(url, location.href);
      if(!achados) throw new Error("sem texto");
      return paginaGravada(enderecoPagina(destino.pathname), achados.itens).then(function(au){
        var velho = document.querySelector("main.lex");
        if(!e.barra) return;                                // a pessoa fechou a barra enquanto isso: fica onde está
        if(!au || !velho) throw new Error("sem áudio");
        var main = document.importNode(novo, true);
        velho.parentNode.replaceChild(main, velho);
        if(doc.title) document.title = doc.title;
        try{ history.pushState({ sola: 1 }, "", destino.pathname + destino.search + destino.hash); }catch(x){}
        trocouPagina = true;
        window.scrollTo(0, 0);
        var pag = montarPagina(main);
        if(!pag){ location.reload(); return; }
        pag.audio = au;
        tocar(pag.itens(), pag.opcoes(false));
      });
    }).catch(abrir);
  }
  // voltar depois de uma troca: o endereço mudou, mas o conteúdo não; recarrega a página do endereço
  window.addEventListener("popstate", function(){ if(trocouPagina) location.reload(); });

  function montarPagina(main){
    var achados = trechosPagina(main), h1 = main.querySelector("h1");
    if(!achados) return null;
    var pg = enderecoPagina(location.pathname);
    var prox = [].slice.call(main.querySelectorAll("nav.lex-viz a")).filter(function(a){ return /›\s*$/.test(a.parentNode.textContent); })[0];
    var pag = { audio: null };
    // a resposta escondida no "Memorizar" não é lida (it.pular); vale o que está na tela na hora de tocar
    pag.itens = function(){
      var memo = document.body.classList.contains("cf-memorizar");
      return achados.itens.map(function(it){
        return { texto: it.texto, el: it.el, rot: it.rot, pular: memo && it.resp && !it.el.closest(".cf-resposta.vista") };
      });
    };
    pag.opcoes = function(parado){
      return { lang: document.documentElement.lang || "pt-BR", titulo: achados.titulo, parado: parado, album: "Sola",
        audio: pag.audio,
        seguir: prox ? { rotulo: prox.textContent.trim(), acao: function(){
          if(e.modo === "audio" && e.player && pag.audio) trocarPagina(prox.href);
          else { try{ sessionStorage.setItem("sola_ouvir_seguir", "1"); }catch(x){} location.href = prox.href; }
        } } : null };
    };
    estilo();
    var linha = document.createElement("p");
    linha.className = "ouvir-linha";
    linha.innerHTML = '<button type="button" class="ouvir-botao" aria-pressed="false">' + ICO.som + "<span>" + T().ouvir + "</span></button>";
    var depois = h1.nextElementSibling && h1.nextElementSibling.matches(".lex-translit") ? h1.nextElementSibling : h1;
    depois.parentNode.insertBefore(linha, depois.nextSibling);
    e.botao = linha.querySelector("button");
    e.botao.addEventListener("click", function(){
      if(e.barra) return parar();
      // os números do Sola (contar.js, que só existe nas páginas avulsas e respeita quem desligou a contagem)
      if(window.SolaContar) window.SolaContar("ferr:ouvirpag");
      tocar(pag.itens(), pag.opcoes(false));
    });
    // o áudio gravado é procurado já ao abrir a página: no toque, o Safari só deixa tocar o que já está à mão
    paginaGravada(pg, achados.itens).then(function(au){
      if(!au) return;
      pag.audio = au;
      // a barra já aberta (veio do "Continuar:", parada) passa a oferecer a voz gravada
      if(e.barra && !e.tocando && e.op && e.op.parado && e.i === 0 && e.op.titulo === achados.titulo && !e.op.audio) tocar(pag.itens(), pag.opcoes(true));
    });
    if(main === document.querySelector("main.lex") && trocouPagina) ligarMemorizar(main);
    return pag;
  }

  function iniciarPagina(){
    if(document.getElementById("leitor")) return;    // o app chama o tocar() ele mesmo
    var main = document.querySelector("main.lex");
    if(!main) return;
    var pag = montarPagina(main);
    if(!pag) return;
    // veio do "Continuar:" da página anterior: a barra já aparece, parada, esperando o toque (a fala precisa de um gesto)
    var seguir = false;
    try{ seguir = sessionStorage.getItem("sola_ouvir_seguir") === "1"; sessionStorage.removeItem("sola_ouvir_seguir"); }catch(x){}
    if(seguir) tocar(pag.itens(), pag.opcoes(true));
  }
  if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciarPagina);
  else iniciarPagina();
})();
