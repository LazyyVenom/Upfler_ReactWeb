import {
  useCallback,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type InputHTMLAttributes,
  type KeyboardEvent,
} from "react";
import { createPortal } from "react-dom";
import { filterSuggestions } from "./filterSuggestions";

const MENU_GAP = 6;
const MENU_ROOM = 240;

type NativeInputProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "value" | "onChange" | "type" | "role"
>;

export interface ComboboxInputProps extends NativeInputProps {
  value: string;
  onChange: (value: string) => void;
  suggestions: string[];
}

function ComboboxInput({
  value,
  onChange,
  suggestions,
  onKeyDown,
  onBlur,
  onFocus,
  className = "",
  ...inputProps
}: ComboboxInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);
  const listId = useId();
  const [expanded, setExpanded] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const items = useMemo(() => filterSuggestions(suggestions, value), [suggestions, value]);
  const open = expanded && items.length > 0;
  const active = open && activeIndex >= 0 && activeIndex < items.length ? activeIndex : -1;
  const optionId = (index: number) => `${listId}-${index}`;

  const place = useCallback(() => {
    const el = inputRef.current;
    const menu = menuRef.current;
    if (!el || !menu) return;
    const rect = el.getBoundingClientRect();
    const below = window.innerHeight - rect.bottom;
    const needed = Math.min(menu.scrollHeight, MENU_ROOM) + MENU_GAP;
    const above = below < needed && rect.top > below;
    menu.style.left = `${rect.left}px`;
    menu.style.width = `${rect.width}px`;
    menu.style.top = above ? "" : `${rect.bottom + MENU_GAP}px`;
    menu.style.bottom = above ? `${window.innerHeight - rect.top + MENU_GAP}px` : "";
  }, []);

  useLayoutEffect(() => {
    if (!open) return;
    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [open, place]);

  useLayoutEffect(() => {
    if (active < 0) return;
    document.getElementById(optionId(active))?.scrollIntoView({ block: "nearest" });
  });

  const choose = (item: string) => {
    onChange(item);
    setExpanded(false);
    setActiveIndex(-1);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      if (items.length === 0) return;
      e.preventDefault();
      if (!open) {
        setExpanded(true);
        setActiveIndex(e.key === "ArrowDown" ? 0 : items.length - 1);
        return;
      }
      const step = e.key === "ArrowDown" ? 1 : -1;
      setActiveIndex((i) => {
        const base = i < 0 ? (step === 1 ? -1 : items.length) : i;
        return (base + step + items.length) % items.length;
      });
      return;
    }
    if (open && e.key === "Enter" && active >= 0) {
      e.preventDefault();
      e.stopPropagation();
      choose(items[active]);
      return;
    }
    if (open && e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      setExpanded(false);
      setActiveIndex(-1);
      return;
    }
    onKeyDown?.(e);
  };

  return (
    <>
      <input
        {...inputProps}
        ref={inputRef}
        type="text"
        value={value}
        autoComplete="off"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-activedescendant={active >= 0 ? optionId(active) : undefined}
        className={className}
        onChange={(e) => {
          onChange(e.target.value);
          setExpanded(true);
          setActiveIndex(-1);
        }}
        onFocus={(e) => {
          setExpanded(true);
          onFocus?.(e);
        }}
        onClick={() => setExpanded(true)}
        onKeyDown={handleKeyDown}
        onBlur={(e) => {
          setExpanded(false);
          setActiveIndex(-1);
          onBlur?.(e);
        }}
      />
      {open &&
        createPortal(
          <ul
            ref={menuRef}
            id={listId}
            role="listbox"
            className="fixed z-60 max-h-60 overflow-y-auto p-1 rounded-xl border border-ui-border bg-ui-surface shadow-2xl flex flex-col gap-0.5"
          >
            {items.map((item, index) => (
              <li
                key={item}
                id={optionId(index)}
                role="option"
                aria-selected={index === active}
                onMouseDown={(e) => {
                  e.preventDefault();
                  choose(item);
                }}
                onMouseEnter={() => setActiveIndex(index)}
                className={`flex items-center shrink-0 h-11 lg:h-9 px-3 rounded-lg text-sm lg:text-xs text-ui-text cursor-pointer select-none transition-colors ${
                  index === active ? "bg-ui-hover" : ""
                }`}
              >
                <span className="truncate">{item}</span>
              </li>
            ))}
          </ul>,
          document.body,
        )}
    </>
  );
}

export default ComboboxInput;
