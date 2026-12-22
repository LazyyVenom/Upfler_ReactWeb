import React from "react";

export interface SegmentedToggleOption<T extends string = string> {
  key: T;
  label: React.ReactNode;
  icon?: React.ReactNode;
}

export interface SegmentedToggleProps<T extends string = string> {
  options: SegmentedToggleOption<T>[];
  activeKey: T;
  onChange: (key: T) => void;
  size?: "sm" | "md";
  className?: string;
  ariaLabel?: string;
}

export function SegmentedToggle<T extends string = string>({
  options,
  activeKey,
  onChange,
  size = "md",
  className = "",
  ariaLabel,
}: SegmentedToggleProps<T>) {
  const isSmall = size === "sm";

  return (
    <div
      className={`inline-flex items-center gap-1 p-1 rounded-xl bg-ui-surface-raised border border-ui-border max-w-full overflow-x-auto ${className}`}
      role="tablist"
      aria-label={ariaLabel}
    >
      {options.map((option) => {
        const isActive = activeKey === option.key;
        return (
          <button
            key={option.key}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(option.key)}
            className={`flex items-center gap-1.5 font-semibold rounded-lg transition-all cursor-pointer select-none ${
              isSmall ? "px-2.5 py-1 max-sm:min-h-9 text-xs" : "px-3.5 py-1.5 max-sm:min-h-10 text-xs"
            } ${
              isActive
                ? "bg-ui-bold text-ui-text-inverse shadow-xs"
                : "text-ui-text-muted hover:text-ui-text"
            }`}
          >
            {option.icon && (
              <span
                className={`shrink-0 flex items-center justify-center ${
                  isActive ? "text-ui-text-inverse" : "text-ui-text-muted"
                }`}
              >
                {option.icon}
              </span>
            )}
            <span className="flex items-center gap-1.5">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export default SegmentedToggle;
