"""Hoja de cálculo de la tarifa: una pestaña por producto con desplegables, coeficientes y fórmulas vivas."""
import json, re
from openpyxl import Workbook, load_workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter as L
import tarifas as T

INK, GREY, ACCENT = "0A0A0A", "6B7280", "D9481C"
EUR, PCT, NUM = '#,##0.00 "€"', '0.0%;-0.0%;0.0%', "General"
EDIT, REAL, HEAD, SOFT = (PatternFill("solid", fgColor=c) for c in ("FFF4C2", "DDF3E4", INK, "F2F2F2"))
LINE = Border(bottom=Side(style="thin", color="DDDDDD"))
INKS = "Tintas (cara / dorso)"
ASK, EXACT = "consultar", "Combinaciones exactas"


def font(**k):
    return Font(name=k.pop("name", "Figtree"), size=k.pop("size", 10), color=k.pop("color", INK), **k)


def put(ws, ref, value, fmt=None, fill=None, **f):
    c = ws[ref]
    c.value, c.font, c.alignment = value, font(**f), Alignment(vertical="center", wrap_text=ref[0] in "E")
    if fmt:
        c.number_format = fmt
    if fill:
        c.fill = fill
    return c


def heading(ws, row, text):
    put(ws, f"A{row}", text, name="Poppins", size=12, bold=True)


def header(ws, row, cols):
    for col, text in cols.items():
        c = put(ws, f"{col}{row}", text, fill=HEAD, color="FFFFFF", bold=True, size=9)
        c.alignment = Alignment(vertical="center", wrap_text=True)


def tab_name(p):
    return re.sub(r"[\[\]:*?/\\']", " ", p["name"])[:31].strip()


def show(y):
    return ASK if y is None else y


def table(ws, r, heads, qs, rows):
    """Filas (textos, {cantidad: valor}) con una columna por cantidad."""
    n = len(heads)
    header(ws, r, {L(i): x for i, x in enumerate([*heads, *qs], 1)})
    for i in range(n + 1, n + 1 + len(qs)):
        ws[f"{L(i)}{r}"].number_format = '#,##0 "uds."'
    for texts, values in rows:
        r += 1
        for i, x in enumerate(texts, 1):
            put(ws, f"{L(i)}{r}", str(x), "@", bold=i == n)
        for i, q in enumerate(qs, n + 1):
            c = put(ws, f"{L(i)}{r}", show(values[q]) if q in values else None, EUR, EDIT if q in values else None)
            c.alignment = Alignment(horizontal="right", vertical="center")
        for i in range(1, n + 1 + len(qs)):
            ws[f"{L(i)}{r}"].border = LINE
    return r + 2


def product_tab(wb, p, t):
    ws = wb.create_sheet(tab_name(p)); ws.sheet_view.showGridLines = False
    ws.column_dimensions["A"].width, ws.column_dimensions["B"].width = 30, 34
    for i in range(3, 30):
        ws.column_dimensions[L(i)].width = 13
    put(ws, "A1", p["name"], name="Poppins", size=18, bold=True); ws.row_dimensions[1].height = 30
    put(ws, "D1", f"ref: {p['slug']}", color=GREY, size=8)
    put(ws, "A2", "Recargo", bold=True); put(ws, "B2", "=Resumen!$B$4" if not t["recargo"] else t["recargo"], PCT, EDIT)
    put(ws, "C2", "Porcentaje que se suma a todos los precios de este producto", color=GREY)
    heading(ws, 4, "1 · Precio por medida y cantidad")
    names = [c.get("n") or (f"{c['w']:g} × {c['h']:g} mm" if "w" in c else "Único") for c in t["curvas"]]
    qs = sorted({q for c in t["curvas"] for q, _ in c["p"]})
    r = table(ws, 5, ["Medida", "Configuración"], qs, [([n, "Resto de opciones sin cambiar"], dict(c["p"])) for n, c in zip(names, t["curvas"])])
    heading(ws, r, "2 · Suplemento de cada opción (se suma al precio de la medida)")
    labels = {f["id"]: f for f in p["fields"]} | {"tintas": {"label": INKS, "value": next((k for k, v in t["opciones"].get("tintas", {"v": {}})["v"].items() if v == [[0, 0]]), "")}}
    rows = [([labels[i]["label"], k], {} if v is None else dict(v)) for i, o in t["opciones"].items() for k, v in o["v"].items() if k != labels[i]["value"]]
    if rows:
        r = table(ws, r + 1, ["Campo", "Opción"], sorted({q for _, v in rows for q in v}), rows)
    ws.freeze_panes = "C4"
    ws.page_setup.orientation, ws.page_setup.fitToWidth, ws.page_setup.fitToHeight = "landscape", 1, 0
    ws.sheet_properties.pageSetUpPr.fitToPage = True
    return ws.title


def export(path):
    data, wb = json.loads(T.TARIFAS.read_text()), Workbook()
    cats = {c["slug"]: c["name"] for c in json.loads((T.ROOT / "categories.json").read_text())}
    ws = wb.active; ws.title = "Resumen"; ws.sheet_view.showGridLines = False
    for col, w in dict(A=38, B=24, C=12, D=17, E=12, F=20).items():
        ws.column_dimensions[col].width = w
    put(ws, "A1", "Imprenta Reyes · Precios", name="Poppins", size=18, bold=True); ws.row_dimensions[1].height = 30
    put(ws, "A2", "Precios sin IGIC. Cambia las celdas amarillas. Pulsa un producto para abrir su tabla.", color=GREY)
    put(ws, "A4", "Recargo general", bold=True); put(ws, "B4", 0, PCT, EDIT)
    put(ws, "C4", "Se aplica a todos los productos. 10 % = todo un 10 % más caro", color=GREY)
    header(ws, 6, dict(A="Producto", B="Categoría", C="Cantidad", D="Precio inicial", E="Recargo", F="Precio en la web"))
    for n, p in enumerate(T.PRODUCTS, 7):
        t = data[p["slug"]]; name = product_tab(wb, p, t)
        c = put(ws, f"A{n}", p["name"]); c.hyperlink = f"#'{name}'!A1"; c.font = font(color=ACCENT, bold=True)
        put(ws, f"B{n}", cats[p["category"]], color=GREY)
        put(ws, f"C{n}", t["curvas"][0]["p"][0][0], "#,##0")
        put(ws, f"D{n}", f"='{name}'!C6", EUR); put(ws, f"E{n}", f"='{name}'!B2", PCT)
        put(ws, f"F{n}", f"=ROUND(D{n}*(1+E{n}),2)", EUR, bold=True)
        for col in "ABCDEF":
            ws[f"{col}{n}"].border = LINE
    ws.freeze_panes = "A7"
    info = wb.create_sheet("Cómo se calcula", 1); info.sheet_view.showGridLines = False
    info.column_dimensions["A"].width = 30; info.column_dimensions["B"].width = 110
    put(info, "A1", "Cómo se calcula", name="Poppins", size=18, bold=True); info.row_dimensions[1].height = 30
    for n, (a, b) in enumerate((
        ("Fórmula", "Precio = (precio de la medida para esa cantidad + suplementos de las opciones) × (1 + recargo)"),
        ("De dónde salen", "Precios leídos en imprentareyes.es el 28 y 29 de diciembre de 2026, con el envío que trae cada ficha al abrirse."),
        ("Cantidades intermedias", "Se calculan en línea recta entre las dos cantidades más cercanas de la tabla."),
        ("consultar", "La web de la imprenta da error con esa cantidad. En la web nueva sale «A consultar». Escribe un precio para que aparezca."),
        ("Celda blanca", "No se ha medido. Se calcula con las de al lado."),
        ("Columna 0 uds.", "Parte del suplemento que se paga aunque la cantidad sea mínima. No crece con la cantidad ni con el tamaño."),
        ("Medidas especiales", "Se calculan entre las medidas comprobadas más cercanas, según las piezas que caben en el pliego. El suplemento por unidad aumenta con el tamaño."),
        (EXACT, "Combinaciones de varios cambios comprobadas una a una. La web usa ese precio en lugar de la suma."),
        ("Al cambiar precios", "Si cambias la tabla de un producto y no tocas sus combinaciones exactas, estas dejan de usarse."),
        ("Impuestos", "Todos los precios son sin IGIC."),
    ), 3):
        put(info, f"A{n}", a, bold=True); put(info, f"B{n}", b).alignment = Alignment(wrap_text=True, vertical="center"); info.row_dimensions[n].height = 30
        for col in "AB":
            info[f"{col}{n}"].border = LINE
    ws = wb.create_sheet(EXACT, 2); ws.sheet_view.showGridLines = False
    for col, w in dict(A=34, B=12, C=100, D=16, E=34).items():
        ws.column_dimensions[col].width = w
    header(ws, 1, dict(A="Producto", B="Cantidad", C="Opciones distintas de las iniciales", D="Precio", E="Referencia"))
    n = 2
    for p in T.PRODUCTS:
        labels = {f["id"]: f["label"] for f in p["fields"]}
        for k, (qty, change, y) in enumerate(data[p["slug"]]["exactos"]):
            put(ws, f"A{n}", p["name"]); put(ws, f"B{n}", qty, "#,##0"); put(ws, f"C{n}", " · ".join(f"{labels[i]}: {v}" for i, v in change.items()))
            put(ws, f"D{n}", show(y), EUR, EDIT); put(ws, f"E{n}", f"{p['slug']}#{k}", color=GREY); n += 1
    ws.freeze_panes = "A2"
    wb.save(path)
    print(len(wb.sheetnames), "pestañas")


def plain(x):
    """Copia comparable: 4 y 4.0 son iguales."""
    if isinstance(x, dict):
        return {k: plain(v) for k, v in x.items()}
    if isinstance(x, (list, tuple)):
        return [plain(v) for v in x]
    return round(float(x), 6) if isinstance(x, (int, float)) and not isinstance(x, bool) else x


def read_table(ws, r):
    """Lee desde la fila de cabecera hasta la primera fila vacía: [(textos, curva)]."""
    rows = ws.iter_rows(min_row=r, max_col=40, values_only=True)
    qs = next(rows)[2:]
    out = []
    for row in rows:
        if row[0] is None:
            break
        out.append((row[:2], [[int(q), None if y == ASK else y] for q, y in zip(qs, row[2:]) if q is not None and y is not None]))
    return out, r + len(out) + 2


def read(path):
    data, wb = json.loads(T.TARIFAS.read_text()), load_workbook(path, data_only=True)
    exact = {r[4]: (None if r[3] == ASK else r[3]) for r in wb[EXACT].iter_rows(min_row=2, max_col=5, values_only=True) if r[4]}
    seen = 0
    for ws in wb:
        ref = str(ws["D1"].value or "")
        if not ref.startswith("ref: "):
            continue
        slug = ref[5:]; t = data[slug]; seen += 1
        before = plain([t["curvas"], t["opciones"]])
        t["recargo"] = float(ws["B2"].value or 0)
        fields = {f["label"]: f for p in T.PRODUCTS if p["slug"] == slug for f in p["fields"]}
        rows, r = read_table(ws, 5)
        assert len(rows) == len(t["curvas"]), f"{slug}: faltan medidas"
        for c, (_, curve) in zip(t["curvas"], rows):
            c["p"] = curve
        for (label, option), curve in read_table(ws, r + 1)[0] if ws.max_row > r else []:
            t["opciones"]["tintas" if label == INKS else fields[label]["id"]]["v"][str(option)] = curve or None
        changed, edited = plain([t["curvas"], t["opciones"]]) != before, False
        for k, x in enumerate(t["exactos"]):
            value = exact[f"{slug}#{k}"]
            edited |= plain(value) != plain(x[2]); x[2] = value
        if changed and not edited and t["exactos"]:
            t["exactos"] = []
            print(f"{slug}: cambia la tabla, se dejan de usar sus combinaciones exactas")
    if seen != len(data):
        raise SystemExit(f"Solo hay {seen} de {len(data)} productos en la hoja")
    T.save(data)


def run(command, path):
    {"exportar": export, "importar": read}[command](path)
