"use client";

import Link from "next/link";
import { FILES_GUIDE_PATH } from "@/lib/site";
import { DesignChoice } from "./design-choice";
import { PrivacyCheck } from "./privacy-check";
import { SendActions, line, lines, text } from "./send-actions";

export function BudgetForm({ kind, products }: { kind: "plano" | "encuadernado"; products: string[] }) {
  return (
    <form className="ir-form" onSubmit={(e) => e.preventDefault()}>
      <div className="ir-fields ir-fields-3">
        <div><label htmlFor="p-nombre">Nombre</label><input id="p-nombre" name="nombre" autoComplete="name" placeholder="Nombre" required /></div>
        <div><label htmlFor="p-empresa">Empresa (opcional)</label><input id="p-empresa" name="empresa" autoComplete="organization" placeholder="Empresa" /></div>
        <div><label htmlFor="p-email">Email</label><input id="p-email" name="email" type="email" autoComplete="email" placeholder="Email" required /></div>
        <div><label htmlFor="p-telefono">Teléfono</label><input id="p-telefono" name="telefono" type="tel" autoComplete="tel" placeholder="Teléfono" pattern="\+?[0-9\s().\-]{7,20}" title="Solo números, espacios o +" required /></div>
        <div>
          <label htmlFor="p-producto">Producto</label>
          <select id="p-producto" name="producto" defaultValue="" required>
            <option value="" disabled>Producto</option>
            {products.map((p) => <option key={p}>{p}</option>)}
            <option>Otro (lo explico en las notas)</option>
          </select>
        </div>
        <div><label htmlFor="p-cantidad">Cantidad</label><input id="p-cantidad" name="cantidad" type="number" inputMode="numeric" min={1} step={1} placeholder="Cantidad" required /></div>
        <div className="ir-span-2"><label htmlFor="p-direccion">Dirección de entrega</label><input id="p-direccion" name="direccion" autoComplete="street-address" placeholder="Dirección de entrega" required /></div>
        <div><label htmlFor="p-cp">Código postal</label><input id="p-cp" name="cp" autoComplete="postal-code" inputMode="numeric" maxLength={5} pattern="\d{5}" title="5 cifras" placeholder="Código postal" required /></div>
      </div>
      <DesignChoice name="diseno" />
      <p className="ir-hint">Adjunta tu PDF en el chat de WhatsApp o en el correo que se abrirá al enviar. <Link href={FILES_GUIDE_PATH}>Cómo preparar tus archivos</Link></p>
      <div className="ir-fields"><div><label htmlFor="p-notas">Notas</label><textarea id="p-notas" name="notas" rows={4} placeholder="Medidas, papel, acabados, número de páginas…" /></div></div>
      <PrivacyCheck id="p-privacidad" />
      <SendActions
        subject={`Presupuesto (formato ${kind})`}
        build={(f) => lines(
          `Hola, Imprenta Reyes. Quiero un presupuesto en formato ${kind}:`, "",
          line("Producto", text(f, "producto")), line("Cantidad", text(f, "cantidad")), line("Diseño", text(f, "diseno")),
          line("Entrega", `${text(f, "direccion")}, ${text(f, "cp")}`), line("Notas", text(f, "notas")), "",
          "Mis datos:", line("Nombre", text(f, "nombre")), line("Empresa", text(f, "empresa")), line("Email", text(f, "email")), line("Teléfono", text(f, "telefono")),
        )}
      />
    </form>
  );
}
