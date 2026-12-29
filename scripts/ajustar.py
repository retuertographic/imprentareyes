"""Calcula src/content/tarifas.json con los precios leídos en imprentareyes.es (28 y 29 de diciembre de 2026).

  python3 scripts/ajustar.py [-v]

Lee docs/research/imprentareyes/precios-reales.json: por producto, pruebas [cantidad, {campo: valor cambiado}, precio | null].
null = la web original responde «Error al obtener el precio». Lo que la suma no clava se guarda en «exactos».
"""
import json, statistics, sys
import tarifas as T

# Pliego (mm) y separación entre piezas que mejor explican los precios de cada producto
SHEET = {s: [320, 450, 0] for s in ("flyer", "salva-manteles", "postales", "cartel-a3", "diptico", "triptico", "cuadripticos",
                                    "abanico", "carpetas-dipticas", "mapa-12-cuerpos")}
SHEET |= {"papel-de-carta": [330, 480, 0], "mapa-plegado-en-cruz-8-paginas": [165, 240, 0],
          "tarjeta-de-visita-estandar": [320, 460, 10], "tarjeta-de-visita-troquelada": [320, 450, 10],
          "pegatinas": [450, 640, 5], "pegatinas-troqueladas": [450, 640, 5], "posavasos": [450, 640, 8]}
# Bolsas digitales: cuánto crece la impresión con el tamaño (área ^ exponente)
BAGS = {"bolsas-de-papel-digital": .7, "bolsas-notejido-digital-blanca": .95}
REAL = json.loads((T.ROOT.parent.parent / "docs/research/imprentareyes/precios-reales.json").read_text())


def fit(p, tests):
    original = tests
    F = {f["id"]: f for f in p["fields"]}
    start = {i: f["value"] for i, f in F.items()}
    ids = {f["label"].replace(" visual", ""): f["id"] for f in p["fields"]}
    med = ids.get("Medida")
    wh = (ids["Ancho"], ids.get("Largo") or ids["Alto"]) if "Ancho" in ids else ()
    if bag := BAGS.get(p["slug"]):
        med = ids["Tamaño"]
    size_ids = {med, *wh} - {None}

    # 1 · Una curva cantidad → precio por medida; la primera es la inicial
    curves = {}
    for q, ch, y in tests:
        if set(ch) <= size_ids:
            curves.setdefault(tuple(sorted(ch.items())), {})[q] = y
    t = {"curvas": [], "opciones": {}, "exactos": [], "recargo": 0}
    if wh:
        t["medida"] = {"ancho": wh[0], "alto": wh[1]} | ({"campo": med} if med else {}) | ({"pliego": SHEET[p["slug"]]} if p["slug"] in SHEET else {})
    for ch, pts in sorted(curves.items(), key=lambda c: len(c[0])):
        c, v = {"p": [[q, y] for q, y in sorted(pts.items())]}, start | dict(ch)
        if bag:
            a, b = (int(x) for x in v[med].split("x")[:2])
            c |= {"w": round((a * b) ** bag, 3), "h": 1, "n": v[med]}
        if wh:
            w, h = T.size(v[med]) if med else (float(v[wh[0]]), float(v[wh[1]]))
            c |= {"w": w, "h": h} | ({"n": v[med]} if med else {})
        t["curvas"].append(c)
    if bag:
        t["medida"] = {"campo": med}
    if p["slug"] in ("vinilo", "lona"):  # en rollo, la diferencia de material no aumenta con el tamaño
        t["medida"]["fijo"] = True
    base = lambda q: T.at(t["curvas"][0]["p"], q)

    front, back = ids.get("Tintas cara"), next((i for l, i in ids.items() if l.startswith("Tintas dorso")), None)
    if back:  # cara y dorso se cobran juntas: la opción es «cara/dorso»
        pair = lambda ch: f"{(start | ch)[front]}/{(start | ch)[back]}"
        t["tintas"] = [front, back]
        tests = [(q, ({k: v for k, v in ch.items() if k not in (front, back)} | {"tintas": pair(ch)}) if pair(ch) != pair({}) else ch, y) for q, ch, y in tests]
    # 2 · Suplementos: diferencia con el precio inicial a cada cantidad
    parents = {f["showIf"]["id"] for f in p["fields"] if f.get("showIf")}
    diffs, notes = {}, []
    for q, ch, y in sorted(tests, key=lambda x: len(x[1])):
        if not ch or set(ch) & size_ids or base(q) is None:
            continue
        own = [i for i in ch if len(ch) == 1 or i not in parents]
        if len(own) != 1:
            continue
        ref = base(q) + sum(T.at(sorted(diffs[i][v].items()), q, True) or 0 for i, v in ch.items() if i not in own)
        diffs.setdefault(own[0], {}).setdefault(ch[own[0]], {})[q] = None if y is None else round(y - ref, 2)
    pages = ids.get("Páginas")
    fields = [f for f in p["fields"] if not back or f["id"] not in (front, back)]
    if back:
        fields.append({"id": "tintas", "value": pair({}), "label": "Tintas (cara/dorso)", "type": "pair"})
    for f in fields:
        i, start_v = f["id"], f["value"]
        if i in size_ids:
            continue
        known = {k: [[q, d] for q, d in sorted(v.items())] for k, v in diffs.get(i, {}).items()}
        known = {k: v for k, v in known.items() if any(d is not None for _, d in v)}
        q0 = p["quantity"]["value"]
        for k, v in list(known.items()):  # medida a una sola cantidad: misma forma que otra opción del campo, o proporcional
            real = [x for x in v if x[1] is not None]
            if len(real) == 1 and real[0][1] and real[0][0] != q0:
                q, d = real[0]
                like = next((o for j, o in known.items() if j != k and len(o) > 1 and dict(map(tuple, o)).get(q)), None)
                known[k] = [[a, None if b is None else round(b * d / dict(map(tuple, like))[q], 2)] for a, b in like] if like else [[q0, round(d * q0 / q, 2)], *v]
        for k, v in known.items():  # punto en 0: la parte que no depende de la cantidad
            (qa, a), (qb, b) = ([x for x in v if x[1] is not None] * 2)[:2]
            fixed = a - (b - a) / (qb - qa) * qa if qb > qa else a
            v.insert(0, [0, round(min(max(fixed, min(a, 0)), max(a, 0)), 2)])
        known[start_v] = [[0, 0]]
        o = {"v": known}
        if f["type"] == "number":
            o["numero"] = True
        elif f["type"] == "pair":
            pass
        else:
            missing = [k for k in f["options"] if k not in known]
            if missing and "Estucado" in start_v:  # gramajes intermedios
                brand = lambda k: "Brillo" in k
                line = sorted((T.grams(k), k) for k in known if brand(k) == brand(start_v))
                twin = next((k for k in known if brand(k) != brand(start_v) and T.grams(k) == T.grams(start_v)), None)
                get = lambda k, q: 0 if k == start_v else T.at(known[k], q, True)
                for k in missing if len(line) > 1 else []:
                    g = T.grams(k)
                    (ga, a), (gb, b) = next((s for s in zip(line, line[1:]) if g <= s[1][0]), line[-2:])
                    qs = sorted({q for j in (a, b) for q, _ in known[j]})
                    pts = []
                    for q in qs:
                        ya, yb = get(a, q), get(b, q)
                        off = 0 if brand(k) == brand(start_v) or not twin else get(twin, q) or 0
                        pts.append([q, None if ya is None or yb is None else round(ya + (yb - ya) * (g - ga) / (gb - ga) + off, 2)])
                    o["v"][k] = pts
            for k in [k for k in f["options"] if k not in o["v"]]:
                o["v"][k] = None
                notes.append(f"{f['label']}: {k}")
            o["v"] = {k: o["v"][k] for k in f["options"]}
        if f["label"] == "Papel interior" and pages:
            o["paginas"] = [pages, float(start[pages])]
        t["opciones"][i] = o

    errors = []
    for q, ch, y in original:
        got = T.raw(p, t, q, start | ch)
        errors.append((q, ch, y, got))
        if (None if got is None else round(got + 1e-9, 2)) != y:
            t["exactos"].append([q, ch, y])
    return t, errors, notes


if __name__ == "__main__":
    new, rows, total = {}, [], 0
    for p in T.PRODUCTS:
        s = p["slug"]
        new[s], errors, notes = fit(p, REAL[s])
        rows += [(s, *e) for e in errors]
        if notes:
            print(f"  sin medir, a consultar · {s} · {', '.join(notes)}")
        start = {f["id"]: f["value"] for f in p["fields"]}
        for q, ch, y in REAL[s]:
            got = T.price(p, new[s], q, start | ch)
            assert got == y, (s, q, ch, got, y)
            total += 1
    T.save(new)
    print(total, "pruebas iguales a la web,", sum(r[3] is None for r in rows), "de ellas a consultar;", sum(len(t["exactos"]) for t in new.values()), "guardadas como precio exacto")
    combos = [r for r in rows if len(r[2]) > 1 and r[3] and r[4]]
    off = [(abs(r[4] / r[3] - 1), r) for r in combos]
    if off:
        print(f"combinaciones de varios cambios sin la ayuda del precio exacto: {len(off)}, desvío mediano {statistics.median(x[0] for x in off):.1%}, máximo {max(x[0] for x in off):.1%}")
    if "-v" in sys.argv:
        for e, r in sorted(((abs(r[4] / r[3] - 1), r) for r in rows if r[3] and r[4]), key=lambda x: -x[0])[:40]:
            print(f"  {e:.1%}", r[0], r[1], r[2], r[3], round(r[4], 2))
