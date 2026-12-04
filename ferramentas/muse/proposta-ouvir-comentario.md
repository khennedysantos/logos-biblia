# Proposta: botão "Ouvir" no comentário (Calvino e Henry)

Data: 2026-12-04. Base: `main` do repositório `khennedysantos/logos-biblia`, lida em clone de leitura.
Destino: branch `muse-fds` → Pull Request para a `main` (nunca commitar direto na `main`).
Regras do projeto (AGENTS.md): site 100% estático, sem servidor, sem frameworks, sem CDN,
sem API paga; ao mudar o `app.js`, rodar `python3 ferramentas/gerar_paginas.py` e incluir os
arquivos regenerados (o CI `verificar.yml` reprova PR com páginas defasadas).

## Resumo

Hoje o "Ouvir" lê o capítulo (`#btnOuvir` → `ouvirCapitulo()`) e as páginas avulsas
(confissões, catecismos, Pais, leituras: o próprio `ouvir.js` põe o botão). Falta o
comentário de Calvino e de Matthew Henry, que aparece em dois lugares no app:

1. **na gaveta do versículo** (celular, ou computador com a Estante fechada): a ação
   "Comentário" da barra do versículo abre a gaveta com o texto;
2. **na Estante Exegética** (`#colEstudo`, computador com `window.innerWidth >= 1060`):
   a aba "Comentário" (`#abasEstante .eaba[data-eaba="comentario"]`).

A proposta usa o `window.SolaOuvir.tocar(itens, opcoes)` que já existe, **sem mudar
nada no `ouvir.js`**: o `tocar()` já aceita itens `{texto, el, rot}`, destaca o
elemento lido, divide em trechos curtos e cai para a voz do navegador quando não há
áudio gravado. O que falta é só: montar os itens a partir do comentário na tela,
pôr o botão nos dois lugares e acrescentar os textos do botão em pt/en/es.

## O que o código real diz — divergências do plano

O plano supunha algumas coisas que o código atual não confirma. A proposta abaixo
já está ajustada ao código real; cada divergência está marcada com (D1) a (D7).

### (D1) Um só `<p class="comentario-texto">` por versículo, não vários parágrafos

O plano diz "cada parágrafo de `<p class="comentario-texto">` vira um item". No código
real, `htmlComentarioCorpo()` (`app.js:1702`) emite **um único** `<p
class="comentario-texto" data-cv="..." data-ca="..." data-vv="...">` por versículo,
com o texto inteiro do comentário daquele versículo (o `linkarRefsTexto()` só
transforma as referências citadas em links). A função de montagem usa
`querySelectorAll(".comentario-texto[data-cv]")` e, na prática, devolve **1 item**;
o laço continua valendo se um dia o texto vier em mais de um parágrafo.

### (D2) Na gaveta não há linha de autor acima do texto

O plano diz "ao lado do autor do comentário, na gaveta e na Estante". No código real:

- **Estante:** o autor está acima do texto, em `<p class="estante-sub">` — o ramo
  "comentario" de `atualizarEstudo()` monta
  `` `<div class="estante-cartao"><p class="estante-sub">${esc(autor)}</p>${htmlComentarioCorpo(com, v, x, false)}</div>` ``
  (`app.js:3214`). Aqui o botão vai **ao lado do autor, dentro do `.estante-sub`**.
- **Gaveta:** o autor **não** está acima do texto. O `htmlComentarioCorpo()` põe o
  autor depois do texto, na linha `<p class="fonte">Fonte: Calvino · …</p>`
  (`app.js:1716`). Por isso, na gaveta o botão vai no **cabeçalho da gaveta**
  (`.gaveta .rotulo`, o mesmo que mostra "Comentário" e o "✕ Fechar"), antes do
  botão de fechar — é o único lugar visível antes da leitura, e não mexe na
  função `gaveta()` (`app.js:1831`), usada por todas as gavetas.

### (D3) Não há áudio gravado do comentário — e não há "seguir"

O capítulo tem áudio gravado (`prepararAudio()`, `app.js:1861`, com
`AUDIO_SOLA = "https://khennedysantos.github.io/sola-audio/audio/"`, `app.js:1855`).
O comentário não tem. Por isso a chamada passa `audio: null` e `seguir: null`:
em `ouvir.js`, `temAudio()` (`ouvir.js:341`) devolve falso sem `op.audio.src` e o
`tocar()` (`ouvir.js:398`) entra no modo `"voz"` (voz do navegador), com os
mesmos controles da barra. Nada a gerar no `sola-audio` nesta tarefa.

### (D4) O idioma da fala não é o da tradução da Bíblia

O `ouvirCapitulo()` (`app.js:1881`) usa `{blivre:"pt-BR", kjv:"en-US",
rva:"es-ES"}[est.traducao]`, porque o capítulo é o texto da tradução aberta. No
comentário isso está errado: quando não há tradução em português, o texto na tela
é o inglês original (aviso `x.avisoIdiomaComentario`, `app.js:40`), mesmo com a
Bíblia em português. O idioma certo vem do comentário carregado: `com.__pt`
(`carregarComentario()`, `app.js:767`, só busca a tradução quando `emPT()`,
`app.js:724`). Regra: `com && com.__pt ? "pt-BR" : "en-US"`.

### (D5) Comentário longo na gaveta nasce recolhido

Na gaveta, `htmlComentarioCorpo(com, v, x, true)` (`app.js:1796`) põe a classe
`recolhido` quando o texto tem mais de 1400 letras (`app.js:1711`), com o botão
`.ler-mais` (`ligarLerMais()`, `app.js:1720`). O `textContent` continua completo,
mas o destaque do `ouvir.js` (`marcar()`, `ouvir.js:260`) cairia em texto
escondido. A função abaixo remove o `recolhido` e atualiza o botão "Ler mais"
antes de começar. Na Estante o resumo é `false` (`app.js:3214`), então não há
recolhido lá.

### (D6) Sem comentário, não há botão

Quando não há comentário para o versículo ou para o livro, `htmlComentarioCorpo()`
devolve só `<p class="comentario-texto">` com `x.semComentario` ou
`x.semLivroCalvin` (`app.js:1706`) — **sem** `data-cv`. O botão só é inserido
quando existe `.comentario-texto[data-cv]` no container, então nunca aparece um
"Ouvir" que leria o aviso de "não há comentário".

### (D7) Não reutilizar o `id="btnOuvir"`

O botão do capítulo é `id="btnOuvir"`, classe `chip-so-texto` (`app.js:1319`). O
novo botão usa só a classe `chip-so-texto` mais a classe `ouvir-comentario`, **sem
id**, para não duplicar identificador (a gaveta e a Estante nunca mostram o
comentário ao mesmo tempo — `acaoVerso()` desvia para a Estante quando
`bancadaAtiva()`, `app.js:1763` — mas não custa nada não depender disso).
O `ouvir.js` guarda um só `e.botao` (`ouvir.js:400`) e marca `aria-pressed` e a
classe `ativo` nele (`ouvir.js:257` e `ouvir.js:331`); passar o botão novo em
`opcoes.botao` faz o estado dele acompanhar a leitura, como já acontece com o
`#btnOuvir`.

## Onde pôr o botão

### Gaveta do versículo

Em `acaoVerso()`, ramo `acao === "comentario"` (`app.js:1793`), logo depois das
linhas que já existem:

```js
gavetas.innerHTML = gaveta(x.comentario, htmlComentarioCorpo(com, v, x, true));  // app.js:1796, já existe
ligarLerMais(gavetas, x);                                                        // app.js:1797, já existe
aplicarTrechos(gavetas);                                                         // app.js:1798, já existe
const rot = gavetas.querySelector(".gaveta .rotulo");
if(rot && gavetas.querySelector(".comentario-texto[data-cv]"))
  rot.insertBefore(botaoOuvirComentario(gavetas), rot.querySelector("button"));  // antes do "✕ Fechar"
```

O `.gaveta .rotulo` é flex com `space-between` (`style.css:305`), então o botão
entra entre o título "Comentário" e o fechar. Não mudar a função `gaveta()`
(`app.js:1831`): ela é usada pelas quatro gavetas.

### Estante Exegética

Em `atualizarEstudo()`, ramo `est.estudoAba === "comentario"` (`app.js:3210`),
logo depois das linhas que já existem:

```js
corpo.innerHTML = `<div class="estante-cartao"><p class="estante-sub">${esc(autor)}</p>${htmlComentarioCorpo(com, v, x, false)}</div>`;  // app.js:3214, já existe
aplicarTrechos(corpo);                                                                                                                            // app.js:3215, já existe
const sub = corpo.querySelector(".estante-cartao .estante-sub");
if(sub && corpo.querySelector(".comentario-texto[data-cv]")) sub.appendChild(botaoOuvirComentario(corpo));
```

O botão fica ao lado do nome do autor ("João Calvino" ou "Matthew Henry", sem o
ano e o "domínio público": `autorComentario(com, x).split(" (")[0]`, `app.js:3213`).

Nos dois lugares o botão só é criado quando `window.SolaOuvir` existe (sem
`speechSynthesis` o `ouvir.js` define `window.SolaOuvir = null`, `ouvir.js:21`) —
o mesmo guarda que o capítulo usa em `app.js:1319`.

## A função que monta os itens

Colocar em `app.js`, logo depois de `ouvirCapitulo()` (que termina em
`app.js:1899`, antes de `vizinhos()`), para ficar junto do outro "Ouvir":

```js
/* Ouvir o comentário (Calvino/Henry) do versículo: os parágrafos de
   <p class="comentario-texto"> vão para o /ouvir.js, que lê com a voz do
   navegador e destaca o parágrafo lido. Não há áudio gravado do comentário
   nem "seguir": só voz, como o capítulo sem áudio. */
async function ouvirComentario(raiz, botao){
  if(!window.SolaOuvir || !raiz) return;
  const x = t();
  const els = [...raiz.querySelectorAll(".comentario-texto[data-cv]")];
  if(!els.length) return;
  const com = await carregarComentario(est.livro, est.cap);   // em cache: sem fetch novo
  const lang = com && com.__pt ? "pt-BR" : "en-US";           // sem tradução pt, o texto na tela é o inglês
  const itens = els.map((el)=>{
    const v = +el.dataset.vv || est.versoEstudo || 1;
    const autor = ((el.dataset.ca === "henry" ? x.autorHenry : x.autorCalvin) || "").split(" (")[0];
    return { texto: el.textContent.replace(/\s+/g, " ").trim(),
             el, rot: autor ? autor + " · " + refStr(est.livro, est.cap, v) : refStr(est.livro, est.cap, v) };
  }).filter((it)=>it.texto);
  if(!itens.length) return;
  const v0 = +els[0].dataset.vv || 1;
  // comentário longo na gaveta nasce recolhido: abrir antes de ler, senão o destaque cai em texto escondido
  els.forEach((el)=>{
    if(!el.classList.contains("recolhido")) return;
    el.classList.remove("recolhido");
    const lm = el.parentElement.querySelector(".ler-mais");
    if(lm){ lm.textContent = x.lerMenos; lm.setAttribute("aria-expanded", "true"); }
  });
  window.SolaOuvir.tocar(itens, { lang, titulo: x.comentario + " · " + refStr(est.livro, est.cap, v0),
    inicio: 0, botao: botao || null, audio: null, seguir: null });
  contar("ferr:ouvir-comentario");
}

/* Cria o botão "Ouvir o comentário" e liga o clique. `raiz` é o container que
   contém o <p class="comentario-texto">: `gavetas` na gaveta, `corpo` na Estante. */
function botaoOuvirComentario(raiz){
  const x = t();
  const b = document.createElement("button");
  b.type = "button";
  b.className = "chip-so-texto ouvir-comentario";
  b.setAttribute("aria-pressed", "false");
  b.innerHTML = ico("som") + " " + x.ouvirComentario;
  b.addEventListener("click", (ev)=>{
    ev.stopPropagation();
    if(window.SolaOuvir.ativo()) window.SolaOuvir.parar();
    else ouvirComentario(raiz, b);
  });
  return b;
}
```

Por que cada detalhe:

- **`texto` via `textContent`:** tira os links que `linkarRefsTexto()` pôs no meio do
  comentário e os `<mark class="mc">` que `aplicarTrechos()` (`app.js:3434`) põe
  nos trechos marcados — o `ouvir.js` já trata o resto (`falado()`,
  `ouvir.js:134`, tira os `[n]`, transforma "João 3:16" em "João 3, versículo 16"
  e divide em trechos de ~220 letras, `trechos()`, `ouvir.js:142`).
- **`el`:** o `ouvir.js` destaca o parágrafo lido com a classe `.ouvindo` e rola
  até ele (`marcar()`, `ouvir.js:260`).
- **`rot`:** é o que a barra mostra; usa o mesmo padrão de `autorComentario(...).
  split(" (")[0]` que o código já usa em `app.js:3213` e `app.js:3479`, e
  `refStr()` (`app.js:863`), igual ao `ouvirCapitulo()` (`app.js:1895`).
- **`lang`:** ver (D4) acima. `carregarComentario()` usa o cache
  `est.cacheComent`, então a chamada aqui não baixa o JSON de novo.
- **`audio: null, seguir: null`:** ver (D3). Sem `seguir`, no fim a barra mostra
  "Fim da leitura" sem "Continuar:" (`atualizarBarra()`, `ouvir.js`, ramo `fim`).
- **`contar("ferr:ouvir-comentario")`:** evento separado do `ferr:ouvir` do
  capítulo (`app.js:1898`), para medir a adoção. O `contar()` (`app.js:5151`)
  aceita o formato (`ferr:` + até 24 caracteres: `ouvir-comentario` tem 16).
- **Alternar (tocar/parar):** igual ao `#btnOuvir` (`app.js:1377`). Se o capítulo
  estiver tocando e a pessoa tocar em "Ouvir o comentário", o primeiro toque
  para o capítulo; o segundo começa o comentário. É o comportamento que já
  existe entre dois botões "Ouvir" — não inventar um segundo estado.
- **Fechar a gaveta no meio da leitura não para o áudio:** igual ao capítulo
  (rolar para longe não para a leitura); a barra tem "Parar e fechar". Se o
  mantenedor preferir parar ao fechar, é uma linha em `fecharGavetas()`
  (`app.js:1552`) — fora do escopo desta proposta.

## Os textos do botão em pt/en/es (objeto UI do app.js)

Acrescentar a chave `ouvirComentario` logo depois da chave `ouvir:` em cada um
dos três blocos do objeto `UI` (`const UI = {`, `app.js:5`):

| idioma | linha do `ouvir:` | texto novo |
|---|---|---|
| pt | `app.js:13` | `ouvirComentario:"Ouvir o comentário"` |
| en | `app.js:174` | `ouvirComentario:"Listen to the commentary"` |
| es | `app.js:335` | `ouvirComentario:"Escuchar el comentario"` |

Exemplo (pt, `app.js:13`):

```js
leituraCorrida:"Leitura contínua", prefNumeros:"Contar minha visita nos números públicos (anônimo)", soTexto:"Só o texto", ouvir:"Ouvir", ouvirComentario:"Ouvir o comentário", ouvirOrig:"O texto original não tem voz: escolha uma tradução para ouvir", capituloFalado:"capítulo", dicaGesto:"Arraste para o lado para trocar de capítulo",
```

Chaves já existentes e reutilizadas (não criar de novo): `x.comentario`
("Comentário"), `x.fonte`, `x.lerMais` / `x.lerMenos`, `x.autorCalvin`
("João Calvino (1509–1564), domínio público") e `x.autorHenry` ("Matthew Henry
(1662–1714), domínio público"), `x.semComentario` e `x.semLivroCalvin`.

Opcional, fora do mínimo: o cartão "Como usar" já explica o "Ouvir" do capítulo
(`ACOES_AJUDA`, `app.js:503` pt / `539` en / `575` es) e o "Comentário"
(`app.js:510` pt / `546` en / `582` es). Se o mantenedor quiser, basta
acrescentar "e os comentários" no texto do "Ouvir" nos três idiomas — não é
obrigatório para o botão funcionar.

## CSS mínimo (style.css)

O botão usa `.chip-so-texto`, que já existe (`style.css:1357`, com o estado
`.ativo` em `style.css:1360`, igual ao do capítulo). Só faltam dois ajustes,
perto da linha 1360:

```css
/* botão "Ouvir o comentário": dentro do cabeçalho da gaveta, a regra
   .gaveta .rotulo button (mais específica) tiraria a borda do chip */
.gaveta .rotulo .chip-so-texto{border:1px solid var(--fio);border-radius:999px;padding:.28rem .75rem;
  font-size:.7rem;letter-spacing:.02em;text-transform:none;font-weight:700;background:var(--painel);color:var(--tinta)}
.gaveta .rotulo .chip-so-texto.ativo{background:var(--tinta);color:var(--papel);border-color:var(--tinta)}
/* na Estante, o autor está em caixa-alta pequena: o botão não herda isso */
.estante-sub .chip-so-texto{text-transform:none;letter-spacing:.02em;font-size:.68rem;margin-left:.5rem;vertical-align:middle}
```

Sem isso, na gaveta o botão herdaria `.gaveta .rotulo button` (`style.css:307`:
sem borda, texto simples) e na Estante herdaria o `text-transform:uppercase` e
o `letter-spacing:.16em` do `.estante-sub` (`style.css:458`). O ícone vem de
`ico("som")` (`app.js:725`, símbolo `#i-som` em `index.html:51`), igual ao
`#btnOuvir`.

## O que NÃO muda

- **`ouvir.js`: intocado.** O `tocar(itens, op)` (`ouvir.js:398`, documentado em
  `ouvir.js:396`, exposto em `window.SolaOuvir`, `ouvir.js:423`) já aceita itens
  com `el` e `rot`, `opcoes.botao`, `opcoes.inicio`, `opcoes.lang`,
  `opcoes.titulo` e `opcoes.audio` nulo. A barra, a velocidade, a escolha de voz,
  o destaque e o "Parar e fechar" são os mesmos do capítulo.
- **Nenhuma página gerada** (`biblia/`, `lexico/`, `confissoes/` etc.) e nenhum
  arquivo em `data/` — o comentário continua vindo de
  `data/commentaries/{calvin,henry}/` via `carregarComentario()`.
- **Nenhum texto de comentário é alterado** (regra 3 do AGENTS.md: dados já
  traduzidos não se tocam).
- **Nada de áudio novo:** sem geração no `sola-audio`, sem `prepararAudio()`.

## Passo a passo para integrar (Claude)

1. `git fetch origin main`, criar a branch `muse-fds` a partir de `origin/main`.
   Nunca commitar na `main`.
2. `app.js`: acrescentar `ouvirComentario` no `UI` (pt `app.js:13`, en
   `app.js:174`, es `app.js:335`).
3. `app.js`: acrescentar `ouvirComentario()` e `botaoOuvirComentario()` depois de
   `ouvirCapitulo()` (`app.js:1881–1899`).
4. `app.js`: gancho na gaveta, em `acaoVerso()` depois de `aplicarTrechos(gavetas)`
   (`app.js:1798`); gancho na Estante, em `atualizarEstudo()` depois de
   `aplicarTrechos(corpo)` (`app.js:3215`).
5. `style.css`: acrescentar as três regras perto de `.chip-so-texto`
   (`style.css:1357`).
6. Rodar `node --check app.js` e `python3 ferramentas/gerar_paginas.py` (regra 5
   do AGENTS.md: mudar `app.js` obriga regenerar; o CI `verificar.yml` confere).
7. Testar no navegador (ver abaixo), nos dois motores do CI (Chromium e WebKit).
8. Abrir o PR `muse-fds` → `main` com a lista do que foi entregue.

## Testes no navegador (checklist)

1. Abrir João 3:16, tocar no versículo → "Comentário" (largura < 1060 px, gaveta):
   o botão "Ouvir o comentário" aparece no cabeçalho da gaveta.
2. Tocar no botão: lê o comentário de Calvino em voz alta, destaca o parágrafo,
   a barra mostra "Calvino · Jo 3:16"; pausar, "Trecho anterior", "Próximo
   trecho" e a velocidade funcionam.
3. Comentário longo (ex.: Rm 8:28, se passar de 1400 letras): nasce recolhido e
   abre sozinho ao tocar em "Ouvir o comentário"; o botão "Ler mais" vira
   "Recolher".
4. Computador largo (≥ 1060 px): abrir a Estante, aba "Comentário": o botão
   aparece ao lado de "João Calvino" e lê o mesmo texto; trocar de versículo
   pela Estante ("Acompanhar a leitura") atualiza o botão para o versículo novo.
5. Livro sem comentário de Calvino (ex.: um livro só com Henry): o botão lê o
   texto de Henry e a barra mostra "Matthew Henry · …".
6. Versículo sem comentário: o botão **não** aparece (só o aviso "Ainda não há
   comentário para este versículo").
7. Comentário só em inglês (sem tradução pt): a voz lida é em inglês.
8. Aparelho sem voz em português: aparece o aviso `semVoz` do `ouvir.js`,
   como no capítulo.
9. Fechar a gaveta no meio da leitura: o áudio continua e a barra permite
   parar; abrir outro versículo e tocar no "Ouvir" dele troca a leitura.
10. Tema escuro: o botão e a barra mantêm o contraste (o `.chip-so-texto`
    já é usado no tema escuro pelo `#btnOuvir`).

## Validação — todos os nomes citados existem no código

| Nome citado | Onde existe |
|---|---|
| `window.SolaOuvir.tocar(itens, op)` | `ouvir.js:398`, exposto em `ouvir.js:423` |
| `window.SolaOuvir.parar()`, `.ativo()` | `ouvir.js:325`, `ouvir.js:423` |
| `temAudio()` | `ouvir.js:341` |
| `marcar()`, `falado()`, `trechos()` | `ouvir.js:260`, `ouvir.js:134`, `ouvir.js:142` |
| `e.botao` (aria-pressed / classe `ativo`) | `ouvir.js:400`, `ouvir.js:257`, `ouvir.js:331` |
| `window.SolaOuvir = null` sem voz | `ouvir.js:21` |
| `const UI = {`, `ouvir:` pt/en/es | `app.js:5`; `app.js:13`, `app.js:174`, `app.js:335` |
| `t()` | `app.js:720` |
| `ico("som")`, `const ico` | `app.js:1319`; `app.js:725`; símbolo `#i-som` em `index.html:51` |
| `ouvirCapitulo()` | `app.js:1881` |
| `prepararAudio()`, `AUDIO_SOLA` | `app.js:1861`, `app.js:1855` |
| `carregarComentario()`, `com.__pt`, `emPT()` | `app.js:767`; `app.js:724` |
| `comentarioProximo()`, `autorComentario()`, `autorDoLivro()` | `app.js:797`, `app.js:795`, `app.js:794` |
| `htmlComentarioCorpo()` | `app.js:1702` |
| `ligarLerMais()` | `app.js:1720` |
| `aplicarTrechos()` | `app.js:3434` |
| `acaoVerso()`, ramo `"comentario"` | `app.js:1744`, `app.js:1793` |
| `gaveta()` | `app.js:1831` |
| `fecharGavetas()` | `app.js:1552` |
| `bancadaAtiva()` | `app.js:1295` |
| `atualizarEstudo()`, ramo `"comentario"` | `app.js:3121`, `app.js:3210` |
| `focarEstudo()` | `app.js:1530` |
| `#colEstudo`, `#abasEstante`, `#estudoCorpo` | `index.html:151`, `index.html:167`, `index.html:173` |
| `EABAS` | `app.js:922` |
| `montarBarra()` (botões `data-acao` do versículo) | `app.js:1590` |
| `refStr()`, `esc()` | `app.js:863`, `app.js:722` |
| `contar()` | `app.js:5151` |
| `x.autorCalvin`, `x.autorHenry`, `x.semComentario`, `x.semLivroCalvin`, `x.avisoIdiomaComentario`, `x.lerMais`, `x.lerMenos` | pt: `app.js:36`, `app.js:40`, `app.js:35`, `app.js:41`, `app.js:32`; en: `app.js:197`, `app.js:201`, `app.js:196`, `app.js:202`, `app.js:193`; es: `app.js:358`, `app.js:362`, `app.js:357`, `app.js:363`, `app.js:354` |
| `.chip-so-texto`, `.chip-so-texto.ativo` | `style.css:1357`, `style.css:1360` |
| `.gaveta .rotulo`, `.gaveta .rotulo button` | `style.css:305`, `style.css:307` |
| `.estante-sub` | `style.css:458` |
| `.comentario-texto` | `style.css:314` |
