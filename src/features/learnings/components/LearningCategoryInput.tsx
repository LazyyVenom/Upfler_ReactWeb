import { useEffect } from "react";
import { ComboboxInput } from "@/shared/components/ComboboxInput";
import { useLearningsStore } from "../store/learningsStore";

interface LearningCategoryInputProps {
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

function LearningCategoryInput({ value, onChange, className }: LearningCategoryInputProps) {
  const categories = useLearningsStore((s) => s.categories);
  const fetchCategories = useLearningsStore((s) => s.fetchCategories);

  useEffect(() => {
    void fetchCategories();
  }, [fetchCategories]);

  return (
    <ComboboxInput
      value={value}
      onChange={onChange}
      suggestions={categories}
      maxLength={100}
      placeholder="Category (optional)"
      aria-label="Category"
      className={className}
    />
  );
}

export default LearningCategoryInput;
