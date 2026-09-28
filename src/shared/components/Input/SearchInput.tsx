import { FaSearch } from "react-icons/fa";
import React from "react";

export interface SearchInputProps {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  className?: string;
  size?: "sm" | "md";
}

function SearchInput({
  value,
  onChange,
  placeholder = "Search...",
  className = "",
  size = "md",
}: SearchInputProps) {
  const isSm = size === "sm";

  return (
    <div
      className={`flex w-full items-center ${
        isSm ? "" : "mb-3"
      } ${className}`}
    >
      <div className="relative w-full">
        <div
          className={`absolute inset-y-0 left-0 flex items-center pointer-events-none ${
            isSm ? "pl-2.5" : "pl-3"
          }`}
        >
          <FaSearch
            className={`${isSm ? "w-3 h-3" : "w-3.5 h-3.5"} text-ui-text-muted`}
          />
        </div>
        <input
          className={`block w-full border border-ui-border bg-ui-surface-inset text-ui-text placeholder-ui-text-muted focus:border-ui-accent focus:outline-hidden transition-colors ${
            isSm
              ? "rounded-lg py-1.5 pl-8 pr-2.5 text-xs"
              : "rounded-xl py-2.5 pl-9.5 pr-3 text-sm"
          }`}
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
