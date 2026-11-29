"""Monta index.html a partir de scripts/index.template.html, inserindo a FIG. 00 gerada por gerar_fig00.py.

Também põe uma versão (hash do conteúdo) nos links de CSS e JS: style.css?v=1a2b3c4d. O GitHub Pages
deixa esses arquivos 10 minutos em cache; sem a versão, o navegador pode juntar o HTML novo com o
CSS/JS antigo depois de um deploy (mapa preto, textos quebrados ao trocar de idioma).
"""
import hashlib
import re
from pathlib import Path

R = Path(__file__).resolve().parents[1]
fig = (R / "assets" / "fig00.svg.txt").read_text(encoding="utf-8")
fig = "\n".join("            " + l for l in fig.splitlines())
html = (R / "scripts" / "index.template.html").read_text(encoding="utf-8").replace("{{FIG00}}", fig)
assert "{{" not in html, "marcador sem substituir"


def versionar(m):
    attr, arquivo = m.group(1), m.group(2)
    v = hashlib.sha256((R / arquivo).read_bytes()).hexdigest()[:8]
    return f'{attr}="{arquivo}?v={v}"'


html, n = re.subn(r'\b(src|href)="([\w-]+\.(?:css|js))"', versionar, html)
assert n == 5, f"esperava 5 arquivos CSS/JS para versionar, achei {n}"
(R / "index.html").write_text(html, encoding="utf-8")
print(f"index.html: {len(html) / 1024:.1f} KB, {n} arquivos versionados")
