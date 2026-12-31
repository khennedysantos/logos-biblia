"""Gravuras de O Peregrino → leitor/gravuras/o-peregrino/<nome>.webp (precisa do Pillow; não roda no CI).

Fonte: gravuras inglesas do século XIX (Frederick Barnard, Paolo Priolo e outros), em duas edições do Projeto Gutenberg:
"Every Child Can Read" (nº 39452) e "In Words of One Syllable" (nº 43886), em domínio público. As coloridas (de 1909 em
diante) e as da edição alemã nº 70845 (H. Barmführ, 1922, que pode ainda ter direitos no Brasil) ficam de fora. As molduras com
o título em inglês são cortadas. O lugar de cada uma no texto está em GRAVURAS: seção depois da qual entra, legenda e tipo
(cena, ou retrato, que fica ao lado do texto)."""
import io, sys, urllib.request
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
FONTES = RAIZ / "ferramentas" / "fontes" / "gutenberg" / "gravuras"
DESTINO = RAIZ / "leitor" / "gravuras" / "o-peregrino"
A, B = "39452", "43886"
MARGEM = (.05, .035, .95, .965)                                  # retratos com um fio em volta
# nome: (edição, arquivo, corte em frações da imagem, seção, legenda, retrato?)
GRAVURAS = {
    "a-familia": (A, "i_006", None, "11", "Cristão abre o coração à família", False),
    "evangelista": (A, "i_020", None, "17", "Evangelista aponta o caminho da porta", False),
    "obstinado-volta": (B, "i_006", None, "24", "Obstinado volta para a Cidade da Destruição", False),
    "sabio-segundo-o-mundo": (B, "i_010", (.075, .065, .94, .8), "38", "O Sábio-segundo-o-Mundo dá o seu conselho", False),
    "a-porta": (B, "i_016", None, "62", "Boa Vontade abre a porta: “Batam, e a porta se abrirá para vocês”", False),
    "a-sala-do-po": (B, "i_020", (.09, .03, .91, .8), "74", "A sala cheia de pó, na casa do Intérprete", False),
    "a-cruz": (B, "i_026", None, "94", "Diante da cruz, o fardo caiu", False),
    "por-cima-do-muro": (B, "i_029", None, "98", "Formalista e Hipocrisia entram por cima do muro", False),
    "formalista": (B, "i_040", MARGEM, "99", "Formalista", True),
    "hipocrisia": (B, "i_044", MARGEM, "101", "Hipocrisia", True),
    "timorato": (B, "i_032", None, "106", "Timorato", True),
    "desconfianca": (B, "i_036", None, "107", "Desconfiança", True),
    "discricao": (B, "i_039", None, "115", "Discrição recebe o peregrino à porta do palácio", False),
    "as-irmas": (B, "i_046", None, "125", "Cristão conversa com Piedade, Prudência e Caridade", False),
    "fiel-ajuda": (A, "i_098", None, "170", "Fiel ajuda Cristão a se levantar", False),
    "descontente": (B, "i_060", MARGEM, "179", "Descontente", True),
    "vergonha": (B, "i_063", None, "181", "Fiel resiste a Vergonha", False),
    "tagarela": (B, "i_066", None, "185", "Tagarela", True),
    "vaidade": (B, "i_074", (.09, .065, .905, .87), "219", "Cristão e Fiel entram na cidade da Vaidade", False),
    "inveja": (B, "i_082", MARGEM, "230", "Inveja", True),
    "supersticao": (B, "i_078", MARGEM, "231", "Superstição", True),
    "esperancoso": (A, "i_140", None, "244", "Esperançoso se junta a Cristão", False),
    "a-reverencia": (B, "i_088", None, "250", "Interesse-Próprio cumprimenta os amigos com uma grande reverência", False),
    "demas": (B, "i_091", None, "268", "Demas chama os peregrinos para a mina", False),
    "va-confianca": (B, "i_094", MARGEM, "278", "Vã-Confiança", True),
    "a-fuga": (B, "i_100", (.1, .02, .905, .85), "292", "A chave da Promessa abre a prisão do Castelo da Dúvida", False),
    "a-colina-do-erro": (B, "i_104", None, "300", "Os pastores mostram a colina do Erro", False),
    "ignorancia": (B, "i_108", MARGEM, "307", "Ignorância", True),
    "ateu": (A, "i_183", None, "332", "Ateu ri dos peregrinos", True),
    "esperancoso-conta": (B, "i_112", MARGEM, "338", "Esperançoso conta a sua história", False),
    "ignorancia-fica-atras": (B, "i_115", None, "353", "Ignorância vem ficando para trás", False),
    "os-tres": (B, "i_116", MARGEM, "355", "Cristão, Esperançoso e Ignorância", True),
    "beula": (B, "i_119", None, "383", "A Cidade à vista, na terra de Beulá", False),
    "o-rio": (B, "i_122", (.09, .165, .91, .985), "392", "Esperançoso ampara Cristão na travessia do rio", False),
}


def main():
    from PIL import Image, ImageChops, ImageFilter, ImageOps
    FONTES.mkdir(parents=True, exist_ok=True)
    DESTINO.mkdir(parents=True, exist_ok=True)
    total = 0
    for nome, (ed, arq, corte, _, _, retrato) in GRAVURAS.items():
        local = FONTES / f"{ed}-{arq}.jpg"
        if not local.exists():
            url = f"https://www.gutenberg.org/cache/epub/{ed}/images/{arq}.jpg"
            local.write_bytes(urllib.request.urlopen(url, timeout=60).read())
        im = Image.open(local).convert("L")
        if corte:
            w, h = im.size
            im = im.crop((int(w * corte[0]), int(h * corte[1]), int(w * corte[2]), int(h * corte[3])))
        im = ImageOps.autocontrast(im, cutoff=(1, 3)).point(lambda v: min(255, int(v * 1.06)))
        if caixa := ImageChops.invert(im).point(lambda v: 255 if v > 60 else 0).getbbox():      # tira o branco em volta
            im = im.crop(caixa)
        im = im.resize((im.width * 2, im.height * 2), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.6, 70, 2))
        im.save(DESTINO / f"{nome}.webp", quality=52 if not retrato else 56, method=6)
        total += (DESTINO / f"{nome}.webp").stat().st_size
    print(len(GRAVURAS), "gravuras,", total // 1024, "KB")


if __name__ == "__main__":
    main()
