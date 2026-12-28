"""Convierte las páginas leídas de la web original en src/content/*.json y copia sus imágenes.

Uso: python3 scripts/extraer-contenido.py <carpeta con pages/ y assets/>
"""
import html as H, json, os, re, shutil, sys, unicodedata
from bs4 import BeautifulSoup, NavigableString
from PIL import Image

SRC = sys.argv[1]
OUT, PUB = "src/content", "public"
used = set()

def soup(name):
    f = f"{SRC}/pages/{name}.html"
    return BeautifulSoup(open(f, encoding="utf-8"), "html.parser") if os.path.exists(f) else None

FIXES = [("U;lizamos", "Utilizamos"), ("ni;dez", "nitidez"), ("marke;ng", "marketing"), ("transmi;r", "transmitir"), ("portá;l", "portátil"),
  ("llama;va", "llamativa"), ("retrác7l", "retráctil"), ("cues;ón", "cuestión"), ("Garan;za", "Garantiza"), ("efec;va", "efectiva"),
  ("creaLvos", "creativos"), ("compeLLvos", "competitivos"), ("visual!IPTICO", "visual!"), ("Los tamaños que ofrecemos es Desde", "Desde"),
  ("Opción de :", "Personalización:"), ("uadripticos", "uadrípticos"), ("Postal,es", "Postal, es"), ("de Cartulina", "de cartulina"),
  ("imagen.con", "imagen, con"), ("partes.,", "partes;"), ("clientes potenciales ,", "clientes potenciales,"), ("(es decir, ) ", ""), ("pluma,plancha", "pluma es una plancha"),
  ("(algodón )", "(algodón)"), ("(Serigrafia)", "(serigrafía)"), ("Dipticas", "Dípticas"), ("Papeleria", "Papelería"), ("Las Subcarpetas, son", "Las subcarpetas son"),
  ("con solapa, son", "con solapa son"), ("El cartel, también", "El cartel también"), ("Polos Personalizadas", "Polos personalizados"), ("Camisetas Personalizadas", "Camisetas personalizadas"),
  ("durabilidad ofrecemos", "durabilidad. Ofrecemos"), ("bolsas de papel en poderosas", "bolsas en poderosas"), ("mensaje completo En", "mensaje completo. En"), ("tamaños: Nos", "tamaños: nos"),
  ("plegado combinado Mapas son", "plegado combinado (mapas) son"), ("PVC es un soporte que", "El PVC es un soporte que"), ("Molimero", "Monomérico"), ("Polimero", "Polimérico"),
  ("Carto Pluma", "Cartón pluma"), ("MONOMERICO", "MONOMÉRICO"), ("POLIMERICO", "POLIMÉRICO"), ("Monomerico", "Monomérico"), ("Polimerico", "Polimérico"), ("PLASTICA", "plástica"), ("LACA", "laca")]
def fix(t):
    t = re.sub(r"\s+", " ", t.replace("\xa0", " ")).strip()
    for a, b in FIXES: t = t.replace(a, b)
    return re.sub(r" +([,.;:])", r"\1", re.sub(r"([a-záéíóú])([!?.])([¡¿A-ZÁÉÍÓÚ])", r"\1\2 \3", t))

def exists(u): return os.path.exists(f"{SRC}/assets{u}")
def variant(u):
    """Si falta un tamaño de WordPress, usa otro de la misma foto; si no hay ninguno, None."""
    if exists(u): return u
    d, b = os.path.split(re.sub(r"-\d+x\d+(?=\.\w+$)", "", u)); stem, ext = os.path.splitext(b); folder = f"{SRC}/assets{d}"
    hit = [x for x in (os.listdir(folder) if os.path.isdir(folder) else []) if x.startswith(stem) and x.endswith(ext)]
    return f"{d}/{max(hit, key=lambda x: os.path.getsize(f'{folder}/{x}'))}" if hit else None
def use(src):
    src = "/" + re.sub(r"^https?://[^/]+/", "", src.strip()).lstrip("/").split("?")[0]
    used.add(src); return src

# --- Textos de ficha: el original los lleva en un único párrafo con viñetas «•» ---
CLOSERS = r"(?=(?:¿Listo|¿Quieres|Perfect[oa]s |Ideales para ser|Desde (?!formas)|Ofrecemos tanto|¡No esperes))"
def rich(t):
    t = fix(t)
    t = re.sub(r"¿Qué hace que|¿Por qué elegir", lambda m: "§" + m[0], t)
    out, items = [], []
    def flush():
        if items: out.append("<ul>" + "".join(f"<li>{i}</li>" for i in items) + "</ul>"); items.clear()
    for k, part in enumerate(re.split(r"\s*•\s*|\s(?=\d\. [A-Z])", t)):
        part = re.sub(r"^\d\. ", "", part)
        if k == 0:
            head = part
        else:
            bits = re.split(CLOSERS, part, maxsplit=1)
            b = H.escape(bits[0].strip(" "), quote=False)
            items.append(re.sub(r"^([^:.]{3,45}):", r"<b>\1:</b>", b))
            head = bits[1] if len(bits) > 1 else ""
            if head: flush()
        for q in re.split(r"§|(?<=\S )(?=¿Listo )", head):
            if q.strip(): out.append(f"<p>{H.escape(q.strip(), quote=False)}</p>")
    flush(); return "".join(out)

DELIVERY = ("<p>Para envíos dentro de Tenerife no se aplicará coste de envío, es decir, son gratuitos. El plazo de entrega te lo indicamos en el presupuesto (plazos estimados no garantizados).</p>"
  "<p>En cambio, las entregas con destino a las Islas conllevan un recargo que se calcula en base a la dirección, el artículo, su cantidad y peso. Este coste es una estimación inicial y podría aumentar dependiendo de las características específicas del pedido. De ser necesario un pago adicional al ya efectuado, se informará del mismo antes de iniciar la producción del pedido.</p>")

SKIP = re.compile(r"fecha|env[ií]o|^entrega|destino|direcci|postal|^cantidad$", re.I)
LABEL = {"Paginas": "Páginas", "Elige Plastificado 1": "Plastificado", "Plastificado": "Acabado del plastificado", "Lados Plastificado": "Caras plastificadas",
  "Tintas Dorso (0 solo cara)": "Tintas dorso (0 = solo cara)", "Tintas Cara": "Tintas cara", "Tintas Dorso": "Tintas dorso", "Herramental Troquel": "Tamaño del troquel",
  "Papel Interior": "Papel interior", "Papel Portada": "Papel de portada", "Producto en rollo": "Material"}
num = lambda v: None if v in (None, "") else (int(float(v)) if float(v).is_integer() else float(v))
def option(o):
    o = fix(o); o = re.sub(r"(\d)\s?gr?s?\.?$", r"\1 g", o, flags=re.I); o = re.sub(r"\bDE (\d+) GRS?\b", r"de \1 g", o)
    if o.isupper() and len(o) > 5: o = o.capitalize()
    return o.replace("ADHESIVO BRILLO", "Adhesivo brillo").replace("ADHESIVO MATE", "Adhesivo mate").replace(" DE ", " de ").replace("Kraf", "Kraft").replace("Din A", "DIN A")

def product_page(name):
    d = soup(name); f = d and d.find("form", {"name": "item_carro_compra"})
    if not f: return None
    fields, q, has_size = [], None, None
    for e in f.find_all(["input", "select"]):
        if e.get("type") in ("hidden", "file", "radio", "checkbox", "date"): continue
        l = f.find("label", {"for": e.get("id")}); l = re.sub(r"\s+", " ", l.get_text(" ", strip=True)) if l else ""
        if e.get("id") == "cantidad":
            q = {"min": num(e.get("min")) or num(e.get("value")), "max": num(e.get("max")), "step": num(e.get("step")) or 1 if e.get("step") != "any" else 1, "value": num(e.get("value"))}; continue
        if not l or SKIP.search(l): continue
        fid = "d" + e["data-id-detalle-producto"]; rel = e.get("data-id-detalle-relacion")
        x = {"id": fid, "label": LABEL.get(l, l)}
        if e.name == "select":
            opts = [o for o in e.find_all("option") if not o.has_attr("disabled")]
            sel = next((o for o in opts if o.has_attr("selected")), opts[0])
            x |= {"type": "select", "options": [option(o.get_text()) for o in opts], "value": option(sel.get_text())}
            if l == "Medida": has_size = fid
        else:
            x |= {"type": "number", "value": str(num(e.get("value")))}
            step = num(e.get("step")) if e.get("step") not in (None, "any") else None
            if l.startswith("Tintas"): x |= {"min": num(e.get("min")) if e.get("min") else (0 if "0" in l else 1), "max": 4, "step": 1}
            elif re.search("ancho|alto|largo", l, re.I): x |= {"min": 1, "unit": "mm"} | ({"max": 2000} if e.get("max") == "2000.0" else {})
            else: x |= {k: v for k, v in (("min", num(e.get("min"))), ("max", num(e.get("max"))), ("step", step)) if v is not None}
        if rel: x["showIf"] = {"id": "d" + rel, "value": "Sí"}
        fields.append(x)
    if has_size:
        for x in fields:
            if x["label"] in ("Ancho", "Largo"): x["showIf"] = {"id": has_size, "value": "Personalizada"}
    # Primero lo que define el producto; las medidas, ancho antes que largo/alto.
    order = ["Páginas", "Medida", "Ancho", "Ancho visual", "Largo", "Alto visual", "Tamaño", "Talla", "Material", "Papel", "Papel interior", "Papel de portada"]
    fields.sort(key=lambda x: order.index(x["label"]) if x["label"] in order else 50)
    info = d.find(id="product-series-1")
    return {"infoHtml": rich(info.get_text(" ", strip=True)) if info else "", "quantity": q, "fields": fields, "images": [use(i["src"]) for i in d.select("#productCarousel img")]}

products = []
for a in soup("es__todos-los-productos").select("a.type-product"):
    href = a["href"].strip().rstrip("/"); _, _, cat, sub, slug = href.split("/")
    img = use(a.img["src"]); page = product_page(href[1:].replace("/", "__"))
    p = {"slug": slug, "path": href + "/", "category": cat, "sub": sub, "name": fix(a.h5.get_text()), "image": img, "images": [img],
         "short": re.sub(r"[,.]?$", ".", fix(a.select_one(".info").get_text(" ", strip=True)), count=1) if a.select_one(".info") else "", "infoHtml": "", "deliveryHtml": DELIVERY, "quantity": None, "fields": [], "delivery": True}
    if page: p |= {k: v for k, v in page.items() if v}
    if not page: print("SIN FICHA:", href)
    products.append(p)
fres = next(p for p in products if p["slug"] == "revista-fresada")
if not fres["fields"]:  # página que la web original no llegó a servir: mismas opciones que el libro fresado
    b = next(p for p in products if p["slug"] == "libros-fresados-tapa-blanda")
    fres |= {"fields": b["fields"], "quantity": b["quantity"], "infoHtml": f"<p>{H.escape(fres['short'], quote=False)}</p>"}

# --- Categorías ---
CATS = [("oficina", "Oficina", "oficina.png"), ("folletos", "Folletos", "folletos.png"), ("revistas-y-catalogos", "Revistas y Catálogos", "revistas.png"), ("impresion-textil", "Impresión textil", "textil.png"),
  ("carteles-y-poster", "Carteles y Póster", "carteles.png"), ("adhesivos", "Adhesivos", "Pegatina-troquelada-reyes.jpg"), ("bolsas", "Bolsas", "Bolsa algodon.jpg"), ("libros", "Libros", "libros.png"),
  ("gran-formato", "Gran formato", "Banner colgante.jpg"), ("salvamanteles-y-posavasos", "Salvamanteles y posavasos", "Salvamanteles.jpg")]
nav = {a["href"].strip(): fix(a.get_text()) for a in soup("es__inicio").select("a[href^='/es/']") if a.get_text(strip=True)}
def head(name):
    d = soup(name)
    if not d: print("SIN PÁGINA:", name); return {}, None
    h = d.select_one("h1.products-text"); p = h.find_next_sibling("p") if h else None
    return {k: v for k, v in (("title", fix(h.get_text()) if h else ""), ("intro", fix(p.get_text()) if p else "")) if v}, d
cats = []
for slug, name, img in CATS:
    h, d = head(f"es__{slug}"); subs = {}
    for a in d.select("a.productos") if d else []:
        s = a["href"].strip().rstrip("/").split("/")[-1]; subs[s] = {"slug": s, "name": fix(a.h3.get_text()), "image": a.img["src"].strip()}
    for p in products:
        if p["category"] == slug and p["sub"] not in subs:
            subs[p["sub"]] = {"slug": p["sub"], "name": nav.get(f"/es/{slug}/{p['sub']}") or p["sub"].replace("-", " ").capitalize(), "image": p["image"]}
    NAMES = {"carteles-pequenos": "Carteles pequeños", "rigidos": "Rígidos", "bolsas-de-tela-algodon": "Bolsas de tela (algodón)", "bolsas-notejido": "Bolsas de no tejido", "bolsas-de-papel": "Bolsas de papel", "ropa-blanca": "Ropa blanca", "carteles-grandes": "Carteles grandes", "libros-cosidos": "Libros cosidos", "libros-fresados": "Libros fresados"}
    for s in subs.values(): s["name"] = NAMES.get(s["slug"], s["name"])
    for s in subs.values():  # foto de la subcategoría o, si no está disponible, la de su primer producto
        if not exists(s["image"]): s["image"] = next((p["image"] for p in products if (p["category"], p["sub"]) == (slug, s["slug"])), f"/img/productos/{img}")
        use(s["image"])
    for s in subs.values(): s |= head(f"es__{slug}__{s['slug']}")[0]
    cats.append({"slug": slug, "name": name, "image": use(f"/img/productos/{img}"), "subs": list(subs.values())} | h)

# --- HTML limpio (blog y legales) ---
KEEP = {"p", "h2", "h3", "h4", "ul", "ol", "li", "strong", "em", "a", "table", "tbody", "thead", "tr", "td", "th", "img", "br", "blockquote"}
def clean(node):
    for t in node.find_all(["script", "style", "svg", "noscript", "link", "form", "iframe"]): t.decompose()
    for t in list(node.find_all(True)):
        if t.name == "b": t.name = "strong"
        if t.name == "h1": t.name = "h2"
        if t.name not in KEEP: t.unwrap(); continue
        a = {}
        if t.name == "a" and t.get("href"):
            h = re.sub(r"^https?://(www\.)?imprentareyes\.es(?=/)", "", t["href"].strip())
            a["href"] = (h.rstrip("/") + "/" if h.startswith("/") and "." not in h.split("/")[-1] else h)
            if h.startswith("http"): a["rel"] = "noopener"; a["target"] = "_blank"
        if t.name == "img":
            a = {"src": use(t.get("data-src") or t["src"]), "alt": t.get("alt", ""), "loading": "lazy"}
        t.attrs = a
    for l in node.select("ol, ul"):  # texto suelto tras el último <li>: fuera de la lista
        li = l.find_all("li", recursive=False)
        if li:
            for x in reversed(list(li[-1].next_siblings)): l.insert_after(x.extract())
            for i in li[:-1]:  # y entre dos <li>: dentro del anterior
                while i.next_sibling and i.next_sibling.name != "li": i.append(i.next_sibling.extract())
    s = re.sub(r"\s+", " ", "".join(str(c) for c in node.contents).replace("\xa0", " "))
    # Texto suelto separado por <br><br>  ->  párrafos
    out = []
    for b in re.split(r"(<(h2|h3|h4|ul|ol|table|p|blockquote)[ >].*?</\2>)", s):
        if not b or b in KEEP: continue
        if re.match(r"<(h2|h3|h4|ul|ol|table|p|blockquote)[ >]", b): out.append(b); continue
        out += [f"<p>{x.strip()}</p>" for x in re.split(r"(?:\s*<br/?>\s*){1,}", b) if x.strip()]
    s = "".join(out)
    s = re.sub(r"<(p|h2|h3|h4|strong|em|li)>(\s|<br/?>)*</\1>", "", s)
    n = iter(range(1, 99))
    s = re.sub("<table>", lambda _: f'<div class="ir-scroll" tabindex="0" role="region" aria-label="Tabla {next(n)}"><table>', s)
    return s.replace("</table>", "</table></div>")

legal = []
for slug in ("aviso-legal", "privacidad", "cookies", "condiciones-compra"):
    n = soup(f"es__{slug}").select_one(".page-legal__inner"); h = n.find("h1"); title = h.get_text(strip=True).capitalize(); h.decompose()
    legal.append({"slug": slug, "title": title, "html": clean(n)})

MES = "enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre".split()
posts = []
for c in soup("blog").select(".blog-recent > .col"):
    a = c.select_one("a.img-link, a.entire-meta-link"); slug = a["href"].rstrip("/").split("/")[-1]; im = c.select_one("img.wp-post-image")
    d, m, y = re.search(r"(\d+) de (\w+) de (\d+)", c.select_one("span.meta").get_text()).groups()
    pg = soup(f"blog__{slug}"); body = pg and pg.select_one(".post-content .content-inner, .content-inner, .entry-content")
    if not body: print("SIN ENTRADA:", slug)
    if body:
        for t in body.select(".post-tags, .sharing-default-minimal, .nectar-social, .post-featured-img"): t.decompose()
    full = None
    if im:
        full = variant("/" + re.sub(r"^https?://[^/]+/", "", im["src"]).lstrip("/"))
        if full: use(full)
    if body and im:  # la foto destacada se repetía en pequeño dentro del texto
        key = lambda u: re.sub(r"-\d+x\d+(?=\.\w+$)", "", u.split("/")[-1])
        for t in body.select("img"):
            if key(t["src"]) == key(im["src"]) or not variant("/" + re.sub(r"^https?://[^/]+/", "", t["src"]).lstrip("/")): t.decompose()
    posts.append({"slug": slug, "title": fix(c.select_one("h3.title").get_text()), "date": f"{y}-{MES.index(m) + 1:02}-{int(d):02}", "excerpt": fix(c.select_one(".excerpt").get_text()), "image": full, "html": clean(body) if body else ""})

os.makedirs(OUT, exist_ok=True)
for n, v in (("products", products), ("categories", cats), ("legal", legal), ("posts", posts)):
    json.dump(v, open(f"{OUT}/{n}.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)

EXTRA = """/img/productos/all-products.png /img/inicio/initial-slider-img.jpg /img/ayuda/color-wallpaper.jpg /img/catalogos/reyes-wallpaper.jpg /img/catalogos/totebag.png /img/nosotros/about-us.png
/img/presupuestos/white-paper-texture-with-flecks.jpg /img/productos/ppto plano.png|/img/productos/ppto encuadernado.png|/pdf/folleto_reyes_web.pdf|/img/footer/publico/subvencion-modernizacion2024.pdf|/img/footer/publico/subvencion-modernizacion2024.jpg"""
used |= {x.strip() for x in re.split(r"\||\s(?=/)|\n", EXTRA) if x.strip()}
for d in ("promociones",):
    used |= {f"/img/{d}/{f}" for f in os.listdir(f"{SRC}/assets/img/{d}")}
missing = []
for u in sorted(used):
    s, t = f"{SRC}/assets{u}", f"{PUB}{u}"
    if not os.path.exists(s):
        hit = [r for r, _, fs in os.walk(f"{SRC}/assets") if os.path.basename(u) in fs]
        if not hit: missing.append(u); continue
        s = f"{hit[0]}/{os.path.basename(u)}"
    os.makedirs(os.path.dirname(t), exist_ok=True)
    if re.search(r"\.(jpe?g|png)$", u, re.I):
        im = Image.open(s)
        if max(im.size) > 1920: im.thumbnail((1920, 1920), Image.LANCZOS); im.save(t, quality=88, optimize=True); continue
    shutil.copyfile(s, t)
print(len(products), "productos,", len(cats), "categorías,", len(posts), "entradas; imágenes sin leer:", missing)
