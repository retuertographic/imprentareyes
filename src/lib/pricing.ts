import tarifasData from "@/content/tarifas.json";
import type { Product } from "./content";

type Cambios = Record<string, string>;
/** Curva [cantidad, euros]; null donde la web original no da precio. */
type Curva = [number, number | null][];

/** Tarifa de un producto con los precios reales de imprentareyes.es. La calcula scripts/ajustar.py. */
export interface Tarifa {
  /** Precio por cantidad de cada medida. La primera es la inicial. */
  curvas: { p: Curva; w?: number; h?: number; n?: string }[];
  /** Campos que forman la medida. `pliego`: ancho, alto y separación en mm. `fijo`: los suplementos no crecen por encima de la medida inicial. */
  medida?: { ancho?: string; alto?: string; campo?: string; pliego?: [number, number, number]; fijo?: boolean };
  /** Suplementos en euros por opción y cantidad. null: a consultar. */
  opciones: Record<string, { v: Record<string, Curva | null>; numero?: boolean; paginas?: [string, number] }>;
  /** Campos de tintas de cara y dorso. Se cobran juntas: opciones.tintas usa claves «cara/dorso». */
  tintas?: [string, string];
  /** Combinaciones comprobadas: [cantidad, opciones distintas de las iniciales, euros]. Mandan sobre la suma. */
  exactos: [number, Cambios, number | null][];
  /** 0,1 = un 10 % más en todo el producto. */
  recargo: number;
}

const TARIFAS = tarifasData as unknown as Record<string, Tarifa>;
export const tarifaOf = (slug: string) => TARIFAS[slug];

const same = (a: string, b: string) => a === b || (a.trim() !== "" && b.trim() !== "" && Number(a) === Number(b));
const mix = (a: number | null, b: number | null, k: number) => (a === null || b === null ? null : a + (b - a) * k);

/** Valor de una curva para una cantidad. Con `extend` sigue la última pendiente hasta el doble de lo medido. */
function at(curve: Curva, qty: number, extend = false): number | null {
  let points = curve;
  const exact = points.find(([q]) => q === qty);
  if (exact) return exact[1];
  if (points.length === 1) return extend ? points[0][1] : null;
  if (qty > points[points.length - 1][0]) {
    if (!extend) return null;
    points = points.filter(([, y]) => y !== null);
    if (!points.length || qty > 2 * points[points.length - 1][0]) return null;
    if (points.length < 2) return points[0][1];
  }
  const found = points.findIndex(([q], i) => i > 0 && qty <= q);
  const i = found < 0 ? points.length - 1 : found;
  const [[xa, ya], [xb, yb]] = [points[i - 1], points[i]];
  return mix(ya, yb, (qty - xa) / (xb - xa));
}

/** Parte de pliego que gasta una pieza (1 / piezas que caben), o null si no cabe. */
function spend(w: number, h: number, sheet?: [number, number, number]): number | null {
  if (!sheet) return null;
  const [W, H, gap] = sheet;
  let n = 0;
  for (const [a, c] of [[w + gap, h + gap], [h + gap, w + gap]]) {
    for (let k = 0; k <= Math.floor(H / c); k++) {
      n = Math.max(n, Math.floor(W / a) * k + Math.floor(W / c) * Math.floor((H - k * c) / a));
    }
  }
  return n ? 1 / n : null;
}

/** Precio de la medida elegida y cuánto gasta respecto a la inicial. */
function sizePrice(t: Tarifa, qty: number, values: Record<string, string>): [number | null, number] {
  const m = t.medida;
  if (!m) return [at(t.curvas[0].p, qty), 1];
  const curves = t.curvas.map((c) => ({ p: c.p, n: c.n, w: c.w ?? 0, h: c.h ?? 0 }));
  const area = (c: { w: number; h: number }) => c.w * c.h;
  const named = m.campo && curves.find((c) => c.n === values[m.campo ?? ""]);
  if (named) return [at(named.p, qty), area(named) / area(curves[0])];
  if (!m.ancho || !m.alto) return [null, 1];
  const mine = { w: Number(values[m.ancho]), h: Number(values[m.alto]) };
  const known = curves.find((c) => c.w === mine.w && c.h === mine.h);
  if (known) return [at(known.p, qty), area(known) / area(curves[0])];

  // Medida libre: se sitúa entre las comprobadas por el papel que gasta cada pieza y, si no cabe en el pliego, por superficie
  const bySheet = (c: { w: number; h: number }) => spend(c.w, c.h, m.pliego);
  const cost = bySheet(mine) !== null && curves.some((c) => bySheet(c) !== null) ? bySheet : area;
  const x = cost(mine) ?? 0;
  const sizes = curves
    .map((c) => ({ c, x: cost(c) }))
    .sort((a, b) => (a.x ?? 9e9) - (b.x ?? 9e9) || area(a.c) - area(b.c));
  const ratio = x / (cost(curves[0]) ?? x);
  const top = sizes.findIndex((s) => s.x === null || x <= s.x);
  if (top < 0) return [null, ratio];
  const b = sizes[top];
  if (b.x === x || top === 0) return [at(b.c.p, qty), ratio];
  const a = sizes[top - 1];
  if (b.x === null || a.x === null) return [null, ratio];
  return [mix(at(a.c.p, qty), at(b.c.p, qty), (x - a.x) / (b.x - a.x)), ratio];
}

/** Suplemento de una opción. Lo que crece con la cantidad crece también con la medida. */
function extra(o: Tarifa["opciones"][string], qty: number, value: string, ratio: number): number | null {
  const one = (curve: Curva | null) => {
    if (!curve) return null;
    const y = at(curve, qty, true);
    const first = curve[0][1];
    return y === null || first === null ? null : first + (y - first) * ratio;
  };
  if (!o.numero) return one(o.v[value] ?? null);
  const levels = Object.entries(o.v).map(([k, v]) => [Number(k), v] as const).sort((a, b) => a[0] - b[0]);
  const x = Number(value);
  const i = levels.findIndex(([k]) => x <= k);
  if (i < 0 || (i === 0 && x < levels[0][0])) return null;
  if (levels[i][0] === x) return one(levels[i][1]);
  return mix(one(levels[i - 1][1]), one(levels[i][1]), (x - levels[i - 1][0]) / (levels[i][0] - levels[i - 1][0]));
}

/** «cara/dorso» comprobado que corresponde: si falta, el siguiente número de tintas. */
function inkKey(known: Record<string, unknown>, front: number, back: number): string {
  for (let x = front; x <= 4; x++) {
    for (let y = back; y <= (back ? 4 : 0); y++) if (`${x}/${y}` in known) return `${x}/${y}`;
  }
  return "";
}

/** Total en euros, o null si falta un dato, está fuera de rango o hay que consultarlo. */
export function priceOf(t: Tarifa, { fields, quantity }: Pick<Product, "fields" | "quantity">, rawQty: string, values: Record<string, string>): number | null {
  const inRange = (raw: string, min = 0, max: number | null = null) => raw.trim() !== "" && Number(raw) >= min && (max === null || Number(raw) <= max);
  const visible = fields.filter((f) => !f.showIf || values[f.showIf.id] === f.showIf.value);
  if (!inRange(rawQty, quantity.min, quantity.max)) return null;
  if (visible.some((f) => f.type === "number" && !inRange(values[f.id], f.min, f.max))) return null;

  const qty = Number(rawQty);
  const round = (n: number) => Math.round(n * (1 + t.recargo) * 100 + 1e-7) / 100;
  const exact = t.exactos.find(([q, changes]) => q === qty && visible.every((f) => same(values[f.id], changes[f.id] ?? f.value)));
  if (exact) return exact[2] === null ? null : round(exact[2]);

  const [size, spent] = sizePrice(t, qty, values);
  const ratio = t.medida?.fijo ? Math.min(spent, 1) : spent;
  if (size === null) return null;
  let total = size;
  if (t.tintas) {
    const inks = t.opciones.tintas;
    const y = extra(inks, qty, inkKey(inks.v, Math.trunc(Number(values[t.tintas[0]])), Math.trunc(Number(values[t.tintas[1]]))), ratio);
    if (y === null) return null;
    total += y;
  }
  for (const f of visible) {
    const option = t.opciones[f.id];
    if (!option) continue;
    const pages = option.paginas ? Number(values[option.paginas[0]]) / option.paginas[1] : 1;
    const y = extra(option, qty, values[f.id], ratio * pages);
    if (y === null) return null;
    total += y;
  }
  // Demasiados descuentos juntos: a consultar
  return total < 0.4 * size ? null : round(total);
}

/** Agrupa los miles siempre: Intl deja «1045,56» sin punto en español. */
const format = (n: number, digits: number) => `${new Intl.NumberFormat("es-ES", { minimumFractionDigits: 2, maximumFractionDigits: digits, useGrouping: "always" }).format(n)} €`;
export const euros = (n: number) => format(n, 2);
export const unitEuros = (n: number) => format(n, n < 1 ? 3 : 2);
