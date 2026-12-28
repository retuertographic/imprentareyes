import { Home } from "@/components/sites/imprentareyes/home";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Imprenta Reyes | Impresión Profesional en Canarias",
  description: "Imprenta en Tenerife especializada en impresión digital y offset. Flyers, tarjetas, catálogos, gran formato y más para empresas y profesionales en Canarias.",
  path: "/es/inicio/",
});

export default function Page() {
  return <Home />;
}
