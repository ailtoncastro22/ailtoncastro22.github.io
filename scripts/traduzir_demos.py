"""Embute a tradução PT -> EN em cada demo do site (demos/*.html e mapas/*.html).

Para cada página, junta o dicionário comum (i18n-demos/_comum.json) com o da página (i18n-demos/<pagina>.json)
e insere no <head>, logo depois das bibliotecas, o motor scripts/demo-i18n.js. Pode rodar quantas vezes quiser:
o bloco anterior é substituído. Rode de novo sempre que copiar uma versão nova de uma demo para o site.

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
        html = html[:pos] + ("\n" if not libs else "") + bloco + html[pos:]
        pag.write_text(html, encoding="utf-8")
        print(f"{pag.parent.name}/{pag.name}: {len(dic)} traduções")


if __name__ == "__main__":
    main()
