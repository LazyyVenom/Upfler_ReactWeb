import type { ReactNode } from "react";
import Reveal from "./Reveal";

interface SectionHeadingProps {
  eyebrow: string;
  title: ReactNode;
  description?: string;
  align?: "center" | "left";
}

export default function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
}: SectionHeadingProps) {
  const centered = align === "center";
  return (
    <Reveal
      className={`flex flex-col gap-4 ${centered ? "items-center text-center mx-auto max-w-2xl" : "items-start text-left"}`}
    >
      <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ui-text-muted">
        {eyebrow}
      </span>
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
