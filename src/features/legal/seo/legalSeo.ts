import { APP_SCHEMA, SITE_NAME, SITE_URL, absoluteUrl } from "../../../shared/seo/site";
import { LEGAL_UPDATED, type LegalDoc } from "../content/legalDocs";

export function legalJsonLd(doc: LegalDoc): object {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: doc.heading,
    description: doc.description,
    url: absoluteUrl(doc.path),
    dateModified: LEGAL_UPDATED,
    isPartOf: { "@type": "WebSite", name: SITE_NAME, url: `${SITE_URL}/` },
    about: APP_SCHEMA,
  };
}
