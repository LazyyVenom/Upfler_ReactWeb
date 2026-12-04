import React, { useEffect, useRef } from "react";

export const HeroBackground: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      el.style.setProperty("--mouse-x", `${e.clientX - rect.left}px`);
      el.style.setProperty("--mouse-y", `${e.clientY - rect.top}px`);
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
        ["--mouse-x" as string]: "50%",
        ["--mouse-y" as string]: "36%",
      }}
      className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none z-0 select-none text-ui-text"
    >
      <svg
        className="absolute inset-0 w-full h-full"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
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

      <div
        style={{
          clipPath: "circle(clamp(140px, 28vw, 240px) at var(--mouse-x) var(--mouse-y))",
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
