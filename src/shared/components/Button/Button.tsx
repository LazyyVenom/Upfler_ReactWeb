import { forwardRef } from "react";
import type { ButtonHTMLAttributes, ReactNode } from "react";

export type ButtonVariant =
  | "primary"
  | "dark"
  | "outline"
  | "secondary"
  | "accent"
  | "ghost"
  | "danger";

export type ButtonSize = "xs" | "sm" | "md" | "lg";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Primary icon to render (positioned via iconPosition, default "left") */
  icon?: ReactNode;
  /** Explicit left icon */
  leftIcon?: ReactNode;
  /** Explicit right icon */
  rightIcon?: ReactNode;
  /** Position of the `icon` prop: "left" | "right" (default: "left") */
  iconPosition?: "left" | "right";
  /** Optional custom CSS classes for the icon container */
  iconClassName?: string;
  /** Square button optimized for icon-only usage */
  iconOnly?: boolean;
  /** Shows loading spinner and disables interactions */
  isLoading?: boolean;
  /** Alias for isLoading */
  loading?: boolean;
  /** Text to show during loading state */
  loadingText?: string;
  /** Highlights the button with an active indicator ring */
  isActive?: boolean;
  /** Full width 100% block button */
  fullWidth?: boolean;
  children?: ReactNode;
  className?: string;
}

const variantStyles: Record<ButtonVariant, string> = {
  primary: "bg-ui-bold text-ui-text-inverse hover:opacity-90 active:scale-[0.98]",
  dark: "bg-ui-bold text-ui-text-inverse hover:opacity-90 active:scale-[0.98]",
  outline:
    "border border-ui-border bg-ui-surface text-ui-text hover:bg-ui-hover hover:border-ui-border-bold active:scale-[0.98]",
  secondary:
    "border border-ui-border bg-ui-surface text-ui-text hover:bg-ui-hover hover:border-ui-border-bold active:scale-[0.98]",
  accent:
    "bg-ui-accent text-ui-accent-contrast hover:bg-ui-accent-hover active:scale-[0.98]",
  ghost:
    "bg-transparent text-ui-text-muted hover:text-ui-text hover:bg-ui-hover active:scale-[0.98]",
  danger:
    "bg-ui-danger text-white hover:opacity-90 active:scale-[0.98]",
};

const sizeStyles: Record<ButtonSize, string> = {
  xs: "px-2.5 py-1 text-xs rounded-lg gap-1.5",
  sm: "px-3.5 py-1.5 text-xs font-semibold rounded-xl gap-1.5",
  md: "px-4 py-2 text-sm font-semibold rounded-xl gap-2",
  lg: "px-5 py-2.5 text-base font-semibold rounded-2xl gap-2.5",
};

const iconOnlySizeStyles: Record<ButtonSize, string> = {
  xs: "p-1.5 text-xs rounded-lg",
  sm: "p-2 text-xs rounded-xl",
  md: "p-2.5 text-sm rounded-xl",
  lg: "p-3 text-base rounded-2xl",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = "primary",
      size = "md",
      icon,
      leftIcon,
      rightIcon,
      iconPosition = "left",
      iconClassName = "",
      iconOnly = false,
      isLoading = false,
      loading = false,
      loadingText,
      isActive = false,
      fullWidth = false,
      children,
      className = "",
      disabled,
      type = "button",
      ...props
    },
    ref,
  ) => {
    const isSpinnerActive = isLoading || loading;
    const isDisabled = disabled || isSpinnerActive;

    // Resolve changeable icons
    const effectiveLeftIcon =
      leftIcon ?? (iconPosition === "left" ? icon : undefined);
    const effectiveRightIcon =
      rightIcon ?? (iconPosition === "right" ? icon : undefined);

    const baseClasses =
      "inline-flex items-center justify-center font-semibold transition-all duration-150 select-none whitespace-nowrap cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none disabled:active:scale-100";
    const variantClass = variantStyles[variant] || variantStyles.primary;
    const sizeClass = iconOnly
      ? iconOnlySizeStyles[size] || iconOnlySizeStyles.md
      : sizeStyles[size] || sizeStyles.md;
    const widthClass = fullWidth ? "w-full" : "";
    const activeClass = isActive ? "ring-2 ring-ui-accent ring-offset-1" : "";

    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        className={`${baseClasses} ${variantClass} ${sizeClass} ${widthClass} ${activeClass} ${className}`.trim()}
        {...props}
      >
        {isSpinnerActive ? (
          <>
            <svg
              className={`animate-spin h-3.5 w-3.5 shrink-0 text-current ${
                children || loadingText ? "-ml-0.5 mr-1.5" : ""
              }`}
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            {(loadingText || children) && (
              <span>{loadingText || children}</span>
            )}
          </>
        ) : (
          <>
            {effectiveLeftIcon && (
              <span
                className={`shrink-0 inline-flex items-center justify-center ${iconClassName}`.trim()}
              >
                {effectiveLeftIcon}
              </span>
            )}
            {children && (
              <span className="inline-flex items-center justify-center gap-1.5">
                {children}
              </span>
            )}
            {effectiveRightIcon && (
              <span
                className={`shrink-0 inline-flex items-center justify-center ${iconClassName}`.trim()}
              >
                {effectiveRightIcon}
              </span>
            )}
          </>
        )}
      </button>
    );
  },
);

Button.displayName = "Button";

export default Button;
