"""Gera a FIG. 00 do hero: um "mapa geral de projeto" REDD+ fictício, no padrão dos mapas de
Project Description (Área do Projeto, Cinturão de Vazamento, desmatamento por período, alerta
recente, rio, estrada, norte, escala). Saída: assets/fig00.svg.txt, colada no index.html como SVG
inline por montar_index.py. Só classes CSS e atributos de apresentação (a CSP proíbe style inline).

Uso: python scripts/gerar_fig00.py
"""
from pathlib import Path

import numpy as np
from shapely.geometry import LineString, Point, Polygon
from shapely.affinity import scale as escalar

RAIZ = Path(__file__).resolve().parents[1]
RNG = np.random.default_rng(7)
W, H = 480, 340


def caminho(geom, fechar=True):
    def anel(coords):
        pts = [f"{x:.0f},{y:.0f}" for x, y in coords]
        return "M" + " L".join(pts) + (" Z" if fechar else "")
    if geom.geom_type == "Polygon":
        return " ".join([anel(geom.exterior.coords)] + [anel(i.coords) for i in geom.interiors])
    if geom.geom_type == "MultiPolygon":
        return " ".join(caminho(g) for g in geom.geoms)
    return anel(geom.coords)


def mancha(x, y, r):
    ang = np.linspace(0, 2 * np.pi, 9, endpoint=False)
    rr = r * (1 + 0.35 * RNG.uniform(-1, 1, ang.size))
    return Polygon(zip(x + rr * np.cos(ang), y + rr * 0.8 * np.sin(ang)))


# Área do projeto: polígono irregular; cinturão: buffer externo
ang = np.linspace(0, 2 * np.pi, 22, endpoint=False)
raio = 78 * (1 + 0.16 * np.sin(3 * ang + .6) + 0.06 * RNG.normal(size=ang.size))
pa = Polygon(zip(250 + 1.25 * raio * np.cos(ang), 160 + raio * np.sin(ang))).buffer(6).buffer(-6).simplify(1.5)
lb_ext = pa.buffer(42, join_style=1).simplify(2)
lb = lb_ext.difference(pa)

rio = LineString([(0, 70), (60, 92), (120, 84), (175, 120), (205, 175), (260, 205), (330, 214), (400, 250), (480, 262)])
estrada = LineString([(105, 340), (128, 300), (150, 268), (190, 246), (214, 228)])

# Desmatamento: antigo ao longo da estrada (fora do PA); recente no cinturão, perto da estrada
antigo = [mancha(x, y, r) for x, y, r in [(92, 312, 12), (128, 322, 9), (70, 282, 10), (150, 300, 8), (118, 276, 7), (40, 318, 9)]]
recente = [mancha(x, y, r) for x, y, r in [(176, 238, 6), (205, 250, 5), (382, 106, 6)]]
alerta_ctr = (176, 238)

iso = []
for k, (cx, cy, s) in enumerate([(380, 300, 1), (420, 60, .8), (60, 150, .9)]):
    for j in range(3):
        c = Point(cx, cy).buffer(26 + 22 * j * s, quad_segs=10)
        c = escalar(c, 1.25, .85)
        iso.append(f'<path class="mm-iso" pathLength="1" d="{caminho(c.exterior, fechar=False)}"/>')

ax, ay = alerta_ctr
partes = [
    *iso,
    f'<path class="mm-lb" d="{caminho(lb)}" fill-rule="evenodd"/>',
    f'<path class="mm-lb-borda" d="{caminho(lb_ext)}"/>',
    f'<path class="mm-pa" d="{caminho(pa)}"/>',
    f'<path class="mm-rio" d="{caminho(rio, fechar=False)}"/>',
    f'<path class="mm-estrada" d="{caminho(estrada, fechar=False)}"/>',
    *[f'<path class="mm-desm-antigo" d="{caminho(g)}"/>' for g in antigo],
    *[f'<path class="mm-desm-recente" d="{caminho(g)}"/>' for g in recente],
    f'<rect class="mm-sel" x="{ax - 17}" y="{ay - 15}" width="34" height="30"/>',
    # rótulos no mapa (halo via CSS paint-order)
    '<text class="mm-rot mm-rot-pa" x="250" y="158" text-anchor="middle" data-i18n="mapa.pa">Área do projeto</text>',
    '<text class="mm-rot mm-rot-lb" x="250" y="40" text-anchor="middle" data-i18n="mapa.entorno">Entorno monitorado</text>',
    '<text class="mm-rot mm-rot-rio" x="22" y="64" data-i18n="mapa.rio">Rio</text>',
    '<text class="mm-rot" x="14" y="266" data-i18n="mapa.antigo">Desmatamento antigo</text>',
    '<text class="mm-rot" x="150" y="318" data-i18n="mapa.estrada">Estrada</text>',
    f'<text class="mm-rot mm-rot-alerta" x="{ax - 17}" y="{ay - 20}" data-i18n="mapa.novo">Desmatamento novo</text>',
    # norte (mesmo desenho em todo o site e nas demos)
    '<g class="mm-norte" transform="translate(448 22)"><path class="mm-norte-a" d="M0 0l7 19-7-5z"/><path class="mm-norte-b" d="M0 0l-7 19 7-5z"/><text class="mm-n" x="0" y="34" text-anchor="middle">N</text></g>',
    # escala
    '<g class="mm-escala" transform="translate(372 318)"><rect class="mm-esc-a" x="0" y="0" width="40" height="4"/><rect class="mm-esc-b" x="40" y="0" width="40" height="4"/>'
    '<text class="mm-lbl" x="0" y="-5" text-anchor="middle">0</text><text class="mm-lbl" x="40" y="-5" text-anchor="middle">5</text><text class="mm-lbl" x="80" y="-5" text-anchor="middle">10 km</text></g>',
]
(RAIZ / "assets" / "fig00.svg.txt").write_text("\n".join(partes), encoding="utf-8")
print(f"fig00: {len(partes)} elementos, {(RAIZ / 'assets' / 'fig00.svg.txt').stat().st_size / 1024:.1f} KB")
