import DashboardBase from "../layout/DashboardBase";
import { useEffect } from "react";
import { useTemplateDataStore } from "../store/habitTemplateStore";

function HabitTemplateMainSection() {
  const { templates, loading, error, fetchTemplates } = useTemplateDataStore();

  useEffect(() => {
    fetchTemplates();
  }, [fetchTemplates]);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4 text-zinc-800 dark:text-zinc-100">
        Habit Template
      </h1>
      <p className="text-zinc-600 dark:text-zinc-300 mb-2">
        Here you can view and use habit templates to kickstart your routine.
      </p>
      {loading && <div className="text-zinc-500">Loading templates...</div>}
      {error && <div className="text-red-500">{error}</div>}
      {!loading && !error && templates.length === 0 && (
        <div className="text-zinc-500">No templates found.</div>
      )}
      {!loading && !error && templates.length > 0 && (
        <ul className="mt-4 space-y-2">
          {templates.map((tpl) => (
            <li
              key={tpl.id}
              className="border rounded p-4 bg-white dark:bg-zinc-800 shadow"
            >
              <div className="font-semibold text-lg">{tpl.name}</div>
              <div className="text-sm text-zinc-600 dark:text-zinc-300">
                Category: {tpl.category_name} | Type: {tpl.habit_type} | Unit:{" "}
                {tpl.unit_name} ({tpl.unit_abbreviation})
              </div>
              {tpl.icon_url && (
                <img src={tpl.icon_url} alt="icon" className="w-8 h-8 mt-2" />
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function HabitTemplateRightSection() {
  return null;
}

function HabitTemplatePage() {
  return (
    <DashboardBase
      main={<HabitTemplateMainSection />}
      right={<HabitTemplateRightSection />}
    />
  );
}

export default HabitTemplatePage;
