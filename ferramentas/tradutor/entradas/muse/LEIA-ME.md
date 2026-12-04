# Respostas da Muse

Suba aqui as respostas da Muse aos lotes do `manual.py todos` (pelo GitHub: "Add file › Upload files"),
uma por arquivo, com o mesmo número do lote: `resposta-01.txt` para o `lote-01.txt`, e assim por diante.

Depois, o agente roda:

    python3 ferramentas/tradutor/manual.py aplicar ferramentas/tradutor/entradas/muse/
    python3 ferramentas/tradutor/manual.py gravar

O `aplicar` confere cada seção (marcadores [n], tamanho, inglês que sobrou) e guarda as aprovadas em
`traducoes_manuais.json`; as recusadas voltam num lote novo. Os arquivos daqui podem ser apagados depois.
