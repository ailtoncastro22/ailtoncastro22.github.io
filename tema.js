// Carregado de forma síncrona no <head>, antes do CSS: aplica o tema salvo sem "piscar" (a CSP não permite script inline).
try { var t = localStorage.getItem("tema"); if (t === "dark" || t === "light") document.documentElement.dataset.theme = t; } catch (e) {}
document.documentElement.classList.add("js");
try { var l = new URLSearchParams(location.search).get("lang") || localStorage.getItem("lingua"); if (l === "en") document.documentElement.lang = "en"; } catch (e) {}
