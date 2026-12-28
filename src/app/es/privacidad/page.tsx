import { LegalContent, legalMeta } from "@/components/sites/imprentareyes/legal-content";

export const metadata = legalMeta("privacidad");

export default function Page() {
  return <LegalContent slug="privacidad" />;
}
