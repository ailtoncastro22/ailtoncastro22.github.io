/* Tradução das demos (PT -> EN) sem duplicar páginas. Embutido por scripts/traduzir_demos.py, com o dicionário.
 * - idioma: ?lang=en|pt na URL > escolha salva no site (localStorage "lingua") > português
 * - traduz textos e atributos da página, inclusive o que é criado depois (tabelas, popups, filtros), por modelo:
 *   números viram {0}, {1}… para que "19 alertas (98 ha)" e "7 alertas (12 ha)" usem a mesma entrada
 * - gráficos Chart.js: rótulos, legendas, títulos de eixo e textos das dicas
 * - números: em inglês, o formato pt-BR vira en-US (modo "dinamico" troca o locale do navegador;
 *   modo "estatico" converte os números já escritos em pt-BR dentro dos textos traduzidos)
 * - ?debug=1 lista em #i18n-faltam os textos que ficaram sem tradução
 */
(function () {
  "use strict";
  const CFG = window.__I18N_CFG || { dic: {}, numeros: "dinamico" };
  const DIC = CFG.dic;
  const url = new URL(location.href);
  let lingua = url.searchParams.get("lang");
  if (lingua !== "en" && lingua !== "pt") {
    try { lingua = localStorage.getItem("lingua"); } catch (_) { lingua = null; }
  }
  const EN = lingua === "en";
  const DEBUG = url.searchParams.has("debug");
  const FALTAM = new Set();
  window.__lingua = EN ? "en" : "pt";
  if (EN) document.documentElement.lang = "en";

  // ---------------------------------------------------------------- números
  const ptParaEn = (n) => {
    if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(n) || /^\d+,\d+$/.test(n)) return n.replace(/\./g, "\u0000").replace(/,/g, ".").replace(/\u0000/g, ",");
    return n;
  };
  if (EN && CFG.numeros === "dinamico") {
    const L = (l) => (typeof l === "string" && /^pt/i.test(l)) || (Array.isArray(l) && /^pt/i.test(l[0] || "")) ? "en-US" : l;
    const nTL = Number.prototype.toLocaleString;
    Number.prototype.toLocaleString = function (l, o) { return nTL.call(this, L(l), o); };
    const dTL = Date.prototype.toLocaleDateString, dTS = Date.prototype.toLocaleString;
    Date.prototype.toLocaleDateString = function (l, o) { return dTL.call(this, L(l), o); };
    Date.prototype.toLocaleString = function (l, o) { return dTS.call(this, L(l), o); };
    const NF = Intl.NumberFormat;
    const NovoNF = function (l, o) { return new NF(L(l), o); };
    NovoNF.prototype = NF.prototype;
    NovoNF.supportedLocalesOf = NF.supportedLocalesOf;
    Intl.NumberFormat = NovoNF;
  }

  // ---------------------------------------------------------------- tradução
  const NUM = /\d+(?:[.,]\d+)*/g;
  const PRONTOS = new Set();  // textos que já são resultado de tradução (não traduzir de novo)
  function tr(s) {
    if (!EN || typeof s !== "string") return s;
    const t = s.replace(/\s+/g, " ").trim();
    if (!t || !/[A-Za-zÀ-ÿ]/.test(t)) {
      return CFG.numeros === "estatico" ? s.replace(NUM, ptParaEn) : s;
    }
    if (PRONTOS.has(t)) return s;
    const ini = s.match(/^\s*/)[0], fim = s.match(/\s*$/)[0];
    if (Object.prototype.hasOwnProperty.call(DIC, t)) { PRONTOS.add(DIC[t]); return ini + DIC[t] + fim; }
    const nums = [];
    const k = t.replace(NUM, (m) => { nums.push(m); return "{" + (nums.length - 1) + "}"; });
    if (Object.prototype.hasOwnProperty.call(DIC, k)) {
      const conv = (n) => (CFG.numeros === "estatico" ? ptParaEn(n) : n);
      const r = DIC[k].replace(/\{(\d+)\}/g, (_, i) => conv(nums[+i] ?? ""));
      PRONTOS.add(r.replace(/\s+/g, " ").trim());
      return ini + r + fim;
    }
    if (DEBUG && /[a-zà-ÿ]{3}/i.test(k)) FALTAM.add(k);
    return s;
  }
  window.TR = tr;

  const ATRIBUTOS = ["title", "placeholder", "aria-label", "alt"];
  const PULAR = new Set(["SCRIPT", "STYLE", "TEXTAREA", "CODE", "PRE", "NOSCRIPT"]);
  const FEITO = new WeakMap();
  function traduzirNo(no) {
    if (no.nodeType === 3) {
      const pai = no.parentNode;
      if (!pai || PULAR.has(pai.nodeName) || pai.closest?.("[data-sem-traducao]")) return;
      if (pai.nodeName === "OPTION" && !pai.hasAttribute("value")) pai.setAttribute("value", pai.textContent);
      const antes = no.nodeValue, depois = tr(antes);
      if (depois !== antes) { FEITO.set(no, depois); no.nodeValue = depois; }
      return;
    }
    if (no.nodeType !== 1 || no.hasAttribute("data-sem-traducao")) return;
    for (const a of ATRIBUTOS) {
      const v = no.getAttribute(a);
      if (v) { const nv = tr(v); if (nv !== v) no.setAttribute(a, nv); }
    }
    if (PULAR.has(no.nodeName)) return;
    if (no.nodeName === "A") ajustarLink(no);
    for (const f of no.childNodes) traduzirNo(f);
  }
  function ajustarLink(a) {
    const h = a.getAttribute("href") || "";
    if (/^https:\/\/ailtoncastro22\.github\.io\/?(#.*)?$/.test(h) || /^https:\/\/ailtoncastro22\.github\.io\/[^?]*$/.test(h) && !/\.(pdf|png)$/.test(h)) {
      const u = new URL(h); u.searchParams.set("lang", "en"); a.setAttribute("href", u.toString());
    } else if (/^https:\/\/github\.com\/ailtoncastro22\/[\w.-]+\/?$/.test(h)) {
      a.setAttribute("href", h.replace(/\/?$/, "/blob/main/README.en.md"));
    }
  }

  // ---------------------------------------------------------------- Chart.js
  function envolver(obj, chave) {
    const f = obj && obj[chave];
    if (typeof f === "function" && !f.__tr) {
      const g = function () {
        const r = f.apply(this, arguments);
        return Array.isArray(r) ? r.map((x) => tr(x)) : tr(r);
      };
      g.__tr = true;
      obj[chave] = g;
    }
  }
  function traduzirGrafico(chart) {
    const cfg = chart.config, d = cfg.data || {};
    if (Array.isArray(d.labels)) d.labels = d.labels.map((l) => (Array.isArray(l) ? l.map(tr) : tr(l)));
    (d.datasets || []).forEach((ds) => { if (typeof ds.label === "string") ds.label = tr(ds.label); });
    const o = cfg.options || {};
    const p = o.plugins || {};
    if (p.title && typeof p.title.text === "string") p.title.text = tr(p.title.text);
    const cb = p.tooltip && p.tooltip.callbacks;
    if (cb) Object.keys(cb).forEach((k) => envolver(cb, k));
    Object.values(o.scales || {}).forEach((s) => {
      if (s.title && typeof s.title.text === "string") s.title.text = tr(s.title.text);
      if (s.ticks) envolver(s.ticks, "callback");
    });
  }
  function registrarChart() {
    if (!window.Chart || window.Chart.__tr) return;
    window.Chart.__tr = true;
    window.Chart.register({ id: "traducao", beforeInit: traduzirGrafico, beforeUpdate: traduzirGrafico });
  }

  // ---------------------------------------------------------------- botão e início
  function botao() {
    const b = document.createElement("div");
    b.className = "i18n-botao";
    b.setAttribute("data-sem-traducao", "");
    b.innerHTML = '<button type="button" data-l="pt">PT</button><button type="button" data-l="en">EN</button>';
    b.querySelectorAll("button").forEach((x) => {
      x.setAttribute("aria-pressed", String((x.dataset.l === "en") === EN));
      x.addEventListener("click", () => {
        try { localStorage.setItem("lingua", x.dataset.l); } catch (_) {}
        const u = new URL(location.href);
        if (x.dataset.l === "en") u.searchParams.set("lang", "en"); else u.searchParams.delete("lang");
        location.href = u.toString();
      });
    });
    const css = document.createElement("style");
    css.textContent = ".i18n-botao{position:fixed;right:14px;bottom:14px;z-index:10000;display:flex;border:1px solid #7C7661;border-radius:999px;overflow:hidden;background:#FAF8F2;box-shadow:0 4px 14px -6px rgba(0,0,0,.35);font:600 12px/1 system-ui,sans-serif}" +
      ".i18n-botao button{all:unset;cursor:pointer;padding:8px 12px;color:#15241C}.i18n-botao button[aria-pressed=true]{background:#1F5E3F;color:#fff}" +
      ".i18n-botao button:focus-visible{outline:2px solid #1F5E3F;outline-offset:-3px}@media print{.i18n-botao{display:none}}";
    document.head.appendChild(css);
    document.body.appendChild(b);
  }
  registrarChart();
  document.addEventListener("DOMContentLoaded", () => {
    registrarChart();
    botao();
    if (!EN) return;
    document.title = tr(document.title);
    traduzirNo(document.body);
    new MutationObserver((ms) => {
      for (const m of ms) {
        if (m.type === "characterData") { if (FEITO.get(m.target) !== m.target.nodeValue) traduzirNo(m.target); }
        else if (m.type === "attributes") traduzirNo(m.target);
        else m.addedNodes.forEach(traduzirNo);
      }
      if (DEBUG) mostrarFaltas();
    }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATRIBUTOS });
    if (DEBUG) mostrarFaltas();
  });
  function mostrarFaltas() {
    let el = document.getElementById("i18n-faltam");
    if (!el) { el = document.createElement("script"); el.type = "application/json"; el.id = "i18n-faltam"; document.head.appendChild(el); }
    el.textContent = JSON.stringify([...FALTAM].sort());
  }
})();
