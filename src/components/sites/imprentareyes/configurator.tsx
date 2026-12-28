"use client";

import Link from "next/link";
import { useRef, useState, type FocusEvent, type ReactNode } from "react";
import type { Product } from "@/lib/content";
import { euros, priceOf, unitEuros, type Tarifa } from "@/lib/pricing";
import { addToQuote, describeItem, useQuoteList } from "@/lib/quote";
import { FILES_GUIDE_PATH, QUOTE_LIST_PATH, mailtoUrl, whatsappUrl } from "@/lib/site";
import { DESIGN_OWN, DESIGN_PRO, DesignChoice } from "./design-choice";
import { MailIcon, WhatsAppIcon } from "./icons";

const ISLANDS = ["Tenerife", "El Hierro", "Fuerteventura", "La Gomera", "La Palma", "Lanzarote", "Gran Canaria", "Península o Baleares"];
const PICKUP = "Recogida en la imprenta";

/** El original no admite entregas antes de 7 días. Se calcula al enfocar para no depender de la fecha del build. */
const setMinDate = (e: FocusEvent<HTMLInputElement>) => {
  const d = new Date(Date.now() + 7 * 864e5);
  e.currentTarget.min = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

export function Configurator({ product, tarifa, children }: { product: Pick<Product, "name" | "path" | "image" | "fields" | "quantity" | "delivery">; tarifa: Tarifa; children: ReactNode }) {
  const { quantity } = product;
  const form = useRef<HTMLFormElement>(null);
  const [qty, setQty] = useState(String(quantity.value));
  const [values, setValues] = useState<Record<string, string>>(() => Object.fromEntries(product.fields.map((f) => [f.id, f.value])));
  const [date, setDate] = useState("");
  const [destination, setDestination] = useState(product.delivery ? "Tenerife" : PICKUP);
  const [postcode, setPostcode] = useState("");
  const [design, setDesign] = useState(DESIGN_OWN);
  const [notes, setNotes] = useState("");
  const [added, setAdded] = useState(false);
  const count = useQuoteList().length;

  const price = priceOf(tarifa, product, qty, values);
  const priceLabel = price === null ? "A consultar" : euros(price);
  const extras = [
    design === DESIGN_PRO && "el diseño",
    destination !== PICKUP && destination !== "Tenerife" && "el envío",
  ].filter(Boolean).join(" ni ");
  const visible = product.fields.filter((f) => !f.showIf || values[f.showIf.id] === f.showIf.value);
  const details: [string, string][] = [
    ["Cantidad", qty],
    ...visible.map((f): [string, string] => [f.label, `${values[f.id]}${f.unit ? ` ${f.unit}` : ""}`]),
    ["Fecha deseada", date ? date.split("-").reverse().join("/") : "Sin prisa"],
    ["Entrega", destination === PICKUP ? PICKUP : `Envío a ${destination}${postcode ? ` (${postcode})` : ""}`],
    ["Diseño", design],
    ...(notes.trim() ? [["Observaciones", notes.trim()] as [string, string]] : []),
  ];
  const valid = () => form.current?.reportValidity() ?? false;
  const message = () => `Hola, Imprenta Reyes. Quiero presupuesto para este pedido:\n\n${describeItem({ name: product.name, details })}\n- Precio orientativo en la web (sin IGIC): ${priceLabel}${extras && price !== null ? ` (sin ${extras})` : ""}\n\nMi nombre: `;

  return (
    <div className="ir-container ir-product">
      <div className="ir-product-main">
        {children}
        <form ref={form} className="ir-form" onSubmit={(e) => e.preventDefault()} onChange={() => setAdded(false)}>
          <h2 className="ir-step"><span>1</span> Configura tu producto</h2>
          <div className="ir-fields ir-fields-3">
            <div>
              <label htmlFor="f-cantidad">Cantidad</label>
              <input id="f-cantidad" type="number" inputMode="numeric" required min={quantity.min} max={quantity.max ?? undefined} step={quantity.step} value={qty} onChange={(e) => setQty(e.target.value)} />
            </div>
            {visible.map((f) => (
              <div key={f.id}>
                <label htmlFor={`f-${f.id}`}>{f.label}{f.unit && ` (${f.unit})`}</label>
                {f.type === "select" ? (
                  <select id={`f-${f.id}`} value={values[f.id]} onChange={(e) => setValues((v) => ({ ...v, [f.id]: e.target.value }))}>
                    {f.options?.map((o) => <option key={o}>{o}</option>)}
                  </select>
                ) : (
                  <input id={`f-${f.id}`} type="number" inputMode="decimal" required min={f.min} max={f.max} step={f.step ?? "any"} value={values[f.id]} onChange={(e) => setValues((v) => ({ ...v, [f.id]: e.target.value }))} />
                )}
              </div>
            ))}
            <div>
              <label htmlFor="f-fecha">Fecha deseada (opcional)</label>
              <input id="f-fecha" type="date" value={date} onFocus={setMinDate} onChange={(e) => setDate(e.target.value)} />
            </div>
            <div>
              <label htmlFor="f-destino">Entrega</label>
              <select id="f-destino" value={destination} onChange={(e) => setDestination(e.target.value)}>
                <option>{PICKUP}</option>
                {ISLANDS.map((i) => <option key={i} value={i}>Envío a {i}</option>)}
              </select>
            </div>
            {destination !== PICKUP && (
              <div>
                <label htmlFor="f-cp">Código postal (opcional)</label>
                <input id="f-cp" inputMode="numeric" autoComplete="postal-code" maxLength={5} pattern="\d{5}" title="5 cifras" value={postcode} onChange={(e) => setPostcode(e.target.value)} />
              </div>
            )}
          </div>

          <p className="ir-price-inline" aria-hidden="true"><span>Precio orientativo</span> <b>{priceLabel}</b></p>

          <h2 className="ir-step"><span>2</span> Elige una opción de diseño</h2>
          <DesignChoice name="diseno" value={design} onChange={setDesign} />
          <p className="ir-hint"><Link href={FILES_GUIDE_PATH}>Cómo preparar tus archivos para imprenta</Link></p>

          <h2 className="ir-step"><span>3</span> Añade observaciones a tu pedido</h2>
          <label htmlFor="f-notas" className="ir-sr">Observaciones</label>
          <textarea id="f-notas" rows={4} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Añade cualquier observación o detalle adicional para tu pedido..." />
        </form>
      </div>

      <aside className="ir-summary" aria-label="Resumen del pedido">
        <div className="ir-summary-box">
          <h2>Presupuesto</h2>
          <div className="ir-summary-list" tabIndex={0} role="region" aria-label="Opciones elegidas">
            <dl>
              <div><dt>Producto</dt><dd>{product.name}</dd></div>
              {details.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
            </dl>
          </div>
          <div className="ir-price" role="status">
            <span>Precio orientativo</span>
            <b>{priceLabel}</b>
            {price !== null && <small>{unitEuros(price / Number(qty))} por unidad, IGIC no incluido{extras && `. No incluye ${extras}`}</small>}
          </div>
          <p>{price === null ? "Revisa la cantidad y las medidas, o envíanos el pedido y lo calculamos." : "Te confirmamos el precio final y el plazo, sin compromiso."}</p>
        </div>
        <button type="button" className="ir-btn" onClick={() => { if (valid()) window.open(whatsappUrl(message()), "_blank", "noopener"); }}>
          <WhatsAppIcon /> Pedir por WhatsApp
        </button>
        <button type="button" className="ir-btn ir-btn-line" onClick={() => { if (valid()) window.location.href = mailtoUrl(`Presupuesto: ${product.name}`, message().replace(/\*/g, "")); }}>
          <MailIcon /> Pedir por email
        </button>
        <button
          type="button" className="ir-btn ir-btn-soft"
          onClick={() => { if (valid()) { addToQuote({ name: product.name, path: product.path, image: product.image, details, price }); setAdded(true); } }}
        >
          {added ? "Añadir otra vez" : "Añadir a mi lista"}
        </button>
        <p className="ir-added" aria-live="polite">
          {added && <>Añadido. <Link href={QUOTE_LIST_PATH}>Ver mi lista ({count})</Link></>}
        </p>
      </aside>
    </div>
  );
}
