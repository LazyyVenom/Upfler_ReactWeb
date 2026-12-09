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

const BLEED_CLASS = "-mx-4 px-4 sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0";

export function UnderlineTabs<T extends string = string>({
  tabs,
  activeKey,
  onChange,
  className = "",
  size = "md",
  bleed = false,
}: UnderlineTabsProps<T>) {
  const isSmall = size === "sm";

  return (
    <div className={`flex gap-1 border-b border-ui-border overflow-x-auto ${bleed ? BLEED_CLASS : ""} ${className}`}>
      {tabs.map((tab) => {
        const isActive = activeKey === tab.key;
        return (
          <button
            key={tab.key}
            type="button"
            onClick={() => onChange(tab.key)}
            className={`flex items-center gap-1.5 whitespace-nowrap transition-colors border-b-2 cursor-pointer ${
              isSmall
                ? "px-2.5 py-1.5 text-xs"
                : "px-3.5 py-2 text-sm font-medium"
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
  );
}

export default UnderlineTabs;
