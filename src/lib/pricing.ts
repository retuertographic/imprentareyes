import tarifasData from "@/content/tarifas.json";
import type { Product } from "./content";

/** Tarifa orientativa de un producto. Se genera con scripts/tarifas.py, igual que la hoja de cálculo. */
export interface Tarifa {
  base: number;
  cantidad: number;
  fijo: number;
  expCantidad: number;
  /** Por campo y opción: [ajuste de la parte fija, ajuste de la parte variable]. */
  opciones: Record<string, { v: Record<string, number[]>; paginas?: boolean }>;
  numeros: Record<string, { base: number; fijo: number; variable: number }>;
  paginas?: string;
  area?: { ancho: string; alto: string; base: number; exp: number; max: number; medida?: string; medidas?: Record<string, number[]> };
}

const TARIFAS = tarifasData as unknown as Record<string, Tarifa>;
export const tarifaOf = (slug: string) => TARIFAS[slug];

/** Total en euros, o null si falta un dato, está fuera de rango o la medida hay que consultarla. */
export function priceOf(t: Tarifa, { fields, quantity }: Pick<Product, "fields" | "quantity">, qty: string, values: Record<string, string>): number | null {
  const inRange = (raw: string, min = 0, max: number | null = null) => raw.trim() !== "" && Number(raw) >= min && (max === null || Number(raw) <= max);
  const shown = new Set(fields.filter((f) => !f.showIf || values[f.showIf.id] === f.showIf.value).map((f) => f.id));
  if (!inRange(qty, quantity.min, quantity.max)) return null;
  if (fields.some((f) => f.type === "number" && shown.has(f.id) && !inRange(values[f.id], f.min, f.max))) return null;

  let fixed = 0;
  let variable = 0;
  const pages = t.paginas ? Number(values[t.paginas]) / t.numeros[t.paginas].base : 1;
  for (const [id, option] of Object.entries(t.opciones)) {
    if (!shown.has(id)) continue;
    const [f, v] = option.v[values[id]];
    fixed += f;
    variable += v * (option.paginas ? pages : 1);
  }
  for (const [id, n] of Object.entries(t.numeros)) {
    const extra = Number(values[id]) - n.base;
    fixed += extra * n.fijo;
    variable += extra * n.variable;
  }
  let size = 1;
  if (t.area) {
    const { ancho, alto, base, exp, max, medida, medidas } = t.area;
    const [w, h] = (medida && medidas?.[values[medida]]) || [Number(values[ancho]), Number(values[alto])];
    if (w * h > max) return null;
    size = ((w * h) / base) ** exp;
  }
  const total = t.base * (t.fijo * (1 + fixed) + (1 - t.fijo) * (Number(qty) / t.cantidad) ** t.expCantidad * size * (1 + variable));
  return Math.round(total * 100 + 1e-7) / 100;
}

/** Agrupa los miles siempre: Intl deja «1045,56» sin punto en español. */
const format = (n: number, digits: number) => `${new Intl.NumberFormat("es-ES", { minimumFractionDigits: 2, maximumFractionDigits: digits, useGrouping: "always" }).format(n)} €`;
export const euros = (n: number) => format(n, 2);
export const unitEuros = (n: number) => format(n, n < 1 ? 3 : 2);
