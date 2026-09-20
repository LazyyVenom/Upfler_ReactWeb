import type { ReactNode, HTMLAttributes } from "react";

export type BadgeVariant =
  | "default"
  | "accent"
  | "accent-subtle"
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "bold";

export type BadgeSize = "xs" | "sm" | "md";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  size?: BadgeSize;
  pill?: boolean;
  icon?: ReactNode;
  children?: ReactNode;
  className?: string;
}

const variantStyles: Record<BadgeVariant, string> = {
  default:
    "bg-ui-surface-overlay/85 border border-ui-border/80 text-ui-text-secondary shadow-2xs",
  accent: "bg-ui-accent text-ui-accent-contrast font-semibold shadow-2xs",
  "accent-subtle":
    "bg-ui-surface-overlay/85 border border-ui-border/80 text-ui-text font-medium shadow-2xs",
  success:
    "bg-ui-surface-overlay/85 border border-ui-border/80 text-ui-text-secondary shadow-2xs",
  warning:
    "bg-ui-surface-overlay/85 border border-ui-border/80 text-ui-text-secondary shadow-2xs",
  danger:
    "bg-ui-surface-overlay/85 border border-ui-border/80 text-ui-text-secondary shadow-2xs",
  info: "bg-ui-surface-overlay/85 border border-ui-border/80 text-ui-text-secondary shadow-2xs",
  bold: "bg-ui-bold text-ui-text-inverse font-semibold shadow-2xs",
};

const sizeStyles: Record<BadgeSize, string> = {
  xs: "h-5 px-2 text-[10px] font-medium gap-1.5 tracking-tight",
  sm: "h-6 px-2.5 text-[11px] font-medium gap-1.5 tracking-tight",
  md: "h-7 px-3 text-xs font-semibold gap-2",
};

export function Badge({
  variant = "default",
  size = "sm",
  pill = false,
  icon,
  children,
  className = "",
  ...props
}: BadgeProps) {
  const radiusClass = pill
    ? "rounded-full"
    : size === "md"
    ? "rounded-lg"
    : "rounded-md";

  return (
    <span
      className={`inline-flex items-center justify-center leading-none select-none shrink-0 whitespace-nowrap transition-all duration-150 ${radiusClass} ${sizeStyles[size]} ${variantStyles[variant]} ${className}`}
      {...props}
    >
      {icon && (
        <span className="shrink-0 inline-flex items-center justify-center opacity-90">
          {icon}
        </span>
      )}
      <span>{children}</span>
    </span>
  );
}

export default Badge;
