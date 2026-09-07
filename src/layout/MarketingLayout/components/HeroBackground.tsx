import React, { useEffect, useRef } from "react";

export const HeroBackground: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      if (!containerRef.current) return;
      containerRef.current.style.setProperty("--mouse-x", `${e.clientX}px`);
      containerRef.current.style.setProperty("--mouse-y", `${e.clientY}px`);
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      style={{
        ["--mouse-x" as string]: "50vw",
        ["--mouse-y" as string]: "50vh",
      }}
      className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none z-0 select-none text-ui-text"
    >
      {/* ─── 1. Ambient Technical Grid ─── */}
      <svg
        className="absolute inset-0 w-full h-full"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Base Grid: Distinct, crisp monochrome lines & intersection dots visible at all times */}
          <pattern
            id="hero-tech-grid-base"
            width="40"
            height="40"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 40 0 L 0 0 0 40"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.75"
              strokeOpacity="0.14"
            />
            <circle
              cx="0"
              cy="0"
              r="1"
              fill="currentColor"
              fillOpacity="0.25"
            />
          </pattern>

          {/* Mouse Spotlight Grid: Illuminated nodes and lines around cursor */}
          <pattern
            id="hero-tech-grid-spotlight"
            width="40"
            height="40"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 40 0 L 0 0 0 40"
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
              strokeOpacity="0.32"
            />
            <circle
              cx="0"
              cy="0"
              r="1.4"
              fill="currentColor"
              fillOpacity="0.55"
            />
          </pattern>
        </defs>

        <rect width="100%" height="100%" fill="url(#hero-tech-grid-base)" />
      </svg>

      {/* ─── 2. Soft Ambient Luminescence Following Cursor ─── */}
      <div
        style={{
          background: `radial-gradient(340px circle at var(--mouse-x) var(--mouse-y), currentColor, transparent 75%)`,
        }}
        className="absolute inset-0 w-full h-full opacity-[0.055]"
      />

      {/* ─── 3. Interactive Spotlight Follower (Reveals brightened grid around cursor) ─── */}
      <div
        style={{
          maskImage: `radial-gradient(340px circle at var(--mouse-x) var(--mouse-y), black 0%, transparent 75%)`,
          WebkitMaskImage: `radial-gradient(340px circle at var(--mouse-x) var(--mouse-y), black 0%, transparent 75%)`,
        }}
        className="absolute inset-0 w-full h-full"
      >
        <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <rect
            width="100%"
            height="100%"
            fill="url(#hero-tech-grid-spotlight)"
          />
        </svg>
      </div>
    </div>
  );
};

export default HeroBackground;

