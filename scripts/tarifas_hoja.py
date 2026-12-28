"""Hoja de cálculo de la tarifa: una pestaña por producto con desplegables, coeficientes y fórmulas vivas."""
import json, re
from openpyxl import Workbook, load_workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.worksheet.datavalidation import DataValidation
import tarifas as T

INK, GREY, ACCENT = "0A0A0A", "6B7280", "D9481C"
EUR, PCT, NUM = '#,##0.00 "€"', '0.0%;-0.0%;0.0%', "General"
EDIT, REAL, HEAD, SOFT = (PatternFill("solid", fgColor=c) for c in ("FFF4C2", "DDF3E4", INK, "F2F2F2"))
LINE = Border(bottom=Side(style="thin", color="DDDDDD"))
IGIC = "Resumen!$C$4"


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


def product_tab(wb, p, t):
    ws = wb.create_sheet(tab_name(p))
    ws.sheet_view.showGridLines = False
    for col, w in dict(A=34, B=32, C=14, D=14, E=52, F=3, G=26, H=42, I=13, J=13, K=15, L=11).items():
        ws.column_dimensions[col].width = w
    put(ws, "A1", p["name"], name="Poppins", size=18, bold=True)
    put(ws, "A2", "Cambia las celdas amarillas. El precio se recalcula solo.", color=GREY)
    put(ws, "E1", f"ref: {p['slug']}", color=GREY, size=8)
    ws.row_dimensions[1].height = 30
    fields = {f["id"]: f for f in p["fields"]}
    area = t.get("area")

    # Tabla de opciones (derecha)
    put(ws, "G4", "Ajustes por opción", name="Poppins", size=12, bold=True)
    header(ws, 5, dict(G="Campo", H="Opción", I="Ajuste sobre parte fija", J="Ajuste sobre parte variable", K="Ancho mm / valor inicial", L="Alto mm"))
    r, ranges = 6, {}
    for f in p["fields"]:
        start, rows = r, []
        if f["id"] in t["opciones"]:
            rows = [(o, *a, None, None) for o, a in t["opciones"][f["id"]]["v"].items()]
        elif f["id"] in t["numeros"]:
            n = t["numeros"][f["id"]]
            rows = [("Por cada unidad de diferencia", n["fijo"], n["variable"], n["base"], None)]
        elif area and f["id"] == area.get("medida"):
            rows = [(o, None, None, *(area["medidas"].get(o) or (None, None))) for o in f["options"]]
        for o, a, b, k, l in rows:
            put(ws, f"G{r}", f["label"], color=GREY)
            put(ws, f"H{r}", o)
            for col, v, fmt in (("I", a, PCT), ("J", b, PCT), ("K", k, NUM), ("L", l, NUM)):
                if v is not None:
                    put(ws, f"{col}{r}", v, fmt, EDIT)
            for col in "GHIJKL":
                ws[f"{col}{r}"].border = LINE
            r += 1
        ranges[f["id"]] = (start, r - 1)
    last = max(r - 1, 6)
    look = lambda col, label, cell: f'SUMIFS(${col}$6:${col}${last},$G$6:$G${last},"{label}",$H$6:$H${last},{cell})'

    # 1 · Opciones
    heading(ws, 4, "1 · Elige las opciones")
    header(ws, 5, dict(A="Campo", B="Tu elección", C="Ajuste fijo", D="Ajuste variable", E="Nota"))
    q, row = p["quantity"], {}
    put(ws, "A6", "Cantidad", bold=True)
    put(ws, "B6", q["value"], "#,##0", EDIT, bold=True)
    put(ws, "E6", f"Mínimo {q['min']}" + (f", máximo {q['max']}" if q["max"] else "") + (f", de {q['step']} en {q['step']}" if q["step"] > 1 else ""), color=GREY)
    dv = DataValidation(type="whole", operator="between", formula1=str(q["min"]), formula2=str(q["max"] or 1000000), showErrorMessage=True)
    ws.add_data_validation(dv); dv.add("B6")
    r = 7
    for f in p["fields"]:
        row[f["id"]] = r; r += 1
    for f in p["fields"]:
        r, i = row[f["id"]], f["id"]
        s = f.get("showIf")
        cond = (lambda x: f'=IF($B${row[s["id"]]}="{s["value"]}",{x},0)') if s else (lambda x: f"={x}")
        put(ws, f"A{r}", f["label"] + (f" ({f['unit']})" if f.get("unit") else ""), bold=True)
        put(ws, f"B{r}", f["value"] if f["type"] == "select" else float(f["value"]), "General" if f["type"] == "select" else NUM, EDIT)
        if s:
            put(ws, f"E{r}", f"Solo cuenta si «{fields[s['id']]['label']}» es «{s['value']}»", color=GREY)
        if f["type"] == "select":
            a, b = ranges[i]
            dv = DataValidation(type="list", formula1=f"$H${a}:$H${b}", showErrorMessage=True)
        else:
            dv = DataValidation(type="decimal", operator="between", formula1=str(f.get("min") or 0), formula2=str(f.get("max") or 100000), showErrorMessage=True)
        ws.add_data_validation(dv); dv.add(f"B{r}")
        if i in t["opciones"]:
            x = f"*$B${row[t['paginas']]}/$K${ranges[t['paginas']][0]}" if t["opciones"][i].get("paginas") else ""
            if x:
                put(ws, f"E{r}", "El ajuste variable se multiplica por páginas / páginas iniciales", color=GREY)
            put(ws, f"C{r}", cond(look("I", f["label"], f"$B{r}")), PCT)
            put(ws, f"D{r}", cond(look("J", f["label"], f"$B{r}") + x), PCT)
        elif i in t["numeros"]:
            k = ranges[i][0]
            put(ws, f"C{r}", f"=($B{r}-$K${k})*$I${k}", PCT)
            put(ws, f"D{r}", f"=($B{r}-$K${k})*$J${k}", PCT)
        elif not s:
            put(ws, f"E{r}", "Interviene a través del área", color=GREY)
    end = 6 + len(fields)
    for r in range(6, end + 1):
        for col in "ABCDE":
            ws[f"{col}{r}"].border = LINE

    # 2 · Coeficientes
    r = end + 2
    heading(ws, r, "2 · Precio inicial y coeficientes"); r += 1
    header(ws, r, dict(A="Concepto", B="Valor", C="", D="", E="Qué significa")); r += 1
    ref = {}

    def coef(key, label, value, fmt, note, fill=EDIT):
        nonlocal r
        put(ws, f"A{r}", label, bold=True); put(ws, f"B{r}", value, fmt, fill); put(ws, f"E{r}", note, color=GREY)
        for col in "ABCDE":
            ws[f"{col}{r}"].border = LINE
        ref[key] = f"$B${r}"; r += 1

    coef("base", "Precio inicial", t["base"], EUR, "Publicado en imprentareyes.es para la configuración inicial (diciembre 2026)", REAL)
    coef("q0", "Cantidad inicial", t["cantidad"], "#,##0", "Cantidad de ese precio publicado", REAL)
    coef("fijo", "Parte fija", t["fijo"], "0%", "Estimación: preparación, planchas, pantallas y arranque de máquina")
    coef("expq", "Exponente de cantidad", t["expCantidad"], "0.00", "Estimación: 1 = sin descuento por volumen; cuanto menor, más descuento")
    if area:
        coef("a0", "Área inicial (mm²)", area["base"], "#,##0", "Ancho × alto de la configuración inicial", REAL)
        coef("expa", "Exponente de área", area["exp"], "0.00", "Estimación: 1 = proporcional al tamaño")
        coef("amax", "Área máxima (mm²)", area["max"], "#,##0", "Estimación: por encima, el precio sale «A consultar»")

    # 3 · Cálculo
    r += 1
    heading(ws, r, "3 · Cálculo"); r += 1
    header(ws, r, dict(A="Paso", B="Resultado", C="", D="", E="Fórmula")); r += 1
    calc = {}

    def step(key, label, formula, fmt, note, **f):
        nonlocal r
        put(ws, f"A{r}", label, bold=True); put(ws, f"B{r}", formula, fmt, **f); put(ws, f"E{r}", note, color=GREY)
        ws[f"B{r}"].alignment = Alignment(horizontal="right")
        for col in "ABCDE":
            ws[f"{col}{r}"].border = LINE
        calc[key] = f"$B${r}"; r += 1

    if area:
        w, h = f"$B${row[area['ancho']]}", f"$B${row[area['alto']]}"
        if "medida" in area:
            m = row[area["medida"]]
            f = f'=IF($B${m}="Personalizada",{w}*{h},{look("K", "Medida", f"$B${m}")}*{look("L", "Medida", f"$B${m}")})'
        else:
            f = f"={w}*{h}"
        step("area", "Área (mm²)", f, "#,##0", "ancho × alto")
        step("fa", "Factor de área", f"=({calc['area']}/{ref['a0']})^{ref['expa']}", "0.000", "(área / área inicial) ^ exponente de área")
    step("fq", "Factor de cantidad", f"=($B$6/{ref['q0']})^{ref['expq']}", "0.000", "(cantidad / cantidad inicial) ^ exponente de cantidad")
    step("pf", "Parte fija (€)", f"={ref['base']}*{ref['fijo']}*(1+SUM($C$7:$C${end}))", EUR, "precio inicial × parte fija × (1 + suma de ajustes fijos)")
    step("pv", "Parte variable (€), sin cantidad", f"={ref['base']}*(1-{ref['fijo']})*(1+SUM($D$7:$D${end}))" + (f"*{calc['fa']}" if area else ""), EUR, "precio inicial × (1 − parte fija) × (1 + suma de ajustes variables)" + (" × factor de área" if area else ""))
    guard = (lambda x: f'=IF({calc["area"]}>{ref["amax"]},"A consultar",{x})') if area else (lambda x: "=" + x)
    step("total", "PRECIO TOTAL", guard(f"ROUND({calc['pf']}+{calc['pv']}*{calc['fq']},2)"), EUR, "parte fija + parte variable × factor de cantidad", bold=True, size=13, color=ACCENT)
    step("uni", "Precio por unidad", f'=IFERROR({calc["total"]}/$B$6,"")', '#,##0.000 "€"', "total / cantidad")
    step("bi", "Base imponible", f'=IFERROR({calc["total"]}/(1+{IGIC}),"")', EUR, "total / (1 + IGIC)")
    step("ig", "IGIC incluido", f'=IFERROR({calc["total"]}-{calc["bi"]},"")', EUR, "total − base imponible")

    # 4 · Tabla por cantidades
    r += 1
    heading(ws, r, "4 · Precio por cantidad con esas opciones"); r += 1
    header(ws, r, dict(A="Cantidad", B="Total", C="Por unidad")); r += 1
    top = q["max"] or q["value"] * 100
    for k in [x for x in (1, 2, 3, 5, 10, 20, 50, 100) if q["value"] * x <= top]:
        put(ws, f"A{r}", q["value"] * k, "#,##0", EDIT).alignment = Alignment(horizontal="left")
        put(ws, f"B{r}", guard(f"ROUND({calc['pf']}+{calc['pv']}*(A{r}/{ref['q0']})^{ref['expq']},2)"), EUR).alignment = Alignment(horizontal="right")
        put(ws, f"C{r}", f'=IFERROR(B{r}/A{r},"")', '#,##0.000 "€"')
        for col in "ABC":
            ws[f"{col}{r}"].border = LINE
        r += 1
    ws.freeze_panes = "A4"
    ws.page_setup.orientation, ws.page_setup.fitToWidth, ws.page_setup.fitToHeight = "landscape", 1, 0
    ws.sheet_properties.pageSetUpPr.fitToPage = True
    return ws.title, calc["total"].replace("$", ""), calc["uni"].replace("$", ""), calc["bi"].replace("$", ""), ref["base"].replace("$", ""), ref["q0"].replace("$", "")


def export(path):
    data, wb = json.loads(T.TARIFAS.read_text()), Workbook()
    cats = {c["slug"]: c["name"] for c in json.loads((T.ROOT / "categories.json").read_text())}
    ws = wb.active; ws.title = "Resumen"; ws.sheet_view.showGridLines = False
    for col, w in dict(A=38, B=24, C=17, D=12, E=24, F=17, G=17, H=17).items():
        ws.column_dimensions[col].width = w
    put(ws, "A1", "Imprenta Reyes · Cálculo de precios", name="Poppins", size=18, bold=True); ws.row_dimensions[1].height = 30
    put(ws, "A2", "Retuerto Graphic Design · diciembre 2026 · Pulsa un producto para abrir su cálculo.", color=GREY)
    put(ws, "A4", "IGIC incluido en el precio", bold=True); put(ws, "C4", .07, "0%", EDIT)
    header(ws, 6, dict(A="Producto", B="Categoría", C="Precio publicado", D="Cantidad", E="Elección actual: cantidad", F="Total calculado", G="Por unidad", H="Base imponible"))
    for n, p in enumerate(T.PRODUCTS, 7):
        name, total, uni, bi, base, q0 = product_tab(wb, p, data[p["slug"]])
        c = put(ws, f"A{n}", p["name"], color=ACCENT, bold=True); c.hyperlink = f"#'{name}'!A1"; c.font = font(color=ACCENT, bold=True)
        put(ws, f"B{n}", cats[p["category"]], color=GREY)
        for col, x, fmt in (("C", base, EUR), ("D", q0, "#,##0"), ("E", "B6", "#,##0"), ("F", total, EUR), ("G", uni, '#,##0.000 "€"'), ("H", bi, EUR)):
            put(ws, f"{col}{n}", f"='{name}'!{x}", fmt, REAL if col in "CD" else None, bold=col == "F")
        for col in "ABCDEFGH":
            ws[f"{col}{n}"].border = LINE
    ws.freeze_panes = "A7"
    info = wb.create_sheet("Cómo se calcula", 1); info.sheet_view.showGridLines = False
    info.column_dimensions["A"].width = 34; info.column_dimensions["B"].width = 100
    put(info, "A1", "Cómo se calcula", name="Poppins", size=18, bold=True); info.row_dimensions[1].height = 30
    rows = [
        ("Fórmula", "Total = precio inicial × [ parte fija × (1 + ajustes fijos) + (1 − parte fija) × factor de cantidad × factor de área × (1 + ajustes variables) ]"),
        ("Celdas verdes: dato publicado", "Precio, cantidad y medida iniciales de imprentareyes.es. Con la configuración inicial, el cálculo da exactamente ese precio."),
        ("Celdas amarillas: editables", "Opciones, cantidades y coeficientes. Los coeficientes son estimaciones: la web de la imprenta pide el precio a su programa Optimus y no publica la fórmula."),
        ("Para ajustar un producto", "Pide a la imprenta 3 o 4 precios reales: otra cantidad, otro papel y otra medida. Cambia «Parte fija», «Exponente de cantidad» y los ajustes hasta que coincidan."),
        ("Ajuste sobre parte fija", "Costes que no dependen de la cantidad. Ejemplo: cada color más en serigrafía es otra pantalla."),
        ("Ajuste sobre parte variable", "Costes por unidad: papel, plastificado, material o tamaño."),
        ("Impuestos", "Las condiciones de compra publicadas indican que el precio mostrado incluye impuestos. El desglose usa el IGIC de la pestaña Resumen."),
        ("No incluido", "Diseño, urgencia y envío fuera de Tenerife. En Tenerife el envío es gratuito."),
        ("Ejemplo", "Tríptico: precio publicado 68,60 € por 100 unidades. Escribe 500 en «Cantidad» y el total se recalcula."),
    ]
    for n, (a, b) in enumerate(rows, 3):
        put(info, f"A{n}", a, bold=True); c = put(info, f"B{n}", b); c.alignment = Alignment(wrap_text=True, vertical="center"); info.row_dimensions[n].height = 36
        for col in "AB":
            info[f"{col}{n}"].border = LINE
    info["A4"].fill, info["A5"].fill = REAL, EDIT
    wb.save(path)
    print(len(wb.sheetnames), "pestañas")


def read(path):
    data, wb = json.loads(T.TARIFAS.read_text()), load_workbook(path, data_only=True)
    names = {"Precio inicial": "base", "Cantidad inicial": "cantidad", "Parte fija": "fijo", "Exponente de cantidad": "expCantidad"}
    areas = {"Área inicial (mm²)": "base", "Exponente de área": "exp", "Área máxima (mm²)": "max"}
    seen = 0
    for ws in wb:
        ref = str(ws["E1"].value or "")
        if not ref.startswith("ref: "):
            continue
        slug = ref[5:]; t = data[slug]; seen += 1
        ids = {f["label"]: f["id"] for p in T.PRODUCTS if p["slug"] == slug for f in p["fields"]}
        for a, b in ws.iter_rows(min_col=1, max_col=2, values_only=True):
            if a in names:
                t[names[a]] = b
            elif a in areas:
                t["area"][areas[a]] = b
        for g, h, i, j, k, l in ws.iter_rows(min_row=6, min_col=7, max_col=12, values_only=True):
            if g not in ids:
                continue
            f = ids[g]
            if f in t["opciones"]:
                t["opciones"][f]["v"][h] = [i or 0, j or 0]
            elif f in t["numeros"]:
                t["numeros"][f] = {"base": k, "fijo": i or 0, "variable": j or 0}
            elif k and l:
                t["area"]["medidas"][h] = [k, l]
    if seen != len(data):
        raise SystemExit(f"Solo hay {seen} de {len(data)} productos en la hoja")
    T.save(data)


def run(command, path):
    {"exportar": export, "importar": read}[command](path)
