import { BudgetForm } from "@/components/sites/imprentareyes/budget-form";
import { PageBanner } from "@/components/sites/imprentareyes/sections";
import { PRODUCTS } from "@/lib/content";
import { pageMeta } from "@/lib/seo";

const BOUND = ["libros", "revistas-y-catalogos"];

export const metadata = pageMeta({ title: "Presupuesto en formato encuadernado", description: "Un presupuesto encuadernado es un tipo de producto que se caracteriza por estar encuadernado: revistas, cuadernos, catálogos o libros.", path: "/es/presupuesto/encuadernado/" });

export default function Page() {
  return (
    <>
      <PageBanner image="/img/presupuestos/white-paper-texture-with-flecks.jpg" eyebrow="Imprenta digital & offset en Tenerife" title="Presupuesto a medida" />
      <div className="ir-container">
        <p className="ir-eyebrow ir-two-eyebrow">Presupuesto · formato encuadernado</p>
        <div className="ir-two ir-budget-page">
          <div>
            <h2 className="ir-h">¿Tienes un proyecto a medida en mente?</h2>
            <p>Un presupuesto encuadernado es un tipo de producto que se caracteriza por estar encuadernado: revistas, cuadernos, catálogos o libros.</p>
          </div>
          <BudgetForm kind="encuadernado" products={PRODUCTS.filter((p) => BOUND.includes(p.category)).map((p) => p.name).sort((a, b) => a.localeCompare(b, "es"))} />
        </div>
      </div>
    </>
  );
}
