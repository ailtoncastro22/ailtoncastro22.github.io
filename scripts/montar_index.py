"""Monta index.html a partir de scripts/index.template.html, inserindo o mini-mapa gerado por gerar_contornos.py."""
from pathlib import Path

R = Path(__file__).resolve().parents[1]
mini = (R / "assets" / "minimapa.svg.txt").read_text(encoding="utf-8")
mini = "\n".join("              " + l for l in mini.splitlines())
html = (R / "scripts" / "index.template.html").read_text(encoding="utf-8").replace("{{MINIMAPA}}", mini)
(R / "index.html").write_text(html, encoding="utf-8")
print(f"index.html: {len(html) / 1024:.1f} KB")
