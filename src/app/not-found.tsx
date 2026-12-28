import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Página no encontrada | Imprenta Reyes" };

export default function NotFound() {
  return (
    <div className="ir-container ir-empty">
      <h1 className="ir-title">No encontramos esta página</h1>
      <p>Puede que haya cambiado de dirección.</p>
      <Link href="/es/todos-los-productos/" className="ir-btn">Ver productos</Link>
      <Link href="/es/inicio/" className="ir-btn ir-btn-line">Ir al inicio</Link>
    </div>
  );
}
