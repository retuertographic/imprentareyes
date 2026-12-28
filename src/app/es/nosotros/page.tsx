import Image from "next/image";
import { BudgetTypes, Values } from "@/components/sites/imprentareyes/sections";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Sobre Imprenta Reyes | Expertos en impresión en Tenerife",
  description: "Conoce Imprenta Reyes, expertos en impresión en Tenerife. Calidad, control del color, tecnología avanzada, compromiso e innovación para cada proyecto.",
  path: "/es/nosotros/",
});

export default function Page() {
  return (
    <>
      <div className="ir-container">
        <p className="ir-eyebrow ir-two-eyebrow">Nosotros</p>
        <div className="ir-two ir-about">
          <div>
            <h1>Expertos en impresión con pasión por la calidad</h1>
            <Image src="/img/nosotros/about-us.png" alt="" width={570} height={400} sizes="(max-width:991px) 100vw, 570px" />
          </div>
          <div>
            <p>¡Bienvenido/a a Imprenta Reyes! Somos unos apasionados de la impresión y nos encanta entregar a nuestros clientes productos con excelentes acabados que les representen a la perfección. Con nuestras impresiones offset, podrás obtener resultados de alta calidad que superarán tus expectativas. Además, nuestros sistemas de control del color, auditados anualmente, aseguran una precisión total desde las pruebas de impresión hasta la impresión final.</p>
            <p>En Imprenta Reyes estamos en constante mejora y nos enorgullece ofrecer la maquinaria más avanzada del sector para dar cobertura a todo tipo de trabajos. Y, por supuesto, nuestro equipo de expertos estará encantado de asesorarte en el acabado más adecuado para tus necesidades y presupuesto.</p>
            <p>Entendemos que la calidad es la suma de una infraestructura de primer orden, las mejores máquinas del mercado y un equipo humano experto y minucioso. ¡Confía en nosotros y obtén los mejores resultados para tus proyectos de impresión!</p>
          </div>
        </div>
      </div>
      <Values />
      <BudgetTypes />
    </>
  );
}
