/* Sola — service worker: deixa o site abrir e os capítulos já lidos funcionarem sem internet.
   A linha VERSAO é carimbada por ferramentas/gerar_paginas.py a cada mudança no app. */
const VERSAO = "2ed338ca9b";
const CACHE_APP = "sola-app-" + VERSAO;
const CACHE_DADOS = "sola-dados-v1";   // o mesmo nome está no app.js (botão "Baixar a Bíblia")
const BASE = ["/", "/data/books.json", "/favicon.svg", "/manifest.webmanifest",
  "/fontes/cardo-latin-400-normal.woff2", "/fontes/inter-latin-wght-normal.woff2",
  "/fontes/cormorant-garamond-latin-500-normal.woff2", "/fontes/cormorant-garamond-latin-600-normal.woff2"];

self.addEventListener("install", (e)=>{
  e.waitUntil(caches.open(CACHE_APP).then(async (c)=>{
    const inicio = await fetch("/", { cache: "reload" });
    const html = await inicio.clone().text();
    await c.put("/", inicio);
    // o app.js, o style.css e o ouvir.js com a versão que esta página usa
    const versionados = [...html.matchAll(/(?:src|href)="(\/(?:app\.js|style\.css|ouvir\.js|leitor\/conta\.js)[^"]*)"/g)].map(m=>m[1]);
    await Promise.all(BASE.slice(1).concat(versionados).map(u=>c.add(u).catch(()=>{})));
  }).then(()=>self.skipWaiting()));
});

self.addEventListener("activate", (e)=>{
  e.waitUntil(caches.keys()
    .then(nomes=>Promise.all(nomes.filter(n=>n.startsWith("sola-app-") && n !== CACHE_APP).map(n=>caches.delete(n))))
    .then(()=>self.clients.claim()));
});

async function guardar(nomeCache, pedido, resposta){
  if(resposta && resposta.ok) (await caches.open(nomeCache)).put(pedido, resposta.clone());
  return resposta;
}

self.addEventListener("fetch", (e)=>{
  const pedido = e.request, url = new URL(pedido.url);
  if(pedido.method !== "GET" || url.origin !== location.origin) return;   // o que vem de fora (Supabase): direto na rede

  // páginas: sempre a versão nova da rede; sem rede, a página guardada (o app lê o endereço e abre o capítulo certo)
  if(pedido.mode === "navigate"){
    e.respondWith(fetch(pedido).catch(()=>caches.match("/")));
    return;
  }
  if(url.pathname.startsWith("/data/")){
    // a lista de versões dos dados: sempre a da rede; sem rede, a guardada
    if(url.pathname === "/data/versoes.json"){
      e.respondWith(fetch(pedido).then(r=>guardar(CACHE_DADOS, url.pathname, r)).catch(()=>caches.match(url.pathname)));
      return;
    }
    // endereço com ?v=<versão>: o guardado é exatamente este conteúdo; da rede, troca a versão velha pela nova.
    // Sem rede, qualquer versão guardada daquele arquivo serve.
    if(url.searchParams.has("v")){
      e.respondWith(caches.match(pedido).then(guardado=>guardado || fetch(pedido).then(async r=>{
        if(r.ok){ const c = await caches.open(CACHE_DADOS); await c.delete(url.pathname, { ignoreSearch: true }); await c.put(pedido, r.clone()); }
        return r;
      }).catch(()=>caches.match(pedido, { ignoreSearch: true }))));
      return;
    }
    // sem versão (lista de versões indisponível): responde do que está guardado e atualiza por trás
    e.respondWith(caches.match(pedido, { ignoreSearch: true }).then(guardado=>{
      const rede = fetch(pedido).then(r=>guardar(CACHE_DADOS, pedido, r));
      if(guardado){ rede.catch(()=>{}); return guardado; }
      return rede;
    }));
    return;
  }
  // app.js, style.css (têm a versão no endereço), fontes, ícones e mapa: o guardado serve; senão rede
  e.respondWith(caches.match(pedido).then(guardado=>guardado || fetch(pedido).then(r=>guardar(CACHE_APP, pedido, r))));
});
