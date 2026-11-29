"""Gera os motivos cartográficos do site (rodar uma vez; não é carregado pela página).

- assets/contours.svg: curvas de nível usadas como máscara CSS no hero e no contato
- assets/minimapa.svg.txt: miolo do mini-mapa do hero (colado no index.html como SVG inline)

Uso: python scripts/gerar_contornos.py
"""
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np

RAIZ = Path(__file__).resolve().parents[1]


def relevo(w, h, n, picos):
    x, y = np.meshgrid(np.linspace(0, w, n), np.linspace(0, h, int(n * h / w)))
    z = sum(a * np.exp(-((x - cx) ** 2 + (y - cy) ** 2) / s) for a, cx, cy, s in picos)
    return x, y, z


def caminhos(x, y, z, niveis, escala, passo_min):
    cs = plt.contour(x, y, z, levels=niveis)
    plt.close("all")
    saida = []
    for i, segs in enumerate(cs.allsegs):
        for seg in segs:
            if len(seg) < 4:
                continue
            pts, ult = [], None
            for px, py in seg * escala:
                if ult is None or np.hypot(px - ult[0], py - ult[1]) >= passo_min:
                    pts.append((px, py))
                    ult = (px, py)
            if len(pts) > 2:
                saida.append((i, "M" + " L".join(f"{px:.0f},{py:.0f}" for px, py in pts)))
    return saida


# 1. contours.svg (1600 x 1000), usado como máscara
x, y, z = relevo(16, 10, 320, [(1, 4, 3, 6), (.8, 11, 6, 9), (.6, 7, 8, 4), (.5, 14, 2, 5), (-.4, 9, 3, 3)])
paths = caminhos(x, y, z, 14, 100, 14)
corpo = "".join(f'<path d="{d}"{" stroke-width=\"2\"" if i % 5 == 0 else ""}/>' for i, d in paths)
(RAIZ / "assets").mkdir(exist_ok=True)
(RAIZ / "assets" / "contours.svg").write_text(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">'
    f'<g fill="none" stroke="#000" stroke-width="1" vector-effect="non-scaling-stroke">{corpo}</g></svg>', encoding="utf-8")

# 2. mini-mapa do hero (480 x 400)
x, y, z = relevo(480, 400, 240, [(1, 150, 120, 9000), (.9, 360, 260, 12000), (.5, 260, 330, 5000), (-.35, 300, 120, 4000)])
iso = caminhos(x, y, z, 11, 1, 4)[:12]
linhas = [f'<path class="mm-iso{" mm-iso-idx" if i % 4 == 0 else ""}" pathLength="1" d="{d}"/>' for i, d in iso]
(RAIZ / "assets" / "minimapa.svg.txt").write_text("\n".join(linhas), encoding="utf-8")
print(f"contours.svg: {len(paths)} linhas, {(RAIZ / 'assets' / 'contours.svg').stat().st_size / 1024:.1f} KB; minimapa: {len(linhas)} isolinhas")
