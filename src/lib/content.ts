import { withBase } from "@/lib/site";
import productsData from "@/content/products.json";
import categoriesData from "@/content/categories.json";
import postsData from "@/content/posts.json";
import legalData from "@/content/legal.json";

export interface ProductField {
  id: string;
  label: string;
  type: "select" | "number";
  options?: string[];
  value: string;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  /** El campo solo se muestra si otro campo tiene ese valor (p. ej. acabado si hay plastificado). */
  showIf?: { id: string; value: string };
}
export interface Product {
  slug: string;
  path: string;
  category: string;
  sub: string;
  name: string;
  image: string;
  images: string[];
  short: string;
  infoHtml: string;
  deliveryHtml: string;
  quantity: { min: number; max: number | null; step: number; value: number };
  fields: ProductField[];
  delivery: boolean;
}
export interface Category {
  slug: string;
  name: string;
  image: string;
  title?: string;
  intro?: string;
  subs: Subcategory[];
}
export interface Subcategory {
  slug: string;
  name: string;
  image: string;
  title?: string;
  intro?: string;
}
export interface Post {
  slug: string;
  title: string;
  date: string;
  excerpt: string;
  image: string | null;
  html: string;
}
export interface LegalPage {
  slug: string;
  title: string;
  html: string;
}

export const PRODUCTS = productsData as Product[];
export const CATEGORIES = categoriesData as Category[];
export const POSTS = postsData as Post[];
export const LEGAL = legalData as LegalPage[];

export const productsOf = (category: string, sub?: string) =>
  PRODUCTS.filter((p) => p.category === category && (!sub || p.sub === sub));
export const categoryOf = (slug: string) => CATEGORIES.find((c) => c.slug === slug);

/** Datos mínimos para tarjetas y buscador (evita mandar las fichas completas al navegador). */
export type ProductCard = Pick<Product, "slug" | "path" | "name" | "image" | "short" | "category">;
export const toCard = ({ slug, path, name, image, short, category }: Product): ProductCard => ({
  slug, path, name, image, short, category,
});

/** Prepara el HTML guardado para la ruta base: enlaces e imágenes internos y tamaños WebP. */
export const localHtml = (html: string) => html.replace(/(href|src)="(\/[^"]*)"/g, (_, attr: string, url: string) => `${attr}="${withBase(url)}"`);
