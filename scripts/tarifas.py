"""Tarifa orientativa. Fuente única de la web y de la hoja de cálculo.

  python3 scripts/tarifas.py estimar  base.json     crea src/content/tarifas.json a partir de los precios publicados
  python3 scripts/tarifas.py exportar hoja.xlsx     crea la hoja con una pestaña y sus fórmulas por producto
  python3 scripts/tarifas.py importar hoja.xlsx     lleva a la web los precios y coeficientes editados en la hoja

Total = base × [ fijo × (1 + Σ ajustes fijos) + (1 − fijo) × (cantidad/cantidad base)^expC × (área/área base)^expA × (1 + Σ ajustes variables) ]
"""
import json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent / "src/content"
PRODUCTS = json.loads((ROOT / "products.json").read_text())
TARIFAS = ROOT / "tarifas.json"
SIZES = {"DIN A3": (297, 420), "DIN A4": (210, 297), "DIN A5": (148, 210), "DIN A6": (105, 148), "DIN A7": (74, 105), "DIN A8": (52, 74)}

# Estimaciones por producto: parte fija, exponente de cantidad, peso del papel en la parte variable.
P = {
    "diptico": (.55, .72, .35), "triptico": (.55, .72, .35), "cuadripticos": (.55, .72, .35), "flyer": (.6, .68, .35), "postales": (.6, .72, .3),
    "carpetas-con-solapa": (.7, .75, .35), "carpetas-dipticas": (.6, .75, .35), "abanico": (.75, .75, .3), "salva-manteles": (.5, .72, 0),
    "pegatinas": (.8, .75, 0), "pegatinas-troqueladas": (.8, .75, 0), "cartel-a3": (.5, .8, .3), "posavasos": (.75, .72, 0), "papel-de-carta": (.6, .7, 0),
    "tarjeta-de-visita-estandar": (.65, .7, .25), "tarjeta-de-visita-troquelada": (.8, .75, .25), "mapa-plegado-en-cruz-8-paginas": (.6, .75, .35), "mapa-12-cuerpos": (.65, .75, .35),
    "revista-grapada": (.55, .78, .3), "revista-fresada": (.55, .78, .3), "libros-cosidos-tapa-blanda": (.5, .8, .3), "libros-fresados-tapa-blanda": (.5, .8, .3),
    "camisetas-de-colores-serigrafia": (.85, .92, 0), "camisetas-blancas-serigrafia": (.85, .92, 0), "camisetas-de-colores-digital": (.35, .95, 0), "camisetas-blancas-digital": (.4, .95, 0),
    "vinilo": (.5, .92, 0), "lona": (.5, .92, 0), "papel-fotografico-muppi": (.5, .92, 0), "carton-pluma": (.45, .92, 0), "pvc": (.45, .92, 0), "roll-up": (.2, .95, 0),
    "bolsas-de-papel-digital": (.25, .95, 0), "bolsas-notejido-digital-blanca": (.2, .95, 0), "bolsas-de-tela-algodon-digital": (.05, .95, 0),
    "bolsas-de-tela-algodon-serigrafia": (.25, .92, 0), "bolsa-notejido-serigrafia": (.35, .92, 0), "bolsa-de-papel-serigrafia": (.4, .92, 0),
}
LARGE = {"vinilo", "lona", "papel-fotografico-muppi", "carton-pluma", "pvc"}


def size(option):
    if option in SIZES:
        return SIZES[option]
    if m := re.match(r"(A[45]) (Vertical|Horizontal)", option):
        a, b = SIZES["DIN " + m[1]]
        return (a, b) if m[2] == "Vertical" else (b, a)
    if m := re.match(r"Cuadrado ([\d,]+)cm", option):
        return (float(m[1].replace(",", ".")) * 10,) * 2
    m = re.search(r"([\d,]+)x([\d,]+)cm", option)
    return tuple(float(x.replace(",", ".")) * 10 for x in m.groups()) if m else None


def grams(option):
    return int(re.search(r"(\d+) g", option)[1])


def material(option):
    return 1 + .15 * ("polimérico" in option.lower()) + .2 * ("laminado" in option.lower())


def bag(option):
    n = [int(x) for x in re.findall(r"\d+", option)] + [0]
    extra = {"Kraft": -.05, "Negra": .08, "Burdeos": .08}.get(option.split()[-1], 0)
    return (n[0] + n[2]) * n[1] * (1 + extra)


def inks(option):
    return sum(int(x) for x in re.match(r"(\d)/(\d)", option).groups())


def adjust(field, option, weight):
    """(ajuste fijo, ajuste variable) de una opción respecto a la opción inicial."""
    label, base = field["label"], field["value"]
    if label.startswith("Papel"):
        w = weight if label != "Papel de portada" else .15
        return 0, w * (grams(option) / grams(base) - 1)
    if label == "Material" and "x" not in base:
        if base.startswith("Lona"):
            return 0, 0 if option == base else -.1
        return 0, (material(option) / material(base) - 1) if "fotográfico" not in base else 0
    if label == "Material":
        return 0, 0 if option == base else .45
    if label == "Tamaño":
        return 0, .7 * (bag(option) / bag(base) - 1)
    if label == "Tinta":
        d = inks(option) - inks(base)
        return .3 * d, .12 * d
    if label == "Impresión":
        return 0, 0 if option == base else .6
    if label == "Tamaño del troquel":
        return {"Troquel Pequeño": 0, "Troquel Mediano": .1, "Troquel Grande": .2}[option], 0
    if label == "Plastificado" and option != base:
        return (.1, .35) if option == "Sí" else (-.1, -.2)
    if label == "Caras plastificadas" and option != base:
        return 0, .15 if "Dorso" in option else -.15
    return 0, 0


def estimate(path):
    published = json.loads(Path(path).read_text())
    out = {}
    for p in PRODUCTS:
        slug = p["slug"]
        fixed, exp_q, weight = P[slug]
        by_label = {f["label"].replace(" visual", ""): f for f in p["fields"]}
        t = {"base": published[slug]["precio"], "cantidad": published[slug]["cantidad"], "fijo": fixed, "expCantidad": exp_q, "opciones": {}, "numeros": {}}
        assert t["cantidad"] == p["quantity"]["value"], slug
        if "Ancho" in by_label:
            w, h = by_label["Ancho"], by_label.get("Largo") or by_label["Alto"]
            med = by_label.get("Medida")
            bw, bh = size(med["value"]) if med else (float(w["value"]), float(h["value"]))
            t["area"] = {"ancho": w["id"], "alto": h["id"], "base": round(bw * bh), "exp": .95 if slug in LARGE else .85, "max": 30_000_000 if slug in LARGE else 700_000}
            if med:
                t["area"] |= {"medida": med["id"], "medidas": {o: list(size(o)) for o in med["options"] if size(o)}}
        for f in p["fields"]:
            if f["type"] == "select" and f["label"] != "Medida":
                o = {"v": {k: [round(x, 3) for x in adjust(f, k, weight)] for k in f["options"]}}
                if f["label"] == "Papel interior":
                    o["paginas"] = True
                t["opciones"][f["id"]] = o
            elif f["label"].startswith("Tintas"):
                t["numeros"][f["id"]] = {"base": float(f["value"]), "fijo": .04, "variable": .05}
            elif f["label"] == "Páginas":
                t["numeros"][f["id"]] = {"base": float(f["value"]), "fijo": round(.35 / 16, 4), "variable": round(.7 / 16, 4)}
                t["paginas"] = f["id"]
        out[slug] = t
    save(out)


def save(data):
    TARIFAS.write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n")
    print(len(data), "productos")


def price(p, t, qty, values):
    """Mismo cálculo que src/lib/pricing.ts; se usa en las comprobaciones."""
    fields = {f["id"]: f for f in p["fields"]}
    fx = va = 0
    for i, o in t["opciones"].items():
        s = fields[i].get("showIf")
        if s and values[s["id"]] != s["value"]:
            continue
        a, b = o["v"][values[i]]
        fx, va = fx + a, va + b * (float(values[t["paginas"]]) / t["numeros"][t["paginas"]]["base"] if o.get("paginas") else 1)
    for i, n in t["numeros"].items():
        d = float(values[i]) - n["base"]
        fx, va = fx + d * n["fijo"], va + d * n["variable"]
    k = 1
    if a := t.get("area"):
        w, h = a.get("medidas", {}).get(values.get(a.get("medida")), (values[a["ancho"]], values[a["alto"]]))
        area = float(w) * float(h)
        if area > a["max"]:
            return None
        k = (area / a["base"]) ** a["exp"]
    return round(t["base"] * (t["fijo"] * (1 + fx) + (1 - t["fijo"]) * (qty / t["cantidad"]) ** t["expCantidad"] * k * (1 + va)) + 1e-9, 2)


if __name__ == "__main__":
    command, path = sys.argv[1:3]
    if command == "estimar":
        estimate(path)
    else:
        import tarifas_hoja
        tarifas_hoja.run(command, path)
