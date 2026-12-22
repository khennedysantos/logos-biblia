/* Números do Sola nas páginas avulsas (dicionário, temas, léxico, Atlas, versículos, confissões, Pais, família):
   as mesmas contagens anônimas do app (contar/enviarContagem no app.js), para quem chega pelo Google direto numa
   dessas páginas também entrar nos números. Nada de identificador, cookie ou IP: só totais por dia (dia · evento · n).

   Conta, uma vez por visita (a mesma marca sola_visita do app, em sessionStorage): a visita, o aparelho, de onde a
   pessoa veio (origem:google, origem:instagram, origem:direto…: só o nome do site, nunca o endereço) e onde ela entrou
   (entrada:dicionario, entrada:atlas…). Em toda página avulsa: avulsa:<seção>. Respeita o "Contar nos números do Sola"
   do Perfil (logos_numeros) e o Global Privacy Control / Do Not Track, como o app. A função origem() é a mesma do
   app.js (origemVisita): ao mudar uma, mude a outra. */
(function(){
  "use strict";
  if(!/(^|\.)solabiblia\.com\.br$/.test(location.hostname)) return;     // em localhost (testes, vídeos) nada é contado
  var URL = "https://rxmxxuyqvetbkjfilayc.supabase.co", CHAVE = "sb_publishable_l4W4kfy9e24ajcdxKNtGFA_yIBhqbY-";
  try{
    if(navigator.globalPrivacyControl === true || navigator.doNotTrack === "1" || window.doNotTrack === "1") return;
    if(JSON.parse(localStorage.getItem("logos_numeros")) === false) return;
  }catch(e){}
  var ev = {};
  function c(k){ if(/^[a-z]{2,12}(:[A-Za-z0-9_-]{1,24})?$/.test(k)) ev[k] = Math.min(200, (ev[k] || 0) + 1); }
  function origem(){
    var ua = navigator.userAgent || "", r = "";
    if(/Instagram/i.test(ua)) return "instagram";
    if(/FBAN|FBAV|FB_IAB/.test(ua)) return "facebook";
    try{ r = document.referrer ? new window.URL(document.referrer).hostname.replace(/^www\./, "") : ""; }catch(e){}
    if(!r) return "direto";
    if(r === location.hostname.replace(/^www\./, "")) return "sola";
    var sites = [["google", /(^|\.)google\./], ["bing", /(^|\.)bing\.com$/], ["duckduckgo", /duckduckgo\.com$/],
      ["yahoo", /(^|\.)yahoo\./], ["instagram", /instagram\.com$/], ["facebook", /(facebook\.com|fb\.com|fb\.me)$/],
      ["x", /(^|\.)(t\.co|x\.com|twitter\.com)$/], ["whatsapp", /whatsapp\.(com|net)$|wa\.me$/], ["youtube", /youtube\.com$|youtu\.be$/],
      ["threads", /threads\.(net|com)$/], ["telegram", /t\.me$|telegram\.org$/], ["chatgpt", /chatgpt\.com$|openai\.com$/],
      ["perplexity", /perplexity\.ai$/], ["github", /github\.(com|io)$/]];
    for(var i = 0; i < sites.length; i++) if(sites[i][1].test(r)) return sites[i][0];
    return "outro";
  }
  var secao = (location.pathname.split("/")[1] || "inicio").replace(/[^a-z0-9-]/g, "").slice(0, 24) || "inicio";
  var nova = false;
  try{ nova = !sessionStorage.getItem("sola_visita"); sessionStorage.setItem("sola_visita", "1"); }catch(e){}
  if(nova){
    c("visita");
    c(window.innerWidth < 760 ? "disp:celular" : "disp:computador");
    c("origem:" + origem());
    c("entrada:" + secao);
  }
  c("avulsa:" + secao);
  window.SolaContar = c;     // para o ouvir.js contar o "Ouvir" das páginas de leitura (ferr:ouvirpag)
  function enviar(){
    if(!Object.keys(ev).length) return;
    var corpo = JSON.stringify({ eventos: ev }); ev = {};
    try{
      fetch(URL + "/rest/v1/rpc/contar_estatisticas", { method: "POST", keepalive: true,
        headers: { apikey: CHAVE, Authorization: "Bearer " + CHAVE, "Content-Type": "application/json" }, body: corpo })
        .catch(function(){});
    }catch(e){}
  }
  document.addEventListener("visibilitychange", function(){ if(document.visibilityState === "hidden") enviar(); });
  window.addEventListener("pagehide", enviar);
})();
