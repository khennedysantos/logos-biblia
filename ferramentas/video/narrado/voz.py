"""Gera a narração de um episódio pela API do ElevenLabs (dez/2026: os vídeos são feitos de ponta a ponta pelo agente).

A chave fica no secret ELEVENLABS_API_KEY do repositório e só é lida no GitHub Actions (workflow voz.yml); nunca a
escreva aqui nem no chat. A voz é a de sempre, "Carlos – Resonant, Majestic Storyteller" (precisa estar em My Voices),
no modelo Eleven v4 com os ajustes do site (estabilidade 0,5, semelhança 0,75), em MP3 44,1 kHz/128 kbps: os mesmos das vozes feitas à mão no site (conferido no histórico, --historico); o Multilingual v2 saiu robótico. O texto é o mesmo do
`alinhar.py <ep> --texto`: o roteiro com a parte falada de {mostrado|falado}.

    ELEVENLABS_API_KEY=... python3 ferramentas/video/narrado/voz.py <episódio> [<episódio> ...]   → entrada/<ep>/voz.mp3
    (VOZ_ID=<id> troca a voz; sem ele, procura "Carlos" em My Voices)
    Episódio listado em voz-feitos.txt não é gerado de novo (gasta créditos); --refazer força.
"""
import json, os, sys, urllib.request, urllib.error
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from alinhar import AQUI, ler_roteiro, falado

API = "https://api.elevenlabs.io/v1"
MODELO = os.environ.get("MODELO", "eleven_v4")          # o do site (dez/2026); o multilingual_v2 saiu robótico pela API
AJUSTES = {"stability": 0.5, "similarity_boost": 0.75, "style": 0.0, "use_speaker_boost": True}   # os do site
NOME_VOZ = "Carlos"


def pedir(caminho, dados=None, chave=""):
    req = urllib.request.Request(API + caminho, data=json.dumps(dados).encode() if dados is not None else None,
                                 headers={"xi-api-key": chave, "Content-Type": "application/json",
                                          "Accept": "audio/mpeg" if dados is not None else "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=300) as r:
            return r.read()
    except urllib.error.HTTPError as e:
        sys.exit(f"ElevenLabs {caminho}: HTTP {e.code} {e.read()[:400].decode(errors='replace')}")


def achar_voz(chave):
    if os.environ.get("VOZ_ID"):
        return os.environ["VOZ_ID"]
    vozes = json.loads(pedir("/voices", chave=chave)).get("voices", [])
    achadas = [v for v in vozes if v.get("name", "").lower().startswith(NOME_VOZ.lower())]
    if not achadas:
        sys.exit(f'a voz "{NOME_VOZ}" não está em My Voices (há: {", ".join(v.get("name", "?") for v in vozes)}); '
                 'acrescente-a pela Voice Library ou passe VOZ_ID')
    print(f'voz: {achadas[0]["name"]} ({achadas[0]["voice_id"]})')
    return achadas[0]["voice_id"]


def historico(chave):
    """as últimas gerações da conta (no site ou pela API), com modelo e ajustes da voz: não gasta créditos"""
    itens = json.loads(pedir("/history?page_size=8", chave=chave)).get("history", [])
    for h in itens:
        print(json.dumps({k: h.get(k) for k in ("date_unix", "voice_id", "voice_name", "model_id", "source", "settings",
                                                  "character_count_change_from", "character_count_change_to")}, ensure_ascii=False))
        print("   texto:", (h.get("text") or "")[:90].replace("\n", " "))
    vid = next((h["voice_id"] for h in itens if h.get("voice_id")), None)   # as gerações do v4 vêm sem o id da voz
    if vid:
        print("ajustes salvos da voz:", pedir(f"/voices/{vid}/settings", chave=chave).decode())


def main():
    eps = [a for a in sys.argv[1:] if not a.startswith("-")]
    chave = os.environ.get("ELEVENLABS_API_KEY", "")
    if "--historico" in sys.argv and chave:
        return historico(chave)
    if "--amostra" in sys.argv and chave:             # só o 1º parágrafo, para ouvir antes de gastar o episódio inteiro
        ep = eps[0]; texto = falado(ler_roteiro(ep)[0])
        mp3 = pedir(f"/text-to-speech/{achar_voz(chave)}?output_format=mp3_44100_128",
                    {"text": texto, "model_id": MODELO, "voice_settings": AJUSTES}, chave)
        destino = AQUI / "entrada" / ep / f"amostra-{MODELO}.mp3"
        destino.parent.mkdir(parents=True, exist_ok=True); destino.write_bytes(mp3)
        return print(f"amostra {ep} ({MODELO}): {len(texto)} caracteres → {destino.name}")
    if not eps or not chave:
        sys.exit(__doc__)
    # créditos contados (o plano tem 30 mil por mês): episódio já gerado não é gerado de novo, nem por engano
    feitos = AQUI / "voz-feitos.txt"
    ja = {l.split()[0] for l in feitos.read_text(encoding="utf-8").splitlines() if l.strip() and not l.startswith("#")} if feitos.exists() else set()
    if "--refazer" not in sys.argv:
        pulados = [e for e in eps if e in ja]
        eps = [e for e in eps if e not in ja]
        if pulados:
            print(f"já gerados (voz-feitos.txt), pulados: {' '.join(pulados)}; use --refazer para gastar créditos de novo")
    if not eps:
        return print("nada a gerar")
    voz = achar_voz(chave)
    total = 0
    for ep in eps:
        texto = "\n\n".join(falado(b) for b in ler_roteiro(ep))
        total += len(texto)
        mp3 = pedir(f"/text-to-speech/{voz}?output_format=mp3_44100_128", {"text": texto, "model_id": MODELO, "voice_settings": AJUSTES}, chave)
        destino = AQUI / "entrada" / ep / "voz.mp3"
        destino.parent.mkdir(parents=True, exist_ok=True)
        destino.write_bytes(mp3)
        print(f"{ep}: {len(texto)} caracteres → {destino.relative_to(AQUI)} ({len(mp3) // 1024} KB)")
    print(f"total: {total} caracteres (≈ créditos gastos)")


if __name__ == "__main__":
    main()
