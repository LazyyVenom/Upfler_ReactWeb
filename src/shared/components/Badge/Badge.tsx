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
  default: "bg-ui-surface border border-ui-border text-ui-text-muted",
  accent: "bg-ui-accent text-ui-accent-contrast",
  "accent-subtle": "bg-ui-accent/10 border border-ui-accent/20 text-ui-accent",
  success: "bg-ui-success/10 border border-ui-success/20 text-ui-success",
  warning: "bg-ui-warning/10 border border-ui-warning/20 text-ui-warning",
  danger: "bg-ui-danger/10 border border-ui-danger/20 text-ui-danger",
  info: "bg-ui-info/10 border border-ui-info/20 text-ui-info",
  bold: "bg-ui-bold text-ui-text-inverse",
};

const sizeStyles: Record<BadgeSize, string> = {
  xs: "text-[9px] px-1.5 py-0.2 gap-1",
  sm: "text-[10px] px-2 py-0.5 gap-1 font-semibold",
  md: "text-xs px-2.5 py-1 gap-1.5 font-semibold",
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
      className={`inline-flex items-center leading-none select-none shrink-0 ${radiusClass} ${sizeStyles[size]} ${variantStyles[variant]} ${className}`}
      {...props}
    >
      {icon && <span className="shrink-0">{icon}</span>}
      {children}
    </span>
  );
}

export default Badge;
