"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { matches } from "@/lib/search";
import { SearchIcon } from "./icons";

/** Buscador de la portada: sugiere productos al escribir; Intro abre el catálogo ya filtrado. */
export function ProductSearch({ products }: { products: { path: string; name: string; category: string }[] }) {
  const [q, setQ] = useState("");
  const router = useRouter();
  const id = useId();
  const found = q.trim().length > 1 ? products.filter((p) => matches(q, p.name, p.category)).slice(0, 6) : [];
  return (
    <form
      className="ir-search" role="search"
      onSubmit={(e) => { e.preventDefault(); router.push(`/es/todos-los-productos/#buscar=${encodeURIComponent(q.trim())}`); }}
    >
      <label htmlFor={id} className="ir-sr">Buscar productos</label>
      <input id={id} type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar productos" autoComplete="off" />
      <button type="submit" aria-label="Buscar"><SearchIcon width="28" height="28" /></button>
      {q.trim().length > 1 && (
        <div className="ir-suggest" aria-live="polite">
          {found.map((p) => <Link key={p.path} href={p.path}>{p.name}</Link>)}
          {found.length === 0 && <p>Sin resultados. <Link href="/es/presupuesto/">Pídenos un presupuesto a medida</Link></p>}
        </div>
      )}
    </form>
  );
}
