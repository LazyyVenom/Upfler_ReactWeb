import { useState, useRef, useEffect, type ReactNode } from "react";
import { FaChevronDown, FaCheck } from "react-icons/fa";

export interface DropdownOption<T extends string | number = string> {
  value: T;
  label: string;
  icon?: ReactNode;
  description?: string;
  disabled?: boolean;
}

export interface DropdownProps<T extends string | number = string> {
  options: DropdownOption<T>[];
  value: T;
  onChange: (value: T) => void;
  placeholder?: string;
  icon?: ReactNode;
  className?: string;
  size?: "sm" | "md";
  disabled?: boolean;
  align?: "left" | "right";
}

function Dropdown<T extends string | number = string>({
  options,
  value,
  onChange,
  placeholder = "Select an option",
  icon,
  className = "",
  size = "md",
  disabled = false,
  align = "left",
}: DropdownProps<T>) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find((opt) => opt.value === value);

  // Close on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleKeyDown);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const sizeClasses =
    size === "sm"
      ? "px-2.5 py-1.5 text-xs rounded-xl"
      : "px-3.5 py-2 text-sm rounded-xl";

  return (
    <div
      ref={containerRef}
      className={`relative inline-block text-left ${className}`}
    >
      {/* Trigger Button */}
      <button
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setIsOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        className={`w-full flex items-center justify-between gap-2.5 bg-ui-surface border transition-all cursor-pointer shadow-xs select-none ${sizeClasses} ${
          isOpen
            ? "border-ui-accent ring-2 ring-ui-accent/20 text-ui-text"
            : "border-ui-border hover:border-ui-border-bold text-ui-text"
        } ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
      >
        <div className="flex items-center gap-2 min-w-0 truncate">
          {icon && <span className="text-ui-accent shrink-0">{icon}</span>}
          {selectedOption?.icon && (
            <span className="shrink-0">{selectedOption.icon}</span>
          )}
          <span className="truncate font-medium">
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </div>

        <FaChevronDown
          className={`text-ui-text-muted transition-transform duration-200 shrink-0 ${
            size === "sm" ? "text-[10px]" : "text-xs"
          } ${isOpen ? "rotate-180 text-ui-accent" : ""}`}
        />
      </button>

      {/* Dropdown Menu Popover */}
      {isOpen && (
        <ul
          role="listbox"
          className={`absolute z-50 mt-1.5 min-w-full max-h-60 overflow-y-auto rounded-xl border border-ui-border bg-ui-surface/95 backdrop-blur-md shadow-2xl p-1 flex flex-col gap-0.5 focus:outline-hidden ${
            align === "right" ? "right-0" : "left-0"
          }`}
        >
          {options.map((opt) => {
            const isSelected = opt.value === value;

            return (
              <li
                key={String(opt.value)}
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  if (!opt.disabled) {
                    onChange(opt.value);
                    setIsOpen(false);
                  }
                }}
                className={`px-3 py-1.5 rounded-lg text-left text-xs sm:text-sm flex items-center justify-between gap-2 transition-colors cursor-pointer select-none ${
                  isSelected
                    ? "bg-ui-accent/12 text-ui-accent font-semibold"
                    : "text-ui-text hover:bg-ui-hover hover:text-ui-text"
                } ${opt.disabled ? "opacity-40 cursor-not-allowed" : ""}`}
              >
                <div className="flex items-center gap-2 min-w-0 truncate">
                  {opt.icon && <span className="shrink-0">{opt.icon}</span>}
                  <span className="truncate">{opt.label}</span>
                </div>

                {isSelected && (
                  <FaCheck className="text-ui-accent text-xs shrink-0" />
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export default Dropdown;
