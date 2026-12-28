import { BudgetTypes, PageBanner } from "@/components/sites/imprentareyes/sections";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Solicita presupuesto de imprenta en Tenerife",
  description: "Pide tu presupuesto de imprenta online en Tenerife. Solicita impresión a medida para flyers, posters, revistas, catálogos, libros y más.",
  path: "/es/presupuesto/",
});

export default function Page() {
  return (
    <>
      <PageBanner image="/img/presupuestos/white-paper-texture-with-flecks.jpg" eyebrow="Imprenta digital & offset en Tenerife" title="Presupuesto a medida" />
      <div className="ir-after-banner"><BudgetTypes /></div>
    </>
  );
}
