# 🌐 Site do portfólio

Site estático (HTML, CSS e JavaScript puro, sem build) publicado com **GitHub Pages**.

- Cards dos projetos gerados a partir de [`projetos.js`](projetos.js), com filtro por área
- Tema claro/escuro automático, com botão para alternar
- Responsivo (celular e desktop)
- Mapas interativos dos projetos de geoprocessamento em [`mapas/`](mapas/)
- Demos interativas de todos os projetos em [`demos/`](demos/): painéis com filtros, console SQL no navegador, classificador de texto em JavaScript, mapas Leaflet e calculadoras. Cada demo é um HTML autocontido gerado por um script no repositório do projeto

## Personalizar
1. Troque `Ailton Mereles De Castro Junior`, `ailtoncastro22`, `ailton-mereles/` e `ailtoncastro22@gmail.com` em `index.html` e `projetos.js`
2. Para um projeto novo: coloque a imagem em `img/` e copie um bloco em `projetos.js`

## Publicar
Crie o repositório com o nome **`ailtoncastro22.github.io`**, envie estes arquivos e ative
*Settings → Pages → Deploy from a branch → main / (root)*. O site fica em `https://ailtoncastro22.github.io`.
