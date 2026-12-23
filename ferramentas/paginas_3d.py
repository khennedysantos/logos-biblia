"""A área 3D do Sola: /3d/ (o índice das cenas) e /3d/<cena>/, a partir de data/cenas/<cena>.json.

Cada cena tem três partes:
- data/cenas/<id>.json: as medidas (cada uma com o versículo e o trecho que a dá), as paradas com o texto e os versículos que
  levam a cada parada. É escrito à mão;
- cenas/<id>.js: os modelos, que só podem usar as medidas do JSON (o que o texto não diz fica nas constantes NOSSO);
- cenas/motor.js: a câmera, as paradas, as medidas na tela e o painel, iguais em todas as cenas.

Este gerador confere que o trecho de cada medida está mesmo no versículo (Bíblia Livre) e que cada citação de Calvino está no
comentário dele, e para se não estiver. Todo o texto vai no HTML: sem WebGL ou sem JavaScript a página continua inteira.
Grava também data/cenas/indice.json, com os versículos que têm cena ("Ver em 3D" no app e nas páginas de versículo).

Chamado pelo gerar_paginas.py (não rode sozinho). As imagens de capa saem do ferramentas/fotos_3d.cjs."""
import hashlib, json, re
from html import escape as e

from paginas_confissoes import TOPO_NEUTRO
from paginas_pais import ESTILO_PAIS
from paginas_versiculos import pagina_versiculo
from traducao import TEXTO_PT

CENAS = ["arca-de-noe", "tabernaculo", "golias", "templo", "tumulo-vazio"]          # a ordem em /3d/
DESC = "Os lugares e objetos da Bíblia em 3D, nas medidas que o texto dá, com o versículo de cada uma."
# o topo é o das confissões, mas aqui a aba delas não está aberta
TOPO_3D = TOPO_NEUTRO
ESTILO_3D = ESTILO_PAIS + """<style>
.p3 main.lex{max-width:none;padding:0}
.p3-corpo{max-width:46rem;margin:0 auto;padding:1.4rem clamp(1rem,3.5vw,2.4rem) 3rem}
.p3-linha{display:flex;align-items:baseline;gap:.4rem 1rem;flex-wrap:wrap;padding:.6rem clamp(1rem,2vw,1.6rem)}
.p3-linha h1{margin:0;font-size:clamp(1.45rem,3.2vw,1.95rem);line-height:1.1}
.p3-linha a{font-size:.86rem;text-decoration:none}
.p3-linha .p3-ir{margin-left:auto}
.p3-cena{display:grid;grid-template-columns:minmax(0,1fr) minmax(21rem,25rem);height:calc(100vh - 6.6rem);height:calc(100svh - 6.6rem);min-height:30rem;
  border-block:1px solid var(--borda)}
#palco3d{position:relative;overflow:hidden;background:#cfae80;isolation:isolate}
#palco3d>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:opacity .6s}
.pronto3d #palco3d>img{opacity:0;pointer-events:none}
#tela3d{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;cursor:grab;opacity:0;transition:opacity .6s;outline-offset:-4px}
#tela3d:active{cursor:grabbing}
.pronto3d #tela3d{opacity:1}
#marcas3d{position:absolute;inset:0;pointer-events:none;overflow:hidden}
.marca3d{position:absolute;left:0;top:0;padding:0;border:0;background:none;pointer-events:auto;cursor:pointer;width:0;height:0}
.marca3d[hidden],.cota3d[hidden]{display:none}
.marca3d i{position:absolute;left:-22px;top:-22px;width:44px;height:44px}
.marca3d i::after{content:"";position:absolute;inset:16px;border-radius:50%;background:#fff8e8;border:2px solid #8c2d23;box-shadow:0 1px 6px rgba(0,0,0,.45)}
.marca3d span{position:absolute;left:var(--d,0);bottom:12px;transform:translateX(-50%);white-space:nowrap;padding:.28rem .6rem;border-radius:.3rem;
  background:rgba(29,24,17,.82);color:#fdf6e6;font:600 .8rem/1.2 var(--ui)}
.marca3d.so-ponto span{display:none}
.marca3d:hover i::after,.marca3d:focus-visible i::after{background:#8c2d23;border-color:#fff8e8}
.marca3d:hover span,.marca3d:focus-visible span{display:block;background:#8c2d23}
.cota3d{position:absolute;left:0;top:0;white-space:nowrap;padding:.2rem .5rem;border-radius:.25rem;background:rgba(29,24,17,.82);color:#ffe9b8;font:500 .8rem/1.25 var(--ui)}
.cota3d b{font-weight:700}
.cota3d small{margin-left:.45rem;color:#d8c9a6;font-size:.72rem}
.p3-botoes{position:absolute;right:.7rem;top:.7rem;display:flex;flex-direction:column;align-items:flex-end;gap:.4rem}
.p3-botoes button,.p3-anda button{border:1px solid rgba(255,248,232,.28);background:rgba(29,24,17,.76);color:#fdf6e6;border-radius:.35rem;cursor:pointer;
  font:600 .82rem/1.2 var(--ui);min-height:2.5rem;padding:.45rem .8rem}
.p3-botoes button[hidden]{display:none}
.p3-botoes button:hover,.p3-anda button:hover:not(:disabled){background:rgba(60,45,28,.92)}
.p3-botoes button[aria-pressed="true"]{background:#fff3d6;color:#3b2a12;border-color:#fff3d6}
.p3-anda{position:absolute;left:50%;bottom:.8rem;transform:translateX(-50%);display:flex;align-items:stretch;gap:.35rem;max-width:calc(100% - 1.2rem)}
.p3-anda button{min-width:2.9rem;font-size:1.25rem;padding:.2rem .7rem}
.p3-anda button:disabled{opacity:.4;cursor:default}
.p3-anda p{margin:0;min-width:11.5rem;padding:.38rem .9rem;border-radius:.35rem;background:rgba(29,24,17,.76);color:#fdf6e6;text-align:center;font:600 .92rem/1.25 var(--ui)}
.p3-anda small{display:block;color:#d8c9a6;font-size:.72rem;font-weight:500}
#planta3d{position:absolute;left:.7rem;top:.7rem;width:clamp(7.6rem,19vw,13rem);background:rgba(29,24,17,.76);border-radius:.35rem;padding:.35rem}
#planta3d svg{display:block;width:100%;height:auto;overflow:visible}
#planta3d svg.corta{overflow:hidden}
#planta3d .chao{fill:#d9b27a;fill-opacity:.2;stroke:#fdf6e6;stroke-width:.8}
#planta3d .porta{stroke:#d3564a;stroke-width:1.8}
#planta3d .tenda{fill:#e6b553;fill-opacity:.35;stroke:#f3cd7c;stroke-width:.8}
#planta3d .veu{stroke:#a9b8ff;stroke-width:1}
#planta3d a circle.toca{fill:transparent}
#planta3d a circle.ponto{fill:#fdf6e6}
#planta3d a:hover .ponto,#planta3d a:focus-visible .ponto{fill:#ffcf7a}
#planta3d a.aqui .ponto{fill:#ff8a78}
#planta3d .olho path{fill:#ff8a78;fill-opacity:.55}
#dica3d{position:absolute;left:50%;bottom:4.9rem;transform:translateX(-50%);margin:0;padding:.35rem .8rem;border-radius:1rem;background:rgba(29,24,17,.6);color:#fdf6e6;
  font:500 .8rem/1.3 var(--ui);white-space:nowrap;pointer-events:none;transition:opacity .4s}
.mexeu #dica3d{opacity:0}
html:not(.pronto3d) .p3-botoes,html:not(.pronto3d) .p3-anda,html:not(.pronto3d) #planta3d,html:not(.pronto3d) #dica3d{visibility:hidden}
#falta3d{position:absolute;left:50%;bottom:1rem;transform:translateX(-50%);margin:0;width:max-content;max-width:calc(100% - 2rem);padding:.5rem .9rem;border-radius:.35rem;
  background:rgba(29,24,17,.8);color:#fdf6e6;font:500 .86rem/1.4 var(--ui);text-align:center}
.pronto3d #falta3d{display:none}
#painel3d{overflow-y:auto;overscroll-behavior:contain;padding:1.1rem 1.3rem 2rem;border-left:1px solid var(--borda);background:var(--painel)}
.p3-parada h2{border:0;padding:0;margin:0 0 .5rem;font-size:1.75rem;line-height:1.15}
.p3-parada .p3-texto{font:400 1.08rem/1.6 var(--escritura);margin:0 0 1rem}
.p3-parada h3{font:600 .95rem/1.3 var(--ui);margin:1.3rem 0 .4rem;color:var(--tinta)}
.p3-versos{list-style:none;margin:0;padding:0}
.p3-versos li{margin:0 0 .6rem;font:400 1.02rem/1.55 var(--escritura);color:var(--tinta-2)}
.p3-versos a{font:600 .8rem/1 var(--ui);text-decoration:none;white-space:nowrap;margin-right:.3rem}
.p3-med{display:grid;grid-template-columns:1fr auto;margin:0;font-size:.9rem}
.p3-med dt,.p3-med dd{margin:0;padding:.34rem 0;border-bottom:1px solid var(--borda)}
.p3-med dt{color:var(--tinta-2)}
.p3-med dd{text-align:right;padding-left:1rem;font-weight:600}
.p3-med small{font-weight:400;color:var(--suave);margin-left:.35rem}
.p3-calvino{margin:0;font:italic 400 1.05rem/1.6 var(--escritura);color:var(--tinta-2)}
.p3-calvino footer{font:500 .82rem/1.4 var(--ui);margin-top:.3rem}
.p3-nosso{margin:0;padding:.7rem .85rem;background:var(--rubrica-suave);border-radius:.35rem;font-size:.9rem;line-height:1.5;color:var(--tinta-2)}
.fichas3d{display:flex;flex-wrap:wrap;gap:.4rem;margin:0 0 1rem}
.fichas3d p{flex-basis:100%;margin:0 0 .1rem;font-size:.88rem;color:var(--suave)}
.fichas3d button{min-height:2.5rem;padding:.35rem .75rem;border:1px solid var(--borda);border-radius:.35rem;background:var(--papel);color:var(--suave);font:600 .82rem/1.2 var(--ui);cursor:pointer;text-decoration:line-through}
.fichas3d button[aria-pressed="true"]{color:var(--tinta);border-color:var(--ouro);background:var(--hover);text-decoration:none}
.p3-corpo .p3-parada{padding:1.6rem 0 .6rem;border-bottom:1px solid var(--borda)}
.p3-ver{display:inline-block;margin:.9rem 0 .4rem;font-weight:600;font-size:.88rem}
.p3-tabela{width:100%;border-collapse:collapse;font-size:.88rem;margin:.8rem 0}
.p3-tabela th,.p3-tabela td{text-align:left;vertical-align:top;padding:.5rem .6rem .5rem 0;border-bottom:1px solid var(--borda)}
.p3-tabela td:nth-child(2){white-space:nowrap;font-weight:600}
.p3-tabela td:nth-child(3){color:var(--tinta-2);font-family:var(--escritura);font-size:1rem;line-height:1.45}
.p3-tabela td a{font:600 .8rem/1 var(--ui);white-space:nowrap;text-decoration:none}
.p3-contas li{margin:.4rem 0}
.cheio3d,.cheio3d body{overflow:hidden}
.cheio3d .p3-cena{position:fixed;inset:0;z-index:60;height:100%;min-height:0;border:0;background:var(--papel)}
.p3-lista{display:grid;grid-template-columns:1fr 1fr;gap:1.9rem 1.5rem;margin-top:1.6rem}
.p3-lista .p3-capa:first-child{grid-column:1/-1}
.p3-capa{display:block;color:inherit;text-decoration:none}
.p3-capa img{display:block;width:100%;height:auto;aspect-ratio:1200/630;object-fit:cover;border-radius:.5rem}
.p3-capa h2{border:0;padding:0;margin:.8rem 0 .2rem;font-size:1.7rem}
.p3-capa:hover h2{color:var(--rubrica)}
.p3-capa p{margin:.1rem 0;color:var(--tinta-2)}
@media (max-width:640px){.p3-lista{grid-template-columns:1fr}}
@media (max-width:860px){
  .p3-cena{display:block;height:auto;min-height:0}
  #palco3d{height:62vh;height:62svh;min-height:22rem}
  #painel3d{overflow:visible;border-left:0;border-top:1px solid var(--borda);padding:1.1rem 1rem 2rem}
  .p3-linha{padding:.5rem 1rem;flex-wrap:nowrap;align-items:center}
  .p3-linha a{white-space:nowrap;margin-left:auto}
  .p3-linha .p3-ir{display:none}
  .p3-botoes button{font-size:.78rem;padding:.4rem .65rem}
  .marca3d span,.cota3d{font-size:.74rem}
  .cheio3d .p3-cena{display:grid;grid-template-columns:none;grid-template-rows:minmax(0,1fr) minmax(0,34svh)}
  .cheio3d #palco3d{height:auto;min-height:0}
  .cheio3d #painel3d{overflow-y:auto;padding-bottom:calc(1.5rem + env(safe-area-inset-bottom))}
}
</style>"""


def gerar(raiz, site, livros, slug_livro, cortar, cabeca_seo, css):
    info = {b["id"]: b for b in livros}
    textos, calvino = {}, {}

    def verso(ref):
        l, c, v = ref.split(".")
        if l not in textos:
            textos[l] = json.loads((TEXTO_PT / f"{l}.json").read_text(encoding="utf-8"))
        return textos[l][int(c) - 1][int(v) - 1]

    def rot(ref):
        l, c, v = ref.split(".")
        return f'{info[l]["pt"]} {c}:{v}'

    def link(ref):
        l, c, v = ref.split(".")
        return f'<a href="/biblia/{slug_livro(info[l]["pt"])}/{c}/{v}/">{e(rot(ref))}</a>'

    def num(n):
        return str(n).replace(".", ",")

    versao = lambda arq: f"/{arq}?v=" + hashlib.sha1((raiz / arq).read_bytes()).hexdigest()[:10]
    urls, indice, cartoes = [], {}, []
    for cid in CENAS:
        d = json.loads((raiz / "data" / "cenas" / f"{cid}.json").read_text(encoding="utf-8"))
        med = {m["id"]: m for m in d["medidas"]}
        for m in d["medidas"]:
            assert m["trecho"].lower() in verso(m["ref"]).lower(), f'{cid}: a medida {m["id"]} não está em {m["ref"]}: "{m["trecho"]}"'
        nomes = {p["id"]: p["nome"] for p in d["paradas"]}

        def valor(m):
            if m.get("un") == "":
                return num(m["valor"])
            if m.get("un") in ("siclos", "arráteis"):   # peso: 1 siclo = d["siclo"] gramas; 1 arrátel (a libra romana) = d["libra"]
                kg = m["valor"] * d["siclo" if m["un"] == "siclos" else "libra"] / 1000
                return f'{num(m["valor"])} {m["un"]} <small>{num(round(kg, 1) if kg < 10 else round(kg))} kg</small>'
            metros = m["valor"] * d["covado"]
            metros = round(metros + 1e-9, 2 if metros < 10 else 1)
            return f'{num(m["valor"])} {"côvado" if m["valor"] == 1 else "côvados"} <small>{num(int(metros) if metros == int(metros) else metros)} m</small>'

        def versos(refs):
            return '<ul class="p3-versos">' + "".join(f"<li>{link(r)} {e(verso(r))}</li>" for r in refs) + "</ul>"

        secoes, autores = [], []
        for p in d["paradas"]:
            quem = "calvino" if "calvino" in p else "henry"   # Calvino não comentou Samuel nem Reis: ali entra Matthew Henry
            autor = {"calvino": "Calvino", "henry": "Matthew Henry"}[quem]
            autores.append({"calvino": "João Calvino", "henry": "Matthew Henry"}[quem])
            ref, frase = p[quem]
            l, c, v = ref.split(".")
            pasta = {"calvino": "calvin", "henry": "henry"}[quem]
            com = calvino.setdefault((quem, l, c), json.loads((raiz / "data" / "commentaries" / pasta / "pt" / l / f"{c}.json").read_text(encoding="utf-8")))
            assert frase in com[v], f'{cid}: a citação de {autor} em {p["id"]} não está em {ref}'
            frase = frase[0].upper() + frase[1:]
            medidas = "".join(f'<dt>{e(med[i]["nome"])}</dt><dd>{valor(med[i])}</dd>' for i in p["medidas"])
            secoes.append(
                f'<section class="p3-parada" id="t-{p["id"]}"><h2>{e(p["titulo"])}</h2><p class="p3-texto">{e(p["texto"])}</p>'
                + (f'<h3>As medidas</h3><dl class="p3-med">{medidas}</dl>' if medidas else "")
                + f'<h3>O que o texto diz</h3>{versos(p["versos"])}'
                + f'<h3>O que o texto não diz</h3><p class="p3-nosso">{e(p["escolhas"])}</p>'
                + f'<h3>{autor}</h3><blockquote class="p3-calvino">“{e(frase)}.”<footer>Comentário a {link(ref)}</footer></blockquote>'
                + f'<h3>Na mesma Bíblia</h3>{versos(p["tambem"])}</section>')
            assert p["id"] != "", cid
        for l, faixas in d["versiculos"].items():
            for c, a, b, alvo in faixas:
                assert alvo in nomes and 1 <= a <= b <= len(textos[l][c - 1] if l in textos else (verso(f"{l}.1.1"), textos[l][c - 1])[1]), (cid, l, c, a, b, alvo)
                indice.setdefault(l, []).append([c, a, b, cid, alvo, d["nome"] if alvo == "visao" else nomes[alvo]])

        tabela = "".join(f'<tr><td>{e(m["nome"])}</td><td>{valor(m)}</td><td>“{e(m["trecho"])}” {link(m["ref"])}</td></tr>' for m in d["medidas"])
        leve = {"covado": d["covado"], "medidas": [{"id": m["id"], "valor": m["valor"]} for m in d["medidas"]],
                "paradas": [{k: p[k] for k in ("id", "nome", "zona")} for p in d["paradas"]]}
        titulo = f'{d["nome"]} em 3D'
        url = f"/3d/{cid}/"
        capa = f"/cenas/img/{cid}.jpg"
        scripts = json.dumps([versao("vendor/three/three.min.js"), versao("cenas/motor.js"), versao(f"cenas/{cid}.js"), versao("cenas/andar.js")] + ([versao("cenas/cenario.js")] if cid != "tabernaculo" else []))
        html = (
            f'<div class="p3-linha"><h1>{e(titulo)}</h1><a href="/3d/">Todas as cenas</a><a class="p3-ir" href="#texto">Ler tudo em texto</a></div>'
            f'<div class="p3-cena"><div id="palco3d"><img src="{capa}" alt="" width="1600" height="900">'
            f'<canvas id="tela3d" tabindex="0" role="img" aria-label="{e(titulo)}: arraste ou use as setas do teclado para girar; clique no chão, ou use as teclas W, A, S e D, para andar"></canvas><div id="marcas3d"></div>'
            f'{PLANTAS[cid]()}<div class="p3-botoes"><button type="button" id="btAndar" aria-pressed="false" hidden><span>Andar a pé</span></button><button type="button" id="btMedidas" aria-pressed="false">Medidas</button>'
            f'<button type="button" id="btCena"><span></span></button><button type="button" id="btCheio" aria-pressed="false"><span>Tela cheia</span></button></div>'
            '<p id="dica3d">Toque no chão para andar, arraste para olhar</p>'
            '<div class="p3-anda"><button type="button" id="antes3d" aria-label="Parada anterior">‹</button><p aria-live="polite"><span id="nome3d"></span>'
            '<small id="conta3d"></small></p><button type="button" id="depois3d" aria-label="Próxima parada">›</button></div>'
            f'<p id="falta3d">Carregando a cena…</p></div><aside id="painel3d" aria-label="Explicação">{secoes[0].replace(chr(34) + "t-visao" + chr(34), chr(34) + "p-inicio" + chr(34))}</aside></div>'
            f'<div class="p3-corpo" id="texto"><p class="lex-resumo">{e(d["desc"])}</p>{"".join(secoes)}'
            f'<h2 id="medidas">Confira as medidas</h2><p>A cena é desenhada a partir desta tabela: cada número vem com o trecho da Bíblia Livre de onde saiu.</p>'
            f'<table class="p3-tabela"><thead><tr><th>Peça</th><th>Medida</th><th>No texto</th></tr></thead><tbody>{tabela}</tbody></table>'
            f'<h2>As contas que fecham</h2><ul class="p3-contas">{"".join(f"<li>{e(x)}</li>" for x in d["contas"])}</ul>'
            f'<h2>Quanto é um côvado</h2><p>{e(d["covado_nota"])}</p>'
            f'<p class="fonte">Cena, modelos e textos do Sola. Texto bíblico: Bíblia Livre. Comentário: {" e ".join(dict.fromkeys(autores))}, em tradução automática. '
            'Desenho em 3D com three.js (MIT).</p></div>'
            f'<script type="application/json" id="dados3d">{json.dumps(leve, ensure_ascii=False, separators=(",", ":"))}</script>'
            f'<script type="module">const F=document.getElementById("falta3d");try{{const [T,m,c,a,k]=await Promise.all({scripts}.map(u=>import(u)));m.abrir(T,c,k,a);window.SolaContar&&SolaContar("ferr:tresd")}}'
            'catch(x){console.warn(x);F.textContent="Seu navegador não abriu a cena em 3D. A explicação de cada peça está logo abaixo, em texto."}</script>')
        seo = cabeca_seo(site + url, titulo, d["desc"], "article", [("Sola", "/"), ("Sola em 3D", "/3d/"), (d["nome"], url)]).replace("/og.png", f"/cenas/img/{cid}-og.jpg")
        arq = raiz / "3d" / cid / "index.html"
        arq.parent.mkdir(parents=True, exist_ok=True)
        arq.write_text(pagina_versiculo(f"{titulo} | Sola", d["desc"], css, html, seo, ESTILO_3D, TOPO_3D, "cf-pag p3"), encoding="utf-8")
        urls.append(site + url)
        cartoes.append(f'<a class="p3-capa" href="{url}"><img src="/cenas/img/{cid}-cartao.jpg" alt="" width="1200" height="630"><h2>{e(d["nome"])}</h2>'
                       f'<p>{e(d["resumo"])}</p><p><small>{len(d["paradas"])} paradas{f', {len(d["medidas"])} medidas conferidas' if len(d["medidas"]) > 1 else ""} em {e(d["referencia"])}</small></p></a>')

    html = (f'<header class="cf-heroi"><h1>Sola em 3D</h1><p class="cf-sub">Lugares e objetos da Bíblia para ver por dentro. Quando o texto dá a medida, a cena segue. '
            'Cada medida mostra o versículo, e a página diz o que é do texto e o que é escolha nossa.</p></header><div class="p3-lista">' + "".join(cartoes) + "</div>")
    seo = cabeca_seo(site + "/3d/", "Sola em 3D", DESC, "website", [("Sola", "/"), ("Sola em 3D", "/3d/")]).replace("/og.png", f"/cenas/img/templo-og.jpg")
    (raiz / "3d" / "index.html").write_text(pagina_versiculo("A Bíblia em 3D: lugares e objetos nas medidas do texto | Sola", DESC, css, html, seo, ESTILO_3D.replace(".p3 main.lex{max-width:none;padding:0}", ""),
                                                             TOPO_3D, "cf-pag"), encoding="utf-8")
    (raiz / "data" / "cenas" / "indice.json").write_text(json.dumps(indice, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    return [site + "/3d/"] + urls


def planta_tabernaculo():
    """a planta baixa, com o oriente à direita; os pontos levam às paradas"""
    pontos = [("porta", 50, 0), ("altar", 26, 0), ("pia", 12.5, 0), ("santo", -4, 0), ("mesa", -10, -3.6), ("candelabro", -10, 3.6), ("incenso", -17, 0), ("arca", -25, 0)]
    nomes = {"porta": "Porta do átrio", "altar": "Altar do holocausto", "pia": "Pia", "santo": "Santo Lugar", "mesa": "Mesa dos pães", "candelabro": "Candelabro", "incenso": "Altar do incenso", "arca": "Arca"}
    return ('<div id="planta3d"><svg viewBox="-54 -28.5 108 57" role="group" aria-label="Planta do tabernáculo">'
            '<rect class="chao" x="-50" y="-25" width="100" height="50"/><path class="porta" d="M50-10V10"/>'
            '<rect class="tenda" x="-30" y="-5" width="30" height="10"/><path class="veu" d="M-20-5V5"/>'
            '<g class="olho"><path d="M0 0L11-6V6Z"/></g>'
            + "".join(f'<a href="#{i}" data-ir="{i}" aria-label="{nomes[i]}"><circle class="toca" cx="{x}" cy="{y}" r="{5 if x > 0 else 2.6}"/><circle class="ponto" cx="{x}" cy="{y}" r="1.5"/></a>' for i, x, y in pontos)
            + "</svg></div>")


def planta(rotulo, vb, desenho, pontos, r, olho):
    """a planta pequena no canto da cena: vb = viewBox, pontos = (parada, nome, x, z), r = raio do ponto, olho = tamanho da seta da câmera"""
    return (f'<div id="planta3d"><svg class="corta" viewBox="{vb}" role="group" aria-label="Planta: {rotulo}">{desenho}'
            f'<g class="olho"><path d="M0 0L{olho}-{olho * .55:g}V{olho * .55:g}Z"/></g>'
            + "".join(f'<a href="#{i}" data-ir="{i}" aria-label="{n}"><circle class="toca" cx="{x}" cy="{y}" r="{r * 2.6:g}"/><circle class="ponto" cx="{x}" cy="{y}" r="{r}"/></a>' for i, n, x, y in pontos)
            + "</svg></div>")


PLANTAS = {
    "tabernaculo": planta_tabernaculo,
    "tumulo-vazio": lambda: planta("o jardim e o sepulcro", "-11 -11 34 22", '<path class="tenda" d="M-11-11H-1L0-3.600V-.85H-1.700V-3.100H-7.700V3.100H-1.700V.85H0V6.400L-1 11H-11Z"/><path class="veu" d="M.5-1.850V1.850"/>',
                                   [("lugar", "Os lençóis", -4.6, -4), ("lenco", "O lenço", -2, -4), ("porta", "A porta", 0, 0), ("pedra", "A pedra", 0.6, 4), ("guarda", "A guarda", 8.6, 3), ("manha", "A manhã", 11.6, -1)], 0.85, 6),
    "templo": lambda: planta("o templo de Salomão", "-98 -72 208 144", '<rect class="cerca" style="fill:none;stroke:#e9c67a;stroke-width:2" x="-92" y="-66" width="196" height="132"/><rect class="tenda" x="-72" y="-22" width="75" height="44"/><rect class="tenda" x="-60" y="-10" width="73" height="20"/><path class="veu" d="M-40-10V10"/>',
                             [("santissimo", "Santo dos Santos", -52, 0), ("candelabros", "Candelabros", -20, -6), ("santo", "Lugar Santo", -8, 3), ("colunas", "Jaquim e Boaz", 17, 0), ("altar", "Altar de bronze", 58, 0), ("mar", "Mar de bronze", 38, 25), ("pias", "As dez pias", -2, 34)], 4.6, 34),
    "golias": lambda: planta("o vale de Elá", "-26 -20 52 58", '<path class="tenda" d="M-26-20H26V-13Q13-9 0-12T-26-11Z"/><path class="tenda" d="M-26 38H26V32Q12 29 0 31T-26 30Z"/><path class="veu" style="stroke-width:1.6;fill:none" d="M-26 26Q-13 21 0 25.500T26 27"/>',
                             [("altura", "Golias", 0, 0), ("escudeiro", "Escudeiro", 4.6, 5), ("davi", "Davi", -0.6, 17)], 1.5, 11),
    "arca-de-noe": lambda: planta("a arca de Noé", "-168 -64 336 150", '<rect class="tenda" style="stroke-width:2" x="-150" y="-25" width="300" height="50"/><path class="porta" style="stroke-width:5" d="M-5 25H5"/><path class="veu" style="stroke-width:1.6" d="M-3 27V61M3 27V61"/>',
                                  [("madeira", "Madeira e betume", -131, 44), ("porta", "Porta", 0, 46), ("aposentos", "Aposentos", -20, 0), ("janela", "Janela", -46, 32), ("tamanho", "O tamanho", -150, 0), ("pisos", "Os três pisos", 84, 0)], 4.6, 34),
}
