import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import LandingNavBar from "@/layout/MarketingLayout/LandingNavBar";
import LandingFooter from "@/layout/MarketingLayout/LandingFooter";
import { LegalDocument } from "@/features/legal/components/LegalDocument";
import { LEGAL_DOCS, type LegalDocKey } from "@/features/legal/content/legalDocs";
import { legalJsonLd } from "@/features/legal/seo/legalSeo";
import { usePageMeta } from "@/shared/seo/usePageMeta";

export function LegalPage({ docKey }: { docKey: LegalDocKey }) {
  const doc = LEGAL_DOCS[docKey];
  const { hash } = useLocation();

  usePageMeta({
    title: doc.title,
    description: doc.description,
    path: doc.path,
    jsonLd: legalJsonLd(doc),
  });

  useEffect(() => {
    if (!hash) return;
    document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView();
  }, [hash, docKey]);

  return (
    <div className="landing-mono min-h-screen w-full flex flex-col bg-ui-base text-ui-text transition-colors duration-200">
      <LandingNavBar />
      <main className="flex-1 w-full">
        <LegalDocument doc={doc} />
      </main>
      <LandingFooter />
    </div>
  );
}

export default LegalPage;
