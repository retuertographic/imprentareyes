import { LegalContent, legalMeta } from "@/components/sites/imprentareyes/legal-content";

export const metadata = legalMeta("aviso-legal");

export default function Page() {
  return <LegalContent slug="aviso-legal" />;
}
