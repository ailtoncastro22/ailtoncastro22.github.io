# 🌐 Site do portfólio · "Atlas de Campo"

Site estático (HTML, CSS e JavaScript puro, sem build nem frameworks) publicado com **GitHub Pages** em [ailtoncastro22.github.io](https://ailtoncastro22.github.io).

A linguagem visual vem da cartografia: papel cru e tinta verde-carvão no tema claro, floresta à noite no escuro, curvas de nível, retícula de coordenadas, barra de escala e o "quadrado de seleção" (o polígono que o analista desenha em volta do que mudou) como assinatura. O site inteiro funciona como um caderno de mapas: o topo é a Folha 00 e cada projeto é uma folha numerada. Sem itálicos decorativos nem brilhos de fundo: a identidade vem da cartografia.

## O que tem
- **Folha 00** (hero): a página abre como uma folha de mapa impressa, com moldura dupla, coordenadas na margem, mapa de um projeto REDD+ fictício, carimbo com a trajetória do currículo, legenda e rodapé (autor, ferramentas, datum, fonte)
- **Folhas 01 a 17**: a lista de projetos, com filtro por área
- **Como trabalho**: as quatro etapas de um projeto de carbono (delimitar, medir a mudança, estimar o carbono, entregar), cada uma ligada às folhas que a demonstram; habilidades e glossário e **contato** com botão de copiar e-mail
- Tema claro/escuro (segue o sistema e lembra a escolha), responsivo de 380 px ao desktop, `prefers-reduced-motion` respeitado
- **Português e inglês**: português (Brasil) é o padrão; o botão PT | EN troca o idioma, a escolha fica salva e o link `?lang=en` abre direto em inglês ([`i18n.js`](i18n.js))
- **Demos interativas** de todos os projetos em [`demos/`](demos/) e mapas em [`mapas/`](mapas/)

## Estrutura
| Caminho | Conteúdo |
|---|---|
| `index.html` | Gerado a partir de `scripts/index.template.html` (não edite à mão) |
| `style.css` | Tokens dos dois temas, layout e componentes |
| `tema.js` | Aplica o tema salvo antes do CSS (evita "piscar") |
| `script.js` | Tema, menu ativo, animações, lista de projetos, filtros e copiar e-mail |
| `i18n.js` | Textos em inglês e troca de idioma (o português fica no próprio HTML) |
| `projetos.js` | Dados da lista: título, área, resumo, tags, imagem (com largura/altura reais), alt e links, com campos `*_en` em inglês |
| `fonts/` | Fraunces, Hanken Grotesk e JetBrains Mono em woff2 (subset latin) e as licenças OFL |
| `assets/` | `contours.svg` (curvas de nível usadas como máscara) e `favicon.svg` |
| `img/` | Imagens dos projetos em WebP e `og.png` (prévia ao compartilhar o link) |
| `scripts/` | `gerar_contornos.py` (curvas de nível), `gerar_fig00.py` (mapa do hero) e `montar_index.py` |

## Segurança
A política de conteúdo (CSP, via `<meta>`) só permite recursos do próprio site: nada de CDN, fontes remotas, scripts ou estilos inline. Por isso as fontes são auto-hospedadas e as setas dos links são SVG (os glifos → e ↗ não existem no subset das fontes).

## Editar
- **Texto do hero, estudos de caso e seções:** edite `scripts/index.template.html` e rode `python scripts/montar_index.py`
- **Projeto novo no índice:** coloque a imagem em `img/` (WebP), copie um bloco em `projetos.js` e preencha `w`, `h` e `alt`
- **Curvas de nível ou mapa do hero:** ajuste e rode `python scripts/gerar_contornos.py` ou `gerar_fig00.py` e depois `montar_index.py`

## Créditos
Fontes sob a SIL Open Font License 1.1: [Fraunces](https://github.com/undercasetype/Fraunces), [Hanken Grotesk](https://github.com/marcologous/hanken-grotesk) e [JetBrains Mono](https://github.com/JetBrains/JetBrainsMono). Todos os dados dos projetos são sintéticos.
