import { LegalContent, legalMeta } from "@/components/sites/imprentareyes/legal-content";

export const metadata = legalMeta("cookies");

export default function Page() {
  return <LegalContent slug="cookies" />;
}
