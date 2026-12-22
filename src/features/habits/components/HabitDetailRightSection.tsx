import React from "react";
import RightSideWrapper from "@/shared/components/Wrapper/RightSideWrapper";
import { HabitTemplateSmall } from "./HabitsRightSection";
import {
  fetchCategoryTemplates,
  type HabitTemplateDetails,
} from "../services/habitsApi";
import { fetchCategories } from "@/features/profile/services/categoriesApi";
import { FaCompass } from "react-icons/fa";
import { Link } from "react-router-dom";

const RELATED_LIMIT = 5;

interface HabitDetailRightSectionProps {
  currentTemplateId: string;
  categoryName: string;
}

export const HabitDetailRightSection: React.FC<HabitDetailRightSectionProps> = ({
  currentTemplateId,
  categoryName,
}) => {
  const [templates, setTemplates] = React.useState<HabitTemplateDetails[] | null>(null);

  React.useEffect(() => {
    let isCancelled = false;
    fetchCategories()
      .then((categories) => {
        const category = categories.find((c) => c.name === categoryName);
        return category ? fetchCategoryTemplates(category.id, RELATED_LIMIT + 1) : [];
      })
      .then((data) => {
        if (!isCancelled) setTemplates(data);
      })
      .catch(() => {
        if (!isCancelled) setTemplates([]);
      });
    return () => {
      isCancelled = true;
    };
  }, [categoryName]);

  const relatedTemplates = (templates ?? [])
    .filter((t) => t.id !== currentTemplateId)
    .slice(0, RELATED_LIMIT);

  const loading = templates === null;
  if (!loading && relatedTemplates.length === 0) return null;

  return (
    <div className="w-full lg:w-80 xl:w-88 shrink-0 lg:h-full border-t border-ui-border px-4 pt-5 pb-6 sm:px-6 lg:p-4 lg:rounded-2xl lg:border lg:bg-ui-surface flex flex-col gap-4 lg:shadow-2xs lg:overflow-y-auto">
      <RightSideWrapper heading="Related habits">
        <div className="flex flex-col divide-y divide-ui-border/60 lg:divide-y-0 lg:gap-2 w-full">
          {loading
            ? Array.from({ length: 3 }, (_, i) => (
                <div
                  key={i}
                  data-testid="related-skeleton"
                  aria-hidden="true"
                  className="h-12 lg:h-11 rounded-xl bg-ui-surface-raised animate-pulse"
                />
              ))
            : relatedTemplates.map((tpl) => (
                <HabitTemplateSmall
                  key={tpl.id}
                  template_id={tpl.id}
                  name={tpl.name}
                  category={tpl.category_name}
                  showCategory={false}
                />
              ))}

          <Link
            to="/habits"
            className="flex items-center justify-center gap-1.5 pt-2 text-xs font-semibold text-ui-accent hover:underline text-center"
          >
            <FaCompass size={11} />
            <span>All habits</span>
          </Link>
        </div>
      </RightSideWrapper>
    </div>
  );
};

export default HabitDetailRightSection;
