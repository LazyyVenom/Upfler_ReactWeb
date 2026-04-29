import type { ButtonHTMLAttributes, ReactNode } from "react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
  className?: string;
  isActive?: boolean;
};

export function DarkButton({
  children,
  className = "",
  isActive = false,
  ...props
}: ButtonProps) {
  const activeStyles = isActive
    ? "text-ui-text-inverse bg-ui-accent hover:bg-ui-accent-bold"
    : "text-ui-text-inverse bg-ui-bold hover:bg-ui-accent-bold";

  return (
    <button
      className={`px-4 py-1.5 text-sm font-medium rounded-xl
        ${activeStyles}
        transition disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function OutlineButton({
  children,
  className = "",
  ...props
}: ButtonProps) {
  return (
    <button
      className={`px-4 py-1.5 text-sm font-medium rounded-xl
        border border-ui-border-bold
        hover:bg-ui-hover
        transition disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
