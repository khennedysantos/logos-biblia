# three.js (0.187.0, MIT)

Usada só pela área 3D (`/3d/`). O pacote do npm não traz mais o arquivo minificado, então `three.min.js` foi gerado uma vez,
só com as peças que o Sola usa (a lista está no `export` de `entrada.js`):

    npm i three@0.187.0 esbuild@0.25.0
    npx esbuild entrada.js --bundle --minify --format=esm --target=safari15,chrome90,firefox90 --legal-comments=none --outfile=three.min.js

Faltou uma peça numa cena nova: acrescente o nome em `entrada.js` e gere de novo. O site não tem etapa de build: o arquivo pronto
fica no repositório.
