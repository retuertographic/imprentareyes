import { CATEGORIES, POSTS, productsOf } from "@/lib/content";
import { ADDRESS, CONTACT, FILES_GUIDE_PATH, absoluteUrl } from "@/lib/site";

export const dynamic = "force-static";

const link = (name: string, path: string, note = "") => `- [${name}](${absoluteUrl(path)})${note ? `: ${note}` : ""}`;

export function GET() {
  const text = [
    "# Imprenta Reyes", "",
    "> Imprenta digital y offset en Santa Cruz de Tenerife. Los pedidos se configuran en la web, con precio orientativo al momento (sin IGIC), y se piden por WhatsApp o email, con presupuesto sin compromiso.", "",
    `- Dirección: ${ADDRESS.join(", ")}`,
    `- Teléfono: +34 ${CONTACT.phoneLabel} · WhatsApp: +34 ${CONTACT.whatsappLabel} · Email: ${CONTACT.email}`,
    "- Horario: lunes a viernes, de 8:00 a 15:00",
    ...CATEGORIES.flatMap((c) => ["", `## ${c.name}`, "", ...productsOf(c.slug).map((p) => link(p.name, p.path, p.short))]),
    "", "## Información", "",
    link("Presupuesto a medida", "/es/presupuesto/"), link("Preguntas frecuentes", "/es/ayuda/"), link("Cómo preparar archivos", FILES_GUIDE_PATH), link("Contacto", "/es/contacto/"),
    "", "## Blog", "", ...POSTS.map((p) => link(p.title, `/blog/${p.slug}/`)), "",
  ].join("\n");
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
