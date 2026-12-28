import type { Metadata } from "next";
import { ADDRESS, CONTACT, SITE_URL, SOCIAL, absoluteUrl } from "./site";

const NAME = "Imprenta Reyes";
const OG_IMAGE = "/og.jpg";

/** Metadatos comunes de una página: título, descripción, canonical y tarjeta para compartir. */
export function pageMeta({ title, description, path, image, noindex, article }: {
  title: string; description: string; path: string; image?: string | null; noindex?: boolean; article?: string;
}): Metadata {
  const full = title.includes(NAME) ? title : `${title} | ${NAME}`;
  const desc = description.length > 165 ? `${description.slice(0, 160).replace(/\s+\S*$/, "")}…` : description;
  const images = [image ? { url: absoluteUrl(encodeURI(image)) } : { url: absoluteUrl(OG_IMAGE), width: 1200, height: 630 }];
  return {
    title: full,
    description: desc,
    alternates: { canonical: absoluteUrl(path) },
    robots: noindex ? { index: false, follow: true } : undefined,
    openGraph: {
      title: full, description: desc, url: absoluteUrl(path), siteName: NAME, locale: "es_ES", images,
      ...(article ? { type: "article" as const, publishedTime: article } : { type: "website" as const }),
    },
    twitter: { card: "summary_large_image", title: full, description: desc, images },
  };
}

export const BUSINESS_ID = `${SITE_URL}/#imprenta`;

export const businessLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "LocalBusiness",
      "@id": BUSINESS_ID,
      name: NAME,
      legalName: "IMPRENTA REYES, S.L.",
      url: absoluteUrl("/es/inicio/"),
      logo: absoluteUrl("/icon.png"),
      image: absoluteUrl(OG_IMAGE),
      telephone: CONTACT.tel,
      email: CONTACT.email,
      address: {
        "@type": "PostalAddress",
        streetAddress: `${ADDRESS[0]}, ${ADDRESS[1]}`,
        postalCode: "38110",
        addressLocality: "Santa Cruz de Tenerife",
        addressCountry: "ES",
      },
      geo: { "@type": "GeoCoordinates", latitude: 28.445669, longitude: -16.285252 },
      openingHoursSpecification: {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
        opens: "08:00",
        closes: "15:00",
      },
      sameAs: SOCIAL.map((s) => s.href),
    },
    { "@type": "WebSite", "@id": `${SITE_URL}/#web`, url: absoluteUrl("/es/inicio/"), name: NAME, inLanguage: "es-ES", publisher: { "@id": BUSINESS_ID } },
  ],
};

export const crumbsLd = (items: { name: string; path: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map((i, n) => ({ "@type": "ListItem", position: n + 1, name: i.name, item: absoluteUrl(i.path) })),
});
