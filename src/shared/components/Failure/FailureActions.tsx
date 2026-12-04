import { Link } from "react-router-dom";
import type { ButtonSize } from "@/shared/components/Button";

export interface FailureAction {
  label: string;
  to?: string;
  href?: string;
  onClick?: () => void;
  primary?: boolean;
}

const SIZE: Record<"sm" | "md", string> = {
  sm: "px-3.5 py-1.5 text-xs rounded-xl",
  md: "px-5 py-2.5 text-sm rounded-xl",
};

const TONE = {
  primary: "bg-ui-bold text-ui-text-inverse hover:opacity-90",
  secondary:
    "border border-ui-border bg-ui-surface text-ui-text hover:bg-ui-hover hover:border-ui-border-bold",
};

export function FailureActions({
  actions,
  size = "md",
}: {
  actions: FailureAction[];
  size?: Extract<ButtonSize, "sm" | "md">;
}) {
  if (actions.length === 0) return null;
  return (
    <div className="flex flex-wrap items-center justify-center gap-2.5">
      {actions.map((action) => {
        const className = `inline-flex items-center justify-center font-semibold transition-all active:scale-[0.98] cursor-pointer ${SIZE[size]} ${action.primary ? TONE.primary : TONE.secondary}`;
        if (action.to) {
          return (
            <Link key={action.label} to={action.to} className={className}>
              {action.label}
            </Link>
          );
        }
        if (action.href) {
          return (
            <a key={action.label} href={action.href} className={className}>
              {action.label}
            </a>
          );
        }
        return (
          <button key={action.label} type="button" onClick={action.onClick} className={className}>
            {action.label}
          </button>
        );
      })}
    </div>
  );
}
