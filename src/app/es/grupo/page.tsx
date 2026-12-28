import { CategoryGrid } from "@/components/sites/imprentareyes/sections";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Categorías de productos",
  description: "Todas las categorías de Imprenta Reyes: oficina, folletos, revistas, textil, carteles, adhesivos, bolsas, libros, gran formato y salvamanteles.",
  path: "/es/grupo/",
});

export default function Page() {
  return (
    <>
      <h1 className="ir-title">Categorías de productos</h1>
      <CategoryGrid />
    </>
  );
}
