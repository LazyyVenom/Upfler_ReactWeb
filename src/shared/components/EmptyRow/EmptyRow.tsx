import type { ReactNode } from "react";

interface EmptyRowProps {
  icon: ReactNode;
  text: ReactNode;
  action?: ReactNode;
}

export function EmptyRow({ icon, text, action }: EmptyRowProps) {
  return (
    <div className="w-full flex items-center justify-between gap-3 py-2 lg:px-3 lg:rounded-xl lg:border lg:border-ui-border/70 lg:bg-ui-surface/60">
      <div className="flex items-center gap-2.5 min-w-0 text-sm lg:text-xs text-ui-text-muted">
        <span className="shrink-0 text-ui-text-faded lg:text-ui-accent">{icon}</span>
        <span className="truncate">{text}</span>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export default EmptyRow;
