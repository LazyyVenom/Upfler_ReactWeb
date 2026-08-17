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
}

export function UnderlineTabs<T extends string = string>({
  tabs,
  activeKey,
  onChange,
  className = "",
}: UnderlineTabsProps<T>) {
  return (
    <div className={`flex gap-1 border-b border-ui-border ${className}`}>
      {tabs.map((tab) => {
        const isActive = activeKey === tab.key;
        return (
          <button
            key={tab.key}
            type="button"
            onClick={() => onChange(tab.key)}
            className={`flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium transition-colors border-b-2 cursor-pointer ${
              isActive
                ? "border-ui-bold text-ui-text font-semibold"
                : "border-transparent text-ui-text-muted hover:text-ui-text"
            }`}
          >
            <span>{tab.label}</span>
            {typeof tab.count === "number" && (
              <span
                className={`text-xs leading-none px-2 py-0.5 rounded-full font-semibold border transition-colors ${
                  isActive
                    ? "bg-ui-bold border-ui-bold text-ui-text-inverse"
                    : "bg-ui-surface border-ui-border text-ui-text-muted"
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
