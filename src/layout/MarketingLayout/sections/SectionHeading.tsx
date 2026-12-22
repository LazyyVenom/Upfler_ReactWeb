import type { ReactNode } from "react";
import Reveal from "./Reveal";

interface SectionHeadingProps {
  title: ReactNode;
  description?: string;
}

export default function SectionHeading({
  title,
  description,
}: SectionHeadingProps) {
  return (
    <Reveal className="flex flex-col gap-4 items-center text-center mx-auto max-w-2xl">
      <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-[-0.035em] leading-[1.05] text-ui-text text-balance">
        {title}
      </h2>
      {description && (
        <p className="text-base sm:text-lg text-ui-text-muted leading-relaxed max-w-xl text-balance">
          {description}
        </p>
      )}
    </Reveal>
  );
}
