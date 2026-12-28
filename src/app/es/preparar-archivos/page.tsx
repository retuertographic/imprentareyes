import Link from "next/link";
import { Breadcrumbs, JsonLd } from "@/components/sites/imprentareyes/sections";
import { crumbsLd, pageMeta } from "@/lib/seo";
import { FILES_GUIDE_PATH, whatsappUrl } from "@/lib/site";

export const metadata = pageMeta({
  title: "Cómo preparar tus archivos para imprenta",
  description: "Guía rápida para enviar tu PDF a imprenta: sangrado, márgenes, color CMYK, resolución y fuentes. Con las medidas de los formatos más pedidos.",
  path: FILES_GUIDE_PATH,
});

const STEPS = [
  ["1. Formato PDF", "Exporta tu diseño en PDF a tamaño real. Si es un folleto o una revista, envía todas las páginas en un solo archivo y en orden."],
  ["2. Sangrado de 3 mm", "Alarga el fondo y las fotos 3 mm más allá del corte por cada lado. Así no quedan filos blancos al guillotinar."],
  ["3. Margen interior", "Deja los textos y logotipos al menos a 4 mm del borde para que el corte no los toque."],
  ["4. Color CMYK", "Trabaja en CMYK. Los colores RGB de pantalla cambian al imprimir, sobre todo los más vivos."],
  ["5. Imágenes a 300 ppp", "Las fotos deben tener 300 ppp a su tamaño final. En gran formato, que se ve de lejos, basta con unos 100-150 ppp."],
  ["6. Fuentes incrustadas", "Incrusta las fuentes en el PDF o convierte los textos a trazados para que nada cambie al abrirlo."],
];
const SIZES = [
  ["Tarjeta de visita", "85 × 55 mm", "91 × 61 mm"],
  ["Flyer DIN A5", "148 × 210 mm", "154 × 216 mm"],
  ["Flyer DIN A6", "105 × 148 mm", "111 × 154 mm"],
  ["Díptico DIN A4 cerrado (abierto A3)", "420 × 297 mm", "426 × 303 mm"],
  ["Cartel A3", "297 × 420 mm", "303 × 426 mm"],
  ["Posavasos", "90 × 90 mm", "96 × 96 mm"],
];

export default function Page() {
  return (
    <>
      <Breadcrumbs items={[{ name: "Ayuda", href: "/es/ayuda/" }, { name: "Preparar archivos" }]} />
      <JsonLd data={crumbsLd([{ name: "Ayuda", path: "/es/ayuda/" }, { name: "Preparar archivos", path: FILES_GUIDE_PATH }])} />
      <h1 className="ir-title">Cómo preparar tus archivos para imprenta</h1>
      <p className="ir-lead">Seis comprobaciones antes de enviarnos tu PDF. Si algo no te cuadra, escríbenos y lo vemos contigo.</p>
      <div className="ir-container">
        <ol className="ir-cards">
          {STEPS.map(([title, text]) => <li key={title}><strong>{title}</strong>{text}</li>)}
        </ol>
        <h2 className="ir-h2">Medidas de los formatos más pedidos</h2>
      </div>
      <div className="ir-prose ir-prose-flush">
        <div className="ir-scroll" tabIndex={0} role="region" aria-label="Medidas de los formatos">
          <table>
            <thead><tr><th scope="col">Producto</th><th scope="col">Tamaño final</th><th scope="col">Tamaño del PDF con sangrado</th></tr></thead>
            <tbody>{SIZES.map((r) => <tr key={r[0]}>{r.map((x) => <td key={x}>{x}</td>)}</tr>)}</tbody>
          </table>
        </div>
      </div>
      <div className="ir-container ir-section">
        <div className="ir-cta">
          <p>¿Archivo listo?</p>
          <Link href="/es/todos-los-productos/" className="ir-btn">Elegir producto</Link>
          <a href={whatsappUrl("Hola, Imprenta Reyes. ¿Podéis revisar si mi archivo está bien para imprimir? ")} target="_blank" rel="noopener noreferrer" className="ir-btn ir-btn-line">Que lo revisen por WhatsApp</a>
        </div>
      </div>
    </>
  );
}
