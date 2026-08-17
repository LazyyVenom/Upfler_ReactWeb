import { FaSearch } from "react-icons/fa";
import React from "react";

interface SearchInputProps {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  className?: string;
}

function SearchInput({
  value,
  onChange,
  placeholder = "Search...",
  className = "",
}: SearchInputProps) {
  return (
    <div className={`flex w-full mb-3 items-center ${className}`}>
      <div className="relative w-full">
        <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
          <FaSearch className="w-3.5 h-3.5 text-ui-text-muted" />
        </div>
        <input
          className="block w-full rounded-xl border border-ui-border bg-ui-surface-inset py-2.5 pl-9.5 pr-3 text-sm text-ui-text placeholder-ui-text-muted focus:border-ui-accent focus:outline-hidden transition-colors"
          type="text"
          value={value}
          onChange={onChange}
          placeholder={placeholder}
        />
      </div>
    </div>
  );
}

export default SearchInput;
