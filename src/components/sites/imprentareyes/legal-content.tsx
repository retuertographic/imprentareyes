import { LEGAL, localHtml } from "@/lib/content";
import { pageMeta } from "@/lib/seo";

const find = (slug: string) => LEGAL.find((l) => l.slug === slug)!;

export const legalMeta = (slug: string) =>
  pageMeta({ title: find(slug).title, description: `${find(slug).title} de Imprenta Reyes, S.L., imprenta en Santa Cruz de Tenerife.`, path: `/es/${slug}/` });

export function LegalContent({ slug }: { slug: string }) {
  const { title, html } = find(slug);
  return (
    <article className="ir-prose">
      <h1>{title}</h1>
      <div dangerouslySetInnerHTML={{ __html: localHtml(html) }} />
    </article>
  );
}
