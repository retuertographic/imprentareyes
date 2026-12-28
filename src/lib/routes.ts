import { CATEGORIES, POSTS, PRODUCTS } from "./content";
import { FILES_GUIDE_PATH } from "./site";

/** Todas las páginas indexables, para el sitemap. */
export const ROUTES: { path: string; lastModified?: string }[] = [
  ...["/es/inicio/", "/es/todos-los-productos/", "/es/grupo/"],
  ...CATEGORIES.flatMap((c) => [`/es/${c.slug}/`, ...c.subs.map((s) => `/es/${c.slug}/${s.slug}/`)]),
  ...PRODUCTS.map((p) => p.path),
  ...["/es/presupuesto/", "/es/presupuesto/plano/", "/es/presupuesto/encuadernado/", "/es/catalogos/", "/es/ayuda/", FILES_GUIDE_PATH, "/es/nosotros/", "/es/contacto/"],
  ...["/es/aviso-legal/", "/es/privacidad/", "/es/cookies/", "/es/condiciones-compra/", "/blog/", "/blog/category/novedades/"],
].map((path): { path: string; lastModified?: string } => ({ path })).concat(POSTS.map((p) => ({ path: `/blog/${p.slug}/`, lastModified: p.date })));
