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
  placeholder = "Search",
  className = "",
}: SearchInputProps) {
  return (
    <div
      className={`flex w-full mb-2 items-center justify-center ${className}`}
    >
      <div className="relative">
        <div className="absolute inset-y-0 left-1 flex items-center pl-3 pointer-events-none">
          <FaSearch className="w-4 h-4 text-ui-text-faded" />
        </div>
        <input
          className="block w-full rounded-full border border-ui-border-bold bg-ui-surface-inset py-2 pl-10 pr-4 text-sm text-ui-text placeholder-ui-text-faded focus:border-ui-border-bold focus:outline-none"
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
