import { CatalogExplorer } from "@/components/sites/imprentareyes/catalog-explorer";
import { CATEGORIES, PRODUCTS, toCard } from "@/lib/content";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Todos los productos de imprenta",
  description: "Folletos, tarjetas, carpetas, revistas, libros, bolsas, textil y gran formato. Busca o filtra entre todos los productos de Imprenta Reyes y pide presupuesto.",
  path: "/es/todos-los-productos/",
});

export default function Page() {
  return (
    <>
      <h1 className="ir-title">Todos los productos</h1>
      <CatalogExplorer products={PRODUCTS.map(toCard)} categories={CATEGORIES.map(({ slug, name }) => ({ slug, name }))} />
    </>
  );
}
