"""Tarifa de precios. Fuente única de la web y de la hoja de cálculo. scripts/ajustar.py la calcula con los precios reales.

  python3 scripts/tarifas.py exportar hoja.xlsx     crea la hoja editable, con una pestaña por producto
  python3 scripts/tarifas.py importar hoja.xlsx     lleva a la web los precios editados en la hoja

Total = (precio de la medida para esa cantidad + suplementos de las opciones) × (1 + recargo)
Entre dos cantidades comprobadas se interpola. Donde la web original da error, el precio es None (a consultar).
"""
import json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent / "src/content"
PRODUCTS = json.loads((ROOT / "products.json").read_text())
TARIFAS = ROOT / "tarifas.json"
SIZES = {"DIN A3": (297, 420), "DIN A4": (210, 297), "DIN A5": (148, 210), "DIN A6": (105, 148), "DIN A7": (74, 105), "DIN A8": (52, 74)}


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


def save(data):
    text = json.dumps(data, ensure_ascii=False, separators=(",", ":"))
    TARIFAS.write_text(re.sub(r'(?<=[}]),(?="[a-z0-9-]+":\{"curvas")', ",\n", text) + "\n")
    print(len(data), "productos")


def at(points, qty, extend=False):
    """Valor de una curva [[cantidad, euros|None], …]. Con extend, sigue la última pendiente hasta el doble de lo medido."""
    for q, y in points:
        if q == qty:
            return y
    if len(points) == 1:
        return points[0][1] if extend else None
    if qty > points[-1][0] and not extend:
        return None
    if extend and qty > points[-1][0]:
        points = [p for p in points if p[1] is not None]
        if not points or qty > 2 * points[-1][0]:
            return None
        if len(points) < 2:
            return points[0][1]
    (xa, ya), (xb, yb) = next((s for s in zip(points, points[1:]) if qty <= s[1][0]), points[-2:])
    return None if ya is None or yb is None else ya + (yb - ya) * (qty - xa) / (xb - xa)


def shown(p, values):
    return {f["id"] for f in p["fields"] if not f.get("showIf") or values[f["showIf"]["id"]] == f["showIf"]["value"]}


def base_of(t, qty, values):
    """(precio de la medida, área respecto a la inicial)."""
    curves, m = t["curvas"], t.get("medida")
    if not m:
        return at(curves[0]["p"], qty), 1
    ref = curves[0]["w"] * curves[0]["h"]
    name = values.get(m.get("campo"))
    for c in curves:
        if name and c.get("n") == name:
            return at(c["p"], qty), c["w"] * c["h"] / ref
    if "ancho" not in m:
        return None, 1
    w, h = float(values[m["ancho"]]), float(values[m["alto"]])
    for c in curves:
        if (w, h) == (c["w"], c["h"]):
            return at(c["p"], qty), w * h / ref
    # Medida libre: se sitúa entre las medidas comprobadas por el papel que gasta cada pieza
    use = lambda w, h: spend(w, h, m.get("pliego"))
    sizes = sorted(((use(c["w"], c["h"]), c) for c in curves), key=lambda x: (x[0] or 9e9, x[1]["w"] * x[1]["h"]))
    mine = use(w, h)
    if not m.get("pliego") or mine is None or sizes[0][0] is None:
        use = lambda w, h: w * h
        sizes, mine = sorted(((use(c["w"], c["h"]), c) for c in curves), key=lambda x: x[0]), w * h
        if mine > sizes[-1][0]:
            return None, mine / ref
    ratio = mine / (use(curves[0]["w"], curves[0]["h"]) or mine)
    top = next((i for i, (x, _) in enumerate(sizes) if x is None or mine <= x), None)
    if top is None:
        return None, ratio
    xb, b = sizes[top]
    if xb == mine or top == 0:
        return at(b["p"], qty), ratio
    if xb is None:
        return None, ratio
    xa, a = sizes[top - 1]
    ya, yb = at(a["p"], qty), at(b["p"], qty)
    return (None if ya is None or yb is None else ya + (yb - ya) * (mine - xa) / (xb - xa)), ratio


def spend(w, h, sheet):
    """Parte de pliego que gasta una pieza (1 / piezas que caben), o None si no cabe."""
    if not sheet:
        return None
    W, H, gap = sheet
    n = 0
    for a, c in ((w + gap, h + gap), (h + gap, w + gap)):
        for k in range(int(H // c) + 1):
            n = max(n, int(W // a) * k + int(W // c) * int((H - k * c) // a))
    return 1 / n if n else None


def extra(o, qty, value, ratio):
    """Suplemento de una opción. Lo que crece con la cantidad crece también con la medida."""
    def one(points):
        if points is None:
            return None
        y = at(points, qty, True)
        first = points[0][1]
        return None if y is None or first is None else first + (y - first) * ratio
    if not o.get("numero"):
        return one(o["v"].get(value))
    levels = sorted((float(k), v) for k, v in o["v"].items())
    x = float(value)
    for k, v in levels:
        if k == x:
            return one(v)
    if x < levels[0][0] or x > levels[-1][0]:
        return None
    (a, va), (b, vb) = next(s for s in zip(levels, levels[1:]) if x < s[1][0])
    ya, yb = one(va), one(vb)
    return None if ya is None or yb is None else ya + (yb - ya) * (x - a) / (b - a)


def ink_key(t, values):
    """«cara/dorso» comprobado que corresponde: si falta, el siguiente número de tintas."""
    v = t["opciones"]["tintas"]["v"]
    a, b = (int(float(values[i])) for i in t["tintas"])
    return next((k for x in range(a, 5) for y in range(b, 5) if (k := f"{x}/{y}") in v and (b or not y)), "")


def raw(p, t, qty, values):
    total, ratio = base_of(t, qty, values)
    if total is None:
        return None
    if t.get("medida", {}).get("fijo"):
        ratio = min(ratio, 1)
    base, seen = total, shown(p, values)
    if t.get("tintas"):
        y = extra(t["opciones"]["tintas"], qty, ink_key(t, values), ratio)
        if y is None:
            return None
        total += y
    for i, o in t["opciones"].items():
        if i in seen:
            pages = float(values[o["paginas"][0]]) / o["paginas"][1] if o.get("paginas") else 1
            y = extra(o, qty, values[i], ratio * pages)
            if y is None:
                return None
            total += y
    return total if total >= .4 * base else None  # demasiados descuentos juntos: a consultar


def price(p, t, qty, values):
    """Mismo cálculo que src/lib/pricing.ts; se usa en las comprobaciones."""
    seen, start = shown(p, values), {f["id"]: f["value"] for f in p["fields"]}
    num = lambda x: x.replace(".", "", 1).isdigit()
    same = lambda a, b: a == b or num(a) and num(b) and float(a) == float(b)
    y = next((x[2] for x in t["exactos"] if x[0] == qty and all(same(values[i], x[1].get(i, start[i])) for i in seen)), 0)
    if y == 0:
        y = raw(p, t, qty, values)
    return None if y is None else round(y * (1 + t["recargo"]) + 1e-9, 2)


if __name__ == "__main__":
    import tarifas_hoja
    tarifas_hoja.run(*sys.argv[1:3])
