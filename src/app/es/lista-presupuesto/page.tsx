import { QuoteList } from "@/components/sites/imprentareyes/quote-list";
import { pageMeta } from "@/lib/seo";
import { QUOTE_LIST_PATH } from "@/lib/site";

export const metadata = pageMeta({
  title: "Tu lista de presupuesto",
  description: "Reúne varios productos configurados y pide un único presupuesto a Imprenta Reyes por WhatsApp o email.",
  path: QUOTE_LIST_PATH, noindex: true,
});

export default function Page() {
  return (
    <>
      <h1 className="ir-title">Tu lista de presupuesto</h1>
      <QuoteList />
    </>
  );
}
