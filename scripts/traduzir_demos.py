"""Embute a tradução PT -> EN em cada demo do site (demos/*.html e mapas/*.html).

Para cada página, junta o dicionário comum (i18n-demos/_comum.json) com o da página (i18n-demos/<pagina>.json)
e insere no <head>, logo depois das bibliotecas, o motor scripts/demo-i18n.js. Pode rodar quantas vezes quiser:
o bloco anterior é substituído. Rode de novo sempre que copiar uma versão nova de uma demo para o site.

Também faz a demo seguir o tema escolhido no site (botão claro/escuro, salvo em localStorage "tema"). Sem isso
a demo só obedece ao tema do sistema e abre escura mesmo com o site no claro. Um script no início do <head>
põe data-theme no <html>, e o CSS escuro passa a valer com :root[data-theme=dark] ou, sem escolha salva,
com o tema do sistema.

Uso (na pasta PORTIFOLIO):  python site-portfolio/scripts/traduzir_demos.py
"""
import json
import re
from pathlib import Path

SITE = Path(__file__).resolve().parents[1]
MOTOR = (SITE / "scripts" / "demo-i18n.js").read_text(encoding="utf-8")
DIC = SITE / "i18n-demos"
# páginas cujo texto já vem pronto do Python, com números escritos em pt-BR
ESTATICAS = {"previabilidade", "relatorio_alertas_2025-08", "mapa_desmatamento", "mapa_focos"}
BLOCO = re.compile(r'<script id="i18n-demos">.*?</script>\n?', re.S)
TEMA_BLOCO = re.compile(r'\n?<script id="tema-demos">.*?</script>\n?', re.S)
TEMA_JS = ('<script id="tema-demos">try{var t=localStorage.getItem("tema");'
           'if(t==="dark"||t==="light")document.documentElement.dataset.theme=t}catch(e){}</script>\n')
# o bloco escuro gerado pelas demos: @media (prefers-color-scheme:dark){:root{...}}
ESCURO = re.compile(r'@media\s*\(prefers-color-scheme:\s*dark\)\s*\{\s*:root\s*\{([^{}]*)\}\s*\}')


def aplicar_tema(html):
    """Escuro = escolha salva no site ou, sem escolha, o tema do sistema. Pode rodar várias vezes."""
    html = TEMA_BLOCO.sub("", html)
    html = ESCURO.sub(lambda m: "@media (prefers-color-scheme:dark){:root:not([data-theme=light]){" + m.group(1) + "}}"
                      ":root[data-theme=dark]{" + m.group(1) + "}", html)
    pos = html.index(">", html.index("<head")) + 1
    return html[:pos] + "\n" + TEMA_JS + html[pos:].lstrip("\n")


def carregar(nome):
    p = DIC / f"{nome}.json"
    return json.loads(p.read_text(encoding="utf-8")) if p.exists() else {}


def main():
    comum = carregar("_comum")
    for pag in sorted(list((SITE / "demos").glob("*.html")) + list((SITE / "mapas").glob("*.html"))):
        dic = {**comum, **carregar(pag.stem)}
        dic = {k: v for k, v in dic.items() if v}  # iguais também valem: convertem o formato dos números
        cfg = {"dic": dic, "numeros": "estatico" if pag.stem in ESTATICAS else "dinamico"}
        js = "window.__I18N_CFG=" + json.dumps(cfg, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/") + ";\n" + MOTOR
        bloco = f'<script id="i18n-demos">{js}</script>\n'
        html = BLOCO.sub("", pag.read_text(encoding="utf-8"))
        cab = html[:html.index("</head>")]
        libs = list(re.finditer(r"<script[^>]+src=[^>]*>\s*</script>\s*\n?", cab))
        pos = libs[-1].end() if libs else html.index(">", html.index("<head")) + 1
        html = html[:pos] + bloco + html[pos:]
        html = aplicar_tema(html)
        pag.write_text(html, encoding="utf-8")
        print(f"{pag.parent.name}/{pag.name}: {len(dic)} traduções")


if __name__ == "__main__":
    main()
