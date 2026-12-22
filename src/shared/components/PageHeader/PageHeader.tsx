import React from "react";

interface PageHeaderProps {
  title: string;
  actions?: React.ReactNode;
  className?: string;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  actions,
  className = "",
}) => {
  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-3 lg:border-b lg:border-ui-border lg:pb-3 w-full ${className}`}
    >
      <h1 className="min-w-0 text-2xl lg:text-xl font-bold tracking-tight lg:tracking-normal text-ui-text-heading truncate">
        {title}
      </h1>
      {actions && (
        <div className="flex items-center gap-2 shrink-0">{actions}</div>
      )}
    </div>
  );
};

export default PageHeader;
