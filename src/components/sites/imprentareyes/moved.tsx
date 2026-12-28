import Link from "next/link";
import type { Metadata } from "next";
import { QUOTE_LIST_PATH } from "@/lib/site";

export const movedMeta: Metadata = { title: "Pedidos por presupuesto | Imprenta Reyes", robots: { index: false, follow: true } };

/** Antiguas páginas de carrito, registro y pedidos: explican el nuevo proceso y no dejan un 404. */
export function Moved() {
  return (
    <div className="ir-container ir-empty">
      <h1 className="ir-title">Ahora los pedidos se hacen por presupuesto</h1>
      <p>Configura tus productos, añádelos a la lista y envíala por WhatsApp o email. No hace falta registrarse.</p>
      <Link href={QUOTE_LIST_PATH} className="ir-btn">Ver mi lista</Link>
      <Link href="/es/todos-los-productos/" className="ir-btn ir-btn-line">Ver productos</Link>
    </div>
  );
}
