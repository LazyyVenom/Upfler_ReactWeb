import { useState, useEffect } from "react";
import DashboardBase from "@/layout/DashboardLayout/DashboardBase";
import RightSideWrapper from "@/shared/components/Wrapper/RightSideWrapper";
import UnderlineTabs, { type TabItem } from "@/shared/components/Tabs/UnderlineTabs";
import PageHeader from "@/shared/components/PageHeader/PageHeader";
import { useLearningsStore } from "@/features/learnings/store/learningsStore";
import { getApiError } from "@/core/api/errors";
import { Button } from "@/shared/components/Button";
import { Badge } from "@/shared/components/Badge";
import { FaLightbulb, FaPlus, FaTrash, FaTimes } from "react-icons/fa";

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
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchLearnings();
  }, [fetchLearnings]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || !title.trim() || !takeaway.trim()) return;
    setSubmitError(null);
    setSubmitting(true);
    try {
      await addLearning({
        title: title.trim(),
        takeaway: takeaway.trim(),
        category: category.trim() || undefined,
      });
    } catch (err) {
      setSubmitError(getApiError(err, "Failed to save learning"));
      return;
    } finally {
      setSubmitting(false);
    }
    setTitle("");
    setTakeaway("");
    setCategory("");
    setIsCreating(false);
  };

  const categories = Array.from(
    new Set(learnings.map((l) => l.category).filter(Boolean)),
  ) as string[];

  const activeCategory = categories.includes(selectedCategory)
    ? selectedCategory
    : "all";

  const filteredLearnings =
    activeCategory === "all"
      ? learnings
      : learnings.filter((l) => l.category === activeCategory);

  const categoryTabs: TabItem<string>[] = [
    { key: "all", label: "All Learnings", count: learnings.length },
    ...categories.map((cat) => ({
      key: cat,
      label: `#${cat}`,
      count: learnings.filter((l) => l.category === cat).length,
    })),
  ];

  return (
    <div className="w-full flex flex-col gap-4">
      <PageHeader
        title="Learnings"
        actions={
          <Button
            size="sm"
            variant={isCreating ? "outline" : "primary"}
            icon={isCreating ? <FaTimes size={10} /> : <FaPlus size={10} />}
            onClick={() => setIsCreating(!isCreating)}
          >
            {isCreating ? "Cancel" : "Add Learning"}
          </Button>
        }
      />

      {isCreating && (
        <form
          onSubmit={handleSubmit}
          className="p-4 rounded-2xl border border-ui-border bg-ui-surface-raised flex flex-col gap-3 shadow-2xs"
        >
          <span className="text-xs sm:text-sm font-semibold text-ui-text-heading flex items-center gap-1.5">
            <FaLightbulb size={13} className="text-ui-accent" /> New Learning Takeaway
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              type="text"
              required
              placeholder="Topic / Title (e.g. Distributed Consensus)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="px-3.5 py-2 text-xs sm:text-sm bg-ui-surface border border-ui-border rounded-xl text-ui-text focus:outline-hidden focus:border-ui-accent"
            />
            <input
              type="text"
              placeholder="Category tag (e.g. System Design, Health)"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="px-3.5 py-2 text-xs sm:text-sm bg-ui-surface border border-ui-border rounded-xl text-ui-text focus:outline-hidden focus:border-ui-accent"
            />
          </div>
          <textarea
            required
            rows={3}
            placeholder="What is the core insight, takeaway, or lesson you learned?"
            value={takeaway}
            onChange={(e) => setTakeaway(e.target.value)}
            className="px-3.5 py-2 text-xs sm:text-sm bg-ui-surface border border-ui-border rounded-xl text-ui-text focus:outline-hidden focus:border-ui-accent resize-none leading-relaxed"
          />
          {submitError && (
            <span className="text-xs text-ui-danger">{submitError}</span>
          )}
          <div className="flex justify-end gap-2 pt-1">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setIsCreating(false)}
            >
              Cancel
            </Button>
            <Button type="submit" size="sm" isLoading={submitting}>
              Save Learning
            </Button>
          </div>
        </form>
      )}

      {categories.length > 0 && (
        <UnderlineTabs<string>
          tabs={categoryTabs}
          activeKey={activeCategory}
          onChange={setSelectedCategory}
          size="sm"
        />
      )}

      {loading && learnings.length === 0 ? (
        <div className="py-12 text-center text-xs text-ui-text-muted">
          Loading learnings...
        </div>
      ) : filteredLearnings.length > 0 ? (
        <div className="grid grid-cols-1 gap-2.5">
          {filteredLearnings.map((item) => (
            <div
              key={item.id}
              className="p-4 rounded-2xl border border-ui-border bg-ui-surface-raised hover:border-ui-border-bold transition-all flex flex-col gap-2 shadow-2xs group"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-semibold text-sm sm:text-base text-ui-text-heading">
                    {item.title}
                  </span>
                  {item.category && (
                    <Badge variant="default" size="xs">
                      #{item.category}
                    </Badge>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => deleteLearning(item.id)}
                  className="p-1.5 text-ui-text-muted hover:text-ui-danger hover:bg-ui-hover rounded-lg transition-colors cursor-pointer opacity-70 group-hover:opacity-100"
                  title="Delete learning"
                >
                  <FaTrash size={11} />
                </button>
              </div>
              <p className="text-xs sm:text-sm text-ui-text-secondary leading-relaxed whitespace-pre-wrap italic pl-3 border-l-2 border-ui-border-bold">
                "{item.takeaway}"
              </p>
              <span className="text-[11px] text-ui-text-faded pt-0.5">
                Saved {new Date(item.created_at).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <div className="w-full rounded-2xl border border-ui-border bg-ui-surface-raised p-10 flex flex-col items-center justify-center text-center gap-2.5">
          <div className="w-12 h-12 rounded-2xl bg-ui-surface border border-ui-border flex items-center justify-center text-xl text-ui-text-muted">
            <FaLightbulb />
          </div>
          <div className="flex flex-col gap-0.5">
            <h3 className="font-semibold text-sm text-ui-text-heading">
              No learnings recorded yet
            </h3>
            <p className="text-xs text-ui-text-muted max-w-sm">
              Capture insights and takeaways as you study, work, and build habits. You can also attach them directly to your social posts!
            </p>
          </div>
          <Button
            size="sm"
            icon={<FaPlus size={10} />}
            onClick={() => setIsCreating(true)}
          >
            Record First Learning
          </Button>
        </div>
      )}
    </div>
  );
}

function LearningsRightSection() {
  const learnings = useLearningsStore((s) => s.learnings);
  return (
    <div className="flex flex-col gap-4 w-full">
      <RightSideWrapper heading="Learning Library" maxHeight="none">
        <div className="flex flex-col gap-2.5 text-xs w-full">
          <div className="p-3 rounded-xl border border-ui-border bg-ui-surface-raised flex items-center justify-between">
            <span className="text-ui-text-muted font-medium">Total Insights</span>
            <span className="font-bold text-sm text-ui-text">{learnings.length}</span>
          </div>
        </div>
      </RightSideWrapper>
    </div>
  );
}

function LearningsPage() {
  return (
    <>
      <title>Learnings &middot; UpFler</title>
      <DashboardBase
        main={<LearningsMainSection />}
        right={<LearningsRightSection />}
      />
    </>
  );
}

export default LearningsPage;
