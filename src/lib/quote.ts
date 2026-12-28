"use client";

import { useSyncExternalStore } from "react";

/** Lista de presupuesto: varios productos configurados, guardados en este navegador. */
export interface QuoteItem {
  id: string;
  name: string;
  path: string;
  image: string;
  details: [string, string][];
  /** Precio orientativo al añadirlo; null si hay que consultarlo. */
  price?: number | null;
}

const KEY = "imprentareyes:lista-presupuesto";
const EMPTY: QuoteItem[] = [];
let cache: { raw: string | null; items: QuoteItem[] } = { raw: null, items: EMPTY };
const listeners = new Set<() => void>();

function read(): QuoteItem[] {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    return cache.items;
  }
  if (raw === cache.raw) return cache.items;
  let items = EMPTY;
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    if (Array.isArray(parsed)) items = parsed as QuoteItem[];
  } catch {
    items = EMPTY;
  }
  cache = { raw, items };
  return items;
}

function write(items: QuoteItem[]) {
  const raw = JSON.stringify(items);
  cache = { raw, items };
  try {
    localStorage.setItem(KEY, raw);
  } catch {
    // Navegación privada sin almacenamiento: la lista vive solo en memoria.
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

export const useQuoteList = () => useSyncExternalStore(subscribe, read, () => EMPTY);
export const addToQuote = (item: Omit<QuoteItem, "id">) =>
  write([...read(), { ...item, id: `${Date.now()}-${read().length}` }]);
export const removeFromQuote = (id: string) => write(read().filter((i) => i.id !== id));
export const clearQuote = () => write(EMPTY);

export const describeItem = (item: Pick<QuoteItem, "name" | "details">) =>
  [`*${item.name}*`, ...item.details.map(([k, v]) => `- ${k}: ${v}`)].join("\n");
