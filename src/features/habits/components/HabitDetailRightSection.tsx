import React from "react";
import RightSideWrapper from "@/shared/components/Wrapper/RightSideWrapper";
import { HabitTemplateSmall } from "./HabitsRightSection";
import { useTemplateDataStore } from "../store/habitTemplateStore";
import { IoFlame } from "react-icons/io5";
import { FaLightbulb, FaCompass } from "react-icons/fa";
import { Link } from "react-router-dom";

interface HabitDetailRightSectionProps {
  currentTemplateId: string;
  categoryName: string;
}

export const HabitDetailRightSection: React.FC<HabitDetailRightSectionProps> = ({
  currentTemplateId,
  categoryName,
}) => {
  const templates = useTemplateDataStore((s) => s.templates);
  const fetchTemplates = useTemplateDataStore((s) => s.fetchTemplates);

  React.useEffect(() => {
    fetchTemplates();
  }, [fetchTemplates]);

  // Filter other templates in the same category or popular ones
  const relatedTemplates = templates
    .filter((t) => t.id !== currentTemplateId)
    .slice(0, 5);

  return (
    <div className="w-80 xl:w-88 shrink-0 h-full rounded-2xl border border-ui-border bg-ui-surface p-4 flex flex-col gap-4 shadow-2xs overflow-y-auto">
      {/* Category Discovery */}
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

      {/* Habit Mastery Tips */}
      <RightSideWrapper heading="Habit Building Tips">
        <div className="flex flex-col gap-2.5 w-full text-xs text-ui-text-secondary">
          <div className="flex items-start gap-2.5 p-3 rounded-xl bg-ui-surface border border-ui-border">
            <IoFlame className="text-amber-500/80 dark:text-amber-300/80 text-sm mt-0.5 shrink-0" />
            <div className="flex flex-col gap-0.5">
              <span className="font-semibold text-ui-text text-sm">Never Miss Twice</span>
              <span className="text-xs text-ui-text-muted leading-relaxed">
                If you miss a day, make it your top priority to get back on track the very next day.
              </span>
            </div>
          </div>

          <div className="flex items-start gap-2.5 p-3 rounded-xl bg-ui-surface border border-ui-border">
            <FaLightbulb className="text-ui-info text-sm mt-0.5 shrink-0" />
            <div className="flex flex-col gap-0.5">
              <span className="font-semibold text-ui-text text-sm">Habit Stacking</span>
              <span className="text-xs text-ui-text-muted leading-relaxed">
                Anchor this new habit immediately after an existing daily routine for effortless adherence.
              </span>
            </div>
          </div>
        </div>
      </RightSideWrapper>
    </div>
  );
};

export default HabitDetailRightSection;
