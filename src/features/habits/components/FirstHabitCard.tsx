import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { endpoints } from "@/core/api/client";
import { fetchAllPages } from "@/core/api/pagination";
import { useUserHabitDataStore } from "@/features/habits/store/userHabitProgressStore";
import type { TemplateData } from "@/features/habits/types/habits";
import AddHabitButton from "./AddHabitButton";
import { HabitTemplateSmall } from "./HabitsRightSection";

const STARTERS = [
  "Daily Hydration Goal",
  "Read Non-Fiction Books",
  "Morning Run",
  "Deep Code Practice",
];

function starterRank(template: TemplateData): number {
  const index = STARTERS.indexOf(template.name);
  return index === -1 ? STARTERS.length : index;
}

function FirstHabitCard() {
  const navigate = useNavigate();
  const isEmpty = useUserHabitDataStore((s) => s.loaded && !s.error && s.user_habits.length === 0);
  const ensureUserHabit = useUserHabitDataStore((s) => s.ensureUserHabit);
  const [templates, setTemplates] = useState<TemplateData[]>([]);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    void ensureUserHabit();
  }, [ensureUserHabit]);

  useEffect(() => {
    if (!isEmpty) return;
    let cancelled = false;
    fetchAllPages<TemplateData>(endpoints.habits_templates)
      .then((items) => {
        if (cancelled) return;
        setTemplates(items);
        setVisible(items.length > 0);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [isEmpty]);

  const starters = useMemo(
    () => [...templates].sort((a, b) => starterRank(a) - starterRank(b)).slice(0, STARTERS.length),
    [templates],
  );

  if (!visible) return null;

  return (
    <section className="flex flex-col gap-1.5 p-4 rounded-2xl border border-ui-border bg-ui-surface-raised shadow-2xs">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-base font-bold text-ui-text-heading">Pick your first habit</h2>
        <Link
          to="/habits"
          className="shrink-0 py-2 text-xs font-semibold text-ui-text-muted hover:text-ui-text transition-colors"
        >
          See all
        </Link>
      </div>
      <div className="flex flex-col divide-y divide-ui-border/60 lg:divide-y-0 lg:gap-1.5">
        {starters.map((template) => (
          <HabitTemplateSmall
            key={template.id}
            template_id={template.id}
            name={template.name}
            category={template.category_name}
            actions={
              <AddHabitButton
                source="home"
                habit={{
                  template_id: template.id,
                  name: template.name,
                  unit_abbreviation: template.unit_abbreviation,
                }}
                onAdded={() => navigate(`/habits?highlight=${template.id}`)}
              />
            }
          />
        ))}
      </div>
    </section>
  );
}

export default FirstHabitCard;
