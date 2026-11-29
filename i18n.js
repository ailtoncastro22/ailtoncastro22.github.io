// Idiomas do site: português (Brasil) é o padrão e fica escrito no próprio HTML; aqui está o inglês.
// Elementos marcados com data-i18n (texto), data-i18n-html (texto com marcação) ou data-i18n-attr ("atributo:chave")
// trocam de idioma; o original em português é guardado no próprio elemento para a volta.
// A escolha vale nesta ordem: ?lang=en|pt na URL > escolha salva > português.
(() => {
  const EN = {
    "doc.title": "Ailton Castro · Data and maps for carbon and ESG projects",
    "doc.desc": "Portfolio of Ailton Mereles De Castro Junior, environmental engineer: data analysis, maps and dashboards for carbon and ESG projects.",
    "skip": "Skip to content",
    "nav.aria": "Main",
    "nav.projetos": "Projects",
    "nav.como": "How I work",
    "nav.contato": "Contact",
    "idioma.aria": "Language",
    "tema.aria": "Dark theme",
    "hero.eyebrow": "Data analysis · Maps · Sustainability",
    "folha.cab": "Map book · Sheet 00",
    "hero.h1": "Maps and data for carbon and ESG projects.",
    "hero.lead": "Environmental engineer with 8+ years of experience. I use data, maps and satellite imagery so that carbon and ESG projects can be approved by certification standards.",
    "hero.cta": "See projects",
    "hero.ferramentas": "Tools I use",
    "novaaba": "(opens in a new tab)",
    "mapa.alt": "Example map of a carbon project: the area protected by the project, the monitored surroundings, a river, a road with old deforestation and a highlighted new deforestation patch",
    "mapa.pa": "Project area",
    "mapa.entorno": "Monitored surroundings",
    "mapa.antigo": "Old deforestation",
    "mapa.novo": "New deforestation",
    "mapa.rio": "River",
    "mapa.estrada": "Road",
    "mapa.legenda": "Legend",
    "folha.autor": "Author",
    "folha.fonte": "Source",
    "folha.ficticios": "Fictitious data, for illustration only",
    "kpi.titulo": "Track record",
    "kpi.anos": "Years of experience",
    "kpi.anos.un": "Environmental engineering, MBA in ESG and MBA in Project Management (USP)",
    "kpi.projetos": "Carbon projects",
    "kpi.projetos.un": "forest conservation projects under the Verra and Cercarbono standards",
    "kpi.aprovados": "Projects approved in 1 year",
    "kpi.aprovados.un": "with my technical contribution",
    "kpi.premio": "Award-winning project",
    "kpi.premio.un": "I worked on it: winner of the Nature-Based Initiative of the Year award (Environmental Finance)",
    "proj.rotulo": "Projects · Sheets 01 to 17",
    "proj.h2": "Projects that show how I work",
    "proj.lead": "17 hands-on projects with open-source code, almost all with a demo that runs in the browser. The data is fictitious, created for the examples, and the demos are in Portuguese.",
    "filtro.titulo": "Filter by area",
    "filtro.aria": "Filter projects by area",
    "filtro.todos": "All",
    "area.geo": "Maps & environment",
    "area.dados": "Data analysis",
    "area.bi": "Dashboards",
    "area.ia": "Automation & AI",
    "como.rotulo": "How I work",
    "como.h2": "From satellite to the certifier's report",
    "como.1": "Map the territory",
    "como.1.txt": "I build the base layer for each area: property boundaries, CAR rural registry, protected areas, Indigenous lands and embargoes.",
    "como.2": "Measure what changed",
    "como.2.txt": "I compare satellite imagery and alerts (DETER, GLAD, MapBiomas) to find where, when and how much the forest changed.",
    "como.3": "Estimate the carbon",
    "como.3.txt": "Forest inventory, biomass, baseline and deforestation risk, always with the uncertainty calculated.",
    "como.4": "Deliver to decision-makers",
    "como.4.txt": "Maps, dashboards and reports in the format the certifier, the client and the team need.",
    "como.ver": "See sheets",
    "ficha.geo": "QGIS, Google Earth Engine and Python for maps, satellite imagery and land analysis.",
    "ficha.dados": "Python, SQL and statistics to answer business questions with numbers.",
    "ficha.bi": "Power BI and advanced Excel to track targets and KPIs.",
    "ficha.ia": "Reports that build themselves and artificial intelligence to read and classify text.",
    "glossario": "Quick glossary",
    "gl.redd": "Projects that earn carbon credits by avoiding deforestation",
    "gl.arr": "Projects that earn carbon credits by reforesting",
    "gl.verra": "International carbon credit certification standard",
    "gl.cercarbono": "Carbon credit certification standard (Colombia)",
    "gl.eudr": "EU law requiring deforestation-free products",
    "gl.esg": "Companies' environmental, social and governance indicators",
    "ct.rotulo": "Contact",
    "ct.h2": "Let's talk",
    "ct.lead": "I'm open to jobs and projects in data analysis, GIS, ESG and carbon.",
    "ct.copiar": "Copy",
    "ct.email": " e-mail",
    "ct.copiado": "E-mail copied",
    "ct.falha": "Select the e-mail above to copy it",
    "rodape.dados": "Project data is fictitious.",
    "rodape.feito": "Site built by me, from scratch",
    "rodape.topo": "Top",
    // usados pelo script.js
    "js.codigo": "Code",
    "js.codigo.de": " for ",
    "js.folha": "Sheet",
    "js.projetos": (n) => `${n} projects`,
    "js.projetos.area": (n, area) => `${n} project${n === 1 ? "" : "s"} in ${area}`,
  };
  const PT_JS = {
    "js.codigo": "Código",
    "js.codigo.de": " de ",
    "js.folha": "FL.",
    "js.projetos": (n) => `${n} projetos`,
    "js.projetos.area": (n, area) => `${n} projeto${n === 1 ? "" : "s"} em ${area}`,
    "ct.copiado": "E-mail copiado",
    "ct.falha": "Selecione o e-mail acima para copiar",
    "area.geo": "Mapas e meio ambiente", "area.dados": "Análise de dados", "area.bi": "Dashboards", "area.ia": "Automação e IA",
  };

  const raiz = document.documentElement;
  const titulo = { pt: document.title };
  const meta = document.querySelector('meta[name="description"]');
  const descricao = { pt: meta ? meta.content : "" };
  const validos = ["pt", "en"];

  function inicial() {
    try {
      const u = new URLSearchParams(location.search).get("lang");
      if (validos.includes(u)) return u;
    } catch (_) {}
    try {
      const s = localStorage.getItem("lingua");
      if (validos.includes(s)) return s;
    } catch (_) {}
    return "pt";
  }
  let atual = inicial();

  function aplicar(l) {
    const en = l === "en";
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      if (el.dataset.ptText === undefined) el.dataset.ptText = el.textContent;
      const v = EN[el.dataset.i18n];
      el.textContent = en && typeof v === "string" ? v : el.dataset.ptText;
    });
    document.querySelectorAll("[data-i18n-html]").forEach((el) => {
      if (el.dataset.ptHtml === undefined) el.dataset.ptHtml = el.innerHTML;
      const v = EN[el.dataset.i18nHtml];
      el.innerHTML = en && typeof v === "string" ? v : el.dataset.ptHtml; // textos fixos deste arquivo, não vêm do usuário
    });
    document.querySelectorAll("[data-i18n-attr]").forEach((el) => {
      el.dataset.i18nAttr.split(";").forEach((par) => {
        const [attr, chave] = par.split(":").map((s) => s.trim());
        const guarda = "pt" + attr.replace(/(^|-)(\w)/g, (_, __, c) => c.toUpperCase());
        if (el.dataset[guarda] === undefined) el.dataset[guarda] = el.getAttribute(attr) || "";
        el.setAttribute(attr, en && EN[chave] ? EN[chave] : el.dataset[guarda]);
      });
    });
    document.title = en ? EN["doc.title"] : titulo.pt;
    if (meta) meta.content = en ? EN["doc.desc"] : descricao.pt;
    raiz.lang = en ? "en" : "pt-BR";
    document.querySelectorAll(".idioma button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === l)));
    atual = l;
    document.dispatchEvent(new CustomEvent("linguachange", { detail: l }));
  }

  function mudar(l) {
    if (!validos.includes(l) || l === atual) return;
    try { localStorage.setItem("lingua", l); } catch (_) {}
    try {
      const url = new URL(location.href);
      if (l === "en") url.searchParams.set("lang", "en"); else url.searchParams.delete("lang");
      history.replaceState(null, "", url);
    } catch (_) {}
    aplicar(l);
  }

  window.I18N = {
    get lingua() { return atual; },
    // texto da chave no idioma atual (funções recebem argumentos)
    t(chave, ...args) {
      const v = (atual === "en" ? EN : PT_JS)[chave];
      return typeof v === "function" ? v(...args) : v;
    },
    // campo de um projeto no idioma atual: usa "<campo>_en" em inglês, se existir
    campo(p, nome) { return atual === "en" && p[nome + "_en"] != null ? p[nome + "_en"] : p[nome]; },
    mudar,
  };

  document.querySelectorAll(".idioma button").forEach((b) => b.addEventListener("click", () => mudar(b.dataset.lang)));
  if (atual !== "pt") aplicar(atual);
  else document.querySelectorAll(".idioma button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === "pt")));
})();
