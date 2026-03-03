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
    ? "text-white dark:text-white bg-zinc-800 hover:bg-zinc-600 dark:bg-zinc-400 dark:hover:bg-zinc-500"
    : "text-white dark:text-black bg-zinc-600 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-zinc-300";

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
        border border-zinc-300 dark:border-zinc-600
        hover:bg-zinc-100 dark:hover:bg-zinc-700
        transition disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
