import React from "react";
import type { PetQuote } from "../types/pet";

interface PetQuoteBubbleProps {
  quote: PetQuote | null;
  compact?: boolean;
}

export const PetQuoteBubble: React.FC<PetQuoteBubbleProps> = ({
  quote,
  compact = false,
}) => {
  if (!quote) return null;
  return (
    <figure
      className={`relative w-full rounded-2xl border border-ui-border bg-ui-surface-inset text-left ${
        compact ? "px-3 py-2" : "px-4 py-3"
      }`}
    >
      <blockquote
        className={`${compact ? "text-[11px]" : "text-xs"} text-ui-text leading-relaxed italic`}
      >
        {quote.text}
      </blockquote>
      {quote.author && (
        <figcaption
          className={`mt-1 ${compact ? "text-[10px]" : "text-[11px]"} font-medium text-ui-text-muted`}
        >
          {`— ${quote.author}`}
        </figcaption>
      )}
    </figure>
  );
};
