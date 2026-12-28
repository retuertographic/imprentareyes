import Image from "next/image";
import { PageBanner } from "@/components/sites/imprentareyes/sections";
import { pageMeta } from "@/lib/seo";
import { withBase } from "@/lib/site";

export const metadata = pageMeta({
  title: "Catálogo de imprenta y regalos promocionales",
  description: "Explora el catálogo de Imprenta Reyes: material corporativo, folletos, serigrafía, textil, gran formato y regalos promocionales para tu marca.",
  path: "/es/catalogos/",
});

export default function Page() {
  return (
    <>
      <PageBanner image="/img/catalogos/reyes-wallpaper.jpg" eyebrow="Catálogos" title="Encuentra el regalo promocional perfecto para tu empresa" />
      <div className="ir-container ir-two">
        <div>
          <h2 className="ir-h">Ideas innovadoras para promocionar tu marca</h2>
          <p>Descubre nuestra increíble gama de artículos que hemos elegido cuidadosamente para ti. ¡Lo tenemos todo! Libros y revistas, troquelados (carpetas, posavasos, abanicos, etc.), material corporativo (tarjetas, sobres, papel de carta), folletos (flyer, dípticos, trípticos, mapas), serigrafía (bolsas, camisetas), digital textil a todo color (bolsas y camisetas), gran formato (vinilos, cartón pluma) y más: cajas contracoladas para productos, obsequios para entrega de cuenta o productos de joyería o gourmet (vinos).</p>
          <p>Ya sea para empresas o como artículos al detalle, contamos con una amplia variedad de productos que asegurarán la máxima exposición de tu marca en cualquier evento o campaña.</p>
        </div>
        <div className="ir-catalog-card">
          <Image src="/img/catalogos/totebag.png" alt="" width={160} height={180} sizes="(max-width:479px) 100vw, 160px" />
          <div>
            <b>Catálogo general</b>
            <a className="ir-btn" href={withBase("/pdf/folleto_reyes_web.pdf")} target="_blank">Descargar PDF</a>
          </div>
        </div>
      </div>
    </>
  );
}
