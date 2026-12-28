import { tarifaOf } from "@/lib/pricing";
import Image from "next/image";
import { Configurator } from "@/components/sites/imprentareyes/configurator";
import { ProductTabs } from "@/components/sites/imprentareyes/product-tabs";
import { Breadcrumbs, JsonLd } from "@/components/sites/imprentareyes/sections";
import { PRODUCTS, categoryOf } from "@/lib/content";
import { BudgetTypes } from "@/components/sites/imprentareyes/sections";
import { BUSINESS_ID, crumbsLd, pageMeta } from "@/lib/seo";
import { absoluteUrl } from "@/lib/site";

type Props = { params: Promise<{ categoria: string; sub: string; producto: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => PRODUCTS.map((p) => ({ categoria: p.category, sub: p.sub, producto: p.slug }));

async function load(params: Props["params"]) {
  const { categoria, sub, producto } = await params;
  const p = PRODUCTS.find((x) => x.category === categoria && x.sub === sub && x.slug === producto)!;
  const c = categoryOf(categoria)!;
  return { p, c, s: c.subs.find((x) => x.slug === sub)! };
}
export async function generateMetadata({ params }: Props) {
  const { p } = await load(params);
  return pageMeta({ title: `${p.name}: impresión en Tenerife`, description: `${p.short} Configura tu pedido y pide presupuesto a Imprenta Reyes.`, path: p.path, image: p.image });
}

export default async function Page({ params }: Props) {
  const { p, c, s } = await load(params);
  const crumbs = [{ name: "Productos", path: "/es/todos-los-productos/" }, { name: c.name, path: `/es/${c.slug}/` }, { name: s.name, path: `/es/${c.slug}/${s.slug}/` }];
  return (
    <>
      <Breadcrumbs items={[...crumbs.map((x) => ({ name: x.name, href: x.path })), { name: p.name }]} />
      <JsonLd data={crumbsLd([...crumbs, { name: p.name, path: p.path }])} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "Service", name: p.name, description: p.short, image: absoluteUrl(encodeURI(p.image)), url: absoluteUrl(p.path), category: c.name, areaServed: "Canarias", provider: { "@id": BUSINESS_ID } }} />
      <Configurator tarifa={tarifaOf(p.slug)} product={{ name: p.name, path: p.path, image: p.image, fields: p.fields, quantity: p.quantity, delivery: p.delivery }}>
        <h1 className="ir-product-name">{p.name}</h1>
        <div className="ir-product-info">
          <div className="ir-gallery" {...(p.images.length > 1 ? { tabIndex: 0, role: "group", "aria-label": "Fotos del producto" } : {})}>
            {p.images.map((src, i) => (
              <Image key={src} src={src} alt={i === 0 ? p.name : `${p.name}, foto ${i + 1}`} width={212} height={230} sizes="(max-width:767px) 100vw, 212px" className="ir-product-img" {...(i === 0 ? { preload: true, fetchPriority: "high" as const } : {})} />
            ))}
          </div>
          <ProductTabs infoHtml={p.infoHtml} deliveryHtml={p.deliveryHtml} />
        </div>
      </Configurator>
      <BudgetTypes />
    </>
  );
}
