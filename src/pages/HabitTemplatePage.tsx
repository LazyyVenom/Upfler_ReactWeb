import DashboardBase from "../layout/DashboardBase";
import { useEffect, useState } from "react";
import { useTemplateDataStore } from "../store/habitTemplateStore";

function HabitTemplateMainSection() {
  const { templates, loading, error, fetchTemplates, createTemplate } =
    useTemplateDataStore();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    category_id: "",
    name: "",
    icon_id: "",
    habit_type: "",
    unit_id: "",
  });
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchTemplates();
  }, [fetchTemplates]);

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError(null);
    try {
      await createTemplate({
        ...form,
        icon_id: form.icon_id || undefined,
      });
      setShowForm(false);
      setForm({
        category_id: "",
        name: "",
        icon_id: "",
        habit_type: "",
        unit_id: "",
      });
    } catch (err: any) {
      setSubmitError(err?.message || "Failed to create template");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4 text-zinc-800 dark:text-zinc-100">
        Habit Template
      </h1>
      <p className="text-zinc-600 dark:text-zinc-300 mb-2">
        Here you can view and use habit templates to kickstart your routine.
      </p>
      <button
        className="mb-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        onClick={() => setShowForm((v) => !v)}
      >
        {showForm ? "Cancel" : "Create New Template"}
      </button>
      {showForm && (
        <form
          className="mb-6 p-4 border rounded bg-zinc-50 dark:bg-zinc-900"
          onSubmit={handleSubmit}
        >
          <div className="mb-2">
            <input
              className="w-full p-2 border rounded"
              name="category_id"
              placeholder="Category ID"
              value={form.category_id}
              onChange={handleInput}
              required
            />
          </div>
          <div className="mb-2">
            <input
              className="w-full p-2 border rounded"
              name="name"
              placeholder="Template Name"
              value={form.name}
              onChange={handleInput}
              required
            />
          </div>
          <div className="mb-2">
            <input
              className="w-full p-2 border rounded"
              name="icon_id"
              placeholder="Icon ID (optional)"
              value={form.icon_id}
              onChange={handleInput}
            />
          </div>
          <div className="mb-2">
            <input
              className="w-full p-2 border rounded"
              name="habit_type"
              placeholder="Habit Type"
              value={form.habit_type}
              onChange={handleInput}
              required
            />
          </div>
          <div className="mb-2">
            <input
              className="w-full p-2 border rounded"
              name="unit_id"
              placeholder="Unit ID"
              value={form.unit_id}
              onChange={handleInput}
              required
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
            disabled={submitting}
          >
            {submitting ? "Creating..." : "Create"}
          </button>
          {submitError && (
            <div className="text-red-500 mt-2">{submitError}</div>
          )}
        </form>
      )}
      {loading && <div className="text-zinc-500">Loading templates...</div>}
      {error && (
        <div className="text-red-500">
          {typeof error === "string" ? error : JSON.stringify(error)}
        </div>
      )}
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
  return (
    <div className="flex flex-col">
      <div>
        <div className=" text-2xl">Your Templates</div>
      </div>
      <div>
        <div className=" text-2xl">Popular Templates</div>
      </div>
    </div>
  );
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
