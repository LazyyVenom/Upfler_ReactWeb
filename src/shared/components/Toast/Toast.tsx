import type { ReactNode } from "react";

interface ToastProps {
  icon?: ReactNode;
  text: string;
}

export function Toast({ icon, text }: ToastProps) {
  return (
    <div className="flex items-center gap-2 rounded-xl border border-ui-border bg-ui-surface-overlay px-3 py-2 text-xs font-medium text-ui-text shadow-2xs">
      {icon && <span className="shrink-0 text-ui-text-muted">{icon}</span>}
      <span className="tabular-nums">{text}</span>
    </div>
  );
}
