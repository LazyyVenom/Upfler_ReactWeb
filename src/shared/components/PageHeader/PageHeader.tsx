import React from "react";

interface PageHeaderProps {
  title: string;
  badge?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  badge,
  actions,
  className = "",
}) => {
  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-3 border-b border-ui-border pb-3 w-full ${className}`}
    >
      <div className="flex items-center gap-2 min-w-0">
        <h1 className="text-lg sm:text-xl font-bold text-ui-text-heading truncate">
          {title}
        </h1>
        {badge}
      </div>
      {actions && (
        <div className="flex items-center gap-2 shrink-0">{actions}</div>
      )}
    </div>
  );
};

export default PageHeader;
