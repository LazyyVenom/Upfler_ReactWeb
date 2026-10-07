import React from "react";
import RightSideWrapper from "@/shared/components/Wrapper/RightSideWrapper";
import { HabitTemplateSmall } from "./HabitsRightSection";
import {
  fetchHabitTemplates,
  type HabitTemplateDetails,
} from "../services/habitsApi";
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
  const [templates, setTemplates] = React.useState<HabitTemplateDetails[]>([]);

  React.useEffect(() => {
    let isCancelled = false;
    fetchHabitTemplates()
      .then((data) => {
        if (!isCancelled) setTemplates(data);
      })
      .catch(() => {
        if (!isCancelled) setTemplates([]);
      });
    return () => {
      isCancelled = true;
    };
  }, []);

  const relatedTemplates = templates
    .filter((t) => t.id !== currentTemplateId && t.category_name === categoryName)
    .slice(0, 5);

  return (
    <div className="w-80 xl:w-88 shrink-0 h-full rounded-2xl border border-ui-border bg-ui-surface p-4 flex flex-col gap-4 shadow-2xs overflow-y-auto">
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

      <RightSideWrapper heading="Habit Building Tips">
        <div className="flex flex-col gap-2.5 w-full text-xs text-ui-text-secondary">
          <div className="flex items-start gap-2.5 p-3 rounded-xl bg-ui-surface border border-ui-border">
            <IoFlame className="text-ui-warning text-sm mt-0.5 shrink-0" />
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
