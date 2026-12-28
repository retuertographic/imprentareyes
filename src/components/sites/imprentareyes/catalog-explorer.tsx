"use client";

import { useState, useSyncExternalStore } from "react";
import type { ProductCard } from "@/lib/content";
import { matches } from "@/lib/search";
import { SearchIcon } from "./icons";
import { ProductGrid } from "./sections";

const subscribe = (cb: () => void) => {
  window.addEventListener("hashchange", cb);
  return () => window.removeEventListener("hashchange", cb);
};

/** Catálogo con búsqueda al escribir y filtros por categoría. El filtro queda en la URL (#bolsas) y se puede enlazar. */
export function CatalogExplorer({ products, categories }: { products: ProductCard[]; categories: { slug: string; name: string }[] }) {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash.slice(1), () => "");
  const fromHash = hash.startsWith("buscar=") ? decodeURIComponent(hash.slice(7)) : "";
  const [typed, setTyped] = useState<string | null>(null);
  const q = typed ?? fromHash;
  const active = categories.some((c) => c.slug === hash) ? hash : "";
  const names = new Map(categories.map((c) => [c.slug, c.name]));

  const searched = products.filter((p) => !q.trim() || matches(q, p.name, p.short, names.get(p.category) ?? ""));
  const shown = searched.filter((p) => !active || p.category === active);

  const pick = (slug: string) => {
    window.history.replaceState(null, "", slug ? `#${slug}` : window.location.pathname);
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  };

  return (
    <>
      <div className="ir-container ir-tools">
        <div className="ir-search" role="search">
          <label htmlFor="buscar-producto" className="ir-sr">Buscar productos</label>
          <input id="buscar-producto" type="search" value={q} onChange={(e) => setTyped(e.target.value)} placeholder="Buscar productos" autoComplete="off" />
          <SearchIcon width="28" height="28" />
        </div>
        <div className="ir-filters" role="group" aria-label="Filtrar por categoría">
          <button type="button" aria-pressed={!active} onClick={() => pick("")}>Todos <small>{searched.length}</small></button>
          {categories.map((c) => {
            const n = searched.filter((p) => p.category === c.slug).length;
            return (
              <button key={c.slug} type="button" aria-pressed={active === c.slug} disabled={n === 0 && active !== c.slug} onClick={() => pick(c.slug)}>
                {c.name} <small>{n}</small>
              </button>
            );
          })}
        </div>
        <p className="ir-sr" aria-live="polite">{shown.length} productos</p>
      </div>
      {shown.length > 0 ? <ProductGrid products={shown} /> : (
        <p className="ir-container ir-empty">
          No hay productos con esa búsqueda.{" "}
          <button type="button" className="ir-link" onClick={() => { setTyped(""); pick(""); }}>Ver todos</button>
        </p>
      )}
    </>
  );
}
