"""Gera as miniaturas .webp dos cartões de projeto a partir das figuras de cada repositório.

Uso (na pasta PORTIFOLIO): python site-portfolio/scripts/gerar_miniaturas.py
Imprime a largura e a altura de cada miniatura, para conferir com `w` e `h` em projetos.js.
"""
from pathlib import Path

from PIL import Image

RAIZ = Path(__file__).resolve().parents[2]
DESTINO = RAIZ / "site-portfolio" / "img"
LARGURA = 640
MAPA_A4 = (0.02, 0.05, 0.69, 0.95)  # corpo do mapa nas pranchas A4 (esquerda, topo, direita, base)

MINIATURAS = {  # nome: (figura de origem, recorte em fração da imagem ou None)
    "01-vendas": ("01-analise-vendas-varejo/outputs/receita_mensal.png", None),
    "02-dashboard": ("02-dashboard-excel-powerbi/outputs/dashboard_previa.png", None),
    "03-sql": ("03-sql-analise-ecommerce/outputs/receita_mensal.png", None),
    "04-desmatamento": ("04-mapa-desmatamento-geo/outputs/mapa_estatico.png", None),
    "05-focos": ("05-analise-espacial-ambiental/outputs/mapa_focos_areas_protegidas.png", MAPA_A4),
    "07-ia": ("07-classificador-ia-textos/outputs/resumo_offline.png", None),
    "08-etl": ("08-pipeline-etl-dados/outputs/receita_por_categoria.png", None),
    "09-alertas": ("09-monitoramento-alertas-desmatamento/outputs/2025-08/mapa.png", MAPA_A4),
    "10-biomassa": ("10-biomassa-estoque-carbono/outputs/mapa_biomassa.png", (0.535, 0.0, 0.868, 0.71)),
    "11-arr": ("11-viabilidade-areas-restauracao/outputs/mapa_viabilidade.png", (0.66, 0.0, 1.0, 0.86)),
    "12-comunidades": ("12-comunidades-entorno-cartografia/outputs/mapas/02_comunidades_entorno.png", None),
    "13-eudr": ("13-eudr-rastreabilidade-bovinos/outputs/mapa_conformidade.png", None),
    "14-due-diligence": ("14-due-diligence-socioambiental/outputs/mapa_carteira.png", None),
    "15-redd": ("15-avaliacao-areas-redd/outputs/mapa_risco.png", MAPA_A4),
    "16-previabilidade": ("16-previabilidade-carbono/outputs/mapa_aptidao.png", MAPA_A4),
    "17-carteira-redd": ("17-painel-carteira-redd/outputs/painel_previa.png", (0.03, 0.27, 0.97, 0.93)),
}


def main() -> None:
    for nome, (origem, corte) in MINIATURAS.items():
        im = Image.open(RAIZ / origem).convert("RGB")
        if corte:
            w, h = im.size
            im = im.crop((int(corte[0] * w), int(corte[1] * h), int(corte[2] * w), int(corte[3] * h)))
        im = im.resize((LARGURA, round(im.height * LARGURA / im.width)), Image.LANCZOS)
        im.save(DESTINO / f"{nome}.webp", "WEBP", quality=82, method=6)
        print(f"{nome}: w {im.width}, h {im.height}")


if __name__ == "__main__":
    main()
