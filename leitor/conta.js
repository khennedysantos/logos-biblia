/* O lugar onde a pessoa parou nos livros da Sala de leitura, na conta dela (jan/2027, pedido do mantenedor: quem lê no
   celular continua no computador). Vale para quem entrou na conta; sem conta, nada sai do aparelho.

   Quem guarda o lugar é o leitor.js, em logos_livros ({<obra>: {cap, n, titulo, nome, u, b, s, t, lidos}}). Aqui cada obra
   vira um item da conta, "estado|leitura:<obra>" (a tabela itens do ferramentas/supabase.sql). Das duas cópias vale o lugar
   mais recente (t), e os capítulos lidos se somam. O app chama SolaLeitura.sinc() de dentro do sincronizar(); nas páginas da
   sala, que não têm o app, este arquivo mesmo abre a sessão já guardada, busca ao abrir a página e envia enquanto se lê. */
(function(){
  "use strict";
  var ENDERECO = /^\/(livros|pais|leituras)\/[a-z0-9\/-]{1,150}\/$/, API = window.SolaLeitura = {};
  function ler(k){ try{ return JSON.parse(localStorage.getItem(k)); }catch(e){ return null; } }
  function gravar(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }
  function txt(v, n){ return String(v === undefined || v === null ? "" : v).slice(0, n); }

  /* só o que a sala usa, sempre na mesma ordem (para comparar as cópias); null se não servir */
  API.valida = function(v){
    if(!v || typeof v !== "object" || !ENDERECO.test(v.u || "") || !ENDERECO.test(v.b || "") || typeof v.nome !== "string" || !(+v.t > 0)) return null;
    var lidos = {};
    Object.keys(v.lidos && typeof v.lidos === "object" ? v.lidos : {}).filter(function(c){ return /^[a-z0-9-]{1,60}$/.test(c); }).sort().slice(0, 600)
      .forEach(function(c){ lidos[c] = 1; });
    return { cap: txt(v.cap, 60), n: +v.n || 0, titulo: txt(v.titulo, 400), nome: txt(v.nome, 160), u: v.u, b: v.b,
      s: /^s[0-9a-z]{1,8}$/.test(v.s || "") ? v.s : "", t: Math.round(+v.t), lidos: lidos };
  };
  API.junta = function(a, b){
    if(!a || !b) return a || b;
    var novo = b.t > a.t ? b : a, velho = novo === a ? b : a, lidos = {};
    Object.keys(novo.lidos).concat(Object.keys(velho.lidos)).forEach(function(c){ lidos[c] = 1; });
    return API.valida(Object.assign({}, novo, { lidos: lidos }));
  };
  /* junta com o que está no aparelho (a conta ou um arquivo de backup) e diz se algo mudou aqui */
  API.traz = function(outros){
    var tudo = ler("logos_livros") || {}, mudou = false;
    Object.keys(outros || {}).forEach(function(id){
      var v = /^[a-z0-9-]{1,60}$/.test(id) && API.valida(outros[id]);
      if(!v) return;
      var aqui = API.valida(tudo[id]), junto = API.junta(aqui, v);
      if(JSON.stringify(junto) !== JSON.stringify(aqui)){ tudo[id] = junto; mudou = true; }
    });
    if(mudou) gravar("logos_livros", tudo);
    return mudou;
  };
  /* busca, junta e envia só o que difere; a promessa diz se mudou algo neste aparelho */
  API.sinc = function(sb, uid){
    return sb.from("itens").select("chave,valor").eq("tipo", "estado").like("chave", "leitura:%").then(function(r){
      if(r.error) throw r.error;
      var nuvem = {}, mudou, tudo, envio = [];
      r.data.forEach(function(x){ var v = API.valida(x.valor); if(v) nuvem[x.chave.slice(8)] = v; });
      mudou = API.traz(nuvem);
      tudo = ler("logos_livros") || {};
      Object.keys(tudo).forEach(function(id){
        var v = API.valida(tudo[id]);
        if(v && JSON.stringify(v) !== JSON.stringify(nuvem[id]))
          envio.push({ user_id: uid, tipo: "estado", chave: "leitura:" + id, valor: v, apagado: false, ts: v.t });
      });
      if(!envio.length) return mudou;
      return sb.from("itens").upsert(envio, { onConflict: "user_id,tipo,chave" }).then(function(r2){ if(r2.error) throw r2.error; return mudou; });
    });
  };

  /* ---------- nas páginas da sala ---------- */
  if(!document.body || !document.body.classList.contains("lv") || !ler("sola-conta")) return;
  // os mesmos da constante CONTA do app.js (a chave é pública; o validar_dados.py confere que são iguais)
  var CONTA = { url: "https://rxmxxuyqvetbkjfilayc.supabase.co", chave: "sb_publishable_l4W4kfy9e24ajcdxKNtGFA_yIBhqbY-" };
  var sb = null, relogio = null, indo = false, denovo = false, falta = false;
  function ir(){
    clearTimeout(relogio); relogio = null;
    if(!sb) return;
    if(indo){ denovo = true; return; }
    indo = true; falta = false;
    sb.auth.getSession().then(function(r){
      var s = r.data && r.data.session, meu = ler("logos_sinc") || {};
      // o que está neste navegador é da conta que entrou pelo app; se for de outra, não se mistura
      if(!s || meu.conta !== s.user.id) return false;
      return API.sinc(sb, s.user.id);
    }).then(function(mudou){ if(mudou) window.dispatchEvent(new Event("sola-leitura")); })
      .catch(function(e){ falta = true; console.warn("conta", e); })
      .then(function(){ indo = false; if(denovo){ denovo = false; ir(); } });
  }
  /* o leitor.js avisa a cada lugar novo; envia quando a pessoa para de rolar por alguns segundos ou sai da página */
  API.tocou = function(){ falta = true; clearTimeout(relogio); relogio = setTimeout(ir, 4000); };
  document.addEventListener("visibilitychange", function(){ if(!document.hidden || falta) ir(); });
  window.addEventListener("online", ir);
  var js = document.createElement("script");
  js.src = "/vendor/supabase/supabase.js";
  js.onload = function(){
    sb = window.supabase.createClient(CONTA.url, CONTA.chave, { auth: { flowType: "pkce", persistSession: true, autoRefreshToken: true, detectSessionInUrl: false, storageKey: "sola-conta" } });
    ir();
  };
  document.head.appendChild(js);
})();
