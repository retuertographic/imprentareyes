import { Breadcrumbs, JsonLd, ProductGrid, TileGrid } from "@/components/sites/imprentareyes/sections";
import { CATEGORIES, categoryOf, productsOf, toCard } from "@/lib/content";
import { crumbsLd, pageMeta } from "@/lib/seo";

type Props = { params: Promise<{ categoria: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => CATEGORIES.map((c) => ({ categoria: c.slug }));

async function load(params: Props["params"]) {
  const c = categoryOf((await params).categoria)!;
  return { c, path: `/es/${c.slug}/`, title: c.title ?? c.name };
}
export async function generateMetadata({ params }: Props) {
  const { c, path, title } = await load(params);
  const names = productsOf(c.slug).map((p) => p.name).join(", ");
  return pageMeta({ title, description: c.intro ?? `${c.name} en Imprenta Reyes, Tenerife: ${names}. Pide presupuesto por WhatsApp o email.`, path, image: c.image });
}

export default async function Page({ params }: Props) {
  const { c, path, title } = await load(params);
  return (
    <>
      <Breadcrumbs items={[{ name: "Productos", href: "/es/todos-los-productos/" }, { name: c.name }]} />
      <JsonLd data={crumbsLd([{ name: "Productos", path: "/es/todos-los-productos/" }, { name: c.name, path }])} />
      <h1 className="ir-title">{title}</h1>
      {c.intro && <p className="ir-lead">{c.intro}</p>}
      {c.subs.length > 1 && <TileGrid items={c.subs.map((s) => ({ href: `${path}${s.slug}/`, name: s.name, image: s.image }))} />}
      <ProductGrid products={productsOf(c.slug).map(toCard)} />
      <h2 className="ir-title">Te puede interesar</h2>
      <TileGrid items={CATEGORIES.filter((x) => x.slug !== c.slug).slice(0, 4).map((x) => ({ href: `/es/${x.slug}/`, name: x.name, image: x.image }))} />
    </>
  );
}
