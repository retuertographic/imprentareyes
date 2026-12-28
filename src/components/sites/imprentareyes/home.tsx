import Image from "next/image";
import Link from "next/link";
import { CATEGORIES, PRODUCTS } from "@/lib/content";
import { ProductSearch } from "./product-search";
import { PromoCarousel } from "./promo-carousel";
import { BudgetTypes, CategoryGrid, Values } from "./sections";

const PROMOS = [
  { image: "/img/promociones/LIBROS-6aa0074c37c5d.png", alt: "Promoción de libros: tapa dura y tapa blanda" },
  { image: "/img/promociones/CALENDARIOS-6aa0073d2ef20.png", alt: "Promoción de calendarios: tu año impreso a tu manera" },
  { image: "/img/promociones/caja-6aa006f3962aa.png", alt: "Promoción de estuches de lujo" },
  { image: "/img/promociones/BANNERS-WEB-ELEMNTOS-6aa0071899c8c.png", alt: "Promoción textil: bolsas y sudaderas" },
  { image: "/img/promociones/trarjetas-6aa008222a6ba.png", alt: "Promoción de tarjetas" },
  { image: "/img/promociones/troqueles-6aa007828258d.png", alt: "Promoción de troqueles" },
];
const NAMES = new Map(CATEGORIES.map((c) => [c.slug, c.name]));

export function Home() {
  return (
    <>
      <div className="ir-hero">
        <Image src="/img/inicio/initial-slider-img.jpg" alt="" fill sizes="100vw" loading="eager" />
        <h1><Link href="/es/nosotros/">Tus ideas impresas tal y como las imaginas</Link></h1>
      </div>
      <PromoCarousel slides={PROMOS} />
      <div className="ir-home-search">
        <ProductSearch products={PRODUCTS.map(({ path, name, category }) => ({ path, name, category: NAMES.get(category) ?? "" }))} />
      </div>
      <h2 className="ir-sr">Categorías de productos</h2>
      <CategoryGrid />
      <BudgetTypes />
      <Values />
    </>
  );
}
