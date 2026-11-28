const grade = document.getElementById("grade");

function escapar(t) {
  const d = document.createElement("div");
  d.textContent = t;
  return d.innerHTML;
}

function render(area) {
  const lista = window.PROJETOS.filter((p) => area === "Todos" || p.area === area);
  grade.innerHTML = lista.map((p) => `
    <article class="card">
      <img src="${p.imagem}" alt="Imagem do projeto ${escapar(p.titulo)}" loading="lazy">
      <div class="corpo">
        <span class="area">${escapar(p.area)}</span>
        <h3>${escapar(p.titulo)}</h3>
        <p>${escapar(p.resumo)}</p>
        <div class="tags">${p.tags.map((t) => `<span>${escapar(t)}</span>`).join("")}</div>
        <div class="acoes">
          <a href="${p.repo}" target="_blank" rel="noopener">Código →</a>
          ${p.demo ? `<a href="${p.demo}" target="_blank" rel="noopener">${p.demoTexto || "Mapa interativo →"}</a>` : ""}
        </div>
      </div>
    </article>`).join("");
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
