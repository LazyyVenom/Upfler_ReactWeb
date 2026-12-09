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
  const [templates, setTemplates] = React.useState<HabitTemplateDetails[]>([]);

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

  const relatedTemplates = templates
    .filter((t) => t.id !== currentTemplateId)
    .slice(0, RELATED_LIMIT);

  return (
    <div className="w-full lg:w-80 xl:w-88 shrink-0 lg:h-full rounded-2xl border border-ui-border bg-ui-surface p-4 flex flex-col gap-4 shadow-2xs lg:overflow-y-auto">
      <RightSideWrapper heading={categoryName ? `${categoryName}` : "More Habits"}>
        <div className="flex flex-col gap-2 w-full">
          {relatedTemplates.length === 0 ? (
            <div className="text-xs text-ui-text-muted text-center py-2">
              No other templates found.
            </div>
          ) : (
            relatedTemplates.map((tpl) => (
              <HabitTemplateSmall
                key={tpl.id}
                template_id={tpl.id}
                name={tpl.name}
                category={tpl.category_name}
                icon_url={tpl.icon_url}
              />
            ))
          )}

          <Link
            to="/habits"
            className="flex items-center justify-center gap-1.5 pt-2 text-xs font-semibold text-ui-accent hover:underline text-center"
          >
            <FaCompass size={11} />
            <span>Browse All Habit Templates</span>
          </Link>
        </div>
      </RightSideWrapper>
    </div>
  );
};

export default HabitDetailRightSection;
