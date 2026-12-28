import Link from "next/link";
import { Breadcrumbs, JsonLd, ProductGrid } from "@/components/sites/imprentareyes/sections";
import { CATEGORIES, categoryOf, productsOf, toCard } from "@/lib/content";
import { crumbsLd, pageMeta } from "@/lib/seo";

type Props = { params: Promise<{ categoria: string; sub: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => CATEGORIES.flatMap((c) => c.subs.map((s) => ({ categoria: c.slug, sub: s.slug })));

async function load(params: Props["params"]) {
  const { categoria, sub } = await params;
  const c = categoryOf(categoria)!;
  const s = c.subs.find((x) => x.slug === sub)!;
  return { c, s, path: `/es/${c.slug}/${s.slug}/`, products: productsOf(c.slug, s.slug) };
}
export async function generateMetadata({ params }: Props) {
  const { c, s, path, products } = await load(params);
  return pageMeta({
    title: `${s.title ?? s.name} · ${c.name}`,
    description: s.intro ?? `${s.name} en Imprenta Reyes, Tenerife${products.length ? `: ${products.map((p) => p.name).join(", ")}` : ""}. Configura tu pedido y pide presupuesto.`,
    path, image: s.image,
  });
}

export default async function Page({ params }: Props) {
  const { c, s, path, products } = await load(params);
  return (
    <>
      <Breadcrumbs items={[{ name: "Productos", href: "/es/todos-los-productos/" }, { name: c.name, href: `/es/${c.slug}/` }, { name: s.name }]} />
      <JsonLd data={crumbsLd([{ name: "Productos", path: "/es/todos-los-productos/" }, { name: c.name, path: `/es/${c.slug}/` }, { name: s.name, path }])} />
      <h1 className="ir-title">{s.title ?? s.name}</h1>
      {s.intro && <p className="ir-lead">{s.intro}</p>}
      {products.length > 0 ? <ProductGrid products={products.map(toCard)} /> : (
        <div className="ir-container ir-empty">
          <p>Este formato lo preparamos a medida. Cuéntanos qué necesitas y te enviamos el presupuesto.</p>
          <Link href="/es/presupuesto/plano/" className="ir-btn">Pedir presupuesto</Link>
        </div>
      )}
    </>
  );
}
