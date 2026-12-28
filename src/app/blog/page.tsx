import { PostGrid } from "@/components/sites/imprentareyes/blog";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Blog de novedades de Imprenta Reyes",
  description: "Conoce todas las novedades de nuestros productos y servicios: ideas de impresión, packaging, gran formato, bolsas, libretas y sostenibilidad.",
  path: "/blog/",
});

export default function Page() {
  return (
    <>
      <div className="ir-container ir-blog-head">
        <p className="ir-eyebrow">Blog</p>
        <h1>Descubre las últimas tendencias en impresión con Imprenta Reyes</h1>
      </div>
      <PostGrid />
    </>
  );
}
