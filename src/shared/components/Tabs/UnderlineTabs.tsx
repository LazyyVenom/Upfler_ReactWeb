import { useCallback, useEffect, useRef, useState } from "react";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";

export interface TabItem<T extends string = string> {
  key: T;
  label: string;
  count?: number;
}

export interface UnderlineTabsProps<T extends string = string> {
  tabs: TabItem<T>[];
  activeKey: T;
  onChange: (key: T) => void;
  className?: string;
  size?: "sm" | "md";
  bleed?: boolean;
}

const BLEED_CLASS = "-mx-4 sm:-mx-6 lg:mx-0";
const BLEED_INNER_CLASS = "px-4 sm:px-6 lg:px-0";

function fadeMask(left: boolean, right: boolean): string {
  if (left && right) return "[mask-image:linear-gradient(to_right,transparent,black_48px,black_calc(100%-48px),transparent)]";
  if (right) return "[mask-image:linear-gradient(to_right,black_calc(100%-48px),transparent)]";
  if (left) return "[mask-image:linear-gradient(to_right,transparent,black_48px)]";
  return "";
}

const ARROW_CLASS =
  "absolute top-1/2 -translate-y-1/2 z-10 flex items-center justify-center w-7 h-7 rounded-full border border-ui-border bg-ui-surface-raised text-ui-text-muted shadow-md hover:text-ui-text cursor-pointer pointer-coarse:after:absolute pointer-coarse:after:content-[''] pointer-coarse:after:-inset-2";

export function UnderlineTabs<T extends string = string>({
  tabs,
  activeKey,
  onChange,
  className = "",
  size = "md",
  bleed = false,
}: UnderlineTabsProps<T>) {
  const isSmall = size === "sm";
  const scrollRef = useRef<HTMLDivElement>(null);
  const [overflow, setOverflow] = useState({ left: false, right: false });

  const measure = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const left = el.scrollLeft > 1;
    const right = el.scrollLeft + el.clientWidth < el.scrollWidth - 1;
    setOverflow((prev) => (prev.left === left && prev.right === right ? prev : { left, right }));
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    measure();
    el.addEventListener("scroll", measure, { passive: true });
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
    observer?.observe(el);
    return () => {
      el.removeEventListener("scroll", measure);
      observer?.disconnect();
    };
  }, [measure, tabs.length]);

  useEffect(() => {
    const el = scrollRef.current;
    const active = el?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (!el || !active) return;
    const start = active.offsetLeft;
    const end = start + active.offsetWidth;
    if (start < el.scrollLeft) {
      el.scrollTo({ left: Math.max(0, start - 24), behavior: "smooth" });
    } else if (end > el.scrollLeft + el.clientWidth) {
      el.scrollTo({ left: end - el.clientWidth + 24, behavior: "smooth" });
    }
  }, [activeKey]);

  const scrollBy = (direction: 1 | -1) => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollBy({ left: direction * el.clientWidth * 0.6, behavior: "smooth" });
  };

  return (
    <div className={`relative border-b border-ui-border ${bleed ? BLEED_CLASS : ""} ${className}`}>
      <div
        ref={scrollRef}
        role="tablist"
        className={`relative flex gap-0.5 sm:gap-1 overflow-x-auto ${bleed ? BLEED_INNER_CLASS : ""} ${fadeMask(overflow.left, overflow.right)}`}
      >
        {tabs.map((tab) => {
          const isActive = activeKey === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onChange(tab.key)}
              className={`shrink-0 flex items-center gap-1.5 whitespace-nowrap transition-colors border-b-2 cursor-pointer max-sm:min-h-11 ${
                isSmall
                  ? "px-2 sm:px-2.5 py-1.5 text-xs"
                  : "px-2.5 sm:px-3.5 py-2 text-sm font-medium"
              } ${
                isActive
                  ? "border-ui-bold text-ui-text font-semibold"
                  : "border-transparent text-ui-text-muted hover:text-ui-text font-medium"
              }`}
            >
              <span>{tab.label}</span>
              {typeof tab.count === "number" && (
                <span
                  className={`text-[11px] leading-none px-1.5 py-0.5 rounded-full font-semibold border transition-colors tabular-nums ${
                    isActive
                      ? "bg-ui-accent/15 border-ui-accent/30 text-ui-accent"
                      : "bg-ui-surface-overlay/60 border-ui-border/70 text-ui-text-muted"
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>
      {overflow.left && (
        <button
          type="button"
          aria-label="Scroll tabs left"
          onClick={() => scrollBy(-1)}
          className={`${ARROW_CLASS} left-1`}
        >
          <FaChevronLeft size={10} />
        </button>
      )}
      {overflow.right && (
        <button
          type="button"
          aria-label="Scroll tabs right"
          onClick={() => scrollBy(1)}
          className={`${ARROW_CLASS} right-1`}
        >
          <FaChevronRight size={10} />
        </button>
      )}
    </div>
  );
}

export default UnderlineTabs;
