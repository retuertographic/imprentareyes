"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CONTACT, QUOTE_LIST_PATH, whatsappUrl } from "@/lib/site";
import { useQuoteList } from "@/lib/quote";
import { ListIcon, PhoneIcon, WhatsAppIcon } from "./icons";

const HELLO = "Hola, Imprenta Reyes. Os escribo desde la web. Quería consultar: ";

/** Escritorio: botón de WhatsApp. Móvil: barra fija con Presupuesto, Llamar y WhatsApp. */
export function FloatingBar() {
  const path = usePathname();
  const count = useQuoteList().length;
  const quoteHref = count > 0 ? QUOTE_LIST_PATH : "/es/presupuesto/";
  return (
    <>
      <aside aria-label="WhatsApp">
        <a href={whatsappUrl(HELLO)} target="_blank" rel="noopener noreferrer" className="ir-wa-float" aria-label="Escribir por WhatsApp">
          <WhatsAppIcon width="30" height="30" />
        </a>
      </aside>
      <nav className="ir-bar" aria-label="Acciones rápidas">
        <Link href={quoteHref} aria-current={path === quoteHref ? "page" : undefined} className="ir-bar-main">
          <ListIcon width="20" height="20" /> {count > 0 ? `Mi lista (${count})` : "Presupuesto"}
        </Link>
        <a href={`tel:${CONTACT.tel}`}><PhoneIcon width="20" height="20" /> Llamar</a>
        <a href={whatsappUrl(HELLO)} target="_blank" rel="noopener noreferrer"><WhatsAppIcon width="20" height="20" /> WhatsApp</a>
      </nav>
    </>
  );
}
