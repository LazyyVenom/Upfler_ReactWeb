import React from "react";
import type { BlogCategory } from "../../types/blog";

interface BlogCategoryFilterProps {
  categories: BlogCategory[];
  selectedCategory: BlogCategory | "All";
  onSelectCategory: (category: BlogCategory | "All") => void;
}

export const BlogCategoryFilter: React.FC<BlogCategoryFilterProps> = ({
  categories,
  selectedCategory,
  onSelectCategory,
}) => {
  const allOptions: (BlogCategory | "All")[] = ["All", ...categories];

  return (
    <div className="flex items-center gap-2 overflow-x-auto py-2 no-scrollbar max-md:-mx-4 max-md:px-4 sm:max-md:-mx-6 sm:max-md:px-6 md:w-full md:flex-wrap md:overflow-visible">
      {allOptions.map((cat) => {
        const isSelected = selectedCategory === cat;
        return (
          <button
            key={cat}
            type="button"
            onClick={() => onSelectCategory(cat)}
            className={`shrink-0 inline-flex items-center h-11 px-4 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
              isSelected
                ? "bg-ui-bold text-ui-text-inverse shadow-xs"
                : "bg-ui-surface border border-ui-border text-ui-text-secondary hover:text-ui-text hover:bg-ui-hover"
            }`}
          >
            {cat}
          </button>
        );
      })}
    </div>
  );
};
