import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import type { Category, ProductCard } from "@/lib/content";
import { CATEGORIES } from "@/lib/content";

export function PageBanner({ image, eyebrow, title }: { image: string; eyebrow: string; title: string }) {
  return (
    <div className="ir-banner">
      <Image src={image} alt="" fill sizes="100vw" preload fetchPriority="high" />
      <div className="ir-banner-text">
        <p className="ir-eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
      </div>
    </div>
  );
}

export function CategoryGrid({ withAll = true }: { withAll?: boolean }) {
  const all: Pick<Category, "slug" | "name" | "image">[] = withAll
    ? [{ slug: "todos-los-productos", name: "Todos los productos", image: "/img/productos/all-products.png" }, ...CATEGORIES]
    : CATEGORIES;
  return <TileGrid items={all.map((c) => ({ href: `/es/${c.slug}/`, name: c.name, image: c.image }))} />;
}

export function TileGrid({ items }: { items: { href: string; name: string; image: string }[] }) {
  return (
    <ul className="ir-container ir-tiles">
      {items.map((c) => (
        <li key={c.href}>
          <Link href={c.href}>
            <Image src={c.image} alt="" width={276} height={230} sizes="(max-width:767px) 50vw, 276px" />
            <span>{c.name}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function ProductGrid({ products }: { products: ProductCard[] }) {
  return (
    <ul className="ir-container ir-products">
      {products.map((p) => (
        <li key={p.path}>
          <Link href={p.path} prefetch={false}>
            <Image src={p.image} alt="" width={270} height={230} sizes="(max-width:575px) 50vw, (max-width:991px) 45vw, 270px" />
            <h2>{p.name}</h2>
            <p>{p.short}</p>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function BudgetTypes({ level: H = "h2" }: { level?: "h1" | "h2" }) {
  return (
    <section className="ir-budget">
      <H>¿Tienes un proyecto a medida en mente?</H>
      <p>Rellena el siguiente formulario y te enviaremos un presupuesto que se ajuste a tus necesidades. Primero, selecciona un tipo de presupuesto</p>
      <div className="ir-budget-cards">
        <BudgetCard href="/es/presupuesto/plano/" image="/img/productos/ppto plano.png" title="Formato plano" text="Perfecto para flyers, posters, hojas o material promocional sin unión." />
        <BudgetCard href="/es/presupuesto/encuadernado/" image="/img/productos/ppto encuadernado.png" title="Formato encuadernado" text="Para productos con varias páginas: revistas, cuadernos, catálogos o libros." />
      </div>
    </section>
  );
}

function BudgetCard({ href, image, title, text }: { href: string; image: string; title: string; text: string }) {
  return (
    <Link href={href}>
      <Image src={image} alt="" fill sizes="(max-width:991px) 100vw, 440px" />
      <span><b>{title}</b>{text}</span>
    </Link>
  );
}

const VALUES = [
  ["Calidad", "En Imprenta Reyes, trabajamos con los mejores materiales y maquinarias de última generación para garantizar la máxima calidad en todos nuestros trabajos."],
  ["Compromiso", "En cada trabajo que realizamos, nuestro equipo se esfuerza por alcanzar la excelencia y satisfacer las expectativas de nuestros clientes."],
  ["Innovación", "Para mantenernos a la vanguardia del sector, buscamos constantemente nuevas tecnologías y tendencias que nos permitan ofrecer soluciones innovadoras y creativas a nuestros clientes."],
  ["Sostenibilidad", "En nuestra imprenta, apostamos por prácticas sostenibles para reducir nuestro impacto ambiental y cuidar el medio ambiente."],
] as const;

export function Values() {
  return (
    <section className="ir-container ir-values">
      <h2>En Imprenta Reyes,<br /> imprimimos calidad y compromiso</h2>
      <div>
        {VALUES.map(([title, text]) => (
          <div key={title}><h3>{title}</h3><p>{text}</p></div>
        ))}
      </div>
    </section>
  );
}

export function Breadcrumbs({ items }: { items: { name: string; href?: string }[] }) {
  return (
    <nav className="ir-container ir-crumbs" aria-label="Migas de pan">
      <ol>
        {items.map((i) => <li key={i.name}>{i.href ? <Link href={i.href}>{i.name}</Link> : <span aria-current="page">{i.name}</span>}</li>)}
      </ol>
    </nav>
  );
}

export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

export function Accordion({ items }: { items: { q: string; a: ReactNode }[] }) {
  return (
    <div className="ir-faq">
      {items.map((i) => (
        <details key={i.q} name="faq">
          <summary>{i.q}</summary>
          <div>{i.a}</div>
        </details>
      ))}
    </div>
  );
}
