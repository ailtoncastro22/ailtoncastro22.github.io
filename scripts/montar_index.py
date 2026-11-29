"""Monta index.html a partir de scripts/index.template.html, inserindo a FIG. 00 gerada por gerar_fig00.py."""
from pathlib import Path

R = Path(__file__).resolve().parents[1]
fig = (R / "assets" / "fig00.svg.txt").read_text(encoding="utf-8")
fig = "\n".join("            " + l for l in fig.splitlines())
html = (R / "scripts" / "index.template.html").read_text(encoding="utf-8").replace("{{FIG00}}", fig)
assert "{{" not in html, "marcador sem substituir"
(R / "index.html").write_text(html, encoding="utf-8")
print(f"index.html: {len(html) / 1024:.1f} KB")
