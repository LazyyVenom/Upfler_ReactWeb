import React, { type ReactNode, forwardRef } from "react";
import { Link } from "react-router-dom";

export type CardItemVariant = "default" | "completed" | "highlighted";
export type CardItemSize = "sm" | "md" | "lg";

export interface CardItemProps {
  children: ReactNode;
  variant?: CardItemVariant;
  size?: CardItemSize;
  to?: string;
  onClick?: (e: React.MouseEvent) => void;
  as?: "div" | "li" | "button";
  className?: string;
  title?: string;
  id?: string;
}

const SIZE_CLASSES: Record<CardItemSize, string> = {
  sm: "px-2.5 py-1.5",
  md: "px-3 py-2",
  lg: "px-3.5 py-2.5",
};

export const CardItem = forwardRef<HTMLElement, CardItemProps>(
  (
    {
      children,
      variant = "default",
      size = "md",
      to,
      onClick,
      as,
      className = "",
      title,
      id,
    },
    ref,
  ) => {
    let variantClasses =
      "border-ui-border/70 bg-ui-surface/60 hover:bg-ui-hover/60 hover:border-ui-border-bold";

    if (variant === "completed") {
      variantClasses = "border-ui-border/60 bg-ui-surface/40 hover:border-ui-border-bold";
    } else if (variant === "highlighted") {
      variantClasses = "border-ui-accent/35 bg-ui-accent/[0.03] hover:border-ui-accent/50";
    }

    const baseClasses = `w-full rounded-xl border transition-all duration-200 group shadow-2xs ${SIZE_CLASSES[size]} ${variantClasses} ${className}`;

    if (to) {
      return (
        <Link
          to={to}
          ref={ref as React.Ref<HTMLAnchorElement>}
          className={`${baseClasses} block cursor-pointer`}
          title={title}
          id={id}
          onClick={onClick}
        >
          {children}
        </Link>
      );
    }

    if (as === "button") {
      return (
        <button
          type="button"
          ref={ref as React.Ref<HTMLButtonElement>}
          onClick={onClick}
          className={`${baseClasses} text-left cursor-pointer`}
          title={title}
          id={id}
        >
          {children}
        </button>
      );
    }

    if (as === "li") {
      return (
        <li
          ref={ref as React.Ref<HTMLLIElement>}
          className={baseClasses}
          title={title}
          id={id}
          onClick={onClick}
        >
          {children}
        </li>
      );
    }

    return (
      <div
        ref={ref as React.Ref<HTMLDivElement>}
        className={`${baseClasses} ${onClick ? "text-left cursor-pointer" : ""}`}
        title={title}
        id={id}
        onClick={onClick}
      >
        {children}
      </div>
    );
  },
);

CardItem.displayName = "CardItem";
export default CardItem;
