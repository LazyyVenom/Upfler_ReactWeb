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
          <FaSearch className="w-4 h-4 text-zinc-400 dark:text-zinc-300" />
        </div>
        <input
          className="block w-full rounded-full border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 py-2 pl-10 pr-4 text-sm text-zinc-800 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-400 focus:border-zinc-400 dark:focus:border-zinc-500 focus:outline-none"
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
