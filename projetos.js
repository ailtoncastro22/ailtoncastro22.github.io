// Dados dos cards do portfólio. Para adicionar um projeto, copie um bloco e edite.
// (Arquivo .js em vez de .json para o site funcionar também abrindo o index.html direto, sem servidor.)
const GITHUB = "https://github.com/ailtoncastro22";

window.PROJETOS = [
  {
    titulo: "Análise de Vendas de Varejo",
    area: "Dados",
    resumo: "48 mil vendas analisadas: crescimento de 12,9% ao ano, efeito da Black Friday (2,4x) e descontos que não aumentam o volume.",
    tags: ["Python", "pandas", "Matplotlib", "Jupyter"],
    imagem: "img/01-vendas.png",
    repo: `${GITHUB}/01-analise-vendas-varejo`,
  },
  {
    titulo: "Dashboard Financeiro",
    area: "BI",
    resumo: "Dashboard em Excel com fórmulas vivas, filtro por unidade e metas, mais guia de Power BI com medidas DAX.",
    tags: ["Excel", "Power BI", "DAX", "openpyxl"],
    imagem: "img/02-dashboard.png",
    repo: `${GITHUB}/02-dashboard-excel-powerbi`,
  },
  {
    titulo: "E-commerce com SQL",
    area: "Dados",
    resumo: "Banco relacional e 7 consultas de negócio: CTEs, window functions, segmentação RFM e análise de cesta.",
    tags: ["SQL", "SQLite", "Window functions", "RFM"],
    imagem: "img/03-sql.png",
    repo: `${GITHUB}/03-sql-analise-ecommerce`,
  },
  {
    titulo: "Mapa de Desmatamento",
    area: "Geo",
    resumo: "Mapa interativo de desmatamento por município (2019–2025), com ranking e tendência para priorizar fiscalização.",
    tags: ["GeoPandas", "Folium", "Projeções"],
    imagem: "img/04-desmatamento.png",
    repo: `${GITHUB}/04-mapa-desmatamento-geo`,
    demo: "mapas/mapa_desmatamento.html",
  },
  {
    titulo: "Focos de Calor × Áreas Protegidas",
    area: "Geo",
    resumo: "Buffer, join espacial e distância a rodovias: a área cortada por estradas tem mais fogo dentro que no entorno.",
    tags: ["GeoPandas", "Shapely", "UTM", "Análise espacial"],
    imagem: "img/05-focos.png",
    repo: `${GITHUB}/05-analise-espacial-ambiental`,
    demo: "mapas/mapa_focos.html",
  },
  {
    titulo: "Automação de Relatórios",
    area: "Automação/IA",
    resumo: "Planilhas de 5 filiais viram Excel consolidado, PDF executivo e e-mail em segundos, com validação de dados.",
    tags: ["Python", "ReportLab", "openpyxl", "Agendamento"],
    imagem: "img/06-relatorio.png",
    repo: `${GITHUB}/06-automacao-relatorios`,
  },
  {
    titulo: "Classificador de Avaliações com IA",
    area: "Automação/IA",
    resumo: "Assunto e sentimento de avaliações de clientes via Claude (saída estruturada) ou modelo offline com scikit-learn.",
    tags: ["Claude API", "LLM", "scikit-learn", "Pydantic"],
    imagem: "img/07-ia.png",
    repo: `${GITHUB}/07-classificador-ia-textos`,
  },
  {
    titulo: "Pipeline ETL + Data Warehouse",
    area: "Dados",
    resumo: "3 fontes sujas (CSV, JSON) limpas, validadas e carregadas em modelo estrela, com logs e 13 testes automatizados.",
    tags: ["Python", "SQL", "pytest", "Modelagem dimensional"],
    imagem: "img/08-etl.png",
    repo: `${GITHUB}/08-pipeline-etl-dados`,
  },
];
