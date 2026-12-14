import { Link } from "react-router-dom";
import { inlineParts } from "@/features/legal/content/legalDocs";

const LINK_CLASS = "text-ui-text font-medium underline underline-offset-4 decoration-ui-border-bold hover:decoration-ui-text transition-colors";

export function LegalText({ text }: { text: string }) {
  return (
    <>
      {inlineParts(text).map((part, index) => {
        if (!part.href) return part.text;
        if (part.href.startsWith("/")) {
          return (
            <Link key={index} to={part.href} className={LINK_CLASS}>
              {part.text}
            </Link>
          );
        }
        return (
          <a
            key={index}
            href={part.href}
            className={LINK_CLASS}
            {...(part.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          >
            {part.text}
          </a>
        );
      })}
    </>
  );
}
