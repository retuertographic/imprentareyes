"""Tabla de pruebas: combinaciones que hay que consultar en la web original para calcular la fórmula real.

  python3 scripts/pruebas.py tabla.xlsx

Cada fila cambia una sola cosa respecto a la ficha recién abierta, salvo la última de cada producto, que comprueba la fórmula.
"""
import json, sys
import tarifas as T
from openpyxl import Workbook
from openpyxl.formatting.rule import FormulaRule
from openpyxl.styles import Alignment
from openpyxl.worksheet.datavalidation import DataValidation
import tarifas_hoja as H

ORIGINAL = json.loads((T.ROOT.parent.parent / "docs/research/imprentareyes/etiquetas-originales.json").read_text())
WEB = "https://www.imprentareyes.es"


def price(p, t, qty, values):
    shown = {f["id"] for f in p["fields"] if not f.get("showIf") or values[f["showIf"]["id"]] == f["showIf"]["value"]}
    pages = float(values[t["paginas"]]) / t["numeros"][t["paginas"]]["base"] if t.get("paginas") else 1
    fixed = var = 0
    for i, o in t["opciones"].items():
        if i in shown:
            a, b = o["v"][values[i]]
            fixed += a; var += b * (pages if o.get("paginas") else 1)
    for i, n in t["numeros"].items():
        d = float(values[i]) - n["base"]
        fixed += d * n["fijo"]; var += d * n["variable"]
    size = 1
    if a := t.get("area"):
        w, h = a.get("medidas", {}).get(values.get(a.get("medida")), (float(values[a["ancho"]]), float(values[a["alto"]])))
        size = (w * h / a["base"]) ** a["exp"]
    return round(t["base"] * (t["fijo"] * (1 + fixed) + (1 - t["fijo"]) * (qty / t["cantidad"]) ** t["expCantidad"] * size * (1 + var)) + 1e-9, 2)


def original(field, value):
    """Etiqueta y valor tal como se leen en la web original."""
    o = ORIGINAL[field["id"]]
    if field["type"] == "select":
        value = o["options"][field["options"].index(value)]
    return o["label"], str(value)


def plan(p, t):
    """Lista de (prioridad, cantidad, cambios {campo: valor})."""
    q = p["quantity"]; q0, top = q["value"], q["max"] or 10 ** 9
    mid, high = min(q0 * (10 if q0 == 1 else 5), top), min(q0 * (50 if q0 == 1 else 20), top)
    if high == mid:
        high = top
    if q["step"] > 1:
        mid, high = (n // q["step"] * q["step"] for n in (mid, high))
    F = {f["id"]: f for f in p["fields"]}
    rows, extra, combo = [("A", mid, {}), ("A", high, {})], [], {}
    both = lambda change, pr="A": (rows if pr == "A" else extra).append((pr, mid, change)) or extra.append(("B", q0, change))

    if a := t.get("area"):
        w0, h0 = float(F[a["ancho"]]["value"]), float(F[a["alto"]]["value"])
        if m := a.get("medidas"):
            names = sorted((k for k in m if k in F[a["medida"]]["options"] and k != F[a["medida"]]["value"]), key=lambda k: m[k][0] * m[k][1])
            big, small = {a["medida"]: names[-1]}, {a["medida"]: names[0]}
        else:
            k = 2 if w0 * h0 <= 20000 or a["max"] > 1e6 else 1.4 if w0 * h0 < 130000 else .85
            r = lambda x: str(round(x / 5) * 5)
            big, small = {a["ancho"]: r(w0 * k), a["alto"]: r(h0 * k)}, {a["ancho"]: r(w0 * .7), a["alto"]: r(h0 * .7)}
        rows.append(("A", mid, big)); extra.append(("B", mid, small)); combo |= big

    for f in p["fields"]:
        i, base, label = f["id"], f["value"], f["label"]
        others = [x for x in f.get("options", []) if x != base]
        if a and i in (a.get("medida"), a["ancho"], a["alto"]) or f["type"] == "select" and not others:
            continue
        need = {f["showIf"]["id"]: f["showIf"]["value"]} if f.get("showIf") else {}
        need = {k: v for k, v in need.items() if F[k]["value"] != v}
        if label.startswith("Papel"):
            brand = lambda x: x.split(" de ")[0].rsplit(" ", 2)[0] if "Estucado" in x else x
            heavy, light = max(others, key=T.grams), min(others, key=T.grams)
            if T.grams(heavy) <= T.grams(base):
                heavy = light
            if T.grams(heavy) != T.grams(base):
                same = [x for x in others if brand(x) == brand(base)]
                heavy = max(same, key=T.grams) if T.grams(max(same, key=T.grams)) > T.grams(base) else min(same, key=T.grams)
                rows.append(("A", mid, {i: heavy})); combo[i] = heavy
                far = min(same, key=T.grams)
                if far != heavy and T.grams(far) < T.grams(base):
                    extra.append(("B", mid, {i: far}))
            twin = next((x for x in others if T.grams(x) == T.grams(base)), None)
            if twin:
                extra.append(("B", mid, {i: twin}))
        elif label.startswith("Tintas"):
            both({i: "1" if base == "4" else "4"}, "A" if "dorso" in label else "B")
        elif label == "Páginas":
            both({i: "32"}); extra.append(("B", mid, {i: str(min(f["max"], 64))})); combo[i] = "32"
        elif label == "Plastificado":
            both({i: others[0]})
        elif label in ("Acabado del plastificado", "Caras plastificadas"):
            extra.append(("B", mid, need | {i: others[0]}))
        elif label == "Tamaño del troquel":
            for x in others:
                both({i: x}, "A" if x == others[-1] else "B")
        elif label == "Tinta":
            for x in ("4/0", "4/4", "2/0", "1/1"):
                both({i: next(o for o in others if o.startswith(x))}, "A" if x[0] == "4" else "B")
            combo[i] = next(o for o in others if o.startswith("2/2"))
        elif label == "Talla":
            extra.append(("B", mid, {i: others[-1]}))
        else:  # Material, Tamaño de bolsa, Impresión: cada opción tiene su propio precio
            for x in others:
                (rows if x == others[0] else extra).append(("A" if x == others[0] else "B", mid, {i: x}))
            combo[i] = others[0]
    rows += extra
    if combo:
        rows.append(("B", high, combo))
    seen, out = set(), []
    for r in rows:
        k = json.dumps(r[1:], sort_keys=True)
        if k not in seen:
            seen.add(k); out.append(r)
    return out


def cases():
    data = json.loads(T.TARIFAS.read_text())
    for p in T.PRODUCTS:
        t, F = data[p["slug"]], {f["id"]: f for f in p["fields"]}
        for n, (pr, qty, change) in enumerate(plan(p, t), 1):
            values = {f["id"]: f["value"] for f in p["fields"]} | change
            text = " · ".join("{}: {}".format(*original(F[i], v)) for i, v in change.items())
            yield dict(ref=f'{p["slug"]}-{n:02d}', p=p, pr=pr, qty=qty, change=change, text=text, est=price(p, t, qty, values))


def export(path):
    wb = Workbook(); ws = wb.active; ws.title = "Pruebas"; ws.sheet_view.showGridLines = False
    for col, w in dict(A=30, B=10, C=11, D=58, E=19, F=16, G=12, H=34, I=30).items():
        ws.column_dimensions[col].width = w
    rows = list(cases()); first, last = 9, 8 + len(rows)
    H.put(ws, "A1", "Imprenta Reyes · Pruebas de precios", name="Poppins", size=18, bold=True); ws.row_dimensions[1].height = 30
    for n, x in enumerate((
        "1. Pulsa el nombre del producto: se abre su ficha en imprentareyes.es.",
        "2. Pon la cantidad y cambia solo lo que indica la fila. Lo demás se queda como sale al abrir la ficha.",
        "3. Pulsa «Actualizar» junto al total y copia el precio en la celda amarilla. Si la web da un aviso, déjala vacía y escríbelo en Notas.",
        "4. Empieza por las filas A: con ellas ya se calcula lo principal. Las B afinan papeles, tintas y acabados.",
    ), 2):
        H.put(ws, f"A{n}", x, color=H.GREY)
    H.put(ws, "A6", "Rellenadas", bold=True)
    H.put(ws, "B6", f'=COUNT(E{first}:E{last})', "0", bold=True)
    H.put(ws, "C6", f'="de {len(rows)}"')
    H.put(ws, "D6", f'="Filas A: "&COUNTIFS(B{first}:B{last},"A",E{first}:E{last},">0")&" de "&COUNTIF(B{first}:B{last},"A")', bold=True)
    H.header(ws, 8, dict(A="Producto", B="Prioridad", C="Cantidad", D="Qué cambiar", E="Precio de la web (€)", F="Estimado hoy", G="Diferencia", H="Notas", I="Referencia"))
    for n, r in enumerate(rows, first):
        c = H.put(ws, f"A{n}", r["p"]["name"]); c.hyperlink = WEB + r["p"]["path"].rstrip("/"); c.font = H.font(color=H.ACCENT, bold=True)
        H.put(ws, f"B{n}", r["pr"], bold=r["pr"] == "A").alignment = Alignment(horizontal="center", vertical="center")
        H.put(ws, f"C{n}", r["qty"], "#,##0", bold=True).alignment = Alignment(horizontal="center", vertical="center")
        H.put(ws, f"D{n}", r["text"] or "Solo la cantidad").alignment = Alignment(wrap_text=True, vertical="center")
        H.put(ws, f"E{n}", None, H.EUR, H.EDIT, bold=True)
        H.put(ws, f"F{n}", r["est"], H.EUR, color=H.GREY)
        H.put(ws, f"G{n}", f'=IF(ISNUMBER(E{n}),E{n}/F{n}-1,"")', H.PCT)
        H.put(ws, f"H{n}", None, fill=H.EDIT)
        H.put(ws, f"I{n}", r["ref"], color=H.GREY, size=8)
        for col in "ABCDEFGHI":
            ws[f"{col}{n}"].border = H.LINE
        if len(r["text"]) > 62:
            ws.row_dimensions[n].height = 30
    dv = DataValidation(type="decimal", operator="greaterThan", formula1="0", allow_blank=True, showErrorMessage=True, errorTitle="Precio", error="Escribe solo el número, por ejemplo 214,98")
    ws.add_data_validation(dv); dv.add(f"E{first}:E{last}")
    ws.conditional_formatting.add(f"E{first}:E{last}", FormulaRule(formula=[f"ISNUMBER(E{first})"], fill=H.REAL))
    ws.auto_filter.ref = f"A8:I{last}"; ws.freeze_panes = "B9"
    ws.page_setup.orientation, ws.page_setup.fitToWidth, ws.page_setup.fitToHeight = "landscape", 1, 0
    ws.sheet_properties.pageSetUpPr.fitToPage = True; ws.print_title_rows = "8:8"
    wb.save(path)
    print(len(rows), "filas,", sum(r["pr"] == "A" for r in rows), "de prioridad A")


if __name__ == "__main__":
    export(sys.argv[1])
