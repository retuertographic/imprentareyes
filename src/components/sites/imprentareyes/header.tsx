"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CONTACT, NAV, QUOTE_LIST_PATH, SOCIAL, withBase } from "@/lib/site";
import { useQuoteList } from "@/lib/quote";
import { ListIcon, SocialIcon } from "./icons";
import { OpenNow } from "./open-now";

export function Header({ products }: { products: { path: string; name: string }[] }) {
  const path = usePathname();
  const count = useQuoteList().length;
  const dialog = useRef<HTMLDialogElement>(null);
  const [submenu, setSubmenu] = useState(false);

  useEffect(() => {
    dialog.current?.close();
  }, [path]);

  const isCurrent = (href: string) =>
    path === href || (href === "/es/inicio/" && path === "/") || (href === "/blog/" && path.startsWith("/blog/"));

  const quote = (
    <Link href={QUOTE_LIST_PATH} className="ir-quote-link" aria-label={`Lista de presupuesto: ${count} ${count === 1 ? "producto" : "productos"}`}>
      <ListIcon width="26" height="26" />
      <span className="ir-count" aria-hidden="true">{count}</span>
    </Link>
  );

  return (
    <>
      <aside className="ir-top" aria-label="Contacto y redes">
        <a href={`tel:${CONTACT.tel}`}>Llámanos al (+34) {CONTACT.phoneLabel}</a>
        <p className="ir-top-title">Imprenta digital &amp; offset en Tenerife</p>
        <div className="ir-top-right">
          <OpenNow />
          {SOCIAL.map((s) => (
            <a key={s.name} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.name}><SocialIcon name={s.icon} /></a>
          ))}
        </div>
      </aside>
      <header className="ir-header">
        <Link href="/es/inicio/" className="ir-logo" aria-label="Imprenta Reyes, inicio">
          {/* eslint-disable-next-line @next/next/no-img-element -- SVG pequeño, sin optimizador */}
          <img src={withBase("/img/partials/bottom-header/logo-reyes.svg")} width={116} height={50} alt="" />
        </Link>
        <nav className="ir-nav" aria-label="Principal">
          <ul>
            {NAV.map((item) => (
              <li key={item.href} className={item.label === "Productos" ? "ir-has-sub" : undefined}>
                <Link href={item.href} aria-current={isCurrent(item.href) ? "page" : undefined}>{item.label}</Link>
                {item.label === "Productos" && (
                  <div className="ir-sub">
                    <div className="ir-sub-inner">
                      {products.map((p) => <Link key={p.path} href={p.path} prefetch={false}>{p.name}</Link>)}
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </nav>
        <div className="ir-header-right">
          {quote}
          <button type="button" className="ir-burger" aria-label="Abrir menú" onClick={() => dialog.current?.showModal()}>
            <span /><span /><span />
          </button>
        </div>
      </header>

      <dialog ref={dialog} className="ir-mobile" aria-label="Menú">
        <div className="ir-mobile-head">
          {/* eslint-disable-next-line @next/next/no-img-element -- SVG pequeño, sin optimizador */}
          <img src={withBase("/img/partials/bottom-header/logo-reyes.svg")} width={93} height={40} alt="Imprenta Reyes" />
          <button type="button" aria-label="Cerrar menú" onClick={() => dialog.current?.close()}>
            <svg viewBox="0 0 16 16" width="20" height="20" aria-hidden="true"><path d="m2 2 12 12M14 2 2 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
          </button>
        </div>
        <div className="ir-mobile-phone">
          <a href={`tel:${CONTACT.tel}`}>Llámanos al<br />(+34) {CONTACT.phoneLabel}</a>
          <OpenNow />
        </div>
        <nav aria-label="Menú móvil">
          <ul>
            {NAV.map((item) => (
              <li key={item.href}>
                {item.label === "Productos" ? (
                  <>
                    <button type="button" aria-expanded={submenu} onClick={() => setSubmenu((v) => !v)}>
                      Productos <span aria-hidden="true">{submenu ? "−" : "+"}</span>
                    </button>
                    {submenu && (
                      <div className="ir-mobile-sub">
                        <Link href="/es/todos-los-productos/"><b>Ver todos y buscar</b></Link>
                        {products.map((p) => <Link key={p.path} href={p.path} prefetch={false}>{p.name}</Link>)}
                      </div>
                    )}
                  </>
                ) : (
                  <Link href={item.href} aria-current={isCurrent(item.href) ? "page" : undefined}>{item.label}</Link>
                )}
              </li>
            ))}
            <li><Link href={QUOTE_LIST_PATH}>Lista de presupuesto ({count})</Link></li>
          </ul>
        </nav>
        <div className="ir-mobile-social">
          {SOCIAL.map((s) => (
            <a key={s.name} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.name}><SocialIcon name={s.icon} /></a>
          ))}
        </div>
      </dialog>
    </>
  );
}
