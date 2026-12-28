/** Datos de Imprenta Reyes y direcciones públicas. Todo lo que cambia de contacto está aquí. */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

/** Añade la ruta base a ficheros de public/ usados fuera de next/link y next/image. */
export const withBase = (path: string) => (path.startsWith("/") ? `${BASE_PATH}${path}` : path);
/** URL pública absoluta (canonical, sitemap, Open Graph). */
export const absoluteUrl = (path: string) => `${SITE_URL}${path}`;

export const CONTACT = {
  phoneLabel: "922 229 323",
  tel: "+34922229323",
  whatsapp: "34922971723",
  whatsappLabel: "922 971 723",
  email: "presupuestos@imprentareyes.es",
} as const;

export const SOCIAL = [
  { name: "Instagram", icon: "instagram", href: "https://www.instagram.com/imprentareyes" },
  { name: "Facebook", icon: "facebook", href: "https://www.facebook.com/Imprenta-Reyes-374751729261401/" },
  { name: "LinkedIn", icon: "linkedin", href: "https://www.linkedin.com/in/imprenta-reyes-05006835/" },
] as const;

export const ADDRESS = ["C. Subida al Mayorazgo", "Nave 12 - Pol. Ind. El Mayorazgo", "38110 Santa Cruz de Tenerife"] as const;

export const whatsappUrl = (message: string) =>
  `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(message)}`;
export const mailtoUrl = (subject: string, body: string) =>
  `mailto:${CONTACT.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

export const NAV = [
  { href: "/es/inicio/", label: "Inicio" },
  { href: "/es/todos-los-productos/", label: "Productos" },
  { href: "/es/presupuesto/", label: "Presupuestos" },
  { href: "/es/catalogos/", label: "Catálogo" },
  { href: "/es/ayuda/", label: "Ayuda" },
  { href: "/es/nosotros/", label: "Nosotros" },
  { href: "/blog/", label: "Blog" },
  { href: "/es/contacto/", label: "Contacto" },
] as const;

export const QUOTE_LIST_PATH = "/es/lista-presupuesto/";
export const FILES_GUIDE_PATH = "/es/preparar-archivos/";
