"""A tradução em português usada nas páginas geradas, nos sublinhados e nas conferências, num lugar só.

As traduções e as fichas delas ficam em data/books.json ("translations"), o mesmo arquivo que o app lê:
  id, name, lang    o código (a pasta em data/bibles/), o nome na tela e o idioma da interface
  padrao            a tradução que abre em cada idioma (uma por idioma); a do português é a TRAD daqui
  voz               o idioma da voz do aparelho no "Ouvir" (pt-BR)
  palavras          a pasta das palavras sublinhadas (data/palavras); sem o campo, a tradução não tem sublinhados
  audio             true = tem a voz gravada do sola-audio
  versao            o nome da edição, quando a tradução tem mais de uma ("Textus Receptus"); sai junto do nome no crédito
  base, edicao      o texto-base e a edição de onde o texto veio
  autores, licenca, licenca_url, url   o crédito, mostrado no painel "Fontes e licenças" e no pé das páginas
Para incluir uma tradução (com a licença em mãos): os 66 livros em data/bibles/<id>/, na numeração de versículos do Sola,
e a ficha dela em books.json. O app a oferece sozinho, sem mexer em código."""
import html, json
from pathlib import Path

DATA = Path(__file__).resolve().parent.parent / "data"
FICHAS = json.loads((DATA / "books.json").read_text(encoding="utf-8"))["translations"]
FICHA = next(t for t in FICHAS if t["lang"] == "pt" and t.get("padrao"))
TRAD = FICHA["id"]
TEXTO_PT = DATA / "bibles" / TRAD
PALAVRAS = DATA.parent / FICHA["palavras"]


def _link(url, texto):
    return f'<a href="{html.escape(url)}" rel="noopener">{html.escape(texto)}</a>'


def nome_completo(f):
    return f["name"] + (f" ({f['versao']})" if f.get("versao") else "")


def credito_curto(versao=False):
    """o pé das páginas: quem fez a tradução e a licença (o do app traz também a edição)"""
    f = FICHA
    return f'Texto bíblico em português: {_link(f["url"], nome_completo(f) if versao else f["name"])}, © {html.escape(f["autores"])} ({_link(f["licenca_url"], f["licenca"])})'


def credito_painel():
    """o começo do painel "Fontes e licenças" do app: uma frase por tradução"""
    partes = []
    for f in FICHAS:
        if f.get("autores"):
            partes.append(f'{html.escape(nome_completo(f))}: © {html.escape(f["autores"])}, {html.escape(f["edicao"])}, {_link(f["url"], "página do projeto")}, '
                          f'licença {_link(f["licenca_url"], f["licenca"])}. {html.escape(f["ajustes"])}')
        else:
            partes.append(f'{html.escape(f["name"])}: {html.escape(f["licenca"])}, {html.escape(f["edicao"])}.')
    return " ".join(partes)
