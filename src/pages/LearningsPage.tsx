import { useState, useEffect } from "react";
import DashboardBase from "@/layout/DashboardLayout/DashboardBase";
import { useLearningsStore } from "@/features/learnings/store/learningsStore";
import { DarkButton } from "@/shared/components/Button/Buttons";
import { FaLightbulb, FaPlus, FaTrash, FaGraduationCap } from "react-icons/fa";

function LearningsMainSection() {
  const learnings = useLearningsStore((s) => s.learnings);
  const fetchLearnings = useLearningsStore((s) => s.fetchLearnings);
  const addLearning = useLearningsStore((s) => s.addLearning);
  const deleteLearning = useLearningsStore((s) => s.deleteLearning);
  const loading = useLearningsStore((s) => s.loading);

  const [title, setTitle] = useState("");
  const [takeaway, setTakeaway] = useState("");
  const [category, setCategory] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  useEffect(() => {
    fetchLearnings();
  }, [fetchLearnings]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !takeaway.trim()) return;
    await addLearning({
      title: title.trim(),
      takeaway: takeaway.trim(),
      category: category.trim() || undefined,
    });
    setTitle("");
    setTakeaway("");
    setCategory("");
    setIsCreating(false);
  };

  const categories = Array.from(
    new Set(learnings.map((l) => l.category).filter(Boolean)),
  ) as string[];

  const filteredLearnings =
    selectedCategory === "all"
      ? learnings
      : learnings.filter((l) => l.category === selectedCategory);

  return (
    <div className="w-full flex flex-col gap-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-ui-border pb-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-ui-text-heading flex items-center gap-2">
            <FaGraduationCap className="text-ui-accent" />
            <span>Learnings & Principles</span>
          </h1>
          <p className="text-sm text-ui-text-muted mt-0.5">
            Your personal repository of insights, core takeaways, and mental models.
          </p>
        </div>
        <DarkButton onClick={() => setIsCreating(!isCreating)}>
          <FaPlus className="mr-1.5 text-xs" />
          <span>{isCreating ? "Cancel" : "Add Learning"}</span>
        </DarkButton>
      </div>

      {/* Inline Create Form */}
      {isCreating && (
        <form
          onSubmit={handleSubmit}
          className="p-5 rounded-2xl border border-ui-border bg-ui-surface-raised flex flex-col gap-3.5"
        >
          <span className="text-sm font-semibold text-ui-text-heading flex items-center gap-1.5">
            <FaLightbulb size={13} className="text-amber-500" /> New Key Principle / Takeaway
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              placeholder="Topic / Title (e.g. Distributed Consensus)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="px-3.5 py-2.5 text-sm bg-ui-surface border border-ui-border rounded-xl text-ui-text focus:outline-hidden focus:border-ui-accent"
            />
            <input
              type="text"
              placeholder="Category tag (e.g. System Design, Health)"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="px-3.5 py-2.5 text-sm bg-ui-surface border border-ui-border rounded-xl text-ui-text focus:outline-hidden focus:border-ui-accent"
            />
          </div>
          <textarea
            required
            rows={3}
            placeholder="What is the core insight, takeaway, or lesson you learned?"
            value={takeaway}
            onChange={(e) => setTakeaway(e.target.value)}
            className="px-3.5 py-2.5 text-sm bg-ui-surface border border-ui-border rounded-xl text-ui-text focus:outline-hidden focus:border-ui-accent resize-none leading-relaxed"
          />
          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setIsCreating(false)}
              className="text-xs text-ui-text-muted hover:text-ui-text px-3 py-1.5 cursor-pointer"
            >
              Cancel
            </button>
            <DarkButton type="submit" className="text-sm font-semibold">Save Learning</DarkButton>
          </div>
        </form>
      )}

      {/* Category Pills Filter */}
      {categories.length > 0 && (
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className={`px-3.5 py-1.5 text-xs rounded-xl font-medium transition-all cursor-pointer ${
              selectedCategory === "all"
                ? "bg-ui-bold text-ui-text-inverse font-semibold shadow-2xs"
                : "bg-ui-surface-raised border border-ui-border text-ui-text-muted hover:text-ui-text"
            }`}
          >
            All ({learnings.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 text-xs rounded-xl font-medium transition-all cursor-pointer ${
                selectedCategory === cat
                  ? "bg-ui-bold text-ui-text-inverse font-semibold shadow-2xs"
                  : "bg-ui-surface-raised border border-ui-border text-ui-text-muted hover:text-ui-text"
              }`}
            >
              #{cat}
            </button>
          ))}
        </div>
      )}

      {/* List of Learnings */}
      {loading && learnings.length === 0 ? (
        <div className="py-12 text-center text-sm text-ui-text-muted">
          Loading learnings...
        </div>
      ) : filteredLearnings.length > 0 ? (
        <div className="grid grid-cols-1 gap-3">
          {filteredLearnings.map((item) => (
            <div
              key={item.id}
              className="p-5 rounded-2xl border border-ui-border bg-ui-surface-raised hover:border-ui-border-bold transition-all flex flex-col gap-2.5 shadow-2xs group"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-semibold text-base text-ui-text-heading">
                    {item.title}
                  </span>
                  {item.category && (
                    <span className="text-xs px-2.5 py-0.5 rounded-md bg-ui-surface text-ui-text-muted border border-ui-border font-medium">
                      #{item.category}
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => deleteLearning(item.id)}
                  className="p-1.5 text-ui-text-muted hover:text-ui-danger hover:bg-ui-hover rounded-lg transition-colors cursor-pointer opacity-0 group-hover:opacity-100"
                  title="Delete learning"
                >
                  <FaTrash size={12} />
                </button>
              </div>
              <p className="text-sm sm:text-base text-ui-text-secondary leading-relaxed whitespace-pre-wrap italic pl-3 border-l-2 border-ui-border-bold">
                "{item.takeaway}"
              </p>
              <span className="text-xs text-ui-text-faded pt-1">
                Saved {new Date(item.created_at).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <div className="w-full rounded-2xl border border-ui-border bg-ui-surface-raised p-10 flex flex-col items-center justify-center text-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-ui-surface border border-ui-border flex items-center justify-center text-xl text-amber-500">
            <FaLightbulb />
          </div>
          <div className="flex flex-col gap-1">
            <h3 className="font-semibold text-base text-ui-text-heading">
              No learnings recorded yet
            </h3>
            <p className="text-sm text-ui-text-muted max-w-sm">
              Capture principles and insights as you study, work, and build habits. You can also attach them directly to your social posts!
            </p>
          </div>
          <DarkButton onClick={() => setIsCreating(true)}>
            <FaPlus className="mr-1.5 text-xs" /> Record First Learning
          </DarkButton>
        </div>
      )}
    </div>
  );
}

function LearningsRightSection() {
  const learnings = useLearningsStore((s) => s.learnings);
  return (
    <div className="flex flex-col gap-4">
      <div className="p-4 rounded-2xl border border-ui-border bg-ui-surface-raised flex flex-col gap-2">
        <span className="text-sm font-semibold text-ui-text-heading">
          Learning Library Stats
        </span>
        <div className="flex items-center justify-between text-sm text-ui-text-muted">
          <span>Total Insights</span>
          <span className="font-bold text-base text-ui-text">{learnings.length}</span>
        </div>
      </div>
    </div>
  );
}

function LearningsPage() {
  return (
    <DashboardBase
      main={<LearningsMainSection />}
      right={<LearningsRightSection />}
    />
  );
}

export default LearningsPage;
