"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { euros } from "@/lib/pricing";
import { clearQuote, describeItem, removeFromQuote, useQuoteList } from "@/lib/quote";
import { PrivacyCheck } from "./privacy-check";
import { SendActions, line, lines, text } from "./send-actions";

export function QuoteList() {
  const items = useQuoteList();
  const [sent, setSent] = useState(false);

  if (items.length === 0) {
    return (
      <div className="ir-container ir-empty">
        <p>Tu lista está vacía. Configura un producto y pulsa «Añadir a mi lista».</p>
        <Link href="/es/todos-los-productos/" className="ir-btn">Ver productos</Link>
      </div>
    );
  }
  const total = items.reduce((sum, i) => sum + (i.price ?? 0), 0);
  const unpriced = items.filter((i) => typeof i.price !== "number").length;
  const totalLabel = `${euros(total)}${unpriced ? ` + ${unpriced} a consultar` : ""}`;
  const priceLabel = (price?: number | null) => (typeof price === "number" ? euros(price) : "A consultar");
  return (
    <div className="ir-container ir-quote">
      <ul>
        {items.map((i) => (
          <li key={i.id}>
            <Image src={i.image} alt="" width={120} height={102} sizes="120px" />
            <div>
              <h2><Link href={i.path}>{i.name}</Link></h2>
              <dl>{i.details.map(([k, v]) => <div key={k}><dt>{k}:</dt> <dd>{v}</dd></div>)}</dl>
              <p className="ir-item-price">{priceLabel(i.price)}</p>
              <button type="button" className="ir-link" aria-label={`Quitar ${i.name}`} onClick={() => removeFromQuote(i.id)}>Quitar</button>
            </div>
          </li>
        ))}
      </ul>
      <form className="ir-form" onSubmit={(e) => e.preventDefault()}>
        <div className="ir-price" role="status">
          <span>Total orientativo</span>
          <b>{totalLabel}</b>
          <small>IGIC no incluido. Sin diseño ni envíos fuera de Tenerife. Te confirmamos el precio final.</small>
        </div>
        <h2>Tus datos</h2>
        <div className="ir-fields">
          <div><label htmlFor="q-nombre">Nombre</label><input id="q-nombre" name="nombre" autoComplete="name" required /></div>
          <div><label htmlFor="q-empresa">Empresa (opcional)</label><input id="q-empresa" name="empresa" autoComplete="organization" /></div>
          <div><label htmlFor="q-telefono">Teléfono</label><input id="q-telefono" name="telefono" type="tel" autoComplete="tel" pattern="\+?[0-9\s().\-]{7,20}" title="Solo números, espacios o +" required /></div>
          <div><label htmlFor="q-notas">Comentario (opcional)</label><textarea id="q-notas" name="notas" rows={3} /></div>
        </div>
        <PrivacyCheck id="q-privacidad" />
        <SendActions
          subject={`Presupuesto de ${items.length} ${items.length === 1 ? "producto" : "productos"}`}
          onSent={() => setSent(true)}
          build={(f) => lines(
            `Hola, Imprenta Reyes. Quiero presupuesto para ${items.length === 1 ? "este producto" : `estos ${items.length} productos`}:`, "",
            items.map((i, n) => `${n + 1}. ${describeItem(i)}\n- Precio orientativo en la web (sin IGIC): ${priceLabel(i.price)}`).join("\n\n"), "",
            `Total orientativo (sin IGIC): ${totalLabel}`, "",
            "Mis datos:", line("Nombre", text(f, "nombre")), line("Empresa", text(f, "empresa")), line("Teléfono", text(f, "telefono")), line("Comentario", text(f, "notas")),
          )}
        />
        {sent && <p className="ir-added" role="status">¿Ya has enviado el mensaje? <button type="button" className="ir-link" onClick={() => { clearQuote(); setSent(false); }}>Vaciar la lista</button></p>}
      </form>
    </div>
  );
}
