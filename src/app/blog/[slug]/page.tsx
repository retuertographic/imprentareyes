import Image from "next/image";
import Link from "next/link";
import { PostDate } from "@/components/sites/imprentareyes/blog";
import { Breadcrumbs, JsonLd } from "@/components/sites/imprentareyes/sections";
import { POSTS, localHtml } from "@/lib/content";
import { BUSINESS_ID, crumbsLd, pageMeta } from "@/lib/seo";
import { absoluteUrl, whatsappUrl } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => POSTS.map((p) => ({ slug: p.slug }));
const load = async (params: Props["params"]) => {
  const { slug } = await params;
  return POSTS.find((p) => p.slug === slug)!;
};
export async function generateMetadata({ params }: Props) {
  const p = await load(params);
  return pageMeta({ title: p.title, description: p.excerpt, path: `/blog/${p.slug}/`, image: p.image, article: p.date });
}

export default async function Page({ params }: Props) {
  const p = await load(params);
  const path = `/blog/${p.slug}/`;
  return (
    <>
      <Breadcrumbs items={[{ name: "Blog", href: "/blog/" }, { name: p.title }]} />
      <JsonLd data={crumbsLd([{ name: "Blog", path: "/blog/" }, { name: p.title, path }])} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "BlogPosting", headline: p.title, datePublished: p.date, description: p.excerpt, url: absoluteUrl(path), ...(p.image ? { image: absoluteUrl(encodeURI(p.image)) } : {}), author: { "@id": BUSINESS_ID }, publisher: { "@id": BUSINESS_ID } }} />
      <article className="ir-prose ir-article">
        <PostDate date={p.date} />
        <h1>{p.title}</h1>
        {p.image && <Image src={p.image} alt="" width={800} height={537} sizes="(max-width:830px) 100vw, 800px" preload fetchPriority="high" />}
        <div dangerouslySetInnerHTML={{ __html: localHtml(p.html) }} />
      </article>
      <div className="ir-container ir-section">
        <div className="ir-cta">
          <p>¿Lo imprimimos?</p>
          <Link href="/es/presupuesto/" className="ir-btn">Pedir presupuesto</Link>
          <a href={whatsappUrl(`Hola, Imprenta Reyes. He leído «${p.title}» y quería consultar: `)} target="_blank" rel="noopener noreferrer" className="ir-btn ir-btn-line">WhatsApp</a>
        </div>
      </div>
    </>
  );
}
