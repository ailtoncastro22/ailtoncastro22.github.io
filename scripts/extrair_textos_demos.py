"""Extrai os textos em português de cada demo, para montar o dicionário de tradução.

Junta três fontes:
- o DOM da página já carregada (Chrome headless), com os textos e os atributos title/placeholder/aria-label/alt;
- os textos literais do JavaScript (aspas e template literals);
- os valores de texto dos dados embutidos (JSON), que viram rótulos de gráfico, tabela e mapa.

Números viram marcadores {0}, {1}… (o mesmo formato que o tradutor usa na página).
Saída: site-portfolio/i18n-demos/_extraido/<pagina>.json, com a lista de textos ainda sem tradução.

Uso (na pasta PORTIFOLIO):  python site-portfolio/scripts/extrair_textos_demos.py [pagina ...]
"""
import json
import re
import subprocess
import sys
from html.parser import HTMLParser
from pathlib import Path

SITE = Path(__file__).resolve().parents[1]
CHROME = Path(r"C:\Program Files\Google\Chrome\Application\chrome.exe")
PAGINAS = sorted(list((SITE / "demos").glob("*.html")) + list((SITE / "mapas").glob("*.html")))
NUM = re.compile(r"\d+(?:[.,]\d+)*")
LETRA = re.compile(r"[A-Za-zÀ-ÿ]")
ACENTO = re.compile(r"[À-ÿ]")


def modelo(t):
    i = iter(range(1000))
    return NUM.sub(lambda m: "{%d}" % next(i), t)


def util(t):
    t = t.strip()
    if not t or len(t) > 400 or not LETRA.search(t):
        return False
    if t.startswith(("http", "data:", "#", "--", ".", "/", "{", "[", "<")) or "=>" in t or "function" in t:
        return False
    if re.fullmatch(r"[\w\-.:/#%()]+", t) and not ACENTO.search(t) and not t[:1].isupper():
        return False  # identificador, classe CSS, evento…
    if re.fullmatch(r"[A-Z0-9_\-]+", t) and len(t) <= 4:
        return False  # siglas e códigos curtos
    if re.search(r"[{};]\s*$|^\s*[a-z-]+\s*:", t) and not ACENTO.search(t):
        return False  # CSS
    return True


class Textos(HTMLParser):
    def __init__(self):
        super().__init__()
        self.pilha, self.textos, self.scripts, self.json = [], set(), [], []
        self._script = None

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        for k in ("title", "placeholder", "aria-label", "alt"):
            if a.get(k):
                self.textos.add(a[k])
        if tag == "script" and not a.get("src"):
            self._script = {"json": a.get("type", "").endswith("json"), "txt": []}
        self.pilha.append(tag)

    def handle_endtag(self, tag):
        if tag == "script" and self._script is not None:
            (self.json if self._script["json"] else self.scripts).append("".join(self._script["txt"]))
            self._script = None
        if self.pilha and self.pilha[-1] == tag:
            self.pilha.pop()

    def handle_data(self, d):
        if self._script is not None:
            self._script["txt"].append(d)
        elif "style" not in self.pilha[-1:]:
            self.textos.add(d)


def literais_js(js):
    out = []
    for m in re.finditer(r'"((?:[^"\\\n]|\\.)*)"|\'((?:[^\'\\\n]|\\.)*)\'', js):
        out.append(m.group(1) if m.group(1) is not None else m.group(2))
    for m in re.finditer(r"`((?:[^`\\]|\\.)*)`", js, re.S):
        corpo = re.sub(r"\$\{(?:[^{}]|\{[^{}]*\})*\}", "\u0000", m.group(1))
        for parte in re.split(r"<[^>]+>|\u0000", corpo):
            out.append(parte)
    return out


def strings_json(o, out):
    if isinstance(o, str):
        if len(o) < 160 and " " in o or (len(o) < 60 and LETRA.search(o) and not re.fullmatch(r"[A-Za-z0-9+/=_\-]{20,}", o)):
            out.append(o)
    elif isinstance(o, dict):
        for k, v in o.items():
            if k in ("png", "img", "geometry", "coordinates"):
                continue
            strings_json(v, out)
    elif isinstance(o, list):
        for v in o:
            strings_json(v, out)


def extrair(pagina):
    dom = subprocess.run([str(CHROME), "--headless=new", "--disable-gpu", "--dump-dom", "--virtual-time-budget=6000",
                          "--allow-file-access-from-files", pagina.as_uri()], capture_output=True, text=True, encoding="utf-8").stdout
    p = Textos()
    p.feed(dom)
    cand = set(p.textos)
    for js in p.scripts:
        cand.update(literais_js(js))
        for m in re.finditer(r"var geo_json_\w+_data = (\{.*?\});\n", js, re.S):  # dados do folium
            try:
                strings_json(json.loads(m.group(1)), lst := [])
                cand.update(lst)
            except ValueError:
                pass
    for j in p.json:
        try:
            strings_json(json.loads(j), lst := [])
            cand.update(lst)
        except ValueError:
            pass
    modelos = sorted({modelo(" ".join(t.split())) for t in cand if util(t)})
    return modelos


def main(nomes):
    saida = SITE / "i18n-demos" / "_extraido"
    saida.mkdir(parents=True, exist_ok=True)
    for pag in PAGINAS:
        if nomes and pag.stem not in nomes:
            continue
        dic = SITE / "i18n-demos" / f"{pag.stem}.json"
        feitos = json.loads(dic.read_text(encoding="utf-8")) if dic.exists() else {}
        faltam = [m for m in extrair(pag) if m not in feitos]
        (saida / f"{pag.stem}.json").write_text(json.dumps(faltam, ensure_ascii=False, indent=0), encoding="utf-8")
        print(f"{pag.stem}: {len(faltam)} textos sem tradução")


if __name__ == "__main__":
    main(sys.argv[1:])
