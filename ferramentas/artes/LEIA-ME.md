# Artes de divulgação do Sola

As artes do Instagram (feed 1080 × 1350 e stories 1080 × 1920) saem de um modelo só, com o visual do site. Quem pede a
arte escreve só os **textos**, num arquivo `.json` em `ferramentas/artes/pedidos/`. O GitHub Actions desenha as duas
imagens sozinho (workflow **Desenhar artes**) e deixa um `.zip` para baixar em *Artifacts*, no resumo da execução. Não
custa nada e não mexe no site.

Para testar no computador, com o Playwright instalado: `node ferramentas/artes/desenhar.cjs <nome>` grava em
`ferramentas/artes/saida/` (fora do git).

## Para o Muse (ou quem for escrever o pedido)

Você escreve **só o JSON**, sem HTML, CSS nem cores: o visual é fixo e é o do Sola. Salve como
`ferramentas/artes/pedidos/<data>-<assunto>.json`, por exemplo `2026-12-07-heidelberg-02.json` (minúsculas, sem acento,
sem espaço), num branch novo — nunca na `main`.

Há dois tipos.

### 1. `"tipo": "anuncio"`: novidade do site, recurso, convite

```json
{
 "tipo": "anuncio",
 "selo": "Novo",
 "chapeu": "Leituras clássicas",
 "titulo": "Lutero agora\nem *português*",
 "texto": "O Catecismo Menor e a Confissão de Augsburgo, traduzidos do texto em **domínio público**.",
 "itens": [
  {"icone": "livro", "texto": "Os textos completos, de graça"},
  {"icone": "pergunta", "texto": "\"Para entender\": onde, quando e por quê"},
  {"icone": "som", "texto": "Botão \"Ouvir\" em cada página"}
 ],
 "caixa": {"titulo": "Pedido de um leitor.", "texto": "O Lucas pediu, e nós fizemos. Quer ver outra obra no Sola? Conte pra gente."},
 "tela": "/leituras/lutero/catecismo-menor/",
 "tema": "claro"
}
```

### 2. `"tipo": "citacao"`: versículo, pergunta de catecismo, trecho de confissão, Calvino, Pais

```json
{
 "tipo": "citacao",
 "selo": "Domingo 2",
 "chapeu": "Catecismo de Heidelberg · 1563",
 "titulo": "Quantas coisas precisas *saber*?",
 "citacao": "Três coisas: primeira, **quão grandes são o meu pecado e a minha miséria**; segunda, como sou libertado de todos os meus pecados e da minha miséria; terceira, como devo ser grato a Deus por essa redenção.",
 "fonte": "Pergunta 2",
 "detalhe": "a resposta inteira em solabiblia.com.br/confissoes/heidelberg/2/",
 "tema": "escuro"
}
```

### Os campos

| Campo | O que é | Tamanho bom |
|---|---|---|
| `tipo` | `anuncio` ou `citacao` | — |
| `selo` | a pílula vermelha no canto de cima (opcional) | 1 a 3 palavras |
| `chapeu` | a linha pequena em maiúsculas acima do título | até ~35 letras |
| `titulo` | o título grande. `*palavra*` fica em itálico vermelho (use em 1 a 3 palavras, a ideia principal). `\n` quebra a linha | até ~45 letras |
| `texto` | (anúncio) um parágrafo curto. `**palavra**` fica em negrito | até ~160 letras |
| `itens` | (anúncio) até 3 linhas com ícone, cada uma uma vantagem concreta | até ~45 letras cada |
| `caixa` | (anúncio) o quadro vermelho, com `titulo` curto e `texto` | até ~140 letras |
| `tela` | (anúncio) a página do site que aparece no celular, começando com `/` (veja abaixo) | — |
| `rolar` | (opcional) quantos pixels rolar a página antes da foto, para mostrar outra parte | ex.: `600` |
| `citacao` | (citação) o texto citado, **copiado do site, palavra por palavra**. `**trecho**` fica em vermelho | até ~260 letras |
| `fonte` / `detalhe` | (citação) de onde é (`Romanos 8:28`, `Pergunta 2`, `Calvino sobre Rm 8:28`) e uma linha menor | — |
| `tema` | `claro` (papel) ou `escuro` (Vigília). Alterne entre um post e outro | — |
| `rodape` | (opcional) troca o "Gratuito e sem anúncios" | curto |

Ícones: `som`, `livro`, `seta`, `marcar`, `cruz`, `pergunta`, `estrela`, `coracao`, `lupa`, `mapa`, `relogio`,
`pessoas`, `check`, `casa`, `original`, `calendario`, `celular`, `pena`.

Se o texto for longo demais, o modelo diminui tudo até caber, e o log avisa "ficou apertado": nesse caso, corte o texto.

### As regras de conteúdo (as mesmas do site)

1. **Nunca invente endereço.** O campo `tela` e os endereços do texto precisam existir no site. Os certos são os que
   aparecem no navegador ao abrir a página em solabiblia.com.br (por exemplo `/biblia/joao/3/`,
   `/confissoes/heidelberg/1/`, `/confissoes/westminster/`, `/leituras/lutero/catecismo-menor/`, `/familia/`,
   `/planos/advento/`, `/atlas/belem/`, `/lexico/grego/26/`). Na dúvida, use `/`.
2. **Citação copiada do site**, nunca de outra tradução. A Bíblia é a Bíblia Livre; as confissões, catecismos, Calvino e
   os Pais são as traduções do próprio Sola. Nada da ARA, NVI ou outra tradução com direitos.
3. Tom do Sola: claro, sereno, sem exagero, sem "incrível!!!" e sem emoji. Fale como presbiteriano reformado ao irmão,
   sem atacar outras tradições.
4. Sempre verdadeiro: só anuncie o que o site já tem no ar.
5. Na legenda do post (fora da arte), termine com o endereço da página e "Gratuito e sem anúncios".

## Carrossel das aulas

`node ferramentas/artes/carrossel-aulas.cjs`, com o site servido na porta 8000, faz as 8 imagens de feed (1080 × 1350) que
apresentam as aulas de `/comece/`, em `ferramentas/artes/saida/aulas-1.png` a `aulas-8.png`. As telas e os títulos vêm do próprio
site; ao publicar uma etapa nova, acrescente a imagem dela na lista `slides` e mude o número de aulas da capa.
