const grade = document.getElementById("grade");

// Escapa para texto E para atributos entre aspas (inclui " e ', que textContent→innerHTML não escapa).
const ENTIDADES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
function escapar(t) {
  const s = typeof t === "string" || typeof t === "number" ? String(t) : "";
  return s.replace(/[&<>"']/g, (c) => ENTIDADES[c]);
}

// Aceita só links http(s) ou caminhos relativos; bloqueia javascript:, data:, vbscript: etc.
function urlSegura(u) {
  if (typeof u !== "string" || !u.trim()) return null;
  try {
    const { protocol } = new URL(u, "https://base.invalid/");
    return protocol === "https:" || protocol === "http:" ? escapar(u.trim()) : null;
  } catch (_) {
    return null;
  }
}

function card(p) {
  const imagem = urlSegura(p.imagem);
  const repo = urlSegura(p.repo);
  const demo = urlSegura(p.demo);
  const tags = Array.isArray(p.tags) ? p.tags : [];
  return `
    <article class="card">
      ${imagem ? `<img src="${imagem}" alt="Imagem do projeto ${escapar(p.titulo)}" loading="lazy">` : ""}
      <div class="corpo">
        <span class="area">${escapar(p.area)}</span>
        <h3>${escapar(p.titulo)}</h3>
        <p>${escapar(p.resumo)}</p>
        <div class="tags">${tags.map((t) => `<span>${escapar(t)}</span>`).join("")}</div>
        <div class="acoes">
          ${repo ? `<a href="${repo}" target="_blank" rel="noopener">Código →</a>` : ""}
          ${demo ? `<a href="${demo}" target="_blank" rel="noopener">${escapar(p.demoTexto || "Mapa interativo →")}</a>` : ""}
        </div>
      </div>
    </article>`;
}

function render(area) {
  const lista = (Array.isArray(window.PROJETOS) ? window.PROJETOS : [])
    .filter((p) => p && typeof p === "object" && (area === "Todos" || p.area === area));
  grade.innerHTML = lista.map(card).join("");
}

document.querySelectorAll(".filtro").forEach((b) =>
  b.addEventListener("click", () => {
    document.querySelectorAll(".filtro").forEach((x) => x.classList.toggle("ativo", x === b));
    render(b.dataset.area);
  })
);

// Tema claro/escuro (lembra a escolha do visitante)
const raiz = document.documentElement;
try {
  const salvo = localStorage.getItem("tema");
  if (salvo) raiz.dataset.theme = salvo;
} catch (_) {}
document.getElementById("tema").addEventListener("click", () => {
  const escuroAtual = raiz.dataset.theme
    ? raiz.dataset.theme === "dark"
    : matchMedia("(prefers-color-scheme: dark)").matches;
  raiz.dataset.theme = escuroAtual ? "light" : "dark";
  try { localStorage.setItem("tema", raiz.dataset.theme); } catch (_) {}
});

document.getElementById("ano").textContent = new Date().getFullYear();
render("Todos");
