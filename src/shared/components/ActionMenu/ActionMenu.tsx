import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { FaEllipsisH } from "react-icons/fa";

export interface ActionMenuItem {
  key: string;
  label: string;
  icon?: ReactNode;
  danger?: boolean;
  onSelect: () => void;
}

interface ActionMenuProps {
  items: ActionMenuItem[];
  label?: string;
  variant?: "plain" | "outline";
  className?: string;
  align?: "left" | "right";
  triggerSize?: string;
}

function ActionMenu({
  items,
  label = "More actions",
  variant = "plain",
  className = "",
  align = "right",
  triggerSize = "size-10 lg:size-auto lg:p-1.5",
}: ActionMenuProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<CSSProperties>({ visibility: "hidden" });

  useLayoutEffect(() => {
    if (!open) return;
    const place = () => {
      const trigger = triggerRef.current?.getBoundingClientRect();
      const menu = menuRef.current;
      if (!trigger || !menu) return;
      const gap = 6;
      const height = menu.offsetHeight;
      const width = menu.offsetWidth;
      const below = window.innerHeight - trigger.bottom;
      const top = below < height + gap && trigger.top > height + gap ? trigger.top - height - gap : trigger.bottom + gap;
      const rawLeft = align === "left" ? trigger.left : trigger.right - width;
      const left = Math.min(Math.max(8, rawLeft), window.innerWidth - width - 8);
      setPosition({ top, left });
    };
    place();
    const close = () => setOpen(false);
    window.addEventListener("resize", close);
    window.addEventListener("scroll", close, true);
    return () => {
      window.removeEventListener("resize", close);
      window.removeEventListener("scroll", close, true);
      setPosition({ visibility: "hidden" });
    };
  }, [open, align]);

  useEffect(() => {
    if (!open) return;
    const handlePointer = (event: MouseEvent) => {
      const target = event.target as Node;
      if (!containerRef.current?.contains(target) && !menuRef.current?.contains(target)) setOpen(false);
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", handlePointer);
    document.addEventListener("keydown", handleKey);
    menuRef.current
      ?.querySelector<HTMLButtonElement>('[role="menuitem"]')
      ?.focus({ preventScroll: true });
    return () => {
      document.removeEventListener("mousedown", handlePointer);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  const triggerStyle =
    variant === "outline"
      ? `${triggerSize} flex items-center justify-center rounded-full lg:rounded-lg border border-ui-border bg-ui-surface hover:border-ui-border-bold`
      : `${triggerSize} flex items-center justify-center rounded-full lg:rounded-lg`;

  return (
    <div ref={containerRef} className={`relative inline-flex ${className}`}>
      <button
        ref={triggerRef}
        type="button"
        aria-label={label}
        title={label}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={`${triggerStyle} text-ui-text-muted hover:text-ui-text hover:bg-ui-hover transition-colors cursor-pointer`}
      >
        <FaEllipsisH size={11} />
      </button>
      {open && createPortal(
        <div
          ref={menuRef}
          role="menu"
          style={position}
          className="fixed z-50 min-w-44 rounded-xl border border-ui-border bg-ui-surface shadow-2xl p-1 flex flex-col gap-0.5"
        >
          {items.map((item) => (
            <button
              key={item.key}
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                item.onSelect();
              }}
              className={`w-full px-3 py-2.5 lg:py-1.5 rounded-lg text-left text-sm lg:text-xs xl:text-sm flex items-center gap-2 transition-colors cursor-pointer select-none hover:bg-ui-hover focus:outline-hidden focus:bg-ui-hover ${
                item.danger ? "text-ui-danger" : "text-ui-text"
              }`}
            >
              {item.icon && <span className="shrink-0">{item.icon}</span>}
              <span className="truncate">{item.label}</span>
            </button>
          ))}
        </div>,
        document.body,
      )}
    </div>
  );
}

export default ActionMenu;
