import Link from "next/link";
import { Accordion, JsonLd, PageBanner } from "@/components/sites/imprentareyes/sections";
import { FAQ } from "@/lib/faq";
import { pageMeta } from "@/lib/seo";
import { FILES_GUIDE_PATH, whatsappUrl } from "@/lib/site";

export const metadata = pageMeta({
  title: "Preguntas frecuentes de imprenta online",
  description: "Consulta las preguntas frecuentes sobre presupuestos online, precios, acabados, cantidades, envío y atención comercial en Imprenta Reyes.",
  path: "/es/ayuda/",
});

export default function Page() {
  return (
    <>
      <PageBanner image="/img/ayuda/color-wallpaper.jpg" eyebrow="Ayuda" title="Preguntas frecuentes: todo lo que necesitas saber" />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a.join(" ") } })) }} />
      <section className="ir-container ir-section">
        <Accordion items={FAQ.map((f) => ({ q: f.q, a: f.a.map((t) => <p key={t}>{t}</p>) }))} />
      </section>
      <div className="ir-container ir-section">
        <div className="ir-cta">
          <p>¿Vas a enviarnos un archivo?</p>
          <Link href={FILES_GUIDE_PATH} className="ir-btn">Cómo preparar tus archivos</Link>
          <a href={whatsappUrl("Hola, Imprenta Reyes. Tengo una duda: ")} target="_blank" rel="noopener noreferrer" className="ir-btn ir-btn-line">Preguntar por WhatsApp</a>
        </div>
      </div>
    </>
  );
}
