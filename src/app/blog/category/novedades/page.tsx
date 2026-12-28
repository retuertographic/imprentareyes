import { PostGrid } from "@/components/sites/imprentareyes/blog";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: "Novedades", description: "Todas las novedades de Imprenta Reyes: productos, maquinaria, sostenibilidad e ideas para imprimir.", path: "/blog/category/novedades/" });

export default function Page() {
  return (
    <>
      <div className="ir-container ir-blog-head">
        <p className="ir-eyebrow">Blog</p>
        <h1>Novedades</h1>
      </div>
      <PostGrid />
    </>
  );
}
