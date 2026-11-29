// Portfólio "Atlas de Campo". Sem dependências; compatível com a CSP (sem eval, sem style="" em strings).
(() => {
  const raiz = document.documentElement;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduzido = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const comTransicao = (fn) => (document.startViewTransition && !reduzido ? document.startViewTransition(fn) : fn());

  // ---------- Escape para texto e atributos (inclui aspas) ----------
  const ENTIDADES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  const esc = (t) => (typeof t === "string" || typeof t === "number" ? String(t) : "").replace(/[&<>"']/g, (c) => ENTIDADES[c]);
  // Só links http(s) ou caminhos relativos; bloqueia javascript:, data:, vbscript: etc.
  function urlSegura(u) {
    if (typeof u !== "string" || !u.trim()) return null;
    try {
      const { protocol } = new URL(u, "https://base.invalid/");
      return protocol === "https:" || protocol === "http:" ? esc(u.trim()) : null;
    } catch (_) { return null; }
  }

  const temIO = "IntersectionObserver" in window;

  // ---------- 1. Aparição e contagem dos números (primeiro: nada pode ficar invisível se algo abaixo falhar) ----------
  const fmt = (v, d) => new Intl.NumberFormat("pt-BR", { minimumFractionDigits: d, maximumFractionDigits: d }).format(v);
  function contar(el) {
    if (reduzido || el.dataset.contado) return;
    el.dataset.contado = "1";
    const alvo = parseFloat(el.dataset.count), dec = +(el.dataset.dec || 0), final = el.textContent, t0 = performance.now();
    const passo = (t) => {
      const p = Math.min(1, (t - t0) / 900), e = 1 - Math.pow(1 - p, 3);
      el.textContent = p < 1 ? fmt(alvo * e, dec) : final;
      if (p < 1) requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
  }
  function revelar(raizBusca = document) {
    const alvos = $$("[data-reveal]:not(.is-in)", raizBusca);
    if (!temIO) { alvos.forEach((el) => el.classList.add("is-in")); return; }
    const io = new IntersectionObserver((ents, obs) => ents.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("is-in");
      $$("[data-count]", e.target).forEach(contar);
      obs.unobserve(e.target);
    }), { threshold: 0.15, rootMargin: "0px 0px -8% 0px" });
    alvos.forEach((el) => io.observe(el));
  }
  revelar();

  // ---------- 2. Tema (aria-pressed com rótulo fixo "Tema escuro") ----------
  const botaoTema = $(".tema");
  const escuroAtivo = () => (raiz.dataset.theme ? raiz.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches);
  const sincronizarBotao = () => botaoTema && botaoTema.setAttribute("aria-pressed", String(escuroAtivo()));
  if (botaoTema) {
    sincronizarBotao();
    botaoTema.addEventListener("click", () => {
      const novo = escuroAtivo() ? "light" : "dark";
      comTransicao(() => { raiz.dataset.theme = novo; sincronizarBotao(); });
      try { localStorage.setItem("tema", novo); } catch (_) {}
    });
    const mq = matchMedia("(prefers-color-scheme: dark)");
    if (mq.addEventListener) mq.addEventListener("change", sincronizarBotao);
    else if (mq.addListener) mq.addListener(sincronizarBotao);
  }

  // ---------- 3. Nav "grudada" ----------
  const topo = $("#topo"), sentinela = $("#sentinela");
  if (topo && sentinela && temIO) new IntersectionObserver(([e]) => topo.classList.toggle("is-stuck", !e.isIntersecting)).observe(sentinela);
  else if (topo) topo.classList.add("is-stuck");

  // ---------- 4. Seção ativa no menu (o hero limpa a marcação ao voltar ao topo) ----------
  const links = $$(".nav-links a");
  if (temIO) {
    const io = new IntersectionObserver((ents) => ents.forEach((e) => {
      if (!e.isIntersecting) return;
      links.forEach((a) => (a.getAttribute("href") === "#" + e.target.id ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
    }), { rootMargin: "-45% 0px -50% 0px" });
    ["inicio", "projetos", "abordagem", "contato"].forEach((id) => { const s = document.getElementById(id); if (s) io.observe(s); });
  }

  // ---------- 6 e 7. Índice de projetos e filtros ----------
  const CLASSE = { "Geo": "geo", "Dados": "dados", "BI": "bi", "Automação/IA": "ia" };
  // textos que dependem do idioma vêm do i18n.js (com português como reserva se ele não carregar)
  const I = window.I18N || { lingua: "pt", t: () => undefined, campo: (p, n) => p[n] };
  const CHAVE_AREA = { "Geo": "area.geo", "Dados": "area.dados", "BI": "area.bi", "Automação/IA": "area.ia" };
  const ROTULO_PT = { "Geo": "Mapas e meio ambiente", "Dados": "Análise de dados", "BI": "Dashboards", "Automação/IA": "Automação e IA" };
  const rotulo = (area) => I.t(CHAVE_AREA[area]) || ROTULO_PT[area] || area;
  const txt = (chave, reserva, ...args) => I.t(chave, ...args) ?? reserva;
  const lista = $("#lista");
  const projetos = (Array.isArray(window.PROJETOS) ? window.PROJETOS : [])
    .filter((p) => p && typeof p === "object")
    .sort((a, b) => (a.ordem || 99) - (b.ordem || 99));
  const total = projetos.length;
  const icone = '<svg class="i" aria-hidden="true"><use href="#i-out"/></svg>';

  function ficha(p) {
    const img = urlSegura(p.imagem);
    // em inglês, a demo já abre traduzida (as demos têm botão PT/EN e leem ?lang=en)
    const demo = urlSegura(p.demo && I.lingua === "en" && /\.html$/.test(p.demo) ? `${p.demo}?lang=en` : p.demo);
    // em inglês, o link de código abre direto o README em inglês do repositório
    const repo = urlSegura(p.repo && I.lingua === "en" ? `${p.repo}/blob/main/README.en.md` : p.repo);
    const tg = I.campo(p, "tags");
    const tags = Array.isArray(tg) ? tg.map(esc).join(" · ") : "";
    const titulo = I.campo(p, "titulo");
    const id = esc(p.id);
    return `<li class="ficha-p" data-area="${esc(p.area)}" id="idx-${id}"><article>
      <figure class="frame frame-mini"><div class="frame-miolo">${img ? `<img src="${img}" width="${+p.w || 4}" height="${+p.h || 3}" alt="${esc(I.campo(p, "alt") || "")}" loading="lazy" decoding="async">` : ""}</div></figure>
      <div class="fp-txt">
        <p class="meta"><span class="area area-${CLASSE[p.area] || "geo"}">${esc(rotulo(p.area))}</span><span class="fig">${esc(txt("js.folha", "FL."))} ${id}</span></p>
        <h4>${esc(titulo)}</h4>
        <p class="resumo">${esc(I.campo(p, "resumo"))}</p>
        <p class="tags">${tags}</p>
        <p class="links">${demo ? `<a class="lk-demo" href="${demo}">${esc(I.campo(p, "demoTexto") || "Demo")} ${icone}</a>` : ""}${repo ? `<a class="lk-cod" href="${repo}">${esc(txt("js.codigo", "Código"))}<span class="sr-only">${esc(txt("js.codigo.de", " de "))}${esc(titulo)}</span> ${icone}</a>` : ""}</p>
      </div></article></li>`;
  }
  let areaAtual = "todos";
  function renderizar() {
    if (!lista) return;
    lista.innerHTML = projetos.map(ficha).join("");
    $$(".ficha-p", lista).forEach((li) => { li.hidden = areaAtual !== "todos" && li.dataset.area !== areaAtual; });
  }
  renderizar();
  document.addEventListener("linguachange", () => { renderizar(); const st = $("#filtro-status"); if (st) st.textContent = ""; });

  const botoes = $$(".filtros button");
  botoes.forEach((b) => {
    const a = b.dataset.area, n = a === "todos" ? total : projetos.filter((p) => p.area === a).length;
    $(".n", b).textContent = n;
  });
  const status = $("#filtro-status");
  botoes.forEach((b) => b.addEventListener("click", () => {
    const area = b.dataset.area;
    areaAtual = area;
    const itens = $$(".ficha-p", lista);
    // conta pelos dados: a view transition aplica a mudança de forma assíncrona
    const n = area === "todos" ? total : projetos.filter((p) => p.area === area).length;
    itens.forEach((li) => { li.style.viewTransitionName = "idx-" + li.id.slice(4); }); // CSSOM: permitido pela CSP
    comTransicao(() => {
      botoes.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      itens.forEach((li) => { li.hidden = area !== "todos" && li.dataset.area !== area; });
    });
    if (status) status.textContent = area === "todos" ? txt("js.projetos", `${n} projetos`, n) : txt("js.projetos.area", `${n} projeto${n === 1 ? "" : "s"} em ${rotulo(area)}`, n, rotulo(area));
  }));

  // ---------- 8. Copiar e-mail ----------
  const copiar = $(".copiar");
  let tCopia;
  if (copiar) copiar.addEventListener("click", async () => {
    const aviso = $(".copiado"), uso = $("use", copiar);
    try {
      await navigator.clipboard.writeText(copiar.dataset.copy);
      uso.setAttribute("href", "#i-check");
      aviso.textContent = txt("ct.copiado", "E-mail copiado");
    } catch (_) {
      aviso.textContent = txt("ct.falha", "Selecione o e-mail acima para copiar");
    }
    clearTimeout(tCopia);
    tCopia = setTimeout(() => { uso.setAttribute("href", "#i-copy"); aviso.textContent = ""; }, 2000);
  });

  // ---------- 9. Ano ----------
  const ano = $("#ano");
  if (ano) ano.textContent = new Date().getFullYear();
})();
