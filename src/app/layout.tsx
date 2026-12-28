import type { Metadata, Viewport } from "next";
import { Playfair_Display, Work_Sans } from "next/font/google";
import { FloatingBar } from "@/components/sites/imprentareyes/floating-bar";
import { Footer } from "@/components/sites/imprentareyes/footer";
import { Header } from "@/components/sites/imprentareyes/header";
import { JsonLd } from "@/components/sites/imprentareyes/sections";
import { PRODUCTS } from "@/lib/content";
import { businessLd } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

const work = Work_Sans({ variable: "--font-work", subsets: ["latin"], display: "swap" });
const playfair = Playfair_Display({ variable: "--font-playfair", subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Imprenta Reyes",
  formatDetection: { telephone: false },
};
export const viewport: Viewport = { themeColor: "#e5007e" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es" className={`${work.variable} ${playfair.variable}`}>
      <body>
        <a href="#contenido" className="ir-skip">Saltar al contenido</a>
        <Header products={PRODUCTS.map(({ path, name }) => ({ path, name }))} />
        <main id="contenido" tabIndex={-1}>{children}</main>
        <Footer />
        <FloatingBar />
        <JsonLd data={businessLd} />
      </body>
    </html>
  );
}
