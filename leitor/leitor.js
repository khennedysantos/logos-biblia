/* Sala de leitura (/livros/, ferramentas/paginas_livros.py). Guarda no aparelho: logos_leitor (letra, tamanho, espaço e fundo) e
   logos_livros ({<livro>: {cap, n, titulo, s: seção, t, lidos: {capítulo: 1}}}, o lugar onde a pessoa parou). O /ouvir.js pode
   trocar o <main> pelo do capítulo seguinte sem recarregar a página: por isso tudo aqui procura o <main> na hora e ouve os
   cliques no documento. Sem sintaxe nova: o iOS antigo precisa entender este arquivo. */
(function(){
  "use strict";
  var raiz = document.documentElement, corpo = document.body;
  function ler(k, p){ try{ var v = JSON.parse(localStorage.getItem(k)); return v === null ? p : v; }catch(x){ return p; } }
  function gravar(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(x){} }
  function leitura(){ return document.querySelector("main.lv-leitura"); }

  /* ---------- a folha que sobe de baixo: o versículo citado ou os ajustes ---------- */
  var folha = null, origem = null;
  function fechar(){
    if(!folha) return;
    folha.parentNode.removeChild(folha); folha = null;
    if(origem){ origem.classList.remove("aberta"); origem.focus({ preventScroll: true }); origem = null; }
  }
  function abrir(rotulo, de){
    fechar();
    folha = document.createElement("div");
    folha.className = "lv-folha"; folha.setAttribute("role", "dialog"); folha.setAttribute("aria-label", rotulo);
    folha.innerHTML = '<button type="button" class="lv-fecha" aria-label="Fechar">×</button>';
    corpo.appendChild(folha);
    origem = de; if(de) de.classList.add("aberta");
    folha.querySelector(".lv-fecha").focus({ preventScroll: true });
    return folha;
  }
  function versiculo(a){
    var li = document.getElementById(a.getAttribute("href").slice(1));
    if(!li) return;
    var f = abrir("Versículo citado", a);
    [].forEach.call(li.childNodes, function(n){ f.appendChild(n.cloneNode(true)); });
  }

  /* ---------- letra, tamanho, espaço e fundo ---------- */
  var TAM = [17, 18.5, 20, 22, 24, 27, 30];
  function fundo(){ return raiz.dataset.tema === "escuro" ? "escuro" : raiz.dataset.fundo === "sepia" ? "sepia" : "claro"; }
  function aplicar(chave, valor){
    var l = ler("logos_leitor", {}), sec = secaoAtual();
    if(chave === "tam"){
      var i = 0, agora = l.tam || 20;
      TAM.forEach(function(t, k){ if(Math.abs(t - agora) < Math.abs(TAM[i] - agora)) i = k; });
      l.tam = TAM[Math.max(0, Math.min(TAM.length - 1, i + valor))];
      raiz.style.setProperty("--lv-tam", l.tam + "px");
    }else if(chave === "fundo"){
      l.fundo = valor;
      raiz.dataset.tema = valor === "escuro" ? "escuro" : "claro";
      gravar("logos_tema", raiz.dataset.tema);                       // o tema do resto do site acompanha
      if(valor === "sepia") raiz.dataset.fundo = "sepia"; else delete raiz.dataset.fundo;
    }else{
      l[chave] = valor;
      raiz.dataset[chave] = valor;
    }
    gravar("logos_leitor", l);
    if(sec && chave !== "fundo") sec.scrollIntoView();                 // o texto muda de altura: a pessoa continua no mesmo ponto
    marcar();
  }
  function marcar(){
    if(!folha) return;
    var agora = { letra: raiz.dataset.letra || "livro", espaco: raiz.dataset.espaco || "medio", fundo: fundo() };
    [].forEach.call(folha.querySelectorAll("[data-op]"), function(b){
      if(b.dataset.op !== "tam") b.setAttribute("aria-pressed", agora[b.dataset.op] === b.dataset.v);
    });
  }
  function ajustes(de){
    var f = abrir("Letra, tamanho e fundo", de);
    function linha(nome, op, bs){
      return '<fieldset class="lv-op"><span>' + nome + "</span><div>" + bs.map(function(b){
        return '<button type="button" data-op="' + op + '" data-v="' + b[0] + '"' + (b[2] || "") + ">" + b[1] + "</button>"; }).join("") + "</div></fieldset>";
    }
    f.insertAdjacentHTML("beforeend",
      linha("Tamanho", "tam", [["-1", '<span style="font-size:.95rem">A</span>', ' aria-label="Diminuir a letra"'], ["1", '<span style="font-size:1.5rem">A</span>', ' aria-label="Aumentar a letra"']]) +
      linha("Letra", "letra", [["livro", "De livro", ' data-letra="livro"'], ["lisa", "Lisa"]]) +
      linha("Linhas", "espaco", [["junto", "Juntas"], ["medio", "Médias"], ["solto", "Soltas"]]) +
      linha("Fundo", "fundo", [["claro", "Papel", ' class="f-claro"'], ["sepia", "Sépia", ' class="f-sepia"'], ["escuro", "Noite", ' class="f-escuro"']]));
    marcar();
  }

  document.addEventListener("click", function(ev){
    var alvo = ev.target.nodeType === 1 ? ev.target : ev.target.parentNode, a;
    if((a = alvo.closest(".lv-ref"))){ ev.preventDefault(); if(a === origem) fechar(); else versiculo(a); return; }
    if((a = alvo.closest("#lvAjustes"))){ if(folha && origem === a) fechar(); else ajustes(a); return; }
    if(alvo.closest("#cfTema")){ aplicar("fundo", raiz.dataset.tema); return; }     // o botão de tema do menu
    if((a = alvo.closest("[data-op]"))){ aplicar(a.dataset.op, a.dataset.op === "tam" ? +a.dataset.v : a.dataset.v); return; }
    if(alvo.closest(".lv-fecha") || (folha && !folha.contains(alvo))) fechar();
  });
  document.addEventListener("keydown", function(ev){ if(ev.key === "Escape") fechar(); });

  /* ---------- a leitura: quanto falta e onde a pessoa parou ---------- */
  function secaoAtual(){
    var m = leitura(), achou = null;
    if(!m) return null;
    [].some.call(m.querySelectorAll(".lv-texto > section"), function(s){
      if(s.getBoundingClientRect().top > 130) return true;
      achou = s;
    });
    return achou;
  }
  function guardar(m, lido){
    var tudo = ler("logos_livros", {}), l = tudo[m.dataset.livro] || {}, s = secaoAtual();
    l.lidos = l.lidos || {};
    if(lido) l.lidos[m.dataset.cap] = 1;
    l.cap = m.dataset.cap; l.n = +m.dataset.n; l.titulo = m.dataset.titulo; l.nome = m.dataset.nome; l.u = location.pathname; l.b = m.dataset.base; l.s = s ? s.id : ""; l.t = Date.now();
    tudo[m.dataset.livro] = l;
    gravar("logos_livros", tudo);
    if(window.SolaLeitura && SolaLeitura.tocou) SolaLeitura.tocou();       // com conta, o lugar vai para os outros aparelhos (conta.js)
  }
  var ultimo = 0, pedido = false, relogio = null, mexeu = false;
  function rolar(){
    pedido = false;
    var m = leitura(), pe = document.querySelector(".lv-pe");
    if(!m || !pe) return;
    var y = window.pageYOffset, r = m.querySelector(".lv-texto").getBoundingClientRect(), alto = window.innerHeight;
    var f = Math.max(0, Math.min(1, (alto * .6 - r.top) / Math.max(1, r.height)));
    if(y < 80) f = 0;
    corpo.classList.toggle("lv-rolou", m.querySelector("h1").getBoundingClientRect().bottom < 50);
    if(Math.abs(y - ultimo) > 6){
      corpo.classList.toggle("lv-some", y > ultimo && y > 160 && r.bottom > alto);   // desce: some tudo; sobe: volta
      ultimo = y;
    }
    var falta = Math.ceil(m.dataset.min * (1 - f)), livro = Math.round(100 * (+m.dataset.antes + f * m.dataset.pal) / m.dataset.total);
    pe.querySelector("i").style.setProperty("--lido", f);
    pe.querySelector("span").textContent = (r.bottom < alto ? (m.dataset.total === m.dataset.pal ? "Fim" : "Fim do capítulo") : falta < 1 ? "Falta menos de 1 minuto" : "Faltam " + falta + " min" + (m.dataset.total === m.dataset.pal ? "" : " neste capítulo")) + (m.dataset.total === m.dataset.pal ? "" : ", " + livro + "% do livro");
    if(!mexeu) return;
    clearTimeout(relogio);
    relogio = setTimeout(function(){ guardar(m, r.bottom < alto * 1.15); }, 400);
  }
  function pedir(){ if(!pedido){ pedido = true; requestAnimationFrame(rolar); } }
  function iniciar(){
    var m = leitura(), velho = document.querySelector(".lv-voltar");
    if(velho) velho.parentNode.removeChild(velho);
    if(!m) return;
    var onde = document.querySelector(".lv-onde"), l = ler("logos_livros", {})[m.dataset.livro];
    if(onde) onde.textContent = m.dataset.titulo;
    corpo.classList.remove("lv-some");
    if(l && l.cap === m.dataset.cap && l.s && !location.hash && !(l.lidos || {})[l.cap]){
      var alvo = document.getElementById(l.s);
      if(alvo && alvo.previousElementSibling){                          // já tinha andado neste capítulo
        var b = document.createElement("button");
        b.type = "button"; b.className = "lv-voltar"; b.textContent = "Continuar de onde parei";
        b.onclick = function(){ alvo.scrollIntoView(); b.parentNode.removeChild(b); };
        corpo.appendChild(b);
        setTimeout(function(){ if(b.parentNode) b.parentNode.removeChild(b); }, 12000);
      }
    }
    pedir();
  }
  window.addEventListener("scroll", function(){ mexeu = mexeu || window.pageYOffset > 40; pedir(); }, { passive: true });
  if(leitura() && window.MutationObserver) new MutationObserver(function(ms){
    if(ms.some(function(x){ return [].some.call(x.addedNodes, function(n){ return n.nodeName === "MAIN"; }); })) iniciar();
  }).observe(corpo, { childList: true });

  /* ---------- a capa: o caminho andado no mapa e o botão de continuar ---------- */
  function mapa(){
    var m = document.querySelector("main.lv-livro");
    if(!m) return;
    var l = ler("logos_livros", {})[m.dataset.livro];
    [].forEach.call(m.querySelectorAll(".aqui"), function(li){ li.classList.remove("aqui"); });       // pode ser chamada de novo (a conta trouxe um lugar mais novo)
    [].forEach.call(m.querySelectorAll(".lv-aqui"), function(s){ s.parentNode.removeChild(s); });
    if(!l || !l.cap) return;
    var lidos = l.lidos || {}, itens = [].slice.call(m.querySelectorAll("li[data-cap]")), ir = document.getElementById("lvIr");
    var atual = itens.filter(function(li){ return li.dataset.cap === l.cap; })[0];
    itens.forEach(function(li){ if(lidos[li.dataset.cap]) li.classList.add("lido", "andado"); });
    var depois = itens[itens.indexOf(atual) + 1];
    if(atual && lidos[l.cap] && depois && depois.querySelector("a")){ atual = depois; l = { cap: atual.dataset.cap, s: "" }; }
    if(!atual) return;
    var n = Object.keys(lidos).length;
    if(lidos[atual.dataset.cap]){                                     // leu até o fim
      document.getElementById("lvDica").textContent = "Você já leu " + (n === 1 ? "1 capítulo" : n + " capítulos") + " de " + m.dataset.total + ".";
      if(n >= +m.dataset.total) ir.textContent = "Ler de novo";
      return;
    }
    atual.classList.add("aqui");
    if(atual.closest("details")){ [].forEach.call(m.querySelectorAll(".lv-parte[open]"), function(d){ d.open = false; }); atual.closest("details").open = true; }
    atual.querySelector(".lv-nome").insertAdjacentHTML("beforeend", '<span class="lv-aqui">Você está aqui</span>');
    ir.href = atual.querySelector("a").getAttribute("href") + (l.s ? "#" + l.s : "");
    ir.textContent = "Continuar: " + (atual.dataset.rot || atual.querySelector("b").textContent);
    if(n) document.getElementById("lvDica").textContent = "Você já leu " + (n === 1 ? "1 capítulo" : n + " capítulos") + " de " + m.dataset.total + ".";
  }
  /* a estante: o livro que a pessoa está lendo, no alto */
  function estante(){
    var m = document.getElementById("lvEstante"), tudo = ler("logos_livros", {}), a = null;
    if(!m) return;
    Object.keys(tudo).forEach(function(k){
      var l = tudo[k], fim = l && (l.lidos || {})[l.cap];
      if(l && l.nome && /^\/(livros|pais|leituras)\/[a-z0-9\/-]+\/$/.test(l.u || "") && !(fim && l.u === l.b) && (!a || l.t > a.t)) a = l;
    });
    var velho = m.querySelector(".lv-lendo");
    if(velho) velho.parentNode.removeChild(velho);
    if(!a) return;
    var p = document.createElement("a"), b = document.createElement("b"), s = document.createElement("span"), lido = (a.lidos || {})[a.cap];
    p.className = "lv-lendo"; p.href = lido ? a.b : a.u + (/^s[0-9a-z]+$/.test(a.s || "") ? "#" + a.s : "");
    b.textContent = "Continuar " + a.nome; s.textContent = a.titulo || "";
    p.appendChild(b); p.appendChild(s);
    m.querySelector(".lv-sobre").insertAdjacentElement("afterend", p);
  }
  window.addEventListener("pageshow", function(ev){ if(ev.persisted && document.querySelector("main.lv-livro,#lvEstante")) location.reload(); });
  /* chegou da conta um lugar mais novo, de outro aparelho; no meio da leitura, não mexe na página */
  window.addEventListener("sola-leitura", function(){ mapa(); estante(); if(!mexeu) iniciar(); });
  iniciar(); mapa(); estante();
})();
