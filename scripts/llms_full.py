#!/usr/bin/env python3
"""Genera la versión en Markdown de cada página pública de mejorativa.com y el archivo llms-full.txt.

Para qué sirve: los agentes y modelos de IA leen Markdown mucho mejor que HTML.
- Cada página del sitemap obtiene su gemelo `index.md` en la misma carpeta (p. ej. /negociacion/index.md).
- llms-full.txt junta el contenido completo de todas esas páginas en un solo archivo.
- Cada HTML recibe <link rel="alternate" type="text/markdown"> apuntando a su versión .md.

Uso (desde la raíz del repo):  python3 scripts/llms_full.py
Vuelve a correrlo cada vez que cambie el contenido de una página.
"""
import re
import sys
from pathlib import Path

from urllib.parse import urljoin

from bs4 import BeautifulSoup, NavigableString
from markdownify import markdownify

RAIZ = Path(__file__).resolve().parent.parent
SITIO = "https://mejorativa.com"
# Páginas legales: se enlazan desde llms.txt pero no se copian completas.
EXCLUIR = re.compile(r"/(privacidad|terminos|cookies|reembolsos)/$")
SALTO = "\u2063SALTO\u2063"  # marca temporal: markdownify colapsa los saltos de línea normales
MARCA_LINK = '<link rel="alternate" type="text/markdown"'


def urls_del_sitemap():
    xml = (RAIZ / "sitemap.xml").read_text(encoding="utf-8")
    return re.findall(r"<loc>([^<]+)</loc>", xml)


def ruta_local(url):
    rel = url.removeprefix(SITIO).lstrip("/")
    if not rel.endswith("/") and rel != "":
        return None  # PDFs u otros archivos
    return RAIZ / rel / "index.html"


def a_markdown(html_path, url):
    sopa = BeautifulSoup(html_path.read_text(encoding="utf-8"), "html.parser")
    robots = sopa.find("meta", attrs={"name": "robots"})
    if robots and "noindex" in robots.get("content", ""):
        return None, None
    titulo = sopa.title.get_text(strip=True) if sopa.title else url
    desc_tag = sopa.find("meta", attrs={"name": "description"})
    desc = desc_tag.get("content", "").strip() if desc_tag else ""
    main = sopa.find("main") or sopa.body
    for t in main.find_all(["script", "style", "noscript", "svg", "form", "iframe", "button", "img", "picture", "video", "dialog"]):
        t.decompose()
    for t in main.find_all(attrs={"aria-hidden": "true"}):
        t.decompose()
    # Estados ocultos de formularios y pagos (se muestran solo al interactuar).
    for t in main.find_all(attrs={"hidden": True}):
        t.decompose()
    for t in main.find_all(id=re.compile("cargando", re.I)):
        t.decompose()
    for t in main.find_all(attrs={"aria-label": re.compile("migas|breadcrumb|^ruta$", re.I)}):
        t.decompose()
    # Enlaces relativos -> absolutos para que funcionen fuera del sitio.
    for a in main.find_all("a", href=True):
        a["href"] = urljoin(url, a["href"])
    # Bloques (div, section...) separados por salto de línea y negritas separadas del texto siguiente,
    # para que no queden palabras pegadas al convertir.
    for t in main.find_all(["div", "section", "article", "header", "aside", "figure", "figcaption"]):
        t.append(NavigableString(SALTO))
    for t in main.find_all(["strong", "b", "span", "em", "i", "small", "br"]):
        t.insert_before(NavigableString(" "))
        t.insert_after(NavigableString(" "))
    cuerpo = markdownify(str(main), heading_style="ATX", bullets="-", strip=["span", "div", "section", "article", "header", "aside", "figure", "figcaption"])
    cuerpo = cuerpo.replace(SALTO, "\n\n")
    cuerpo = re.sub(r"[ \t]+\n", "\n", cuerpo)
    cuerpo = re.sub(r"[ \t]{2,}", " ", cuerpo)
    cuerpo = re.sub(r"\n{3,}", "\n\n", cuerpo).strip()
    md = f"# {titulo}\n\nURL: {url}\n\n> {desc}\n\n{cuerpo}\n"
    return titulo, md


def agregar_link_alternate(html_path, url_md):
    html = html_path.read_text(encoding="utf-8")
    if MARCA_LINK in html:
        return False
    nuevo = f'{MARCA_LINK} href="{url_md}">\n'
    html2, n = re.subn(r"(<link rel=\"canonical\"[^>]*>\n)", r"\1" + nuevo, html, count=1)
    if n == 0:
        html2 = html.replace("</head>", nuevo + "</head>", 1)
    html_path.write_text(html2, encoding="utf-8")
    return True


def main():
    partes = []
    hechas = 0
    for url in urls_del_sitemap():
        if EXCLUIR.search(url):
            continue
        ruta = ruta_local(url)
        if not ruta or not ruta.exists():
            continue
        titulo, md = a_markdown(ruta, url)
        if not md:
            continue
        (ruta.parent / "index.md").write_text(md, encoding="utf-8")
        agregar_link_alternate(ruta, url + "index.md")
        partes.append(md)
        hechas += 1

    cabecera = (RAIZ / "llms.txt").read_text(encoding="utf-8").split("\n## ")[0].strip()
    full = (
        cabecera
        + "\n\nEste archivo reúne el contenido completo de las páginas públicas de mejorativa.com en Markdown. "
        + "El índice corto está en https://mejorativa.com/llms.txt y cada página tiene su versión .md "
        + "(por ejemplo https://mejorativa.com/negociacion/index.md).\n\n---\n\n"
        + "\n\n---\n\n".join(partes)
    )
    (RAIZ / "llms-full.txt").write_text(full, encoding="utf-8")
    print(f"{hechas} páginas en Markdown; llms-full.txt con {len(full):,} caracteres")


if __name__ == "__main__":
    sys.exit(main())
