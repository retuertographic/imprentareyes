import { BudgetForm } from "@/components/sites/imprentareyes/budget-form";
import { PageBanner } from "@/components/sites/imprentareyes/sections";
import { PRODUCTS } from "@/lib/content";
import { pageMeta } from "@/lib/seo";

const BOUND = ["libros", "revistas-y-catalogos"];

export const metadata = pageMeta({ title: "Presupuesto en formato plano", description: "Un presupuesto plano es un tipo de producto impreso en papel que se caracteriza por no estar encuadernado. A diferencia de los libros o revistas, los presupuestos planos son impresiones sueltas que se utilizan para una variedad de fines, como tarjetas de visita, flyers, folletos plegados y otros productos impresos similares.", path: "/es/presupuesto/plano/" });

export default function Page() {
  return (
    <>
      <PageBanner image="/img/presupuestos/white-paper-texture-with-flecks.jpg" eyebrow="Imprenta digital & offset en Tenerife" title="Presupuesto a medida" />
      <div className="ir-container">
        <p className="ir-eyebrow ir-two-eyebrow">Presupuesto · formato plano</p>
        <div className="ir-two ir-budget-page">
          <div>
            <h2 className="ir-h">¿Tienes un proyecto a medida en mente?</h2>
            <p>Un presupuesto plano es un tipo de producto impreso en papel que se caracteriza por no estar encuadernado. A diferencia de los libros o revistas, los presupuestos planos son impresiones sueltas que se utilizan para una variedad de fines, como tarjetas de visita, flyers, folletos plegados y otros productos impresos similares.</p>
          </div>
          <BudgetForm kind="plano" products={PRODUCTS.filter((p) => !BOUND.includes(p.category)).map((p) => p.name).sort((a, b) => a.localeCompare(b, "es"))} />
        </div>
      </div>
    </>
  );
}
