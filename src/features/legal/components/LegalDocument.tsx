import { Link } from "react-router-dom";
import {
  LEGAL_DOC_LIST,
  LEGAL_UPDATED,
  LEGAL_UPDATED_LABEL,
  type LegalBlock,
  type LegalDoc,
} from "@/features/legal/content/legalDocs";
import { LegalText } from "@/features/legal/components/LegalText";

function Block({ block }: { block: LegalBlock }) {
  if (block.kind === "h3") {
    return <h3 className="text-base sm:text-lg font-semibold tracking-tight text-ui-text mt-8 mb-3">{block.text}</h3>;
  }
  if (block.kind === "list") {
    return (
      <ul className="list-disc pl-5 mb-5 flex flex-col gap-2.5 marker:text-ui-text-faded">
        {block.items.map((item) => (
          <li key={item} className="pl-1">
            <LegalText text={item} />
          </li>
        ))}
      </ul>
    );
  }
  return (
    <p className="mb-5">
      <LegalText text={block.text} />
    </p>
  );
}

export function LegalDocument({ doc }: { doc: LegalDoc }) {
  return (
    <article className="w-full max-w-2xl mx-auto px-5 sm:px-6 pt-28 sm:pt-32 pb-20">
      <nav aria-label="Legal" className="flex gap-1.5 mb-8 overflow-x-auto -mx-5 px-5 sm:mx-0 sm:px-0">
        {LEGAL_DOC_LIST.map((item) => (
          <Link
            key={item.key}
            to={item.path}
            aria-current={item.key === doc.key ? "page" : undefined}
            className={`shrink-0 whitespace-nowrap inline-flex items-center h-11 px-3.5 rounded-xl text-sm font-medium border transition-colors ${
              item.key === doc.key
                ? "bg-ui-bold text-ui-text-inverse border-transparent"
                : "border-ui-border text-ui-text-secondary hover:text-ui-text hover:bg-ui-hover"
            }`}
          >
            {item.heading}
          </Link>
        ))}
      </nav>

      <header className="mb-10 pb-8 border-b border-ui-border-subtle">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-ui-text leading-tight">{doc.heading}</h1>
        <p className="mt-3 text-sm text-ui-text-muted">
          Last updated <time dateTime={LEGAL_UPDATED}>{LEGAL_UPDATED_LABEL}</time>
        </p>
        {doc.intro.length > 0 && (
          <div className="mt-6 text-base sm:text-[17px] leading-7 sm:leading-8 text-ui-text-secondary">
            {doc.intro.map((text) => (
              <p key={text} className="mb-4 last:mb-0">
                <LegalText text={text} />
              </p>
            ))}
          </div>
        )}
      </header>

      <div className="text-[15px] sm:text-base leading-7 text-ui-text-secondary">
        {doc.sections.map((section) => (
          <section key={section.id} id={section.id} className="scroll-mt-28 mb-10 last:mb-0">
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-ui-text mb-4">{section.heading}</h2>
            {section.blocks.map((block, index) => (
              <Block key={index} block={block} />
            ))}
          </section>
        ))}
      </div>
    </article>
  );
}
