import React from "react";
import { FiSearch, FiX } from "react-icons/fi";

interface BlogSearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export const BlogSearchBar: React.FC<BlogSearchBarProps> = ({
  value,
  onChange,
  placeholder = "Search articles by title, topic, or keyword...",
}) => {
  return (
    <div className="relative w-full">
      <FiSearch
        size={15}
        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ui-text-muted"
      />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full pl-9 pr-9 py-2 rounded-xl border border-ui-border bg-ui-surface text-xs sm:text-sm text-ui-text placeholder:text-ui-text-faded focus:outline-hidden focus:border-ui-border-bold transition-colors"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-ui-text-muted hover:text-ui-text transition-colors rounded-full"
          aria-label="Clear search"
        >
          <FiX size={13} />
        </button>
      )}
    </div>
  );
};
